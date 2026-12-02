/**
 * Titik masuk aplikasi: cek koneksi database, lalu jalankan server.
 */
import { app } from './app.js';
import { db } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function checkDatabaseConnection() {
  try {
    await db.raw('SELECT 1');
    logger.info('Database terhubung');
  } catch (error) {
    throw new Error(`Gagal konek ke database. Cek DB_* di .env`, { cause: error });
  }
}

async function startServer() {
  await checkDatabaseConnection();

  const server = app.listen(env.APP_PORT, () => {
    logger.info(`Server jalan di http://localhost:${env.APP_PORT} (${env.NODE_ENV})`);
  });

  // Matikan server dengan rapi saat Ctrl+C / di-stop
  const shutdown = async (signal) => {
    logger.info(`${signal} diterima, mematikan server...`);
    server.close();
    await db.destroy();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

// Error yang lolos dari mana pun tetap tercatat di log
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', { reason: reason?.stack ?? reason });
});
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { stack: error.stack });
  process.exit(1);
});

startServer().catch((error) => {
  logger.error(error.message, { cause: error.cause?.message });
  process.exit(1);
});
