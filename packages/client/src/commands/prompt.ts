import { connect, type ConnectOptions } from "../client.js";
import { renderPromptResult, parseArgs } from "../ui/render.js";

export async function cmdPrompt(
  opts: ConnectOptions,
  name: string,
  rawArgs: string[],
): Promise<void> {
  const args = parseArgs(rawArgs);
  const client = await connect(opts);
  try {
    const result = await client.getPrompt({ name, arguments: args });
    renderPromptResult(name, result);
  } finally {
    await client.close();
  }
}
