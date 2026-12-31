import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { describe, it } from "node:test";
import { activate } from "../src/server/index.ts";

// 1x1 red PNG data URL
const TINY_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

describe("designer .comp server", () => {
  it("persists .comp packages with externalized images & masks and hydrates them back", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sandbox-designer-test-"));
    try {
      const routes = new Map<string, (req: any) => Promise<any>>();
      const mcpTools = new Map<string, (args: any) => Promise<any>>();
      const fakeSdk = {
        dataDir: tmpDir,
        http: {
          route: (method: string, routePath: string, opts: { handler: (req: any) => Promise<any> }) => {
            routes.set(`${method} ${routePath}`, opts.handler);
            return () => {};
          },
        },
        mcp: {
          registerTool: (def: { name: string; handler: (args: any) => Promise<any> }) => {
            mcpTools.set(def.name, def.handler);
            return () => {};
          },
        },
      };

      const dispose = await activate(fakeSdk);

      // Save project with raster layer + mask
      const saveHandler = routes.get("POST /projects")!;
      const doc = {
        id: "comp_test_1",
        title: "Poster V1",
        width: 1080,
        height: 1350,
        layers: [
          {
            id: "lyr_photo",
            name: "Photo",
            kind: "raster",
            imageDataUrl: TINY_PNG_DATA_URL,
            mask: {
              enabled: true,
              inverted: false,
              linked: true,
              feather: 0,
              imageDataUrl: TINY_PNG_DATA_URL,
            },
          },
        ],
      };
      const saveRes = await saveHandler({ bodyText: JSON.stringify({ project: doc }) });
      assert.equal(saveRes.status, 200);
      assert.equal(saveRes.json.ok, true);

      // Verify manifest.json stripped base64 and wrote PNG files on disk
      const pkgDir = path.join(tmpDir, "projects", "comp_test_1.comp");
      const manifestRaw = await fs.readFile(path.join(pkgDir, "manifest.json"), "utf8");
      const manifest = JSON.parse(manifestRaw);
      assert.equal(manifest.format, "com.compositor.project");
      assert.equal(manifest.layers[0].imageFile, "images/lyr_photo.png");
      assert.equal(manifest.layers[0].imageDataUrl, undefined);
      assert.equal(manifest.layers[0].mask.imageFile, "masks/lyr_photo.png");
      assert.equal(manifest.layers[0].mask.imageDataUrl, undefined);

      // Hydrate via GET /projects/:id
      const getHandler = routes.get("GET /projects/:id")!;
      const getRes = await getHandler({ path: "/projects/comp_test_1" });
      assert.equal(getRes.status, 200);
      assert.equal(getRes.json.project.layers[0].imageDataUrl, TINY_PNG_DATA_URL);
      assert.equal(getRes.json.project.layers[0].mask.imageDataUrl, TINY_PNG_DATA_URL);

      // Verify MCP tools
      const createTool = mcpTools.get("designer_create_artboard")!;
      const created = await createTool({ title: "MCP Cover", width: 1200, height: 630 });
      assert.equal(created.project.title, "MCP Cover");

      const listTool = mcpTools.get("designer_list_artboards")!;
      const listed = await listTool({});
      assert.equal(listed.projects.length, 2);

      // Delete project
      const deleteHandler = routes.get("POST /projects/delete")!;
      const delRes = await deleteHandler({ bodyText: JSON.stringify({ id: "comp_test_1" }) });
      assert.equal(delRes.json.projects.length, 1);

      dispose();
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
