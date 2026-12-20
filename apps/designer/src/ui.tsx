import "./ui.css";
import type { SandboxExtensionSdk } from "../../../apps/web/src/extensions/extensionRuntime";
import { DesignerWorkspace } from "./ui/DesignerWorkspace";
import { setDesignExtensionSdk } from "./ui/hostKit";

const designerExtension = {
  id: "sandbox.designer",
  activate(sdk: SandboxExtensionSdk) {
    setDesignExtensionSdk(sdk);
    const cleanups: Array<() => void> = [];

    cleanups.push(
      sdk.registerSlot({
        kind: "workspace-mode",
        id: "designer",
        label: "Designer",
        description: "Graphic & artboard designer for posters, layers, and PNG export.",
        order: 25,
        render: () => null,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "main-canvas",
        id: "designer",
        label: "Designer",
        order: 25,
        render: () => <DesignerWorkspace />,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "home-card",
        id: "designer-launcher",
        label: "Designer",
        description: "Create posters, graphics, and layered artboards with PNG export.",
        order: 25,
        render: () => null,
      }),
    );

    const actions = (sdk as { actions?: { register: (action: Record<string, unknown>) => () => void } }).actions;
    if (actions?.register) {
      cleanups.push(
        actions.register({
          id: "open",
          title: "Open Designer",
          description: "Switch Sandbox to the Designer graphic & artboard studio.",
          run: () => {
            sdk.setWorkspaceMode("designer");
            return { ok: true, mode: "designer" };
          },
        }),
      );
      cleanups.push(
        actions.register({
          id: "list-artboards",
          title: "List Designer Artboards",
          description: "Return all saved Designer artboards.",
          run: async () => {
            const res = await sdk.http.fetch("/artboards");
            if (!res.ok) return { ok: false, artboards: [] };
            return await res.json();
          },
        }),
      );
      cleanups.push(
        actions.register({
          id: "create-artboard",
          title: "Create Designer Artboard",
          description: "Create a new blank artboard with title, width, and height.",
          inputSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              width: { type: "number" },
              height: { type: "number" },
            },
          },
          run: async (input: unknown) => {
            const payload = (input ?? {}) as { title?: string; width?: number; height?: number };
            const res = await sdk.http.fetch("/artboards", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                title: payload.title?.trim() || "Untitled Artboard",
                width: typeof payload.width === "number" ? payload.width : 1080,
                height: typeof payload.height === "number" ? payload.height : 1080,
              }),
            });
            if (!res.ok) return { ok: false };
            return await res.json();
          },
        }),
      );
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
      setDesignExtensionSdk(null);
    };
  },
};

export default designerExtension;
