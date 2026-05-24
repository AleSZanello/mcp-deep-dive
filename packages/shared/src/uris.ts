/**
 * URI parser/builder for the resource scheme.
 *
 *   note://{id}        single note
 *   note://recent      most recent N notes (default 10)
 *   tag://{tag}        all notes with this tag
 */

export type NoteUri =
  | { kind: "note-by-id"; id: string }
  | { kind: "note-recent" }
  | { kind: "tag"; tag: string };

export function parseUri(uri: string): NoteUri {
  const url = new URL(uri);
  const scheme = url.protocol.replace(":", "");
  const path = url.hostname || url.pathname.replace(/^\//, "");

  if (scheme === "note") {
    if (path === "recent") return { kind: "note-recent" };
    if (path) return { kind: "note-by-id", id: path };
    throw new Error(`Invalid note URI: ${uri}`);
  }
  if (scheme === "tag" && path) {
    return { kind: "tag", tag: path };
  }
  throw new Error(`Unsupported URI scheme: ${uri}`);
}

export const NoteUriBuilders = {
  byId: (id: string) => `note://${id}`,
  recent: () => `note://recent`,
  tag: (t: string) => `tag://${t}`,
};
