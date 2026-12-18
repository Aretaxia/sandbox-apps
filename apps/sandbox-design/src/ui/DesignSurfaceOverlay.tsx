import { useRef, useSyncExternalStore } from "react";
import type { ServerBrowserOverlayContext } from "../../../../apps/web/src/browser/ServerBrowserSurface";
import type { DesignElementComputedStyles } from "../core/react/designWorkspaceStore";
import type { SourceLocation } from "../core/source-map/readSourceAttr";
import { extensionServerFetch, useActiveExtensionScope } from "./hostKit";

export interface OverlayBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly label?: string | null;
}

export interface PickedOverlayElement {
  readonly selector: string | null;
  readonly tagName: string | null;
  readonly label: string | null;
  readonly componentName?: string | null;
  readonly source: SourceLocation | null;
  readonly className?: string | null;
  readonly textContent?: string | null;
  readonly computedStyles?: DesignElementComputedStyles | null;
  readonly rect?: OverlayBox | null;
}

interface OverlayState {
  hoverBox: OverlayBox | null;
  selectedBox: OverlayBox | null;
  tabId: string | null;
}

let overlayState: OverlayState = {
  hoverBox: null,
  selectedBox: null,
  tabId: null,
};

let selectHandler: ((element: PickedOverlayElement) => void) | null = null;
const overlayListeners = new Set<() => void>();

function emitOverlay() {
  for (const listener of overlayListeners) listener();
}

export function registerOverlaySelectHandler(
  handler: ((element: PickedOverlayElement) => void) | null,
): void {
  selectHandler = handler;
}

export function setDesignOverlayTabId(tabId: string | null): void {
  if (overlayState.tabId === tabId) return;
  overlayState = { ...overlayState, tabId };
  emitOverlay();
}

export function setDesignOverlaySelectedBox(selectedBox: OverlayBox | null): void {
  overlayState = { ...overlayState, selectedBox };
  emitOverlay();
}

export function clearDesignOverlaySelection(): void {
  overlayState = { ...overlayState, hoverBox: null, selectedBox: null };
  emitOverlay();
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
  const hoverBusyRef = useRef(false);
  const lastHoverAtRef = useRef(0);

  const threadId = scope.threadId ?? "liveui-default";

  const pickAt = async (x: number, y: number): Promise<PickedOverlayElement | null> => {
    if (!state.tabId) return null;
    const res = await extensionServerFetch("/pick", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        threadId,
        tabId: state.tabId,
        x,
        y,
      }),
    }).catch(() => null);
    if (!res?.ok) return null;
    const data = (await res.json().catch(() => null)) as {
      element?: PickedOverlayElement | null;
    } | null;
    return data?.element ?? null;
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const pt = clientToPage(event.clientX, event.clientY);
    if (!pt || !state.tabId) return;
    void pickAt(pt.x, pt.y).then((element) => {
      if (!element) return;
      if (element.rect) {
        overlayState = {
          ...overlayState,
          selectedBox: {
            ...element.rect,
            label: element.label ?? element.tagName ?? null,
          },
        };
        emitOverlay();
      }
      selectHandler?.(element);
    });
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const now = performance.now();
    if (hoverBusyRef.current || now - lastHoverAtRef.current < 120) return;
    const pt = clientToPage(event.clientX, event.clientY);
    if (!pt || !state.tabId) return;
    hoverBusyRef.current = true;
    lastHoverAtRef.current = now;
    void pickAt(pt.x, pt.y)
      .then((element) => {
        overlayState = {
          ...overlayState,
          hoverBox: element?.rect
            ? { ...element.rect, label: element.label ?? element.tagName ?? null }
            : null,
        };
        emitOverlay();
      })
      .finally(() => {
        hoverBusyRef.current = false;
      });
  };

  const handleMouseLeave = () => {
    if (!overlayState.hoverBox) return;
    overlayState = { ...overlayState, hoverBox: null };
    emitOverlay();
  };

  const selectedDisplay = state.selectedBox ? pageToDisplay(state.selectedBox) : null;
  const hoverDisplay = state.hoverBox ? pageToDisplay(state.hoverBox) : null;

  return (
    <div
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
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
            <span className="absolute -top-5 left-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground shadow-sm">
              {state.selectedBox.label}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
