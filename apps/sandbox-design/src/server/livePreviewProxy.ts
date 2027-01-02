import * as http from "node:http";
import * as https from "node:https";
import * as net from "node:net";
import * as zlib from "node:zlib";

function buildBridgeScript(): string {
  return `<script id="__liveui_bridge__">
(() => {
  if (window.__LIVEUI_BRIDGE_INSTALLED__) return;
  window.__LIVEUI_BRIDGE_INSTALLED__ = true;

  let pickActive = true;
  let selectedEl = null;
  let hoverEl = null;
  let lastClickPoint = null;
  let lastStack = [];
  let lastStackIndex = 0;

  let dragState = null;
  let suppressNextClick = false;

  const overlayRoot = document.createElement("div");
  overlayRoot.setAttribute("data-liveui-overlay", "root");
  Object.assign(overlayRoot.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "2147483646",
    margin: "0",
    padding: "0",
  });

  const hoverBox = document.createElement("div");
  hoverBox.setAttribute("data-liveui-overlay", "hover");
  Object.assign(hoverBox.style, {
    position: "absolute",
    pointerEvents: "none",
    border: "1.5px dashed #6366f1",
    background: "rgba(99, 102, 241, 0.08)",
    borderRadius: "3px",
    display: "none",
    transition: "all 40ms ease-out",
  });

  const dropLine = document.createElement("div");
  dropLine.setAttribute("data-liveui-overlay", "drop");
  Object.assign(dropLine.style, {
    position: "absolute",
    pointerEvents: "none",
    background: "#6366f1",
    borderRadius: "2px",
    boxShadow: "0 0 0 2px rgba(99, 102, 241, 0.28)",
    display: "none",
  });

  const selectedBox = document.createElement("div");
  selectedBox.setAttribute("data-liveui-overlay", "selected");
  Object.assign(selectedBox.style, {
    position: "absolute",
    pointerEvents: "none",
    border: "2px solid #6366f1",
    background: "rgba(99, 102, 241, 0.10)",
    borderRadius: "3px",
    display: "none",
  });

  const actionPill = document.createElement("div");
  actionPill.setAttribute("data-liveui-overlay", "pill");
  Object.assign(actionPill.style, {
    position: "absolute",
    top: "-26px",
    left: "-2px",
    display: "inline-flex",
    alignItems: "center",
    gap: "2px",
    background: "#18181b",
    border: "1px solid rgba(99, 102, 241, 0.7)",
    color: "#ffffff",
    fontSize: "10px",
    fontWeight: "600",
    fontFamily: "ui-sans-serif, system-ui, sans-serif",
    padding: "2px 4px",
    borderRadius: "6px",
    whiteSpace: "nowrap",
    lineHeight: "14px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
    pointerEvents: "auto",
  });

  const makePillBtn = (text, title, onClick) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = text;
    btn.title = title;
    Object.assign(btn.style, {
      background: "transparent",
      border: "none",
      color: "#e4e4e7",
      cursor: "pointer",
      padding: "1px 5px",
      borderRadius: "4px",
      fontSize: "10px",
      fontWeight: "600",
      lineHeight: "14px",
    });
    btn.addEventListener("mouseenter", () => {
      btn.style.background = "rgba(99, 102, 241, 0.35)";
      btn.style.color = "#ffffff";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.background = "transparent";
      btn.style.color = "#e4e4e7";
    });
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  };

  const selectedBadge = document.createElement("span");
  Object.assign(selectedBadge.style, {
    color: "#a5b4fc",
    padding: "1px 4px",
    fontSize: "10px",
    fontWeight: "600",
  });

  const parentBtn = makePillBtn("↑", "Select Parent (Esc)", () => navigateSelection("parent"));
  const movePrevBtn = makePillBtn("←", "Move Left / Up (Alt+←)", () => reorderSelected("up"));
  const moveNextBtn = makePillBtn("→", "Move Right / Down (Alt+→)", () => reorderSelected("down"));

  actionPill.appendChild(selectedBadge);
  actionPill.appendChild(parentBtn);
  actionPill.appendChild(movePrevBtn);
  actionPill.appendChild(moveNextBtn);
  selectedBox.appendChild(actionPill);

  const ensureOverlays = () => {
    const host = document.documentElement || document.body;
    if (!host) return;
    if (!overlayRoot.parentNode) host.appendChild(overlayRoot);
    if (!hoverBox.parentNode) overlayRoot.appendChild(hoverBox);
    if (!dropLine.parentNode) overlayRoot.appendChild(dropLine);
    if (!selectedBox.parentNode) overlayRoot.appendChild(selectedBox);
  };

  const isOverlayNode = (el) => {
    return !el || (el.closest && el.closest("[data-liveui-overlay]"));
  };

  const isHorizontalParent = (el) => {
    const parent = el?.parentElement;
    if (!parent) return false;
    const cs = getComputedStyle(parent);
    if (cs.display.includes("flex") && !cs.flexDirection.startsWith("column")) {
      return true;
    }
    if (cs.display.includes("grid")) {
      const cols = cs.gridTemplateColumns.trim().split(/\\s+/).filter(Boolean);
      if (cols.length > 1) return true;
    }
    return false;
  };

  const positionBox = (box, el) => {
    if (!el || !el.isConnected) {
      box.style.display = "none";
      return;
    }
    ensureOverlays();
    const r = el.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) {
      box.style.display = "none";
      return;
    }
    const rootRect = overlayRoot.getBoundingClientRect();
    const scaleX = rootRect.width > 0 ? (overlayRoot.clientWidth || rootRect.width) / rootRect.width : 1;
    const scaleY = rootRect.height > 0 ? (overlayRoot.clientHeight || rootRect.height) / rootRect.height : 1;
    const topPx = (r.top - rootRect.top) * scaleY;
    box.style.display = "block";
    box.style.left = (r.left - rootRect.left) * scaleX + "px";
    box.style.top = topPx + "px";
    box.style.width = r.width * scaleX + "px";
    box.style.height = r.height * scaleY + "px";
    if (box === selectedBox) {
      actionPill.style.top = topPx < 30 ? r.height * scaleY + 4 + "px" : "-26px";
    }
  };

  const positionDropLine = (targetEl, before, horizontal) => {
    ensureOverlays();
    const r = targetEl.getBoundingClientRect();
    const rootRect = overlayRoot.getBoundingClientRect();
    const scaleX = rootRect.width > 0 ? (overlayRoot.clientWidth || rootRect.width) / rootRect.width : 1;
    const scaleY = rootRect.height > 0 ? (overlayRoot.clientHeight || rootRect.height) / rootRect.height : 1;
    dropLine.style.display = "block";
    if (horizontal) {
      const x = before ? r.left : r.right;
      dropLine.style.left = (x - rootRect.left) * scaleX - 1 + "px";
      dropLine.style.top = (r.top - rootRect.top) * scaleY + "px";
      dropLine.style.width = "3px";
      dropLine.style.height = r.height * scaleY + "px";
    } else {
      const y = before ? r.top : r.bottom;
      dropLine.style.left = (r.left - rootRect.left) * scaleX + "px";
      dropLine.style.top = (y - rootRect.top) * scaleY - 1 + "px";
      dropLine.style.width = r.width * scaleX + "px";
      dropLine.style.height = "3px";
    }
  };

  const uniqueSelector = (node) => {
    if (!node || node.nodeType !== 1) return "body";
    if (node.id) return "#" + CSS.escape(node.id);
    const parts = [];
    let cur = node;
    while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 6) {
      const t = cur.tagName.toLowerCase();
      const sibs = cur.parentElement
        ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName)
        : [];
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

  const serializeElement = (el) => {
    if (!el || el.nodeType !== 1) return null;
    const tagName = el.tagName.toLowerCase();
    let source = null;
    let componentName = null;
    let curEl = el;
    while (curEl && curEl.nodeType === 1 && !source) {
      source = parseSrcAttr(
        curEl.getAttribute("data-feega-src") ||
          curEl.getAttribute("data-source") ||
          curEl.getAttribute("data-loc")
      );
      if (!source) curEl = curEl.parentElement;
    }
    const fiberKey = Object.keys(el).find(
      (k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$")
    );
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
    const label = componentName
      ? componentName + " (" + tagName + ")"
      : el.id
        ? tagName + "#" + el.id
        : tagName;
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || "")
      .join("")
      .trim();
    const breadcrumbNodes = [];
    let bc = el;
    while (bc && bc.nodeType === 1 && bc !== document.documentElement && breadcrumbNodes.length < 7) {
      const bTag = bc.tagName.toLowerCase();
      const bId = bc.id ? "#" + bc.id : "";
      const bCls =
        typeof bc.className === "string"
          ? bc.className.trim().split(/\\s+/).filter(Boolean)[0] || ""
          : "";
      breadcrumbNodes.unshift({
        label: bId ? bTag + bId : bCls ? bTag + "." + bCls.slice(0, 18) : bTag,
        selector: uniqueSelector(bc),
      });
      if (bc === document.body) break;
      bc = bc.parentElement;
    }
    const parentHorizontal = isHorizontalParent(el);
    const findSimilarSiblings = (node) => {
      const parent = node.parentElement;
      if (!parent) return [node];
      const tag = node.tagName.toLowerCase();
      const firstCls =
        typeof node.className === "string"
          ? node.className.trim().split(/\\s+/).filter(Boolean)[0] || ""
          : "";
      return Array.from(parent.children).filter((child) => {
        if (isOverlayNode(child) || child.tagName.toLowerCase() !== tag) return false;
        if (!firstCls) return true;
        return typeof child.className === "string" && child.className.split(/\\s+/).includes(firstCls);
      });
    };
    const similarCount = findSimilarSiblings(el).length;
    return {
      selector: uniqueSelector(el),
      tagName,
      label,
      componentName,
      source,
      parentHorizontal,
      similarCount,
      breadcrumbNodes,
      className: typeof el.className === "string" ? el.className : "",
      textContent: (directText || el.textContent || "").trim().slice(0, 160) || null,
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
  };

  const collectLayers = () => {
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
    const walk = (el, depth) => {
      if (!el || depth > 6 || nodes.length >= 200) return;
      if (isOverlayNode(el)) return;
      const tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (!tag || tag === "script" || tag === "style" || tag === "noscript" || tag === "link" || tag === "meta") return;
      const rect = el.getBoundingClientRect();
      if (el !== document.body && rect.width > 0 && rect.height > 0) {
        const id = el.id ? "#" + el.id : "";
        const cls =
          typeof el.className === "string"
            ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join(".")
            : "";
        const label = id ? tag + id : cls ? tag + "." + cls : tag;
        const textPreview = (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 48) || null;
        nodes.push({
          id: "layer-" + nodes.length,
          tag,
          label,
          kind: kindForTag(tag),
          selector: uniqueSelector(el),
          textPreview,
          depth: Math.max(0, depth - 1),
          children: [],
        });
      }
      for (const child of Array.from(el.children || [])) {
        walk(child, depth + 1);
      }
    };
    if (document.body) walk(document.body, 0);
    return nodes;
  };

  const selectElement = (el) => {
    if (!el || isOverlayNode(el)) return;
    ensureOverlays();
    selectedEl = el;
    const serialized = serializeElement(el);
    const horizontal = Boolean(serialized?.parentHorizontal);
    selectedBadge.textContent = serialized?.label || el.tagName.toLowerCase();
    movePrevBtn.textContent = horizontal ? "←" : "↑";
    movePrevBtn.title = horizontal ? "Swap Left (Alt+←)" : "Move Up (Alt+↑)";
    moveNextBtn.textContent = horizontal ? "→" : "↓";
    moveNextBtn.title = horizontal ? "Swap Right (Alt+→)" : "Move Down (Alt+↓)";
    parentBtn.style.display = el.parentElement && el.parentElement !== document.documentElement ? "inline-block" : "none";
    movePrevBtn.style.display = el.previousElementSibling ? "inline-block" : "none";
    moveNextBtn.style.display = el.nextElementSibling ? "inline-block" : "none";
    positionBox(selectedBox, el);
    window.parent.postMessage({ type: "liveui:selected", element: serialized }, "*");
  };

  function navigateSelection(dir) {
    if (!selectedEl) return;
    let next = null;
    if (dir === "parent") {
      if (selectedEl.parentElement && selectedEl.parentElement !== document.documentElement && selectedEl.parentElement !== document.body) {
        next = selectedEl.parentElement;
      }
    } else if (dir === "child") {
      next = Array.from(selectedEl.children || []).find((c) => !isOverlayNode(c) && c.getBoundingClientRect().height > 0) || null;
    } else if (dir === "prev") {
      next = selectedEl.previousElementSibling;
    } else if (dir === "next") {
      next = selectedEl.nextElementSibling;
    }
    if (next) {
      next.scrollIntoView({ block: "nearest", behavior: "smooth" });
      selectElement(next);
    }
  }

  function reorderSelected(direction) {
    if (!selectedEl || !selectedEl.parentElement) return;
    const parent = selectedEl.parentElement;
    if (direction === "up" && selectedEl.previousElementSibling) {
      parent.insertBefore(selectedEl, selectedEl.previousElementSibling);
    } else if (direction === "down" && selectedEl.nextElementSibling) {
      parent.insertBefore(selectedEl.nextElementSibling, selectedEl);
    } else {
      return;
    }
    positionBox(selectedBox, selectedEl);
    const serialized = serializeElement(selectedEl);
    window.parent.postMessage({ type: "liveui:selected", element: serialized }, "*");
    window.parent.postMessage({ type: "liveui:reorder-request", direction, element: serialized }, "*");
    window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
  }

  const findDropTarget = (x, y, draggingEl) => {
    const stack = document.elementsFromPoint(x, y).filter((el) => {
      if (isOverlayNode(el) || el === document.documentElement || el === document.body) return false;
      if (el === draggingEl || draggingEl.contains(el)) return false;
      return true;
    });
    const sibling = stack.find((el) => el.parentElement === draggingEl.parentElement);
    const target = sibling || stack[0];
    if (!target || !target.parentElement) return null;
    const r = target.getBoundingClientRect();
    const horizontal = isHorizontalParent(target);
    const before = horizontal ? x < r.left + r.width / 2 : y < r.top + r.height / 2;
    return { target, before, horizontal };
  };

  document.addEventListener(
    "mousedown",
    (e) => {
      if (!pickActive || e.button !== 0 || isOverlayNode(e.target)) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || isOverlayNode(target) || target === document.documentElement || target === document.body) return;
      dragState = {
        el: selectedEl && selectedEl.contains(target) && selectedEl !== document.body ? selectedEl : target,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        drop: null,
      };
    },
    true
  );

  document.addEventListener(
    "mousemove",
    (e) => {
      if (!pickActive) {
        hoverBox.style.display = "none";
        dropLine.style.display = "none";
        return;
      }
      ensureOverlays();
      if (dragState) {
        const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
        if (dist > 6) {
          dragState.active = true;
          hoverBox.style.display = "none";
          const drop = findDropTarget(e.clientX, e.clientY, dragState.el);
          dragState.drop = drop;
          if (drop) {
            positionDropLine(drop.target, drop.before, drop.horizontal);
          } else {
            dropLine.style.display = "none";
          }
          return;
        }
      }
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || isOverlayNode(target) || target === document.documentElement) {
        hoverBox.style.display = "none";
        return;
      }
      hoverEl = target;
      positionBox(hoverBox, target);
    },
    true
  );

  document.addEventListener(
    "mouseup",
    (e) => {
      if (!dragState) return;
      const state = dragState;
      dragState = null;
      dropLine.style.display = "none";
      if (!state.active || !state.drop) return;
      suppressNextClick = true;
      const { target, before } = state.drop;
      if (target.parentElement && state.el !== target) {
        target.parentElement.insertBefore(state.el, before ? target : target.nextElementSibling);
        selectElement(state.el);
        window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
      }
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!pickActive || isOverlayNode(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      const stack = document
        .elementsFromPoint(e.clientX, e.clientY)
        .filter((el) => !isOverlayNode(el) && el !== document.documentElement && el !== document.body);
      if (stack.length === 0) return;
      const sameSpot =
        lastClickPoint &&
        Math.hypot(e.clientX - lastClickPoint.x, e.clientY - lastClickPoint.y) <= 4 &&
        lastStack.length > 1;
      if (sameSpot && (e.altKey || stack[0] === selectedEl)) {
        lastStackIndex = (lastStackIndex + 1) % lastStack.length;
        selectElement(lastStack[lastStackIndex]);
        return;
      }
      lastClickPoint = { x: e.clientX, y: e.clientY };
      lastStack = stack;
      lastStackIndex = e.altKey && stack.length > 1 ? 1 : 0;
      selectElement(stack[lastStackIndex]);
    },
    true
  );

  window.addEventListener("keydown", (e) => {
    if (!pickActive || !selectedEl) return;
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || document.activeElement?.isContentEditable) return;
    if (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key === "ArrowUp")) {
      e.preventDefault();
      navigateSelection("parent");
    } else if ((e.metaKey || e.ctrlKey) && e.key === "ArrowDown") {
      e.preventDefault();
      navigateSelection("child");
    } else if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowUp")) {
      e.preventDefault();
      reorderSelected("up");
    } else if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowDown")) {
      e.preventDefault();
      reorderSelected("down");
    } else if (!e.altKey && !e.metaKey && !e.ctrlKey && e.key === "ArrowLeft") {
      e.preventDefault();
      navigateSelection("prev");
    } else if (!e.altKey && !e.metaKey && !e.ctrlKey && e.key === "ArrowRight") {
      e.preventDefault();
      navigateSelection("next");
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (selectedEl) positionBox(selectedBox, selectedEl);
      if (hoverEl && pickActive) positionBox(hoverBox, hoverEl);
    },
    true
  );

  window.addEventListener("resize", () => {
    if (selectedEl) positionBox(selectedBox, selectedEl);
  });

  window.addEventListener("message", (event) => {
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "liveui:set-mode") {
      pickActive = Boolean(msg.pickActive);
      if (!pickActive) {
        hoverBox.style.display = "none";
        dropLine.style.display = "none";
      }
    } else if (msg.type === "liveui:navigate" && msg.direction) {
      navigateSelection(msg.direction);
    } else if (msg.type === "liveui:hover-selector") {
      const el = msg.selector ? document.querySelector(msg.selector) : null;
      if (el) positionBox(hoverBox, el);
      else hoverBox.style.display = "none";
    } else if (msg.type === "liveui:get-layers") {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
    } else if (msg.type === "liveui:run-checks") {
      const issues = [];
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const isHidden = (el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return true;
        if (el.classList?.contains("sr-only")) return true;
        const r = el.getBoundingClientRect();
        return r.width <= 1 && r.height <= 1;
      };
      const addIssue = (kind, message, el) => {
        if (issues.length >= 20) return;
        const tag = el.tagName.toLowerCase();
        const label = el.id ? tag + "#" + el.id : tag;
        issues.push({ id: "chk-" + issues.length, kind, message, label, selector: uniqueSelector(el) });
      };
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        if (issues.length >= 20) break;
        if (isOverlayNode(el) || isHidden(el)) continue;
        const r = el.getBoundingClientRect();
        const tag = el.tagName.toLowerCase();
        if (r.right > vw + 4 && r.width < vw * 1.5 && el.children.length === 0) {
          addIssue("overflow", "Overflows right edge (" + Math.round(r.right - vw) + "px)", el);
        }
        if (tag === "img" && el.complete && el.naturalWidth === 0) {
          addIssue("image", "Broken image failed to load", el);
        }
        if ((tag === "button" || tag === "a") && (r.width < 32 || r.height < 28)) {
          addIssue("tap-target", "Small tap target (" + Math.round(r.width) + "x" + Math.round(r.height) + "px)", el);
        }
        const cs = getComputedStyle(el);
        if (cs.overflowX === "hidden" && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 4 && el.children.length === 0) {
          addIssue("clipped", "Text clipped horizontally", el);
        }
      }
      window.parent.postMessage({ type: "liveui:checks-result", issues }, "*");
    } else if (msg.type === "liveui:select-selector" && msg.selector) {
      const el = document.querySelector(msg.selector);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        selectElement(el);
      }
    } else if (msg.type === "liveui:apply-dom" && msg.selector) {
      const el = document.querySelector(msg.selector);
      if (!el) return;
      if (msg.css && typeof msg.css === "object") {
        let targets = [el];
        if (msg.applyToSimilar && el.parentElement) {
          const tag = el.tagName.toLowerCase();
          const firstCls =
            typeof el.className === "string"
              ? el.className.trim().split(/\\s+/).filter(Boolean)[0] || ""
              : "";
          targets = Array.from(el.parentElement.children).filter((child) => {
            if (isOverlayNode(child) || child.tagName.toLowerCase() !== tag) return false;
            if (!firstCls) return true;
            return typeof child.className === "string" && child.className.split(/\\s+/).includes(firstCls);
          });
        }
        for (const target of targets) {
          for (const [k, v] of Object.entries(msg.css)) {
            target.style[k] = v;
          }
        }
      }
      if (typeof msg.text === "string") {
        el.textContent = msg.text;
      }
      if (msg.reorder === "up" && el.previousElementSibling && el.parentElement) {
        el.parentElement.insertBefore(el, el.previousElementSibling);
      } else if (msg.reorder === "down" && el.nextElementSibling && el.parentElement) {
        el.parentElement.insertBefore(el.nextElementSibling, el);
      }
      positionBox(selectedBox, el);
      window.parent.postMessage({ type: "liveui:selected", element: serializeElement(el) }, "*");
    }
  });

  const notifyReady = () => {
    ensureOverlays();
    window.parent.postMessage({ type: "liveui:ready", layers: collectLayers() }, "*");
  };
  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(notifyReady, 150);
  } else {
    window.addEventListener("DOMContentLoaded", () => setTimeout(notifyReady, 150), { once: true });
  }
  window.addEventListener("load", () => {
    setTimeout(() => {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
    }, 150);
  });
  let mutationTimer = null;
  const observer = new MutationObserver(() => {
    if (mutationTimer) clearTimeout(mutationTimer);
    mutationTimer = setTimeout(() => {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
    }, 400);
  });
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
</script>`;
}

