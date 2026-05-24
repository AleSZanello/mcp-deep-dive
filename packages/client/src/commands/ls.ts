import { connect, type ConnectOptions } from "../client.js";
import { renderCatalog } from "../ui/render.js";

export async function cmdLs(opts: ConnectOptions): Promise<void> {
  const client = await connect(opts);
  try {
    const [tools, resources, prompts] = await Promise.all([
      client.listTools(),
      client.listResources(),
      client.listPrompts(),
    ]);
    renderCatalog({ tools: tools.tools, resources: resources.resources, prompts: prompts.prompts });
  } finally {
    await client.close();
  }
}
