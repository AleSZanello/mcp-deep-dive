# Protocol Walkthrough

What you see when you run `pnpm --filter @mcp-deep-dive/client trace`, annotated frame-by-frame.

## 1. Connection + capability negotiation

```jsonc
// Client → Server
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{
  "protocolVersion":"2024-11-05",
  "capabilities":{},
  "clientInfo":{"name":"mcp-deep-dive-client","version":"0.1.0"}
}}
```

The client announces its protocol version + identity. The server replies with **its** capabilities — which categories (tools, resources, prompts) it supports and any feature flags (e.g. `listChanged` notifications).

```jsonc
// Server → Client
{"jsonrpc":"2.0","id":1,"result":{
  "protocolVersion":"2024-11-05",
  "capabilities":{
    "tools":{"listChanged":true},
    "resources":{"listChanged":true,"subscribe":false},
    "prompts":{"listChanged":true}
  },
  "serverInfo":{"name":"notes-server","version":"0.1.0"}
}}
```

## 2. Discovery

The client then **lists** what the server exposes:

```jsonc
// Client → Server  (×3 — once per category)
{"jsonrpc":"2.0","id":2,"method":"tools/list"}
{"jsonrpc":"2.0","id":3,"method":"resources/list"}
{"jsonrpc":"2.0","id":4,"method":"prompts/list"}
```

Each response contains the catalog with JSON Schema for inputs (tools), URI templates (resources), or argument signatures (prompts).

## 3. Invocation

The `trace` command then calls one of each to demonstrate the request/response shapes:

```jsonc
// Tool call (mutation)
{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{
  "name":"notes.create","arguments":{"title":"trace-demo","body":"hello"}
}}

// Resource read (URI-addressable)
{"jsonrpc":"2.0","id":6,"method":"resources/read","params":{"uri":"note://recent"}}

// Prompt render (parametrized template)
{"jsonrpc":"2.0","id":7,"method":"prompts/get","params":{
  "name":"summarize-note","arguments":{"id":"<note-id>"}
}}
```

## 4. Notifications

Some events flow as unidirectional notifications (no `id`, no response expected):

```jsonc
// Server → Client  — emitted when the tool catalog changes
{"jsonrpc":"2.0","method":"notifications/tools/list_changed"}
```

Our server emits these when notes are created/deleted (because that doesn't change the *tool* catalog, but does change resource availability — `notifications/resources/list_changed`).

## 5. Why prompts matter

A prompt is **not** a tool. Tools return data; prompts return **messages** ready to be fed into an LLM. They're the right primitive for "user opens a template, fills 2 fields, gets a 4-message conversation seeded into their LLM chat."

The course this repo grew out of skipped prompts entirely. Our `capabilities/prompts.ts` shows the correct shape:

```ts
server.prompt(
  "summarize-note",
  { id: z.string() },
  ({ id }) => ({
    messages: [
      { role: "user", content: { type: "text", text: `Summarize note ${id}` } },
    ],
  })
);
```

---

## Run it yourself

```bash
pnpm --filter @mcp-deep-dive/server dev:stdio    # terminal A
pnpm --filter @mcp-deep-dive/client trace        # terminal B
```

The frame logger middleware annotates each line with `→` (request out / received), `←` (response), `⚡` (notification), and a millisecond timestamp.
