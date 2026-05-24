#!/usr/bin/env node
/**
 * MCP client CLI — raw @modelcontextprotocol/sdk, no LangChain.
 *
 * Commands:
 *   ls                              list tools, resources, prompts
 *   call <tool> [--arg key=value]   invoke a tool
 *   read <uri>                      read a resource
 *   prompt <name> [--arg k=v]       render a prompt
 *   trace                           full handshake dump
 *
 * Connection options (any command):
 *   --transport stdio (default) | http
 *   --command "tsx ../server/src/index.ts stdio"     (for stdio)
 *   --url http://localhost:3333/mcp                  (for http)
 */
import { Command } from "commander";

import type { ConnectOptions } from "./client.js";
import { cmdLs } from "./commands/ls.js";
import { cmdCall } from "./commands/call.js";
import { cmdRead } from "./commands/read.js";
import { cmdPrompt } from "./commands/prompt.js";
import { cmdTrace } from "./commands/trace.js";

const program = new Command();
program
  .name("mcp-deep-dive-client")
  .description("Raw MCP client — no LangChain wrappers.")
  .version("0.1.0");

program
  .option("-t, --transport <kind>", "stdio | http", "stdio")
  .option(
    "-c, --command <cmd>",
    "stdio: shell command that runs the server",
    "tsx packages/server/src/index.ts stdio",
  )
  .option("-u, --url <url>", "http: server URL", "http://localhost:3333/mcp");

function connectOpts(): ConnectOptions {
  const raw = program.opts<{ transport?: string; command?: string; url?: string }>();
  return {
    transport: raw.transport ?? "stdio",
    command: raw.command ?? "tsx packages/server/src/index.ts stdio",
    url: raw.url ?? "http://localhost:3333/mcp",
  };
}

program
  .command("ls")
  .description("List tools, resources, and prompts.")
  .action(async () => {
    await cmdLs(connectOpts());
  });

program
  .command("call <tool>")
  .description("Invoke a tool. Use --arg key=value (repeatable).")
  .option("-a, --arg <kv...>", "tool args (key=value)", [])
  .action(async (tool: string, cmdOpts: { arg?: string[] }) => {
    await cmdCall(connectOpts(), tool, cmdOpts.arg ?? []);
  });

program
  .command("read <uri>")
  .description("Read a resource by URI (e.g. note://recent).")
  .action(async (uri: string) => {
    await cmdRead(connectOpts(), uri);
  });

program
  .command("prompt <name>")
  .description("Render a prompt by name. Use --arg key=value.")
  .option("-a, --arg <kv...>", "prompt args (key=value)", [])
  .action(async (name: string, cmdOpts: { arg?: string[] }) => {
    await cmdPrompt(connectOpts(), name, cmdOpts.arg ?? []);
  });

program
  .command("trace")
  .description("Connect, dump every JSON-RPC frame, exercise all 3 capabilities.")
  .action(async () => {
    await cmdTrace(connectOpts());
  });

program.parseAsync().catch((err) => {
  console.error("client error:", err);
  process.exit(1);
});
