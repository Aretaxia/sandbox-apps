// sandbox-host-external:react
var R = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
var react_default = R();
var Component = R().Component;
var Fragment = R().Fragment;
var Suspense = R().Suspense;
var useEffect = (...args) => R().useEffect(...args);
var useRef = (...args) => R().useRef(...args);
var useState = (...args) => R().useState(...args);

// sandbox-host-external:react/jsx-runtime
var rt = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime;
var Fragment2 = rt().Fragment;
var jsx = (...args) => rt().jsx(...args);
var jsxs = (...args) => rt().jsxs(...args);

// src/HistoryDrawer.tsx
function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleString(void 0, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  } catch {
    return iso;
  }
}
function HistoryDrawer(props) {
  if (!props.open) return null;
  return /* @__PURE__ */ jsxs(
    "aside",
    {
      className: "fw-drawer",
      style: {
        backgroundColor: props.bgColor,
        borderLeft: `1px solid ${props.borderColor}`,
        color: props.textColor
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "56px 16px 14px",
              borderBottom: `1px solid ${props.borderColor}`
            },
            children: [
              /* @__PURE__ */ jsxs("span", { style: { fontSize: 13, fontWeight: 600 }, children: [
                "Writing History (",
                props.entries.length,
                ")"
              ] }),
              /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: {
                      color: props.textColor,
                      borderColor: props.borderColor,
                      backgroundColor: props.surfaceColor,
                      fontWeight: 500
                    },
                    onClick: props.onNew,
                    children: "+ New"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: props.mutedColor },
                    onClick: props.onClose,
                    children: "Close"
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { style: { flex: 1, overflowY: "auto", padding: 10, display: "flex", flexDirection: "column", gap: 6 }, children: props.entries.length === 0 ? /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: props.mutedColor, padding: 8 }, children: "No saved entries yet. Start typing \u2014 your session saves automatically." }) : props.entries.map((entry) => {
          const active = entry.id === props.activeId;
          const preview = entry.content.trim().slice(0, 90) || "Empty page";
          return /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                borderRadius: 8,
                padding: "10px 12px",
                border: `1px solid ${props.borderColor}`,
                backgroundColor: active ? props.surfaceColor : "transparent"
              },
              children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => props.onSelect(entry),
                    style: {
                      width: "100%",
                      textAlign: "left",
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      color: props.textColor
                    },
                    children: [
                      /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: props.mutedColor, marginBottom: 4 }, children: formatShortDate(entry.updatedAt) }),
                      /* @__PURE__ */ jsx(
                        "div",
                        {
                          style: {
                            fontSize: 12.5,
                            lineHeight: 1.4,
                            overflow: "hidden",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical"
                          },
                          children: preview
                        }
                      )
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 8 }, children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "fw-btn",
                      style: { padding: "2px 6px", fontSize: 11, color: props.mutedColor },
                      onClick: () => props.onExportMarkdown(entry),
                      children: "Export .md"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "fw-btn",
                      style: { padding: "2px 6px", fontSize: 11, color: "#dc2626" },
                      onClick: () => props.onDelete(entry.id),
                      children: "Delete"
                    }
                  )
                ] })
              ]
            },
            entry.id
          );
        }) })
      ]
    }
  );
}

// src/themeTokens.ts
var FREEWRITE_FONTS = {
  sans: {
    label: "Lato / Sans",
    family: '"Lato", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  },
  serif: {
    label: "Serif",
    family: 'Georgia, Cambria, "Times New Roman", Times, serif'
  },
  mono: {
    label: "Mono",
    family: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  }
};
var FREEWRITE_PAPERS = {
  warm: {
    label: "Warm Paper",
    bg: "#FAF8F5",
    text: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.1)",
    surface: "#F3EFE8"
  },
  light: {
    label: "Clean White",
    bg: "#FFFFFF",
    text: "#111827",
    muted: "#6B7280",
    border: "rgba(17, 24, 39, 0.1)",
    surface: "#F3F4F6"
  },
  dark: {
    label: "Night Ink",
    bg: "#121212",
    text: "#E7E5E4",
    muted: "#A8A29E",
    border: "rgba(231, 229, 228, 0.12)",
    surface: "#1C1917"
  }
};
var FREEWRITE_SIZES = [16, 18, 21, 24];
var DEFAULT_FREEWRITE_SETTINGS = {
  font: "sans",
  fontSize: 18,
  paper: "warm",
  defaultMinutes: 15
};

