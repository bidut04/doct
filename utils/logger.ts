import winston, { format, transports } from 'winston';

const { combine, timestamp, printf, colorize, errors, json } = format;

// ─── Environment ──────────────────────────────────────────────────────────────

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const LOG_LEVEL     = process.env.LOG_LEVEL ?? (IS_PRODUCTION ? 'info' : 'debug');

// ─── Custom Dev Format ────────────────────────────────────────────────────────

const devFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
  const base = `${timestamp} [${level}]: ${stack ?? message}`;
  const extra = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
  return base + extra;
});

// ─── Transports ───────────────────────────────────────────────────────────────

const consoleTransport = new transports.Console({
  format: IS_PRODUCTION
    ? combine(timestamp(), errors({ stack: true }), json())
    : combine(
        colorize({ all: true }),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        devFormat,
      ),
});

const fileErrorTransport = new transports.File({
  filename: 'logs/error.log',
  level: 'error',
  format: combine(timestamp(), errors({ stack: true }), json()),
  maxsize: 10 * 1024 * 1024,   // 10 MB
  maxFiles: 5,
  tailable: true,
});

const fileCombinedTransport = new transports.File({
  filename: 'logs/combined.log',
  format: combine(timestamp(), errors({ stack: true }), json()),
  maxsize: 20 * 1024 * 1024,   // 20 MB
  maxFiles: 10,
  tailable: true,
});

// ─── Logger Instance ──────────────────────────────────────────────────────────

export const logger = winston.createLogger({
  level: LOG_LEVEL,
  levels: winston.config.npm.levels,   // error, warn, info, http, verbose, debug, silly
  defaultMeta: {
    service: process.env.SERVICE_NAME ?? 'api',
    env:     process.env.NODE_ENV ?? 'development',
  },
  transports: [
    consoleTransport,
    ...(IS_PRODUCTION ? [fileErrorTransport, fileCombinedTransport] : []),
  ],
  // Never crash the process on logger errors
  exitOnError: false,
});

// ─── Stream for Morgan ────────────────────────────────────────────────────────
// Morgan pipes HTTP logs through winston at 'http' level

export const morganStream = {
  write: (message: string) => logger.http(message.trim()),
};