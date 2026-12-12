import type { ServerType } from '@hono/node-server';
import process from 'node:process';
import { serve } from '@hono/node-server';
import { env } from '#/config/env.js';
import { newApp } from '#/http/app.js';
import { pinoLogger as log } from '#/lib/logger.js';

let isShuttingDown = false;

function shutdown(server: ServerType, signal: NodeJS.Signals): void {
    if (isShuttingDown) return;

    isShuttingDown = true;
    log.warn(`${signal} received... shutting down gracefully`);

    const forceExitTimer = setTimeout(() => {
        log.error('graceful shutdown timed out... forcing exit');
        process.exit(1);
    }, env.SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref();

    server.close((err) => {
        void (() => {
            if (err) {
                log.error({ err }, 'error while closing server');
                process.exit(1);
            }
            clearTimeout(forceExitTimer);
            process.exit(0);
        })();
    });
}

function run() {
    const app = newApp(env);

    const server = serve({ fetch: app.fetch, hostname: env.HOST, port: env.PORT }, (info) => {
        log.info({ port: info.port, host: env.HOST }, `MCP server is available at http://${env.HOST}:${info.port}/mcp`);
    });

    process.once('SIGINT', () => {
        shutdown(server, 'SIGINT');
    });

    process.once('SIGTERM', () => {
        shutdown(server, 'SIGTERM');
    });

    process.on('unhandledRejection', (reason) => {
        log.error({ reason }, 'unhandled promise rejection');
    });

    process.on('uncaughtException', (reason) => {
        log.fatal({ reason }, 'unhandled exception');
        process.exit(1);
    });
}

try {
    run();
} catch (err) {
    log.fatal({ err }, 'server failed to run');
    process.exit(1);
}
