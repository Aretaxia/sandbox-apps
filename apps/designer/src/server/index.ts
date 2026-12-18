import * as fs from "node:fs/promises";
import * as path from "node:path";

interface ArtboardMeta {
  readonly id: string;
  readonly fileName: string;
  readonly title: string;
  readonly width: number;
  readonly height: number;
  readonly updatedAt: string;
}

function buildStarterArtboardHtml(title: string, width: number, height: number): string {
  const safeTitle = title.replace(/[<>&"]/g, "");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeTitle}</title>
<style>
  html, body { margin: 0; padding: 0; width: ${width}px; height: ${height}px; overflow: hidden; background: #faf8f5; font-family: system-ui, -apple-system, sans-serif; }
</style>
</head>
<body>
  <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#1c1917;">
    <h1 style="font-size:48px;font-weight:700;margin:0;">${safeTitle}</h1>
  </div>
</body>
</html>`;
}

function safeFileName(raw: string): string {
  const base = path.basename(raw).replace(/[^a-zA-Z0-9._-]/g, "-");
  return base.endsWith(".html") ? base : `${base}.html`;
}

async function readIndex(sdk: any): Promise<ReadonlyArray<ArtboardMeta>> {
  const result = await sdk.storage.get("artboards");
  const raw =
    result && typeof result === "object" && "data" in result && result.data
      ? (result.data as Record<string, unknown>).artboards
      : (result as Record<string, unknown> | undefined)?.artboards;
  return Array.isArray(raw) ? (raw as ReadonlyArray<ArtboardMeta>) : [];
}

export async function activate(sdk: any) {
  const artboardsDir = path.join(sdk.dataDir, "artboards");
  await fs.mkdir(artboardsDir, { recursive: true });
  const disposers: Array<() => void> = [];

  disposers.push(
    sdk.http.route("GET", "/artboards", {
      auth: "read",
      handler: async () => {
        const artboards = await readIndex(sdk);
        return { status: 200, json: { ok: true, artboards } };
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const body = req.bodyText.trim() ? (JSON.parse(req.bodyText) as Record<string, unknown>) : {};
        const title =
          typeof body.title === "string" && body.title.trim() ? body.title.trim() : "Untitled Artboard";
        const width = typeof body.width === "number" && body.width > 0 ? Math.round(body.width) : 1080;
        const height =
          typeof body.height === "number" && body.height > 0 ? Math.round(body.height) : 1080;
        const id = `art_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const fileName = safeFileName(`${id}.html`);
        const html =
          typeof body.html === "string" && body.html.trim()
            ? body.html
            : buildStarterArtboardHtml(title, width, height);
        await fs.writeFile(path.join(artboardsDir, fileName), html, "utf8");
        const entry: ArtboardMeta = {
          id,
          fileName,
          title,
          width,
          height,
          updatedAt: new Date().toISOString(),
        };
        const existing = await readIndex(sdk);
        const next = [entry, ...existing];
        await sdk.storage.set("artboards", next);
        return { status: 200, json: { ok: true, artboard: entry, artboards: next } };
      },
    }),
  );

  disposers.push(
    sdk.http.route("GET", "/artboard-file/:fileName", {
      auth: "read",
      handler: async (req: { readonly path: string }) => {
        const fileName = safeFileName(decodeURIComponent(req.path.split("/").pop() ?? "artboard.html"));
        const content = await fs.readFile(path.join(artboardsDir, fileName), "utf8").catch(() => null);
        if (content === null) {
          return { status: 404, json: { ok: false, error: "Artboard not found" } };
        }
        return {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
          body: content,
        };
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboard-file/:fileName", {
      auth: "operate",
      handler: async (req: { readonly path: string; readonly bodyText: string }) => {
        const fileName = safeFileName(decodeURIComponent(req.path.split("/").pop() ?? "artboard.html"));
        const body = req.bodyText.trim() ? (JSON.parse(req.bodyText) as Record<string, unknown>) : {};
        const html = typeof body.html === "string" ? body.html : "";
        await fs.writeFile(path.join(artboardsDir, fileName), html, "utf8");
        const existing = await readIndex(sdk);
        const next = existing.map((item) =>
          item.fileName === fileName ? { ...item, updatedAt: new Date().toISOString() } : item,
        );
        await sdk.storage.set("artboards", next);
        return { status: 200, json: { ok: true } };
      },
    }),
  );

  disposers.push(
    sdk.http.route("POST", "/artboards/delete", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const body = req.bodyText.trim() ? (JSON.parse(req.bodyText) as Record<string, unknown>) : {};
        const fileName = typeof body.fileName === "string" ? safeFileName(body.fileName) : "";
        if (fileName) {
          await fs.unlink(path.join(artboardsDir, fileName)).catch(() => undefined);
        }
        const existing = await readIndex(sdk);
        const next = existing.filter((item) => item.fileName !== fileName);
        await sdk.storage.set("artboards", next);
        return { status: 200, json: { ok: true, artboards: next } };
      },
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "designer_list_artboards",
      description: "List saved graphic artboards in Designer.",
      parameters: { type: "object", properties: {} },
      handler: async () => ({ artboards: await readIndex(sdk) }),
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "designer_create_artboard",
      description: "Create a new graphic artboard in Designer (title, width, height, optional HTML).",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          width: { type: "number" },
          height: { type: "number" },
          html: { type: "string" },
        },
        required: ["title"],
      },
      handler: async (args: {
        readonly title: string;
        readonly width?: number;
        readonly height?: number;
        readonly html?: string;
      }) => {
        const width = typeof args.width === "number" && args.width > 0 ? Math.round(args.width) : 1080;
        const height =
          typeof args.height === "number" && args.height > 0 ? Math.round(args.height) : 1080;
        const id = `art_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const fileName = safeFileName(`${id}.html`);
        const html =
          typeof args.html === "string" && args.html.trim()
            ? args.html
            : buildStarterArtboardHtml(args.title, width, height);
        await fs.writeFile(path.join(artboardsDir, fileName), html, "utf8");
        const entry: ArtboardMeta = {
          id,
          fileName,
          title: args.title,
          width,
          height,
          updatedAt: new Date().toISOString(),
        };
        const existing = await readIndex(sdk);
        await sdk.storage.set("artboards", [entry, ...existing]);
        return { artboard: entry };
      },
    }),
  );

  return () => {
    for (const dispose of disposers) dispose();
  };
}