function injectBridgeIntoHtml(html: string): string {
  const script = buildBridgeScript();
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${script}</body>`);
  }
  return `${html}${script}`;
}

interface OriginProxyEntry {
  readonly server: http.Server;
  readonly port: number;
  readonly targetOrigin: URL;
}

async function waitForTargetReady(target: URL, maxWaitMs = 1500): Promise<void> {
  const deadline = Date.now() + maxWaitMs;
  const clientModule = target.protocol === "https:" ? https : http;
  const targetPort = target.port
    ? Number.parseInt(target.port, 10)
    : target.protocol === "https:"
      ? 443
      : 80;

  while (Date.now() < deadline) {
    const ok = await new Promise<boolean>((resolve) => {
      const req = clientModule.request(
        {
          hostname: target.hostname,
          port: targetPort,
          path: target.pathname || "/",
          method: "HEAD",
          timeout: 350,
        },
        (res) => {
          res.resume();
          resolve(true);
        },
      );
      req.on("error", () => resolve(false));
      req.on("timeout", () => {
        req.destroy();
        resolve(false);
      });
      req.end();
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 150));
  }
}

function buildPlaygroundHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LiveUI Playground</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
      background: #fafafa;
      color: #111827;
      line-height: 1.5;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1040px;
      margin: 0 auto;
      padding: 20px 28px;
      border-bottom: 1px solid #e5e7eb;
    }
    .brand { font-weight: 700; font-size: 16px; letter-spacing: -0.02em; }
    .nav-links { display: flex; gap: 22px; font-size: 14px; color: #4b5563; }
    .nav-cta {
      background: #111827;
      color: #ffffff;
      border: none;
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .hero {
      max-width: 1040px;
      margin: 0 auto;
      padding: 64px 28px 48px;
      text-align: center;
    }
    .pill {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      background: #eef2ff;
      color: #4338ca;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 18px;
    }
    .hero h1 {
      margin: 0 auto 16px;
      max-width: 680px;
      font-size: 44px;
      line-height: 1.1;
      letter-spacing: -0.03em;
      font-weight: 700;
    }
    .hero p {
      margin: 0 auto 28px;
      max-width: 540px;
      font-size: 16px;
      color: #4b5563;
    }
    .actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    .btn-primary {
      background: #4f46e5;
      color: #ffffff;
      border: none;
      padding: 11px 20px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-secondary {
      background: #ffffff;
      color: #111827;
      border: 1px solid #d1d5db;
      padding: 11px 20px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .grid {
      max-width: 1040px;
      margin: 0 auto;
      padding: 20px 28px 56px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 22px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .card-tag {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #4f46e5;
      margin-bottom: 8px;
    }
    .card h3 { margin: 0 0 8px; font-size: 17px; letter-spacing: -0.01em; }
    .card p { margin: 0; font-size: 14px; color: #6b7280; }
    .banner {
      max-width: 984px;
      margin: 0 auto 56px;
      padding: 28px 32px;
      border-radius: 16px;
      background: #111827;
      color: #f9fafb;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    .banner h2 { margin: 0 0 6px; font-size: 20px; }
    .banner p { margin: 0; font-size: 14px; color: #9ca3af; }
    .banner button {
      background: #ffffff;
      color: #111827;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
    }
    @media (max-width: 720px) {
      .grid { grid-template-columns: 1fr; }
      .hero h1 { font-size: 32px; }
      .banner { flex-direction: column; align-items: flex-start; }
    }
  </style>
</head>
<body>
  <header class="nav">
    <div class="brand">Malleable Studio</div>
    <nav class="nav-links">
      <span>Principles</span>
      <span>Prototypes</span>
      <span>Playground</span>
    </nav>
    <button class="nav-cta" type="button">Try Live Edit</button>
  </header>

  <main>
    <section class="hero">
      <div class="pill">LiveUI Built-in Playground · Safe Demo Canvas</div>
      <h1>Shape your tools directly on the screen.</h1>
      <p>Click any heading, card, or button here to inspect styles, drag blocks to reorder, or test new LiveUI features you build — without touching your real codebase.</p>
      <div class="actions">
        <button class="btn-primary" type="button">Inspect This Button</button>
        <button class="btn-secondary" type="button">Secondary Action</button>
      </div>
    </section>

    <section class="grid">
      <article class="card">
        <span class="card-tag">01 · Gentle Slope</span>
        <h3>Direct Manipulation</h3>
        <p>Drag padding, adjust typography, and tweak colors with instant visual feedback instead of guessing in text.</p>
      </article>
      <article class="card">
        <span class="card-tag">02 · Tools, Not Apps</span>
        <h3>Composable Surfaces</h3>
        <p>Mix your own inspector controls, rulers, and checks directly into the workspace you already use.</p>
      </article>
      <article class="card">
        <span class="card-tag">03 · Safe Sandbox</span>
        <h3>Zero Risk Experiments</h3>
        <p>Customize LiveUI itself from the Side Chat and test your new controls right here before using them on production apps.</p>
      </article>
    </section>

    <section class="banner">
      <div>
        <h2>Ready to customize LiveUI?</h2>
        <p>Click Customize in the top-right pill to add new controls to this inspector live.</p>
      </div>
      <button type="button">Get Started</button>
    </section>
  </main>
</body>
</html>`;
}

