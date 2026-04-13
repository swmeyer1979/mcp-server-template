# mcp-server-template

Minimal TypeScript scaffold for building [Model Context Protocol](https://modelcontextprotocol.io) servers. Clone, rename, replace the example tool — ship your own MCP server in under an hour.

## Architecture

```mermaid
flowchart LR
    Client["MCP Client<br/>(Claude Desktop / Cursor /<br/>custom agent)"]
    Transport["stdio transport<br/>(JSON-RPC over stdin/stdout)"]
    Server["MCP Server<br/>(this template)"]
    Tools["Tools<br/>e.g. echo"]
    Resources["Resources<br/>e.g. template://readme"]
    Prompts["Prompts<br/>e.g. describe_template"]
    Your["Your logic<br/>(replace the example)"]

    Client <-->|MCP messages| Transport
    Transport <--> Server
    Server --> Tools
    Server --> Resources
    Server --> Prompts
    Tools --> Your
    Resources --> Your
    Prompts --> Your
```

The template wires up the three MCP message types (tools, resources, prompts) behind a `stdio` transport so you can verify every surface area works end-to-end before replacing the example with your own logic.

## Why

Every new MCP server ends up re-solving the same boilerplate: transport wiring, handler registration, schema validation, stdio logging, Claude Desktop config. This template is the minimum viable MCP server that (a) actually runs, (b) exposes one tool, one resource, and one prompt so you can verify all three message types end-to-end, and (c) gets out of your way.

Use it as the starting point for production MCP servers. No frameworks, no dependencies beyond the official SDK and Zod.

## Quick start

```bash
npm install
npm run dev        # tsx watch mode
# or
npm run build && npm start
```

Verify the server is alive by wiring it into Claude Desktop (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "template": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server-template/dist/index.js"]
    }
  }
}
```

Restart Claude Desktop. You should see a new `echo` tool, a `template://readme` resource, and a `describe_template` prompt available in the MCP menu.

## What's in the box

```text
src/index.ts      # the whole server — ~130 lines, fully commented
tsconfig.json     # strict TS, ES2022, NodeNext modules
package.json      # @modelcontextprotocol/sdk + zod, node >=22
```

One file. Read it, delete the example tool, add your own.

## Design choices

- **ESM + NodeNext.** MCP SDK assumes ESM and that's where TypeScript tooling is heading. No CJS.
- **Zod for input validation.** The SDK accepts raw JSON Schema in tool definitions, but Zod gives you typed parsing at the handler boundary with a single `schema.parse(args)` call.
- **stdio transport.** Stdin/stdout for messages, stderr for logs. Never write logs to stdout — it corrupts the protocol stream.
- **Separate `TOOLS` / `RESOURCES` / `PROMPTS` arrays.** Declarative surface area at the top of the file; handlers reference them by name. Easy to read, easy to extend.
- **Single-file intentionally.** Split into modules once your server is doing something real. Until then, one file is faster to navigate than a seven-directory cathedral.

## Extending it

**To add a new tool:**

1. Define a Zod schema for the input (next to `EchoInput`).
2. Add an entry to the `TOOLS` array with a JSON Schema equivalent.
3. Add a `case` to the `CallToolRequestSchema` handler.

**To add a new resource:** add to `RESOURCES`, add a `case` to `ReadResourceRequestSchema`.

**To add a new prompt:** add to `PROMPTS`, add a `case` to `GetPromptRequestSchema`.

**To add persistence:** wire up SQLite, PostgreSQL, or a local vector store (e.g. sqlite-vec for embeddings). Keep it out of the handler layer — use a repository module.

## Stack

| Layer      | Choice                       |
| ---------- | ---------------------------- |
| Language   | TypeScript 5.6+              |
| Runtime    | Node 22+                     |
| SDK        | `@modelcontextprotocol/sdk`  |
| Validation | `zod`                        |
| Transport  | stdio                        |

## Status

Template / reference. Runs. Not a framework — don't expect plugins, middleware, or magic. If you want those, build them on top.

## License

MIT
