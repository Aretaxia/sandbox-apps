// src/server/index.ts
function parseBody(bodyText) {
  if (!bodyText.trim()) return {};
  return JSON.parse(bodyText);
}
async function readStorageData(sdk) {
  const result = await sdk.storage.get();
  if (!result || typeof result !== "object") return {};
  if ("data" in result && result.data && typeof result.data === "object") {
    return result.data;
  }
  return result;
}
async function readEntries(sdk) {
  const data = await readStorageData(sdk);
  const raw = data.entries;
  return Array.isArray(raw) ? raw : [];
}
async function readSettings(sdk) {
  const data = await readStorageData(sdk);
  const raw = data.settings;
  return raw && typeof raw === "object" ? raw : {};
}
async function activate(sdk) {
  const disposers = [];
  disposers.push(
    sdk.http.route("GET", "/entries", {
      auth: "read",
      handler: async () => {
        const [entries, settings] = await Promise.all([readEntries(sdk), readSettings(sdk)]);
        return { status: 200, json: { ok: true, entries, settings } };
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/entries", {
      auth: "operate",
      handler: async (req) => {
        const body = parseBody(req.bodyText);
        const entry = body.entry;
        if (!entry || typeof entry.id !== "string" || typeof entry.content !== "string") {
          return { status: 400, json: { ok: false, error: "Invalid entry payload" } };
        }
        const existing = await readEntries(sdk);
        const next = [entry, ...existing.filter((item) => item.id !== entry.id)].toSorted(
          (a, b) => b.updatedAt.localeCompare(a.updatedAt)
        );
        await sdk.storage.set("entries", next);
        return { status: 200, json: { ok: true, entries: next } };
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/entries/delete", {
      auth: "operate",
      handler: async (req) => {
        const body = parseBody(req.bodyText);
        const id = typeof body.id === "string" ? body.id : "";
        const existing = await readEntries(sdk);
        const next = existing.filter((item) => item.id !== id);
        await sdk.storage.set("entries", next);
        return { status: 200, json: { ok: true, entries: next } };
      }
    })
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
            preview: e.content.slice(0, 140)
          }))
        };
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_read_entry",
      description: "Read the full text of a Freewrite entry by id (or the latest entry if omitted).",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } }
      },
      handler: async (args) => {
        const entries = await readEntries(sdk);
        const found = args.id ? entries.find((e) => e.id === args.id) : entries[0];
        if (!found) return { ok: false, error: "Entry not found" };
        return { ok: true, entry: found };
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_create_entry",
      description: "Create a new Freewrite entry with initial text.",
      parameters: {
        type: "object",
        properties: {
          content: { type: "string" },
          title: { type: "string" }
        },
        required: ["content"]
      },
      handler: async (args) => {
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const entry = {
          id: `fw_${Date.now()}`,
          title: args.title?.trim() || args.content.trim().split("\n")[0]?.slice(0, 60) || "Untitled",
          content: args.content,
          createdAt: now,
          updatedAt: now
        };
        const existing = await readEntries(sdk);
        const next = [entry, ...existing];
        await sdk.storage.set("entries", next);
        return { ok: true, entry };
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "freewrite_reflect",
      description: "Return the latest (or specified) Freewrite entry alongside structured reflection prompts.",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } }
      },
      handler: async (args) => {
        const entries = await readEntries(sdk);
        const entry = args.id ? entries.find((e) => e.id === args.id) : entries[0];
        if (!entry) return { ok: false, error: "No Freewrite entries found yet." };
        return {
          ok: true,
          entry,
          guidance: "Summarize the core themes, reflect back what the user seems most energized or conflicted about, and ask 2 concise follow-up questions."
        };
      }
    })
  );
  return () => {
    for (const dispose of disposers) dispose();
  };
}
export {
  activate
};
