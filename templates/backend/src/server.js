/**
 * App entry point: check the database connection, then start the server.
 * (The .env is validated first, when config/env.js is imported.)
 */
import { app } from './app.js';
import { db } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function checkDatabaseConnection() {
  try {
    await db.raw('SELECT 1');
    logger.info(`Connected to database "${env.DB_NAME}"`);
  } catch (error) {
    throw new Error(`Cannot connect to the database. Check DB_* in .env (${error.code ?? error.message})`, {
      cause: error,
    });
  }
}

async function startServer() {
  await checkDatabaseConnection();

  const server = app.listen(env.APP_PORT, () => {
    logger.info(`Server running at http://localhost:${env.APP_PORT} (${env.NODE_ENV})`);
  });

  // Shut down cleanly on Ctrl+C / stop signal
  const shutdown = async (signal) => {
    logger.info(`${signal} received, shutting down...`);
    server.close();
    await db.destroy();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

// Errors that escape everywhere else are still logged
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
