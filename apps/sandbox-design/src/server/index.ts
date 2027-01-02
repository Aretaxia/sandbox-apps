import * as NodeFs from "node:fs";
import * as NodePath from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as ManagedRuntime from "effect/ManagedRuntime";
import * as Stream from "effect/Stream";

import type {
  ExtensionHttpRequest,
  ExtensionHttpResponse,
  ServerExtensionSdk,
} from "../../../../apps/server/src/extensions/ExtensionServerHost.ts";
import { PlatformLayer } from "./hostShim.ts";
import { LivePreviewProxy } from "./livePreviewProxy.ts";
import { applySandboxDesignEdit } from "./sandboxDesignApply.ts";
import { executeDecomposeArtboard } from "./sandboxDesignDecompose.ts";
import * as SandboxDesignService from "./SandboxDesignService.ts";

function parseJsonBody<T = Record<string, unknown>>(bodyText: string): T {
  if (!bodyText.trim()) return {} as T;
  return JSON.parse(bodyText) as T;
}

function jsonResponse(data: unknown, status = 200): ExtensionHttpResponse {
  return { status, json: data };
}

function buildInspectContextScript(): string {
  return `(() => {
    const route = (window.location.pathname || "/") + (window.location.search || "") + (window.location.hash || "");
    const title = document.title ? document.title.trim() : null;
    const docEl = document.documentElement;
    const body = document.body;
    const attrTheme = (docEl?.getAttribute("data-theme") || body?.getAttribute("data-theme") || "").toLowerCase();
    let theme = "light";
    if (attrTheme === "dark" || docEl?.classList.contains("dark") || body?.classList.contains("dark")) {
      theme = "dark";
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      theme = "dark";
    }
    return { route, title, theme };
  })()`;
}

function buildInspectLayersScript(): string {
  return `(() => {
    const nodes = [];
    const kindForTag = (tag) => {
      if (tag === "nav") return "nav";
      if (tag === "header" || tag === "section" || tag === "main" || tag === "article") return "section";
      if (tag === "footer") return "footer";
      if (/^h[1-6]$/.test(tag)) return "heading";
      if (tag === "button") return "button";
      if (tag === "a") return "link";
      if (tag === "img" || tag === "picture") return "image";
      if (tag === "svg") return "icon";
      if (tag === "input" || tag === "textarea" || tag === "select") return "input";
      if (tag === "p" || tag === "span" || tag === "label") return "text";
      return "container";
    };
    const uniqueSelector = (el) => {
      if (el.id) return "#" + CSS.escape(el.id);
      const parts = [];
      let cur = el;
      while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 5) {
        const tag = cur.tagName.toLowerCase();
        const siblings = cur.parentElement ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName) : [];
        const idx = siblings.length > 1 ? ":nth-of-type(" + (siblings.indexOf(cur) + 1) + ")" : "";
        parts.unshift(tag + idx);
        cur = cur.parentElement;
      }
      return parts.join(" > ") || el.tagName.toLowerCase();
    };
    const walk = (el, depth) => {
      if (!el || depth > 5 || nodes.length >= 200) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const tag = el.tagName.toLowerCase();
      if (tag === "script" || tag === "style" || tag === "noscript") return;
      const id = el.id ? "#" + el.id : "";
      const cls = typeof el.className === "string" ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join(".") : "";
      const label = id ? tag + id : cls ? tag + "." + cls : tag;
      const textPreview = (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 48) || null;
      nodes.push({
        id: "layer-" + nodes.length,
        tag,
        label,
        kind: kindForTag(tag),
        selector: uniqueSelector(el),
        textPreview,
        rect: {
          left: rect.left / Math.max(1, window.innerWidth),
          top: rect.top / Math.max(1, window.innerHeight),
          width: rect.width / Math.max(1, window.innerWidth),
          height: rect.height / Math.max(1, window.innerHeight),
        },
        children: [],
      });
      for (const child of Array.from(el.children)) {
        walk(child, depth + 1);
      }
    };
    if (document.body) walk(document.body, 0);
    return { layers: nodes, pages: [] };
  })()`;
}

