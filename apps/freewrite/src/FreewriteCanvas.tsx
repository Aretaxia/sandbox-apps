import { useEffect, useRef, useState } from "react";
import { HistoryDrawer } from "./HistoryDrawer";
import {
  DEFAULT_FREEWRITE_SETTINGS,
  FREEWRITE_FONTS,
  FREEWRITE_PAPERS,
  FREEWRITE_SIZES,
} from "./themeTokens";
import { TimerControl } from "./TimerControl";
import type {
  FreewriteEntry,
  FreewriteFontKey,
  FreewritePaperKey,
  FreewriteSettings,
} from "./types";

interface FreewriteSdkLike {
  readonly http?: {
    readonly fetch: (path: string, init?: RequestInit) => Promise<Response>;
  };
  readonly storage?: {
    readonly get: () => Promise<{ readonly data: Record<string, unknown> }>;
    readonly set: (key: string, value: unknown) => Promise<{ readonly data: Record<string, unknown> }>;
  };
  readonly hostApp?: {
    readonly publishState?: (state: {
      readonly appId: string;
      readonly activeItemId: string | null;
      readonly activeTitle?: string;
      readonly wordCount?: number;
      readonly meta?: Record<string, unknown>;
    }) => void;
    readonly registerCommandHandler?: (
      command: string,
      handler: (payload: unknown) => unknown | Promise<unknown>,
    ) => () => void;
  };
}

