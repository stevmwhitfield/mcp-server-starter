import type { Dependencies } from '#/config/deps.js';
import { McpServer } from '@modelcontextprotocol/server';
import { env } from '#/config/env.js';
import { registerGetVersionTool } from '#/mcp/tools/get-version.js';

export function newMcpServer(deps: Dependencies): McpServer {
    const server = new McpServer({
        name: env.APP_NAME,
        version: deps.version,
    });

    registerGetVersionTool(server, deps);

    return server;
}
