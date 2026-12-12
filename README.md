# MCP Server Starter

A [Hono](https://hono.dev) MCP server with decent defaults to help new MCP server projects get to the important bits faster.

## How to use

Install dependencies.

```bash
pnpm install
```

### Running the server

Run the server in watch mode

```bash
pnpm dev
```

or build and start the server.

```bash
pnpm build && pnpm start
```

### Running the client

The client connects to the server, lists the available tools, and calls the `get_version` tool.

```bash
pnpm exec tsx src/client.ts
```

## Config

```json
{
  "mcpServers": {
    "server-starter": {
      "type": "http",
      "url": "http://localhost:3000/mcp",
      "headers": {
        "Authorization": "Basic ${AUTH}"
      }
    }
  }
}
```

## Tools

The current version of the starter only exposes one tool.

### `get_version`

Returns the version of the MCP server.
