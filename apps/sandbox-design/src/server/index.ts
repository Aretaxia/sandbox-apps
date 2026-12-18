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
    const walk = (el, depth) => {
      if (!el || depth > 5 || nodes.length >= 250) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const tagName = el.tagName.toLowerCase();
      const id = el.id ? "#" + el.id : "";
      const selector = tagName + id;
      const textPreview = (el.textContent || "").trim().slice(0, 60) || null;
      nodes.push({
        selector,
        tagName,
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

function buildPickElementScript(x: number, y: number): string {
  return `(() => {
    const px = ${JSON.stringify(x)} * window.innerWidth;
    const py = ${JSON.stringify(y)} * window.innerHeight;
    const el = document.elementFromPoint(px, py);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const tagName = el.tagName.toLowerCase();
    const selector = el.id ? tagName + "#" + el.id : tagName;
    const cs = getComputedStyle(el);
    return {
      selector,
      tagName,
      className: typeof el.className === "string" ? el.className : "",
      textPreview: (el.textContent || "").trim().slice(0, 120) || null,
      rect: {
        left: rect.left / Math.max(1, window.innerWidth),
        top: rect.top / Math.max(1, window.innerHeight),
        width: rect.width / Math.max(1, window.innerWidth),
        height: rect.height / Math.max(1, window.innerHeight),
      },
      styles: {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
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
        const body = parseJsonBody<{ threadId?: string; tabId?: string; x?: number; y?: number }>(
          req.bodyText,
        );
        if (!body.threadId || !body.tabId) {
          return jsonResponse({ ok: false, element: null });
        }
        const element = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script: buildPickElementScript(body.x ?? 0.5, body.y ?? 0.5),
        });
        return jsonResponse({ ok: true, element });
      },
    }),
  );

  disposers.push(
    sdk.http.route("GET", "/preview/status", {
      auth: "read",
      handler: async (req: ExtensionHttpRequest) => {
        const workspaceRoot = req.query.workspaceRoot ?? "";
        if (!workspaceRoot) {
          return jsonResponse({ ok: false, status: "idle", url: null });
        }
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.getPreviewServer(workspaceRoot);
          }),
        );
        return jsonResponse({ ok: true, ...snapshot });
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
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.ensurePreviewServer({
              workspaceRoot: body.workspaceRoot!,
              ...(body.command ? { command: body.command } : {}),
            });
          }),
        );
        return jsonResponse({ ok: true, ...snapshot });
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
        const snapshot = await runDesign(
          Effect.gen(function* () {
            const svc = yield* SandboxDesignService.SandboxDesignService;
            return yield* svc.restartPreviewServer({
              workspaceRoot: body.workspaceRoot!,
              ...(body.command ? { command: body.command } : {}),
            });
          }),
        );
        return jsonResponse({ ok: true, ...snapshot });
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
