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

  const selectedBadge = document.createElement("span");
  Object.assign(selectedBadge.style, {
    position: "absolute",
    top: "-20px",
    left: "-1px",
    background: "#6366f1",
    color: "#ffffff",
    fontSize: "10px",
    fontWeight: "600",
    fontFamily: "ui-sans-serif, system-ui, sans-serif",
    padding: "2px 6px",
    borderRadius: "4px",
    whiteSpace: "nowrap",
    lineHeight: "14px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
  });
  selectedBox.appendChild(selectedBadge);

  const ensureOverlays = () => {
    const host = document.documentElement || document.body;
    if (!host) return;
    if (!overlayRoot.parentNode) host.appendChild(overlayRoot);
    if (!hoverBox.parentNode) overlayRoot.appendChild(hoverBox);
    if (!selectedBox.parentNode) overlayRoot.appendChild(selectedBox);
  };

  const isOverlayNode = (el) => {
    return !el || (el.closest && el.closest("[data-liveui-overlay]"));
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
    box.style.display = "block";
    box.style.left = (r.left - rootRect.left) * scaleX + "px";
    box.style.top = (r.top - rootRect.top) * scaleY + "px";
    box.style.width = r.width * scaleX + "px";
    box.style.height = r.height * scaleY + "px";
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
    return {
      selector: uniqueSelector(el),
      tagName,
      label,
      componentName,
      source,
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
    selectedBadge.textContent = serialized?.label || el.tagName.toLowerCase();
    positionBox(selectedBox, el);
    window.parent.postMessage({ type: "liveui:selected", element: serialized }, "*");
  };

  document.addEventListener(
    "mousemove",
    (e) => {
      if (!pickActive) {
        hoverBox.style.display = "none";
        return;
      }
      ensureOverlays();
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
    "click",
    (e) => {
      if (!pickActive) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || isOverlayNode(target)) return;
      e.preventDefault();
      e.stopPropagation();
      selectElement(target);
    },
    true
  );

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
      if (!pickActive) hoverBox.style.display = "none";
    } else if (msg.type === "liveui:get-layers") {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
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
        for (const [k, v] of Object.entries(msg.css)) {
          el.style[k] = v;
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

export class LivePreviewProxy {
  private server: http.Server | null = null;
  private proxyPort: number | null = null;
  private targetUrl: URL | null = null;

  async ensureProxyFor(rawTargetUrl: string): Promise<string> {
    const parsed = new URL(rawTargetUrl);
    this.targetUrl = parsed;
    if (this.server && this.proxyPort) {
      return `http://127.0.0.1:${this.proxyPort}${parsed.pathname === "/" ? "" : parsed.pathname}${parsed.search}`;
    }

    this.server = http.createServer((req, res) => {
      const target = this.targetUrl;
      if (!target) {
        res.writeHead(502);
        res.end("No LiveUI target configured");
        return;
      }

      const clientModule = target.protocol === "https:" ? https : http;
      const targetPort = target.port
        ? Number.parseInt(target.port, 10)
        : target.protocol === "https:"
          ? 443
          : 80;
      const headers: Record<string, string | string[] | undefined> = {
        ...req.headers,
        host: target.host,
      };
      delete headers["accept-encoding"];

      const proxyReq = clientModule.request(
        {
          hostname: target.hostname,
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

    this.server.on("upgrade", (req, socket, head) => {
      const target = this.targetUrl;
      if (!target) {
        socket.destroy();
        return;
      }
      const targetPort = target.port
        ? Number.parseInt(target.port, 10)
        : target.protocol === "https:"
          ? 443
          : 80;
      const upstream = net.connect(targetPort, target.hostname, () => {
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

    await new Promise<void>((resolve) => {
      this.server!.listen(0, "127.0.0.1", () => {
        const addr = this.server!.address();
        this.proxyPort = typeof addr === "object" && addr ? addr.port : null;
        resolve();
      });
    });

    return `http://127.0.0.1:${this.proxyPort}${parsed.pathname === "/" ? "" : parsed.pathname}${parsed.search}`;
  }

  close(): void {
    if (this.server) {
      this.server.close();
      this.server = null;
      this.proxyPort = null;
    }
  }
}
