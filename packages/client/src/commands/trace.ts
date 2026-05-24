/**
 * `trace` — connect with frame logging on, exercise all three capabilities,
 * disconnect. Demonstrates the full MCP protocol cycle on every run.
 */
import { connect, type ConnectOptions } from "../client.js";

export async function cmdTrace(opts: ConnectOptions): Promise<void> {
  const client = await connect({ ...opts, trace: true });
  process.stderr.write("\n— Discovery —\n");
  const [tools, resources, prompts] = await Promise.all([
    client.listTools(),
    client.listResources(),
    client.listPrompts(),
  ]);
  process.stderr.write(
    `Discovered ${tools.tools.length} tools / ${resources.resources.length} resources / ${prompts.prompts.length} prompts.\n`,
  );

  process.stderr.write("\n— Exercise: tool / resource / prompt —\n");

  // Create a demo note so the rest has something to act on.
  const created = await client.callTool({
    name: "notes.create",
    arguments: { title: "trace-demo", body: "Hello from `trace`." },
  });
  const createdText = textFromToolResult(created);
  const idMatch = createdText.match(/Created note (\S+):/);
  const noteId = idMatch?.[1];

  await client.readResource({ uri: "note://recent" });

  if (noteId) {
    await client.getPrompt({ name: "summarize-note", arguments: { id: noteId } });
  } else {
    await client.getPrompt({ name: "daily-review", arguments: {} });
  }

  await client.close();
  process.stderr.write("\nTrace complete.\n");
}

function textFromToolResult(result: unknown): string {
  const r = result as { content?: Array<{ type?: string; text?: string }> };
  return (r.content ?? [])
    .filter((c) => c.type === "text")
    .map((c) => c.text ?? "")
    .join("\n");
}