function buildPickElementScript(x: number, y: number, selectorOverride?: string): string {
  return `(() => {
    const el = ${
      selectorOverride
        ? `document.querySelector(${JSON.stringify(selectorOverride)})`
        : `document.elementFromPoint(${JSON.stringify(x)} * window.innerWidth, ${JSON.stringify(y)} * window.innerHeight)`
    };
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const tagName = el.tagName.toLowerCase();
    const uniqueSelector = (node) => {
      if (node.id) return "#" + CSS.escape(node.id);
      const parts = [];
      let cur = node;
      while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 5) {
        const t = cur.tagName.toLowerCase();
        const sibs = cur.parentElement ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName) : [];
        const idx = sibs.length > 1 ? ":nth-of-type(" + (sibs.indexOf(cur) + 1) + ")" : "";
        parts.unshift(t + idx);
        cur = cur.parentElement;
      }
      return parts.join(" > ") || node.tagName.toLowerCase();
    };
    const parseSrcAttr = (raw) => {
      if (!raw) return null;
      const trimmed = String(raw).trim();
      const last = trimmed.lastIndexOf(":");
      if (last <= 0) return null;
      const prev = trimmed.lastIndexOf(":", last - 1);
      if (prev <= 0) return null;
      const file = trimmed.slice(0, prev);
      const line = parseInt(trimmed.slice(prev + 1, last), 10);
      const col = parseInt(trimmed.slice(last + 1), 10);
      if (!file || !Number.isFinite(line) || line < 1) return null;
      return { file, line, col: Number.isFinite(col) && col >= 1 ? col : 1 };
    };
    let source = null;
    let componentName = null;
    let curEl = el;
    while (curEl && curEl.nodeType === 1 && !source) {
      source = parseSrcAttr(curEl.getAttribute("data-feega-src") || curEl.getAttribute("data-source") || curEl.getAttribute("data-loc"));
      if (!source) curEl = curEl.parentElement;
    }
    const fiberKey = Object.keys(el).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
    if (fiberKey) {
      let fiber = el[fiberKey];
      let steps = 0;
      while (fiber && steps < 25) {
        if (!componentName && typeof fiber.type === "function") {
          componentName = fiber.type.displayName || fiber.type.name || null;
        }
        if (!source && fiber._debugSource && fiber._debugSource.fileName) {
          source = {
            file: fiber._debugSource.fileName,
            line: fiber._debugSource.lineNumber || 1,
            col: fiber._debugSource.columnNumber || 1,
          };
        }
        fiber = fiber.return;
        steps++;
      }
    }
    const cs = getComputedStyle(el);
    const label = componentName ? componentName + " (" + tagName + ")" : el.id ? tagName + "#" + el.id : tagName;
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || "")
      .join("")
      .trim();
    return {
      selector: uniqueSelector(el),
      tagName,
      label,
      componentName,
      source,
      className: typeof el.className === "string" ? el.className : "",
      textContent: (directText || el.textContent || "").trim().slice(0, 160) || null,
      rect: {
        left: rect.left / Math.max(1, window.innerWidth),
        top: rect.top / Math.max(1, window.innerHeight),
        width: rect.width / Math.max(1, window.innerWidth),
        height: rect.height / Math.max(1, window.innerHeight),
      },
      computedStyles: {
        display: cs.display,
        flexDirection: cs.flexDirection,
        flexWrap: cs.flexWrap,
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        gap: cs.gap,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        textAlign: cs.textAlign,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        padding: cs.padding,
        margin: cs.margin,
        borderRadius: cs.borderRadius,
        borderWidth: cs.borderWidth,
        borderStyle: cs.borderStyle,
        borderColor: cs.borderColor,
        opacity: cs.opacity,
        width: cs.width,
        height: cs.height,
        position: cs.position,
      },
    };
  })()`;
}

