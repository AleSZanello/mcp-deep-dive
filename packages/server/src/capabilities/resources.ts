/**
 * Resources capability — URI-addressable reads (no side effects).
 *
 *   note://{id}        single note as markdown
 *   note://recent      most recent N (default 10) as a JSON list
 *   tag://{tag}        all notes with this tag
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { parseUri } from "@mcp-deep-dive/shared";

import type { NotesStorage } from "../storage/notes-fs.js";

export function registerResources(server: McpServer, storage: NotesStorage): void {
  // List all "known" static resources (clients can discover before reading)
  server.resource(
    "recent-notes",
    "note://recent",
    {
      description: "The 10 most recently updated notes (JSON list).",
      mimeType: "application/json",
    },
    async () => {
      const notes = storage.recent(10);
      return {
        contents: [
          {
            uri: "note://recent",
            mimeType: "application/json",
            text: JSON.stringify(notes, null, 2),
          },
        ],
      };
    },
  );

  // Dynamic resource template — note://{id}
  server.resource(
    "note-by-id",
    "note://*",
    {
      description: "Read a single note by id (note://<id>).",
      mimeType: "text/markdown",
    },
    async (uri) => {
      const parsed = parseUri(uri.href);
      if (parsed.kind === "note-by-id") {
        const note = storage.byId(parsed.id);
        if (!note) {
          throw new Error(`Note not found: ${parsed.id}`);
        }
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "text/markdown",
              text: `# ${note.title}\n\nTags: ${note.tags.join(", ")}\n\n${note.body}`,
            },
          ],
        };
      }
      throw new Error(`Unsupported URI for this handler: ${uri.href}`);
    },
  );

  // Dynamic resource template — tag://{tag}
  server.resource(
    "notes-by-tag",
    "tag://*",
    {
      description: "All notes tagged with <tag> (JSON list).",
      mimeType: "application/json",
    },
    async (uri) => {
      const parsed = parseUri(uri.href);
      if (parsed.kind === "tag") {
        const notes = storage.byTag(parsed.tag);
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(notes, null, 2),
            },
          ],
        };
      }
      throw new Error(`Unsupported URI for this handler: ${uri.href}`);
    },
  );
}
