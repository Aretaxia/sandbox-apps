import { useEffect, useState } from "react";
import {
  countWords,
  FREEWRITE_COLLECTIONS,
  FreewriteCanvas,
  isFreewriteCanvasActive,
} from "./FreewriteCanvas";
import type { FreewriteEntriesChangedEvent, FreewriteEntry } from "./types";

function emitAgentStatus(status: "updating" | "idle") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("sandbox-freewrite:agent-status", { detail: { status } }));
}

function deriveTitle(content: string, explicitTitle?: string): string {
  const trimmed = explicitTitle?.trim();
  if (trimmed) return trimmed;
  return content.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
}

function FreewriteHomeCard(props: { readonly sdk: { readonly setWorkspaceMode: (id: string) => void } }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>Freewrite</span>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Distraction-free writing with collections, session timer, local history, and AI reflection.
        </p>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => props.sdk.setWorkspaceMode("freewrite")}
          className="inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Open Freewrite
        </button>
      </div>
    </div>
  );
}

function FreewriteSidebarControls(props: { readonly sdk: any }) {
  const [entries, setEntries] = useState<ReadonlyArray<FreewriteEntry>>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [collection, setCollection] = useState<string>("All");
  const openApp = () => props.sdk.setWorkspaceMode("freewrite");

  useEffect(() => {
    let cancelled = false;
    const loadEntries = () => {
      void props.sdk.http
        ?.fetch("/entries")
        .then((res: Response) => (res.ok ? res.json() : null))
        .then((data: { readonly entries?: ReadonlyArray<FreewriteEntry> } | null) => {
          if (!cancelled && Array.isArray(data?.entries)) {
            setEntries(data.entries);
          }
        })
        .catch(() => undefined);
    };
    loadEntries();
    window.addEventListener("sandbox:freewrite:entries-changed", loadEntries);
    const unsubState = props.sdk.hostApp?.subscribeState?.(
      "sandbox.freewrite",
      (snapshot: { readonly activeItemId?: string | null } | undefined) => {
        if (!cancelled) setActiveId(snapshot?.activeItemId ?? null);
      },
    );
    const currentSnapshot = props.sdk.hostApp?.getState?.("sandbox.freewrite") as
      | { readonly activeItemId?: string | null }
      | undefined;
    if (currentSnapshot?.activeItemId) setActiveId(currentSnapshot.activeItemId);
    return () => {
      cancelled = true;
      window.removeEventListener("sandbox:freewrite:entries-changed", loadEntries);
      unsubState?.();
    };
  }, [props.sdk]);

  const filtered =
    collection === "All"
      ? entries
      : entries.filter((entry) => (entry.collection ?? "Journal") === collection);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: "2px 0 4px",
        color: "var(--sidebar-foreground, var(--foreground))",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {FREEWRITE_COLLECTIONS.map((col) => {
          const active = collection === col;
          return (
            <button
              key={col}
              type="button"
              onClick={() => setCollection(col)}
              style={{
                height: 22,
                padding: "0 8px",
                borderRadius: 999,
                border: active
                  ? "1px solid var(--sidebar-border, var(--border))"
                  : "1px solid transparent",
                background: active
                  ? "var(--sidebar-row-active, var(--accent))"
                  : "transparent",
                color: active
                  ? "var(--sidebar-foreground, var(--foreground))"
                  : "var(--sidebar-muted-foreground, var(--muted-foreground))",
                fontSize: 11,
                fontWeight: active ? 500 : 400,
                cursor: "pointer",
              }}
            >
              {col}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "2px 6px",
            fontSize: 10.5,
            fontWeight: 500,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
          }}
        >
          <span>Drafts</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{filtered.length}</span>
        </div>
        {filtered.length === 0 ? (
          <div
            style={{
              padding: "6px 8px",
              fontSize: 12,
              color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
            }}
          >
            No drafts in {collection}.
          </div>
        ) : (
          filtered.slice(0, 12).map((entry) => {
            const isActive = entry.id === activeId;
            const words = countWords(entry.content);
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  openApp();
                  void props.sdk.hostApp?.sendCommand?.("sandbox.freewrite", "openEntry", {
                    id: entry.id,
                  });
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  height: 28,
                  width: "100%",
                  padding: "0 8px",
                  borderRadius: 6,
                  border: "none",
                  background: isActive
                    ? "var(--sidebar-row-active, var(--accent))"
                    : "transparent",
                  color: isActive
                    ? "var(--sidebar-foreground, var(--foreground))"
                    : "var(--sidebar-muted-foreground, var(--muted-foreground))",
                  fontSize: 12,
                  fontWeight: isActive ? 500 : 400,
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    flex: 1,
                  }}
                >
                  {entry.title || "Untitled"}
                </span>
                <span style={{ fontSize: 10.5, opacity: 0.65, fontVariantNumeric: "tabular-nums" }}>
                  {words}w
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

const freewriteExtension = {
  id: "sandbox.freewrite",
  activate(sdk: any) {
    const disposers: Array<() => void> = [];

    disposers.push(
      sdk.registerSlot({
        kind: "home-card",
        id: "freewrite-launcher",
        order: 20,
        render: () => <FreewriteHomeCard sdk={sdk} />,
      }),
    );

    disposers.push(
      sdk.registerSlot({
        kind: "workspace-mode",
        id: "freewrite",
        label: "Freewrite",
        order: 20,
      }),
    );

    disposers.push(
      sdk.registerSlot({
        kind: "sidebar",
        id: "freewrite",
        label: "Writing Desk",
        order: 10,
        render: () => <FreewriteSidebarControls sdk={sdk} />,
      }),
    );

    disposers.push(
      sdk.registerSlot({
        kind: "main-canvas",
        id: "freewrite",
        mode: "freewrite",
        order: 10,
        render: () => <FreewriteCanvas sdk={sdk} />,
      }),
    );

    if (sdk.registerSidebarProvider) {
      disposers.push(
        sdk.registerSidebarProvider({
          workspaceModeId: "freewrite",
          createLabel: "New Draft",
          listRecent: async () => {
            const res = await sdk.http?.fetch("/entries").catch(() => null);
            if (!res?.ok) return [];
            const data = (await res.json().catch(() => null)) as {
              readonly entries?: ReadonlyArray<FreewriteEntry>;
            } | null;
            return (data?.entries ?? []).slice(0, 8).map((entry) => ({
              id: entry.id,
              title: entry.title || "Untitled",
              subtitle: `${countWords(entry.content)}w`,
              updatedAt: entry.updatedAt,
            }));
          },
          openItem: (id: string) => {
            sdk.setWorkspaceMode("freewrite");
            void sdk.hostApp?.sendCommand?.("sandbox.freewrite", "openEntry", { id });
          },
          createItem: () => {
            sdk.setWorkspaceMode("freewrite");
            void sdk.hostApp?.sendCommand?.("sandbox.freewrite", "newEntry", {});
          },
          subscribe: (listener: () => void) => {
            window.addEventListener("sandbox:freewrite:entries-changed", listener);
            return () => window.removeEventListener("sandbox:freewrite:entries-changed", listener);
          },
        }),
      );
    }

    if (sdk.http?.subscribeSse) {
      disposers.push(
        sdk.http.subscribeSse("/events", {}, (event: string, data: unknown) => {
          if (event !== "entries-changed" || !data || typeof data !== "object") return;
          window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
          const payload = data as FreewriteEntriesChangedEvent;
          if (payload.source !== "agent") return;
          if (!isFreewriteCanvasActive()) {
            sdk.notify?.({
              type: "info",
              title: "Freewrite updated · Open",
              description: payload.entry?.title
                ? `Agent updated "${payload.entry.title}".`
                : "Open Freewrite to view the latest edit.",
            });
          }
        }),
      );
    }

    if (sdk.actions?.register) {
      disposers.push(
        sdk.actions.register({
          id: "open",
          title: "Open Freewrite",
          description: "Switch Sandbox to the Freewrite writing workspace.",
          run: () => {
            sdk.setWorkspaceMode("freewrite");
            return { ok: true, mode: "freewrite" };
          },
        }),
      );
      disposers.push(
        sdk.actions.register({
          id: "list-entries",
          title: "List Freewrite Entries",
          description: "Return saved Freewrite entries and current writing settings.",
          readOnly: true,
          run: async () => {
            const res = await sdk.http?.fetch("/entries");
            if (!res?.ok) return { ok: false, entries: [] };
            return await res.json();
          },
        }),
      );
      disposers.push(
        sdk.actions.register({
          id: "create-entry",
          title: "Create Freewrite Entry",
          description: "Create and save a new Freewrite entry with title and content.",
          inputSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              content: { type: "string" },
              collection: { type: "string" },
            },
            required: ["content"],
          },
          run: async (input: unknown) => {
            const payload = (input ?? {}) as {
              title?: string;
              content?: string;
              collection?: string;
            };
            const content = String(payload.content ?? "");
            const now = new Date().toISOString();
            const entry: FreewriteEntry = {
              id: `fw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              title: deriveTitle(content, payload.title),
              content,
              collection: payload.collection?.trim() || "Journal",
              createdAt: now,
              updatedAt: now,
            };
            emitAgentStatus("updating");
            try {
              const res = await sdk.http?.fetch("/entries", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ entry, source: "agent", kind: "create" }),
              });
              window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
              return { ok: Boolean(res?.ok), entry };
            } finally {
              emitAgentStatus("idle");
            }
          },
        }),
      );
      disposers.push(
        sdk.actions.register({
          id: "update-entry",
          title: "Update Freewrite Entry",
          description:
            "Replace the content (and optional title) of an existing Freewrite entry by id, or the latest entry if id is omitted.",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              content: { type: "string" },
            },
            required: ["content"],
          },
          run: async (input: unknown) => {
            const payload = (input ?? {}) as { id?: string; title?: string; content?: string };
            emitAgentStatus("updating");
            try {
              const listRes = await sdk.http?.fetch("/entries");
              if (!listRes?.ok) return { ok: false, error: "Failed to load entries" };
              const data = (await listRes.json()) as { entries?: ReadonlyArray<FreewriteEntry> };
              const entries = Array.isArray(data.entries) ? data.entries : [];
              const target = payload.id ? entries.find((e) => e.id === payload.id) : entries[0];
              if (!target) return { ok: false, error: "Entry not found" };
              const content = String(payload.content ?? "");
              const updated: FreewriteEntry = {
                ...target,
                title: deriveTitle(content, payload.title ?? target.title),
                content,
                updatedAt: new Date().toISOString(),
              };
              const res = await sdk.http?.fetch("/entries", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ entry: updated, source: "agent", kind: "update" }),
              });
              window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
              return { ok: Boolean(res?.ok), entry: updated };
            } finally {
              emitAgentStatus("idle");
            }
          },
        }),
      );
      disposers.push(
        sdk.actions.register({
          id: "append-entry",
          title: "Append to Freewrite Entry",
          description:
            "Append text to an existing Freewrite entry by id, or the latest entry if id is omitted.",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" },
              text: { type: "string" },
              separator: { type: "string" },
            },
            required: ["text"],
          },
          run: async (input: unknown) => {
            const payload = (input ?? {}) as { id?: string; text?: string; separator?: string };
            emitAgentStatus("updating");
            try {
              const listRes = await sdk.http?.fetch("/entries");
              if (!listRes?.ok) return { ok: false, error: "Failed to load entries" };
              const data = (await listRes.json()) as { entries?: ReadonlyArray<FreewriteEntry> };
              const entries = Array.isArray(data.entries) ? data.entries : [];
              const target = payload.id ? entries.find((e) => e.id === payload.id) : entries[0];
              if (!target) return { ok: false, error: "Entry not found" };
              const text = String(payload.text ?? "");
              const sep =
                payload.separator !== undefined
                  ? payload.separator
                  : target.content.length === 0 || target.content.endsWith("\n")
                    ? ""
                    : "\n\n";
              const nextContent = `${target.content}${sep}${text}`;
              const updated: FreewriteEntry = {
                ...target,
                title: target.title === "Untitled" ? deriveTitle(nextContent) : target.title,
                content: nextContent,
                updatedAt: new Date().toISOString(),
              };
              const res = await sdk.http?.fetch("/entries", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  entry: updated,
                  source: "agent",
                  kind: "append",
                  appendedText: text,
                }),
              });
              window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
              return { ok: Boolean(res?.ok), entry: updated };
            } finally {
              emitAgentStatus("idle");
            }
          },
        }),
      );
    }

    return () => {
      for (const dispose of disposers) dispose();
    };
  },
};

export default freewriteExtension;
