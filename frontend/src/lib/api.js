/**
 * Central API client for the whole app.
 *
 * - Builds URLs from VITE_BACKEND_URL (or the Vite proxy in dev).
 * - Adds the Bearer token automatically when `auth: true`.
 * - Every request has a timeout, so a hung server can't freeze the UI.
 * - GET requests retry with backoff on network errors, timeouts and 5xx/429.
 *   Writes (POST/PUT/PATCH/DELETE) never retry, so they can't run twice.
 * - Errors are always ApiError with a readable message and a status code.
 * - GET responses are cached (memory + sessionStorage for public data), and
 *   concurrent identical GETs share one network call.
 * - Writes clear the related cache entries, so lists don't show stale data.
 */
import { resolveApiUrl } from '../utils/apiBase';

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, network = false, timeout = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.network = network;
    this.timeout = timeout;
  }
}

const DEFAULT_TIMEOUT_MS = 15000;
const WRITE_TIMEOUT_MS = 30000;
const GET_RETRY_DELAYS_MS = [1000, 2500, 5000];
const SESSION_PREFIX = 'apicache:v1:';

const memory = new Map(); // key -> { data, ts }
const inflight = new Map(); // key -> Promise

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function currentToken() {
  try {
    return window.localStorage.getItem('token');
  } catch {
    return null;
  }
}

function cacheKey(method, url, token) {
  return `${method} ${url}${token ? ` [auth:${token.slice(-16)}]` : ''}`;
}

function readCache(key, auth) {
  if (memory.has(key)) return memory.get(key);
  if (auth) return undefined; // never persist per-user data across reloads
  try {
    const raw = window.sessionStorage.getItem(SESSION_PREFIX + key);
    if (!raw) return undefined;
    const entry = JSON.parse(raw);
    memory.set(key, entry);
    return entry;
  } catch {
    return undefined;
  }
}

function writeCache(key, data, auth) {
  const entry = { data, ts: Date.now() };
  memory.set(key, entry);
  if (auth) return;
  try {
    window.sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(entry));
  } catch {
    /* storage full or blocked: the memory cache still works */
  }
}

/** Drop cached GET entries whose URL contains `prefix`. */
function invalidate(prefix) {
  for (const key of [...memory.keys()]) {
    if (key.includes(prefix)) memory.delete(key);
  }
  try {
    for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
      const storageKey = window.sessionStorage.key(i);
      if (storageKey && storageKey.startsWith(SESSION_PREFIX) && storageKey.includes(prefix)) {
        window.sessionStorage.removeItem(storageKey);
      }
    }
  } catch {
    /* storage unavailable */
  }
}

/** '/api/admin/courses/123/publish' -> '/api/admin/courses' */
function resourceRoot(path) {
  const segments = path.split('?')[0].split('/').filter(Boolean);
  const depth = segments[1] === 'admin' || segments[1] === 'public' ? 3 : 2;
  return '/' + segments.slice(0, depth).join('/');
}

async function doFetch(url, { method, headers, body, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { method, headers, body, signal: controller.signal });
    const text = await res.text();

    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null; // non-JSON body (e.g. an HTML error page from a proxy)
      }
    }

    if (!res.ok) {
      const message = (data && data.message) || `Request failed (${res.status})`;
      throw new ApiError(message, { status: res.status, data });
    }
    return data ?? {};
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (controller.signal.aborted) {
      throw new ApiError('The server took too long to respond. Please try again.', { timeout: true });
    }
    throw new ApiError('Cannot reach the server. Check your connection and try again.', { network: true });
  } finally {
    clearTimeout(timer);
  }
}

function isRetryable(err) {
  return err.network || err.timeout || err.status === 429 || err.status >= 500;
}

async function send(method, path, { body, auth = false, timeoutMs, retries = 0 } = {}) {
  const url = resolveApiUrl(path);
  const token = auth ? currentToken() : null;

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const payload = body === undefined ? undefined : JSON.stringify(body);
  const limit = Math.min(retries, GET_RETRY_DELAYS_MS.length);

  for (let attempt = 0; ; attempt += 1) {
    try {
      return await doFetch(url, { method, headers, body: payload, timeoutMs: timeoutMs ?? DEFAULT_TIMEOUT_MS });
    } catch (err) {
      if (attempt >= limit || !isRetryable(err)) throw err;
      await sleep(GET_RETRY_DELAYS_MS[attempt]);
    }
  }
}

/**
 * GET with caching and request de-duplication.
 * @param {string} path            e.g. '/api/courses'
 * @param {object} [opts]
 * @param {boolean} [opts.auth]    attach the logged-in user's token
 * @param {number}  [opts.ttl]     ms a cached response counts as fresh (0 = always go to network)
 * @param {number}  [opts.retries] retry count on transient failures (default 3)
 */
function get(path, { auth = false, ttl = 0, retries = 3, timeoutMs } = {}) {
  const url = resolveApiUrl(path);
  const key = cacheKey('GET', url, auth ? currentToken() : null);

  if (ttl > 0) {
    const hit = readCache(key, auth);
    if (hit && Date.now() - hit.ts < ttl) return Promise.resolve(hit.data);
  }

  if (inflight.has(key)) return inflight.get(key);

  const request = send('GET', path, { auth, retries, timeoutMs })
    .then((data) => {
      writeCache(key, data, auth);
      return data;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, request);
  return request;
}

/** Synchronously return the last cached response (even if stale), or undefined. */
function peek(path, { auth = false } = {}) {
  const key = cacheKey('GET', resolveApiUrl(path), auth ? currentToken() : null);
  return readCache(key, auth)?.data;
}

/** Warm the cache in the background. Never throws. */
function prefetch(path, opts = {}) {
  get(path, { ttl: 60000, ...opts }).catch(() => {});
}

/**
 * Paths a write should invalidate. An admin write also clears the public
 * versions of the same resource, e.g. '/api/admin/courses' -> '/api/courses'
 * and '/api/admin/blogs' -> '/api/public/blogs'.
 */
function affectedRoots(path) {
  const roots = new Set([resourceRoot(path)]);
  const admin = path.match(/^\/api\/admin\/([^/?]+)/);
  if (admin) {
    roots.add(`/api/${admin[1]}`);
    roots.add(`/api/public/${admin[1]}`);
  }
  return [...roots];
}

function write(method) {
  return (path, body, { auth = true, timeoutMs = WRITE_TIMEOUT_MS } = {}) =>
    send(method, path, { body, auth, timeoutMs, retries: 0 }).finally(() => {
      affectedRoots(path).forEach(invalidate);
    });
}

export const api = {
  get,
  peek,
  prefetch,
  invalidate,
  post: write('POST'),
  put: write('PUT'),
  patch: write('PATCH'),
  del: (path, opts = {}) => write('DELETE')(path, undefined, opts),
};

export default api;
