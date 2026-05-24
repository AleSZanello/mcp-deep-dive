#!/usr/bin/env node
/**
 * Server entrypoint. Picks transport via first CLI arg.
 *
 *   mcp-deep-dive-server stdio        # for Claude Desktop / Cursor / Windsurf
 *   mcp-deep-dive-server http [port]  # for remote/web clients (default :3333)
 */
import { runStdio } from "./transports/stdio.js";
import { runHttp } from "./transports/http.js";

const [, , transport = "stdio", maybePort] = process.argv;

async function main(): Promise<void> {
  switch (transport) {
    case "stdio":
      await runStdio();
      break;
    case "http": {
      const port = maybePort ? Number(maybePort) : 3333;
      await runHttp(port);
      break;
    }
    default:
      console.error(`Unknown transport: ${transport}. Use "stdio" or "http".`);
      process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
