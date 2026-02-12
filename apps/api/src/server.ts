import 'dotenv/config';

import cors from 'cors';
import express from 'express';

import { parseRouter } from './routes/parse';
import { errorHandler } from './utils/errors';

const app = express();

const port = Number(process.env.PORT || 3001);
const webOrigin = process.env.WEB_ORIGIN || 'http://localhost:5173';

app.use(
	cors({
		origin: webOrigin,
	}),
);

app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
	res.json({ status: 'ok' });
});

app.use('/api', parseRouter);

app.use(errorHandler);

app.listen(port, () => {
	// eslint-disable-next-line no-console
	console.log(`[api] listening on http://localhost:${port}`);
});
