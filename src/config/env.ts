import process, { loadEnvFile } from 'node:process';
import { z } from 'zod';
import packageJSON from '../../package.json' with { type: 'json' };

const EnvSchema = z
    .object({
        APP_NAME: z.string().trim().min(1).default('mcp-server-starter'),
        APP_VERSION: z.string(),
        NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
        HOST: z.string().trim().min(1).optional(),
        PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
        LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
        SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(120_000).default(10_000),
        RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1_000).max(3_600_000).default(60_000),
        RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).max(100_000).default(120),
        RATE_LIMIT_BURST: z.coerce.number().int().positive().default(30),
        RATE_LIMIT_TOOL_CALL_MAX_REQUESTS: z.coerce.number().int().positive().default(30),
        RATE_LIMIT_MAX_KEYS: z.coerce.number().int().positive().default(10_000),
        TRUSTED_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
        MCP_AUTH_USER: z.string().trim().min(1),
        MCP_AUTH_PASS: z.string().trim().min(32),
    })
    .transform(e => ({
        ...e,
        HOST: e.HOST ?? (e.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost'),
        isProduction: e.NODE_ENV === 'production',
        isDevelopment: e.NODE_ENV === 'development',
        isTest: e.NODE_ENV === 'test',
    }));

export type AppEnv = z.infer<typeof EnvSchema>;
export type NodeEnv = AppEnv['NODE_ENV'];

function loadEnv(source: NodeJS.ProcessEnv = process.env): Readonly<AppEnv> {
    if (process.env['NODE_ENV'] !== 'production') {
        try {
            loadEnvFile();
        } catch (err) {
            if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
                console.warn('.env file not found... falling back to existing environment and defaults');
            } else {
                throw err;
            }
        }
    }

    const parsed = EnvSchema.safeParse({ ...source, APP_VERSION: packageJSON.version });
    if (!parsed.success) {
        throw new Error(`invalid env config\n${z.prettifyError(parsed.error)}`);
    }
    return Object.freeze(parsed.data);
}

export const env = loadEnv();