// src/TimerControl.tsx
var PRESETS_MINUTES = [5, 10, 15, 25];
function TimerControl(props) {
  const [minutes, setMinutes] = useState(props.defaultMinutes);
  const [secondsLeft, setSecondsLeft] = useState(props.defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1e3);
    return () => window.clearInterval(timer);
  }, [running]);
  const cycleDuration = (delta) => {
    if (running) return;
    const idx = PRESETS_MINUTES.indexOf(minutes);
    const nextIdx = idx === -1 ? 2 : (idx + delta + PRESETS_MINUTES.length) % PRESETS_MINUTES.length;
    const nextMin = PRESETS_MINUTES[nextIdx];
    setMinutes(nextMin);
    setSecondsLeft(nextMin * 60);
    props.onDurationChange(nextMin);
  };
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  return /* @__PURE__ */ jsxs("div", { className: "fw-group", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: "fw-btn",
        style: {
          borderColor: props.borderColor,
          backgroundColor: running ? props.surfaceColor : "transparent",
          color: secondsLeft === 0 ? "#16a34a" : props.textColor,
          fontVariantNumeric: "tabular-nums"
        },
        onClick: () => {
          if (secondsLeft === 0) {
            setSecondsLeft(minutes * 60);
            setRunning(true);
          } else {
            setRunning((prev) => !prev);
          }
        },
        onWheel: (e) => {
          if (Math.abs(e.deltaY) >= 4) {
            cycleDuration(e.deltaY > 0 ? 1 : -1);
          }
        },
        title: "Click to start/pause timer; scroll to adjust duration",
        children: [
          /* @__PURE__ */ jsx("span", { children: running ? "Pause" : secondsLeft === 0 ? "Done" : "Timer" }),
          /* @__PURE__ */ jsxs("span", { children: [
            mins,
            ":",
            secs
          ] })
        ]
      }
    ),
    !running ? /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: "fw-btn",
        style: { color: props.mutedColor },
        onClick: () => cycleDuration(1),
        title: "Switch session duration (5 / 10 / 15 / 25 min)",
        children: [
          minutes,
          "m"
        ]
      }
    ) : /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "fw-btn",
        style: { color: props.mutedColor },
        onClick: () => {
          setRunning(false);
          setSecondsLeft(minutes * 60);
        },
        title: "Reset timer",
        children: "Reset"
      }
    )
  ] });
}

