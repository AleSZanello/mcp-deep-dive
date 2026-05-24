/**
 * Tools capability — mutations with side effects.
 *
 *   notes.create  → create a new note
 *   notes.update  → patch an existing note
 *   notes.delete  → remove a note
 *   notes.search  → full-text search across notes
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  CreateNoteInput,
  UpdateNoteInput,
  DeleteNoteInput,
  SearchNotesInput,
} from "@mcp-deep-dive/shared";

import type { NotesStorage } from "../storage/notes-fs.js";

export function registerTools(server: McpServer, storage: NotesStorage): void {
  server.tool(
    "notes.create",
    "Create a new markdown note.",
    CreateNoteInput.shape,
    async (input) => {
      const note = storage.create(input);
      return {
        content: [
          {
            type: "text",
            text: `Created note ${note.id}: "${note.title}"`,
          },
        ],
      };
    },
  );

  server.tool(
    "notes.update",
    "Update an existing note (any subset of fields).",
    UpdateNoteInput.shape,
    async (input) => {
      const note = storage.update(input);
      return {
        content: [{ type: "text", text: `Updated note ${note.id} (updatedAt=${note.updatedAt}).` }],
      };
    },
  );

  server.tool(
    "notes.delete",
    "Delete a note by id.",
    DeleteNoteInput.shape,
    async ({ id }) => {
      storage.delete(id);
      return { content: [{ type: "text", text: `Deleted note ${id}.` }] };
    },
  );

  server.tool(
    "notes.search",
    "Full-text search across notes (title + body, case-insensitive).",
    SearchNotesInput.shape,
    async ({ query, limit }) => {
      const hits = storage.search(query, limit);
      if (hits.length === 0) {
        return { content: [{ type: "text", text: `No matches for "${query}".` }] };
      }
      const lines = hits.map((n) => `- ${n.id}  ${n.title}  [${n.tags.join(", ")}]`);
      return { content: [{ type: "text", text: lines.join("\n") }] };
    },
  );
}
