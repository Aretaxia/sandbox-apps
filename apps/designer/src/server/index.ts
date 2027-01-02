import * as fs from "node:fs/promises";
import * as path from "node:path";

interface StoredProjectIndexEntry {
  readonly id: string;
  readonly title: string;
  readonly width: number;
  readonly height: number;
  readonly layerCount: number;
  readonly updatedAt: string;
}

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80) || `comp_${Date.now()}`;
}

function decodeDataUrl(dataUrl: string): { readonly buf: Buffer; readonly ext: string } | null {
  const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
  if (!match?.[1] || !match[2]) return null;
  const rawSub = match[1].toLowerCase();
  const ext =
    rawSub === "jpeg" || rawSub === "jpg"
      ? "jpg"
      : rawSub === "webp"
        ? "webp"
        : rawSub === "gif"
          ? "gif"
          : "png";
  return { buf: Buffer.from(match[2], "base64"), ext };
}

function detectImageMime(buf: Buffer): string {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  if (buf.length >= 4 && buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return "image/gif";
  }
  return "image/png";
}

function encodeImageDataUrl(buf: Buffer): string {
  return `data:${detectImageMime(buf)};base64,${buf.toString("base64")}`;
}

async function listProjects(projectsDir: string): Promise<ReadonlyArray<StoredProjectIndexEntry>> {
  const entries = await fs.readdir(projectsDir, { withFileTypes: true }).catch(() => []);
  const items: Array<StoredProjectIndexEntry> = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || !entry.name.endsWith(".comp")) continue;
    const manifestPath = path.join(projectsDir, entry.name, "manifest.json");
    const raw = await fs.readFile(manifestPath, "utf8").catch(() => null);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      items.push({
        id: String(parsed.id ?? entry.name.replace(/\.comp$/, "")),
        title: String(parsed.title ?? "Untitled Canvas"),
        width: Number(parsed.width ?? 1200),
        height: Number(parsed.height ?? 800),
        layerCount: Array.isArray(parsed.layers) ? parsed.layers.length : 0,
        updatedAt: String(parsed.updatedAt ?? new Date().toISOString()),
      });
    } catch {
      // Skip malformed manifests
    }
  }
  items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return items;
}

