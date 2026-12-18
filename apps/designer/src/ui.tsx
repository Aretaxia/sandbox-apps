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

    return () => {
      for (const cleanup of cleanups) cleanup();
      setDesignExtensionSdk(null);
    };
  },
};

export default designerExtension;
