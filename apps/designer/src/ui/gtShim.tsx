import type { ReactNode } from "react";

export function T({ children }: { readonly children: ReactNode }) {
  return <>{children}</>;
}

export function Var({ children }: { readonly children: ReactNode }) {
  return <>{children}</>;
}

export function msg(text: string): string {
  return text;
}

export function m(text: string): string {
  return text;
}

export function useGT() {
  return (strings: TemplateStringsArray, ...values: ReadonlyArray<unknown>) =>
    strings.reduce(
      (acc, part, idx) => acc + part + (idx < values.length ? String(values[idx]) : ""),
      "",
    );
}

export function useMessages() {
  return (value: string) => value;
}
