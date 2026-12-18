import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import type { SandboxExtensionSdk } from "../../../../apps/web/src/extensions/extensionRuntime";

let activeSdk: SandboxExtensionSdk | null = null;

export function setDesignExtensionSdk(sdk: SandboxExtensionSdk | null): void {
  activeSdk = sdk;
}

export function getDesignExtensionSdk(): SandboxExtensionSdk {
  if (!activeSdk) {
    throw new Error("Design extension SDK is not initialized.");
  }
  return activeSdk;
}

export function cn(...inputs: ReadonlyArray<string | false | null | undefined>): string {
  if (activeSdk?.ui?.cn) {
    return activeSdk.ui.cn(...(inputs as Array<string>));
  }
  return inputs.filter(Boolean).join(" ");
}

export const isElectron =
  typeof navigator !== "undefined" && navigator.userAgent.toLowerCase().includes("electron");

export const COLLAPSED_SIDEBAR_TITLEBAR_INSET_CLASS = "pl-20";

export function Button({
  className,
  variant = "outline",
  size = "default",
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  readonly variant?: "default" | "outline" | "ghost" | "secondary" | "destructive" | "glass";
  readonly size?: "default" | "sm" | "xs" | "icon" | "icon-xs";
}) {
  const sizeClass =
    size === "xs"
      ? "h-6 px-2 text-xs"
      : size === "sm"
        ? "h-7 px-2.5 text-xs"
        : size === "icon"
          ? "size-8"
          : size === "icon-xs"
            ? "size-6"
            : "h-8 px-3 text-xs";
  const variantClass =
    variant === "default"
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : variant === "ghost"
        ? "hover:bg-accent hover:text-accent-foreground"
        : variant === "secondary"
          ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          : "border border-border bg-background text-foreground hover:bg-accent";
  return (
    <button
      type="button"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        sizeClass,
        variantClass,
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function InlineButton({
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SharedTooltipTrigger({
  render,
  label,
  children,
}: {
  readonly render: React.ReactElement<{ children?: ReactNode; title?: string }>;
  readonly label?: string;
  readonly side?: string;
  readonly children?: ReactNode;
}) {
  const existingProps = render.props ?? {};
  return {
    ...render,
    props: {
      ...existingProps,
      ...(label ? { title: label } : {}),
      children: children ?? existingProps.children,
    },
  };
}

const MenuOpenContext = createContext<{
  open: boolean;
  setOpen: (v: boolean) => void;
}>({ open: false, setOpen: () => {} });

export function Menu({ children }: { readonly children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <MenuOpenContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </MenuOpenContext.Provider>
  );
}

export function MenuTrigger({
  render,
  children,
}: {
  readonly render: React.ReactElement<{ onClick?: () => void; children?: ReactNode }>;
  readonly children?: ReactNode;
}) {
  const { open, setOpen } = useContext(MenuOpenContext);
  const existingProps = render.props ?? {};
  return {
    ...render,
    props: {
      ...existingProps,
      onClick: () => {
        existingProps.onClick?.();
        setOpen(!open);
      },
      children: children ?? existingProps.children,
    },
  };
}

export function MenuPopup({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly align?: string;
  readonly side?: string;
}) {
  const { open } = useContext(MenuOpenContext);
  if (!open) return null;
  return (
    <div
      className={cn(
        "absolute right-0 z-50 mt-1 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function MenuItem({
  children,
  onClick,
  className,
}: {
  readonly children: ReactNode;
  readonly onClick?: () => void;
  readonly className?: string;
}) {
  const { setOpen } = useContext(MenuOpenContext);
  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        setOpen(false);
      }}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function MenuItemLabel({ children }: { readonly children: ReactNode }) {
  return <span>{children}</span>;
}

export function SidebarContent({
  className,
  children,
}: {
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto", className)}>{children}</div>
  );
}

export function useSidebar() {
  return {
    state: "expanded" as const,
    open: true,
    setOpen: (_v: boolean) => {},
    isMobile: false,
    openMobile: false,
    setOpenMobile: (_v: boolean) => {},
    toggleSidebar: () => {},
  };
}

export function SidebarChromeHeader({
  title = "Design Mode",
  onBackToBuild,
}: {
  readonly isElectron?: boolean;
  readonly title?: string;
  readonly onBackToBuild?: () => void;
}) {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3">
      <span className="text-xs font-semibold text-foreground">{title}</span>
      <button
        type="button"
        onClick={() => {
          if (onBackToBuild) onBackToBuild();
          else activeSdk?.setWorkspaceMode("code");
        }}
        className="cursor-pointer rounded-md border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        Build
      </button>
    </div>
  );
}

export function SidebarChromeFooter() {
  return null;
}

export function useActiveExtensionScope() {
  return useSyncExternalStore(
    (listener) => activeSdk?.workspace.subscribeScope(listener) ?? (() => {}),
    () =>
      activeSdk?.workspace.getActiveScope() ?? {
        environmentId: null,
        projectId: null,
        threadId: null,
        workspaceRoot: null,
      },
    () => ({
      environmentId: null,
      projectId: null,
      threadId: null,
      workspaceRoot: null,
    }),
  );
}

export async function extensionServerFetch(subPath: string, init?: RequestInit): Promise<Response> {
  if (!activeSdk) {
    throw new Error("Design extension SDK is not initialized.");
  }
  return await activeSdk.http.fetch(subPath, init);
}