export function activate(sdk: ServerExtensionSdk) {
  const runtime = ManagedRuntime.make(
    SandboxDesignService.layer.pipe(
      Layer.provideMerge(NodeServices.layer),
      Layer.provideMerge(PlatformLayer),
    ),
  );

  const runDesign = <A, E>(
    eff: Effect.Effect<A, E, SandboxDesignService.SandboxDesignService | NodeServices.NodeServices>,
  ) => runtime.runPromise(eff as Effect.Effect<A, E, SandboxDesignService.SandboxDesignService>);

  const disposers: Array<() => void> = [];
  const previewProxy = new LivePreviewProxy();
  const recentProjectRoots = new Set<string>();
  disposers.push(() => previewProxy.close());

  disposers.push(
    sdk.http.route("GET", "/state", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const threadId = req.query.threadId ?? "";
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.getSnapshot(threadId);
          }),
        );
        return jsonResponse({ ok: true, ...snapshot });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/state", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{ threadId?: string; patch?: Record<string, unknown> }>(
          req.bodyText,
        );
        const threadId = body.threadId ?? "";
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.updateState(threadId, (body.patch ?? {}) as never);
          }),
        );
        return jsonResponse({ ok: true, ...snapshot });
      },
    }),
  );

  disposers.push(
    sdk.http.sse("/events", {
      auth: "read",
      onConnect: (req, controller) => {
        const threadId = req.query.threadId ?? "";
        const fiber = runtime.runFork(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            const initial = yield* svc.getSnapshot(threadId);
            controller.send("state", initial);
            yield* svc.subscribe(threadId).pipe(
              Stream.tap((snap) =>
                Effect.sync(() => {
                  controller.send("state", snap);
                }),
              ),
              Stream.runDrain,
            );
          }),
        );
        return () => {
          void Effect.runFork(fiber.interrupt());
        };
      },
    }),
  );

  disposers.push(
    sdk.http.route("GET", "/assets", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const scope = (req.query.scope === "project" ? "project" : "studio") as
          | "project"
          | "studio";
        const workspaceRoot = req.query.workspaceRoot ?? null;
        const assets = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.listArtboards(scope === "project" ? workspaceRoot : null);
          }),
        );
        return jsonResponse({ ok: true, assets });
      },
    }),
  );

  disposers.push(
    sdk.http.route("GET", "/artboards", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const scope = (req.query.scope === "project" ? "project" : "studio") as
          | "project"
          | "studio";
        const workspaceRoot = req.query.workspaceRoot ?? null;
        const artboards = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.listArtboards(scope === "project" ? workspaceRoot : null);
          }),
        );
        return jsonResponse({ ok: true, artboards });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{
          scope?: "project" | "studio";
          workspaceRoot?: string | null;
          preset?: string;
          title?: string;
          width?: number;
          height?: number;
          initialHtml?: string;
        }>(req.bodyText);
        const artboard = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.createArtboard({
              scope: body.scope ?? "studio",
              workspaceRoot: body.workspaceRoot ?? null,
              preset: body.preset ?? "custom",
              title: body.title ?? "Untitled",
              width: body.width ?? 1080,
              height: body.height ?? 1350,
              ...(body.initialHtml ? { initialHtml: body.initialHtml } : {}),
            });
          }),
        );
        return jsonResponse({ ok: true, artboard });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards/resolve-source", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{
          scope?: "project" | "studio";
          workspaceRoot?: string | null;
          imagePath?: string;
          htmlSourcePath?: string;
          title?: string;
        }>(req.bodyText);
        const artboards = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.listArtboards(
              body.scope === "project" ? (body.workspaceRoot ?? null) : null,
            );
          }),
        );
        const match = artboards.find((a) => a.title === body.title) ?? null;
        return jsonResponse({ ok: true, matched: match !== null, artboard: match });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards/save", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{
          scope?: "project" | "studio";
          workspaceRoot?: string | null;
          fileName: string;
          html: string;
        }>(req.bodyText);
        const saved = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.saveArtboard({
              scope: body.scope ?? "studio",
              workspaceRoot: body.workspaceRoot ?? null,
              fileName: body.fileName,
              html: body.html,
            });
          }),
        );
        return jsonResponse({ ok: true, artboard: saved });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards/delete", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{
          scope?: "project" | "studio";
          workspaceRoot?: string | null;
          fileName: string;
        }>(req.bodyText);
        await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.deleteArtboard({
              scope: body.scope ?? "studio",
              workspaceRoot: body.workspaceRoot ?? null,
              fileName: body.fileName,
            });
          }),
        );
        return jsonResponse({ ok: true });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards/decompose", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<Parameters<typeof executeDecomposeArtboard>[0]>(req.bodyText);
        const result = await runDesign(executeDecomposeArtboard(body));
        return jsonResponse({ ok: true, ...result });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/apply", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<Parameters<typeof applySandboxDesignEdit>[0]>(req.bodyText);
        const result = await runtime.runPromise(applySandboxDesignEdit(body));
        return jsonResponse(result);
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/layers", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{ threadId?: string; tabId?: string }>(req.bodyText);
        if (!body.threadId || !body.tabId) {
          return jsonResponse({ ok: false, layers: [] });
        }
        const res = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script: buildInspectLayersScript(),
        });
        return jsonResponse({
          ok: true,
          ...(typeof res === "object" && res ? res : { layers: [] }),
        });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/pick", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{
          threadId?: string;
          tabId?: string;
          x?: number;
          y?: number;
          selector?: string;
        }>(req.bodyText);
        if (!body.threadId || !body.tabId) {
          return jsonResponse({ ok: false, element: null });
        }
        const element = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script: buildPickElementScript(body.x ?? 0.5, body.y ?? 0.5, body.selector),
        });
        return jsonResponse({ ok: true, element });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/preview/apply-dom", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{
          threadId?: string;
          tabId?: string;
          selector?: string;
          css?: Record<string, string>;
          text?: string;
        }>(req.bodyText);
        if (!body.threadId || !body.tabId || !body.selector) {
          return jsonResponse({ ok: false });
        }
        const script = `(() => {
          const el = document.querySelector(${JSON.stringify(body.selector)});
          if (!el) return false;
          const css = ${JSON.stringify(body.css ?? {})};
          for (const [k, v] of Object.entries(css)) {
            el.style[k] = v;
          }
          if (${JSON.stringify(typeof body.text === "string")}) {
            el.textContent = ${JSON.stringify(body.text ?? "")};
          }
          return true;
        })()`;
        const applied = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script,
        });
        return jsonResponse({ ok: Boolean(applied) });
      },
    }),
  );

  disposers.push(
    sdk.http.route("GET", "/projects", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const currentRoot = (req.query.workspaceRoot ?? "").trim();
        if (currentRoot) recentProjectRoots.add(currentRoot);
        const byPath = new Map<string, { name: string; path: string; kind: "node" | "static" }>();
        const tryAdd = (dirPath: string) => {
          if (byPath.has(dirPath) || byPath.size >= 24) return;
          try {
            if (!NodeFs.existsSync(dirPath) || !NodeFs.statSync(dirPath).isDirectory()) return;
            const hasPkg = NodeFs.existsSync(NodePath.join(dirPath, "package.json"));
            const hasHtml =
              NodeFs.existsSync(NodePath.join(dirPath, "index.html")) ||
              NodeFs.existsSync(NodePath.join(dirPath, "public", "index.html"));
            if (!hasPkg && !hasHtml) return;
            byPath.set(dirPath, {
              name: NodePath.basename(dirPath) || dirPath,
              path: dirPath,
              kind: hasPkg ? "node" : "static",
            });
          } catch {
            // ignore unreadable entries
          }
        };
        for (const root of recentProjectRoots) tryAdd(root);
        if (currentRoot) {
          const parentDir = NodePath.dirname(currentRoot);
          try {
            for (const entry of NodeFs.readdirSync(parentDir, { withFileTypes: true })) {
              if (!entry.isDirectory() || entry.name.startsWith(".") || entry.name === "node_modules") {
                continue;
              }
              tryAdd(NodePath.join(parentDir, entry.name));
            }
          } catch {
            // ignore unreadable parent
          }
        }
        return jsonResponse({ ok: true, projects: Array.from(byPath.values()) });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/preview/playground", {
      auth: "operate",
      handler: async () => {
        const proxyUrl = await previewProxy.ensurePlaygroundUrl();
        return jsonResponse({ ok: true, url: "playground://liveui-demo", proxyUrl });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/preview/proxy", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{ url?: string }>(req.bodyText);
        if (!body.url) {
          return jsonResponse({ ok: false, proxyUrl: null }, 400);
        }
        const proxyUrl = await previewProxy.ensureProxyFor(body.url);
        return jsonResponse({ ok: true, proxyUrl });
      },
    }),
  );

  disposers.push(
    sdk.http.route("GET", "/preview/status", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const workspaceRoot = req.query.workspaceRoot ?? "";
        if (!workspaceRoot) {
          return jsonResponse({ ok: false, status: "idle", url: null, proxyUrl: null });
        }
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.getPreviewServer(workspaceRoot);
          }),
        );
        const proxyUrl = snapshot.url ? await previewProxy.ensureProxyFor(snapshot.url) : null;
        return jsonResponse({ ok: true, ...snapshot, proxyUrl });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/preview/start", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{ workspaceRoot?: string; command?: string }>(req.bodyText);
        if (!body.workspaceRoot) {
          return jsonResponse({ ok: false, status: "error", error: "Missing workspaceRoot" }, 400);
        }
        recentProjectRoots.add(body.workspaceRoot);
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.ensurePreviewServer({
              workspaceRoot: body.workspaceRoot!,
              ...(body.command ? { command: body.command } : {}),
            });
          }),
        );
        const proxyUrl = snapshot.url ? await previewProxy.ensureProxyFor(snapshot.url) : null;
        return jsonResponse({ ok: true, ...snapshot, proxyUrl });
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/preview/restart", {
      auth: "operate",
      handler: async (req: ExtensionHttpRequest) => {
        const body = parseJsonBody<{ workspaceRoot?: string; command?: string }>(req.bodyText);
        if (!body.workspaceRoot) {
          return jsonResponse({ ok: false, status: "error", error: "Missing workspaceRoot" }, 400);
        }
        recentProjectRoots.add(body.workspaceRoot);
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.restartPreviewServer({
              workspaceRoot: body.workspaceRoot!,
              ...(body.command ? { command: body.command } : {}),
            });
          }),
        );
        const proxyUrl = snapshot.url ? await previewProxy.ensureProxyFor(snapshot.url) : null;
        return jsonResponse({ ok: true, ...snapshot, proxyUrl });
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_status",
      description:
        "Return the active Sandbox Design Mode state for this thread: Code vs Design mode, drag mode, viewport, preview URL, and selected element.",
      access: "read",
      inputSchema: {
        type: "object",
        properties: { tabId: { type: "string" } },
      },
      handler: async (input, ctx) => {
        const threadId = ctx.threadId ?? "";
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.getSnapshot(threadId);
          }),
        );
        const tabId = typeof input.tabId === "string" ? input.tabId : snapshot.tabId;
        const pageCtx =
          threadId && tabId
            ? await sdk.preview.evaluateInTab<{ route?: string; theme?: string }>({
                threadId,
                tabId,
                script: buildInspectContextScript(),
              })
            : null;
        return {
          ...snapshot,
          workspaceRoot: threadId ? await sdk.workspace.resolveThreadWorkspace(threadId) : null,
          ...(pageCtx?.route ? { route: pageCtx.route } : {}),
          ...(pageCtx?.theme ? { theme: pageCtx.theme } : {}),
        };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_control",
      description:
        "Switch Sandbox Design Mode state (`mode`, `dragMode`, `viewport`, `previewUrl`).",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          mode: { type: "string", enum: ["code", "design"] },
          dragMode: { type: "string", enum: ["blocks", "freeform"] },
          viewport: { type: "string" },
          previewUrl: { type: "string" },
        },
      },
      handler: async (input, ctx) => {
        const threadId = ctx.threadId ?? "";
        return await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.updateState(threadId, input as never);
          }),
        );
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_inspect",
      description:
        "Inspect live DOM/React layers and selected element in the active Design preview.",
      access: "read",
      inputSchema: {
        type: "object",
        properties: { tabId: { type: "string" } },
      },
      handler: async (input, ctx) => {
        const threadId = ctx.threadId ?? "";
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.getSnapshot(threadId);
          }),
        );
        const tabId = typeof input.tabId === "string" ? input.tabId : snapshot.tabId;
        const inspected =
          threadId && tabId
            ? await sdk.preview.evaluateInTab<{ layers?: unknown[] }>({
                threadId,
                tabId,
                script: buildInspectLayersScript(),
              })
            : null;
        return {
          tabId,
          previewUrl: snapshot.previewUrl,
          layers: inspected?.layers ?? [],
          selectedElement: snapshot.selectedElement,
        };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_edit",
      description: "Apply a visual edit to source code from Design Mode.",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          workspaceRoot: { type: "string" },
          selector: { type: "string" },
          changes: { type: "array" },
        },
        required: ["workspaceRoot"],
      },
      handler: async (input) => {
        return await runtime.runPromise(
          applySandboxDesignEdit(input as Parameters<typeof applySandboxDesignEdit>[0]),
        );
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_reorder",
      description: "Reorder sibling elements in source code from Design Mode.",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          workspaceRoot: { type: "string" },
          fromIndex: { type: "number" },
          toIndex: { type: "number" },
        },
        required: ["workspaceRoot"],
      },
      handler: async (input) => {
        return await runtime.runPromise(
          applySandboxDesignEdit(input as Parameters<typeof applySandboxDesignEdit>[0]),
        );
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_decompose_image",
      description: "Decompose an image or artboard into layered HTML/Design elements.",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          scope: { type: "string", enum: ["project", "studio"] },
          workspaceRoot: { type: "string" },
          title: { type: "string" },
          layers: { type: "array" },
        },
        required: ["scope", "layers"],
      },
      handler: async (input) => {
        return await runDesign(
          executeDecomposeArtboard(input as Parameters<typeof executeDecomposeArtboard>[0]),
        );
      },
    }),
  );

  return async () => {
    for (const dispose of disposers) {
      dispose();
    }
    await runtime.dispose();
  };
}
