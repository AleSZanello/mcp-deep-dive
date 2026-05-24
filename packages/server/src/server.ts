/**
 * McpServer factory.
 *
 * Wires the three capability handlers (tools, resources, prompts) into a single
 * server instance. Transport choice happens one level up in transports/*.ts.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { FrameLogger } from "@mcp-deep-dive/shared";

import { registerTools } from "./capabilities/tools.js";
import { registerResources } from "./capabilities/resources.js";
import { registerPrompts } from "./capabilities/prompts.js";
import { NotesStorage } from "./storage/notes-fs.js";

export interface ServerOptions {
  notesDir: string;
  logger?: FrameLogger;
}

export function createServer(opts: ServerOptions): McpServer {
  const server = new McpServer(
    {
      name: "notes-server",
      version: "0.1.0",
    },
    {
      capabilities: {
        tools: { listChanged: true },
        resources: { listChanged: true, subscribe: false },
        prompts: { listChanged: true },
      },
    },
  );

  const storage = new NotesStorage(opts.notesDir);
  registerTools(server, storage);
  registerResources(server, storage);
  registerPrompts(server, storage);

  return server;
}
