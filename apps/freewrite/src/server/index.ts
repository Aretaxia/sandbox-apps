interface FreewriteEntry {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly durationMinutes?: number;
}

interface SseController {
  readonly send: (event: string, data: unknown) => void;
  readonly close: () => void;
}

type MutationKind = "create" | "update" | "append" | "delete";

interface EntriesChangedPayload {
  readonly kind: MutationKind;
  readonly source: "agent" | "user";
  readonly entry?: FreewriteEntry;
  readonly previousEntry?: FreewriteEntry;
  readonly appendedText?: string;
  readonly entries: ReadonlyArray<FreewriteEntry>;
}

function deriveTitle(content: string, explicitTitle?: string): string {
  const trimmed = explicitTitle?.trim();
  if (trimmed) return trimmed;
  return content.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
}

function parseBody(bodyText: string): Record<string, unknown> {
  if (!bodyText.trim()) return {};
  return JSON.parse(bodyText) as Record<string, unknown>;
}

async function readStorageData(sdk: any): Promise<Record<string, unknown>> {
  const result = await sdk.storage.get();
  if (!result || typeof result !== "object") return {};
  if ("data" in result && result.data && typeof result.data === "object") {
    return result.data as Record<string, unknown>;
  }
  return result as Record<string, unknown>;
}

async function readEntries(sdk: any): Promise<ReadonlyArray<FreewriteEntry>> {
  const data = await readStorageData(sdk);
  const raw = data.entries;
  return Array.isArray(raw) ? (raw as ReadonlyArray<FreewriteEntry>) : [];
}

async function readSettings(sdk: any): Promise<Record<string, unknown>> {
  const data = await readStorageData(sdk);
  const raw = data.settings;
  return raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
}

