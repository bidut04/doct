import { type CorsOptions } from 'cors';

// ─── Allowed Origins ──────────────────────────────────────────────────────────

const ALLOWED_ORIGINS: string[] = (
  process.env.ALLOWED_ORIGINS ?? 'http://localhost:3000'
)
  .split(',')
  .map((o) => o.trim());

// ─── CORS Options ─────────────────────────────────────────────────────────────

export const corsOptions: CorsOptions = {
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) => {
    // Allow server-to-server requests (no origin) and whitelisted origins
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: Origin '${origin}' is not allowed`));
    }
  },

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Request-ID',
    'X-Api-Key',
  ],

  exposedHeaders: ['X-Request-ID', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'],

  credentials: true,          // Allow cookies / Authorization headers

  maxAge: 86_400,             // Pre-flight cache: 24 hours (in seconds)

  optionsSuccessStatus: 204,  // Some legacy browsers choke on 200 for OPTIONS
};