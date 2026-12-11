import express from 'express';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { financeRouter } from './routes/finance.js';

const app = express();
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
const frontendDistDirectory = path.resolve(backendDirectory, '../../frontend/dist');
const frontendIndexPath = path.join(frontendDistDirectory, 'index.html');
const configuredOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const allowedOrigins = new Set([
    ...configuredOrigins,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]);

app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use((request, response, next) => {
    const origin = request.get('Origin');
    response.setHeader('Vary', 'Origin');

    if (origin && allowedOrigins.has(origin)) {
        response.setHeader('Access-Control-Allow-Origin', origin);
    }

    if (request.method === 'OPTIONS') {
        response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        return response.status(204).end();
    }

    return next();
});

app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
});
app.use('/api/finance', financeRouter);

if (fs.existsSync(frontendDistDirectory)) {
    app.use(express.static(frontendDistDirectory));

    app.get(/^(?!\/api(?:\/|$)).*/, (_request, response) => {
        if (fs.existsSync(frontendIndexPath)) {
            return response.sendFile(frontendIndexPath);
        }
        return response.status(404).json({ message: 'Frontend build not found.' });
    });
}

app.get('/', (_request, response) => {
    response.json({
        message: 'Personal Finance API is running.',
        endpoints: {
            health: '/api/health',
            finance: '/api/finance',
        },
    });
});

app.use((request, response) => {
    response.status(404).json({ message: `Route not found: ${request.method} ${request.path}` });
});

app.use((error, _request, response, _next) => {
    console.error(error);
    if (error.type === 'entity.parse.failed') {
        return response.status(400).json({ message: 'Request body must be valid JSON.' });
    }
    return response.status(500).json({ message: 'An unexpected server error occurred.' });
});

export default app;
