/**
 * Launch the official MCP Inspector against the local stdio server.
 *
 * Usage:  pnpm inspect
 */
import { spawn } from "node:child_process";

const child = spawn(
  "npx",
  [
    "-y",
    "@modelcontextprotocol/inspector",
    "tsx",
    "packages/server/src/index.ts",
    "stdio",
  ],
  { stdio: "inherit" },
);

child.on("exit", (code) => process.exit(code ?? 0));
