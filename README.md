# mcp-deep-dive

> Protocol-first MCP reference in TypeScript: **custom server + custom client**, raw `@modelcontextprotocol/sdk`, no LangChain wrappers. All three capabilities (tools, resources, **prompts**), both transports (stdio, Streamable HTTP/SSE), with wire-level JSON-RPC logging.

Most public MCP examples are server-only and use LangChain adapters that hide the protocol. This repo shows the wire — frame by frame.

## TL;DR (60 seconds)

```bash
git clone https://github.com/AleSZanello/mcp-deep-dive
cd mcp-deep-dive
pnpm install && pnpm build

# Terminal A — start the server on stdio
pnpm --filter @mcp-deep-dive/server dev:stdio

# Terminal B — run a full handshake and dump every JSON-RPC frame
pnpm --filter @mcp-deep-dive/client trace
```

You should see initialize → list_tools → list_resources → list_prompts → one of each call, all annotated.

## What is MCP?

[Model Context Protocol](https://modelcontextprotocol.io/) is a JSON-RPC spec for connecting AI agents (Claude Desktop, Cursor, Windsurf, custom hosts) to external systems. A server exposes capabilities; a client (the host) calls them. This repo is a complete reference implementation of *both sides*.

## The three capabilities

| Capability | What it is | Where to look |
|---|---|---|
| **Tools** | Actions the agent can take (mutations, side-effects) | `packages/server/src/capabilities/tools.ts` |
| **Resources** | URI-addressable reads (data the agent loads) | `packages/server/src/capabilities/resources.ts` |
| **Prompts** | Parametrized templates the agent renders | `packages/server/src/capabilities/prompts.ts` |

Most public examples skip prompts. We treat them as a first-class capability.

## Server domain: Personal Knowledge Notes

A markdown-notes server over a local folder. Chosen because it exercises **all three** capabilities non-trivially without API keys.

- **Tools**: `notes.create`, `notes.update`, `notes.delete`, `notes.search`
- **Resources**: `note://{id}`, `note://recent`, `tag://{tag}`
- **Prompts**: `summarize-note`, `daily-review`, `extract-action-items`

## Transports

| Transport | Use | Path |
|---|---|---|
| **stdio** | Claude Desktop, Cursor, Windsurf | `packages/server/src/transports/stdio.ts` |
| **Streamable HTTP + SSE** | Remote/web clients | `packages/server/src/transports/http.ts` |

Transport choice is orthogonal to business logic — pick at startup via argv.

## Custom client (no LangChain)

The client is in `packages/client/` and uses the raw `Client` from `@modelcontextprotocol/sdk`. Commands:

```bash
pnpm --filter @mcp-deep-dive/client ls            # list tools / resources / prompts
pnpm --filter @mcp-deep-dive/client call notes.create --title "Hello"
pnpm --filter @mcp-deep-dive/client read note://recent
pnpm --filter @mcp-deep-dive/client prompt daily-review
pnpm --filter @mcp-deep-dive/client trace         # full handshake + dump
```

## Watch a handshake

`pnpm --filter @mcp-deep-dive/client trace` produces a fully-annotated transcript. See [`docs/protocol-walkthrough.md`](./docs/protocol-walkthrough.md) for a line-by-line explanation.

## Use with Claude Desktop / Cursor

Copy [`examples/claude-desktop-config.json`](./examples/claude-desktop-config.json) into your Claude Desktop config, restart, and the notes server appears.

## Use with the MCP Inspector

```bash
pnpm inspect
```

Spawns the [official MCP Inspector](https://github.com/modelcontextprotocol/inspector) against the local server.

## Project layout

```
packages/
├── shared/    Zod schemas, URI parser, JSON-RPC frame logger
├── server/    McpServer + tools/resources/prompts + transports
└── client/    Raw Client + CLI commands
docs/          Protocol walkthrough + architecture (Mermaid)
examples/      Claude Desktop config + sample notes
scripts/       MCP Inspector launcher
```

## Why no LangChain?

LangChain adapters (`langchain-mcp-adapters`) are excellent for production, but they hide the protocol. The point of this repo is to **see** the JSON-RPC frames — every `initialize`, `tools/list`, `tools/call`, error, capability negotiation. The frame logger middleware (`packages/shared/src/logger.ts`) lights that up.

## Further reading

- [MCP spec](https://spec.modelcontextprotocol.io/)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [`docs/protocol-walkthrough.md`](./docs/protocol-walkthrough.md)
- [`docs/architecture.md`](./docs/architecture.md)

## License

MIT — see [LICENSE](./LICENSE).

---

Built by [Ale Zanello](https://azanello.com) — Agentic AI & GenAI Engineer.
