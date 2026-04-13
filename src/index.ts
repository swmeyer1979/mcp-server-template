#!/usr/bin/env node
/**
 * mcp-server-template
 *
 * Minimal Model Context Protocol server scaffold.
 * Exposes one tool, one resource, and one prompt so you can verify the
 * transport end-to-end before ripping out the example and building your own.
 *
 * Run locally:
 *   npm install
 *   npm run dev
 *
 * Wire to Claude Desktop:
 *   "mcpServers": {
 *     "template": {
 *       "command": "node",
 *       "args": ["/absolute/path/to/dist/index.js"]
 *     }
 *   }
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// ---------- Tool definitions ----------

const EchoInput = z.object({
  message: z.string().describe("Text to echo back"),
});

const TOOLS = [
  {
    name: "echo",
    description:
      "Echo back the input string. Replace this with your real tool — it exists only to prove the transport is alive.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string", description: "Text to echo back" },
      },
      required: ["message"],
    },
  },
] as const;

// ---------- Resource definitions ----------

const RESOURCES = [
  {
    uri: "template://readme",
    name: "Template README",
    description: "A static resource returning a short description of this template.",
    mimeType: "text/plain",
  },
];

// ---------- Prompt definitions ----------

const PROMPTS = [
  {
    name: "describe_template",
    description: "Ask the model to describe what this MCP server does.",
    arguments: [],
  },
];

// ---------- Server wiring ----------

const server = new Server(
  {
    name: "mcp-server-template",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  if (req.params.name !== "echo") {
    throw new Error(`Unknown tool: ${req.params.name}`);
  }
  const { message } = EchoInput.parse(req.params.arguments ?? {});
  return {
    content: [{ type: "text", text: message }],
  };
});

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: RESOURCES,
}));

server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
  if (req.params.uri !== "template://readme") {
    throw new Error(`Unknown resource: ${req.params.uri}`);
  }
  return {
    contents: [
      {
        uri: req.params.uri,
        mimeType: "text/plain",
        text: "mcp-server-template — replace this resource with your real data source.",
      },
    ],
  };
});

server.setRequestHandler(ListPromptsRequestSchema, async () => ({ prompts: PROMPTS }));

server.setRequestHandler(GetPromptRequestSchema, async (req) => {
  if (req.params.name !== "describe_template") {
    throw new Error(`Unknown prompt: ${req.params.name}`);
  }
  return {
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: "Briefly describe what this MCP server exposes (tools, resources, prompts) and how you would use it.",
        },
      },
    ],
  };
});

// ---------- Main ----------

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // MCP servers communicate over stdio — log only to stderr.
  console.error("mcp-server-template running on stdio");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
