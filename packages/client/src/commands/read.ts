import { connect, type ConnectOptions } from "../client.js";
import { renderResource } from "../ui/render.js";

export async function cmdRead(opts: ConnectOptions, uri: string): Promise<void> {
  const client = await connect(opts);
  try {
    const result = await client.readResource({ uri });
    renderResource(uri, result);
  } finally {
    await client.close();
  }
}
