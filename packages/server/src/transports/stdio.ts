/**
 * stdio transport — what Claude Desktop, Cursor, and Windsurf connect over.
 *
 * IMPORTANT: in stdio mode, stdout is the protocol channel. Never console.log()
 * to stdout — use stderr (the frame logger defaults there).
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { FrameLogger } from "@mcp-deep-dive/shared";

import { createServer } from "../server.js";
import { resolveNotesDir } from "../config.js";

export async function runStdio(): Promise<void> {
  const logger = new FrameLogger({
    label: "[server]",
    enabled: process.env.MCP_FRAMES !== "0",
  });

  const server = createServer({ notesDir: resolveNotesDir(), logger });
  const transport = new StdioServerTransport();

  // Wrap transport send/onmessage to log frames (teaching artifact).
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

  await server.connect(transport);
  // stdio transport keeps process alive until stdin closes
}
