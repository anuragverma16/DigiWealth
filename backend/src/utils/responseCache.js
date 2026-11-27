// Tiny in-memory TTL cache for hot public GET responses.
// Avoids a slow database round trip on every page view.
const store = new Map();

function cacheGet(key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expires) {
    store.delete(key);
    return undefined;
  }
  return entry.value;
}

function cacheSet(key, value, ttlMs) {
  store.set(key, { value, expires: Date.now() + ttlMs });
}

module.exports = { cacheGet, cacheSet };
