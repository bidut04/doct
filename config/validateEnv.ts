import { cleanEnv, str, port, bool, num, url } from 'envalid';

// ─── Validate & Parse Environment Variables ───────────────────────────────────
// Throws immediately on startup if any required variable is missing or invalid.
// After this runs, all env vars are typed and safe to use.

export const validateEnv = () => {
  cleanEnv(process.env, {

    // ── App ────────────────────────────────────────────────────────────────────
    NODE_ENV: str({
      choices: ['development', 'production', 'test'],
      default:  'development',
      docs:     'Application runtime environment',
    }),

    PORT: port({
      default:  3000,
      docs:     'Port the HTTP server listens on',
    }),

    HOST: str({
      default:  '0.0.0.0',
      docs:     'Host the HTTP server binds to',
    }),

    SERVICE_NAME: str({
      default:  'api',
      docs:     'Name shown in logs and traces',
    }),

    // ── Security ───────────────────────────────────────────────────────────────
    JWT_SECRET: str({
      docs: 'Secret key for signing JWT tokens (min 32 chars recommended)',
    }),

    JWT_EXPIRES_IN: str({
      default:  '7d',
      docs:     'JWT expiry e.g. 15m | 1h | 7d',
    }),

    // ── Database ───────────────────────────────────────────────────────────────
    DATABASE_URL: url({
      docs: 'Full connection string e.g. postgresql://user:pass@host:5432/db',
    }),

    DB_POOL_MIN: num({
      default:  2,
      docs:     'Minimum DB connection pool size',
    }),

    DB_POOL_MAX: num({
      default:  10,
      docs:     'Maximum DB connection pool size',
    }),

    // ── CORS ───────────────────────────────────────────────────────────────────
    ALLOWED_ORIGINS: str({
      default:  'http://localhost:3000',
      docs:     'Comma-separated list of allowed CORS origins',
    }),

    // ── Rate Limiting ──────────────────────────────────────────────────────────
    RATE_LIMIT_WINDOW_MS: num({
      default:  900_000,   // 15 minutes
      docs:     'Rate limit window in milliseconds',
    }),

    RATE_LIMIT_MAX: num({
      default:  100,
      docs:     'Max requests per IP per window',
    }),

    TRUSTED_IPS: str({
      default:  '',
      docs:     'Comma-separated IPs that bypass rate limiting',
    }),

    // ── Logging ────────────────────────────────────────────────────────────────
    LOG_LEVEL: str({
      choices:  ['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'],
      default:  'info',
      docs:     'Winston log level',
    }),

    // ── HTTPS (optional) ───────────────────────────────────────────────────────
    USE_HTTPS: bool({
      default:  false,
      docs:     'Enable HTTPS server (requires SSL_KEY_PATH and SSL_CERT_PATH)',
    }),

    SSL_KEY_PATH: str({
      default:  '',
      docs:     'Absolute path to SSL private key file (required if USE_HTTPS=true)',
    }),

    SSL_CERT_PATH: str({
      default:  '',
      docs:     'Absolute path to SSL certificate file (required if USE_HTTPS=true)',
    }),

  });
};