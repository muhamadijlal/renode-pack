/**
 * Application logger (winston).
 *
 * Log files are stored in storage/logs/ and rotated daily (one file per day):
 *   storage/logs/app-2026-12-02.log    -> all logs (info, warn, error, ...)
 *   storage/logs/error-2026-12-02.log  -> errors only, easier to search
 * Files older than LOG_RETENTION_DAYS are deleted automatically.
 *
 * Usage:
 *   import { logger } from '../config/logger.js';
 *   logger.info('User logged in', { userId: 1 });
 *   logger.error('Failed to send email', { error });
 *
 * NEVER log passwords, tokens or personal data.
 */
import path from 'node:path';
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { env } from './env.js';

const LOG_DIRECTORY = path.resolve('storage/logs');

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    const metaText = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} ${level}: ${message}${metaText}${stack ? `\n${stack}` : ''}`;
  }),
);

function buildDailyFileTransport({ filename, level }) {
  return new DailyRotateFile({
    dirname: LOG_DIRECTORY,
    filename: `${filename}-%DATE%.log`,
    datePattern: 'YYYY-MM-DD',
    maxFiles: `${env.LOG_RETENTION_DAYS}d`,
    level,
  });
}

const transports = [
  buildDailyFileTransport({ filename: 'app', level: env.LOG_LEVEL }),
  buildDailyFileTransport({ filename: 'error', level: 'error' }),
];

// Outside production, logs are also printed to the terminal for easier debugging
if (!env.isProduction) {
  transports.push(new winston.transports.Console({ format: consoleFormat }));
}

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: fileFormat,
  defaultMeta: { app: env.APP_NAME },
  transports,
  silent: env.isTest,
});
