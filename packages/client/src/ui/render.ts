/**
 * Pretty-print MCP responses to stdout.
 * Frame-level JSON-RPC envelopes are handled separately by FrameLogger on stderr.
 */

const C = {
  dim: "\x1b[2m",
  bold: "\x1b[1m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  magenta: "\x1b[35m",
  reset: "\x1b[0m",
};

export function parseArgs(raw: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const kv of raw) {
    const idx = kv.indexOf("=");
    if (idx === -1) continue;
    const key = kv.slice(0, idx);
    const val = kv.slice(idx + 1);
    // best-effort coerce numbers/booleans
    if (val === "true") out[key] = true;
    else if (val === "false") out[key] = false;
    else if (/^-?\d+(\.\d+)?$/.test(val)) out[key] = Number(val);
    else out[key] = val;
  }
  return out;
}

// Permissive shape that accepts the MCP SDK's catalog entries verbatim.
interface NamedEntry {
  name?: string;
  description?: string | undefined;
}

interface ResourceEntry extends NamedEntry {
  uri?: string;
}

export function renderCatalog(c: {
  tools: NamedEntry[];
  resources: ResourceEntry[];
  prompts: NamedEntry[];
}): void {
  console.log(`${C.bold}${C.cyan}Tools (${c.tools.length})${C.reset}`);
  for (const t of c.tools) console.log(`  • ${t.name ?? "(unnamed)"}  ${C.dim}${t.description ?? ""}${C.reset}`);

  console.log(`\n${C.bold}${C.yellow}Resources (${c.resources.length})${C.reset}`);
  for (const r of c.resources) {
    const label = r.uri ?? r.name ?? "(unnamed)";
    console.log(`  • ${label}  ${C.dim}${r.description ?? ""}${C.reset}`);
  }

  console.log(`\n${C.bold}${C.magenta}Prompts (${c.prompts.length})${C.reset}`);
  for (const p of c.prompts) console.log(`  • ${p.name ?? "(unnamed)"}  ${C.dim}${p.description ?? ""}${C.reset}`);
}

export function renderToolResult(tool: string, result: unknown): void {
  console.log(`${C.bold}${C.cyan}${tool}${C.reset} →`);
  console.log(JSON.stringify(result, null, 2));
}

export function renderResource(uri: string, result: unknown): void {
  console.log(`${C.bold}${C.yellow}${uri}${C.reset} →`);
  console.log(JSON.stringify(result, null, 2));
}

export function renderPromptResult(name: string, result: unknown): void {
  console.log(`${C.bold}${C.magenta}prompt ${name}${C.reset} →`);
  console.log(JSON.stringify(result, null, 2));
}
