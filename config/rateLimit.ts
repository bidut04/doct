import {type Options } from 'express-rate-limit';

// ─── Rate Limit Configuration ─────────────────────────────────────────────────
// Default: 100 requests per IP per 15 minutes
// Override via environment variables for different environments

export const rateLimitConfig: Partial<Options> = {
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '900000', 10), // 15 min
  max:      parseInt(process.env.RATE_LIMIT_MAX       ?? '100',    10), // requests per window

  // Standard rate limit headers (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset)
  standardHeaders: 'draft-7',

  // Disable legacy X-RateLimit-* headers
  legacyHeaders: false,

  // Custom response when limit is exceeded
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        statusCode: 429,
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please slow down and try again later.',
      },
    });
  },

  // Skip rate limiting for trusted IPs (e.g. internal services)
  skip: (req) => {
    const trustedIPs = (process.env.TRUSTED_IPS ?? '').split(',').map((ip) => ip.trim());
    return trustedIPs.includes(req.ip ?? '');
  },
};

// ─── Stricter Limiter for Auth Routes ─────────────────────────────────────────
// Apply this to /auth/login, /auth/register, /auth/forgot-password

export const authRateLimitConfig: Partial<Options> = {
  ...rateLimitConfig,
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 10,                    // Only 10 attempts per window
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        statusCode: 429,
        code: 'TOO_MANY_AUTH_ATTEMPTS',
        message: 'Too many authentication attempts. Try again after 15 minutes.',
      },
    });
  },
};