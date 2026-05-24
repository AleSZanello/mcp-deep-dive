import { connect, type ConnectOptions } from "../client.js";
import { renderToolResult, parseArgs } from "../ui/render.js";

export async function cmdCall(
  opts: ConnectOptions,
  tool: string,
  rawArgs: string[],
): Promise<void> {
  const args = parseArgs(rawArgs);
  const client = await connect(opts);
  try {
    const result = await client.callTool({ name: tool, arguments: args });
    renderToolResult(tool, result);
  } finally {
    await client.close();
  }
}
