import express, { type Application, type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import bodyParser from 'body-parser';

import { errorHandler } from './middlewares/errorHandler.ts';
import { notFoundHandler } from './middlewares/notfoundHandler.ts';
import { requestId } from './middlewares/requestedId.ts';
import { logger } from './utils/logger.ts';
import { corsOptions } from './config/cors.ts';
import { rateLimitConfig } from './config/rateLimit.ts';
import authRouter from './src/auth/routes/v1/auth.routes.ts';
// import router from './routes';

class App {
  public readonly express: Application;

  constructor() {
    this.express = express();
    this.initializeSecurity();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  // ─── Security ────────────────────────────────────────────────────────────────

  private initializeSecurity(): void {
    // Sets various HTTP headers for security
    this.express.use(helmet());

    // Disable fingerprinting
    this.express.disable('x-powered-by');

    // Trust proxy (for reverse proxies like Nginx, AWS ALB)
    this.express.set('trust proxy', 1);

    // CORS
    this.express.use(cors(corsOptions));

    // Global rate limiter
    this.express.use(rateLimit(rateLimitConfig));
  }

  // ─── Middlewares ─────────────────────────────────────────────────────────────

  private initializeMiddlewares(): void {
    // Unique request ID per request (useful for tracing)
    this.express.use(requestId);

    // HTTP request logging
    this.express.use(
      morgan('combined', {
        stream: { write: (msg: string) => logger.http(msg.trim()) },
        skip: (_req: Request, res: Response) => res.statusCode < 400,
      }),
    );

    // Body parsing
    this.express.use(bodyParser.json({ limit: '10mb' }));
    this.express.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

    // Gzip compression
    this.express.use(compression());

    // Health check (bypass auth and rate limit)
    this.express.get('/health', (_req: Request, res: Response) => {
      res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV ?? 'development',
      });
    });
  }

  // ─── Routes ──────────────────────────────────────────────────────────────────

  private initializeRoutes(): void {
    // Auth routes
    // Mounts: POST /auth/register and POST /auth/login
    this.express.use('/api/v1/auth', authRouter);
  }

  // ─── Error Handling ──────────────────────────────────────────────────────────

  private initializeErrorHandling(): void {
    // 404 handler — must come after all routes
    this.express.use(notFoundHandler);

    // Global error handler — must be last and have 4 params
    this.express.use(
      (err: Error, req: Request, res: Response, next: NextFunction) => {
        errorHandler(err, req, res, next);
      },
    );
  }
}

export default new App().express;