export class LivePreviewProxy {
  private readonly proxiesByOrigin = new Map<string, OriginProxyEntry>();
  private playgroundServer: { readonly server: http.Server; readonly port: number } | null = null;

  async ensurePlaygroundUrl(): Promise<string> {
    if (this.playgroundServer) {
      return `http://127.0.0.1:${this.playgroundServer.port}/`;
    }
    const html = injectBridgeIntoHtml(buildPlaygroundHtml());
    const server = http.createServer((_req, res) => {
      const buf = Buffer.from(html, "utf8");
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "content-length": String(buf.length),
        "cache-control": "no-store",
      });
      res.end(buf);
    });
    const port = await new Promise<number>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        resolve(typeof addr === "object" && addr ? addr.port : 0);
      });
    });
    this.playgroundServer = { server, port };
    return `http://127.0.0.1:${port}/`;
  }

  async ensureProxyFor(rawTargetUrl: string): Promise<string> {
    const parsed = new URL(rawTargetUrl);
    const originKey = parsed.origin.toLowerCase();
    const suffix = `${parsed.pathname === "/" ? "" : parsed.pathname}${parsed.search}${parsed.hash}`;

    const existing = this.proxiesByOrigin.get(originKey);
    if (existing) {
      await waitForTargetReady(parsed, 600);
      return `http://127.0.0.1:${existing.port}${suffix}`;
    }

    const targetOrigin = new URL(parsed.origin);
    const targetPort = targetOrigin.port
      ? Number.parseInt(targetOrigin.port, 10)
      : targetOrigin.protocol === "https:"
        ? 443
        : 80;
    const clientModule = targetOrigin.protocol === "https:" ? https : http;

    const server = http.createServer((req, res) => {
      const headers: Record<string, string | string[] | undefined> = {
        ...req.headers,
        host: targetOrigin.host,
      };
      delete headers["accept-encoding"];

      const proxyReq = clientModule.request(
        {
          hostname: targetOrigin.hostname,
          port: targetPort,
          path: req.url || "/",
          method: req.method,
          headers,
        },
        (proxyRes) => {
          const outHeaders: Record<string, string | string[] | undefined> = { ...proxyRes.headers };
          delete outHeaders["x-frame-options"];
          delete outHeaders["content-security-policy"];
          delete outHeaders["content-security-policy-report-only"];

          const contentType = String(proxyRes.headers["content-type"] ?? "");
          if (!contentType.includes("text/html")) {
            res.writeHead(proxyRes.statusCode ?? 200, outHeaders);
            proxyRes.pipe(res);
            return;
          }

          const chunks: Buffer[] = [];
          proxyRes.on("data", (chunk: Buffer) => chunks.push(chunk));
          proxyRes.on("end", () => {
            const raw = Buffer.concat(chunks);
            const encoding = String(proxyRes.headers["content-encoding"] ?? "").toLowerCase();
            let decoded: Buffer = raw;
            try {
              if (encoding === "gzip") decoded = zlib.gunzipSync(raw);
              else if (encoding === "deflate") decoded = zlib.inflateSync(raw);
              else if (encoding === "br") decoded = zlib.brotliDecompressSync(raw);
            } catch {
              decoded = raw;
            }
            const injected = injectBridgeIntoHtml(decoded.toString("utf8"));
            const outBuf = Buffer.from(injected, "utf8");
            delete outHeaders["content-encoding"];
            outHeaders["content-length"] = String(outBuf.length);
            res.writeHead(proxyRes.statusCode ?? 200, outHeaders);
            res.end(outBuf);
          });
        },
      );

      proxyReq.on("error", (err) => {
        if (!res.headersSent) {
          res.writeHead(502, { "content-type": "text/plain" });
        }
        res.end(`LiveUI proxy error: ${err.message}`);
      });

      req.pipe(proxyReq);
    });

    server.on("upgrade", (req, socket, head) => {
      const upstream = net.connect(targetPort, targetOrigin.hostname, () => {
        const reqHeaders = Object.entries(req.headers)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : (v ?? "")}`)
          .join("\r\n");
        upstream.write(`${req.method ?? "GET"} ${req.url ?? "/"} HTTP/1.1\r\n${reqHeaders}\r\n\r\n`);
        if (head.length > 0) upstream.write(head);
        socket.pipe(upstream);
        upstream.pipe(socket);
      });
      upstream.on("error", () => socket.destroy());
      socket.on("error", () => upstream.destroy());
    });

    const port = await new Promise<number>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        resolve(typeof addr === "object" && addr ? addr.port : 0);
      });
    });

    this.proxiesByOrigin.set(originKey, { server, port, targetOrigin });
    await waitForTargetReady(parsed, 1500);
    return `http://127.0.0.1:${port}${suffix}`;
  }

  close(): void {
    for (const entry of this.proxiesByOrigin.values()) {
      entry.server.close();
    }
    this.proxiesByOrigin.clear();
    if (this.playgroundServer) {
      this.playgroundServer.server.close();
      this.playgroundServer = null;
    }
  }
}