export async function activate(sdk: any) {
  const disposers: Array<() => void> = [];
  const sseClients = new Set<SseController>();

  const broadcastEntriesChanged = (payload: EntriesChangedPayload) => {
    for (const client of sseClients) {
      try {
        client.send("entries-changed", payload);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  if (typeof sdk.http?.sse === "function") {
    disposers.push(
      sdk.http.sse("/events", {
        auth: "read",
        onConnect: (_req: unknown, controller: SseController) => {
          sseClients.add(controller);
          return () => {
            sseClients.delete(controller);
          };
        },
      }),
    );
  }

  disposers.push(
    sdk.http.route("GET", "/entries", {
      auth: "read",
      handler: async () => {
        const [entries, settings] = await Promise.all([readEntries(sdk), readSettings(sdk)]);
        return { status: 200, json: { ok: true, entries, settings } };
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/entries", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const body = parseBody(req.bodyText);
        const entry = body.entry as FreewriteEntry | undefined;
        if (!entry || typeof entry.id !== "string" || typeof entry.content !== "string") {
          return { status: 400, json: { ok: false, error: "Invalid entry payload" } };
        }
        const existing = await readEntries(sdk);
        const previousEntry = existing.find((item) => item.id === entry.id);
        const next = [entry, ...existing.filter((item) => item.id !== entry.id)].toSorted((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt),
        );
        await sdk.storage.set("entries", next);

        const source = body.source === "agent" ? "agent" : "user";
        const kind: MutationKind =
          body.kind === "create" || body.kind === "update" || body.kind === "append"
            ? body.kind
            : previousEntry
              ? "update"
              : "create";
        const appendedText = typeof body.appendedText === "string" ? body.appendedText : undefined;

        broadcastEntriesChanged({
          kind,
          source,
          entry,
          ...(previousEntry ? { previousEntry } : {}),
          ...(appendedText !== undefined ? { appendedText } : {}),
          entries: next,
        });
        return { status: 200, json: { ok: true, entries: next, entry } };
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/entries/delete", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const body = parseBody(req.bodyText);
        const id = typeof body.id === "string" ? body.id : "";
        const existing = await readEntries(sdk);
        const previousEntry = existing.find((item) => item.id === id);
        const next = existing.filter((item) => item.id !== id);
        await sdk.storage.set("entries", next);
        broadcastEntriesChanged({
          kind: "delete",
          source: body.source === "agent" ? "agent" : "user",
          ...(previousEntry ? { previousEntry } : {}),
          entries: next,
        });
        return { status: 200, json: { ok: true, entries: next } };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_list_entries",
      description: "List saved Freewrite writing entries (id, title, updatedAt, preview).",
      parameters: { type: "object", properties: {} },
      handler: async () => {
        const entries = await readEntries(sdk);
        return {
          entries: entries.map((e) => ({
            id: e.id,
            title: e.title,
            updatedAt: e.updatedAt,
            preview: e.content.slice(0, 140),
          })),
        };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_read_entry",
      description: "Read the full text of a Freewrite entry by id (or the latest entry if omitted).",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } },
      },
      handler: async (args: { readonly id?: string }) => {
        const entries = await readEntries(sdk);
        const found = args.id ? entries.find((e) => e.id === args.id) : entries[0];
        if (!found) return { ok: false, error: "Entry not found" };
        return { ok: true, entry: found };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_create_entry",
      description: "Create a new Freewrite entry with initial text.",
      parameters: {
        type: "object",
        properties: {
          content: { type: "string" },
          title: { type: "string" },
        },
        required: ["content"],
      },
      handler: async (args: { readonly content: string; readonly title?: string }) => {
        const now = new Date().toISOString();
        const entry: FreewriteEntry = {
          id: `fw_${Date.now()}`,
          title: deriveTitle(args.content, args.title),
          content: args.content,
          createdAt: now,
          updatedAt: now,
        };
        const existing = await readEntries(sdk);
        const next = [entry, ...existing];
        await sdk.storage.set("entries", next);
        broadcastEntriesChanged({
          kind: "create",
          source: "agent",
          entry,
          entries: next,
        });
        return { ok: true, entry };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_update_entry",
      description:
        "Replace the content (and optional title) of an existing Freewrite entry by id, or the latest entry if id is omitted.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          content: { type: "string" },
          title: { type: "string" },
        },
        required: ["content"],
      },
      handler: async (args: {
        readonly id?: string;
        readonly content: string;
        readonly title?: string;
      }) => {
        const existing = await readEntries(sdk);
        const target = args.id ? existing.find((e) => e.id === args.id) : existing[0];
        if (!target) return { ok: false, error: "Entry not found" };
        const updated: FreewriteEntry = {
          ...target,
          title: deriveTitle(args.content, args.title ?? target.title),
          content: args.content,
          updatedAt: new Date().toISOString(),
        };
        const next = [updated, ...existing.filter((e) => e.id !== target.id)].toSorted((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt),
        );
        await sdk.storage.set("entries", next);
        broadcastEntriesChanged({
          kind: "update",
          source: "agent",
          entry: updated,
          previousEntry: target,
          entries: next,
        });
        return { ok: true, entry: updated };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_append_entry",
      description:
        "Append text to an existing Freewrite entry by id, or the latest entry if id is omitted.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          text: { type: "string" },
          separator: { type: "string" },
        },
        required: ["text"],
      },
      handler: async (args: {
        readonly id?: string;
        readonly text: string;
        readonly separator?: string;
      }) => {
        const existing = await readEntries(sdk);
        const target = args.id ? existing.find((e) => e.id === args.id) : existing[0];
        if (!target) return { ok: false, error: "Entry not found" };
        const sep =
          args.separator !== undefined
            ? args.separator
            : target.content.length === 0 || target.content.endsWith("\n")
              ? ""
              : "\n\n";
        const nextContent = `${target.content}${sep}${args.text}`;
        const updated: FreewriteEntry = {
          ...target,
          title: target.title === "Untitled" ? deriveTitle(nextContent) : target.title,
          content: nextContent,
          updatedAt: new Date().toISOString(),
        };
        const next = [updated, ...existing.filter((e) => e.id !== target.id)].toSorted((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt),
        );
        await sdk.storage.set("entries", next);
        broadcastEntriesChanged({
          kind: "append",
          source: "agent",
          entry: updated,
          previousEntry: target,
          appendedText: args.text,
          entries: next,
        });
        return { ok: true, entry: updated };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_reflect",
      description: "Return the latest (or specified) Freewrite entry alongside structured reflection prompts.",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } },
      },
      handler: async (args: { readonly id?: string }) => {
        const entries = await readEntries(sdk);
        const entry = args.id ? entries.find((e) => e.id === args.id) : entries[0];
        if (!entry) return { ok: false, error: "No Freewrite entries found yet." };
        return {
          ok: true,
          entry,
          guidance:
            "Summarize the core themes, reflect back what the user seems most energized or conflicted about, and ask 2 concise follow-up questions.",
        };
      },
    }),
  );

  return () => {
    for (const dispose of disposers) dispose();
  };
}
