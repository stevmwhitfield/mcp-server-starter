/**
 * IMPORTANT:
 * This is an extremely basic client to demo the MCP server. Real use should
 * use a properly built client instead.
*/

/* eslint-disable no-console -- allowed for client demo */

import { Buffer } from 'node:buffer';
import process from 'node:process';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { env } from './config/env.js';

const client = new Client({ name: 'mcp-starter-client', version: '0.0.1' });

const url = new URL('http://localhost:3000/mcp');
const credentials = Buffer.from(`${env.MCP_AUTH_USER}:${env.MCP_AUTH_PASS}`).toString('base64');

const transport = new StreamableHTTPClientTransport(url, {
    requestInit: {
        headers: {
            Authorization: `Basic ${credentials}`,
        },
    },
});

try {
    await client.connect(transport);

    const serverInfo = client.getServerVersion();
    console.log(`connected to ${serverInfo?.name} on version ${serverInfo?.version}`);

    const { tools } = await client.listTools();
    console.log(`tools:\n${tools.map(t => t.name).join('\n')}`);

    const versionResult = await client.callTool({ name: 'get_version' });
    if (versionResult.isError) {
        console.error('tool error for get_version:', versionResult.content);
    } else {
        console.log('get_version():', versionResult.content);
    }
} catch (err) {
    console.error('server failed to run:', err);
    process.exitCode = 1;
} finally {
    await client.close();
}
