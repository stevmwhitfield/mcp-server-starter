import type { AppEnv, NodeEnv } from '#/config/env.js';
import { StreamableHTTPTransport } from '@hono/mcp';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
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

export function newApp(env: AppEnv) {
    const deps = newDependencies();

    const app = new Hono();

    app.use(requestId());
    app.use(timing());
    app.use(secureHeaders());
    app.use(compress());
    app.use(bodyLimit({ maxSize: 1024 * 1024 })); // 1 MB
    app.use(timeout(10_000));
    app.use(logger);

    const allowedOrigins: Record<NodeEnv, string[]> = {
        development: ['http://localhost:5173'],
        production: [],
        test: [],
    };
    app.use('/mcp', cors({
        origin: allowedOrigins[env.NODE_ENV],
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

    app.all('/mcp', async (c) => {
        const mcpServer = newMcpServer(deps);
        const transport = new StreamableHTTPTransport();

        await mcpServer.connect(transport);

        return transport.handleRequest(c);
    });

    return app;
}
