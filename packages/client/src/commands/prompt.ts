import { connect, type ConnectOptions } from "../client.js";
import { renderPromptResult, parseArgs } from "../ui/render.js";

export async function cmdPrompt(
  opts: ConnectOptions,
  name: string,
  rawArgs: string[],
): Promise<void> {
  // MCP prompt arguments are spec'd as Record<string, string> — coerce.
  const parsed = parseArgs(rawArgs);
  const args: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed)) {
    args[k] = String(v);
  }
  const client = await connect(opts);
  try {
    const result = await client.getPrompt({ name, arguments: args });
    renderPromptResult(name, result);
  } finally {
    await client.close();
  }
}
