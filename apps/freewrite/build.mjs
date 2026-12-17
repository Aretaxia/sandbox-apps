import * as fs from "node:fs";
import * as path from "node:path";
import * as esbuild from "esbuild";

const HOST_EXTERNAL_TARGETS = new Set([
  "react",
  "react-dom",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
]);

function hostExternalShimSource(specifier) {
  if (specifier === "react/jsx-runtime" || specifier === "react/jsx-dev-runtime") {
    return [
      "const rt = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime;",
      "export const Fragment = rt().Fragment;",
      "export const jsx = (...args) => rt().jsx(...args);",
      "export const jsxs = (...args) => rt().jsxs(...args);",
      "export const jsxDEV = (...args) => (rt().jsxDEV ?? rt().jsx)(...args);",
    ].join("\n");
  }
  if (specifier === "react-dom") {
    return [
      "const rd = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.ReactDOM;",
      "export default rd();",
      "export const createPortal = (...args) => rd().createPortal(...args);",
      "export const flushSync = (...args) => rd().flushSync(...args);",
    ].join("\n");
  }
  return [
    "const R = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;",
    "export default R();",
    "export const Component = R().Component;",
    "export const Fragment = R().Fragment;",
    "export const Suspense = R().Suspense;",
    "export const createElement = (...args) => R().createElement(...args);",
    "export const lazy = (...args) => R().lazy(...args);",
    "export const useCallback = (...args) => R().useCallback(...args);",
    "export const useEffect = (...args) => R().useEffect(...args);",
    "export const useMemo = (...args) => R().useMemo(...args);",
    "export const useRef = (...args) => R().useRef(...args);",
    "export const useState = (...args) => R().useState(...args);",
    "export const useSyncExternalStore = (...args) => R().useSyncExternalStore(...args);",
  ].join("\n");
}

const sandboxExternalsPlugin = {
  name: "sandbox-extension-host-externals",
  setup(build) {
    build.onResolve({ filter: /^react(-dom)?(\/jsx(-dev)?-runtime)?$/ }, (args) => {
      if (!HOST_EXTERNAL_TARGETS.has(args.path)) return null;
      return { path: args.path, namespace: "sandbox-host-external" };
    });
    build.onLoad({ filter: /.*/, namespace: "sandbox-host-external" }, (args) => ({
      contents: hostExternalShimSource(args.path),
      loader: "js",
    }));
  },
};

fs.mkdirSync("dist", { recursive: true });
fs.copyFileSync(path.join("src", "ui.css"), path.join("dist", "ui.css"));

await esbuild.build({
  entryPoints: ["src/ui.tsx"],
  outfile: "dist/ui.mjs",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2022"],
  jsx: "automatic",
  plugins: [sandboxExternalsPlugin],
  logLevel: "info",
});

await esbuild.build({
  entryPoints: ["src/server/index.ts"],
  outfile: "dist/server.mjs",
  bundle: true,
  format: "esm",
  platform: "node",
  target: ["node22"],
  external: ["node:*"],
  logLevel: "info",
});
