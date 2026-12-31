import { useEffect, useState } from "react";

type BeatStatus = "idea" | "draft" | "done";

interface StoryBeat {
  readonly id: string;
  readonly title: string;
  readonly note: string;
  readonly status: BeatStatus;
}

const DEFAULT_BEATS: ReadonlyArray<StoryBeat> = [
  {
    id: "beat_open",
    title: "Opening Hook",
    note: "Start with the tension or image that pulls the reader in.",
    status: "draft",
  },
  {
    id: "beat_turn",
    title: "The Turn",
    note: "Introduce the unexpected shift or central question.",
    status: "idea",
  },
  {
    id: "beat_close",
    title: "Closing Resonance",
    note: "Land on one quiet, memorable line that echoes the opening.",
    status: "idea",
  },
];

const STATUS_CYCLE: ReadonlyArray<BeatStatus> = ["idea", "draft", "done"];

function StoryboardToolbarButton() {
  return <span>Storyboard</span>;
}

function StoryboardPanel(props: {
  readonly sdk: any;
  readonly baseAppId: string | null;
  readonly onClose?: () => void;
}) {
  const [docKey, setDocKey] = useState<string>("default");
  const [docTitle, setDocTitle] = useState<string>("Active draft");
  const [wordCount, setWordCount] = useState<number>(0);
  const [beatsByDoc, setBeatsByDoc] = useState<Record<string, ReadonlyArray<StoryBeat>>>({});
  const [newTitle, setNewTitle] = useState("");
  const [newNote, setNewNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    void props.sdk.storage
      ?.get?.("beatsByDoc")
      .then((stored: unknown) => {
        if (!cancelled && stored && typeof stored === "object") {
          setBeatsByDoc(stored as Record<string, ReadonlyArray<StoryBeat>>);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [props.sdk]);

  useEffect(() => {
    if (!props.baseAppId || !props.sdk.hostApp) return;
    const applySnapshot = (
      snap:
        | {
            readonly activeItemId?: string | null;
            readonly activeTitle?: string;
            readonly wordCount?: number;
          }
        | undefined,
    ) => {
      if (!snap) return;
      if (snap.activeItemId) setDocKey(snap.activeItemId);
      setDocTitle(snap.activeTitle || "Untitled");
      setWordCount(typeof snap.wordCount === "number" ? snap.wordCount : 0);
    };
    applySnapshot(props.sdk.hostApp.getState(props.baseAppId));
    return props.sdk.hostApp.subscribeState(props.baseAppId, applySnapshot);
  }, [props.baseAppId, props.sdk]);

  const beats = beatsByDoc[docKey] ?? DEFAULT_BEATS;

  const saveBeats = (nextBeats: ReadonlyArray<StoryBeat>) => {
    const nextMap = { ...beatsByDoc, [docKey]: nextBeats };
    setBeatsByDoc(nextMap);
    void props.sdk.storage?.set?.("beatsByDoc", nextMap).catch(() => undefined);
  };

  const handleAddBeat = () => {
    const title = newTitle.trim();
    if (!title) return;
    const beat: StoryBeat = {
      id: `beat_${Date.now()}`,
      title,
      note: newNote.trim(),
      status: "idea",
    };
    saveBeats([...beats, beat]);
    setNewTitle("");
    setNewNote("");
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= beats.length) return;
    const next = [...beats];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    saveBeats(next);
  };

  const handleCycleStatus = (id: string) => {
    saveBeats(
      beats.map((beat) => {
        if (beat.id !== id) return beat;
        const idx = STATUS_CYCLE.indexOf(beat.status);
        return { ...beat, status: STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]! };
      }),
    );
  };

  const handleInsertIntoDraft = (beat: StoryBeat) => {
    if (!props.baseAppId) return;
    const text = beat.note ? `## ${beat.title}\n${beat.note}` : `## ${beat.title}`;
    void props.sdk.hostApp?.sendCommand?.(props.baseAppId, "insertText", { text });
  };

  const handleSendToAi = () => {
    const outline = beats
      .map(
        (beat, idx) =>
          `${idx + 1}. [${beat.status}] ${beat.title}${beat.note ? ` — ${beat.note}` : ""}`,
      )
      .join("\n");
    void props.sdk.agent?.openWithContext?.({
      prompt: `Here is the storyboard outline for "${docTitle}" (${wordCount} words):\n\n${outline}\n\nSuggest tighter pacing and a stronger transition into the next beat.`,
      context: { docKey, docTitle, beatCount: beats.length },
    });
  };

  return (
    <div className="sb-panel">
      <div className="sb-header">
        <div className="sb-header-meta">
          <div className="sb-title">Storyboard</div>
          <div className="sb-subtitle">
            {docTitle} · {wordCount}w
          </div>
        </div>
        <div className="sb-header-actions">
          <button type="button" className="sb-btn sb-btn-primary" onClick={handleSendToAi}>
            Ask AI
          </button>
          {props.onClose ? (
            <button type="button" className="sb-btn sb-btn-ghost" onClick={props.onClose}>
              Close
            </button>
          ) : null}
        </div>
      </div>

      <div className="sb-body">
        {beats.map((beat, index) => (
          <div key={beat.id} className="sb-card">
            <div className="sb-card-head">
              <span className="sb-card-title">
                {index + 1}. {beat.title}
              </span>
              <button
                type="button"
                className="sb-btn sb-btn-ghost"
                onClick={() => handleCycleStatus(beat.id)}
              >
                {beat.status}
              </button>
            </div>
            {beat.note ? <div className="sb-card-note">{beat.note}</div> : null}
            <div className="sb-card-actions">
              <button
                type="button"
                className="sb-btn sb-btn-primary"
                onClick={() => handleInsertIntoDraft(beat)}
              >
                Insert
              </button>
              <button
                type="button"
                className="sb-btn sb-btn-ghost"
                onClick={() => handleMove(index, -1)}
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                className="sb-btn sb-btn-ghost"
                onClick={() => handleMove(index, 1)}
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className="sb-btn sb-btn-ghost"
                style={{ marginLeft: "auto" }}
                onClick={() => saveBeats(beats.filter((item) => item.id !== beat.id))}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="sb-footer">
        <input
          className="sb-input"
          placeholder="New beat title..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddBeat();
          }}
        />
        <input
          className="sb-input"
          placeholder="Short note (optional)"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddBeat();
          }}
        />
        <button type="button" className="sb-btn sb-btn-primary" onClick={handleAddBeat}>
          + Add Beat
        </button>
      </div>
    </div>
  );
}

const storyboardAddon = {
  id: "sandbox.writing.storyboard",
  activate(sdk: any) {
    const disposers: Array<() => void> = [];

    disposers.push(
      sdk.registerSlot({
        kind: "app-toolbar",
        id: "storyboard-btn",
        label: "Storyboard",
        order: 10,
        render: () => <StoryboardToolbarButton />,
      }),
    );

    disposers.push(
      sdk.registerSlot({
        kind: "right-panel",
        id: "storyboard",
        label: "Storyboard",
        order: 10,
        render: (slotProps: Record<string, unknown>) => (
          <StoryboardPanel
            sdk={sdk}
            baseAppId={typeof slotProps.baseAppId === "string" ? slotProps.baseAppId : null}
            onClose={
              typeof slotProps.onClose === "function"
                ? (slotProps.onClose as () => void)
                : undefined
            }
          />
        ),
      }),
    );

    return () => {
      for (const dispose of disposers) dispose();
    };
  },
};

export default storyboardAddon;