export const FREEWRITE_COLLECTIONS = ["All", "Essays", "Journal", "Stories"] as const;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function makeEntryId(): string {
  return `fw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function createEmptyEntry(collection?: string): FreewriteEntry {
  const now = new Date().toISOString();
  const resolvedCollection = collection && collection !== "All" ? collection : "Journal";
  return {
    id: makeEntryId(),
    title: "Untitled",
    content: "",
    collection: resolvedCollection,
    createdAt: now,
    updatedAt: now,
  };
}

export function FreewriteCanvas(props: { readonly sdk: FreewriteSdkLike }) {
  const [settings, setSettings] = useState<FreewriteSettings>(DEFAULT_FREEWRITE_SETTINGS);
  const [entries, setEntries] = useState<ReadonlyArray<FreewriteEntry>>([]);
  const [activeEntry, setActiveEntry] = useState<FreewriteEntry>(() => createEmptyEntry());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [reflectNotice, setReflectNotice] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const pendingEntryRef = useRef<FreewriteEntry | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (!props.sdk.http) return;
      const res = await props.sdk.http.fetch("/entries").catch(() => null);
      if (!res || !res.ok || cancelled) return;
      const payload = (await res.json().catch(() => null)) as {
        readonly entries?: ReadonlyArray<FreewriteEntry>;
        readonly settings?: Partial<FreewriteSettings>;
      } | null;
      if (cancelled || !payload) return;
      if (payload.settings) {
        setSettings((prev) => ({ ...prev, ...payload.settings }));
      }
      if (Array.isArray(payload.entries) && payload.entries.length > 0) {
        setEntries(payload.entries);
        const latest = payload.entries[0];
        if (latest) {
          setActiveEntry((current) => (current.content.trim() ? current : latest));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [props.sdk]);

  const persistEntry = async (entry: FreewriteEntry) => {
    if (!entry.content.trim() || !props.sdk.http) return;
    if (pendingEntryRef.current?.id === entry.id) {
      pendingEntryRef.current = null;
    }
    const res = await props.sdk.http
      .fetch("/entries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ entry }),
      })
      .catch(() => null);
    if (!res || !res.ok) return;
    const data = (await res.json().catch(() => null)) as {
      readonly entries?: ReadonlyArray<FreewriteEntry>;
    } | null;
    if (Array.isArray(data?.entries)) {
      setEntries(data.entries);
      window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
    }
  };

  useEffect(() => {
    props.sdk.hostApp?.publishState?.({
      appId: "sandbox.freewrite",
      activeItemId: activeEntry.id,
      activeTitle: activeEntry.title || "Untitled",
      wordCount: countWords(activeEntry.content),
      meta: { collection: activeEntry.collection ?? "Journal" },
    });
  }, [activeEntry.content, activeEntry.collection, activeEntry.id, activeEntry.title, props.sdk]);

  useEffect(() => {
    const reg = props.sdk.hostApp?.registerCommandHandler;
    if (!reg) return;
    const d1 = reg("openEntry", (payload) => {
      const id = (payload as { readonly id?: string } | null)?.id;
      if (!id) return { ok: false };
      const match = entries.find((entry) => entry.id === id);
      if (!match) return { ok: false };
      setActiveEntry(match);
      setHistoryOpen(false);
      textareaRef.current?.focus();
      return { ok: true, id: match.id };
    });
    const d2 = reg("newEntry", (payload) => {
      const col = (payload as { readonly collection?: string } | null)?.collection;
      if (activeEntry.content.trim()) {
        void persistEntry(activeEntry);
      }
      const fresh = createEmptyEntry(col);
      setActiveEntry(fresh);
      setHistoryOpen(false);
      textareaRef.current?.focus();
      return { ok: true, id: fresh.id };
    });
    const d3 = reg("insertText", (payload) => {
      const text = (payload as { readonly text?: string } | null)?.text;
      if (!text) return { ok: false };
      const separator = activeEntry.content.trim() ? "\n\n" : "";
      const nextContent = `${activeEntry.content}${separator}${text}`;
      const firstLine = nextContent.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
      const nextEntry: FreewriteEntry = {
        ...activeEntry,
        title: firstLine,
        content: nextContent,
        updatedAt: new Date().toISOString(),
      };
      setActiveEntry(nextEntry);
      void persistEntry(nextEntry);
      textareaRef.current?.focus();
      return { ok: true, id: nextEntry.id };
    });
    return () => {
      d1();
      d2();
      d3();
    };
  }, [activeEntry, entries, props.sdk]);

  const updateSettings = (patch: Partial<FreewriteSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (props.sdk.storage) {
        void props.sdk.storage.set("settings", next).catch(() => undefined);
      }
      return next;
    });
  };

  const handleTextChange = (nextContent: string) => {
    const firstLine = nextContent.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
    const nextEntry: FreewriteEntry = {
      ...activeEntry,
      title: firstLine,
      content: nextContent,
      updatedAt: new Date().toISOString(),
    };
    setActiveEntry(nextEntry);
    pendingEntryRef.current = nextEntry;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      void persistEntry(nextEntry);
    }, 450);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const pending = pendingEntryRef.current;
      if (pending && pending.content.trim() && props.sdk.http) {
        pendingEntryRef.current = null;
        void props.sdk.http
          .fetch("/entries", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ entry: pending }),
          })
          .catch(() => undefined);
      }
    };
  }, [props.sdk]);

  const handleNewEntry = () => {
    if (activeEntry.content.trim()) {
      void persistEntry(activeEntry);
    }
    setActiveEntry(createEmptyEntry());
    setHistoryOpen(false);
    textareaRef.current?.focus();
  };

  const handleDeleteEntry = async (id: string) => {
    if (!props.sdk.http) return;
    const res = await props.sdk.http
      .fetch("/entries/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      })
      .catch(() => null);
    if (!res || !res.ok) return;
    const data = (await res.json().catch(() => null)) as {
      readonly entries?: ReadonlyArray<FreewriteEntry>;
    } | null;
    if (Array.isArray(data?.entries)) {
      setEntries(data.entries);
    }
    if (activeEntry.id === id) {
      setActiveEntry(createEmptyEntry());
    }
  };

  const handleExportMarkdown = (entry: FreewriteEntry) => {
    const blob = new Blob([`# ${entry.title}\n\n${entry.content}\n`], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${entry.id}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReflect = async () => {
    if (!activeEntry.content.trim()) {
      setReflectNotice("Write a few lines first, then reflect.");
      window.setTimeout(() => setReflectNotice(null), 2500);
      return;
    }
    await persistEntry(activeEntry);
    const prompt = `Reflect on my Freewrite entry (${activeEntry.id}) and highlight key themes, honest observations, and 2 thoughtful follow-up questions:\n\n${activeEntry.content}`;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(prompt).catch(() => undefined);
    }
    setReflectNotice("Saved & copied reflection prompt — paste in chat or ask your agent to reflect.");
    window.setTimeout(() => setReflectNotice(null), 4000);
  };

  const paper = FREEWRITE_PAPERS[settings.paper] ?? FREEWRITE_PAPERS.warm;
  const font = FREEWRITE_FONTS[settings.font] ?? FREEWRITE_FONTS.sans;
  const fontKeys: ReadonlyArray<FreewriteFontKey> = ["sans", "serif", "mono"];
  const paperKeys: ReadonlyArray<FreewritePaperKey> = ["warm", "light", "dark"];

  return (
    <div
      className="fw-root"
      style={{
        backgroundColor: paper.bg,
        color: paper.text,
      }}
    >
      <div className="fw-scroll">
        <div className="fw-column">
          <textarea
            ref={textareaRef}
            className="fw-textarea"
            spellCheck={false}
            autoFocus
            value={activeEntry.content}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Just start writing. No spellcheck, no formatting — let your thoughts flow..."
            style={{
              fontFamily: font.family,
              fontSize: `${settings.fontSize}px`,
              color: paper.text,
            }}
          />
        </div>
      </div>

      <div
        className="fw-bar"
        style={{
          borderTop: `1px solid ${paper.border}`,
          backgroundColor: paper.bg,
          color: paper.muted,
        }}
      >
        <div className="fw-group">
          <button
            type="button"
            className="fw-btn"
            style={{ color: paper.text }}
            onClick={() => {
              const idx = fontKeys.indexOf(settings.font);
              updateSettings({ font: fontKeys[(idx + 1) % fontKeys.length]! });
            }}
            title="Switch font family"
          >
            {font.label}
          </button>
          <button
            type="button"
            className="fw-btn"
            style={{ color: paper.muted }}
            onClick={() => {
              const idx = FREEWRITE_SIZES.indexOf(settings.fontSize as (typeof FREEWRITE_SIZES)[number]);
              updateSettings({ fontSize: FREEWRITE_SIZES[(idx + 1) % FREEWRITE_SIZES.length]! });
            }}
            title="Cycle font size"
          >
            {settings.fontSize}px
          </button>
          <button
            type="button"
            className="fw-btn"
            style={{ color: paper.muted }}
            onClick={() => {
              const idx = paperKeys.indexOf(settings.paper);
              updateSettings({ paper: paperKeys[(idx + 1) % paperKeys.length]! });
            }}
            title="Switch paper theme"
          >
            {paper.label}
          </button>
        </div>

        <div className="fw-group">
          {reflectNotice ? (
            <span style={{ fontSize: 11.5, color: paper.text }}>{reflectNotice}</span>
          ) : null}
          <TimerControl
            defaultMinutes={settings.defaultMinutes}
            borderColor={paper.border}
            surfaceColor={paper.surface}
            mutedColor={paper.muted}
            textColor={paper.text}
            onDurationChange={(minutes) => updateSettings({ defaultMinutes: minutes })}
          />
          <button
            type="button"
            className="fw-btn"
            style={{ color: paper.text, borderColor: paper.border }}
            onClick={() => void handleReflect()}
            title="Save entry and prepare reflection prompt for your connected AI"
          >
            Reflect
          </button>
          <button
            type="button"
            className="fw-btn"
            style={{
              color: paper.text,
              borderColor: paper.border,
              backgroundColor: paper.surface,
              fontWeight: 500,
            }}
            onClick={handleNewEntry}
            title="Start a new blank writing page"
          >
            + New Write
          </button>
          <button
            type="button"
            className="fw-btn"
            style={{ color: paper.muted }}
            onClick={() => setHistoryOpen((prev) => !prev)}
          >
            History ({entries.length})
          </button>
        </div>
      </div>

      <HistoryDrawer
        open={historyOpen}
        entries={entries}
        activeId={activeEntry.id}
        bgColor={paper.bg}
        surfaceColor={paper.surface}
        borderColor={paper.border}
        textColor={paper.text}
        mutedColor={paper.muted}
        onClose={() => setHistoryOpen(false)}
        onNew={handleNewEntry}
        onSelect={(entry) => {
          setActiveEntry(entry);
          setHistoryOpen(false);
          textareaRef.current?.focus();
        }}
        onDelete={(id) => void handleDeleteEntry(id)}
        onExportMarkdown={handleExportMarkdown}
      />
    </div>
  );
}
