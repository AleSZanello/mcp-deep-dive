/**
 * Build a connected MCP Client.
 *
 * Returns the raw `Client` so command code can call .listTools(), .callTool(),
 * .listResources(), .readResource(), .listPrompts(), .getPrompt(), .close() etc.
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { FrameLogger } from "@mcp-deep-dive/shared";

export interface ConnectOptions {
  transport: string;
  command?: string;
  url?: string;
  /** When true, wrap the transport to log every JSON-RPC frame. */
  trace?: boolean;
}

export async function connect(opts: ConnectOptions): Promise<Client> {
  const logger = new FrameLogger({ label: "[client]", enabled: !!opts.trace });

  const transport =
    opts.transport === "http"
      ? new StreamableHTTPClientTransport(new URL(opts.url ?? "http://localhost:3333/mcp"))
      : new StdioClientTransport({
          command: shellSplit(opts.command ?? "tsx packages/server/src/index.ts stdio")[0]!,
          args: shellSplit(opts.command ?? "tsx packages/server/src/index.ts stdio").slice(1),
        });

  if (opts.trace) {
    const origSend = transport.send.bind(transport);
    transport.send = async (msg: unknown) => {
      logger.log("out", msg);
      return origSend(msg as never);
    };
    const origHandler = transport.onmessage;
    transport.onmessage = (msg) => {
      logger.log("in", msg);
      origHandler?.(msg);
    };
  }

  const client = new Client(
    { name: "mcp-deep-dive-client", version: "0.1.0" },
    { capabilities: {} },
  );
  await client.connect(transport);
  return client;
}

// Minimal shell-style split — good enough for "tsx file.ts arg".
function shellSplit(cmd: string): string[] {
  return cmd
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
