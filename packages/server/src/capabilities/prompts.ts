/**
 * Prompts capability — parametrized templates the client renders into messages.
 *
 * This is the capability the course never covered. A prompt returns
 * `{ messages: PromptMessage[] }`, ready to be fed to an LLM by the host.
 *
 *   summarize-note        prompt the LLM to summarize note <id>
 *   daily-review          digest of notes from a given date
 *   extract-action-items  extract todos from note <id>
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SummarizeNoteArgs, DailyReviewArgs, ExtractActionItemsArgs } from "@mcp-deep-dive/shared";

import type { NotesStorage } from "../storage/notes-fs.js";

export function registerPrompts(server: McpServer, storage: NotesStorage): void {
  server.prompt(
    "summarize-note",
    "Summarize a single note in 3 sentences or less.",
    SummarizeNoteArgs.shape,
    ({ id }) => {
      const note = storage.byId(id);
      if (!note) {
        return {
          messages: [
            {
              role: "user",
              content: { type: "text", text: `Note ${id} was not found.` },
            },
          ],
        };
      }
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text:
                `Summarize the following note in 3 sentences or less. ` +
                `Capture the main point, key actions, and any open questions.\n\n` +
                `Title: ${note.title}\n` +
                `Tags: ${note.tags.join(", ") || "(none)"}\n\n` +
                `${note.body}`,
            },
          },
        ],
      };
    },
  );

  server.prompt(
    "daily-review",
    "Synthesize all notes from a given date into a daily review.",
    DailyReviewArgs.shape,
    ({ date }) => {
      const day = date ?? new Date().toISOString().slice(0, 10);
      const notes = storage.list().filter((n) => n.updatedAt.startsWith(day));
      const corpus =
        notes.length === 0
          ? "(no notes for this date)"
          : notes.map((n) => `## ${n.title}\n${n.body}`).join("\n\n");
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text:
                `Write a daily review for ${day}. Cover: what was learned, ` +
                `what shipped, what's blocked, and what's next.\n\n` +
                `Notes from ${day}:\n\n${corpus}`,
            },
          },
        ],
      };
    },
  );

  server.prompt(
    "extract-action-items",
    "Extract actionable todos from a note.",
    ExtractActionItemsArgs.shape,
    ({ id }) => {
      const note = storage.byId(id);
      const body = note?.body ?? "(note not found)";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text:
                `Extract every action item from the note below. ` +
                `Return a markdown checklist. Be exhaustive but deduplicate.\n\n${body}`,
            },
          },
        ],
      };
    },
  );
}
