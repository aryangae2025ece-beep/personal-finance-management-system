import express from 'express';
import helmet from 'helmet';
import { financeRouter } from './routes/finance.js';

const app = express();

app.use(helmet());
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
});
app.use('/api/finance', financeRouter);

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
