import { useSyncExternalStore } from "react";
import type { ServerBrowserOverlayContext } from "../../../../apps/web/src/browser/ServerBrowserSurface";
import { extensionServerFetch, useActiveExtensionScope } from "./hostKit";

interface OverlayBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly label?: string | null;
}

interface OverlayState {
  hoverBox: OverlayBox | null;
  selectedBox: OverlayBox | null;
  selectedElement: Record<string, unknown> | null;
  tabId: string | null;
}

let overlayState: OverlayState = {
  hoverBox: null,
  selectedBox: null,
  selectedElement: null,
  tabId: null,
};

const overlayListeners = new Set<() => void>();

export function setDesignOverlayTabId(tabId: string | null): void {
  if (overlayState.tabId === tabId) return;
  overlayState = { ...overlayState, tabId };
  for (const listener of overlayListeners) listener();
}

export function clearDesignOverlaySelection(): void {
  overlayState = { ...overlayState, hoverBox: null, selectedBox: null, selectedElement: null };
  for (const listener of overlayListeners) listener();
}

export function useDesignOverlayState(): OverlayState {
  return useSyncExternalStore(
    (listener) => {
      overlayListeners.add(listener);
      return () => overlayListeners.delete(listener);
    },
    () => overlayState,
    () => overlayState,
  );
}

export function DesignSurfaceOverlay({
  clientToPage,
  pageToDisplay,
  sendWheel,
}: ServerBrowserOverlayContext) {
  const scope = useActiveExtensionScope();
  const state = useDesignOverlayState();

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const pt = clientToPage(event.clientX, event.clientY);
    if (!pt || !scope.threadId || !state.tabId) return;
    void extensionServerFetch("/pick", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        threadId: scope.threadId,
        tabId: state.tabId,
        x: pt.x,
        y: pt.y,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { element?: { rect?: OverlayBox; tagName?: string } | null } | null) => {
        if (!data?.element?.rect) return;
        overlayState = {
          ...overlayState,
          selectedBox: { ...data.element.rect, label: data.element.tagName ?? null },
          selectedElement: data.element as Record<string, unknown>,
        };
        for (const listener of overlayListeners) listener();
      })
      .catch(() => undefined);
  };

  const selectedDisplay = state.selectedBox ? pageToDisplay(state.selectedBox) : null;
  const hoverDisplay = state.hoverBox ? pageToDisplay(state.hoverBox) : null;

  return (
    <div
      onClick={handleClick}
      onWheel={(event) => {
        const pt = clientToPage(event.clientX, event.clientY);
        if (pt) sendWheel(event.deltaX, event.deltaY, pt.x, pt.y);
      }}
      className="absolute inset-0 cursor-crosshair"
    >
      {hoverDisplay ? (
        <div
          className="pointer-events-none absolute border border-primary/60 bg-primary/5"
          style={{
            left: hoverDisplay.left,
            top: hoverDisplay.top,
            width: hoverDisplay.width,
            height: hoverDisplay.height,
          }}
        />
      ) : null}
      {selectedDisplay ? (
        <div
          className="pointer-events-none absolute border-2 border-primary bg-primary/10"
          style={{
            left: selectedDisplay.left,
            top: selectedDisplay.top,
            width: selectedDisplay.width,
            height: selectedDisplay.height,
          }}
        >
          {state.selectedBox?.label ? (
            <span className="absolute -top-5 left-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
              {state.selectedBox.label}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
