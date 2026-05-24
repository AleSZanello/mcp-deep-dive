---
id: welcome
title: Welcome to mcp-deep-dive
tags: meta, getting-started
createdAt: 2026-05-23T00:00:00.000Z
updatedAt: 2026-05-23T00:00:00.000Z
---
This is a sample note shipped with `mcp-deep-dive`. Run the trace command to
see how an MCP client reads it back as a resource:

    pnpm --filter @mcp-deep-dive/client read note://welcome

Then exercise the prompt that turns this note into an LLM-ready conversation:

    pnpm --filter @mcp-deep-dive/client prompt summarize-note --arg id=welcome
