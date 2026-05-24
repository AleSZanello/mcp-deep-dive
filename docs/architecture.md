# Architecture

```mermaid
flowchart LR
  subgraph Client [packages/client]
    CLI[CLI commands<br/>ls / call / read / prompt / trace]
    Client[@modelcontextprotocol/sdk<br/>Client]
    CT[Transport<br/>stdio | HTTP/SSE]
    CLI --> Client --> CT
  end

  CT <-->|JSON-RPC frames| ST[Transport<br/>stdio | HTTP/SSE]

  subgraph Server [packages/server]
    ST --> Logger[frame-logger<br/>middleware]
    Logger --> Srv[@modelcontextprotocol/sdk<br/>McpServer]
    Srv --> Tools[capabilities/tools.ts<br/>notes.create / update / delete / search]
    Srv --> Resources[capabilities/resources.ts<br/>note:// tag://]
    Srv --> Prompts[capabilities/prompts.ts<br/>summarize-note / daily-review]
    Tools --> Storage[storage/notes-fs.ts<br/>markdown folder]
    Resources --> Storage
    Prompts --> Storage
  end

  subgraph Shared [packages/shared]
    Schemas[Zod schemas]
    URIs[URI parser/builder]
    Log[JSON-RPC frame logger]
  end

  Shared -.imported by.-> Client
  Shared -.imported by.-> Server
```

## Key design points

- **Transport is orthogonal to capabilities.** Switching stdio ↔ HTTP/SSE is one line in `packages/server/src/index.ts`. Capability handlers don't know which transport delivered the request.
- **Shared schemas are the contract.** `packages/shared/src/schemas.ts` is imported by the server (input validation) AND the client CLI (argv parsing) — no contract drift.
- **The frame logger is the teaching artifact.** Every JSON-RPC envelope passes through `middleware/frame-logger.ts` and is pretty-printed with timestamps and direction (→ request, ← response, ⚡ notification).
- **No LLM inside the server.** This is deliberate — MCP servers should be pure capability surfaces. LLM lives in the host (Claude Desktop, Cursor, or our `client trace` command).
