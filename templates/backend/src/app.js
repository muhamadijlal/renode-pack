/**
 * Merakit aplikasi Express. Urutan middleware PENTING, dibaca dari atas ke bawah:
 *   1. keamanan (helmet, cors)
 *   2. parsing body & cookie
 *   3. logging request
 *   4. rate limit
 *   5. routes
 *   6. 404 & error handler (selalu paling bawah)
 *
 * File ini tidak menjalankan server (listen), supaya bisa dipakai untuk testing.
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

app.set('trust proxy', 1); // supaya req.ip benar di belakang nginx/proxy

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(cookieParser());
app.use(requestLogger);

app.use('/api', globalRateLimiter, apiRouter);

app.use(notFound);
app.use(errorHandler);
