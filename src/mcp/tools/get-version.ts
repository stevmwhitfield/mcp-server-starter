import type { McpServer } from '@modelcontextprotocol/server';
import type { Dependencies } from '#/config/deps.js';
import { z } from 'zod';

export type VersionResult = Readonly<{ version: string }>;

function getVersion(deps: Dependencies): VersionResult {
    return { version: deps.version };
}

const inputSchema = z.object({});
const outputSchema = z.object({ version: z.string() });

export function registerGetVersionTool(server: McpServer, deps: Dependencies): void {
    server.registerTool('get_version', {
        title: 'Get Version',
        description: 'Get version of this MCP server',
        inputSchema,
        outputSchema,
    }, () => {
        const result = getVersion(deps);
        return {
            content: [{ type: 'text', text: deps.version }],
            structuredContent: result,
        };
    });
}
