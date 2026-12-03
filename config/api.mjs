export function normalizeEndpoint(value = 'http://127.0.0.1:5088/api') {
    const endpoint = value.trim().replace(/\/+$/, '');
    return /\/api$/i.test(endpoint) ? endpoint : `${endpoint}/api`;
}

export const publicApiEndpoint = normalizeEndpoint(process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5088/api');
export const serverApiEndpoint = normalizeEndpoint(process.env.ENDPOINT || process.env.API_URL || publicApiEndpoint);

export function normalizeApiUrl(path, base = publicApiEndpoint) {
    if (!path.startsWith('/') || path.startsWith('//')) return path;
    return normalizeEndpoint(base) + path.replace(/^\/api(?=\/|\?|$)/i, '');
}

export function resolveFileUrl(path) {
    if (!path) return null;
    if (/^https?:\/\//i.test(path)) return path;
    return normalizeApiUrl('/' + path.replace(/^\/+/, ''));
}
