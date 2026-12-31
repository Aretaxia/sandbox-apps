export interface FreewriteEntry {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly durationMinutes?: number;
  readonly collection?: string;
}

export type FreewriteFontKey = "sans" | "serif" | "mono";
export type FreewritePaperKey = "warm" | "light" | "dark";

export interface FreewriteSettings {
  readonly font: FreewriteFontKey;
  readonly fontSize: number;
  readonly paper: FreewritePaperKey;
  readonly defaultMinutes: number;
}
