import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite-plus";

function sandboxExtensionHostExternals(): Plugin {
  const virtualPrefix = "\0sandbox-host-external:";
  const targets = new Set(["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"]);

  return {
    name: "sandbox-extension-host-externals",
    resolveId(id) {
      if (targets.has(id)) {
        return `${virtualPrefix}${id}`;
      }
      return null;
    },
    load(id) {
      if (!id.startsWith(virtualPrefix)) return null;
      const spec = id.slice(virtualPrefix.length);
      if (spec === "react/jsx-runtime" || spec === "react/jsx-dev-runtime") {
        return [
          "const rt = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime;",
          "export const Fragment = rt().Fragment;",
          "export const jsx = (...args) => rt().jsx(...args);",
          "export const jsxs = (...args) => rt().jsxs(...args);",
          "export const jsxDEV = (...args) => (rt().jsxDEV ?? rt().jsx)(...args);",
        ].join("\n");
      }
      if (spec === "react-dom") {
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
        "export const createContext = (...args) => R().createContext(...args);",
        "export const createElement = (...args) => R().createElement(...args);",
        "export const forwardRef = (...args) => R().forwardRef(...args);",
        "export const lazy = (...args) => R().lazy(...args);",
        "export const useCallback = (...args) => R().useCallback(...args);",
        "export const useContext = (...args) => R().useContext(...args);",
        "export const useEffect = (...args) => R().useEffect(...args);",
        "export const useEffectEvent = (...args) => R().useEffectEvent(...args);",
        "export const useId = (...args) => R().useId(...args);",
        "export const useImperativeHandle = (...args) => R().useImperativeHandle(...args);",
        "export const useMemo = (...args) => R().useMemo(...args);",
        "export const useReducer = (...args) => R().useReducer(...args);",
        "export const useRef = (...args) => R().useRef(...args);",
        "export const useState = (...args) => R().useState(...args);",
        "export const useSyncExternalStore = (...args) => R().useSyncExternalStore(...args);",
      ].join("\n");
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), sandboxExtensionHostExternals()],
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  esbuild: {
    jsx: "automatic",
  },
  build: {
    lib: {
      entry: "src/ui.tsx",
      formats: ["es"],
      fileName: () => "ui.mjs",
    },
    cssCodeSplit: false,
    outDir: "dist",
    emptyOutDir: false,
    minify: true,
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.names?.some((n) => n.endsWith(".css")) ? "ui.css" : "assets/[name][extname]",
      },
    },
  },
});
