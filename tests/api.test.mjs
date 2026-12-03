import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {presentationPrefix} from '../config/paper.mjs';

test('maps all .NET presentation types without guessing unknown PDF names', () => {
    for (const id of [97, 116, 463]) assert.equal(presentationPrefix({parampre: {id}}), 'O');
    assert.equal(presentationPrefix({parampre: {id: 98}}), 'P');
    assert.equal(presentationPrefix({}), null);
});

// Load the existing ES module without changing the Next package's module type.
const source = await readFile(new URL('../api.js', import.meta.url), 'utf8');
const configUrl = new URL('../config/api.mjs', import.meta.url).href;
const { normalizeApiUrl, default: api } = await import(`data:text/javascript;base64,${Buffer.from(source.replaceAll('./config/api.mjs', configUrl)).toString('base64')}`);

test('normalizes API prefixes without changing query strings or external URLs', () => {
    for (const [base, path, expected] of [
        ['http://localhost:5088/api', '/api/submission?year=2023&orals=1', 'http://localhost:5088/api/submission?year=2023&orals=1'],
        ['http://localhost:5088/api///', '/submission/years', 'http://localhost:5088/api/submission/years'],
        ['https://backend.example', '/api/submission/12', 'https://backend.example/api/submission/12'],
        ['https://example/api', '/api?x=1', 'https://example/api?x=1'],
        ['https://example/api', '/apiary', 'https://example/api/apiary'],
        ['https://example/api', 'https://external.example/api/submission', 'https://external.example/api/submission'],
        ['https://example/api', '//external.example/api/submission', '//external.example/api/submission'],
    ]) assert.equal(normalizeApiUrl(path, base), expected);
});

test('fetch uses the normalized URL and preserves caller options', async () => {
    const originalFetch = globalThis.fetch;
    try {
        globalThis.fetch = async (url, options) => {
            assert.ok(!new URL(url).pathname.includes('/api/api/'));
            assert.equal(options.headers.get('Authorization'), 'Bearer test');
            assert.equal(options.headers.get('Accept'), 'application/json');
            assert.equal(options.cache, 'no-store');
            return new Response(JSON.stringify({data: []}), {status: 200});
        };
        assert.deepEqual(await api('/api/submission', { headers: { Authorization: 'Bearer test' } }), { data: [] });
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test('accepts empty Created and No Content responses and reports .NET validation errors', async () => {
    const originalFetch = globalThis.fetch;
    try {
        for (const status of [201, 204]) {
            globalThis.fetch = async () => new Response(null, {status});
            assert.equal(await api('/register', {method: 'POST'}), true);
        }
        globalThis.fetch = async () => new Response(JSON.stringify({title: 'Validation failed', errors: {password: ['At least 12 characters.']}}), {status: 400});
        await assert.rejects(api('/register'), error => error.status === 400 && error.message === 'At least 12 characters.');
        globalThis.fetch = async () => new Response(JSON.stringify('/reset?email=test&signature=signed'), {status: 200});
        assert.equal(await api('/reset', {method: 'POST'}), '/reset?email=test&signature=signed');
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test('file URLs preserve absolute CDN addresses and include the API prefix exactly once', async () => {
    const {resolveFileUrl, publicApiEndpoint} = await import('../config/api.mjs');
    assert.equal(resolveFileUrl('https://cdn.example/paper.pdf?sig=123'), 'https://cdn.example/paper.pdf?sig=123');
    assert.equal(resolveFileUrl('/api/doc/2023/book/O57.pdf'), publicApiEndpoint + '/doc/2023/book/O57.pdf');
    assert.equal(resolveFileUrl('doc/test.pdf'), publicApiEndpoint + '/doc/test.pdf');
});
