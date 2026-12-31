export interface SandboxDesignerSdk {
  readonly extensionId: string;
  readonly http?: {
    readonly fetch: (path: string, init?: RequestInit) => Promise<Response>;
  };
  readonly storage?: {
    readonly get: () => Promise<{ readonly data: Record<string, unknown> }>;
    readonly set: (key: string, value: unknown) => Promise<{ readonly data: Record<string, unknown> }>;
  };
  readonly setWorkspaceMode: (modeId: string) => void;
  readonly registerSlot: (entry: Record<string, unknown>) => () => void;
  readonly registerSidebarProvider?: (provider: {
    readonly workspaceModeId?: string;
    readonly listRecent: () => Promise<
      ReadonlyArray<{
        readonly id: string;
        readonly title: string;
        readonly subtitle?: string;
        readonly updatedAt?: string;
      }>
    >;
    readonly openItem: (itemId: string) => void | Promise<void>;
    readonly subscribe?: (listener: () => void) => () => void;
  }) => () => void;
  readonly registerArtifactAction?: (action: {
    readonly id: string;
    readonly label: string;
    readonly targets: ReadonlyArray<"image" | "html">;
    readonly run: (input: {
      readonly target: "image" | "html";
      readonly title: string;
      readonly readDataUrl: () => Promise<string>;
    }) => Promise<void>;
  }) => () => void;
  readonly actions?: {
    readonly register: (action: {
      readonly id: string;
      readonly title: string;
      readonly description: string;
      readonly readOnly?: boolean;
      readonly confirm?: boolean;
      readonly inputSchema?: Record<string, unknown>;
      readonly run: (input: unknown) => unknown | Promise<unknown>;
    }) => () => void;
  };
}

let currentSdk: SandboxDesignerSdk | null = null;
let pendingOpenProjectId: string | null = null;
let pendingImportPayload: { readonly title: string; readonly dataUrl: string } | null = null;

const projectSelectListeners = new Set<(projectId: string) => void>();
const projectsChangeListeners = new Set<() => void>();
const importListeners = new Set<(payload: { readonly title: string; readonly dataUrl: string }) => void>();
const liveActionHandlers = new Map<string, (input: unknown) => Promise<unknown>>();

export function setDesignerSdk(sdk: SandboxDesignerSdk | null): void {
  currentSdk = sdk;
}

export function getDesignerSdk(): SandboxDesignerSdk | null {
  return currentSdk;
}

export function requestOpenProject(projectId: string): void {
  pendingOpenProjectId = projectId;
  for (const listener of projectSelectListeners) {
    listener(projectId);
  }
}

export function consumePendingOpenProject(): string | null {
  const id = pendingOpenProjectId;
  pendingOpenProjectId = null;
  return id;
}

export function subscribeProjectSelect(listener: (projectId: string) => void): () => void {
  projectSelectListeners.add(listener);
  return () => projectSelectListeners.delete(listener);
}

export function notifyProjectsChanged(): void {
  for (const listener of projectsChangeListeners) {
    listener();
  }
}

export function subscribeProjectsChanged(listener: () => void): () => void {
  projectsChangeListeners.add(listener);
  return () => projectsChangeListeners.delete(listener);
}

export function requestImportImage(payload: { readonly title: string; readonly dataUrl: string }): void {
  pendingImportPayload = payload;
  for (const listener of importListeners) {
    listener(payload);
  }
}

export function consumePendingImportImage(): { readonly title: string; readonly dataUrl: string } | null {
  const p = pendingImportPayload;
  pendingImportPayload = null;
  return p;
}

export function subscribeImportImage(
  listener: (payload: { readonly title: string; readonly dataUrl: string }) => void,
): () => void {
  importListeners.add(listener);
  return () => importListeners.delete(listener);
}

export function registerLiveCanvasAction(
  name: string,
  handler: (input: unknown) => Promise<unknown>,
): () => void {
  liveActionHandlers.set(name, handler);
  return () => {
    if (liveActionHandlers.get(name) === handler) {
      liveActionHandlers.delete(name);
    }
  };
}

export async function invokeLiveCanvasAction(name: string, input: unknown): Promise<unknown> {
  const handler = liveActionHandlers.get(name);
  if (!handler) {
    return { ok: false, error: `Designer canvas is not mounted (action "${name}").` };
  }
  return await handler(input);
}
