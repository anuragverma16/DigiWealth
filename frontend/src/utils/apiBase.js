/**
 * Build absolute URL for API calls. Handles:
 * - Trailing slashes on VITE_BACKEND_URL
 * - Accidental .../api suffix (avoids /api/api/leads)
 * - Dev: empty env → relative /api/* so Vite dev/preview proxy forwards to backend
 * - Prod: empty env → same origin (assumes reverse proxy serves /api)
 */
export function resolveApiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  let base = String(import.meta.env.VITE_BACKEND_URL || '').trim();
  base = base.replace(/\/+$/, '');
  if (base.endsWith('/api')) {
    base = base.slice(0, -4);
  }

  if (base) {
    return `${base}${normalizedPath}`;
  }

  // Same-origin /api — works with Vite server.proxy and preview.proxy
  return normalizedPath;
}
