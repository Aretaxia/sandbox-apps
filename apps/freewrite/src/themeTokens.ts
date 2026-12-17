import type { FreewriteFontKey, FreewritePaperKey, FreewriteSettings } from "./types";

export const FREEWRITE_FONTS: Record<
  FreewriteFontKey,
  { readonly label: string; readonly family: string }
> = {
  sans: {
    label: "Lato / Sans",
    family: '"Lato", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  serif: {
    label: "Serif",
    family: 'Georgia, Cambria, "Times New Roman", Times, serif',
  },
  mono: {
    label: "Mono",
    family: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
};

export const FREEWRITE_PAPERS: Record<
  FreewritePaperKey,
  {
    readonly label: string;
    readonly bg: string;
    readonly text: string;
    readonly muted: string;
    readonly border: string;
    readonly surface: string;
  }
> = {
  warm: {
    label: "Warm Paper",
    bg: "#FAF8F5",
    text: "#1C1917",
    muted: "#78716C",
    border: "rgba(28, 25, 23, 0.1)",
    surface: "#F3EFE8",
  },
  light: {
    label: "Clean White",
    bg: "#FFFFFF",
    text: "#111827",
    muted: "#6B7280",
    border: "rgba(17, 24, 39, 0.1)",
    surface: "#F3F4F6",
  },
  dark: {
    label: "Night Ink",
    bg: "#121212",
    text: "#E7E5E4",
    muted: "#A8A29E",
    border: "rgba(231, 229, 228, 0.12)",
    surface: "#1C1917",
  },
};

export const FREEWRITE_SIZES = [16, 18, 21, 24] as const;

export const DEFAULT_FREEWRITE_SETTINGS: FreewriteSettings = {
  font: "sans",
  fontSize: 18,
  paper: "warm",
  defaultMinutes: 15,
};