// src/FreewriteCanvas.tsx
var FREEWRITE_COLLECTIONS = ["All", "Essays", "Journal", "Stories"];
function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
var activeCanvasMounts = 0;
function isFreewriteCanvasActive() {
  if (activeCanvasMounts <= 0) return false;
  if (typeof document !== "undefined" && document.visibilityState !== "visible") {
    return false;
  }
  return true;
}
function makeEntryId() {
  return `fw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
function createEmptyEntry(collection) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const resolvedCollection = collection && collection !== "All" ? collection : "Journal";
  return {
    id: makeEntryId(),
    title: "Untitled",
    content: "",
    collection: resolvedCollection,
    createdAt: now,
    updatedAt: now
  };
}
function FreewriteCanvas(props) {
  const [settings, setSettings] = useState(DEFAULT_FREEWRITE_SETTINGS);
  const [entries, setEntries] = useState([]);
  const [activeEntry, setActiveEntry] = useState(() => createEmptyEntry());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [reflectNotice, setReflectNotice] = useState(null);
  const [agentStatus, setAgentStatus] = useState("idle");
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [pendingRewrite, setPendingRewrite] = useState(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const saveTimerRef = useRef(null);
  const flashTimerRef = useRef(null);
  const pendingEntryRef = useRef(null);
  const activeEntryRef = useRef(activeEntry);
  const scrollContainerRef = useRef(null);
  const textareaRef = useRef(null);
  activeEntryRef.current = activeEntry;
  const triggerOneShotFlash = () => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    setIsFlashing(false);
    window.requestAnimationFrame(() => {
      setIsFlashing(true);
      flashTimerRef.current = window.setTimeout(() => {
        setIsFlashing(false);
        flashTimerRef.current = null;
      }, 1150);
    });
  };
  const scrollChangedAreaIntoView = () => {
    window.requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (container) {
        const overflow = container.scrollHeight - container.clientHeight;
        const distFromBottom = container.scrollHeight - (container.scrollTop + container.clientHeight);
        if (overflow > 0 && distFromBottom > 24) {
          container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
        }
      }
      const textarea = textareaRef.current;
      if (textarea && textarea.scrollHeight > textarea.clientHeight) {
        const dist = textarea.scrollHeight - (textarea.scrollTop + textarea.clientHeight);
        if (dist > 24) {
          textarea.scrollTop = textarea.scrollHeight;
        }
      }
    });
  };
  useEffect(() => {
    activeCanvasMounts += 1;
    return () => {
      activeCanvasMounts = Math.max(0, activeCanvasMounts - 1);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = null;
      }
    };
  }, []);
  useEffect(() => {
    const onAgentStatus = (event) => {
      const detail = event.detail;
      if (detail?.status === "updating") {
        setAgentStatus("updating");
      } else if (detail?.status === "idle") {
        setAgentStatus((prev) => prev === "updating" ? "idle" : prev);
      }
    };
    window.addEventListener("sandbox-freewrite:agent-status", onAgentStatus);
    return () => {
      window.removeEventListener("sandbox-freewrite:agent-status", onAgentStatus);
    };
  }, []);
  useEffect(() => {
    if (!props.sdk.http?.subscribeSse) return;
    return props.sdk.http.subscribeSse("/events", {}, (event, data) => {
      if (event !== "entries-changed" || !data || typeof data !== "object") return;
      const payload = data;
      if (Array.isArray(payload.entries)) {
        setEntries(payload.entries);
      }
      if (payload.source !== "agent" || !payload.entry) return;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      pendingEntryRef.current = null;
      const current = activeEntryRef.current;
      if (payload.kind === "update") {
        const previous = payload.previousEntry ?? (current.id === payload.entry.id ? current : void 0);
        if (previous && previous.content.trim() && previous.content !== payload.entry.content) {
          setPendingRewrite({ previousEntry: previous, proposedEntry: payload.entry });
          setUndoSnapshot({ previousEntry: previous });
        } else {
          setPendingRewrite(null);
          setUndoSnapshot(previous ? { previousEntry: previous } : null);
        }
        setActiveEntry(payload.entry);
        setAgentStatus("updated");
        triggerOneShotFlash();
        scrollChangedAreaIntoView();
      } else if (payload.kind === "append") {
        const previous = payload.previousEntry ?? (current.id === payload.entry.id ? current : void 0);
        setPendingRewrite(null);
        setUndoSnapshot(previous ? { previousEntry: previous } : null);
        setActiveEntry(payload.entry);
        setAgentStatus("updated");
        triggerOneShotFlash();
        scrollChangedAreaIntoView();
      } else if (payload.kind === "create") {
        setPendingRewrite(null);
        setUndoSnapshot({ previousEntry: current, createdEntryId: payload.entry.id });
        setActiveEntry(payload.entry);
        setAgentStatus("updated");
        triggerOneShotFlash();
      }
    });
  }, [props.sdk]);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (!props.sdk.http) return;
      const res = await props.sdk.http.fetch("/entries").catch(() => null);
      if (!res || !res.ok || cancelled) return;
      const payload = await res.json().catch(() => null);
      if (cancelled || !payload) return;
      if (payload.settings) {
        setSettings((prev) => ({ ...prev, ...payload.settings }));
      }
      if (Array.isArray(payload.entries) && payload.entries.length > 0) {
        setEntries(payload.entries);
        const latest = payload.entries[0];
        if (latest) {
          setActiveEntry((current) => current.content.trim() ? current : latest);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [props.sdk]);
  const persistEntry = async (entry) => {
    if (!entry.content.trim() || !props.sdk.http) return;
    if (pendingEntryRef.current?.id === entry.id) {
      pendingEntryRef.current = null;
    }
    const res = await props.sdk.http.fetch("/entries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ entry })
    }).catch(() => null);
    if (!res || !res.ok) return;
    const data = await res.json().catch(() => null);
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
      meta: { collection: activeEntry.collection ?? "Journal" }
    });
  }, [activeEntry.content, activeEntry.collection, activeEntry.id, activeEntry.title, props.sdk]);
  useEffect(() => {
    const reg = props.sdk.hostApp?.registerCommandHandler;
    if (!reg) return;
    const d1 = reg("openEntry", (payload) => {
      const id = payload?.id;
      if (!id) return { ok: false };
      const match = entries.find((entry) => entry.id === id);
      if (!match) return { ok: false };
      setActiveEntry(match);
      setHistoryOpen(false);
      textareaRef.current?.focus();
      return { ok: true, id: match.id };
    });
    const d2 = reg("newEntry", (payload) => {
      const col = payload?.collection;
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
      const text = payload?.text;
      if (!text) return { ok: false };
      const separator = activeEntry.content.trim() ? "\n\n" : "";
      const nextContent = `${activeEntry.content}${separator}${text}`;
      const firstLine = nextContent.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
      const nextEntry = {
        ...activeEntry,
        title: firstLine,
        content: nextContent,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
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
  const updateSettings = (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (props.sdk.storage) {
        void props.sdk.storage.set("settings", next).catch(() => void 0);
      }
      return next;
    });
  };
  const handleUndoAgentEdit = async () => {
    const snapshot = undoSnapshot;
    if (!snapshot) return;
    setPendingRewrite(null);
    setUndoSnapshot(null);
    setAgentStatus("idle");
    if (snapshot.createdEntryId && props.sdk.http) {
      const res = await props.sdk.http.fetch("/entries/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: snapshot.createdEntryId, source: "user" })
      }).catch(() => null);
      if (res?.ok) {
        const data = await res.json().catch(() => null);
        if (Array.isArray(data?.entries)) {
          setEntries(data.entries);
        }
      }
      setActiveEntry(snapshot.previousEntry);
      return;
    }
    const restored = {
      ...snapshot.previousEntry,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    setActiveEntry(restored);
    await persistEntry(restored);
  };
  const handleKeepRewrite = () => {
    setPendingRewrite(null);
  };
  const handleTextChange = (nextContent) => {
    const firstLine = nextContent.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
    const nextEntry = {
      ...activeEntry,
      title: firstLine,
      content: nextContent,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    setActiveEntry(nextEntry);
    if (pendingRewrite) setPendingRewrite(null);
    if (agentStatus === "updated") setAgentStatus("idle");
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
        void props.sdk.http.fetch("/entries", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ entry: pending })
        }).catch(() => void 0);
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
  const handleDeleteEntry = async (id) => {
    if (!props.sdk.http) return;
    const res = await props.sdk.http.fetch("/entries/delete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id })
    }).catch(() => null);
    if (!res || !res.ok) return;
    const data = await res.json().catch(() => null);
    if (Array.isArray(data?.entries)) {
      setEntries(data.entries);
    }
    if (activeEntry.id === id) {
      setActiveEntry(createEmptyEntry());
    }
  };
  const handleExportMarkdown = (entry) => {
    const blob = new Blob([`# ${entry.title}

${entry.content}
`], {
      type: "text/markdown;charset=utf-8"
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
    const prompt = `Reflect on my Freewrite entry (${activeEntry.id}) and highlight key themes, honest observations, and 2 thoughtful follow-up questions:

${activeEntry.content}`;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(prompt).catch(() => void 0);
    }
    setReflectNotice("Saved & copied reflection prompt \u2014 paste in chat or ask your agent to reflect.");
    window.setTimeout(() => setReflectNotice(null), 4e3);
  };
  const handleOpenMiniComposer = () => {
    const textarea = textareaRef.current;
    const selection = textarea && textarea.selectionEnd > textarea.selectionStart ? textarea.value.slice(textarea.selectionStart, textarea.selectionEnd) : void 0;
    props.sdk.openMiniComposer?.({
      appId: "sandbox.freewrite",
      itemId: activeEntry.id,
      title: activeEntry.title,
      ...selection ? { selection } : {},
      placeholder: "Ask AI to edit or continue this entry\u2026"
    });
  };
  const paper = FREEWRITE_PAPERS[settings.paper] ?? FREEWRITE_PAPERS.warm;
  const font = FREEWRITE_FONTS[settings.font] ?? FREEWRITE_FONTS.sans;
  const fontKeys = ["sans", "serif", "mono"];
  const paperKeys = ["warm", "light", "dark"];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "fw-root",
      style: {
        backgroundColor: paper.bg,
        color: paper.text
      },
      children: [
        /* @__PURE__ */ jsx("div", { ref: scrollContainerRef, className: "fw-scroll", children: /* @__PURE__ */ jsxs("div", { className: "fw-column", children: [
          pendingRewrite ? /* @__PURE__ */ jsxs(
            "div",
            {
              className: "fw-rewrite-bar",
              style: {
                border: `1px solid ${paper.border}`,
                backgroundColor: paper.surface,
                color: paper.text
              },
              children: [
                /* @__PURE__ */ jsx("span", { children: "Agent rewrote this entry" }),
                /* @__PURE__ */ jsxs("div", { className: "fw-group", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "fw-btn",
                      style: {
                        color: paper.text,
                        borderColor: paper.border,
                        backgroundColor: paper.bg
                      },
                      onClick: handleKeepRewrite,
                      children: "Keep"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "fw-btn",
                      style: { color: paper.muted, borderColor: paper.border },
                      onClick: () => void handleUndoAgentEdit(),
                      children: "Revert"
                    }
                  )
                ] })
              ]
            }
          ) : null,
          /* @__PURE__ */ jsx(
            "textarea",
            {
              ref: textareaRef,
              className: isFlashing ? "fw-textarea fw-textarea-flash" : "fw-textarea",
              spellCheck: false,
              autoFocus: true,
              value: activeEntry.content,
              onChange: (e) => handleTextChange(e.target.value),
              onKeyDown: (e) => {
                if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
                  e.preventDefault();
                  e.stopPropagation();
                  handleOpenMiniComposer();
                }
              },
              placeholder: "Just start writing. No spellcheck, no formatting \u2014 let your thoughts flow...",
              style: {
                fontFamily: font.family,
                fontSize: `${settings.fontSize}px`,
                color: paper.text
              }
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: "fw-bar",
            style: {
              borderTop: `1px solid ${paper.border}`,
              backgroundColor: paper.bg,
              color: paper.muted
            },
            children: [
              /* @__PURE__ */ jsxs("div", { className: "fw-group", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: paper.text },
                    onClick: () => {
                      const idx = fontKeys.indexOf(settings.font);
                      updateSettings({ font: fontKeys[(idx + 1) % fontKeys.length] });
                    },
                    title: "Switch font family",
                    children: font.label
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: paper.muted },
                    onClick: () => {
                      const idx = FREEWRITE_SIZES.indexOf(settings.fontSize);
                      updateSettings({ fontSize: FREEWRITE_SIZES[(idx + 1) % FREEWRITE_SIZES.length] });
                    },
                    title: "Cycle font size",
                    children: [
                      settings.fontSize,
                      "px"
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: paper.muted },
                    onClick: () => {
                      const idx = paperKeys.indexOf(settings.paper);
                      updateSettings({ paper: paperKeys[(idx + 1) % paperKeys.length] });
                    },
                    title: "Switch paper theme",
                    children: paper.label
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "fw-group", children: [
                agentStatus === "updating" ? /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: "fw-status-pill",
                    style: {
                      border: `1px solid ${paper.border}`,
                      backgroundColor: paper.surface,
                      color: paper.muted
                    },
                    children: "Updating entry\u2026"
                  }
                ) : agentStatus === "updated" ? /* @__PURE__ */ jsxs(
                  "span",
                  {
                    className: "fw-status-pill",
                    style: {
                      border: `1px solid ${paper.border}`,
                      backgroundColor: paper.surface,
                      color: paper.text
                    },
                    children: [
                      /* @__PURE__ */ jsx("span", { children: "Updated" }),
                      undoSnapshot ? /* @__PURE__ */ jsxs(Fragment2, { children: [
                        /* @__PURE__ */ jsx("span", { style: { color: paper.muted }, children: "\xB7" }),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "button",
                            className: "fw-status-link",
                            style: { color: paper.text },
                            onClick: () => void handleUndoAgentEdit(),
                            children: "Undo"
                          }
                        )
                      ] }) : null
                    ]
                  }
                ) : null,
                reflectNotice ? /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: paper.text }, children: reflectNotice }) : null,
                /* @__PURE__ */ jsx(
                  TimerControl,
                  {
                    defaultMinutes: settings.defaultMinutes,
                    borderColor: paper.border,
                    surfaceColor: paper.surface,
                    mutedColor: paper.muted,
                    textColor: paper.text,
                    onDurationChange: (minutes) => updateSettings({ defaultMinutes: minutes })
                  }
                ),
                props.sdk.openMiniComposer ? /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: paper.text, borderColor: paper.border },
                    onClick: handleOpenMiniComposer,
                    title: "Ask AI to edit or continue this entry (Cmd/Ctrl+K)",
                    children: "Ask AI"
                  }
                ) : null,
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: paper.text, borderColor: paper.border },
                    onClick: () => void handleReflect(),
                    title: "Save entry and prepare reflection prompt for your connected AI",
                    children: "Reflect"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: {
                      color: paper.text,
                      borderColor: paper.border,
                      backgroundColor: paper.surface,
                      fontWeight: 500
                    },
                    onClick: handleNewEntry,
                    title: "Start a new blank writing page",
                    children: "+ New Write"
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    className: "fw-btn",
                    style: { color: paper.muted },
                    onClick: () => setHistoryOpen((prev) => !prev),
                    children: [
                      "History (",
                      entries.length,
                      ")"
                    ]
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          HistoryDrawer,
          {
            open: historyOpen,
            entries,
            activeId: activeEntry.id,
            bgColor: paper.bg,
            surfaceColor: paper.surface,
            borderColor: paper.border,
            textColor: paper.text,
            mutedColor: paper.muted,
            onClose: () => setHistoryOpen(false),
            onNew: handleNewEntry,
            onSelect: (entry) => {
              setActiveEntry(entry);
              setHistoryOpen(false);
              textareaRef.current?.focus();
            },
            onDelete: (id) => void handleDeleteEntry(id),
            onExportMarkdown: handleExportMarkdown
          }
        )
      ]
    }
  );
}

// src/ui.tsx
function emitAgentStatus(status) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("sandbox-freewrite:agent-status", { detail: { status } }));
}
function deriveTitle(content, explicitTitle) {
  const trimmed = explicitTitle?.trim();
  if (trimmed) return trimmed;
  return content.trim().split("\n")[0]?.slice(0, 60) || "Untitled";
}
function FreewriteHomeCard(props) {
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4", children: [
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm font-medium text-foreground", children: [
        /* @__PURE__ */ jsxs(
          "svg",
          {
            "aria-hidden": "true",
            width: "16",
            height: "16",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: [
              /* @__PURE__ */ jsx("path", { d: "M12 20h9" }),
              /* @__PURE__ */ jsx("path", { d: "M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" })
            ]
          }
        ),
        /* @__PURE__ */ jsx("span", { children: "Freewrite" })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-xs text-muted-foreground", children: "Distraction-free writing with collections, session timer, local history, and AI reflection." })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-4 flex gap-2", children: /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: () => props.sdk.setWorkspaceMode("freewrite"),
        className: "inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent",
        children: "Open Freewrite"
      }
    ) })
  ] });
}
function FreewriteSidebarControls(props) {
  const [entries, setEntries] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [collection, setCollection] = useState("All");
  const openApp = () => props.sdk.setWorkspaceMode("freewrite");
  useEffect(() => {
    let cancelled = false;
    const loadEntries = () => {
      void props.sdk.http?.fetch("/entries").then((res) => res.ok ? res.json() : null).then((data) => {
        if (!cancelled && Array.isArray(data?.entries)) {
          setEntries(data.entries);
        }
      }).catch(() => void 0);
    };
    loadEntries();
    window.addEventListener("sandbox:freewrite:entries-changed", loadEntries);
    const unsubState = props.sdk.hostApp?.subscribeState?.(
      "sandbox.freewrite",
      (snapshot) => {
        if (!cancelled) setActiveId(snapshot?.activeItemId ?? null);
      }
    );
    const currentSnapshot = props.sdk.hostApp?.getState?.("sandbox.freewrite");
    if (currentSnapshot?.activeItemId) setActiveId(currentSnapshot.activeItemId);
    return () => {
      cancelled = true;
      window.removeEventListener("sandbox:freewrite:entries-changed", loadEntries);
      unsubState?.();
    };
  }, [props.sdk]);
  const filtered = collection === "All" ? entries : entries.filter((entry) => (entry.collection ?? "Journal") === collection);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: "2px 0 4px",
        color: "var(--sidebar-foreground, var(--foreground))"
      },
      children: [
        /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: FREEWRITE_COLLECTIONS.map((col) => {
          const active = collection === col;
          return /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => setCollection(col),
              style: {
                height: 22,
                padding: "0 8px",
                borderRadius: 999,
                border: active ? "1px solid var(--sidebar-border, var(--border))" : "1px solid transparent",
                background: active ? "var(--sidebar-row-active, var(--accent))" : "transparent",
                color: active ? "var(--sidebar-foreground, var(--foreground))" : "var(--sidebar-muted-foreground, var(--muted-foreground))",
                fontSize: 11,
                fontWeight: active ? 500 : 400,
                cursor: "pointer"
              },
              children: col
            },
            col
          );
        }) }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 2 }, children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                display: "flex",
                justifyContent: "space-between",
                padding: "2px 6px",
                fontSize: 10.5,
                fontWeight: 500,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: "var(--sidebar-muted-foreground, var(--muted-foreground))"
              },
              children: [
                /* @__PURE__ */ jsx("span", { children: "Drafts" }),
                /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: filtered.length })
              ]
            }
          ),
          filtered.length === 0 ? /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                padding: "6px 8px",
                fontSize: 12,
                color: "var(--sidebar-muted-foreground, var(--muted-foreground))"
              },
              children: [
                "No drafts in ",
                collection,
                "."
              ]
            }
          ) : filtered.slice(0, 12).map((entry) => {
            const isActive = entry.id === activeId;
            const words = countWords(entry.content);
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => {
                  openApp();
                  void props.sdk.hostApp?.sendCommand?.("sandbox.freewrite", "openEntry", {
                    id: entry.id
                  });
                },
                style: {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  height: 28,
                  width: "100%",
                  padding: "0 8px",
                  borderRadius: 6,
                  border: "none",
                  background: isActive ? "var(--sidebar-row-active, var(--accent))" : "transparent",
                  color: isActive ? "var(--sidebar-foreground, var(--foreground))" : "var(--sidebar-muted-foreground, var(--muted-foreground))",
                  fontSize: 12,
                  fontWeight: isActive ? 500 : 400,
                  textAlign: "left",
                  cursor: "pointer"
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        flex: 1
                      },
                      children: entry.title || "Untitled"
                    }
                  ),
                  /* @__PURE__ */ jsxs("span", { style: { fontSize: 10.5, opacity: 0.65, fontVariantNumeric: "tabular-nums" }, children: [
                    words,
                    "w"
                  ] })
                ]
              },
              entry.id
            );
          })
        ] })
      ]
    }
  );
}
var freewriteExtension = {
  id: "sandbox.freewrite",
  activate(sdk) {
    const disposers = [];
    disposers.push(
      sdk.registerSlot({
        kind: "home-card",
        id: "freewrite-launcher",
        order: 20,
        render: () => /* @__PURE__ */ jsx(FreewriteHomeCard, { sdk })
      })
    );
    disposers.push(
      sdk.registerSlot({
        kind: "workspace-mode",
        id: "freewrite",
        label: "Freewrite",
        order: 20
      })
    );
    disposers.push(
      sdk.registerSlot({
        kind: "sidebar",
        id: "freewrite",
        label: "Writing Desk",
        order: 10,
        render: () => /* @__PURE__ */ jsx(FreewriteSidebarControls, { sdk })
      })
    );
    disposers.push(
      sdk.registerSlot({
        kind: "main-canvas",
        id: "freewrite",
        mode: "freewrite",
        order: 10,
        render: () => /* @__PURE__ */ jsx(FreewriteCanvas, { sdk })
      })
    );
    if (sdk.registerSidebarProvider) {
      disposers.push(
        sdk.registerSidebarProvider({
          workspaceModeId: "freewrite",
          createLabel: "New Draft",
          listRecent: async () => {
            const res = await sdk.http?.fetch("/entries").catch(() => null);
            if (!res?.ok) return [];
            const data = await res.json().catch(() => null);
            return (data?.entries ?? []).slice(0, 8).map((entry) => ({
              id: entry.id,
              title: entry.title || "Untitled",
              subtitle: `${countWords(entry.content)}w`,
              updatedAt: entry.updatedAt
            }));
          },
          openItem: (id) => {
            sdk.setWorkspaceMode("freewrite");
            void sdk.hostApp?.sendCommand?.("sandbox.freewrite", "openEntry", { id });
          },
          createItem: () => {
            sdk.setWorkspaceMode("freewrite");
            void sdk.hostApp?.sendCommand?.("sandbox.freewrite", "newEntry", {});
          },
          subscribe: (listener) => {
            window.addEventListener("sandbox:freewrite:entries-changed", listener);
            return () => window.removeEventListener("sandbox:freewrite:entries-changed", listener);
          }
        })
      );
    }
    if (sdk.http?.subscribeSse) {
      disposers.push(
        sdk.http.subscribeSse("/events", {}, (event, data) => {
          if (event !== "entries-changed" || !data || typeof data !== "object") return;
          window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
          const payload = data;
          if (payload.source !== "agent") return;
          if (!isFreewriteCanvasActive()) {
            sdk.notify?.({
              type: "info",
              title: "Freewrite updated \xB7 Open",
              description: payload.entry?.title ? `Agent updated "${payload.entry.title}".` : "Open Freewrite to view the latest edit."
            });
          }
        })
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
          }
        })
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
          }
        })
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
              collection: { type: "string" }
            },
            required: ["content"]
          },
          run: async (input) => {
            const payload = input ?? {};
            const content = String(payload.content ?? "");
            const now = (/* @__PURE__ */ new Date()).toISOString();
            const entry = {
              id: `fw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              title: deriveTitle(content, payload.title),
              content,
              collection: payload.collection?.trim() || "Journal",
              createdAt: now,
              updatedAt: now
            };
            emitAgentStatus("updating");
            try {
              const res = await sdk.http?.fetch("/entries", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ entry, source: "agent", kind: "create" })
              });
              window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
              return { ok: Boolean(res?.ok), entry };
            } finally {
              emitAgentStatus("idle");
            }
          }
        })
      );
      disposers.push(
        sdk.actions.register({
          id: "update-entry",
          title: "Update Freewrite Entry",
          description: "Replace the content (and optional title) of an existing Freewrite entry by id, or the latest entry if id is omitted.",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              content: { type: "string" }
            },
            required: ["content"]
          },
          run: async (input) => {
            const payload = input ?? {};
            emitAgentStatus("updating");
            try {
              const listRes = await sdk.http?.fetch("/entries");
              if (!listRes?.ok) return { ok: false, error: "Failed to load entries" };
              const data = await listRes.json();
              const entries = Array.isArray(data.entries) ? data.entries : [];
              const target = payload.id ? entries.find((e) => e.id === payload.id) : entries[0];
              if (!target) return { ok: false, error: "Entry not found" };
              const content = String(payload.content ?? "");
              const updated = {
                ...target,
                title: deriveTitle(content, payload.title ?? target.title),
                content,
                updatedAt: (/* @__PURE__ */ new Date()).toISOString()
              };
              const res = await sdk.http?.fetch("/entries", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ entry: updated, source: "agent", kind: "update" })
              });
              window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
              return { ok: Boolean(res?.ok), entry: updated };
            } finally {
              emitAgentStatus("idle");
            }
          }
        })
      );
      disposers.push(
        sdk.actions.register({
          id: "append-entry",
          title: "Append to Freewrite Entry",
          description: "Append text to an existing Freewrite entry by id, or the latest entry if id is omitted.",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" },
              text: { type: "string" },
              separator: { type: "string" }
            },
            required: ["text"]
          },
          run: async (input) => {
            const payload = input ?? {};
            emitAgentStatus("updating");
            try {
              const listRes = await sdk.http?.fetch("/entries");
              if (!listRes?.ok) return { ok: false, error: "Failed to load entries" };
              const data = await listRes.json();
              const entries = Array.isArray(data.entries) ? data.entries : [];
              const target = payload.id ? entries.find((e) => e.id === payload.id) : entries[0];
              if (!target) return { ok: false, error: "Entry not found" };
              const text = String(payload.text ?? "");
              const sep = payload.separator !== void 0 ? payload.separator : target.content.length === 0 || target.content.endsWith("\n") ? "" : "\n\n";
              const nextContent = `${target.content}${sep}${text}`;
              const updated = {
                ...target,
                title: target.title === "Untitled" ? deriveTitle(nextContent) : target.title,
                content: nextContent,
                updatedAt: (/* @__PURE__ */ new Date()).toISOString()
              };
              const res = await sdk.http?.fetch("/entries", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  entry: updated,
                  source: "agent",
                  kind: "append",
                  appendedText: text
                })
              });
              window.dispatchEvent(new CustomEvent("sandbox:freewrite:entries-changed"));
              return { ok: Boolean(res?.ok), entry: updated };
            } finally {
              emitAgentStatus("idle");
            }
          }
        })
      );
    }
    return () => {
      for (const dispose of disposers) dispose();
    };
  }
};
var ui_default = freewriteExtension;
export {
  ui_default as default
};
