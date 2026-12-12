import type { Context } from 'hono';
import type { Logger } from 'pino';
import { defineMiddleware } from 'hono/handler';
import { pinoLogger } from '#/lib/logger.js';

declare module 'hono' {
    interface ContextVariableMap {
        logger: Logger;
        rpc?: { method?: string; tool?: string };
    }
}

interface RpcMessage {
    id?: number | string;
    method?: string;
    params?: {
        name?: string;
        protocolVersion: string;
        clientInfo?: { name?: string; version?: string };
        arguments?: unknown;
    };
}

interface RpcLogData {
    rpcId?: number | string;
    rpcMethod?: string;
    client?: { name?: string; version?: string };
    protocolVersion?: string;
    tool?: string;
    input?: unknown;
}

async function describeRpc(c: Context): Promise<RpcLogData> {
    if (c.req.method !== 'POST') return {};
    if (!c.req.header('Content-Type')?.includes('application/json')) return {};

    try {
        const msg = await c.req.raw.clone().json() as RpcMessage;
        return {
            rpcId: msg.id,
            rpcMethod: msg.method,
            client: msg.params?.clientInfo,
            protocolVersion: msg.params?.protocolVersion,
            tool: msg.method === 'tools/call' ? msg.params?.name : undefined,
            input: msg.method === 'tools/call' ? msg.params?.arguments : undefined,
        };
    } catch {
        return {};
    }
}

export const logger = defineMiddleware(async (c, next) => {
    const { input, ...rpc } = await describeRpc(c);

    c.set('rpc', { method: rpc.rpcMethod, tool: rpc.tool });

    const mcp = Object.fromEntries(
        Object.entries({
            requestId: rpc.rpcId,
            sessionId: c.req.header('mcp-session-id'),
            client: rpc.client,
            protocolVersion: c.req.header('mcp-protocol-version') ?? rpc.protocolVersion,
            method: rpc.rpcMethod,
            tool: rpc.tool,
        }).filter(([, v]) => v !== undefined),
    );

    const log = pinoLogger.child({
        requestId: c.get('requestId'),
        ...(Object.keys(mcp).length > 0 && { mcp }),
    });
    c.set('logger', log);

    const start = performance.now();
    log.debug({ userAgent: c.req.header('User-Agent'), input }, 'request started');

    await next();

    const durationMs = Math.round(performance.now() - start);
    const status = c.res.status;
    const data = {
        req: { method: c.req.method, url: c.req.path },
        res: { statusCode: status },
        durationMs,
        ...(c.error && { err: c.error }),
    };

    const isProbe = ['/health', '/healthz'].includes(c.req.path);

    if (status >= 500) {
        log.error(data, 'request failed');
    } else if (status >= 400) {
        log.warn(data, 'request rejected');
    } else if (isProbe) {
        log.debug(data, 'request completed');
    } else {
        log.info(data, 'request completed');
    }
});