async function saveCompPackage(projectsDir: string, doc: Record<string, unknown>): Promise<void> {
  const id = safeId(String(doc.id ?? `comp_${Date.now()}`));
  const pkgDir = path.join(projectsDir, `${id}.comp`);
  const imagesDir = path.join(pkgDir, "images");
  const masksDir = path.join(pkgDir, "masks");
  await fs.mkdir(imagesDir, { recursive: true });
  await fs.mkdir(masksDir, { recursive: true });

  const rawLayers = Array.isArray(doc.layers) ? (doc.layers as Array<Record<string, unknown>>) : [];
  const serializedLayers: Array<Record<string, unknown>> = [];

  for (const layer of rawLayers) {
    const layerId = safeId(String(layer.id ?? `lyr_${Date.now()}`));
    const nextLayer: Record<string, unknown> = { ...layer };

    if (typeof layer.imageDataUrl === "string" && layer.imageDataUrl.startsWith("data:image/")) {
      const decoded = decodeDataUrl(layer.imageDataUrl);
      if (decoded) {
        const fileName = `${layerId}.${decoded.ext}`;
        await fs.writeFile(path.join(imagesDir, fileName), decoded.buf);
        nextLayer.imageFile = `images/${fileName}`;
        delete nextLayer.imageDataUrl;
      }
    }

    if (layer.mask && typeof layer.mask === "object") {
      const mask = { ...(layer.mask as Record<string, unknown>) };
      if (typeof mask.imageDataUrl === "string" && mask.imageDataUrl.startsWith("data:image/")) {
        const decoded = decodeDataUrl(mask.imageDataUrl);
        if (decoded) {
          const fileName = `${layerId}.${decoded.ext}`;
          await fs.writeFile(path.join(masksDir, fileName), decoded.buf);
          mask.imageFile = `masks/${fileName}`;
          delete mask.imageDataUrl;
        }
      }
      nextLayer.mask = mask;
    }

    serializedLayers.push(nextLayer);
  }

  const manifest = {
    ...doc,
    id,
    format: "com.compositor.project",
    formatVersion: 28,
    layers: serializedLayers,
    updatedAt: new Date().toISOString(),
  };

  await fs.writeFile(path.join(pkgDir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
}

async function loadCompPackage(projectsDir: string, idRaw: string): Promise<Record<string, unknown> | null> {
  const id = safeId(idRaw);
  const pkgDir = path.join(projectsDir, `${id}.comp`);
  const raw = await fs.readFile(path.join(pkgDir, "manifest.json"), "utf8").catch(() => null);
  if (!raw) return null;
  const manifest = JSON.parse(raw) as Record<string, unknown>;
  const rawLayers = Array.isArray(manifest.layers)
    ? (manifest.layers as Array<Record<string, unknown>>)
    : [];

  const hydratedLayers: Array<Record<string, unknown>> = [];
  for (const layer of rawLayers) {
    const nextLayer: Record<string, unknown> = { ...layer };
    if (typeof layer.imageFile === "string" && !layer.imageDataUrl) {
      const fullPath = path.join(pkgDir, layer.imageFile);
      const buf = await fs.readFile(fullPath).catch(() => null);
      if (buf) {
        nextLayer.imageDataUrl = encodeImageDataUrl(buf);
      }
    }
    if (layer.mask && typeof layer.mask === "object") {
      const mask = { ...(layer.mask as Record<string, unknown>) };
      if (typeof mask.imageFile === "string" && !mask.imageDataUrl) {
        const fullPath = path.join(pkgDir, mask.imageFile);
        const buf = await fs.readFile(fullPath).catch(() => null);
        if (buf) {
          mask.imageDataUrl = encodeImageDataUrl(buf);
        }
      }
      nextLayer.mask = mask;
    }
    hydratedLayers.push(nextLayer);
  }

  return {
    ...manifest,
    layers: hydratedLayers,
  };
}

export async function activate(sdk: any) {
  const projectsDir = path.join(sdk.dataDir, "projects");
  await fs.mkdir(projectsDir, { recursive: true });
  const disposers: Array<() => void> = [];

  // List all .comp projects
  disposers.push(
    sdk.http.route("GET", "/projects", {
      auth: "read",
      handler: async () => {
        const projects = await listProjects(projectsDir);
        return { status: 200, json: { ok: true, projects } };
      },
    }),
  );

  // Legacy /artboards compatibility alias
  disposers.push(
    sdk.http.route("GET", "/artboards", {
      auth: "read",
      handler: async () => {
        const projects = await listProjects(projectsDir);
        return { status: 200, json: { ok: true, artboards: projects } };
      },
    }),
  );

  // Get full hydrated .comp project (query-param route works on exact-match extension routers)
  disposers.push(
    sdk.http.route("GET", "/project", {
      auth: "read",
      handler: async (req: { readonly query?: Record<string, string> }) => {
        const id = decodeURIComponent(req.query?.id ?? "");
        if (!id) return { status: 400, json: { ok: false, error: "Missing project id" } };
        const project = await loadCompPackage(projectsDir, id);
        if (!project) return { status: 404, json: { ok: false, error: "Project not found" } };
        return { status: 200, json: { ok: true, project } };
      },
    }),
  );

  // Get full hydrated .comp project (path-param alias)
  disposers.push(
    sdk.http.route("GET", "/projects/:id", {
      auth: "read",
      handler: async (req: { readonly path: string }) => {
        const id = decodeURIComponent(req.path.split("/").pop() ?? "");
        const project = await loadCompPackage(projectsDir, id);
        if (!project) return { status: 404, json: { ok: false, error: "Project not found" } };
        return { status: 200, json: { ok: true, project } };
      },
    }),
  );

  // Upload a single image or mask asset for a project so multi-image saves never exceed HTTP body limits
  disposers.push(
    sdk.http.route("POST", "/projects/asset", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const trimmed = req.bodyText.trim();
        if (!trimmed) {
          return { status: 400, json: { ok: false, error: "Empty or oversized image asset payload" } };
        }
        const body = JSON.parse(trimmed) as {
          readonly projectId?: string;
          readonly layerId?: string;
          readonly kind?: "image" | "mask";
          readonly dataUrl?: string;
        };
        if (!body.projectId || !body.layerId || typeof body.dataUrl !== "string") {
          return { status: 400, json: { ok: false, error: "Missing projectId, layerId, or dataUrl" } };
        }
        const decoded = decodeDataUrl(body.dataUrl);
        if (!decoded) {
          return { status: 400, json: { ok: false, error: "Invalid image dataUrl" } };
        }
        const projectId = safeId(body.projectId);
        const layerId = safeId(body.layerId);
        const folder = body.kind === "mask" ? "masks" : "images";
        const targetDir = path.join(projectsDir, `${projectId}.comp`, folder);
        await fs.mkdir(targetDir, { recursive: true });
        const fileName = `${layerId}.${decoded.ext}`;
        await fs.writeFile(path.join(targetDir, fileName), decoded.buf);
        return { status: 200, json: { ok: true, file: `${folder}/${fileName}` } };
      },
    }),
  );

  // Save/create .comp project
  disposers.push(
    sdk.http.route("POST", "/projects", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const trimmed = req.bodyText.trim();
        if (!trimmed) {
          return { status: 400, json: { ok: false, error: "Empty or oversized project payload" } };
        }
        const body = JSON.parse(trimmed) as Record<string, unknown>;
        const doc = (body.project ?? body) as Record<string, unknown>;
        if (!Array.isArray(doc.layers)) {
          return { status: 400, json: { ok: false, error: "Invalid project payload (missing layers)" } };
        }
        if (!doc.id) {
          doc.id = `comp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        }
        await saveCompPackage(projectsDir, doc);
        const projects = await listProjects(projectsDir);
        return { status: 200, json: { ok: true, id: doc.id, projects } };
      },
    }),
  );

  // Delete .comp project
  disposers.push(
    sdk.http.route("POST", "/projects/delete", {
      auth: "operate",
      handler: async (req: { readonly bodyText: string }) => {
        const body = req.bodyText.trim() ? (JSON.parse(req.bodyText) as Record<string, unknown>) : {};
        const id = safeId(String(body.id ?? ""));
        if (id) {
          await fs.rm(path.join(projectsDir, `${id}.comp`), { recursive: true, force: true }).catch(() => undefined);
        }
        const projects = await listProjects(projectsDir);
        return { status: 200, json: { ok: true, projects } };
      },
    }),
  );

  // MCP tools for AI agents
  disposers.push(
    sdk.mcp.registerTool({
      name: "designer_list_artboards",
      description: "List saved Designer (.comp) creative projects.",
      parameters: { type: "object", properties: {} },
      handler: async () => ({ projects: await listProjects(projectsDir) }),
    }),
  );

  disposers.push(
    sdk.mcp.registerTool({
      name: "designer_create_artboard",
      description: "Create a new layered Designer (.comp) project with title, width, height, and optional background color.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          width: { type: "number" },
          height: { type: "number" },
          backgroundColor: { type: "string" },
        },
        required: ["title"],
      },
      handler: async (args: {
        readonly title: string;
        readonly width?: number;
        readonly height?: number;
        readonly backgroundColor?: string;
      }) => {
        const id = `comp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const width = typeof args.width === "number" && args.width > 0 ? Math.round(args.width) : 1200;
        const height = typeof args.height === "number" && args.height > 0 ? Math.round(args.height) : 800;
        const bg = args.backgroundColor ?? "#14161b";
        const bgLayerId = `lyr_${Date.now().toString(36)}_bg`;
        const doc = {
          id,
          format: "com.compositor.project",
          formatVersion: 28,
          title: args.title,
          width,
          height,
          resolution: 72,
          backgroundColor: bg,
          activeLayerId: bgLayerId,
          selectedLayerIds: [bgLayerId],
          layers: [
            {
              id: bgLayerId,
              name: "Background",
              kind: "shape",
              parentId: null,
              visible: bg !== "transparent",
              locked: false,
              opacity: 1,
              blendMode: "normal",
              clippingMask: false,
              transform: { x: 0, y: 0, width, height, rotation: 0, flipX: false, flipY: false },
              shape: {
                shape: "rectangle",
                fill: bg === "transparent" ? "#ffffff" : bg,
                fillOpacity: bg === "transparent" ? 0 : 1,
                stroke: "transparent",
                strokeWidth: 0,
                cornerRadius: 0,
              },
            },
          ],
          updatedAt: new Date().toISOString(),
        };
        await saveCompPackage(projectsDir, doc);
        return { project: { id, title: args.title, width, height, layerCount: 1 } };
      },
    }),
  );

  return () => {
    for (const dispose of disposers) dispose();
  };
}
