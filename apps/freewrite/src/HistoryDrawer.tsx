import type { FreewriteEntry } from "./types";

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function HistoryDrawer(props: {
  readonly open: boolean;
  readonly entries: ReadonlyArray<FreewriteEntry>;
  readonly activeId: string;
  readonly bgColor: string;
  readonly surfaceColor: string;
  readonly borderColor: string;
  readonly textColor: string;
  readonly mutedColor: string;
  readonly onClose: () => void;
  readonly onNew: () => void;
  readonly onSelect: (entry: FreewriteEntry) => void;
  readonly onDelete: (id: string) => void;
  readonly onExportMarkdown: (entry: FreewriteEntry) => void;
}) {
  if (!props.open) return null;

  return (
    <aside
      className="fw-drawer"
      style={{
        backgroundColor: props.bgColor,
        borderLeft: `1px solid ${props.borderColor}`,
        color: props.textColor,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "56px 16px 14px",
          borderBottom: `1px solid ${props.borderColor}`,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600 }}>Writing History ({props.entries.length})</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            type="button"
            className="fw-btn"
            style={{
              color: props.textColor,
              borderColor: props.borderColor,
              backgroundColor: props.surfaceColor,
              fontWeight: 500,
            }}
            onClick={props.onNew}
          >
            + New
          </button>
          <button
            type="button"
            className="fw-btn"
            style={{ color: props.mutedColor }}
            onClick={props.onClose}
          >
            Close
          </button>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
        {props.entries.length === 0 ? (
          <p style={{ fontSize: 12, color: props.mutedColor, padding: 8 }}>
            No saved entries yet. Start typing — your session saves automatically.
          </p>
        ) : (
          props.entries.map((entry) => {
            const active = entry.id === props.activeId;
            const preview = entry.content.trim().slice(0, 90) || "Empty page";
            return (
              <div
                key={entry.id}
                style={{
                  borderRadius: 8,
                  padding: "10px 12px",
                  border: `1px solid ${props.borderColor}`,
                  backgroundColor: active ? props.surfaceColor : "transparent",
                }}
              >
                <button
                  type="button"
                  onClick={() => props.onSelect(entry)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    color: props.textColor,
                  }}
                >
                  <div style={{ fontSize: 11, color: props.mutedColor, marginBottom: 4 }}>
                    {formatShortDate(entry.updatedAt)}
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      lineHeight: 1.4,
                      overflow: "hidden",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                    }}
                  >
                    {preview}
                  </div>
                </button>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button
                    type="button"
                    className="fw-btn"
                    style={{ padding: "2px 6px", fontSize: 11, color: props.mutedColor }}
                    onClick={() => props.onExportMarkdown(entry)}
                  >
                    Export .md
                  </button>
                  <button
                    type="button"
                    className="fw-btn"
                    style={{ padding: "2px 6px", fontSize: 11, color: "#dc2626" }}
                    onClick={() => props.onDelete(entry.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
