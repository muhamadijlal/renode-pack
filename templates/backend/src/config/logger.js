/**
 * Logger aplikasi (winston).
 *
 * File log disimpan di storage/logs/ dan otomatis dirotasi 1 file per hari:
 *   storage/logs/app-2026-12-02.log    -> semua log (info, warn, error, ...)
 *   storage/logs/error-2026-12-02.log  -> khusus error, biar cepat dicari
 * File yang lebih tua dari LOG_RETENTION_DAYS otomatis dihapus.
 *
 * Cara pakai:
 *   import { logger } from '../config/logger.js';
 *   logger.info('User login', { userId: 1 });
 *   logger.error('Gagal kirim email', { error });
 *
 * JANGAN log password, token, atau data pribadi.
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

// Di development, log juga tampil di terminal biar enak debugging
if (!env.isProduction) {
  transports.push(new winston.transports.Console({ format: consoleFormat }));
}

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: fileFormat,
  defaultMeta: { app: env.APP_NAME },
  transports,
  silent: env.NODE_ENV === 'test',
});
