import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import app from '../src/app.js';

let server;
let origin;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test('health endpoint reports API readiness', async () => {
    const response = await fetch(`${origin}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
});

test('CORS allows the local frontend origin', async () => {
    const response = await fetch(`${origin}/api/health`, {
        headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
});

test('CORS preflight allows JSON requests from the local frontend', async () => {
    const response = await fetch(`${origin}/api/finance/transactions`, {
        method: 'OPTIONS',
        headers: {
            Origin: 'http://localhost:5173',
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type',
        },
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.match(response.headers.get('access-control-allow-methods'), /POST/);
    assert.equal(response.headers.get('access-control-allow-headers'), 'Content-Type');
});

test('root endpoint describes the API instead of returning not found', async () => {
    const response = await fetch(`${origin}/`);
    assert.equal(response.status, 200);
    if (response.headers.get('content-type').includes('application/json')) {
        assert.deepEqual(await response.json(), {
            message: 'Personal Finance API is running.',
            endpoints: {
                health: '/api/health',
                finance: '/api/finance',
            },
        });
    } else {
        assert.match(await response.text(), /<div id="root"><\/div>/);
    }
});

test('unknown routes return a not-found response', async () => {
    const response = await fetch(`${origin}/api/not-a-route`);
    assert.equal(response.status, 404);
    assert.equal((await response.json()).message, 'Route not found: GET /api/not-a-route');
});
