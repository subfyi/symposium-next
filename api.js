import {normalizeApiUrl, publicApiEndpoint, serverApiEndpoint} from './config/api.mjs';

export {normalizeApiUrl} from './config/api.mjs';

export default async function api(path, options = {}) {
    const endpoint = typeof window === 'undefined' ? serverApiEndpoint : publicApiEndpoint;
    const headers = new Headers(options.headers);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');
    const response = await fetch(normalizeApiUrl(path, endpoint), {cache: 'no-store', ...options, headers});
    const text = await response.text();
    let body;
    try {
        body = text ? JSON.parse(text) : null;
    } catch {
        throw new Error(`Invalid API response (${response.status}) on ${path}`);
    }
    if (response.ok) return body ?? true;
    const validation = body?.errors && Object.values(body.errors).flat().join(' ');
    const error = new Error(body?.message || validation || body?.title || `API request failed (${response.status})`);
    error.status = response.status;
    throw error;
}
