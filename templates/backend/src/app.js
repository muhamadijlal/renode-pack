/**
 * Builds the Express app. Middleware ORDER matters, read top to bottom:
 *   1. security (helmet, cors)
 *   2. body & cookie parsing
 *   3. request logging
 *   4. rate limiting
 *   5. routes
 *   6. 404 & error handler (always last)
 *
 * This file does not start the server (listen), so it can be used in tests.
 */
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { globalRateLimiter } from './config/rate-limit.js';
import { errorHandler } from './middlewares/error-handler.js';
import { notFound } from './middlewares/not-found.js';
import { requestLogger } from './middlewares/request-logger.js';
import { apiRouter } from './routes/index.js';

const JSON_BODY_LIMIT = '1mb';

export const app = express();

app.set('trust proxy', 1); // so req.ip is correct behind nginx / a proxy

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(cookieParser());
app.use(requestLogger);

app.use('/api', globalRateLimiter, apiRouter);

app.use(notFound);
app.use(errorHandler);
