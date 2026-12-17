import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const esbuild = require("../../apps/server/node_modules/esbuild");

await esbuild.build({
  entryPoints: ["src/server/index.ts"],
  outfile: "dist/server.mjs",
  bundle: true,
  format: "esm",
  platform: "node",
  target: ["node22"],
  external: ["node:*", "fsevents", "playwright-core", "sharp", "esbuild"],
  logLevel: "info",
});
