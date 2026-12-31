// sandbox-host-external:react
var R = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
var react_default = R();
var Component = R().Component;
var Fragment = R().Fragment;
var Suspense = R().Suspense;
var useEffect = (...args) => R().useEffect(...args);
var useState = (...args) => R().useState(...args);

// sandbox-host-external:react/jsx-runtime
var rt = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime;
var Fragment2 = rt().Fragment;
var jsx = (...args) => rt().jsx(...args);
var jsxs = (...args) => rt().jsxs(...args);

// src/ui.tsx
var DEFAULT_BEATS = [
  {
    id: "beat_open",
    title: "Opening Hook",
    note: "Start with the tension or image that pulls the reader in.",
    status: "draft"
  },
  {
    id: "beat_turn",
    title: "The Turn",
    note: "Introduce the unexpected shift or central question.",
    status: "idea"
  },
  {
    id: "beat_close",
    title: "Closing Resonance",
    note: "Land on one quiet, memorable line that echoes the opening.",
    status: "idea"
  }
];
var STATUS_CYCLE = ["idea", "draft", "done"];
function StoryboardToolbarButton() {
  return /* @__PURE__ */ jsx("span", { children: "Storyboard" });
}
function StoryboardPanel(props) {
  const [docKey, setDocKey] = useState("default");
  const [docTitle, setDocTitle] = useState("Active draft");
  const [wordCount, setWordCount] = useState(0);
  const [beatsByDoc, setBeatsByDoc] = useState({});
  const [newTitle, setNewTitle] = useState("");
  const [newNote, setNewNote] = useState("");
  useEffect(() => {
    let cancelled = false;
    void props.sdk.storage?.get?.("beatsByDoc").then((stored) => {
      if (!cancelled && stored && typeof stored === "object") {
        setBeatsByDoc(stored);
      }
    }).catch(() => void 0);
    return () => {
      cancelled = true;
    };
  }, [props.sdk]);
  useEffect(() => {
    if (!props.baseAppId || !props.sdk.hostApp) return;
    const applySnapshot = (snap) => {
      if (!snap) return;
      if (snap.activeItemId) setDocKey(snap.activeItemId);
      setDocTitle(snap.activeTitle || "Untitled");
      setWordCount(typeof snap.wordCount === "number" ? snap.wordCount : 0);
    };
    applySnapshot(props.sdk.hostApp.getState(props.baseAppId));
    return props.sdk.hostApp.subscribeState(props.baseAppId, applySnapshot);
  }, [props.baseAppId, props.sdk]);
  const beats = beatsByDoc[docKey] ?? DEFAULT_BEATS;
  const saveBeats = (nextBeats) => {
    const nextMap = { ...beatsByDoc, [docKey]: nextBeats };
    setBeatsByDoc(nextMap);
    void props.sdk.storage?.set?.("beatsByDoc", nextMap).catch(() => void 0);
  };
  const handleAddBeat = () => {
    const title = newTitle.trim();
    if (!title) return;
    const beat = {
      id: `beat_${Date.now()}`,
      title,
      note: newNote.trim(),
      status: "idea"
    };
    saveBeats([...beats, beat]);
    setNewTitle("");
    setNewNote("");
  };
  const handleMove = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= beats.length) return;
    const next = [...beats];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    saveBeats(next);
  };
  const handleCycleStatus = (id) => {
    saveBeats(
      beats.map((beat) => {
        if (beat.id !== id) return beat;
        const idx = STATUS_CYCLE.indexOf(beat.status);
        return { ...beat, status: STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length] };
      })
    );
  };
  const handleInsertIntoDraft = (beat) => {
    if (!props.baseAppId) return;
    const text = beat.note ? `## ${beat.title}
${beat.note}` : `## ${beat.title}`;
    void props.sdk.hostApp?.sendCommand?.(props.baseAppId, "insertText", { text });
  };
  const handleSendToAi = () => {
    const outline = beats.map(
      (beat, idx) => `${idx + 1}. [${beat.status}] ${beat.title}${beat.note ? ` \u2014 ${beat.note}` : ""}`
    ).join("\n");
    void props.sdk.agent?.openWithContext?.({
      prompt: `Here is the storyboard outline for "${docTitle}" (${wordCount} words):

${outline}

Suggest tighter pacing and a stronger transition into the next beat.`,
      context: { docKey, docTitle, beatCount: beats.length }
    });
  };
  return /* @__PURE__ */ jsxs("div", { className: "sb-panel", children: [
    /* @__PURE__ */ jsxs("div", { className: "sb-header", children: [
      /* @__PURE__ */ jsxs("div", { className: "sb-header-meta", children: [
        /* @__PURE__ */ jsx("div", { className: "sb-title", children: "Storyboard" }),
        /* @__PURE__ */ jsxs("div", { className: "sb-subtitle", children: [
          docTitle,
          " \xB7 ",
          wordCount,
          "w"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "sb-header-actions", children: [
        /* @__PURE__ */ jsx("button", { type: "button", className: "sb-btn sb-btn-primary", onClick: handleSendToAi, children: "Ask AI" }),
        props.onClose ? /* @__PURE__ */ jsx("button", { type: "button", className: "sb-btn sb-btn-ghost", onClick: props.onClose, children: "Close" }) : null
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "sb-body", children: beats.map((beat, index) => /* @__PURE__ */ jsxs("div", { className: "sb-card", children: [
      /* @__PURE__ */ jsxs("div", { className: "sb-card-head", children: [
        /* @__PURE__ */ jsxs("span", { className: "sb-card-title", children: [
          index + 1,
          ". ",
          beat.title
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "sb-btn sb-btn-ghost",
            onClick: () => handleCycleStatus(beat.id),
            children: beat.status
          }
        )
      ] }),
      beat.note ? /* @__PURE__ */ jsx("div", { className: "sb-card-note", children: beat.note }) : null,
      /* @__PURE__ */ jsxs("div", { className: "sb-card-actions", children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "sb-btn sb-btn-primary",
            onClick: () => handleInsertIntoDraft(beat),
            children: "Insert"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "sb-btn sb-btn-ghost",
            onClick: () => handleMove(index, -1),
            "aria-label": "Move up",
            children: "\u2191"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "sb-btn sb-btn-ghost",
            onClick: () => handleMove(index, 1),
            "aria-label": "Move down",
            children: "\u2193"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "sb-btn sb-btn-ghost",
            style: { marginLeft: "auto" },
            onClick: () => saveBeats(beats.filter((item) => item.id !== beat.id)),
            children: "Remove"
          }
        )
      ] })
    ] }, beat.id)) }),
    /* @__PURE__ */ jsxs("div", { className: "sb-footer", children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          className: "sb-input",
          placeholder: "New beat title...",
          value: newTitle,
          onChange: (e) => setNewTitle(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") handleAddBeat();
          }
        }
      ),
      /* @__PURE__ */ jsx(
        "input",
        {
          className: "sb-input",
          placeholder: "Short note (optional)",
          value: newNote,
          onChange: (e) => setNewNote(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") handleAddBeat();
          }
        }
      ),
      /* @__PURE__ */ jsx("button", { type: "button", className: "sb-btn sb-btn-primary", onClick: handleAddBeat, children: "+ Add Beat" })
    ] })
  ] });
}
var storyboardAddon = {
  id: "sandbox.writing.storyboard",
  activate(sdk) {
    const disposers = [];
    disposers.push(
      sdk.registerSlot({
        kind: "app-toolbar",
        id: "storyboard-btn",
        label: "Storyboard",
        order: 10,
        render: () => /* @__PURE__ */ jsx(StoryboardToolbarButton, {})
      })
    );
    disposers.push(
      sdk.registerSlot({
        kind: "right-panel",
        id: "storyboard",
        label: "Storyboard",
        order: 10,
        render: (slotProps) => /* @__PURE__ */ jsx(
          StoryboardPanel,
          {
            sdk,
            baseAppId: typeof slotProps.baseAppId === "string" ? slotProps.baseAppId : null,
            onClose: typeof slotProps.onClose === "function" ? slotProps.onClose : void 0
          }
        )
      })
    );
    return () => {
      for (const dispose of disposers) dispose();
    };
  }
};
var ui_default = storyboardAddon;
export {
  ui_default as default
};
