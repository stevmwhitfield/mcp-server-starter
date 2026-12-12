import type { Context } from 'hono';
import type { AppEnv } from '#/config/env.js';
import { createMcpHonoApp } from '@modelcontextprotocol/hono';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { except } from 'hono/combine';
import { compress } from 'hono/compress';
import { cors } from 'hono/cors';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { timeout } from 'hono/timeout';
import { timing } from 'hono/timing';
import { newDependencies } from '#/config/deps.js';
import { newMcpServer } from '#/mcp/server.js';
import { logger } from '#/middleware/logger.js';
import { notFoundHandler } from '#/middleware/not-found.js';
import { errorHandler } from '#/middleware/on-error.js';
import { newAuth } from '../middleware/auth.js';

function parseCsv(value: string): string[] {
    return value.split(',').map(item => item.trim()).filter(Boolean);
}

function safeOrigin(origin: string): string {
    const url = new URL(origin);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error(`unsupported mcp origin: ${origin}`);
    }
    return url.hostname;
}

export function newApp(env: AppEnv) {
    const deps = newDependencies();

    const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1']);
    const isLoopback = loopbackHosts.has(env.HOST.toLowerCase());

    const allowedHosts = parseCsv(env.MCP_ALLOWED_HOSTS ?? '');

    const corsOrigins = env.MCP_ALLOWED_ORIGINS === undefined && env.isDevelopment
        ? []
        : parseCsv(env.MCP_ALLOWED_ORIGINS ?? '');

    const allowedOriginHostnames = [...new Set(corsOrigins.map(safeOrigin))];

    if (!isLoopback && allowedHosts.length === 0) {
        throw new Error('MCP_ALLOWED_HOSTS must be configured when HOST is not a loopback address');
    }

    const app = createMcpHonoApp({
        host: env.HOST,
        maxRequestBodySize: 1024 * 1024,
        allowedOrigins: allowedOriginHostnames,
        ...(isLoopback ? {} : { allowedHosts }),
    });

    app.use(requestId());
    app.use(timing());
    app.use(secureHeaders());
    app.use(compress());
    app.use('*', except('/mcp', timeout(10_000)));
    app.use(logger);

    app.use('/mcp', cors({
        origin: corsOrigins,
        allowMethods: ['GET', 'POST', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'Authorization', 'Mcp-Session-Id', 'MCP-Protocol-Version', 'Mcp-Method', 'Mcp-Name'],
        exposeHeaders: ['Mcp-Session-Id', 'Retry-After', 'X-Request-Id'],
        credentials: true,
        maxAge: 86400,
    }));

    app.use('*', except('/healthz', newAuth(env)));

    app.notFound(notFoundHandler);
    app.onError(errorHandler);

    app.get('/healthz', c => c.json({ status: 'ok', version: deps.version }));

    const mcpHandler = createMcpHandler(() => newMcpServer(deps));

    app.all('/mcp', (c: Context) => mcpHandler.fetch(c.req.raw, { parsedBody: c.get('parsedBody') }));

    return app;
}
