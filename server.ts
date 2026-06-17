import 'dotenv/config';                     // Must be first — loads .env before anything else
import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';

import app from './app.ts';
import { logger } from './utils/logger.ts';
 import { connectDatabase } from './config/database.ts';
import { validateEnv } from './config/validateEnv.ts';

// ─── Environment Validation ───────────────────────────────────────────────────

validateEnv();   // Throws immediately if required vars are missing

// ─── Constants ────────────────────────────────────────────────────────────────

const PORT      = parseInt(process.env.PORT ?? '3000', 10);
const HOST      = process.env.HOST ?? '0.0.0.0';
const NODE_ENV  = process.env.NODE_ENV ?? 'development';
const USE_HTTPS = process.env.USE_HTTPS === 'true';

// ─── Server Factory ───────────────────────────────────────────────────────────

function createServer(): http.Server | https.Server {
  if (USE_HTTPS) {
    const sslOptions: https.ServerOptions = {
      key:  fs.readFileSync(path.resolve(process.env.SSL_KEY_PATH!)),
      cert: fs.readFileSync(path.resolve(process.env.SSL_CERT_PATH!)),
    };
    return https.createServer(sslOptions, app);
  }
  return http.createServer(app);
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

async function bootstrap(): Promise<void> {
  try {
    // 1. Validate environment
    logger.info(`Starting server in "${NODE_ENV}" mode...`);

    // 2. Connect to database (remove if not using one)
   await connectDatabase();
    logger.info('Database connection established.');

    // 3. Create and start HTTP/HTTPS server
    const server = createServer();

    server.listen(PORT, HOST, () => {
      const protocol = USE_HTTPS ? 'https' : 'http';
      logger.info(`Server listening on ${protocol}://${HOST}:${PORT}`);
    });

    // 4. Graceful shutdown
    setupGracefulShutdown(server);

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// ─── Graceful Shutdown ────────────────────────────────────────────────────────

function setupGracefulShutdown(server: http.Server | https.Server): void {
  let isShuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    // Stop accepting new connections
    server.close(async (err) => {
      if (err) {
        logger.error('Error while closing server:', err);
        process.exit(1);
      }

      try {
        // Close DB connections, flush logs, cleanup resources
        // await disconnectDatabase();
        // await flushLogs();

        logger.info('Graceful shutdown complete. Goodbye.');
        process.exit(0);
      } catch (cleanupError) {
        logger.error('Error during cleanup:', cleanupError);
        process.exit(1);
      }
    });

    // Force kill after 30 seconds if graceful shutdown hangs
    setTimeout(() => {
      logger.error('Graceful shutdown timed out. Forcing exit.');
      process.exit(1);
    }, 30_000).unref();
  };

  // OS termination signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));  // Kubernetes / Docker stop
  process.on('SIGINT',  () => shutdown('SIGINT'));   // Ctrl+C in terminal

  // Unhandled promise rejection — log and exit (Node ≥ 15 exits by default)
  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection:', reason);
    shutdown('unhandledRejection');
  });

  // Uncaught synchronous exception — always fatal
  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', error);
    shutdown('uncaughtException');
  });
}

// ─── Run ──────────────────────────────────────────────────────────────────────

bootstrap();