/**
 * Markdown-folder backend for notes.
 *
 * Each note is one .md file with YAML-ish front matter:
 *   ---
 *   id: abc123
 *   title: My note
 *   tags: tag1, tag2
 *   createdAt: 2026-05-23T...
 *   updatedAt: 2026-05-23T...
 *   ---
 *   <body markdown>
 */
import { mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Note } from "@mcp-deep-dive/shared";

const FRONT_MATTER_RE = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

export class NotesStorage {
  constructor(private readonly dir: string) {
    mkdirSync(this.dir, { recursive: true });
  }

  list(): Note[] {
    const files = readdirSync(this.dir).filter((f) => f.endsWith(".md"));
    return files.map((f) => this.parseFile(join(this.dir, f))).sort(byNewest);
  }

  recent(limit = 10): Note[] {
    return this.list().slice(0, limit);
  }

  byId(id: string): Note | undefined {
    const path = join(this.dir, `${id}.md`);
    try {
      statSync(path);
    } catch {
      return undefined;
    }
    return this.parseFile(path);
  }

  byTag(tag: string): Note[] {
    return this.list().filter((n) => n.tags.includes(tag));
  }

  search(query: string, limit = 10): Note[] {
    const q = query.toLowerCase();
    return this.list()
      .filter((n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .slice(0, limit);
  }

  create(input: { title: string; body: string; tags: string[] }): Note {
    const id = generateId();
    const now = new Date().toISOString();
    const note: Note = { id, ...input, createdAt: now, updatedAt: now };
    writeFileSync(join(this.dir, `${id}.md`), this.serialize(note), "utf-8");
    return note;
  }

  update(input: { id: string; title?: string; body?: string; tags?: string[] }): Note {
    const existing = this.byId(input.id);
    if (!existing) throw new Error(`Note not found: ${input.id}`);
    const updated: Note = {
      ...existing,
      title: input.title ?? existing.title,
      body: input.body ?? existing.body,
      tags: input.tags ?? existing.tags,
      updatedAt: new Date().toISOString(),
    };
    writeFileSync(join(this.dir, `${input.id}.md`), this.serialize(updated), "utf-8");
    return updated;
  }

  delete(id: string): void {
    const path = join(this.dir, `${id}.md`);
    unlinkSync(path);
  }

  // --- internals ---

  private parseFile(path: string): Note {
    const raw = readFileSync(path, "utf-8");
    const match = raw.match(FRONT_MATTER_RE);
    if (!match) {
      // tolerant: treat as title=filename, body=raw
      const filename = path.split("/").pop()!.replace(/\.md$/, "");
      const now = new Date().toISOString();
      return {
        id: filename,
        title: filename,
        body: raw,
        tags: [],
        createdAt: now,
        updatedAt: now,
      };
    }
    const fm = parseFrontMatter(match[1]!);
    return {
      id: String(fm.id ?? path.split("/").pop()!.replace(/\.md$/, "")),
      title: String(fm.title ?? "untitled"),
      tags: parseTags(fm.tags),
      createdAt: String(fm.createdAt ?? new Date().toISOString()),
      updatedAt: String(fm.updatedAt ?? new Date().toISOString()),
      body: match[2] ?? "",
    };
  }

  private serialize(note: Note): string {
    return [
      "---",
      `id: ${note.id}`,
      `title: ${note.title}`,
      `tags: ${note.tags.join(", ")}`,
      `createdAt: ${note.createdAt}`,
      `updatedAt: ${note.updatedAt}`,
      "---",
      note.body,
    ].join("\n");
  }
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function parseFrontMatter(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of s.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    out[key] = val;
  }
  return out;
}

function parseTags(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

function byNewest(a: Note, b: Note): number {
  return b.updatedAt.localeCompare(a.updatedAt);
}
