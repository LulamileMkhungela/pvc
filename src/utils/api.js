import { localCatalogue } from './localCatalogue.js';
const isPages = import.meta.env.VITE_GITHUB_PAGES === 'true';
const backend = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const apiUnavailable = isPages && !backend;
export function apiUrl(path) {
  if (apiUnavailable) throw new Error('This preview is not connected to a server. Applications, the shop and payments are unavailable.');
  if (!path.startsWith('/api/')) throw new Error('Invalid API path.');
  return `${backend}${path}`;
}
function fixPublicAssets(value) {
  if (Array.isArray(value)) return value.map(fixPublicAssets);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, fixPublicAssets(v)]));
  if (isPages && typeof value === 'string' && value.startsWith('/' + 'images/')) return `${import.meta.env.BASE_URL}${value.slice(1)}`;
  return value;
}
export async function api(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(apiUrl(path), {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
      signal: controller.signal,
    });
    const text = await res.text();
    let data;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    if (!res.ok) {
      const message = (data && (data.error || data.message)) || `Request failed (${res.status})`;
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return fixPublicAssets(data);
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('The request took too long. Please check your connection and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export const get = (path) => {
  if (apiUnavailable && /^\/api\/(products(?:[/?]|$)|categories(?:[?]|$))/.test(path)) return Promise.resolve().then(() => fixPublicAssets(localCatalogue(path)));
  return api(path);
};
export const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
