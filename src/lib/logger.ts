import { hostname } from 'node:os';
import pino from 'pino';
import { env } from '#/config/env.js';

const isProduction = env.NODE_ENV === 'production';

const SENSITIVE_KEY = /pass(word)?|secret|token|api[-_]?key|authorization|cookie|credential/i;

function sanitize(value: unknown, depth = 0): unknown {
    if (depth > 6) return '[depth limit]';
    if (typeof value === 'string') {
        return value.length > 500 ? `${value.slice(0, 500)}… [${value.length} chars]` : value;
    }
    if (Array.isArray(value)) return value.slice(0, 20).map(v => sanitize(v, depth + 1));
    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([k, v]) => [k, SENSITIVE_KEY.test(k) ? '[REDACTED]' : sanitize(v, depth + 1)]),
        );
    }
    return value;
}

export const pinoLogger = pino({
    level: env.LOG_LEVEL,
    base: {
        service: env.APP_NAME,
        env: env.NODE_ENV,
        hostname: hostname(),
    },
    formatters: {
        level: label => ({ level: label }),
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
        paths: [
            '*.password',
            '*.Password',
            '*.secret',
            '*.token',
            '*.accessToken',
            '*.refreshToken',
            '*.key',
            '*.apiKey',
            'req.headers.authorization',
            'req.headers.cookie',
            'req.headers["x-api-key"]',
            'req.headers["x-auth-token"]',
        ],
        censor: '[REDACTED]',
    },
    serializers: {
        err: pino.stdSerializers.err,
        req: pino.stdSerializers.req,
        input: sanitize,
        output: sanitize,
    },
    ...(isProduction
        ? {}
        : {
                transport: {
                    target: 'pino-pretty',
                    options: {
                        colorize: true,
                        translateTime: 'SYS:yyyy-mm-dd HH:MM:ss.l',
                        ignore: 'pid,hostname,env,service',
                    },
                },
            }
    ),
});

export type AppLogger = typeof pinoLogger;
