/**
 * Streamable HTTP + SSE transport — for remote/web clients.
 *
 * Routes:
 *   POST /mcp                client → server messages
 *   GET  /mcp/stream         SSE channel for server → client messages
 */
import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { FrameLogger } from "@mcp-deep-dive/shared";

import { createServer } from "../server.js";
import { resolveNotesDir } from "../config.js";

export async function runHttp(port = 3333): Promise<void> {
  const logger = new FrameLogger({
    label: "[server]",
    enabled: process.env.MCP_FRAMES !== "0",
  });

  const app = express();
  app.use(express.json());

  const server = createServer({ notesDir: resolveNotesDir(), logger });
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => crypto.randomUUID(),
  });

  // Same frame-logging wrapper as stdio.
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

  app.post("/mcp", async (req, res) => {
    await transport.handleRequest(req, res, req.body);
  });
  app.get("/mcp/stream", async (req, res) => {
    await transport.handleRequest(req, res);
  });
  app.get("/health", (_req, res) => res.json({ ok: true, transport: "http" }));

  app.listen(port, () => {
    process.stderr.write(`[server] mcp-deep-dive listening on http://localhost:${port}/mcp\n`);
  });
}
