import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addLayer,
  alignLayerToCanvas,
  computeSnapPosition,
  createAdjustmentLayer,
  createBlankDocument,
  createFilterLayer,
  createGroupLayer,
  createHistoryStack,
  createShapeLayer,
  createTextLayer,
  cropDocument,
  deleteLayer,
  duplicateLayer,
  effectiveLayerOpacity,
  isLayerEffectivelyVisible,
  pushHistory,
  redoHistory,
  reorderLayer,
  setLayerBlendMode,
  undoHistory,
  updateLayer,
} from "../src/engine/documentStore.ts";

describe("documentStore", () => {
  it("creates a valid .comp v28 blank document", () => {
    const doc = createBlankDocument({ title: "Hero Banner", width: 1920, height: 1080 });
    assert.equal(doc.format, "com.compositor.project");
    assert.equal(doc.formatVersion, 28);
    assert.equal(doc.width, 1920);
    assert.equal(doc.height, 1080);
    assert.equal(doc.layers.length, 1);
    assert.equal(doc.activeLayerId, doc.layers[0]?.id);
  });

  it("supports layer add, duplicate, reorder, group opacity/visibility inheritance, and cascade delete", () => {
    let doc = createBlankDocument({ width: 1000, height: 1000 });
    const grp = createGroupLayer(doc, "Header");
    doc = addLayer(doc, grp);
    const shape = { ...createShapeLayer(doc, "rounded-rect"), parentId: grp.id };
    doc = addLayer(doc, shape);
    const txt = createTextLayer(doc, { text: "Sandbox Studio" });
    doc = addLayer(doc, txt);

    assert.equal(doc.layers.length, 4);
    assert.equal(isLayerEffectivelyVisible(doc, shape), true);

    // Hide parent group -> child becomes effectively hidden
    doc = updateLayer(doc, grp.id, (l) => ({ ...l, visible: false, opacity: 0.5 }));
    assert.equal(isLayerEffectivelyVisible(doc, shape), false);
    assert.equal(effectiveLayerOpacity(doc, shape), 0.5);

    // Duplicate & reorder
    doc = duplicateLayer(doc, txt.id);
    assert.equal(doc.layers.length, 5);
    const dupId = doc.activeLayerId!;
    doc = reorderLayer(doc, dupId, doc.layers[0]!.id, "below");
    assert.equal(doc.layers[0]?.id, dupId);

    // Cascade delete group deletes child shape too
    doc = deleteLayer(doc, grp.id);
    assert.equal(doc.layers.some((l) => l.id === grp.id), false);
    assert.equal(doc.layers.some((l) => l.id === shape.id), false);
  });

  it("aligns, crops, snaps, and maintains undo/redo history", () => {
    let doc = createBlankDocument({ width: 1000, height: 800 });
    const shape = createShapeLayer(doc, "rectangle", { x: 40, y: 50, width: 200, height: 100 });
    doc = addLayer(doc, shape);

    const aligned = alignLayerToCanvas(doc, shape.id, "center-x");
    const alignedShape = aligned.layers.find((l) => l.id === shape.id)!;
    assert.equal(alignedShape.transform.x, 400);

    // Snap near center X (403 -> snaps to 400)
    const snapped = computeSnapPosition(doc, shape.id, 403, 50, 200, 100, 7);
    assert.equal(snapped.x, 400);
    assert.ok(snapped.guides.some((g) => g.axis === "x" && g.position === 500));

    // Crop shifts layer coordinates
    const cropped = cropDocument(aligned, { x: 100, y: 50, width: 600, height: 500 });
    assert.equal(cropped.width, 600);
    assert.equal(cropped.height, 500);
    assert.equal(cropped.layers.find((l) => l.id === shape.id)!.transform.x, 300);

    // History undo/redo
    let hist = createHistoryStack(doc);
    hist = pushHistory(hist, aligned);
    hist = pushHistory(hist, cropped);
    assert.equal(hist.present.width, 600);
    hist = undoHistory(hist);
    assert.equal(hist.present.width, 1000);
    hist = redoHistory(hist);
    assert.equal(hist.present.width, 600);
  });

  it("creates adjustment, filter, and blend mode layers cleanly", () => {
    let doc = createBlankDocument();
    const adj = createAdjustmentLayer(doc, "exposure", { exposure: 0.75, contrast: 0.2 });
    const flt = createFilterLayer(doc, "bloom", { radius: 18, amount: 0.8 });
    doc = addLayer(doc, adj);
    doc = addLayer(doc, flt);
    doc = setLayerBlendMode(doc, flt.id, "screen");
    const savedFlt = doc.layers.find((l) => l.id === flt.id)!;
    assert.equal(savedFlt.blendMode, "screen");
    assert.equal(savedFlt.filter?.radius, 18);
  });
});
