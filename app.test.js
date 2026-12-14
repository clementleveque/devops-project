const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('./app');

test('GET /metrics exposes Prometheus metrics', async () => {
    const response = await request(app).get('/metrics');

    assert.equal(response.status, 200);
    assert.match(response.text, /http_requests_total/);
});

test('GET /unknown returns 404', async () => {
    const response = await request(app).get('/unknown');

    assert.equal(response.status, 404);
});