const express = require('express');
const client = require('prom-client');
const process = require('node:process');
const { setTimeout } = require('node:timers');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
    connectionTimeoutMillis: 3000,
    max: 5
});


// =============================
// 1. PROMETHEUS METRICS
// =============================

client.collectDefaultMetrics();

const httpRequests = new client.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status']
});

const httpDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route'],
    buckets: [0.05, 0.1, 0.3, 0.5, 1, 2]
});

// =============================
// 2. METRICS AND JSON LOGGING
// =============================

app.use((req, res, next) => {
    const start = process.hrtime.bigint();

    res.on('finish', () => {
        const duration = Number(process.hrtime.bigint() - start) / 1e9;
        const route = req.route?.path || 'unmatched';

        httpRequests.inc({
            method: req.method,
            route: route,
            status: String(res.statusCode)
        });

        httpDuration.observe({
            method: req.method,
            route: route
        }, duration);

        console.log(JSON.stringify({
            timestamp: new Date().toISOString(),
            level: res.statusCode >= 500 ? 'error' : 'info',
            method: req.method,
            path: req.path,
            status: res.statusCode,
            duration_ms: Math.round(duration * 1000)
        }));
    });

    next();
});

// =============================
// 3. EXISTING ENDPOINTS
// =============================

app.get('/health', (req, res) => {
    res.send('OK');
});

app.get('/version', (req, res) => {
    res.send('DevOps Lab 2 - Version 2');
});

// =============================
// 4. NEW TP4 ENDPOINTS
// =============================

// Expose Prometheus metrics
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
});

// Simulate latency up to 2 seconds
app.get('/slow', (req, res) => {
    const delay = Math.random() * 2000;

    setTimeout(() => {
        res.status(200).send('Slow request completed');
    }, delay);
});

// Simulate HTTP 500 errors (~30%)
app.get('/error', (req, res) => {
    if (Math.random() < 0.3) {
        return res.status(500).send('Simulated server error');
    }

    res.status(200).send('OK');
});

app.get('/ready', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).send('READY');
    } catch {
        res.status(503).send('Database unavailable');
    }
});

app.get('/items', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name FROM items ORDER BY id'
        );
        res.json(result.rows);
    } catch {
        res.status(503).json({
            error: 'Database unavailable'
        });
    }
});

// =============================
// 5. START SERVER
// =============================

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;