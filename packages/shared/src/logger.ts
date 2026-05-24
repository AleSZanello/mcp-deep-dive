/**
 * JSON-RPC frame pretty-printer.
 *
 * The teaching artifact of this repo. Wrap a Transport with `withFrameLogger`
 * and every message printed → and ← in color with timestamps.
 *
 * Frame conventions:
 *   →   outgoing request or response
 *   ←   incoming request or response
 *   ⚡   notification (no id, fire-and-forget)
 */

const COLORS = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
};

export type FrameDirection = "out" | "in";

export interface FrameLoggerOptions {
  enabled?: boolean;
  /** Where to write frames. Default: process.stderr (so stdio transport stays clean). */
  write?: (line: string) => void;
  /** Prefix every line (e.g., "[server]" / "[client]"). */
  label?: string;
}

interface JsonRpcMessage {
  jsonrpc?: string;
  id?: number | string | null;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: unknown;
}

export class FrameLogger {
  private readonly write: (line: string) => void;
  private readonly label: string;
  private readonly enabled: boolean;

  constructor(opts: FrameLoggerOptions = {}) {
    this.enabled = opts.enabled ?? true;
    this.write = opts.write ?? ((line) => process.stderr.write(line + "\n"));
    this.label = opts.label ?? "";
  }

  log(direction: FrameDirection, raw: unknown): void {
    if (!this.enabled) return;
    const msg = raw as JsonRpcMessage;
    const arrow = this.arrowFor(direction, msg);
    const ts = new Date().toISOString().slice(11, 23); // HH:MM:SS.mmm
    const label = this.label ? `${COLORS.dim}${this.label}${COLORS.reset} ` : "";
    const head = this.headline(msg);
    const pretty = JSON.stringify(msg, null, 2);
    this.write(`${COLORS.dim}${ts}${COLORS.reset} ${label}${arrow} ${head}`);
    this.write(this.indent(pretty));
  }

  private arrowFor(direction: FrameDirection, msg: JsonRpcMessage): string {
    const isNotification = msg.method && msg.id === undefined;
    if (isNotification) return `${COLORS.magenta}⚡${COLORS.reset}`;
    return direction === "out"
      ? `${COLORS.cyan}→${COLORS.reset}`
      : `${COLORS.green}←${COLORS.reset}`;
  }

  private headline(msg: JsonRpcMessage): string {
    if (msg.error) return `${COLORS.red}ERROR${COLORS.reset} id=${String(msg.id)}`;
    if (msg.method) return `${COLORS.yellow}${msg.method}${COLORS.reset} id=${String(msg.id ?? "—")}`;
    return `${COLORS.green}result${COLORS.reset} id=${String(msg.id)}`;
  }

  private indent(text: string, prefix = "  "): string {
    return text
      .split("\n")
      .map((l) => prefix + l)
      .join("\n");
  }
}
