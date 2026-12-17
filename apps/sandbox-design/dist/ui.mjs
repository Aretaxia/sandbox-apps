// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
t(), t().Component, t().Fragment, t().Suspense;
var n = (...e) => t().createContext(...e), r = (...e) => t().forwardRef(...e), i = (...e) => t().useCallback(...e), a = (...e) => t().useEffect(...e), o = (...e) => t().useEffectEvent(...e), s = (...e) => t().useImperativeHandle(...e), c = (...e) => t().useRef(...e), l = (...e) => t().useState(...e), u = (...e) => t().useSyncExternalStore(...e), d = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime, f = d().Fragment, p = (...e) => d().jsx(...e), m = (...e) => d().jsxs(...e), h = null;
function g(e) {
	h = e;
}
function _() {
	if (!h) throw Error("Design extension SDK is not initialized.");
	return h;
}
function v(...e) {
	return h?.ui?.cn ? h.ui.cn(...e) : e.filter(Boolean).join(" ");
}
typeof navigator < "u" && navigator.userAgent.toLowerCase().includes("electron");
function y({ className: e, variant: t = "outline", size: n = "default", children: r, ...i }) {
	return /* @__PURE__ */ p("button", {
		type: "button",
		className: v("inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50", n === "xs" ? "h-6 px-2 text-xs" : n === "sm" ? "h-7 px-2.5 text-xs" : n === "icon" ? "size-8" : n === "icon-xs" ? "size-6" : "h-8 px-3 text-xs", t === "default" ? "bg-primary text-primary-foreground hover:bg-primary/90" : t === "ghost" ? "hover:bg-accent hover:text-accent-foreground" : t === "secondary" ? "bg-secondary text-secondary-foreground hover:bg-secondary/80" : "border border-border bg-background text-foreground hover:bg-accent", e),
		...i,
		children: r
	});
}
function b({ render: e, label: t, children: n }) {
	let r = e.props ?? {};
	return {
		...e,
		props: {
			...r,
			...t ? { title: t } : {},
			children: n ?? r.children
		}
	};
}
n({
	open: !1,
	setOpen: () => {}
});
function x({ title: e = "Design Mode", onBackToBuild: t }) {
	return /* @__PURE__ */ m("div", {
		className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3",
		children: [/* @__PURE__ */ p("span", {
			className: "text-xs font-semibold text-foreground",
			children: e
		}), /* @__PURE__ */ p("button", {
			type: "button",
			onClick: () => {
				t ? t() : h?.setWorkspaceMode("code");
			},
			className: "cursor-pointer rounded-md border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground",
			children: "Build"
		})]
	});
}
function S() {
	return u((e) => h?.workspace.subscribeScope(e) ?? (() => {}), () => h?.workspace.getActiveScope() ?? {
		environmentId: null,
		projectId: null,
		threadId: null,
		workspaceRoot: null
	}, () => ({
		environmentId: null,
		projectId: null,
		threadId: null,
		workspaceRoot: null
	}));
}
async function C(e, t) {
	if (!h) throw Error("Design extension SDK is not initialized.");
	return await h.http.fetch(e, t);
}
// src/ui/DesignSurfaceOverlay.tsx
var w = {
	hoverBox: null,
	selectedBox: null,
	selectedElement: null,
	tabId: null
}, T = /* @__PURE__ */ new Set();
function E(e) {
	if (w.tabId !== e) {
		w = {
			...w,
			tabId: e
		};
		for (let e of T) e();
	}
}
function D() {
	return u((e) => (T.add(e), () => T.delete(e)), () => w, () => w);
}
function O({ clientToPage: e, pageToDisplay: t, sendWheel: n }) {
	let r = S(), i = D(), a = (t) => {
		let n = e(t.clientX, t.clientY);
		n && r.threadId && i.tabId && C("/pick", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				threadId: r.threadId,
				tabId: i.tabId,
				x: n.x,
				y: n.y
			})
		}).then((e) => e.ok ? e.json() : null).then((e) => {
			if (e?.element?.rect) {
				w = {
					...w,
					selectedBox: {
						...e.element.rect,
						label: e.element.tagName ?? null
					},
					selectedElement: e.element
				};
				for (let e of T) e();
			}
		}).catch(() => void 0);
	}, o = i.selectedBox ? t(i.selectedBox) : null, s = i.hoverBox ? t(i.hoverBox) : null;
	return /* @__PURE__ */ m("div", {
		onClick: a,
		onWheel: (t) => {
			let r = e(t.clientX, t.clientY);
			r && n(t.deltaX, t.deltaY, r.x, r.y);
		},
		className: "absolute inset-0 cursor-crosshair",
		children: [s ? /* @__PURE__ */ p("div", {
			className: "pointer-events-none absolute border border-primary/60 bg-primary/5",
			style: {
				left: s.left,
				top: s.top,
				width: s.width,
				height: s.height
			}
		}) : null, o ? /* @__PURE__ */ p("div", {
			className: "pointer-events-none absolute border-2 border-primary bg-primary/10",
			style: {
				left: o.left,
				top: o.top,
				width: o.width,
				height: o.height
			},
			children: i.selectedBox?.label ? /* @__PURE__ */ p("span", {
				className: "absolute -top-5 left-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground",
				children: i.selectedBox.label
			}) : null
		}) : null]
	});
}
// src/ui/gtShim.tsx
function k({ children: e }) {
	return /* @__PURE__ */ p(f, { children: e });
}
function ee(e) {
	return e;
}
function A(e) {
	return e;
}
function te() {
	return (e, ...t) => e.reduce((e, n, r) => e + n + (r < t.length ? String(t[r]) : ""), "");
}
// node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.production.js
var j = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.forward_ref"), r = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, i = Object.assign, a = {};
	function o(e, t, n) {
		this.props = e, this.context = t, this.refs = a, this.updater = n || r;
	}
	o.prototype.isReactComponent = {}, o.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, o.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function s() {}
	s.prototype = o.prototype;
	function c(e, t, n) {
		this.props = e, this.context = t, this.refs = a, this.updater = n || r;
	}
	var l = c.prototype = new s();
	l.constructor = c, i(l, o.prototype), l.isPureReactComponent = !0, Array.isArray;
	var u = Object.prototype.hasOwnProperty;
	function d(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) u.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return d(e, a, i);
	}, e.forwardRef = function(e) {
		return {
			$$typeof: n,
			render: e
		};
	};
})), ne = /* @__PURE__ */ e(((e, t) => {
	t.exports = j();
})), M = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), re = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), ie = (e) => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) => n ? n.toUpperCase() : t.toLowerCase()), ae = (e) => {
	let t = ie(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, oe = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
}, N = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
	return !1;
}, P = ne(), F = (0, P.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, P.createElement)("svg", {
	ref: c,
	...oe,
	width: t,
	height: t,
	stroke: e,
	strokeWidth: r ? Number(n) * 24 / Number(t) : n,
	className: M("lucide", i),
	...!a && !N(s) && { "aria-hidden": "true" },
	...s
}, [...o.map(([e, t]) => (0, P.createElement)(e, t)), ...Array.isArray(a) ? a : [a]])), I = (e, t) => {
	let n = (0, P.forwardRef)(({ className: n, ...r }, i) => (0, P.createElement)(F, {
		ref: i,
		iconNode: t,
		className: M(`lucide-${re(ae(e))}`, `lucide-${e}`, n),
		...r
	}));
	return n.displayName = ae(e), n;
}, se = I("bot", [
	["path", {
		d: "M12 8V4H8",
		key: "hb8ula"
	}],
	["rect", {
		width: "16",
		height: "12",
		x: "4",
		y: "8",
		rx: "2",
		key: "enze0r"
	}],
	["path", {
		d: "M2 14h2",
		key: "vft8re"
	}],
	["path", {
		d: "M20 14h2",
		key: "4cs60a"
	}],
	["path", {
		d: "M15 13v2",
		key: "1xurst"
	}],
	["path", {
		d: "M9 13v2",
		key: "rq6x2g"
	}]
]), ce = I("chevron-up", [["path", {
	d: "m18 15-6-6-6 6",
	key: "153udz"
}]]), le = I("circle", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}]]), ue = I("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]), de = I("frame", [
	["line", {
		x1: "22",
		x2: "2",
		y1: "6",
		y2: "6",
		key: "15w7dq"
	}],
	["line", {
		x1: "22",
		x2: "2",
		y1: "18",
		y2: "18",
		key: "1ip48p"
	}],
	["line", {
		x1: "6",
		x2: "6",
		y1: "2",
		y2: "22",
		key: "a2lnyx"
	}],
	["line", {
		x1: "18",
		x2: "18",
		y1: "2",
		y2: "22",
		key: "8vb6jd"
	}]
]), fe = I("hand", [
	["path", {
		d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",
		key: "1fvzgz"
	}],
	["path", {
		d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",
		key: "1kc0my"
	}],
	["path", {
		d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",
		key: "10h0bg"
	}],
	["path", {
		d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
		key: "1s1gnw"
	}]
]), pe = I("image-plus", [
	["path", {
		d: "M16 5h6",
		key: "1vod17"
	}],
	["path", {
		d: "M19 2v6",
		key: "4bpg5p"
	}],
	["path", {
		d: "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",
		key: "1ue2ih"
	}],
	["path", {
		d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
		key: "1xmnt7"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2",
		key: "af1f0g"
	}]
]), me = I("maximize-2", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "m21 3-7 7",
		key: "1l2asr"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M9 21H3v-6",
		key: "wtvkvv"
	}]
]), he = I("minus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}]]), ge = I("mouse-pointer-2", [["path", {
	d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
	key: "edeuup"
}]]), _e = I("paint-bucket", [
	["path", {
		d: "M11 7 6 2",
		key: "1jwth8"
	}],
	["path", {
		d: "M18.992 12H2.041",
		key: "xw1gg"
	}],
	["path", {
		d: "M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595",
		key: "1nkol4"
	}],
	["path", {
		d: "m8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33",
		key: "1nk1rd"
	}]
]), ve = I("rectangle-horizontal", [["rect", {
	width: "20",
	height: "12",
	x: "2",
	y: "6",
	rx: "2",
	key: "9lu3g6"
}]]), ye = I("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]), be = I("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]), xe = I("type", [
	["path", {
		d: "M12 4v16",
		key: "1654pz"
	}],
	["path", {
		d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2",
		key: "e0r10z"
	}],
	["path", {
		d: "M9 20h6",
		key: "s66wpe"
	}]
]);
// src/ui/DesignToolRail.tsx
function Se(e) {
	if (!(e instanceof HTMLElement)) return !1;
	if (e.isContentEditable) return !0;
	let t = e.tagName;
	return t === "INPUT" || t === "TEXTAREA" || t === "SELECT";
}
function Ce({ orientation: e = "horizontal", activeTool: t, onSelectTool: n, onInsertText: r, onInsertShape: i, onInsertImage: s, onSelectBackground: u, hasSelection: d = !1, onDeleteSelected: f, onExportPng: h, onFitCanvas: g, onNewArtboard: _, onAskAgent: y }) {
	let x = e === "vertical", S = x ? "right" : "top", C = te(), w = c(null), [T, E] = l(!1), D = o((e) => {
		if (!(e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) && !Se(e.target)) switch (e.key.toLowerCase()) {
			case "v":
				e.preventDefault(), E(!1), n("select");
				break;
			case "h":
				e.preventDefault(), E(!1), n("hand");
				break;
			case "t":
				e.preventDefault(), E(!1), n("text"), r();
				break;
			case "r":
				e.preventDefault(), E(!1), n("shape"), i("shape-rect");
				break;
			case "i":
				e.preventDefault(), w.current?.click();
				break;
			case "b":
				e.preventDefault(), n("background"), u();
				break;
			case "e":
				e.preventDefault(), h();
				break;
			case "z": e.preventDefault(), g();
		}
	});
	a(() => (window.addEventListener("keydown", D), () => window.removeEventListener("keydown", D)), []);
	let O = (e) => {
		let t = e.currentTarget.files?.[0];
		if (e.currentTarget.value = "", !t) return;
		let r = new FileReader();
		r.onload = () => {
			typeof r.result == "string" && (n("image"), s(r.result));
		}, r.readAsDataURL(t);
	}, ee = (e) => {
		switch (e !== "shape" && E(!1), e) {
			case "select":
				n("select");
				break;
			case "hand":
				n("hand");
				break;
			case "text":
				n("text"), r();
				break;
			case "shape":
				n("shape"), E((e) => !e);
				break;
			case "image":
				w.current?.click();
				break;
			case "background": n("background"), u();
		}
	}, A = [
		{
			id: "shape-rect",
			label: C`Rectangle`,
			icon: ye
		},
		{
			id: "shape-circle",
			label: C`Circle`,
			icon: le
		},
		{
			id: "shape-pill",
			label: C`Pill`,
			icon: ve
		},
		{
			id: "shape-line",
			label: C`Line`,
			icon: he
		}
	], j = [
		{
			id: "select",
			keyLabel: "V",
			label: C`Select & Move`,
			icon: ge
		},
		{
			id: "hand",
			keyLabel: C`H / Space`,
			label: C`Hand / Pan`,
			icon: fe
		},
		{
			id: "text",
			keyLabel: "T",
			label: C`Add Text`,
			icon: xe
		},
		{
			id: "shape",
			keyLabel: "R",
			label: C`Add Shape`,
			icon: ye
		},
		{
			id: "image",
			keyLabel: "I",
			label: C`Insert Image`,
			icon: pe
		},
		{
			id: "background",
			keyLabel: "B",
			label: C`Canvas Background`,
			icon: _e
		}
	];
	return /* @__PURE__ */ m("aside", {
		"data-sandbox-tool-rail": !0,
		"aria-label": C`Canvas tools`,
		className: v("pointer-events-auto relative z-30 flex items-center gap-0.5 rounded-xl border border-border/60 bg-popover/90 shadow-md backdrop-blur-md", x ? "flex-col px-1 py-1.5" : "px-1 py-1"),
		children: [
			/* @__PURE__ */ p("input", {
				ref: w,
				type: "file",
				accept: "image/*",
				className: "hidden",
				onChange: O
			}),
			T ? /* @__PURE__ */ p("div", {
				"data-sandbox-shape-menu": !0,
				className: v("absolute z-50 flex items-center gap-0.5 rounded-xl border border-border/60 bg-popover/95 p-1 shadow-lg backdrop-blur-md", x ? "left-full top-20 ml-2 flex-col items-stretch" : "bottom-full left-1/2 mb-2 -translate-x-1/2"),
				children: A.map((e) => /* @__PURE__ */ m("button", {
					type: "button",
					onClick: () => {
						E(!1), n("select"), i(e.id);
					},
					className: "flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-2xs font-medium text-foreground transition-colors hover:bg-muted/70",
					children: [/* @__PURE__ */ p(e.icon, { className: "size-3.5 text-muted-foreground" }), /* @__PURE__ */ p("span", { children: e.label })]
				}, e.id))
			}) : null,
			/* @__PURE__ */ m("div", {
				className: v("flex items-center gap-0.5", x && "flex-col"),
				children: [j.map((e) => {
					let n = e.icon, r = t === e.id;
					return /* @__PURE__ */ m(b, {
						side: S,
						label: /* @__PURE__ */ m("span", { children: [
							e.label,
							" ",
							/* @__PURE__ */ p("span", {
								className: "ml-1 font-mono opacity-70",
								children: e.keyLabel
							})
						] }),
						render: /* @__PURE__ */ p("button", {
							type: "button",
							"aria-label": e.label,
							"aria-pressed": r,
							onClick: () => ee(e.id),
							className: v("relative flex cursor-pointer items-center justify-center gap-0.5 rounded-lg transition-colors", e.id === "shape" && !x ? "h-7 px-1.5" : "size-7", r ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground")
						}),
						children: [/* @__PURE__ */ p(n, { className: "size-3.5" }), e.id === "shape" && !x ? /* @__PURE__ */ p(ce, { className: "size-2.5 opacity-65" }) : null]
					}, e.id);
				}), f ? /* @__PURE__ */ p(b, {
					side: S,
					label: /* @__PURE__ */ p(k, { children: "Delete selected" }),
					render: /* @__PURE__ */ p("button", {
						type: "button",
						"aria-label": C`Delete selected`,
						disabled: !d,
						onClick: f,
						className: v("flex size-7 items-center justify-center rounded-lg transition-colors", d ? "cursor-pointer text-muted-foreground hover:bg-destructive/15 hover:text-destructive" : "cursor-not-allowed text-muted-foreground/35")
					}),
					children: /* @__PURE__ */ p(be, { className: "size-3.5" })
				}) : null]
			}),
			/* @__PURE__ */ m("div", {
				className: v("flex items-center gap-0.5 border-border/50", x ? "mt-0.5 flex-col border-t pt-1" : "ml-0.5 border-l pl-1"),
				children: [
					_ ? /* @__PURE__ */ p(b, {
						side: S,
						label: /* @__PURE__ */ p(k, { children: "New Artboard" }),
						render: /* @__PURE__ */ p("button", {
							type: "button",
							"aria-label": C`New Artboard`,
							onClick: _,
							className: "flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
						}),
						children: /* @__PURE__ */ p(de, { className: "size-3.5" })
					}) : null,
					y ? /* @__PURE__ */ p(b, {
						side: S,
						label: /* @__PURE__ */ p(k, { children: "Ask Agent" }),
						render: /* @__PURE__ */ p("button", {
							type: "button",
							"aria-label": C`Ask Agent`,
							onClick: y,
							className: "flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
						}),
						children: /* @__PURE__ */ p(se, { className: "size-3.5" })
					}) : null,
					/* @__PURE__ */ p(b, {
						side: S,
						label: /* @__PURE__ */ m("span", { children: [
							/* @__PURE__ */ p(k, { children: "Export PNG" }),
							" ",
							/* @__PURE__ */ p("span", {
								className: "ml-1 font-mono opacity-70",
								children: "E"
							})
						] }),
						render: /* @__PURE__ */ p("button", {
							type: "button",
							"aria-label": C`Export PNG`,
							onClick: h,
							className: "flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
						}),
						children: /* @__PURE__ */ p(ue, { className: "size-3.5" })
					}),
					/* @__PURE__ */ p(b, {
						side: S,
						label: /* @__PURE__ */ m("span", { children: [
							/* @__PURE__ */ p(k, { children: "Fit Canvas" }),
							" ",
							/* @__PURE__ */ p("span", {
								className: "ml-1 font-mono opacity-70",
								children: "Z"
							})
						] }),
						render: /* @__PURE__ */ p("button", {
							type: "button",
							"aria-label": C`Fit Canvas`,
							onClick: g,
							className: "flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
						}),
						children: /* @__PURE__ */ p(me, { className: "size-3.5" })
					})
				]
			})
		]
	});
}
// node_modules/.pnpm/fabric@7.4.0/node_modules/fabric/dist/index.min.mjs
var we = Object.defineProperty, Te = (e, t) => {
	let n = {};
	for (var r in e) we(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || we(n, Symbol.toStringTag, { value: "Module" }), n;
};
function Ee(e) {
	return Ee = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Ee(e);
}
function De(e) {
	var t = function(e, t) {
		if (Ee(e) != "object" || !e) return e;
		var n = e[Symbol.toPrimitive];
		if (n !== void 0) {
			var r = n.call(e, t);
			if (Ee(r) != "object") return r;
			throw TypeError("@@toPrimitive must return a primitive value.");
		}
		return String(e);
	}(e, "string");
	return Ee(t) == "symbol" ? t : t + "";
}
function L(e, t, n) {
	return (t = De(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
var Oe = class {
	constructor() {
		L(this, "browserShadowBlurConstant", 1), L(this, "DPI", 96), L(this, "devicePixelRatio", typeof window < "u" ? window.devicePixelRatio : 1), L(this, "perfLimitSizeTotal", 2097152), L(this, "maxCacheSideLimit", 4096), L(this, "minCacheSideLimit", 256), L(this, "disableStyleCopyPaste", !1), L(this, "enableGLFiltering", !0), L(this, "textureSize", 4096), L(this, "forceGLPutImageData", !1), L(this, "cachesBoundsOfCurve", !1), L(this, "fontPaths", {}), L(this, "NUM_FRACTION_DIGITS", 4);
	}
}, R = new class extends Oe {
	constructor(e) {
		super(), this.configure(e);
	}
	configure(e = {}) {
		Object.assign(this, e);
	}
	addFonts(e = {}) {
		this.fontPaths = {
			...this.fontPaths,
			...e
		};
	}
	removeFonts(e = []) {
		e.forEach((e) => {
			delete this.fontPaths[e];
		});
	}
	clearFonts() {
		this.fontPaths = {};
	}
	restoreDefaults(e) {
		let t = new Oe(), n = e?.reduce((e, n) => (e[n] = t[n], e), {}) || t;
		this.configure(n);
	}
}(), ke = (e, ...t) => console[e]("fabric", ...t), Ae = class extends Error {
	constructor(e, t) {
		super(`fabric: ${e}`, t);
	}
}, je = class extends Ae {
	constructor(e) {
		super(`${e} 'options.signal' is in 'aborted' state`);
	}
}, Me = class {}, Ne = class extends Me {
	testPrecision(e, t) {
		let n = `precision ${t} float;
void main(){}`, r = e.createShader(e.FRAGMENT_SHADER);
		return !!r && (e.shaderSource(r, n), e.compileShader(r), !!e.getShaderParameter(r, e.COMPILE_STATUS));
	}
	queryWebGL(e) {
		let t = e.getContext("webgl");
		t && (this.maxTextureSize = t.getParameter(t.MAX_TEXTURE_SIZE), this.GLPrecision = [
			"highp",
			"mediump",
			"lowp"
		].find((e) => this.testPrecision(t, e)), t.getExtension("WEBGL_lose_context").loseContext(), ke("log", `WebGL: max texture size ${this.maxTextureSize}`));
	}
	isSupported(e) {
		return !!this.maxTextureSize && this.maxTextureSize >= e;
	}
}, Pe = {}, Fe, Ie = () => Fe ||= {
	document,
	window,
	isTouchSupported: "ontouchstart" in window || "ontouchstart" in document || window && window.navigator && window.navigator.maxTouchPoints > 0,
	WebGLProbe: new Ne(),
	dispose() {},
	copyPasteData: Pe
}, Le = () => Ie().document, Re = () => Ie().window, ze = () => Math.max(R.devicePixelRatio ?? Re().devicePixelRatio, 1), Be = new class {
	constructor() {
		L(this, "boundsOfCurveCache", {}), this.charWidthsCache = /* @__PURE__ */ new Map();
	}
	getFontCache({ fontFamily: e, fontStyle: t, fontWeight: n }) {
		e = e.toLowerCase();
		let r = this.charWidthsCache;
		r.has(e) || r.set(e, /* @__PURE__ */ new Map());
		let i = r.get(e), a = `${t.toLowerCase()}_${(n + "").toLowerCase()}`;
		return i.has(a) || i.set(a, /* @__PURE__ */ new Map()), i.get(a);
	}
	clearFontCache(e) {
		e ? this.charWidthsCache.delete((e || "").toLowerCase()) : this.charWidthsCache = /* @__PURE__ */ new Map();
	}
	limitDimsByArea(e) {
		let { perfLimitSizeTotal: t } = R, n = Math.sqrt(t * e);
		return [Math.floor(n), Math.floor(t / n)];
	}
}(), Ve = "7.4.0";
function He() {}
var Ue = Math.PI / 2, We = Math.PI / 4, Ge = 2 * Math.PI, Ke = Math.PI / 180, qe = Object.freeze([
	1,
	0,
	0,
	1,
	0,
	0
]), z = "center", B = "left", Je = "bottom", Ye = "right", Xe = "none", Ze = /\r?\n/, Qe = "moving", $e = "scaling", et = "rotating", tt = "rotate", nt = "skewing", rt = "resizing", it = "modifyPoly", at = "changed", ot = "scale", st = "scaleX", ct = "scaleY", lt = "skewX", ut = "skewY", dt = "fill", ft = "stroke", pt = "modified", mt = "normal", ht = "json", V = new class {
	constructor() {
		this[ht] = /* @__PURE__ */ new Map(), this.svg = /* @__PURE__ */ new Map();
	}
	has(e) {
		return this[ht].has(e);
	}
	getClass(e) {
		let t = this[ht].get(e);
		if (!t) throw new Ae(`No class registered for ${e}`);
		return t;
	}
	setClass(e, t) {
		t ? this[ht].set(t, e) : (this[ht].set(e.type, e), this[ht].set(e.type.toLowerCase(), e));
	}
	getSVGClass(e) {
		return this.svg.get(e);
	}
	setSVGClass(e, t) {
		this.svg.set(t ?? e.type.toLowerCase(), e);
	}
}(), gt = new class extends Array {
	remove(e) {
		let t = this.indexOf(e);
		t > -1 && this.splice(t, 1);
	}
	cancelAll() {
		let e = this.splice(0);
		return e.forEach((e) => e.abort()), e;
	}
	cancelByCanvas(e) {
		if (!e) return [];
		let t = this.filter((t) => t.target === e || typeof t.target == "object" && t.target?.canvas === e);
		return t.forEach((e) => e.abort()), t;
	}
	cancelByTarget(e) {
		if (!e) return [];
		let t = this.filter((t) => t.target === e);
		return t.forEach((e) => e.abort()), t;
	}
}(), _t = class {
	constructor() {
		L(this, "__eventListeners", {});
	}
	on(e, t) {
		if (this.__eventListeners ||= {}, typeof e == "object") return Object.entries(e).forEach(([e, t]) => {
			this.on(e, t);
		}), () => this.off(e);
		if (t) {
			let n = e;
			return this.__eventListeners[n] || (this.__eventListeners[n] = []), this.__eventListeners[n].push(t), () => this.off(n, t);
		}
		return () => !1;
	}
	once(e, t) {
		if (typeof e == "object") {
			let t = [];
			return Object.entries(e).forEach(([e, n]) => {
				t.push(this.once(e, n));
			}), () => t.forEach((e) => e());
		}
		if (t) {
			let n = this.on(e, function(...e) {
				t.call(this, ...e), n();
			});
			return n;
		}
		return () => !1;
	}
	_removeEventListener(e, t) {
		if (this.__eventListeners[e]) {
			if (t) {
				let n = this.__eventListeners[e], r = n.indexOf(t);
				r > -1 && n.splice(r, 1);
			} else this.__eventListeners[e] = [];
		}
	}
	off(e, t) {
		if (this.__eventListeners) {
			if (e === void 0) for (let e in this.__eventListeners) this._removeEventListener(e);
			else typeof e == "object" ? Object.entries(e).forEach(([e, t]) => {
				this._removeEventListener(e, t);
			}) : this._removeEventListener(e, t);
		}
	}
	fire(e, t) {
		if (!this.__eventListeners) return;
		let n = this.__eventListeners[e]?.concat();
		if (n) for (let e = 0; e < n.length; e++) n[e].call(this, t || {});
	}
}, vt = (e, t) => {
	let n = e.indexOf(t);
	return n !== -1 && e.splice(n, 1), e;
}, yt = (e) => {
	if (e === 0) return 1;
	switch (Math.abs(e) / Ue) {
		case 1:
		case 3: return 0;
		case 2: return -1;
	}
	return Math.cos(e);
}, bt = (e) => {
	if (e === 0) return 0;
	let t = e / Ue, n = Math.sign(e);
	switch (t) {
		case 1: return n;
		case 2: return 0;
		case 3: return -n;
	}
	return Math.sin(e);
}, H = class e {
	constructor(e = 0, t = 0) {
		typeof e == "object" ? (this.x = e.x, this.y = e.y) : (this.x = e, this.y = t);
	}
	add(t) {
		return new e(this.x + t.x, this.y + t.y);
	}
	addEquals(e) {
		return this.x += e.x, this.y += e.y, this;
	}
	scalarAdd(t) {
		return new e(this.x + t, this.y + t);
	}
	scalarAddEquals(e) {
		return this.x += e, this.y += e, this;
	}
	subtract(t) {
		return new e(this.x - t.x, this.y - t.y);
	}
	subtractEquals(e) {
		return this.x -= e.x, this.y -= e.y, this;
	}
	scalarSubtract(t) {
		return new e(this.x - t, this.y - t);
	}
	scalarSubtractEquals(e) {
		return this.x -= e, this.y -= e, this;
	}
	multiply(t) {
		return new e(this.x * t.x, this.y * t.y);
	}
	scalarMultiply(t) {
		return new e(this.x * t, this.y * t);
	}
	scalarMultiplyEquals(e) {
		return this.x *= e, this.y *= e, this;
	}
	divide(t) {
		return new e(this.x / t.x, this.y / t.y);
	}
	scalarDivide(t) {
		return new e(this.x / t, this.y / t);
	}
	scalarDivideEquals(e) {
		return this.x /= e, this.y /= e, this;
	}
	eq(e) {
		return this.x === e.x && this.y === e.y;
	}
	lt(e) {
		return this.x < e.x && this.y < e.y;
	}
	lte(e) {
		return this.x <= e.x && this.y <= e.y;
	}
	gt(e) {
		return this.x > e.x && this.y > e.y;
	}
	gte(e) {
		return this.x >= e.x && this.y >= e.y;
	}
	lerp(t, n = .5) {
		return n = Math.max(Math.min(1, n), 0), new e(this.x + (t.x - this.x) * n, this.y + (t.y - this.y) * n);
	}
	distanceFrom(e) {
		let t = this.x - e.x, n = this.y - e.y;
		return Math.sqrt(t * t + n * n);
	}
	midPointFrom(e) {
		return this.lerp(e);
	}
	min(t) {
		return new e(Math.min(this.x, t.x), Math.min(this.y, t.y));
	}
	max(t) {
		return new e(Math.max(this.x, t.x), Math.max(this.y, t.y));
	}
	toString() {
		return `${this.x},${this.y}`;
	}
	setXY(e, t) {
		return this.x = e, this.y = t, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setFromPoint(e) {
		return this.x = e.x, this.y = e.y, this;
	}
	swap(e) {
		let t = this.x, n = this.y;
		this.x = e.x, this.y = e.y, e.x = t, e.y = n;
	}
	clone() {
		return new e(this.x, this.y);
	}
	rotate(t, n = xt) {
		let r = bt(t), i = yt(t), a = this.subtract(n);
		return new e(a.x * i - a.y * r, a.x * r + a.y * i).add(n);
	}
	transform(t, n = !1) {
		return new e(t[0] * this.x + t[2] * this.y + (n ? 0 : t[4]), t[1] * this.x + t[3] * this.y + (n ? 0 : t[5]));
	}
}, xt = new H(0, 0), St = (e) => !!e && Array.isArray(e._objects);
function Ct(e) {
	class t extends e {
		constructor(...e) {
			super(...e), L(this, "_objects", []);
		}
		_onObjectAdded(e) {}
		_onObjectRemoved(e) {}
		_onStackOrderChanged(e) {}
		add(...e) {
			let t = this._objects.push(...e);
			return e.forEach((e) => this._onObjectAdded(e)), t;
		}
		insertAt(e, ...t) {
			return this._objects.splice(e, 0, ...t), t.forEach((e) => this._onObjectAdded(e)), this._objects.length;
		}
		remove(...e) {
			let t = this._objects, n = [];
			return e.forEach((e) => {
				let r = t.indexOf(e);
				r !== -1 && (t.splice(r, 1), n.push(e), this._onObjectRemoved(e));
			}), n;
		}
		forEachObject(e) {
			this.getObjects().forEach((t, n, r) => e(t, n, r));
		}
		getObjects(...e) {
			return e.length === 0 ? [...this._objects] : this._objects.filter((t) => t.isType(...e));
		}
		item(e) {
			return this._objects[e];
		}
		isEmpty() {
			return this._objects.length === 0;
		}
		size() {
			return this._objects.length;
		}
		contains(e, n) {
			return !!this._objects.includes(e) || !!n && this._objects.some((n) => n instanceof t && n.contains(e, !0));
		}
		complexity() {
			return this._objects.reduce((e, t) => e += t.complexity ? t.complexity() : 0, 0);
		}
		sendObjectToBack(e) {
			return !(!e || e === this._objects[0]) && (vt(this._objects, e), this._objects.unshift(e), this._onStackOrderChanged(e), !0);
		}
		bringObjectToFront(e) {
			return !(!e || e === this._objects[this._objects.length - 1]) && (vt(this._objects, e), this._objects.push(e), this._onStackOrderChanged(e), !0);
		}
		sendObjectBackwards(e, t) {
			if (!e) return !1;
			let n = this._objects.indexOf(e);
			if (n !== 0) {
				let r = this.findNewLowerIndex(e, n, t);
				return vt(this._objects, e), this._objects.splice(r, 0, e), this._onStackOrderChanged(e), !0;
			}
			return !1;
		}
		bringObjectForward(e, t) {
			if (!e) return !1;
			let n = this._objects.indexOf(e);
			if (n !== this._objects.length - 1) {
				let r = this.findNewUpperIndex(e, n, t);
				return vt(this._objects, e), this._objects.splice(r, 0, e), this._onStackOrderChanged(e), !0;
			}
			return !1;
		}
		moveObjectTo(e, t) {
			return e !== this._objects[t] && (vt(this._objects, e), this._objects.splice(t, 0, e), this._onStackOrderChanged(e), !0);
		}
		findNewLowerIndex(e, t, n) {
			let r;
			if (n) {
				r = t;
				for (let n = t - 1; n >= 0; --n) if (e.isOverlapping(this._objects[n])) {
					r = n;
					break;
				}
			} else r = t - 1;
			return r;
		}
		findNewUpperIndex(e, t, n) {
			let r;
			if (n) {
				r = t;
				for (let n = t + 1; n < this._objects.length; ++n) if (e.isOverlapping(this._objects[n])) {
					r = n;
					break;
				}
			} else r = t + 1;
			return r;
		}
		collectObjects({ left: e, top: t, width: n, height: r }, { includeIntersecting: i = !0 } = {}) {
			let a = [], o = new H(e, t), s = o.add(new H(n, r));
			for (let e = this._objects.length - 1; e >= 0; e--) {
				let t = this._objects[e];
				t.selectable && t.visible && (i && t.intersectsWithRect(o, s) || t.isContainedWithinRect(o, s) || i && t.containsPoint(o) || i && t.containsPoint(s)) && a.push(t);
			}
			return a;
		}
	}
	return t;
}
var wt = class extends _t {
	_setOptions(e = {}) {
		for (let t in e) this.set(t, e[t]);
	}
	_setObject(e) {
		for (let t in e) this._set(t, e[t]);
	}
	set(e, t) {
		return typeof e == "object" ? this._setObject(e) : this._set(e, t), this;
	}
	_set(e, t) {
		this[e] = t;
	}
	toggle(e) {
		let t = this.get(e);
		return typeof t == "boolean" && this.set(e, !t), this;
	}
	get(e) {
		return this[e];
	}
};
function Tt(e) {
	return Re().requestAnimationFrame(e);
}
function Et(e) {
	return Re().cancelAnimationFrame(e);
}
var Dt = 0, Ot = () => Dt++, kt = () => {
	let e = Le().createElement("canvas");
	if (!e || e.getContext === void 0) throw new Ae("Failed to create `canvas` element");
	return e;
}, At = () => Le().createElement("img"), jt = (e) => {
	var t;
	let n = Mt(e);
	return (t = n.getContext("2d")) == null || t.drawImage(e, 0, 0), n;
}, Mt = (e) => {
	let t = kt();
	return t.width = e.width, t.height = e.height, t;
}, Nt = (e, t, n) => e.toDataURL(`image/${t}`, n), Pt = (e, t, n) => new Promise((r, i) => {
	e.toBlob(r, `image/${t}`, n);
}), U = (e) => e * Ke, Ft = (e) => e / Ke, It = (e) => e.every((e, t) => e === qe[t]), W = (e, t, n) => new H(e).transform(t, n), Lt = (e) => {
	let t = 1 / (e[0] * e[3] - e[1] * e[2]), n = [
		t * e[3],
		-t * e[1],
		-t * e[2],
		t * e[0],
		0,
		0
	], { x: r, y: i } = new H(e[4], e[5]).transform(n, !0);
	return n[4] = -r, n[5] = -i, n;
}, G = (e, t, n) => [
	e[0] * t[0] + e[2] * t[1],
	e[1] * t[0] + e[3] * t[1],
	e[0] * t[2] + e[2] * t[3],
	e[1] * t[2] + e[3] * t[3],
	n ? 0 : e[0] * t[4] + e[2] * t[5] + e[4],
	n ? 0 : e[1] * t[4] + e[3] * t[5] + e[5]
], Rt = (e, t) => e.reduceRight((e, n) => n && e ? G(n, e, t) : n || e, void 0) || qe.concat(), zt = ([e, t]) => Math.atan2(t, e), Bt = ([e, t]) => Math.sqrt(e * e + t * t), Vt = ([, , e, t]) => Math.sqrt(e * e + t * t), Ht = (e) => {
	let t = zt(e), n = e[0] ** 2 + e[1] ** 2, r = Math.sqrt(n), i = (e[0] * e[3] - e[2] * e[1]) / r, a = Math.atan2(e[0] * e[2] + e[1] * e[3], n);
	return {
		angle: Ft(t),
		scaleX: r,
		scaleY: i,
		skewX: Ft(a),
		skewY: 0,
		translateX: e[4] || 0,
		translateY: e[5] || 0
	};
}, Ut = (e, t = 0) => [
	1,
	0,
	0,
	1,
	e,
	t
];
function Wt({ angle: e = 0 } = {}, { x: t = 0, y: n = 0 } = {}) {
	let r = U(e), i = yt(r), a = bt(r);
	return [
		i,
		a,
		-a,
		i,
		t ? t - (i * t - a * n) : 0,
		n ? n - (a * t + i * n) : 0
	];
}
var Gt = (e, t = e) => [
	e,
	0,
	0,
	t,
	0,
	0
], Kt = (e) => Math.tan(U(e)), qt = (e) => [
	1,
	0,
	Kt(e),
	1,
	0,
	0
], Jt = (e) => [
	1,
	Kt(e),
	0,
	1,
	0,
	0
], Yt = ({ scaleX: e = 1, scaleY: t = 1, flipX: n = !1, flipY: r = !1, skewX: i = 0, skewY: a = 0 }) => {
	let o = Gt(n ? -e : e, r ? -t : t);
	return i && (o = G(o, qt(i), !0)), a && (o = G(o, Jt(a), !0)), o;
}, Xt = (e) => {
	let { translateX: t = 0, translateY: n = 0, angle: r = 0 } = e, i = Ut(t, n);
	r && (i = G(i, Wt({ angle: r })));
	let a = Yt(e);
	return It(a) || (i = G(i, a)), i;
}, Zt = (e, { signal: t, crossOrigin: n = null } = {}) => new Promise(function(r, i) {
	if (t && t.aborted) return i(new je("loadImage"));
	let a = At(), o;
	t && (o = function(e) {
		a.src = "", i(e);
	}, t.addEventListener("abort", o, { once: !0 }));
	let s = function() {
		a.onload = a.onerror = null, o && t?.removeEventListener("abort", o), r(a);
	};
	e ? (a.onload = s, a.onerror = function() {
		o && t?.removeEventListener("abort", o), i(new Ae(`Error loading ${a.src}`));
	}, n && (a.crossOrigin = n), a.src = e) : s();
}), Qt = (e, { signal: t, reviver: n = He } = {}) => new Promise((r, i) => {
	let a = [];
	t && t.addEventListener("abort", i, { once: !0 }), Promise.allSettled(e.map((e) => V.getClass(e.type).fromObject(e, { signal: t }))).then(async (t) => {
		for (let [r, i] of t.entries()) if (i.status === "fulfilled" && (await n(e[r], i.value), a.push(i.value)), i.status === "rejected") {
			let t = await n(e[r], void 0, i.reason);
			t && a.push(t);
		}
		r(a);
	}).catch((e) => {
		a.forEach((e) => {
			e.dispose && e.dispose();
		}), i(e);
	}).finally(() => {
		t && t.removeEventListener("abort", i);
	});
}), $t = (e, { signal: t } = {}) => new Promise((n, r) => {
	let i = [];
	t && t.addEventListener("abort", r, { once: !0 });
	let a = Object.values(e).map((e) => e && e.type && V.has(e.type) ? Qt([e], { signal: t }).then(([e]) => (i.push(e), e)) : e), o = Object.keys(e);
	Promise.all(a).then((e) => e.reduce((e, t, n) => (e[o[n]] = t, e), {})).then(n).catch((e) => {
		i.forEach((e) => {
			e.dispose && e.dispose();
		}), r(e);
	}).finally(() => {
		t && t.removeEventListener("abort", r);
	});
}), en = (e, t = []) => t.reduce((t, n) => (n in e && (t[n] = e[n]), t), {}), tn = (e, t) => Object.keys(e).reduce((n, r) => (t(e[r], r, e) && (n[r] = e[r]), n), {}), K = (e, t) => parseFloat(Number(e).toFixed(t)), nn = (e) => "matrix(" + e.map((e) => K(e, R.NUM_FRACTION_DIGITS)).join(" ") + ")", rn = (e) => !!e && e.toLive !== void 0, an = (e) => !!e && typeof e.toObject == "function", on = (e) => !!e && e.offsetX !== void 0 && "source" in e, sn = (e) => !!e && "multiSelectionStacking" in e;
function cn(e) {
	let t = e && ln(e), n = 0, r = 0;
	if (!e || !t) return {
		left: n,
		top: r
	};
	let i = e, a = t.documentElement, o = t.body || {
		scrollLeft: 0,
		scrollTop: 0
	};
	for (; i && (i.parentNode || i.host) && (i = i.parentNode || i.host, i === t ? (n = o.scrollLeft || a.scrollLeft || 0, r = o.scrollTop || a.scrollTop || 0) : (n += i.scrollLeft || 0, r += i.scrollTop || 0), i.nodeType !== 1 || i.style.position !== "fixed"););
	return {
		left: n,
		top: r
	};
}
var ln = (e) => e.ownerDocument || null, un = (e) => e.ownerDocument?.defaultView || null, dn = (e, t, { width: n, height: r }, i = 1) => {
	e.width = n, e.height = r, i > 1 && (e.setAttribute("width", (n * i).toString()), e.setAttribute("height", (r * i).toString()), t.scale(i, i));
}, fn = (e, { width: t, height: n }) => {
	t && (e.style.width = typeof t == "number" ? `${t}px` : t), n && (e.style.height = typeof n == "number" ? `${n}px` : n);
};
function pn(e) {
	return e.onselectstart !== void 0 && (e.onselectstart = () => !1), e.style.userSelect = Xe, e;
}
var mn = class {
	constructor(e) {
		L(this, "_originalCanvasStyle", void 0), L(this, "lower", void 0);
		let t = this.createLowerCanvas(e);
		this.lower = {
			el: t,
			ctx: t.getContext("2d")
		};
	}
	createLowerCanvas(e) {
		let t = (n = e) && n.getContext !== void 0 ? e : e && Le().getElementById(e) || kt();
		var n;
		if (t.hasAttribute("data-fabric")) throw new Ae("Trying to initialize a canvas that has already been initialized. Did you forget to dispose the canvas?");
		return this._originalCanvasStyle = t.style.cssText, t.setAttribute("data-fabric", "main"), t.classList.add("lower-canvas"), t;
	}
	cleanupDOM({ width: e, height: t }) {
		let { el: n } = this.lower;
		n.classList.remove("lower-canvas"), n.removeAttribute("data-fabric"), n.setAttribute("width", `${e}`), n.setAttribute("height", `${t}`), n.style.cssText = this._originalCanvasStyle || "", this._originalCanvasStyle = void 0;
	}
	setDimensions(e, t) {
		let { el: n, ctx: r } = this.lower;
		dn(n, r, e, t);
	}
	setCSSDimensions(e) {
		fn(this.lower.el, e);
	}
	calcOffset() {
		return function(e) {
			let t = e && ln(e), n = {
				left: 0,
				top: 0
			};
			if (!t) return n;
			let r = un(e)?.getComputedStyle(e, null) || {};
			n.left += parseInt(r.borderLeftWidth, 10) || 0, n.top += parseInt(r.borderTopWidth, 10) || 0, n.left += parseInt(r.paddingLeft, 10) || 0, n.top += parseInt(r.paddingTop, 10) || 0;
			let i = {
				left: 0,
				top: 0
			}, a = t.documentElement;
			e.getBoundingClientRect !== void 0 && (i = e.getBoundingClientRect());
			let o = cn(e);
			return {
				left: i.left + o.left - (a.clientLeft || 0) + n.left,
				top: i.top + o.top - (a.clientTop || 0) + n.top
			};
		}(this.lower.el);
	}
	dispose() {
		Ie().dispose(this.lower.el), delete this.lower;
	}
}, hn = {
	backgroundVpt: !0,
	backgroundColor: "",
	overlayVpt: !0,
	overlayColor: "",
	includeDefaultValues: !0,
	svgViewportTransformation: !0,
	renderOnAddRemove: !0,
	skipOffscreen: !0,
	enableRetinaScaling: !0,
	imageSmoothingEnabled: !0,
	controlsAboveOverlay: !1,
	allowTouchScrolling: !1,
	viewportTransform: [...qe],
	patternQuality: "best"
}, gn = Te({
	capitalize: () => _n,
	escapeXml: () => q,
	graphemeSplit: () => yn
}), _n = (e, t = !1) => `${e.charAt(0).toUpperCase()}${t ? e.slice(1) : e.slice(1).toLowerCase()}`, q = (e) => e.toString().replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&apos;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), vn, yn = (e) => {
	if (vn || vn || (vn = "Intl" in Re() && "Segmenter" in Intl && new Intl.Segmenter(void 0, { granularity: "grapheme" })), vn) {
		let t = vn.segment(e);
		return Array.from(t).map(({ segment: e }) => e);
	}
	return bn(e);
}, bn = (e) => {
	let t = [];
	for (let n, r = 0; r < e.length; r++) !1 !== (n = xn(e, r)) && t.push(n);
	return t;
}, xn = (e, t) => {
	let n = e.charCodeAt(t);
	if (isNaN(n)) return "";
	if (n < 55296 || n > 57343) return e.charAt(t);
	if (55296 <= n && n <= 56319) {
		if (e.length <= t + 1) throw "High surrogate without following low surrogate";
		let n = e.charCodeAt(t + 1);
		if (56320 > n || n > 57343) throw "High surrogate without following low surrogate";
		return e.charAt(t) + e.charAt(t + 1);
	}
	if (t === 0) throw "Low surrogate without preceding high surrogate";
	let r = e.charCodeAt(t - 1);
	if (55296 > r || r > 56319) throw "Low surrogate without preceding high surrogate";
	return !1;
}, Sn = class e extends Ct(wt) {
	get lowerCanvasEl() {
		return this.elements.lower?.el;
	}
	get contextContainer() {
		return this.elements.lower?.ctx;
	}
	static getDefaults() {
		return e.ownDefaults;
	}
	constructor(e, t = {}) {
		super(), Object.assign(this, this.constructor.getDefaults()), this.set(t), this.initElements(e), this._setDimensionsImpl({
			width: this.width || this.elements.lower.el.width || 0,
			height: this.height || this.elements.lower.el.height || 0
		}), this.skipControlsDrawing = !1, this.viewportTransform = [...this.viewportTransform], this.calcViewportBoundaries();
	}
	initElements(e) {
		this.elements = new mn(e);
	}
	add(...e) {
		let t = super.add(...e);
		return e.length > 0 && this.renderOnAddRemove && this.requestRenderAll(), t;
	}
	insertAt(e, ...t) {
		let n = super.insertAt(e, ...t);
		return t.length > 0 && this.renderOnAddRemove && this.requestRenderAll(), n;
	}
	remove(...e) {
		let t = super.remove(...e);
		return t.length > 0 && this.renderOnAddRemove && this.requestRenderAll(), t;
	}
	_onObjectAdded(e) {
		e.canvas && e.canvas !== this && (ke("warn", "Canvas is trying to add an object that belongs to a different canvas.\nResulting to default behavior: removing object from previous canvas and adding to new canvas"), e.canvas.remove(e)), e._set("canvas", this), e.setCoords(), this.fire("object:added", { target: e }), e.fire("added", { target: this });
	}
	_onObjectRemoved(e) {
		e._set("canvas", void 0), this.fire("object:removed", { target: e }), e.fire("removed", { target: this });
	}
	_onStackOrderChanged() {
		this.renderOnAddRemove && this.requestRenderAll();
	}
	getRetinaScaling() {
		return this.enableRetinaScaling ? ze() : 1;
	}
	calcOffset() {
		return this._offset = this.elements.calcOffset();
	}
	getWidth() {
		return this.width;
	}
	getHeight() {
		return this.height;
	}
	_setDimensionsImpl(e, { cssOnly: t = !1, backstoreOnly: n = !1 } = {}) {
		if (!t) {
			let t = {
				width: this.width,
				height: this.height,
				...e
			};
			this.elements.setDimensions(t, this.getRetinaScaling()), this.hasLostContext = !0, this.width = t.width, this.height = t.height;
		}
		n || this.elements.setCSSDimensions(e), this.calcOffset();
	}
	setDimensions(e, t) {
		this._setDimensionsImpl(e, t), t && t.cssOnly || this.requestRenderAll();
	}
	getZoom() {
		return Bt(this.viewportTransform);
	}
	setViewportTransform(e) {
		this.viewportTransform = e, this.calcViewportBoundaries(), this.renderOnAddRemove && this.requestRenderAll();
	}
	zoomToPoint(e, t) {
		let n = e, r = [...this.viewportTransform], i = W(e, Lt(r));
		r[0] = t, r[3] = t;
		let a = W(i, r);
		r[4] += n.x - a.x, r[5] += n.y - a.y, this.setViewportTransform(r);
	}
	setZoom(e) {
		this.zoomToPoint(new H(0, 0), e);
	}
	absolutePan(e) {
		let t = [...this.viewportTransform];
		return t[4] = -e.x, t[5] = -e.y, this.setViewportTransform(t);
	}
	relativePan(e) {
		return this.absolutePan(new H(-e.x - this.viewportTransform[4], -e.y - this.viewportTransform[5]));
	}
	getElement() {
		return this.elements.lower.el;
	}
	clearContext(e) {
		e.clearRect(0, 0, this.width, this.height);
	}
	getContext() {
		return this.elements.lower.ctx;
	}
	clear() {
		this.remove(...this.getObjects()), this.backgroundImage = void 0, this.overlayImage = void 0, this.backgroundColor = "", this.overlayColor = "", this.clearContext(this.getContext()), this.fire("canvas:cleared"), this.renderOnAddRemove && this.requestRenderAll();
	}
	renderAll() {
		this.cancelRequestedRender(), this.destroyed || this.renderCanvas(this.getContext(), this._objects);
	}
	renderAndReset() {
		this.nextRenderHandle = 0, this.renderAll();
	}
	requestRenderAll() {
		this.nextRenderHandle || this.disposed || this.destroyed || (this.nextRenderHandle = Tt(() => this.renderAndReset()));
	}
	calcViewportBoundaries() {
		let e = this.width, t = this.height, n = Lt(this.viewportTransform), r = W({
			x: 0,
			y: 0
		}, n), i = W({
			x: e,
			y: t
		}, n), a = r.min(i), o = r.max(i);
		return this.vptCoords = {
			tl: a,
			tr: new H(o.x, a.y),
			bl: new H(a.x, o.y),
			br: o
		};
	}
	cancelRequestedRender() {
		this.nextRenderHandle &&= (Et(this.nextRenderHandle), 0);
	}
	drawControls(e) {}
	renderCanvas(e, t) {
		if (this.destroyed) return;
		let n = this.viewportTransform, r = this.clipPath;
		this.calcViewportBoundaries(), this.clearContext(e), e.imageSmoothingEnabled = this.imageSmoothingEnabled, e.patternQuality = this.patternQuality, this.fire("before:render", { ctx: e }), this._renderBackground(e), e.save(), e.transform(n[0], n[1], n[2], n[3], n[4], n[5]), this._renderObjects(e, t), e.restore(), this.controlsAboveOverlay || this.skipControlsDrawing || this.drawControls(e), r && (r._set("canvas", this), r.shouldCache(), r._transformDone = !0, r.renderCache({ forClipping: !0 }), this.drawClipPathOnCanvas(e, r)), this._renderOverlay(e), this.controlsAboveOverlay && !this.skipControlsDrawing && this.drawControls(e), this.fire("after:render", { ctx: e }), this.__cleanupTask &&= (this.__cleanupTask(), void 0);
	}
	drawClipPathOnCanvas(e, t) {
		let n = this.viewportTransform;
		e.save(), e.transform(...n), e.globalCompositeOperation = "destination-in", t.transform(e), e.scale(1 / t.zoomX, 1 / t.zoomY), e.drawImage(t._cacheCanvas, -t.cacheTranslationX, -t.cacheTranslationY), e.restore();
	}
	_renderObjects(e, t) {
		for (let n = 0, r = t.length; n < r; ++n) t[n] && t[n].render(e);
	}
	_renderBackgroundOrOverlay(e, t) {
		let n = this[`${t}Color`], r = this[`${t}Image`], i = this.viewportTransform, a = this[`${t}Vpt`];
		if (!n && !r) return;
		let o = rn(n);
		if (n) {
			if (e.save(), e.beginPath(), e.moveTo(0, 0), e.lineTo(this.width, 0), e.lineTo(this.width, this.height), e.lineTo(0, this.height), e.closePath(), e.fillStyle = o ? n.toLive(e) : n, a && e.transform(...i), o) {
				e.transform(1, 0, 0, 1, n.offsetX || 0, n.offsetY || 0);
				let t = n.gradientTransform || n.patternTransform;
				t && e.transform(...t);
			}
			e.fill(), e.restore();
		}
		if (r) {
			e.save();
			let { skipOffscreen: t } = this;
			this.skipOffscreen = a, a && e.transform(...i), r.render(e), this.skipOffscreen = t, e.restore();
		}
	}
	_renderBackground(e) {
		this._renderBackgroundOrOverlay(e, "background");
	}
	_renderOverlay(e) {
		this._renderBackgroundOrOverlay(e, "overlay");
	}
	getCenterPoint() {
		return new H(this.width / 2, this.height / 2);
	}
	centerObjectH(e) {
		return this._centerObject(e, new H(this.getCenterPoint().x, e.getCenterPoint().y));
	}
	centerObjectV(e) {
		return this._centerObject(e, new H(e.getCenterPoint().x, this.getCenterPoint().y));
	}
	centerObject(e) {
		return this._centerObject(e, this.getCenterPoint());
	}
	viewportCenterObject(e) {
		return this._centerObject(e, this.getVpCenter());
	}
	viewportCenterObjectH(e) {
		return this._centerObject(e, new H(this.getVpCenter().x, e.getCenterPoint().y));
	}
	viewportCenterObjectV(e) {
		return this._centerObject(e, new H(e.getCenterPoint().x, this.getVpCenter().y));
	}
	getVpCenter() {
		return W(this.getCenterPoint(), Lt(this.viewportTransform));
	}
	_centerObject(e, t) {
		e.setXY(t, z, z), e.setCoords(), this.renderOnAddRemove && this.requestRenderAll();
	}
	toDatalessJSON(e) {
		return this.toDatalessObject(e);
	}
	toObject(e) {
		return this._toObjectMethod("toObject", e);
	}
	toJSON() {
		return this.toObject();
	}
	toDatalessObject(e) {
		return this._toObjectMethod("toDatalessObject", e);
	}
	_toObjectMethod(e, t) {
		let n = this.clipPath, r = n && !n.excludeFromExport ? this._toObject(n, e, t) : null;
		return {
			version: Ve,
			...en(this, t),
			objects: this._objects.filter((e) => !e.excludeFromExport).map((n) => this._toObject(n, e, t)),
			...this.__serializeBgOverlay(e, t),
			...r ? { clipPath: r } : null
		};
	}
	_toObject(e, t, n) {
		let r;
		this.includeDefaultValues || (r = e.includeDefaultValues, e.includeDefaultValues = !1);
		let i = e[t](n);
		return this.includeDefaultValues || (e.includeDefaultValues = !!r), i;
	}
	__serializeBgOverlay(e, t) {
		let n = {}, r = this.backgroundImage, i = this.overlayImage, a = this.backgroundColor, o = this.overlayColor;
		return rn(a) ? a.excludeFromExport || (n.background = a.toObject(t)) : a && (n.background = a), rn(o) ? o.excludeFromExport || (n.overlay = o.toObject(t)) : o && (n.overlay = o), r && !r.excludeFromExport && (n.backgroundImage = this._toObject(r, e, t)), i && !i.excludeFromExport && (n.overlayImage = this._toObject(i, e, t)), n;
	}
	toSVG(e = {}, t) {
		e.reviver = t;
		let n = [];
		return this._setSVGPreamble(n, e), this._setSVGHeader(n, e), this.clipPath && n.push(`<g clip-path="url(#${q(this.clipPath.clipPathId ?? "")})" >
`), this._setSVGBgOverlayColor(n, "background"), this._setSVGBgOverlayImage(n, "backgroundImage", t), this._setSVGObjects(n, t), this.clipPath && n.push("</g>\n"), this._setSVGBgOverlayColor(n, "overlay"), this._setSVGBgOverlayImage(n, "overlayImage", t), n.push("</svg>"), n.join("");
	}
	_setSVGPreamble(e, t) {
		t.suppressPreamble || e.push("<?xml version=\"1.0\" encoding=\"", t.encoding || "UTF-8", "\" standalone=\"no\" ?>\n", "<!DOCTYPE svg PUBLIC \"-//W3C//DTD SVG 1.1//EN\" ", "\"http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd\">\n");
	}
	_setSVGHeader(e, t) {
		let n = t.width || `${this.width}`, r = t.height || `${this.height}`, i = R.NUM_FRACTION_DIGITS, a = t.viewBox, o;
		if (a) o = `viewBox="${a.x} ${a.y} ${a.width} ${a.height}" `;
		else if (this.svgViewportTransformation) {
			let e = this.viewportTransform;
			o = `viewBox="${K(-e[4] / e[0], i)} ${K(-e[5] / e[3], i)} ${K(this.width / e[0], i)} ${K(this.height / e[3], i)}" `;
		} else o = `viewBox="0 0 ${this.width} ${this.height}" `;
		e.push("<svg ", "xmlns=\"http://www.w3.org/2000/svg\" ", "xmlns:xlink=\"http://www.w3.org/1999/xlink\" ", "version=\"1.1\" ", "width=\"", n, "\" ", "height=\"", r, "\" ", o, "xml:space=\"preserve\">\n", "<desc>Created with Fabric.js ", Ve, "</desc>\n", "<defs>\n", this.createSVGFontFacesMarkup(), this.createSVGRefElementsMarkup(), this.createSVGClipPathMarkup(t), "</defs>\n");
	}
	createSVGClipPathMarkup(e) {
		let t = this.clipPath;
		return t ? (t.clipPathId = `CLIPPATH_${Ot()}`, `<clipPath id="${t.clipPathId}" >
${t.toClipPathSVG(e.reviver)}</clipPath>
`) : "";
	}
	createSVGRefElementsMarkup() {
		return ["background", "overlay"].map((e) => {
			let t = this[`${e}Color`];
			if (rn(t)) {
				let n = this[`${e}Vpt`], r = this.viewportTransform, i = {
					isType: () => !1,
					width: this.width / (n ? r[0] : 1),
					height: this.height / (n ? r[3] : 1)
				};
				return t.toSVG(i, { additionalTransform: n ? nn(r) : "" });
			}
		}).join("");
	}
	createSVGFontFacesMarkup() {
		let e = [], t = {}, n = R.fontPaths;
		this._objects.forEach(function t(n) {
			e.push(n), St(n) && n._objects.forEach(t);
		}), e.forEach((e) => {
			if (!(r = e) || typeof r._renderText != "function") return;
			var r;
			let { styles: i, fontFamily: a } = e;
			!t[a] && n[a] && (t[a] = !0, i && Object.values(i).forEach((e) => {
				Object.values(e).forEach(({ fontFamily: e = "" }) => {
					!t[e] && n[e] && (t[e] = !0);
				});
			}));
		});
		let r = Object.keys(t).map((e) => `		@font-face {
			font-family: '${e}';
			src: url('${n[e]}');
		}
`).join("");
		return r ? `	<style type="text/css"><![CDATA[
${r}]]></style>
` : "";
	}
	_setSVGObjects(e, t) {
		this.forEachObject((n) => {
			n.excludeFromExport || this._setSVGObject(e, n, t);
		});
	}
	_setSVGObject(e, t, n) {
		e.push(t.toSVG(n));
	}
	_setSVGBgOverlayImage(e, t, n) {
		let r = this[t];
		r && !r.excludeFromExport && r.toSVG && e.push(r.toSVG(n));
	}
	_setSVGBgOverlayColor(e, t) {
		let n = this[`${t}Color`];
		if (n) {
			if (rn(n)) {
				let r = n.repeat || "", i = this.width, a = this.height, o = this[`${t}Vpt`] ? nn(Lt(this.viewportTransform)) : "";
				e.push(`<rect transform="${o} translate(${i / 2},${a / 2})" x="${n.offsetX - i / 2}" y="${n.offsetY - a / 2}" width="${r !== "repeat-y" && r !== "no-repeat" || !on(n) ? i : n.source.width}" height="${r !== "repeat-x" && r !== "no-repeat" || !on(n) ? a : n.source.height}" fill="url(#SVGID_${n.id})"></rect>
`);
			} else e.push("<rect x=\"0\" y=\"0\" width=\"100%\" height=\"100%\" ", "fill=\"", n, "\"", "></rect>\n");
		}
	}
	loadFromJSON(e, t, { signal: n } = {}) {
		if (!e) return Promise.reject(new Ae("`json` is undefined"));
		let { objects: r = [], ...i } = typeof e == "string" ? JSON.parse(e) : e, { backgroundImage: a, background: o, overlayImage: s, overlay: c, clipPath: l } = i, u = this.renderOnAddRemove;
		return this.renderOnAddRemove = !1, Promise.all([Qt(r, {
			reviver: t,
			signal: n
		}), $t({
			backgroundImage: a,
			backgroundColor: o,
			overlayImage: s,
			overlayColor: c,
			clipPath: l
		}, { signal: n })]).then(([e, t]) => (this.clear(), this.add(...e), this.set(i), this.set(t), this.renderOnAddRemove = u, this));
	}
	clone(e) {
		let t = this.toObject(e);
		return this.cloneWithoutData().loadFromJSON(t);
	}
	cloneWithoutData() {
		let e = Mt(this);
		return new this.constructor(e);
	}
	toDataURL(e = {}) {
		let { format: t = "png", quality: n = 1, multiplier: r = 1, enableRetinaScaling: i = !1 } = e, a = r * (i ? this.getRetinaScaling() : 1);
		return Nt(this.toCanvasElement(a, e), t, n);
	}
	toBlob(e = {}) {
		let { format: t = "png", quality: n = 1, multiplier: r = 1, enableRetinaScaling: i = !1 } = e, a = r * (i ? this.getRetinaScaling() : 1);
		return Pt(this.toCanvasElement(a, e), t, n);
	}
	toCanvasElement(e = 1, { width: t, height: n, left: r, top: i, filter: a } = {}) {
		let o = (t || this.width) * e, s = (n || this.height) * e, c = this.getZoom(), l = this.width, u = this.height, d = this.skipControlsDrawing, f = c * e, p = this.viewportTransform, m = [
			f,
			0,
			0,
			f,
			(p[4] - (r || 0)) * e,
			(p[5] - (i || 0)) * e
		], h = this.enableRetinaScaling, g = Mt({
			width: o,
			height: s
		}), _ = a ? this._objects.filter((e) => a(e)) : this._objects;
		return this.enableRetinaScaling = !1, this.viewportTransform = m, this.width = o, this.height = s, this.skipControlsDrawing = !0, this.calcViewportBoundaries(), this.renderCanvas(g.getContext("2d"), _), this.viewportTransform = p, this.width = l, this.height = u, this.calcViewportBoundaries(), this.enableRetinaScaling = h, this.skipControlsDrawing = d, g;
	}
	dispose() {
		return !this.disposed && this.elements.cleanupDOM({
			width: this.width,
			height: this.height
		}), gt.cancelByCanvas(this), this.disposed = !0, new Promise((e, t) => {
			let n = () => {
				this.destroy(), e(!0);
			};
			n.kill = t, this.__cleanupTask && this.__cleanupTask.kill("aborted"), this.destroyed ? e(!1) : this.nextRenderHandle ? this.__cleanupTask = n : n();
		});
	}
	destroy() {
		this.destroyed = !0, this.cancelRequestedRender(), this.forEachObject((e) => e.dispose()), this._objects = [], this.backgroundImage && this.backgroundImage.dispose(), this.backgroundImage = void 0, this.overlayImage && this.overlayImage.dispose(), this.overlayImage = void 0, this.elements.dispose();
	}
	toString() {
		return `#<Canvas (${this.complexity()}): { objects: ${this._objects.length} }>`;
	}
};
L(Sn, "ownDefaults", hn);
var Cn = [
	"touchstart",
	"touchmove",
	"touchend"
], wn = (e) => {
	let t = cn(e.target), n = function(e) {
		let t = e.changedTouches;
		return t && t[0] ? t[0] : e;
	}(e);
	return new H(n.clientX + t.left, n.clientY + t.top);
}, Tn = (e) => Cn.includes(e.type) || e.pointerType === "touch", En = (e) => {
	e.preventDefault(), e.stopPropagation();
}, Dn = (e) => {
	let t = 0, n = 0, r = 0, i = 0;
	for (let a = 0, o = e.length; a < o; a++) {
		let { x: o, y: s } = e[a];
		(o > r || !a) && (r = o), (o < t || !a) && (t = o), (s > i || !a) && (i = s), (s < n || !a) && (n = s);
	}
	return {
		left: t,
		top: n,
		width: r - t,
		height: i - n
	};
}, On = (e, t) => {
	An(e, G(Lt(t), e.calcOwnMatrix()));
}, kn = (e, t) => An(e, G(t, e.calcOwnMatrix())), An = (e, t) => {
	let { translateX: n, translateY: r, scaleX: i, scaleY: a, ...o } = Ht(t), s = new H(n, r);
	e.flipX = !1, e.flipY = !1, Object.assign(e, o), e.set({
		scaleX: i,
		scaleY: a
	}), e.setPositionByOrigin(s, z, z);
}, jn = (e) => {
	e.scaleX = 1, e.scaleY = 1, e.skewX = 0, e.skewY = 0, e.flipX = !1, e.flipY = !1, e.rotate(0);
}, Mn = (e) => ({
	scaleX: e.scaleX,
	scaleY: e.scaleY,
	skewX: e.skewX,
	skewY: e.skewY,
	angle: e.angle,
	left: e.left,
	flipX: e.flipX,
	flipY: e.flipY,
	top: e.top
}), Nn = (e, t, n) => {
	let r = e / 2, i = t / 2, a = Dn([
		new H(-r, -i),
		new H(r, -i),
		new H(-r, i),
		new H(r, i)
	].map((e) => e.transform(n)));
	return new H(a.width, a.height);
}, Pn = (e = qe, t = qe) => G(Lt(t), e), Fn = (e, t = qe, n = qe) => e.transform(Pn(t, n)), In = (e, t = qe, n = qe) => e.transform(Pn(t, n), !0), Ln = (e, t, n) => {
	let r = Pn(t, n);
	return An(e, G(r, e.calcOwnMatrix())), r;
}, Rn = {
	left: -.5,
	top: -.5,
	center: 0,
	bottom: .5,
	right: .5
}, J = (e) => typeof e == "string" ? Rn[e] : e - .5, zn = new H(1, 0), Bn = new H(), Vn = (e, t) => e.rotate(t), Hn = (e, t) => new H(t).subtract(e), Un = (e) => e.distanceFrom(Bn), Wn = (e, t) => Math.atan2(Jn(e, t), Yn(e, t)), Gn = (e) => Wn(zn, e), Kn = (e) => e.eq(Bn) ? e : e.scalarDivide(Un(e)), qn = (e, t = !0) => Kn(new H(-e.y, e.x).scalarMultiply(t ? 1 : -1)), Jn = (e, t) => e.x * t.y - e.y * t.x, Yn = (e, t) => e.x * t.x + e.y * t.y, Xn = (e, t, n) => {
	if (e.eq(t) || e.eq(n)) return !0;
	let r = Jn(t, n), i = Jn(t, e), a = Jn(n, e);
	return r >= 0 ? i >= 0 && a <= 0 : !(i <= 0 && a >= 0);
}, Zn = "not-allowed";
function Qn(e) {
	return J(e.originX) === J("center") && J(e.originY) === J("center");
}
function $n(e) {
	return .5 - J(e);
}
var er = (e, t) => e[t], tr = (e, t, n, r) => ({
	e,
	transform: t,
	pointer: new H(n, r)
});
function nr(e, t, n) {
	let r = n, i = Gn(Hn(Fn(e.getCenterPoint(), e.canvas.viewportTransform, void 0), r)) + Ge;
	return Math.round(i % Ge / We);
}
function rr({ target: e, corner: t }, n, r, i, a) {
	let o = e.controls[t], s = e.canvas?.getZoom() || 1, c = e.padding / s, l = function(e, t, n, r) {
		let i = e.getRelativeCenterPoint(), a = n !== void 0 && r !== void 0 ? e.translateToGivenOrigin(i, z, z, n, r) : new H(e.left, e.top);
		return (e.angle ? t.rotate(-U(e.angle), i) : t).subtract(a);
	}(e, new H(i, a), n, r);
	return l.x >= c && (l.x -= c), l.x <= -c && (l.x += c), l.y >= c && (l.y -= c), l.y <= c && (l.y += c), l.x -= o.offsetX, l.y -= o.offsetY, l;
}
var ir = new RegExp(String.raw`[\0-\x1F\x7F;<>\\]|\/\*|\*\/|url\s*\(|expression\s*\(|(?:java|vb)script\s*:|data\s*:|@import\b`, "iu"), ar = (e) => typeof e == "string" && e.trim().length > 0 && !ir.test(e), or = (e, t = "") => {
	let n = Number(e);
	return Number.isFinite(n) ? `${n}` : t;
}, sr = (e, t = "") => typeof e == "string" && ar(e) ? e : t, cr = (e) => e.replace(/\s+/g, " "), lr = {
	aliceblue: "#F0F8FF",
	antiquewhite: "#FAEBD7",
	aqua: "#0FF",
	aquamarine: "#7FFFD4",
	azure: "#F0FFFF",
	beige: "#F5F5DC",
	bisque: "#FFE4C4",
	black: "#000",
	blanchedalmond: "#FFEBCD",
	blue: "#00F",
	blueviolet: "#8A2BE2",
	brown: "#A52A2A",
	burlywood: "#DEB887",
	cadetblue: "#5F9EA0",
	chartreuse: "#7FFF00",
	chocolate: "#D2691E",
	coral: "#FF7F50",
	cornflowerblue: "#6495ED",
	cornsilk: "#FFF8DC",
	crimson: "#DC143C",
	cyan: "#0FF",
	darkblue: "#00008B",
	darkcyan: "#008B8B",
	darkgoldenrod: "#B8860B",
	darkgray: "#A9A9A9",
	darkgrey: "#A9A9A9",
	darkgreen: "#006400",
	darkkhaki: "#BDB76B",
	darkmagenta: "#8B008B",
	darkolivegreen: "#556B2F",
	darkorange: "#FF8C00",
	darkorchid: "#9932CC",
	darkred: "#8B0000",
	darksalmon: "#E9967A",
	darkseagreen: "#8FBC8F",
	darkslateblue: "#483D8B",
	darkslategray: "#2F4F4F",
	darkslategrey: "#2F4F4F",
	darkturquoise: "#00CED1",
	darkviolet: "#9400D3",
	deeppink: "#FF1493",
	deepskyblue: "#00BFFF",
	dimgray: "#696969",
	dimgrey: "#696969",
	dodgerblue: "#1E90FF",
	firebrick: "#B22222",
	floralwhite: "#FFFAF0",
	forestgreen: "#228B22",
	fuchsia: "#F0F",
	gainsboro: "#DCDCDC",
	ghostwhite: "#F8F8FF",
	gold: "#FFD700",
	goldenrod: "#DAA520",
	gray: "#808080",
	grey: "#808080",
	green: "#008000",
	greenyellow: "#ADFF2F",
	honeydew: "#F0FFF0",
	hotpink: "#FF69B4",
	indianred: "#CD5C5C",
	indigo: "#4B0082",
	ivory: "#FFFFF0",
	khaki: "#F0E68C",
	lavender: "#E6E6FA",
	lavenderblush: "#FFF0F5",
	lawngreen: "#7CFC00",
	lemonchiffon: "#FFFACD",
	lightblue: "#ADD8E6",
	lightcoral: "#F08080",
	lightcyan: "#E0FFFF",
	lightgoldenrodyellow: "#FAFAD2",
	lightgray: "#D3D3D3",
	lightgrey: "#D3D3D3",
	lightgreen: "#90EE90",
	lightpink: "#FFB6C1",
	lightsalmon: "#FFA07A",
	lightseagreen: "#20B2AA",
	lightskyblue: "#87CEFA",
	lightslategray: "#789",
	lightslategrey: "#789",
	lightsteelblue: "#B0C4DE",
	lightyellow: "#FFFFE0",
	lime: "#0F0",
	limegreen: "#32CD32",
	linen: "#FAF0E6",
	magenta: "#F0F",
	maroon: "#800000",
	mediumaquamarine: "#66CDAA",
	mediumblue: "#0000CD",
	mediumorchid: "#BA55D3",
	mediumpurple: "#9370DB",
	mediumseagreen: "#3CB371",
	mediumslateblue: "#7B68EE",
	mediumspringgreen: "#00FA9A",
	mediumturquoise: "#48D1CC",
	mediumvioletred: "#C71585",
	midnightblue: "#191970",
	mintcream: "#F5FFFA",
	mistyrose: "#FFE4E1",
	moccasin: "#FFE4B5",
	navajowhite: "#FFDEAD",
	navy: "#000080",
	oldlace: "#FDF5E6",
	olive: "#808000",
	olivedrab: "#6B8E23",
	orange: "#FFA500",
	orangered: "#FF4500",
	orchid: "#DA70D6",
	palegoldenrod: "#EEE8AA",
	palegreen: "#98FB98",
	paleturquoise: "#AFEEEE",
	palevioletred: "#DB7093",
	papayawhip: "#FFEFD5",
	peachpuff: "#FFDAB9",
	peru: "#CD853F",
	pink: "#FFC0CB",
	plum: "#DDA0DD",
	powderblue: "#B0E0E6",
	purple: "#800080",
	rebeccapurple: "#639",
	red: "#F00",
	rosybrown: "#BC8F8F",
	royalblue: "#4169E1",
	saddlebrown: "#8B4513",
	salmon: "#FA8072",
	sandybrown: "#F4A460",
	seagreen: "#2E8B57",
	seashell: "#FFF5EE",
	sienna: "#A0522D",
	silver: "#C0C0C0",
	skyblue: "#87CEEB",
	slateblue: "#6A5ACD",
	slategray: "#708090",
	slategrey: "#708090",
	snow: "#FFFAFA",
	springgreen: "#00FF7F",
	steelblue: "#4682B4",
	tan: "#D2B48C",
	teal: "#008080",
	thistle: "#D8BFD8",
	tomato: "#FF6347",
	turquoise: "#40E0D0",
	violet: "#EE82EE",
	wheat: "#F5DEB3",
	white: "#FFF",
	whitesmoke: "#F5F5F5",
	yellow: "#FF0",
	yellowgreen: "#9ACD32"
}, ur = (e, t, n) => (n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + 6 * (t - e) * n : n < .5 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e), dr = (e, t, n, r) => {
	e /= 255, t /= 255, n /= 255;
	let i = Math.max(e, t, n), a = Math.min(e, t, n), o, s, c = (i + a) / 2;
	if (i === a) o = s = 0;
	else {
		let r = i - a;
		switch (s = c > .5 ? r / (2 - i - a) : r / (i + a), i) {
			case e:
				o = (t - n) / r + (t < n ? 6 : 0);
				break;
			case t:
				o = (n - e) / r + 2;
				break;
			case n: o = (e - t) / r + 4;
		}
		o /= 6;
	}
	return [
		Math.round(360 * o),
		Math.round(100 * s),
		Math.round(100 * c),
		r
	];
}, fr = (e = "1") => parseFloat(e) / (e.endsWith("%") ? 100 : 1), pr = (e) => Math.min(Math.round(e), 255).toString(16).toUpperCase().padStart(2, "0"), mr = ([e, t, n, r = 1]) => {
	let i = Math.round(.3 * e + .59 * t + .11 * n);
	return [
		i,
		i,
		i,
		r
	];
}, hr = class e {
	constructor(t) {
		if (L(this, "isUnrecognised", !1), t) {
			if (t instanceof e) this.setSource([...t._source]);
			else if (Array.isArray(t)) {
				let [e, n, r, i = 1] = t;
				this.setSource([
					e,
					n,
					r,
					i
				]);
			} else this.setSource(this._tryParsingColor(t));
		} else this.setSource([
			0,
			0,
			0,
			1
		]);
	}
	_tryParsingColor(t) {
		return (t = t.toLowerCase()) in lr && (t = lr[t]), t === "transparent" ? [
			255,
			255,
			255,
			0
		] : e.sourceFromHex(t) || e.sourceFromRgb(t) || e.sourceFromHsl(t) || (this.isUnrecognised = !0) && [
			0,
			0,
			0,
			1
		];
	}
	getSource() {
		return this._source;
	}
	setSource(e) {
		this._source = e;
	}
	toRgb() {
		let [e, t, n] = this.getSource();
		return `rgb(${e},${t},${n})`;
	}
	toRgba() {
		return `rgba(${this.getSource().join(",")})`;
	}
	toHsl() {
		let [e, t, n] = dr(...this.getSource());
		return `hsl(${e},${t}%,${n}%)`;
	}
	toHsla() {
		let [e, t, n, r] = dr(...this.getSource());
		return `hsla(${e},${t}%,${n}%,${r})`;
	}
	toHex() {
		return this.toHexa().slice(0, 6);
	}
	toHexa() {
		let [e, t, n, r] = this.getSource();
		return `${pr(e)}${pr(t)}${pr(n)}${pr(Math.round(255 * r))}`;
	}
	getAlpha() {
		return this.getSource()[3];
	}
	setAlpha(e) {
		return this._source[3] = e, this;
	}
	toGrayscale() {
		return this.setSource(mr(this.getSource())), this;
	}
	toBlackWhite(e) {
		let [t, , , n] = mr(this.getSource()), r = t < (e || 127) ? 0 : 255;
		return this.setSource([
			r,
			r,
			r,
			n
		]), this;
	}
	overlayWith(t) {
		t instanceof e || (t = new e(t));
		let n = this.getSource(), r = t.getSource(), [i, a, o] = n.map((e, t) => Math.round(.5 * e + .5 * r[t]));
		return this.setSource([
			i,
			a,
			o,
			n[3]
		]), this;
	}
	static fromRgb(t) {
		return e.fromRgba(t);
	}
	static fromRgba(t) {
		return new e(e.sourceFromRgb(t));
	}
	static sourceFromRgb(e) {
		let t = cr(e).match(/^rgba?\(\s?(\d{0,3}(?:\.\d+)?%?)\s?[\s|,]\s?(\d{0,3}(?:\.\d+)?%?)\s?[\s|,]\s?(\d{0,3}(?:\.\d+)?%?)\s?(?:\s?[,/]\s?(\d{0,3}(?:\.\d+)?%?)\s?)?\)$/i);
		if (t) {
			let [e, n, r] = t.slice(1, 4).map((e) => {
				let t = parseFloat(e);
				return e.endsWith("%") ? Math.round(2.55 * t) : t;
			});
			return [
				e,
				n,
				r,
				fr(t[4])
			];
		}
	}
	static fromHsl(t) {
		return e.fromHsla(t);
	}
	static fromHsla(t) {
		return new e(e.sourceFromHsl(t));
	}
	static sourceFromHsl(t) {
		let n = cr(t).match(/^hsla?\(\s?([+-]?\d{0,3}(?:\.\d+)?(?:deg|turn|rad)?)\s?[\s|,]\s?(\d{0,3}(?:\.\d+)?%?)\s?[\s|,]\s?(\d{0,3}(?:\.\d+)?%?)\s?(?:\s?[,/]\s?(\d*(?:\.\d+)?%?)\s?)?\)$/i);
		if (!n) return;
		let r = (e.parseAngletoDegrees(n[1]) % 360 + 360) % 360 / 360, i = parseFloat(n[2]) / 100, a = parseFloat(n[3]) / 100, o, s, c;
		if (i === 0) o = s = c = a;
		else {
			let e = a <= .5 ? a * (i + 1) : a + i - a * i, t = 2 * a - e;
			o = ur(t, e, r + 1 / 3), s = ur(t, e, r), c = ur(t, e, r - 1 / 3);
		}
		return [
			Math.round(255 * o),
			Math.round(255 * s),
			Math.round(255 * c),
			fr(n[4])
		];
	}
	static fromHex(t) {
		return new e(e.sourceFromHex(t));
	}
	static sourceFromHex(e) {
		if (e.match(/^#?(([0-9a-f]){3,4}|([0-9a-f]{2}){3,4})$/i)) {
			let t = e.slice(e.indexOf("#") + 1), n;
			n = t.length <= 4 ? t.split("").map((e) => e + e) : t.match(/.{2}/g);
			let [r, i, a, o = 255] = n.map((e) => parseInt(e, 16));
			return [
				r,
				i,
				a,
				o / 255
			];
		}
	}
	static parseAngletoDegrees(e) {
		let t = e.toLowerCase(), n = parseFloat(t);
		return t.includes("rad") ? Ft(n) : t.includes("turn") ? 360 * n : n;
	}
}, gr = (e) => {
	let t = [
		"instantiated_by_use",
		"style",
		"id",
		"class"
	];
	switch (e) {
		case "linearGradient": return t.concat([
			"x1",
			"y1",
			"x2",
			"y2",
			"gradientUnits",
			"gradientTransform"
		]);
		case "radialGradient": return t.concat([
			"gradientUnits",
			"gradientTransform",
			"cx",
			"cy",
			"r",
			"fx",
			"fy",
			"fr"
		]);
		case "stop": return t.concat([
			"offset",
			"stop-color",
			"stop-opacity"
		]);
	}
	return t;
}, _r = (e, t = 16) => {
	let n = /\D{0,2}$/.exec(e), r = parseFloat(e), i = R.DPI;
	switch (n?.[0]) {
		case "mm": return r * i / 25.4;
		case "cm": return r * i / 2.54;
		case "in": return r * i;
		case "pt": return r * i / 72;
		case "pc": return r * i / 72 * 12;
		case "em": return r * t;
		default: return r;
	}
}, vr = (e) => {
	let [t, n] = e.trim().split(" "), [r, i] = (a = t) && a !== "none" ? [a.slice(1, 4), a.slice(5, 8)] : a === "none" ? [a, a] : ["Mid", "Mid"];
	var a;
	return {
		meetOrSlice: n || "meet",
		alignX: r,
		alignY: i
	};
}, yr = (e, t, n = !0) => {
	let r, i;
	if (t) {
		if (t.toLive) r = `url(#SVGID_${q(t.id)})`;
		else {
			let e = String(t);
			if (ar(e)) {
				let t = new hr(e), n = t.getAlpha();
				r = t.toRgb(), n !== 1 && (i = n.toString());
			} else r = new hr("black").toRgb();
		}
	} else r = "none";
	return n ? `${e}: ${r}; ${i ? `${e}-opacity: ${i}; ` : ""}` : `${e}="${r}" ${i ? `${e}-opacity="${i}" ` : ""}`;
}, br = class {
	getSvgStyles(e) {
		let t = this.fillRule == null ? "nonzero" : sr(this.fillRule), n = this.strokeWidth == null ? "0" : or(this.strokeWidth), r = this.strokeDashArray == null ? Xe : this.strokeDashArray.every((e) => Number.isFinite(Number(e))) ? this.strokeDashArray.join(" ") : "", i = this.strokeDashOffset == null ? "0" : or(this.strokeDashOffset), a = this.strokeLineCap == null ? "butt" : sr(this.strokeLineCap), o = this.strokeLineJoin == null ? "miter" : sr(this.strokeLineJoin), s = this.strokeMiterLimit == null ? "4" : or(this.strokeMiterLimit), c = this.opacity == null ? "1" : or(this.opacity), l = this.visible ? "" : " visibility: hidden;", u = e ? "" : this.getSvgFilter(), d = yr(dt, this.fill);
		return [
			yr(ft, this.stroke),
			n ? `stroke-width: ${n}; ` : "",
			r ? `stroke-dasharray: ${r}; ` : "",
			a ? `stroke-linecap: ${a}; ` : "",
			i ? `stroke-dashoffset: ${i}; ` : "",
			o ? `stroke-linejoin: ${o}; ` : "",
			s ? `stroke-miterlimit: ${s}; ` : "",
			d,
			t ? `fill-rule: ${t}; ` : "",
			c ? `opacity: ${c};` : "",
			u,
			l
		].map((e) => q(e)).join("");
	}
	getSvgFilter() {
		return this.shadow ? `filter: url(#SVGID_${q(this.shadow.id)});` : "";
	}
	getSvgCommons() {
		return [this.id ? `id="${q(String(this.id))}" ` : "", this.clipPath ? `clip-path="url(#${q(this.clipPath.clipPathId)})" ` : ""].join("");
	}
	getSvgTransform(e, t = "") {
		return `transform="${nn(e ? this.calcTransformMatrix() : this.calcOwnMatrix())}${t}" `;
	}
	_toSVG(e) {
		return [""];
	}
	toSVG(e) {
		return this._createBaseSVGMarkup(this._toSVG(e), { reviver: e });
	}
	toClipPathSVG(e) {
		return "	" + this._createBaseClipPathSVGMarkup(this._toSVG(e), { reviver: e });
	}
	_createBaseClipPathSVGMarkup(e, { reviver: t, additionalTransform: n = "" } = {}) {
		let r = [this.getSvgTransform(!0, n), this.getSvgCommons()].join(""), i = e.indexOf("COMMON_PARTS");
		return e[i] = r, t ? t(e.join("")) : e.join("");
	}
	_createBaseSVGMarkup(e, { noStyle: t, reviver: n, withShadow: r, additionalTransform: i } = {}) {
		let a = t ? "" : `style="${this.getSvgStyles()}" `, o = r ? `style="${this.getSvgFilter()}" ` : "", s = this.clipPath, c = this.strokeUniform ? "vector-effect=\"non-scaling-stroke\" " : "", l = s && s.absolutePositioned, u = this.stroke, d = this.fill, f = this.shadow, p = [], m = e.indexOf("COMMON_PARTS"), h;
		return s && (s.clipPathId = `CLIPPATH_${Ot()}`, h = `<clipPath id="${s.clipPathId}" >
${s.toClipPathSVG(n)}</clipPath>
`), l && p.push("<g ", o, this.getSvgCommons(), " >\n"), p.push("<g ", this.getSvgTransform(!1), l ? "" : o + this.getSvgCommons(), " >\n"), e[m] = [
			a,
			c,
			t ? "" : this.addPaintOrder(),
			" ",
			i ? `transform="${i}" ` : ""
		].join(""), rn(d) && p.push(d.toSVG(this)), rn(u) && p.push(u.toSVG(this)), f && p.push(f.toSVG(this)), s && p.push(h), p.push(e.join("")), p.push("</g>\n"), l && p.push("</g>\n"), n ? n(p.join("")) : p.join("");
	}
	addPaintOrder() {
		return this.paintFirst === "fill" ? "" : ` paint-order="${q(this.paintFirst)}" `;
	}
};
function xr(e) {
	return RegExp("^(" + e.join("|") + ")\\b", "i");
}
var Sr = "textDecorationThickness", Cr = "textDecorationColor", wr = [
	"fontSize",
	"fontWeight",
	"fontFamily",
	"fontStyle"
], Tr = [
	"underline",
	"overline",
	"linethrough"
], Er = [
	...wr,
	"lineHeight",
	"text",
	"charSpacing",
	"textAlign",
	"styles",
	"path",
	"pathStartOffset",
	"pathSide",
	"pathAlign"
], Dr = [
	...Er,
	...Tr,
	"textBackgroundColor",
	"direction",
	Sr,
	Cr
], Or = [
	...wr,
	...Tr,
	ft,
	"strokeWidth",
	dt,
	"deltaY",
	"textBackgroundColor",
	Sr,
	Cr
], kr = {
	_reNewline: Ze,
	_reSpacesAndTabs: /[ \t\r]/g,
	_reSpaceAndTab: /[ \t\r]/,
	_reWords: /\S+/g,
	fontSize: 40,
	fontWeight: mt,
	fontFamily: "Times New Roman",
	underline: !1,
	overline: !1,
	linethrough: !1,
	textAlign: B,
	fontStyle: mt,
	lineHeight: 1.16,
	textBackgroundColor: "",
	stroke: null,
	shadow: null,
	path: void 0,
	pathStartOffset: 0,
	pathSide: B,
	pathAlign: "baseline",
	charSpacing: 0,
	deltaY: 0,
	direction: "ltr",
	CACHE_FONT_SIZE: 400,
	MIN_TEXT_WIDTH: 2,
	superscript: {
		size: .6,
		baseline: -.35
	},
	subscript: {
		size: .6,
		baseline: .11
	},
	_fontSizeFraction: .222,
	offsets: {
		underline: .1,
		linethrough: -.28167,
		overline: -.81333
	},
	_fontSizeMult: 1.13,
	[Sr]: 66.667
}, Ar = "justify", jr = String.raw`[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?`, Mr = String.raw`(?:\s*,?\s+|\s*,\s*)`, Nr = RegExp("(normal|italic)?\\s*(normal|small-caps)?\\s*(normal|bold|bolder|lighter|100|200|300|400|500|600|700|800|900)?\\s*(" + jr + "(?:px|cm|mm|em|pt|pc|in)*)(?:\\/(normal|" + jr + "))?\\s+(.*)"), Pr = {
	cx: B,
	x: B,
	r: "radius",
	cy: "top",
	y: "top",
	display: "visible",
	visibility: "visible",
	transform: "transformMatrix",
	"fill-opacity": "fillOpacity",
	"fill-rule": "fillRule",
	"font-family": "fontFamily",
	"font-size": "fontSize",
	"font-style": "fontStyle",
	"font-weight": "fontWeight",
	"letter-spacing": "charSpacing",
	"paint-order": "paintFirst",
	"stroke-dasharray": "strokeDashArray",
	"stroke-dashoffset": "strokeDashOffset",
	"stroke-linecap": "strokeLineCap",
	"stroke-linejoin": "strokeLineJoin",
	"stroke-miterlimit": "strokeMiterLimit",
	"stroke-opacity": "strokeOpacity",
	"stroke-width": "strokeWidth",
	"text-decoration": "textDecoration",
	"text-anchor": "textAnchor",
	opacity: "opacity",
	"clip-path": "clipPath",
	"clip-rule": "clipRule",
	"vector-effect": "strokeUniform",
	"image-rendering": "imageSmoothing",
	"text-decoration-thickness": Sr,
	"text-decoration-color": Cr
}, Fr = "font-size", Ir = "clip-path";
xr([
	"path",
	"circle",
	"polygon",
	"polyline",
	"ellipse",
	"rect",
	"line",
	"image",
	"text"
]), xr([
	"symbol",
	"image",
	"marker",
	"pattern",
	"view",
	"svg"
]);
var Lr = xr([
	"symbol",
	"g",
	"a",
	"svg",
	"clipPath",
	"defs"
]);
new RegExp(String.raw`^\s*(${jr})${Mr}(${jr})${Mr}(${jr})${Mr}(${jr})\s*$`);
var Rr = "(-?\\d+(?:\\.\\d*)?(?:px)?(?:\\s?|$))?", zr = RegExp("(?:\\s|^)" + Rr + Rr + "(" + jr + "?(?:px)?)?(?:\\s?|$)(?:$|\\s)"), Br = class e {
	constructor(t = {}) {
		let n = typeof t == "string" ? e.parseShadow(t) : t;
		Object.assign(this, e.ownDefaults, n), this.id = Ot();
	}
	static parseShadow(e) {
		let t = e.trim(), [, n = 0, r = 0, i = 0] = (zr.exec(t) || []).map((e) => parseFloat(e) || 0);
		return {
			color: (t.replace(zr, "") || "rgb(0,0,0)").trim(),
			offsetX: n,
			offsetY: r,
			blur: i
		};
	}
	toString() {
		return [
			this.offsetX,
			this.offsetY,
			this.blur,
			this.color
		].join("px ");
	}
	toSVG(e) {
		let t = Vn(new H(this.offsetX, this.offsetY), U(-e.angle)), n = R.NUM_FRACTION_DIGITS, r = new hr(this.color), i = 40, a = 40;
		return e.width && e.height && (i = 100 * K((Math.abs(t.x) + this.blur) / e.width, n) + 20, a = 100 * K((Math.abs(t.y) + this.blur) / e.height, n) + 20), e.flipX && (t.x *= -1), e.flipY && (t.y *= -1), `<filter id="SVGID_${q(this.id)}" y="-${a}%" height="${100 + 2 * a}%" x="-${i}%" width="${100 + 2 * i}%" >
	<feGaussianBlur in="SourceAlpha" stdDeviation="${K(this.blur ? this.blur / 2 : 0, n)}"></feGaussianBlur>
	<feOffset dx="${K(t.x, n)}" dy="${K(t.y, n)}" result="oBlur" ></feOffset>
	<feFlood flood-color="${r.toRgb()}" flood-opacity="${r.getAlpha()}"/>
	<feComposite in2="oBlur" operator="in" />
	<feMerge>
		<feMergeNode></feMergeNode>
		<feMergeNode in="SourceGraphic"></feMergeNode>
	</feMerge>
</filter>
`;
	}
	toObject() {
		let t = {
			color: this.color,
			blur: this.blur,
			offsetX: this.offsetX,
			offsetY: this.offsetY,
			affectStroke: this.affectStroke,
			nonScaling: this.nonScaling,
			type: this.constructor.type
		}, n = e.ownDefaults;
		return this.includeDefaultValues ? t : tn(t, (e, t) => e !== n[t]);
	}
	static async fromObject(e) {
		return new this(e);
	}
};
L(Br, "ownDefaults", {
	color: "rgb(0,0,0)",
	blur: 0,
	offsetX: 0,
	offsetY: 0,
	affectStroke: !1,
	includeDefaultValues: !0,
	nonScaling: !1
}), L(Br, "type", "shadow"), V.setClass(Br, "shadow");
var Vr = (e, t, n) => Math.max(e, Math.min(t, n)), Hr = [
	"top",
	B,
	st,
	ct,
	"flipX",
	"flipY",
	"originX",
	"originY",
	"angle",
	"opacity",
	"globalCompositeOperation",
	"shadow",
	"visible",
	lt,
	ut
], Ur = [
	dt,
	ft,
	"strokeWidth",
	"strokeDashArray",
	"width",
	"height",
	"paintFirst",
	"strokeUniform",
	"strokeLineCap",
	"strokeDashOffset",
	"strokeLineJoin",
	"strokeMiterLimit",
	"backgroundColor",
	"clipPath"
], Wr = {
	top: 0,
	left: 0,
	width: 0,
	height: 0,
	angle: 0,
	flipX: !1,
	flipY: !1,
	scaleX: 1,
	scaleY: 1,
	minScaleLimit: 0,
	skewX: 0,
	skewY: 0,
	originX: z,
	originY: z,
	strokeWidth: 1,
	strokeUniform: !1,
	padding: 0,
	opacity: 1,
	paintFirst: dt,
	fill: "rgb(0,0,0)",
	fillRule: "nonzero",
	stroke: null,
	strokeDashArray: null,
	strokeDashOffset: 0,
	strokeLineCap: "butt",
	strokeLineJoin: "miter",
	strokeMiterLimit: 4,
	globalCompositeOperation: "source-over",
	backgroundColor: "",
	shadow: null,
	visible: !0,
	includeDefaultValues: !0,
	excludeFromExport: !1,
	objectCaching: !0,
	clipPath: void 0,
	inverted: !1,
	absolutePositioned: !1,
	centeredRotation: !0,
	centeredScaling: !1,
	dirty: !0
}, Gr = Te({
	defaultEasing: () => Jr,
	easeInBack: () => gi,
	easeInBounce: () => bi,
	easeInCirc: () => ui,
	easeInCubic: () => Yr,
	easeInElastic: () => pi,
	easeInExpo: () => si,
	easeInOutBack: () => vi,
	easeInOutBounce: () => xi,
	easeInOutCirc: () => fi,
	easeInOutCubic: () => Zr,
	easeInOutElastic: () => hi,
	easeInOutExpo: () => li,
	easeInOutQuad: () => wi,
	easeInOutQuart: () => ei,
	easeInOutQuint: () => ri,
	easeInOutSine: () => oi,
	easeInQuad: () => Si,
	easeInQuart: () => Qr,
	easeInQuint: () => ti,
	easeInSine: () => ii,
	easeOutBack: () => _i,
	easeOutBounce: () => yi,
	easeOutCirc: () => di,
	easeOutCubic: () => Xr,
	easeOutElastic: () => mi,
	easeOutExpo: () => ci,
	easeOutQuad: () => Ci,
	easeOutQuart: () => $r,
	easeOutQuint: () => ni,
	easeOutSine: () => ai
}), Kr = (e, t, n, r) => (e < Math.abs(t) ? (e = t, r = n / 4) : r = t === 0 && e === 0 ? n / Ge * Math.asin(1) : n / Ge * Math.asin(t / e), {
	a: e,
	c: t,
	p: n,
	s: r
}), qr = (e, t, n, r, i) => e * 2 ** (10 * --r) * Math.sin((r * i - t) * Ge / n), Jr = (e, t, n, r) => -n * Math.cos(e / r * Ue) + n + t, Yr = (e, t, n, r) => n * (e / r) ** 3 + t, Xr = (e, t, n, r) => n * ((e / r - 1) ** 3 + 1) + t, Zr = (e, t, n, r) => (e /= r / 2) < 1 ? n / 2 * e ** 3 + t : n / 2 * ((e - 2) ** 3 + 2) + t, Qr = (e, t, n, r) => n * (e /= r) * e ** 3 + t, $r = (e, t, n, r) => -n * ((e = e / r - 1) * e ** 3 - 1) + t, ei = (e, t, n, r) => (e /= r / 2) < 1 ? n / 2 * e ** 4 + t : -n / 2 * ((e -= 2) * e ** 3 - 2) + t, ti = (e, t, n, r) => n * (e / r) ** 5 + t, ni = (e, t, n, r) => n * ((e / r - 1) ** 5 + 1) + t, ri = (e, t, n, r) => (e /= r / 2) < 1 ? n / 2 * e ** 5 + t : n / 2 * ((e - 2) ** 5 + 2) + t, ii = (e, t, n, r) => -n * Math.cos(e / r * Ue) + n + t, ai = (e, t, n, r) => n * Math.sin(e / r * Ue) + t, oi = (e, t, n, r) => -n / 2 * (Math.cos(Math.PI * e / r) - 1) + t, si = (e, t, n, r) => e === 0 ? t : n * 2 ** (10 * (e / r - 1)) + t, ci = (e, t, n, r) => e === r ? t + n : n * -(2 ** (-10 * e / r) + 1) + t, li = (e, t, n, r) => e === 0 ? t : e === r ? t + n : (e /= r / 2) < 1 ? n / 2 * 2 ** (10 * (e - 1)) + t : n / 2 * -(2 ** (-10 * (e - 1)) + 2) + t, ui = (e, t, n, r) => -n * (Math.sqrt(1 - (e /= r) * e) - 1) + t, di = (e, t, n, r) => n * Math.sqrt(1 - (e = e / r - 1) * e) + t, fi = (e, t, n, r) => (e /= r / 2) < 1 ? -n / 2 * (Math.sqrt(1 - e ** 2) - 1) + t : n / 2 * (Math.sqrt(1 - (e -= 2) * e) + 1) + t, pi = (e, t, n, r) => {
	let i = n, a = 0;
	if (e === 0) return t;
	if ((e /= r) === 1) return t + n;
	a ||= .3 * r;
	let { a: o, s, p: c } = Kr(i, n, a, 1.70158);
	return -qr(o, s, c, e, r) + t;
}, mi = (e, t, n, r) => {
	let i = n, a = 0;
	if (e === 0) return t;
	if ((e /= r) === 1) return t + n;
	a ||= .3 * r;
	let { a: o, s, p: c, c: l } = Kr(i, n, a, 1.70158);
	return o * 2 ** (-10 * e) * Math.sin((e * r - s) * Ge / c) + l + t;
}, hi = (e, t, n, r) => {
	let i = n, a = 0;
	if (e === 0) return t;
	if ((e /= r / 2) == 2) return t + n;
	a ||= .3 * 1.5 * r;
	let { a: o, s, p: c, c: l } = Kr(i, n, a, 1.70158);
	return e < 1 ? -.5 * qr(o, s, c, e, r) + t : o * 2 ** (-10 * --e) * Math.sin((e * r - s) * Ge / c) * .5 + l + t;
}, gi = (e, t, n, r, i = 1.70158) => n * (e /= r) * e * ((i + 1) * e - i) + t, _i = (e, t, n, r, i = 1.70158) => n * ((e = e / r - 1) * e * ((i + 1) * e + i) + 1) + t, vi = (e, t, n, r, i = 1.70158) => (e /= r / 2) < 1 ? n / 2 * (e * e * ((1 + (i *= 1.525)) * e - i)) + t : n / 2 * ((e -= 2) * e * ((1 + (i *= 1.525)) * e + i) + 2) + t, yi = (e, t, n, r) => (e /= r) < 1 / 2.75 ? n * (7.5625 * e * e) + t : e < 2 / 2.75 ? n * (7.5625 * (e -= 1.5 / 2.75) * e + .75) + t : e < 2.5 / 2.75 ? n * (7.5625 * (e -= 2.25 / 2.75) * e + .9375) + t : n * (7.5625 * (e -= 2.625 / 2.75) * e + .984375) + t, bi = (e, t, n, r) => n - yi(r - e, 0, n, r) + t, xi = (e, t, n, r) => e < r / 2 ? .5 * bi(2 * e, 0, n, r) + t : .5 * yi(2 * e - r, 0, n, r) + .5 * n + t, Si = (e, t, n, r) => n * (e /= r) * e + t, Ci = (e, t, n, r) => -n * (e /= r) * (e - 2) + t, wi = (e, t, n, r) => (e /= r / 2) < 1 ? n / 2 * e ** 2 + t : -n / 2 * (--e * (e - 2) - 1) + t, Ti = () => !1, Ei = class {
	constructor({ startValue: e, byValue: t, duration: n = 500, delay: r = 0, easing: i = Jr, onStart: a = He, onChange: o = He, onComplete: s = He, abort: c = Ti, target: l }) {
		L(this, "_state", "pending"), L(this, "durationProgress", 0), L(this, "valueProgress", 0), this.tick = this.tick.bind(this), this.duration = n, this.delay = r, this.easing = i, this._onStart = a, this._onChange = o, this._onComplete = s, this._abort = c, this.target = l, this.startValue = e, this.byValue = t, this.value = this.startValue, this.endValue = Object.freeze(this.calculate(this.duration).value);
	}
	get state() {
		return this._state;
	}
	isDone() {
		return this._state === "aborted" || this._state === "completed";
	}
	start() {
		let e = (e) => {
			this._state === "pending" && (this.startTime = e || +/* @__PURE__ */ new Date(), this._state = "running", this._onStart(), this.tick(this.startTime));
		};
		this.register(), this.delay > 0 ? this.timeout = Re().setTimeout(() => Tt(e), this.delay) : Tt(e);
	}
	tick(e) {
		let t = (e || +/* @__PURE__ */ new Date()) - this.startTime, n = Math.min(t, this.duration);
		this.durationProgress = n / this.duration;
		let { value: r, valueProgress: i } = this.calculate(n);
		this.value = Object.freeze(r), this.valueProgress = i, this._state !== "aborted" && (this._abort(this.value, this.valueProgress, this.durationProgress) ? (this._state = "aborted", this.unregister()) : t >= this.duration ? (this.durationProgress = this.valueProgress = 1, this._onChange(this.endValue, this.valueProgress, this.durationProgress), this._state = "completed", this._onComplete(this.endValue, this.valueProgress, this.durationProgress), this.unregister(), this.timeout = null) : (this._onChange(this.value, this.valueProgress, this.durationProgress), Tt(this.tick)));
	}
	register() {
		gt.push(this);
	}
	unregister() {
		gt.remove(this);
	}
	abort() {
		this._state = "aborted", this.unregister(), this.timeout && Re().clearTimeout(this.timeout);
	}
}, Di = class extends Ei {
	constructor({ startValue: e = 0, endValue: t = 100, ...n }) {
		super({
			...n,
			startValue: e,
			byValue: t - e
		});
	}
	calculate(e) {
		let t = this.easing(e, this.startValue, this.byValue, this.duration);
		return {
			value: t,
			valueProgress: Math.abs((t - this.startValue) / this.byValue)
		};
	}
}, Oi = class extends Ei {
	constructor({ startValue: e = [0], endValue: t = [100], ...n }) {
		super({
			...n,
			startValue: e,
			byValue: t.map((t, n) => t - e[n])
		});
	}
	calculate(e) {
		let t = this.startValue.map((t, n) => this.easing(e, t, this.byValue[n], this.duration, n));
		return {
			value: t,
			valueProgress: Math.abs((t[0] - this.startValue[0]) / this.byValue[0])
		};
	}
}, ki = (e, t, n, r) => t + n * (1 - Math.cos(e / r * Ue)), Ai = (e) => e && ((t, n, r) => e(new hr(t).toRgba(), n, r)), ji = class extends Ei {
	constructor({ startValue: e, endValue: t, easing: n = ki, onChange: r, onComplete: i, abort: a, ...o }) {
		let s = new hr(e).getSource(), c = new hr(t).getSource();
		super({
			...o,
			startValue: s,
			byValue: c.map((e, t) => e - s[t]),
			easing: n,
			onChange: Ai(r),
			onComplete: Ai(i),
			abort: Ai(a)
		});
	}
	calculate(e) {
		let [t, n, r, i] = this.startValue.map((t, n) => this.easing(e, t, this.byValue[n], this.duration, n)), a = [...[
			t,
			n,
			r
		].map(Math.round), Vr(0, i, 1)];
		return {
			value: a,
			valueProgress: a.map((e, t) => this.byValue[t] === 0 ? 0 : Math.abs((e - this.startValue[t]) / this.byValue[t])).find((e) => e !== 0) || 0
		};
	}
};
function Mi(e) {
	let t = ((e) => Array.isArray(e.startValue) || Array.isArray(e.endValue))(e) ? new Oi(e) : new Di(e);
	return t.start(), t;
}
function Ni(e) {
	let t = new ji(e);
	return t.start(), t;
}
var Pi = class e {
	constructor(e) {
		this.status = e, this.points = [];
	}
	includes(e) {
		return this.points.some((t) => t.eq(e));
	}
	append(...e) {
		return this.points = this.points.concat(e.filter((e) => !this.includes(e))), this;
	}
	static isPointContained(e, t, n, r = !1) {
		if (t.eq(n)) return e.eq(t);
		if (t.x === n.x) return e.x === t.x && (r || e.y >= Math.min(t.y, n.y) && e.y <= Math.max(t.y, n.y));
		if (t.y === n.y) return e.y === t.y && (r || e.x >= Math.min(t.x, n.x) && e.x <= Math.max(t.x, n.x));
		{
			let i = Hn(t, n), a = Hn(t, e).divide(i);
			return r ? Math.abs(a.x) === Math.abs(a.y) : a.x === a.y && a.x >= 0 && a.x <= 1;
		}
	}
	static isPointInPolygon(e, t) {
		let n = new H(e).setX(Math.min(e.x - 1, ...t.map((e) => e.x))), r = 0;
		for (let i = 0; i < t.length; i++) {
			let a = this.intersectSegmentSegment(t[i], t[(i + 1) % t.length], e, n);
			if (a.includes(e)) return !0;
			r += Number(a.status === "Intersection");
		}
		return r % 2 == 1;
	}
	static intersectLineLine(t, n, r, i, a = !0, o = !0) {
		let s = n.x - t.x, c = n.y - t.y, l = i.x - r.x, u = i.y - r.y, d = t.x - r.x, f = t.y - r.y, p = l * f - u * d, m = s * f - c * d, h = u * s - l * c;
		if (h !== 0) {
			let n = p / h, r = m / h;
			return (a || 0 <= n && n <= 1) && (o || 0 <= r && r <= 1) ? new e("Intersection").append(new H(t.x + n * s, t.y + n * c)) : new e();
		}
		return new e(p === 0 || m === 0 ? a || o || e.isPointContained(t, r, i) || e.isPointContained(n, r, i) || e.isPointContained(r, t, n) || e.isPointContained(i, t, n) ? "Coincident" : void 0 : "Parallel");
	}
	static intersectSegmentLine(t, n, r, i) {
		return e.intersectLineLine(t, n, r, i, !1, !0);
	}
	static intersectSegmentSegment(t, n, r, i) {
		return e.intersectLineLine(t, n, r, i, !1, !1);
	}
	static intersectLinePolygon(t, n, r, i = !0) {
		let a = new e(), o = r.length;
		for (let s, c, l, u = 0; u < o; u++) {
			if (s = r[u], c = r[(u + 1) % o], l = e.intersectLineLine(t, n, s, c, i, !1), l.status === "Coincident") return l;
			a.append(...l.points);
		}
		return a.points.length > 0 && (a.status = "Intersection"), a;
	}
	static intersectSegmentPolygon(t, n, r) {
		return e.intersectLinePolygon(t, n, r, !1);
	}
	static intersectPolygonPolygon(t, n) {
		let r = new e(), i = t.length, a = [];
		for (let o = 0; o < i; o++) {
			let s = t[o], c = t[(o + 1) % i], l = e.intersectSegmentPolygon(s, c, n);
			l.status === "Coincident" ? (a.push(l), r.append(s, c)) : r.append(...l.points);
		}
		return a.length > 0 && a.length === t.length ? new e("Coincident") : (r.points.length > 0 && (r.status = "Intersection"), r);
	}
	static intersectPolygonRectangle(t, n, r) {
		let i = n.min(r), a = n.max(r), o = new H(a.x, i.y), s = new H(i.x, a.y);
		return e.intersectPolygonPolygon(t, [
			i,
			o,
			a,
			s
		]);
	}
}, Fi = class extends wt {
	getX() {
		return this.getXY().x;
	}
	setX(e) {
		this.setXY(this.getXY().setX(e));
	}
	getY() {
		return this.getXY().y;
	}
	setY(e) {
		this.setXY(this.getXY().setY(e));
	}
	getRelativeX() {
		return this.left;
	}
	setRelativeX(e) {
		this.left = e;
	}
	getRelativeY() {
		return this.top;
	}
	setRelativeY(e) {
		this.top = e;
	}
	getXY() {
		let e = this.getRelativeXY();
		return this.group ? W(e, this.group.calcTransformMatrix()) : e;
	}
	setXY(e, t, n) {
		this.group && (e = W(e, Lt(this.group.calcTransformMatrix()))), this.setRelativeXY(e, t, n);
	}
	getRelativeXY() {
		return new H(this.left, this.top);
	}
	setRelativeXY(e, t = this.originX, n = this.originY) {
		this.setPositionByOrigin(e, t, n);
	}
	isStrokeAccountedForInDimensions() {
		return !1;
	}
	getCoords() {
		let { tl: e, tr: t, br: n, bl: r } = this.aCoords ||= this.calcACoords(), i = [
			e,
			t,
			n,
			r
		];
		if (this.group) {
			let e = this.group.calcTransformMatrix();
			return i.map((t) => W(t, e));
		}
		return i;
	}
	intersectsWithRect(e, t) {
		return Pi.intersectPolygonRectangle(this.getCoords(), e, t).status === "Intersection";
	}
	intersectsWithObject(e) {
		let t = Pi.intersectPolygonPolygon(this.getCoords(), e.getCoords());
		return t.status === "Intersection" || t.status === "Coincident" || e.isContainedWithinObject(this) || this.isContainedWithinObject(e);
	}
	isContainedWithinObject(e) {
		return this.getCoords().every((t) => e.containsPoint(t));
	}
	isContainedWithinRect(e, t) {
		let { left: n, top: r, width: i, height: a } = this.getBoundingRect();
		return n >= e.x && n + i <= t.x && r >= e.y && r + a <= t.y;
	}
	isOverlapping(e) {
		return this.intersectsWithObject(e) || this.isContainedWithinObject(e) || e.isContainedWithinObject(this);
	}
	containsPoint(e) {
		return Pi.isPointInPolygon(e, this.getCoords());
	}
	isOnScreen() {
		if (!this.canvas) return !1;
		let { tl: e, br: t } = this.canvas.vptCoords;
		return !!this.getCoords().some((n) => n.x <= t.x && n.x >= e.x && n.y <= t.y && n.y >= e.y) || !!this.intersectsWithRect(e, t) || this.containsPoint(e.midPointFrom(t));
	}
	isPartiallyOnScreen() {
		if (!this.canvas) return !1;
		let { tl: e, br: t } = this.canvas.vptCoords;
		return !!this.intersectsWithRect(e, t) || this.getCoords().every((n) => (n.x >= t.x || n.x <= e.x) && (n.y >= t.y || n.y <= e.y)) && this.containsPoint(e.midPointFrom(t));
	}
	getBoundingRect() {
		return Dn(this.getCoords());
	}
	getScaledWidth() {
		return this._getTransformedDimensions().x;
	}
	getScaledHeight() {
		return this._getTransformedDimensions().y;
	}
	scale(e) {
		this._set(st, e), this._set(ct, e), this.setCoords();
	}
	scaleToWidth(e) {
		let t = this.getBoundingRect().width / this.getScaledWidth();
		return this.scale(e / this.width / t);
	}
	scaleToHeight(e) {
		let t = this.getBoundingRect().height / this.getScaledHeight();
		return this.scale(e / this.height / t);
	}
	getCanvasRetinaScaling() {
		return this.canvas?.getRetinaScaling() || 1;
	}
	getTotalAngle() {
		return this.group ? Ft(zt(this.calcTransformMatrix())) : this.angle;
	}
	getViewportTransform() {
		return this.canvas?.viewportTransform || qe.concat();
	}
	calcACoords() {
		let e = Wt({ angle: this.angle }), { x: t, y: n } = this.getRelativeCenterPoint(), r = G(Ut(t, n), e), i = this._getTransformedDimensions(), a = i.x / 2, o = i.y / 2;
		return {
			tl: W({
				x: -a,
				y: -o
			}, r),
			tr: W({
				x: a,
				y: -o
			}, r),
			bl: W({
				x: -a,
				y: o
			}, r),
			br: W({
				x: a,
				y: o
			}, r)
		};
	}
	setCoords() {
		this.aCoords = this.calcACoords();
	}
	transformMatrixKey(e = !1) {
		let t = [];
		return !e && this.group && (t = this.group.transformMatrixKey(e)), t.push(this.top, this.left, this.width, this.height, this.scaleX, this.scaleY, this.angle, this.strokeWidth, this.skewX, this.skewY, +this.flipX, +this.flipY, J(this.originX), J(this.originY)), t;
	}
	calcTransformMatrix(e = !1) {
		let t = this.calcOwnMatrix();
		if (e || !this.group) return t;
		let n = this.transformMatrixKey(e), r = this.matrixCache;
		return r && r.key.every((e, t) => e === n[t]) ? r.value : (this.group && (t = G(this.group.calcTransformMatrix(!1), t)), this.matrixCache = {
			key: n,
			value: t
		}, t);
	}
	calcOwnMatrix() {
		let e = this.transformMatrixKey(!0), t = this.ownMatrixCache;
		if (t && t.key.every((t, n) => t === e[n])) return t.value;
		let n = this.getRelativeCenterPoint(), r = Xt({
			angle: this.angle,
			translateX: n.x,
			translateY: n.y,
			scaleX: this.scaleX,
			scaleY: this.scaleY,
			skewX: this.skewX,
			skewY: this.skewY,
			flipX: this.flipX,
			flipY: this.flipY
		});
		return this.ownMatrixCache = {
			key: e,
			value: r
		}, r;
	}
	_getNonTransformedDimensions() {
		return new H(this.width, this.height).scalarAdd(this.strokeWidth);
	}
	_calculateCurrentDimensions(e) {
		let t = this.canvas?.viewportTransform, n = this._getTransformedDimensions(e);
		return t ? n.multiply(new H(Bt(t), Vt(t))).scalarAdd(2 * this.padding) : n.scalarAdd(2 * this.padding);
	}
	_getTransformedDimensions(e = {}) {
		let t = {
			scaleX: this.scaleX,
			scaleY: this.scaleY,
			skewX: this.skewX,
			skewY: this.skewY,
			width: this.width,
			height: this.height,
			strokeWidth: this.strokeWidth,
			...e
		}, n = t.strokeWidth, r = n, i = 0;
		this.strokeUniform && (r = 0, i = n);
		let a = t.width + r, o = t.height + r, s;
		return s = t.skewX === 0 && t.skewY === 0 ? new H(a * t.scaleX, o * t.scaleY) : Nn(a, o, Yt(t)), s.scalarAdd(i);
	}
	translateToGivenOrigin(e, t, n, r, i) {
		let a = e.x, o = e.y, s = J(r) - J(t), c = J(i) - J(n);
		if (s || c) {
			let e = this._getTransformedDimensions();
			a += s * e.x, o += c * e.y;
		}
		return new H(a, o);
	}
	translateToCenterPoint(e, t, n) {
		if (t === "center" && n === "center") return e;
		let r = this.translateToGivenOrigin(e, t, n, z, z);
		return this.angle ? r.rotate(U(this.angle), e) : r;
	}
	translateToOriginPoint(e, t, n) {
		let r = this.translateToGivenOrigin(e, z, z, t, n);
		return this.angle ? r.rotate(U(this.angle), e) : r;
	}
	getCenterPoint() {
		let e = this.getRelativeCenterPoint();
		return this.group ? W(e, this.group.calcTransformMatrix()) : e;
	}
	getRelativeCenterPoint() {
		return this.translateToCenterPoint(new H(this.left, this.top), this.originX, this.originY);
	}
	getPointByOrigin(e, t) {
		return this.getPositionByOrigin(e, t);
	}
	getPositionByOrigin(e, t) {
		return this.translateToOriginPoint(this.getRelativeCenterPoint(), e, t);
	}
	setPositionByOrigin(e, t, n) {
		let r = this.translateToCenterPoint(e, t, n), i = this.translateToOriginPoint(r, this.originX, this.originY);
		this.set({
			left: i.x,
			top: i.y
		});
	}
	_getLeftTopCoords() {
		return this.getPositionByOrigin(B, "top");
	}
	positionByLeftTop(e) {
		return this.setPositionByOrigin(e, B, "top");
	}
}, Ii = class e extends Fi {
	static getDefaults() {
		return e.ownDefaults;
	}
	get type() {
		let e = this.constructor.type;
		return e === "FabricObject" ? "object" : e.toLowerCase();
	}
	set type(e) {
		ke("warn", "Setting type has no effect", e);
	}
	constructor(t) {
		super(), L(this, "_cacheContext", null), Object.assign(this, e.ownDefaults), this.setOptions(t);
	}
	_createCacheCanvas() {
		this._cacheCanvas = kt(), this._cacheContext = this._cacheCanvas.getContext("2d"), this._updateCacheCanvas(), this.dirty = !0;
	}
	_limitCacheSize(e) {
		let t = e.width, n = e.height, r = R.maxCacheSideLimit, i = R.minCacheSideLimit;
		if (t <= r && n <= r && t * n <= R.perfLimitSizeTotal) return t < i && (e.width = i), n < i && (e.height = i), e;
		let a = t / n, [o, s] = Be.limitDimsByArea(a), c = Vr(i, o, r), l = Vr(i, s, r);
		return t > c && (e.zoomX /= t / c, e.width = c, e.capped = !0), n > l && (e.zoomY /= n / l, e.height = l, e.capped = !0), e;
	}
	_getCacheCanvasDimensions() {
		let e = this.getTotalObjectScaling(), t = this._getTransformedDimensions({
			skewX: 0,
			skewY: 0
		}), n = t.x * e.x / this.scaleX, r = t.y * e.y / this.scaleY;
		return {
			width: Math.ceil(n + 2),
			height: Math.ceil(r + 2),
			zoomX: e.x,
			zoomY: e.y,
			x: n,
			y: r
		};
	}
	_updateCacheCanvas() {
		let e = this._cacheCanvas, t = this._cacheContext, { width: n, height: r, zoomX: i, zoomY: a, x: o, y: s } = this._limitCacheSize(this._getCacheCanvasDimensions()), c = n !== e.width || r !== e.height, l = this.zoomX !== i || this.zoomY !== a;
		if (!e || !t) return !1;
		if (c || l) {
			n !== e.width || r !== e.height ? (e.width = n, e.height = r) : (t.setTransform(1, 0, 0, 1, 0, 0), t.clearRect(0, 0, e.width, e.height));
			let c = o / 2, l = s / 2;
			return this.cacheTranslationX = Math.round(e.width / 2 - c) + c, this.cacheTranslationY = Math.round(e.height / 2 - l) + l, t.translate(this.cacheTranslationX, this.cacheTranslationY), t.scale(i, a), this.zoomX = i, this.zoomY = a, !0;
		}
		return !1;
	}
	setOptions(e = {}) {
		this._setOptions(e);
	}
	transform(e) {
		let t = this.group && !this.group._transformDone || this.group && this.canvas && e === this.canvas.contextTop, n = this.calcTransformMatrix(!t);
		e.transform(n[0], n[1], n[2], n[3], n[4], n[5]);
	}
	getObjectScaling() {
		if (!this.group) return new H(Math.abs(this.scaleX), Math.abs(this.scaleY));
		let e = Ht(this.calcTransformMatrix());
		return new H(Math.abs(e.scaleX), Math.abs(e.scaleY));
	}
	getTotalObjectScaling() {
		let e = this.getObjectScaling();
		if (this.canvas) {
			let t = this.canvas.getZoom(), n = this.getCanvasRetinaScaling();
			return e.scalarMultiply(t * n);
		}
		return e;
	}
	getObjectOpacity() {
		let e = this.opacity;
		return this.group && (e *= this.group.getObjectOpacity()), e;
	}
	_constrainScale(e) {
		return Math.abs(e) < this.minScaleLimit ? e < 0 ? -this.minScaleLimit : this.minScaleLimit : e === 0 ? 1e-4 : e;
	}
	_set(e, t) {
		e !== "scaleX" && e !== "scaleY" || (t = this._constrainScale(t)), e === "scaleX" && t < 0 ? (this.flipX = !this.flipX, t *= -1) : e === "scaleY" && t < 0 ? (this.flipY = !this.flipY, t *= -1) : e !== "shadow" || !t || t instanceof Br || (t = new Br(t));
		let n = this[e] !== t;
		return this[e] = t, n && this.constructor.cacheProperties.includes(e) && (this.dirty = !0), this.parent && (this.dirty || n && this.constructor.stateProperties.includes(e)) && this.parent._set("dirty", !0), this;
	}
	isNotVisible() {
		return this.opacity === 0 || !this.width && !this.height && this.strokeWidth === 0 || !this.visible;
	}
	render(e) {
		this.isNotVisible() || this.canvas && this.canvas.skipOffscreen && !this.group && !this.isOnScreen() || (e.save(), this._setupCompositeOperation(e), this.drawSelectionBackground(e), this.transform(e), this._setOpacity(e), this._setShadow(e), this.shouldCache() ? (this.renderCache(), this.drawCacheOnCanvas(e)) : (this._removeCacheCanvas(), this.drawObject(e, !1, {}), this.dirty = !1), e.restore());
	}
	drawSelectionBackground(e) {}
	renderCache(e) {
		if (e ||= {}, this._cacheCanvas && this._cacheContext || this._createCacheCanvas(), this.isCacheDirty() && this._cacheContext) {
			let { zoomX: t, zoomY: n, cacheTranslationX: r, cacheTranslationY: i } = this, { width: a, height: o } = this._cacheCanvas;
			this.drawObject(this._cacheContext, e.forClipping, {
				zoomX: t,
				zoomY: n,
				cacheTranslationX: r,
				cacheTranslationY: i,
				width: a,
				height: o,
				parentClipPaths: []
			}), this.dirty = !1;
		}
	}
	_removeCacheCanvas() {
		this._cacheCanvas = void 0, this._cacheContext = null;
	}
	hasStroke() {
		return !!this.stroke && this.stroke !== "transparent" && this.strokeWidth !== 0;
	}
	hasFill() {
		return !!this.fill && this.fill !== "transparent";
	}
	needsItsOwnCache() {
		return !!(this.paintFirst === "stroke" && this.hasFill() && this.hasStroke() && this.shadow) || !!this.clipPath;
	}
	shouldCache() {
		return this.ownCaching = this.objectCaching && (!this.parent || !this.parent.isOnACache()) || this.needsItsOwnCache(), this.ownCaching;
	}
	willDrawShadow() {
		return !!this.shadow && (this.shadow.offsetX !== 0 || this.shadow.offsetY !== 0);
	}
	drawClipPathOnCache(e, t, n) {
		e.save(), e.globalCompositeOperation = t.inverted ? "destination-out" : "destination-in", e.setTransform(1, 0, 0, 1, 0, 0), e.drawImage(n, 0, 0), e.restore();
	}
	drawObject(e, t, n) {
		let r = this.fill, i = this.stroke;
		t ? (this.fill = "black", this.stroke = "", this._setClippingProperties(e)) : this._renderBackground(e), this.fire("before:render", { ctx: e }), this._render(e), this._drawClipPath(e, this.clipPath, n), this.fill = r, this.stroke = i;
	}
	createClipPathLayer(e, t) {
		let n = Mt(t), r = n.getContext("2d");
		if (r.translate(t.cacheTranslationX, t.cacheTranslationY), r.scale(t.zoomX, t.zoomY), e._cacheCanvas = n, t.parentClipPaths.forEach((e) => {
			e.transform(r);
		}), t.parentClipPaths.push(e), e.absolutePositioned) {
			let e = Lt(this.calcTransformMatrix());
			r.transform(e[0], e[1], e[2], e[3], e[4], e[5]);
		}
		return e.transform(r), e.drawObject(r, !0, t), n;
	}
	_drawClipPath(e, t, n) {
		if (!t) return;
		t._transformDone = !0;
		let r = this.createClipPathLayer(t, n);
		this.drawClipPathOnCache(e, t, r);
	}
	drawCacheOnCanvas(e) {
		e.scale(1 / this.zoomX, 1 / this.zoomY), e.drawImage(this._cacheCanvas, -this.cacheTranslationX, -this.cacheTranslationY);
	}
	isCacheDirty(e = !1) {
		if (this.isNotVisible()) return !1;
		let t = this._cacheCanvas, n = this._cacheContext;
		return !(!t || !n || e || !this._updateCacheCanvas()) || !!(this.dirty || this.clipPath && this.clipPath.absolutePositioned) && (t && n && !e && (n.save(), n.setTransform(1, 0, 0, 1, 0, 0), n.clearRect(0, 0, t.width, t.height), n.restore()), !0);
	}
	_renderBackground(e) {
		if (!this.backgroundColor) return;
		let t = this._getNonTransformedDimensions();
		e.fillStyle = this.backgroundColor, e.fillRect(-t.x / 2, -t.y / 2, t.x, t.y), this._removeShadow(e);
	}
	_setOpacity(e) {
		this.group && !this.group._transformDone ? e.globalAlpha = this.getObjectOpacity() : e.globalAlpha *= this.opacity;
	}
	_setStrokeStyles(e, t) {
		let n = t.stroke;
		n && (e.lineWidth = t.strokeWidth, e.lineCap = t.strokeLineCap, e.lineDashOffset = t.strokeDashOffset, e.lineJoin = t.strokeLineJoin, e.miterLimit = t.strokeMiterLimit, rn(n) ? n.gradientUnits === "percentage" || n.gradientTransform || n.patternTransform ? this._applyPatternForTransformedGradient(e, n) : (e.strokeStyle = n.toLive(e), this._applyPatternGradientTransform(e, n)) : e.strokeStyle = t.stroke);
	}
	_setFillStyles(e, { fill: t }) {
		t && (rn(t) ? (e.fillStyle = t.toLive(e), this._applyPatternGradientTransform(e, t)) : e.fillStyle = t);
	}
	_setClippingProperties(e) {
		e.globalAlpha = 1, e.strokeStyle = "transparent", e.fillStyle = "#000000";
	}
	_setLineDash(e, t) {
		t && t.length !== 0 && e.setLineDash(t);
	}
	_setShadow(e) {
		if (!this.shadow) return;
		let t = this.shadow, n = this.canvas, r = this.getCanvasRetinaScaling(), [i, , , a] = n?.viewportTransform || qe, o = i * r, s = a * r, c = t.nonScaling ? new H(1, 1) : this.getObjectScaling();
		e.shadowColor = t.color, e.shadowBlur = t.blur * R.browserShadowBlurConstant * (o + s) * (c.x + c.y) / 4, e.shadowOffsetX = t.offsetX * o * c.x, e.shadowOffsetY = t.offsetY * s * c.y;
	}
	_removeShadow(e) {
		this.shadow && (e.shadowColor = "", e.shadowBlur = e.shadowOffsetX = e.shadowOffsetY = 0);
	}
	_applyPatternGradientTransform(e, t) {
		if (!rn(t)) return {
			offsetX: 0,
			offsetY: 0
		};
		let n = t.gradientTransform || t.patternTransform, r = -this.width / 2 + t.offsetX || 0, i = -this.height / 2 + t.offsetY || 0;
		return t.gradientUnits === "percentage" ? e.transform(this.width, 0, 0, this.height, r, i) : e.transform(1, 0, 0, 1, r, i), n && e.transform(n[0], n[1], n[2], n[3], n[4], n[5]), {
			offsetX: r,
			offsetY: i
		};
	}
	_renderPaintInOrder(e) {
		this.paintFirst === "stroke" ? (this._renderStroke(e), this._renderFill(e)) : (this._renderFill(e), this._renderStroke(e));
	}
	_render(e) {}
	_renderFill(e) {
		this.fill && (e.save(), this._setFillStyles(e, this), this.fillRule === "evenodd" ? e.fill("evenodd") : e.fill(), e.restore());
	}
	_renderStroke(e) {
		if (this.stroke && this.strokeWidth !== 0) {
			if (this.shadow && !this.shadow.affectStroke && this._removeShadow(e), e.save(), this.strokeUniform) {
				let t = this.getObjectScaling();
				e.scale(1 / t.x, 1 / t.y);
			}
			this._setLineDash(e, this.strokeDashArray), this._setStrokeStyles(e, this), e.stroke(), e.restore();
		}
	}
	_applyPatternForTransformedGradient(e, t) {
		let n = this._limitCacheSize(this._getCacheCanvasDimensions()), r = this.getCanvasRetinaScaling(), i = n.x / this.scaleX / r, a = n.y / this.scaleY / r, o = Mt({
			width: Math.ceil(i),
			height: Math.ceil(a)
		}), s = o.getContext("2d");
		s && (s.beginPath(), s.moveTo(0, 0), s.lineTo(i, 0), s.lineTo(i, a), s.lineTo(0, a), s.closePath(), s.translate(i / 2, a / 2), s.scale(n.zoomX / this.scaleX / r, n.zoomY / this.scaleY / r), this._applyPatternGradientTransform(s, t), s.fillStyle = t.toLive(e), s.fill(), e.translate(-this.width / 2 - this.strokeWidth / 2, -this.height / 2 - this.strokeWidth / 2), e.scale(r * this.scaleX / n.zoomX, r * this.scaleY / n.zoomY), e.strokeStyle = s.createPattern(o, "no-repeat") ?? "");
	}
	_findCenterFromElement() {
		return new H(this.left + this.width / 2, this.top + this.height / 2);
	}
	clone(e) {
		let t = this.toObject(e);
		return this.constructor.fromObject(t);
	}
	cloneAsImage(e) {
		let t = this.toCanvasElement(e);
		return new (V.getClass("image"))(t);
	}
	toCanvasElement(e = {}) {
		let t = Mn(this), n = this.group, r = this.shadow, i = Math.abs, a = e.enableRetinaScaling ? ze() : 1, o = (e.multiplier || 1) * a, s = e.canvasProvider || ((e) => new Sn(e, {
			enableRetinaScaling: !1,
			renderOnAddRemove: !1,
			skipOffscreen: !1
		}));
		delete this.group, e.withoutTransform && jn(this), e.withoutShadow && (this.shadow = null), e.viewportTransform && Ln(this, this.getViewportTransform()), this.setCoords();
		let c = kt(), l = this.getBoundingRect(), u = this.shadow, d = new H();
		if (u) {
			let e = u.blur, t = u.nonScaling ? new H(1, 1) : this.getObjectScaling();
			d.x = 2 * Math.round(i(u.offsetX) + e) * i(t.x), d.y = 2 * Math.round(i(u.offsetY) + e) * i(t.y);
		}
		let f = l.width + d.x, p = l.height + d.y;
		c.width = Math.ceil(f), c.height = Math.ceil(p);
		let m = s(c);
		e.format === "jpeg" && (m.backgroundColor = "#fff"), this.setPositionByOrigin(new H(m.width / 2, m.height / 2), z, z);
		let h = this.canvas;
		m._objects = [this], this.set("canvas", m), this.setCoords();
		let g = m.toCanvasElement(o || 1, e);
		return this.set("canvas", h), this.shadow = r, n && (this.group = n), this.set(t), this.setCoords(), m._objects = [], m.destroy(), g;
	}
	toDataURL(e = {}) {
		return Nt(this.toCanvasElement(e), e.format || "png", e.quality || 1);
	}
	toBlob(e = {}) {
		return Pt(this.toCanvasElement(e), e.format || "png", e.quality || 1);
	}
	isType(...e) {
		return e.includes(this.constructor.type) || e.includes(this.type);
	}
	complexity() {
		return 1;
	}
	toJSON() {
		return this.toObject();
	}
	rotate(e) {
		let { centeredRotation: t, originX: n, originY: r } = this;
		if (t) {
			let { x: e, y: t } = this.getRelativeCenterPoint();
			this.originX = z, this.originY = z, this.left = e, this.top = t;
		}
		if (this.set("angle", e), t) {
			let { x: e, y: t } = this.getPositionByOrigin(n, r);
			this.left = e, this.top = t, this.originX = n, this.originY = r;
		}
	}
	setOnGroup() {}
	_setupCompositeOperation(e) {
		this.globalCompositeOperation && (e.globalCompositeOperation = this.globalCompositeOperation);
	}
	dispose() {
		gt.cancelByTarget(this), this.off(), this._set("canvas", void 0), this._cacheCanvas && Ie().dispose(this._cacheCanvas), this._cacheCanvas = void 0, this._cacheContext = null;
	}
	animate(e, t) {
		return Object.entries(e).reduce((e, [n, r]) => (e[n] = this._animate(n, r, t), e), {});
	}
	_animate(e, t, n = {}) {
		let r = e.split("."), i = this.constructor.colorProperties.includes(r[r.length - 1]), { abort: a, startValue: o, onChange: s, onComplete: c } = n, l = {
			...n,
			target: this,
			startValue: o ?? r.reduce((e, t) => e[t], this),
			endValue: t,
			abort: a?.bind(this),
			onChange: (e, t, n) => {
				r.reduce((t, n, i) => (i === r.length - 1 && (t[n] = e), t[n]), this), s && s(e, t, n);
			},
			onComplete: (e, t, n) => {
				this.setCoords(), c && c(e, t, n);
			}
		};
		return i ? Ni(l) : Mi(l);
	}
	isDescendantOf(e) {
		let { parent: t, group: n } = this;
		return t === e || n === e || !!t && t.isDescendantOf(e) || !!n && n !== t && n.isDescendantOf(e);
	}
	getAncestors() {
		let e = [], t = this;
		do
			t = t.parent, t && e.push(t);
		while (t);
		return e;
	}
	findCommonAncestors(e) {
		if (this === e) return {
			fork: [],
			otherFork: [],
			common: [this, ...this.getAncestors()]
		};
		let t = this.getAncestors(), n = e.getAncestors();
		if (t.length === 0 && n.length > 0 && this === n[n.length - 1]) return {
			fork: [],
			otherFork: [e, ...n.slice(0, n.length - 1)],
			common: [this]
		};
		for (let r, i = 0; i < t.length; i++) {
			if (r = t[i], r === e) return {
				fork: [this, ...t.slice(0, i)],
				otherFork: [],
				common: t.slice(i)
			};
			for (let a = 0; a < n.length; a++) {
				if (this === n[a]) return {
					fork: [],
					otherFork: [e, ...n.slice(0, a)],
					common: [this, ...t]
				};
				if (r === n[a]) return {
					fork: [this, ...t.slice(0, i)],
					otherFork: [e, ...n.slice(0, a)],
					common: t.slice(i)
				};
			}
		}
		return {
			fork: [this, ...t],
			otherFork: [e, ...n],
			common: []
		};
	}
	hasCommonAncestors(e) {
		let t = this.findCommonAncestors(e);
		return t && !!t.common.length;
	}
	isInFrontOf(e) {
		if (this === e) return;
		let t = this.findCommonAncestors(e);
		if (t.fork.includes(e)) return !0;
		if (t.otherFork.includes(this)) return !1;
		let n = t.common[0] || this.canvas;
		if (!n) return;
		let r = t.fork.pop(), i = t.otherFork.pop(), a = n._objects.indexOf(r), o = n._objects.indexOf(i);
		return a > -1 && a > o;
	}
	toObject(t = []) {
		let n = t.concat(e.customProperties, this.constructor.customProperties || []), r, i = R.NUM_FRACTION_DIGITS, { clipPath: a, fill: o, stroke: s, shadow: c, strokeDashArray: l, left: u, top: d, originX: f, originY: p, width: m, height: h, strokeWidth: g, strokeLineCap: _, strokeDashOffset: v, strokeLineJoin: y, strokeUniform: b, strokeMiterLimit: x, scaleX: S, scaleY: C, angle: w, flipX: T, flipY: E, opacity: D, visible: O, backgroundColor: k, fillRule: ee, paintFirst: A, globalCompositeOperation: te, skewX: j, skewY: ne } = this;
		a && !a.excludeFromExport && (r = a.toObject(n.concat("inverted", "absolutePositioned")));
		let M = (e) => K(e, i), re = {
			...en(this, n),
			type: this.constructor.type,
			version: Ve,
			originX: f,
			originY: p,
			left: M(u),
			top: M(d),
			width: M(m),
			height: M(h),
			fill: an(o) ? o.toObject() : o,
			stroke: an(s) ? s.toObject() : s,
			strokeWidth: M(g),
			strokeDashArray: l && l.concat(),
			strokeLineCap: _,
			strokeDashOffset: v,
			strokeLineJoin: y,
			strokeUniform: b,
			strokeMiterLimit: M(x),
			scaleX: M(S),
			scaleY: M(C),
			angle: M(w),
			flipX: T,
			flipY: E,
			opacity: M(D),
			shadow: c && c.toObject(),
			visible: O,
			backgroundColor: k,
			fillRule: ee,
			paintFirst: A,
			globalCompositeOperation: te,
			skewX: M(j),
			skewY: M(ne),
			...r ? { clipPath: r } : null
		};
		return this.includeDefaultValues ? re : this._removeDefaultValues(re);
	}
	toDatalessObject(e) {
		return this.toObject(e);
	}
	_removeDefaultValues(e) {
		let t = this.constructor.getDefaults(), n = Object.keys(t).length > 0 ? t : Object.getPrototypeOf(this);
		return tn(e, (e, t) => {
			if (t === "left" || t === "top" || t === "type") return !0;
			let r = n[t];
			return e !== r && !(Array.isArray(e) && Array.isArray(r) && e.length === 0 && r.length === 0);
		});
	}
	toString() {
		return `#<${this.constructor.type}>`;
	}
	static _fromObject({ type: e, ...t }, { extraParam: n, ...r } = {}) {
		return $t(t, r).then((e) => n ? (delete e[n], new this(t[n], e)) : new this(e));
	}
	static fromObject(e, t) {
		return this._fromObject(e, t);
	}
};
L(Ii, "stateProperties", Hr), L(Ii, "cacheProperties", Ur), L(Ii, "ownDefaults", Wr), L(Ii, "type", "FabricObject"), L(Ii, "colorProperties", [
	dt,
	ft,
	"backgroundColor"
]), L(Ii, "customProperties", []), V.setClass(Ii), V.setClass(Ii, "object");
var Li = (e, t) => {
	var n;
	let { transform: { target: r } } = t;
	(n = r.canvas) == null || n.fire(`object:${e}`, {
		...t,
		target: r
	}), r.fire(e, t);
}, Ri = (e, t, n) => (r, i, a, o) => {
	let s = t(r, i, a, o);
	return s && Li(e, {
		...tr(r, i, a, o),
		...n
	}), s;
};
function zi(e) {
	return (t, n, r, i) => {
		let { target: a, originX: o, originY: s } = n, c = a.getPositionByOrigin(o, s), l = e(t, n, r, i);
		return a.setPositionByOrigin(c, n.originX, n.originY), l;
	};
}
var Bi = (e, t, n, r) => (i, a, o, s) => {
	let c = rr(a, a.originX, a.originY, o, s)[n], l = J(a[t]);
	if (l === 0 || l > 0 && c < 0 || l < 0 && c > 0) {
		let { target: t } = a, n = t.strokeWidth / (t.strokeUniform ? t[r] : 1), i = Qn(a) ? 2 : 1, o = t[e], s = Math.abs(c * i / t[r]) - n;
		return t.set(e, Math.max(s, 1)), o !== t[e];
	}
	return !1;
}, Vi = Bi("width", "originX", "x", "scaleX"), Hi = Bi("height", "originY", "y", "scaleY"), Ui = Ri(rt, zi(Vi)), Wi = Ri(rt, zi(Hi));
function Gi(e, t, n, r, i) {
	e.save();
	let { stroke: a, xSize: o, ySize: s, opName: c } = this.commonRenderProps(e, t, n, i, r), l = o;
	o > s ? e.scale(1, s / o) : s > o && (l = s, e.scale(o / s, 1)), e.beginPath(), e.arc(0, 0, l / 2, 0, Ge, !1), e[c](), a && e.stroke(), e.restore();
}
function Ki(e, t, n, r, i) {
	e.save();
	let { stroke: a, xSize: o, ySize: s, opName: c } = this.commonRenderProps(e, t, n, i, r), l = o / 2, u = s / 2;
	e[`${c}Rect`](-l, -u, o, s), a && e.strokeRect(-l, -u, o, s), e.restore();
}
var qi = class {
	constructor(e) {
		L(this, "visible", !0), L(this, "actionName", ot), L(this, "angle", 0), L(this, "x", 0), L(this, "y", 0), L(this, "offsetX", 0), L(this, "offsetY", 0), L(this, "sizeX", 0), L(this, "sizeY", 0), L(this, "touchSizeX", 0), L(this, "touchSizeY", 0), L(this, "cursorStyle", "crosshair"), L(this, "withConnection", !1), Object.assign(this, e);
	}
	getTransformAnchorPoint() {
		return this.transformAnchorPoint ?? new H(.5 - this.x, .5 - this.y);
	}
	shouldActivate(e, t, n, { tl: r, tr: i, br: a, bl: o }) {
		return t.canvas?.getActiveObject() === t && t.isControlVisible(e) && Pi.isPointInPolygon(n, [
			r,
			i,
			a,
			o
		]);
	}
	getActionHandler(e, t, n) {
		return this.actionHandler;
	}
	getMouseDownHandler(e, t, n) {
		return this.mouseDownHandler;
	}
	getMouseUpHandler(e, t, n) {
		return this.mouseUpHandler;
	}
	cursorStyleHandler(e, t, n, r) {
		return t.cursorStyle;
	}
	getActionName(e, t, n) {
		return t.actionName;
	}
	getVisibility(e, t) {
		return e._controlsVisibility?.[t] ?? this.visible;
	}
	setVisibility(e, t, n) {
		this.visible = e;
	}
	positionHandler(e, t, n, r) {
		return new H(this.x * e.x + this.offsetX, this.y * e.y + this.offsetY).transform(t);
	}
	calcCornerCoords(e, t, n, r, i, a) {
		let o = Rt([
			Ut(n, r),
			Wt({ angle: e }),
			Gt((i ? this.touchSizeX : this.sizeX) || t, (i ? this.touchSizeY : this.sizeY) || t)
		]);
		return {
			tl: new H(-.5, -.5).transform(o),
			tr: new H(.5, -.5).transform(o),
			br: new H(.5, .5).transform(o),
			bl: new H(-.5, .5).transform(o)
		};
	}
	commonRenderProps(e, t, n, r, i = {}) {
		let { cornerSize: a, cornerColor: o, transparentCorners: s, cornerStrokeColor: c } = i, l = a || r.cornerSize, u = this.sizeX || l, d = this.sizeY || l, f = s === void 0 ? r.transparentCorners : s, p = f ? ft : dt, m = c || r.cornerStrokeColor, h = !f && !!m;
		return e.fillStyle = o || r.cornerColor || "", e.strokeStyle = m || "", e.translate(t, n), e.rotate(U(r.getTotalAngle())), {
			stroke: h,
			xSize: u,
			ySize: d,
			transparentCorners: f,
			opName: p
		};
	}
	render(e, t, n, r, i) {
		((r ||= {}).cornerStyle || i.cornerStyle) === "circle" ? Gi.call(this, e, t, n, r, i) : Ki.call(this, e, t, n, r, i);
	}
}, Ji = (e, t, n) => n.lockRotation ? Zn : t.cursorStyle, Yi = Ri(et, zi((e, { target: t, ex: n, ey: r, theta: i, originX: a, originY: o }, s, c) => {
	let l = t.getPositionByOrigin(a, o);
	if (er(t, "lockRotation")) return !1;
	let u = Math.atan2(r - l.y, n - l.x), d = Ft(Math.atan2(c - l.y, s - l.x) - u + i);
	if (t.snapAngle && t.snapAngle > 0) {
		let e = t.snapAngle, n = t.snapThreshold || e, r = Math.ceil(d / e) * e, i = Math.floor(d / e) * e;
		Math.abs(d - i) < n ? d = i : Math.abs(d - r) < n && (d = r);
	}
	d < 0 && (d = 360 + d), d %= 360;
	let f = t.angle !== d;
	return t.angle = d, f;
}));
function Xi(e, t) {
	let n = t.canvas, r = e[n.uniScaleKey];
	return n.uniformScaling && !r || !n.uniformScaling && r;
}
function Zi(e, t, n) {
	let r = er(e, "lockScalingX"), i = er(e, "lockScalingY");
	if (r && i || !t && (r || i) && n || r && t === "x" || i && t === "y") return !0;
	let { width: a, height: o, strokeWidth: s } = e;
	return a === 0 && s === 0 && t !== "y" || o === 0 && s === 0 && t !== "x";
}
var Qi = [
	"e",
	"se",
	"s",
	"sw",
	"w",
	"nw",
	"n",
	"ne",
	"e"
], $i = (e, t, n, r) => {
	let i = Xi(e, n);
	return Zi(n, t.x !== 0 && t.y === 0 ? "x" : t.x === 0 && t.y !== 0 ? "y" : "", i) ? Zn : `${Qi[nr(n, 0, r)]}-resize`;
};
function ea(e, t, n, r, i = {}) {
	let a = t.target, o = i.by, s = Xi(e, a), c, l, u, d, f, p;
	if (Zi(a, o, s)) return !1;
	if (t.gestureScale) l = t.scaleX * t.gestureScale, u = t.scaleY * t.gestureScale;
	else {
		if (c = rr(t, t.originX, t.originY, n, r), f = o === "y" ? 1 : Math.sign(c.x || t.signX || 1), p = o === "x" ? 1 : Math.sign(c.y || t.signY || 1), t.signX ||= f, t.signY ||= p, er(a, "lockScalingFlip") && (t.signX !== f || t.signY !== p)) return !1;
		if (d = a._getTransformedDimensions(), s && !o) {
			let e = Math.abs(c.x) + Math.abs(c.y), { original: n } = t, r = e / (Math.abs(d.x * n.scaleX / a.scaleX) + Math.abs(d.y * n.scaleY / a.scaleY));
			l = n.scaleX * r, u = n.scaleY * r;
		} else l = Math.abs(c.x * a.scaleX / d.x), u = Math.abs(c.y * a.scaleY / d.y);
		Qn(t) && (l *= 2, u *= 2), t.signX !== f && o !== "y" && (t.originX = $n(t.originX), l *= -1, t.signX = f), t.signY !== p && o !== "x" && (t.originY = $n(t.originY), u *= -1, t.signY = p);
	}
	let m = a.scaleX, h = a.scaleY;
	return o ? (o === "x" && a.set("scaleX", l), o === "y" && a.set("scaleY", u)) : (!er(a, "lockScalingX") && a.set("scaleX", l), !er(a, "lockScalingY") && a.set("scaleY", u)), m !== a.scaleX || h !== a.scaleY;
}
var ta = Ri($e, zi((e, t, n, r) => ea(e, t, n, r))), na = Ri($e, zi((e, t, n, r) => ea(e, t, n, r, { by: "x" }))), ra = Ri($e, zi((e, t, n, r) => ea(e, t, n, r, { by: "y" }))), ia = {
	x: {
		counterAxis: "y",
		scale: st,
		skew: lt,
		lockSkewing: "lockSkewingX",
		origin: "originX",
		flip: "flipX"
	},
	y: {
		counterAxis: "x",
		scale: ct,
		skew: ut,
		lockSkewing: "lockSkewingY",
		origin: "originY",
		flip: "flipY"
	}
}, aa = [
	"ns",
	"nesw",
	"ew",
	"nwse"
], oa = (e, t, n, r) => t.x !== 0 && er(n, "lockSkewingY") || t.y !== 0 && er(n, "lockSkewingX") ? Zn : `${aa[nr(n, 0, r) % 4]}-resize`;
function sa(e, t, n, r, i) {
	let { target: a } = n, { counterAxis: o, origin: s, lockSkewing: c, skew: l, flip: u } = ia[e];
	if (er(a, c)) return !1;
	let { origin: d, flip: f } = ia[o], p = J(n[d]) * (a[f] ? -1 : 1), m = -Math.sign(p) * (a[u] ? -1 : 1), h = -(a[l] === 0 && rr(n, "center", "center", r, i)[e] > 0 || a[l] > 0 ? 1 : -1) * m * .5 + .5;
	return Ri(nt, zi((t, n, r, i) => function(e, { target: t, ex: n, ey: r, skewingSide: i, ...a }, o) {
		let { skew: s } = ia[e], c = o.subtract(new H(n, r)).divide(new H(t.scaleX, t.scaleY))[e], l = t[s], u = a[s], d = Math.tan(U(u)), f = e === "y" ? t._getTransformedDimensions({
			scaleX: 1,
			scaleY: 1,
			skewX: 0
		}).x : t._getTransformedDimensions({
			scaleX: 1,
			scaleY: 1
		}).y, p = 2 * c * i / Math.max(f, 1) + d, m = Ft(Math.atan(p));
		t.set(s, m);
		let h = l !== t[s];
		if (h && e === "y") {
			let { skewX: e, scaleX: n } = t, r = t._getTransformedDimensions({ skewY: l }), i = t._getTransformedDimensions(), a = e === 0 ? 1 : r.x / i.x;
			a !== 1 && t.set("scaleX", a * n);
		}
		return h;
	}(e, n, new H(r, i))))(t, {
		...n,
		[s]: h,
		skewingSide: m
	}, r, i);
}
var ca = (e, t, n, r) => sa("x", e, t, n, r), la = (e, t, n, r) => sa("y", e, t, n, r);
function ua(e, t) {
	return e[t.canvas.altActionKey];
}
var da = (e, t, n) => {
	let r = ua(e, n);
	return t.x === 0 ? r ? lt : ct : t.y === 0 ? r ? ut : st : "";
}, fa = (e, t, n, r) => ua(e, n) ? oa(0, t, n, r) : $i(e, t, n, r), pa = (e, t, n, r) => ua(e, t.target) ? la(e, t, n, r) : na(e, t, n, r), ma = (e, t, n, r) => ua(e, t.target) ? ca(e, t, n, r) : ra(e, t, n, r), ha = () => ({
	ml: new qi({
		x: -.5,
		y: 0,
		cursorStyleHandler: fa,
		actionHandler: pa,
		getActionName: da
	}),
	mr: new qi({
		x: .5,
		y: 0,
		cursorStyleHandler: fa,
		actionHandler: pa,
		getActionName: da
	}),
	mb: new qi({
		x: 0,
		y: .5,
		cursorStyleHandler: fa,
		actionHandler: ma,
		getActionName: da
	}),
	mt: new qi({
		x: 0,
		y: -.5,
		cursorStyleHandler: fa,
		actionHandler: ma,
		getActionName: da
	}),
	tl: new qi({
		x: -.5,
		y: -.5,
		cursorStyleHandler: $i,
		actionHandler: ta
	}),
	tr: new qi({
		x: .5,
		y: -.5,
		cursorStyleHandler: $i,
		actionHandler: ta
	}),
	bl: new qi({
		x: -.5,
		y: .5,
		cursorStyleHandler: $i,
		actionHandler: ta
	}),
	br: new qi({
		x: .5,
		y: .5,
		cursorStyleHandler: $i,
		actionHandler: ta
	}),
	mtr: new qi({
		x: 0,
		y: -.5,
		actionHandler: Yi,
		cursorStyleHandler: Ji,
		offsetY: -40,
		withConnection: !0,
		actionName: tt
	})
}), ga = () => ({
	mr: new qi({
		x: .5,
		y: 0,
		actionHandler: Ui,
		cursorStyleHandler: fa,
		actionName: rt
	}),
	ml: new qi({
		x: -.5,
		y: 0,
		actionHandler: Ui,
		cursorStyleHandler: fa,
		actionName: rt
	})
}), _a = () => ({
	...ha(),
	...ga()
}), va = class e extends Ii {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t) {
		super(), Object.assign(this, this.constructor.createControls(), e.ownDefaults), this.setOptions(t);
	}
	static createControls() {
		return { controls: ha() };
	}
	_updateCacheCanvas() {
		let e = this.canvas;
		if (this.noScaleCache && e && e._currentTransform) {
			let t = e._currentTransform, n = t.target, r = t.action;
			if (this === n && r && r.startsWith("scale")) return !1;
		}
		return super._updateCacheCanvas();
	}
	getActiveControl() {
		let e = this.__corner;
		return e ? {
			key: e,
			control: this.controls[e],
			coord: this.oCoords[e]
		} : void 0;
	}
	findControl(e, t = !1) {
		if (!this.hasControls || !this.canvas) return;
		this.__corner = void 0;
		let n = Object.entries(this.oCoords);
		for (let r = n.length - 1; r >= 0; r--) {
			let [i, a] = n[r], o = this.controls[i];
			if (o.shouldActivate(i, this, e, t ? a.touchCorner : a.corner)) return this.__corner = i, {
				key: i,
				control: o,
				coord: this.oCoords[i]
			};
		}
	}
	calcOCoords() {
		let e = this.getViewportTransform(), t = Bt(e), n = Vt(e), r = this.getCenterPoint(), i = G(G(e, G(Ut(r.x, r.y), Wt({ angle: this.getTotalAngle() - (this.group && this.flipX ? 180 : 0) }))), [
			1 / t,
			0,
			0,
			1 / n,
			0,
			0
		]), a = this.group ? Ht(this.calcTransformMatrix()) : void 0;
		a && (a.scaleX = Math.abs(a.scaleX), a.scaleY = Math.abs(a.scaleY));
		let o = this._calculateCurrentDimensions(a), s = {};
		return this.forEachControl((e, t) => {
			let n = e.positionHandler(o, i, this, e);
			s[t] = Object.assign(n, this._calcCornerCoords(e, n));
		}), s;
	}
	_calcCornerCoords(e, t) {
		let n = this.getTotalAngle();
		return {
			corner: e.calcCornerCoords(n, this.cornerSize, t.x, t.y, !1, this),
			touchCorner: e.calcCornerCoords(n, this.touchCornerSize, t.x, t.y, !0, this)
		};
	}
	setCoords() {
		super.setCoords(), this.canvas && (this.oCoords = this.calcOCoords());
	}
	forEachControl(e) {
		for (let t in this.controls) e(this.controls[t], t, this);
	}
	drawSelectionBackground(e) {
		if (!this.selectionBackgroundColor || this.canvas && this.canvas._activeObject !== this) return;
		e.save();
		let t = this.getRelativeCenterPoint(), n = this._calculateCurrentDimensions(), r = this.getViewportTransform();
		e.translate(t.x, t.y), e.scale(1 / r[0], 1 / r[3]), e.rotate(U(this.angle)), e.fillStyle = this.selectionBackgroundColor, e.fillRect(-n.x / 2, -n.y / 2, n.x, n.y), e.restore();
	}
	strokeBorders(e, t) {
		e.strokeRect(-t.x / 2, -t.y / 2, t.x, t.y);
	}
	_drawBorders(e, t, n = {}) {
		let r = {
			hasControls: this.hasControls,
			borderColor: this.borderColor,
			borderDashArray: this.borderDashArray,
			...n
		};
		e.save(), e.strokeStyle = r.borderColor, this._setLineDash(e, r.borderDashArray), this.strokeBorders(e, t), r.hasControls && this.drawControlsConnectingLines(e, t), e.restore();
	}
	_renderControls(e, t = {}) {
		let { hasBorders: n, hasControls: r } = this, i = {
			hasBorders: n,
			hasControls: r,
			...t
		}, a = this.getViewportTransform(), o = i.hasBorders, s = i.hasControls, c = Ht(G(a, this.calcTransformMatrix()));
		e.save(), e.translate(c.translateX, c.translateY), e.lineWidth = this.borderScaleFactor, this.group === this.parent && (e.globalAlpha = this.isMoving ? this.borderOpacityWhenMoving : 1), this.flipX && (c.angle -= 180);
		let l = zt(a);
		e.rotate(this.group ? U(c.angle) : U(this.angle) + l), o && this.drawBorders(e, c, t), s && this.drawControls(e, t), e.restore();
	}
	drawBorders(e, t, n) {
		let r;
		if (n && n.forActiveSelection || this.group) {
			let e = Nn(this.width, this.height, Yt(t)), n = this.isStrokeAccountedForInDimensions() ? xt : (this.strokeUniform ? new H().scalarAdd(this.canvas ? this.canvas.getZoom() : 1) : new H(t.scaleX, t.scaleY)).scalarMultiply(this.strokeWidth);
			r = e.add(n).scalarAdd(this.borderScaleFactor).scalarAdd(2 * this.padding);
		} else r = this._calculateCurrentDimensions().scalarAdd(this.borderScaleFactor);
		this._drawBorders(e, r, n);
	}
	drawControlsConnectingLines(e, t) {
		let n = !1;
		e.beginPath(), this.forEachControl((r, i) => {
			r.withConnection && r.getVisibility(this, i) && (n = !0, e.moveTo(r.x * t.x, r.y * t.y), e.lineTo(r.x * t.x + r.offsetX, r.y * t.y + r.offsetY));
		}), n && e.stroke();
	}
	drawControls(e, t = {}) {
		e.save();
		let n = this.getCanvasRetinaScaling(), { cornerStrokeColor: r, cornerDashArray: i, cornerColor: a } = this, o = {
			cornerStrokeColor: r,
			cornerDashArray: i,
			cornerColor: a,
			...t
		};
		e.setTransform(n, 0, 0, n, 0, 0), e.strokeStyle = e.fillStyle = o.cornerColor, this.transparentCorners || (e.strokeStyle = o.cornerStrokeColor), this._setLineDash(e, o.cornerDashArray), this.forEachControl((t, n) => {
			if (t.getVisibility(this, n)) {
				let r = this.oCoords[n];
				t.render(e, r.x, r.y, o, this);
			}
		}), e.restore();
	}
	isControlVisible(e) {
		return this.controls[e] && this.controls[e].getVisibility(this, e);
	}
	setControlVisible(e, t) {
		this._controlsVisibility ||= {}, this._controlsVisibility[e] = t;
	}
	setControlsVisibility(e = {}) {
		Object.entries(e).forEach(([e, t]) => this.setControlVisible(e, t));
	}
	clearContextTop(e) {
		if (!this.canvas) return;
		let t = this.canvas.contextTop;
		if (!t) return;
		let n = this.canvas.viewportTransform;
		t.save(), t.transform(n[0], n[1], n[2], n[3], n[4], n[5]), this.transform(t);
		let r = this.width + 4, i = this.height + 4;
		return t.clearRect(-r / 2, -i / 2, r, i), e || t.restore(), t;
	}
	onDeselect(e) {
		return !1;
	}
	onSelect(e) {
		return !1;
	}
	shouldStartDragging(e) {
		return !1;
	}
	onDragStart(e) {
		return !1;
	}
	canDrop(e) {
		return !1;
	}
	renderDragSourceEffect(e) {}
	renderDropTargetEffect(e) {}
};
function ya(e, t) {
	return t.forEach((t) => {
		Object.getOwnPropertyNames(t.prototype).forEach((n) => {
			n !== "constructor" && Object.defineProperty(e.prototype, n, Object.getOwnPropertyDescriptor(t.prototype, n) || Object.create(null));
		});
	}), e;
}
L(va, "ownDefaults", {
	noScaleCache: !0,
	lockMovementX: !1,
	lockMovementY: !1,
	lockRotation: !1,
	lockScalingX: !1,
	lockScalingY: !1,
	lockSkewingX: !1,
	lockSkewingY: !1,
	lockScalingFlip: !1,
	cornerSize: 13,
	touchCornerSize: 24,
	transparentCorners: !0,
	cornerColor: "rgb(178,204,255)",
	cornerStrokeColor: "",
	cornerStyle: "rect",
	cornerDashArray: null,
	hasControls: !0,
	borderColor: "rgb(178,204,255)",
	borderDashArray: null,
	borderOpacityWhenMoving: .4,
	borderScaleFactor: 1,
	hasBorders: !0,
	selectionBackgroundColor: "",
	selectable: !0,
	evented: !0,
	perPixelTargetFind: !1,
	activeOn: "down",
	hoverCursor: null,
	moveCursor: null
});
var Y = class extends va {};
ya(Y, [br]), V.setClass(Y), V.setClass(Y, "object");
var ba = (e, t, n, r) => {
	let i = 2 * (r = Math.round(r)) + 1, { data: a } = e.getImageData(t - r, n - r, i, i);
	for (let e = 3; e < a.length; e += 4) if (a[e] > 0) return !1;
	return !0;
}, xa = class {
	constructor(e) {
		this.options = e, this.strokeProjectionMagnitude = this.options.strokeWidth / 2, this.scale = new H(this.options.scaleX, this.options.scaleY), this.strokeUniformScalar = this.options.strokeUniform ? new H(1 / this.options.scaleX, 1 / this.options.scaleY) : new H(1, 1);
	}
	createSideVector(e, t) {
		let n = Hn(e, t);
		return this.options.strokeUniform ? n.multiply(this.scale) : n;
	}
	projectOrthogonally(e, t, n) {
		return this.applySkew(e.add(this.calcOrthogonalProjection(e, t, n)));
	}
	isSkewed() {
		return this.options.skewX !== 0 || this.options.skewY !== 0;
	}
	applySkew(e) {
		let t = new H(e);
		return t.y += t.x * Math.tan(U(this.options.skewY)), t.x += t.y * Math.tan(U(this.options.skewX)), t;
	}
	scaleUnitVector(e, t) {
		return e.multiply(this.strokeUniformScalar).scalarMultiply(t);
	}
}, Sa = new H(), Ca = class e extends xa {
	static getOrthogonalRotationFactor(e, t) {
		let n = t ? Wn(e, t) : Gn(e);
		return Math.abs(n) < Ue ? -1 : 1;
	}
	constructor(e, t, n, r) {
		super(r), L(this, "AB", void 0), L(this, "AC", void 0), L(this, "alpha", void 0), L(this, "bisector", void 0), this.A = new H(e), this.B = new H(t), this.C = new H(n), this.AB = this.createSideVector(this.A, this.B), this.AC = this.createSideVector(this.A, this.C), this.alpha = Wn(this.AB, this.AC), this.bisector = Kn(Vn(this.AB.eq(Sa) ? this.AC : this.AB, this.alpha / 2));
	}
	calcOrthogonalProjection(t, n, r = this.strokeProjectionMagnitude) {
		let i = qn(this.createSideVector(t, n)), a = e.getOrthogonalRotationFactor(i, this.bisector);
		return this.scaleUnitVector(i, r * a);
	}
	projectBevel() {
		let e = [];
		return (this.alpha % Ge === 0 ? [this.B] : [this.B, this.C]).forEach((t) => {
			e.push(this.projectOrthogonally(this.A, t)), e.push(this.projectOrthogonally(this.A, t, -this.strokeProjectionMagnitude));
		}), e;
	}
	projectMiter() {
		let e = [], t = Math.abs(this.alpha), n = 1 / Math.sin(t / 2), r = this.scaleUnitVector(this.bisector, -this.strokeProjectionMagnitude * n), i = this.options.strokeUniform ? Un(this.scaleUnitVector(this.bisector, this.options.strokeMiterLimit)) : this.options.strokeMiterLimit;
		return Un(r) / this.strokeProjectionMagnitude <= i && e.push(this.applySkew(this.A.add(r))), e.push(...this.projectBevel()), e;
	}
	projectRoundNoSkew(t, n) {
		let r = [], i = new H(e.getOrthogonalRotationFactor(this.bisector), e.getOrthogonalRotationFactor(new H(this.bisector.y, this.bisector.x)));
		return [new H(1, 0).scalarMultiply(this.strokeProjectionMagnitude).multiply(this.strokeUniformScalar).multiply(i), new H(0, 1).scalarMultiply(this.strokeProjectionMagnitude).multiply(this.strokeUniformScalar).multiply(i)].forEach((e) => {
			Xn(e, t, n) && r.push(this.A.add(e));
		}), r;
	}
	projectRoundWithSkew(e, t) {
		let n = [], { skewX: r, skewY: i, scaleX: a, scaleY: o, strokeUniform: s } = this.options, c = new H(Math.tan(U(r)), Math.tan(U(i))), l = this.strokeProjectionMagnitude, u = s ? l / o / Math.sqrt(1 / o ** 2 + 1 / a ** 2 * c.y ** 2) : l / Math.sqrt(1 + c.y ** 2), d = new H(Math.sqrt(Math.max(l ** 2 - u ** 2, 0)), u), f = s ? l / Math.sqrt(1 + c.x ** 2 * (1 / o) ** 2 / (1 / a + 1 / a * c.x * c.y) ** 2) : l / Math.sqrt(1 + c.x ** 2 / (1 + c.x * c.y) ** 2), p = new H(f, Math.sqrt(Math.max(l ** 2 - f ** 2, 0)));
		return [
			p,
			p.scalarMultiply(-1),
			d,
			d.scalarMultiply(-1)
		].map((e) => this.applySkew(s ? e.multiply(this.strokeUniformScalar) : e)).forEach((r) => {
			Xn(r, e, t) && n.push(this.applySkew(this.A).add(r));
		}), n;
	}
	projectRound() {
		let e = [];
		e.push(...this.projectBevel());
		let t = this.alpha % Ge === 0, n = this.applySkew(this.A), r = e[t ? 0 : 2].subtract(n), i = e[+!!t].subtract(n), a = Jn(r, t ? this.applySkew(this.AB.scalarMultiply(-1)) : this.applySkew(this.bisector.multiply(this.strokeUniformScalar).scalarMultiply(-1))) > 0, o = a ? r : i, s = a ? i : r;
		return this.isSkewed() ? e.push(...this.projectRoundWithSkew(o, s)) : e.push(...this.projectRoundNoSkew(o, s)), e;
	}
	projectPoints() {
		switch (this.options.strokeLineJoin) {
			case "miter": return this.projectMiter();
			case "round": return this.projectRound();
			default: return this.projectBevel();
		}
	}
	project() {
		return this.projectPoints().map((e) => ({
			originPoint: this.A,
			projectedPoint: e,
			angle: this.alpha,
			bisector: this.bisector
		}));
	}
}, wa = class extends xa {
	constructor(e, t, n) {
		super(n), this.A = new H(e), this.T = new H(t);
	}
	calcOrthogonalProjection(e, t, n = this.strokeProjectionMagnitude) {
		let r = this.createSideVector(e, t);
		return this.scaleUnitVector(qn(r), n);
	}
	projectButt() {
		return [this.projectOrthogonally(this.A, this.T, this.strokeProjectionMagnitude), this.projectOrthogonally(this.A, this.T, -this.strokeProjectionMagnitude)];
	}
	projectRound() {
		let e = [];
		if (!this.isSkewed() && this.A.eq(this.T)) {
			let t = new H(1, 1).scalarMultiply(this.strokeProjectionMagnitude).multiply(this.strokeUniformScalar);
			e.push(this.applySkew(this.A.add(t)), this.applySkew(this.A.subtract(t)));
		} else e.push(...new Ca(this.A, this.T, this.T, this.options).projectRound());
		return e;
	}
	projectSquare() {
		let e = [];
		if (this.A.eq(this.T)) {
			let t = new H(1, 1).scalarMultiply(this.strokeProjectionMagnitude).multiply(this.strokeUniformScalar);
			e.push(this.A.add(t), this.A.subtract(t));
		} else {
			let t = this.calcOrthogonalProjection(this.A, this.T, this.strokeProjectionMagnitude), n = this.scaleUnitVector(Kn(this.createSideVector(this.A, this.T)), -this.strokeProjectionMagnitude), r = this.A.add(n);
			e.push(r.add(t), r.subtract(t));
		}
		return e.map((e) => this.applySkew(e));
	}
	projectPoints() {
		switch (this.options.strokeLineCap) {
			case "round": return this.projectRound();
			case "square": return this.projectSquare();
			default: return this.projectButt();
		}
	}
	project() {
		return this.projectPoints().map((e) => ({
			originPoint: this.A,
			projectedPoint: e
		}));
	}
}, Ta = (e, t, n = !1) => {
	let r = [];
	if (e.length === 0) return r;
	let i = e.reduce((e, t) => (e[e.length - 1].eq(t) || e.push(new H(t)), e), [new H(e[0])]);
	if (i.length === 1) n = !0;
	else if (!n) {
		let e = i[0], t = ((e, t) => {
			for (let n = e.length - 1; n >= 0; n--) if (t(e[n], n, e)) return n;
			return -1;
		})(i, (t) => !t.eq(e));
		i.splice(t + 1);
	}
	return i.forEach((e, i, a) => {
		let o, s;
		i === 0 ? (s = a[1], o = n ? e : a[a.length - 1]) : i === a.length - 1 ? (o = a[i - 1], s = n ? e : a[0]) : (o = a[i - 1], s = a[i + 1]), n && a.length === 1 ? r.push(...new wa(e, e, t).project()) : !n || i !== 0 && i !== a.length - 1 ? r.push(...new Ca(e, o, s, t).project()) : r.push(...new wa(e, i === 0 ? s : o, t).project());
	}), r;
}, Ea = (e) => {
	let t = {};
	return Object.keys(e).forEach((n) => {
		t[n] = {}, Object.keys(e[n]).forEach((r) => {
			t[n][r] = { ...e[n][r] };
		});
	}), t;
}, Da = (e, t, n = !1) => e.fill !== t.fill || e.stroke !== t.stroke || e.strokeWidth !== t.strokeWidth || e.fontSize !== t.fontSize || e.fontFamily !== t.fontFamily || e.fontWeight !== t.fontWeight || e.fontStyle !== t.fontStyle || e.textDecorationThickness !== t.textDecorationThickness || e.textDecorationColor !== t.textDecorationColor || e.textBackgroundColor !== t.textBackgroundColor || e.deltaY !== t.deltaY || n && (e.overline !== t.overline || e.underline !== t.underline || e.linethrough !== t.linethrough), Oa = (e, t) => {
	let n = t.split("\n"), r = [], i = -1, a = {};
	e = Ea(e);
	for (let t = 0; t < n.length; t++) {
		let o = yn(n[t]);
		if (e[t]) for (let n = 0; n < o.length; n++) {
			i++;
			let o = e[t][n];
			o && Object.keys(o).length > 0 && (Da(a, o, !0) ? r.push({
				start: i,
				end: i + 1,
				style: o
			}) : r[r.length - 1].end++), a = o || {};
		}
		else i += o.length, a = {};
	}
	return r;
}, ka = (e, t) => {
	if (!Array.isArray(e)) return Ea(e);
	let n = t.split(Ze), r = {}, i = -1, a = 0;
	for (let t = 0; t < n.length; t++) {
		let o = yn(n[t]);
		for (let n = 0; n < o.length; n++) i++, e[a] && e[a].start <= i && i < e[a].end && (r[t] = r[t] || {}, r[t][n] = { ...e[a].style }, i === e[a].end - 1 && a++);
	}
	return r;
}, Aa = [
	"display",
	"transform",
	dt,
	"fill-opacity",
	"fill-rule",
	"opacity",
	ft,
	"stroke-dasharray",
	"stroke-linecap",
	"stroke-dashoffset",
	"stroke-linejoin",
	"stroke-miterlimit",
	"stroke-opacity",
	"stroke-width",
	"id",
	"paint-order",
	"vector-effect",
	"instantiated_by_use",
	"clip-path"
];
function ja(e, t) {
	let n = e.nodeName, r = e.getAttribute("class"), i = e.getAttribute("id"), a = "(?![a-zA-Z\\-]+)", o;
	if (o = RegExp("^" + n, "i"), t = t.replace(o, ""), i && t.length && (o = RegExp("#" + i + a, "i"), t = t.replace(o, "")), r && t.length) {
		let e = r.split(" ");
		for (let n = e.length; n--;) o = RegExp("\\." + e[n] + a, "i"), t = t.replace(o, "");
	}
	return t.length === 0;
}
function Ma(e, t) {
	let n = !0, r = ja(e, t.pop());
	return r && t.length && (n = function(e, t) {
		let n, r = !0;
		for (; e.parentElement && e.parentElement.nodeType === 1 && t.length;) r && (n = t.pop()), r = ja(e = e.parentElement, n);
		return t.length === 0;
	}(e, t)), r && n && t.length === 0;
}
function Na(e, t = {}) {
	let n = {};
	for (let r in t) Ma(e, r.split(" ")) && (n = {
		...n,
		...t[r]
	});
	return n;
}
var Pa = (e) => Pr[e] ?? e, Fa = RegExp(`(${jr})`, "gi"), X = `(${jr})`, Ia = String.raw`(skewX)\(${X}\)`, La = String.raw`(skewY)\(${X}\)`, Ra = String.raw`(rotate)\(${X}(?: ${X} ${X})?\)`, za = String.raw`(scale)\(${X}(?: ${X})?\)`, Ba = String.raw`(translate)\(${X}(?: ${X})?\)`, Va = `(?:${String.raw`(matrix)\(${X} ${X} ${X} ${X} ${X} ${X}\)`}|${Ba}|${Ra}|${za}|${Ia}|${La})`, Ha = `(?:${Va}*)`, Ua = String.raw`^\s*(?:${Ha}?)\s*$`, Wa = new RegExp(Ua), Ga = new RegExp(Va), Ka = new RegExp(Va, "g");
function qa(e) {
	let t = [];
	if (!(e = ((e) => cr(e.replace(Fa, " $1 ").replace(/,/gi, " ")))(e).replace(/\s*([()])\s*/gi, "$1")) || e && !Wa.test(e)) return [...qe];
	for (let n of e.matchAll(Ka)) {
		let e = Ga.exec(n[0]);
		if (!e) continue;
		let r = qe, [, i, ...a] = e.filter((e) => !!e), [o, s, c, l, u, d] = a.map((e) => parseFloat(e));
		switch (i) {
			case "translate":
				r = Ut(o, s);
				break;
			case tt:
				r = Wt({ angle: o }, {
					x: s,
					y: c
				});
				break;
			case ot:
				r = Gt(o, s);
				break;
			case lt:
				r = qt(o);
				break;
			case ut:
				r = Jt(o);
				break;
			case "matrix": r = [
				o,
				s,
				c,
				l,
				u,
				d
			];
		}
		t.push(r);
	}
	return Rt(t);
}
function Ja(e, t, n, r) {
	let i = Array.isArray(t), a, o = t;
	if (e !== "fill" && e !== "stroke" || t !== "none") {
		if (e === "strokeUniform") return t === "non-scaling-stroke";
		if (e === "strokeDashArray") o = t === "none" ? null : t.replace(/,/g, " ").split(/\s+/).map(parseFloat);
		else if (e === "transformMatrix") o = n && n.transformMatrix ? G(n.transformMatrix, qa(t)) : qa(t);
		else if (e === "visible") o = t !== "none" && t !== "hidden", n && !1 === n.visible && (o = !1);
		else if (e === "opacity") o = parseFloat(t), n && n.opacity !== void 0 && (o *= n.opacity);
		else if (e === "textAnchor") o = t === "start" ? B : t === "end" ? Ye : z;
		else if (e === "charSpacing" || e === "textDecorationThickness") a = _r(t, r) / r * 1e3;
		else if (e === "paintFirst") {
			let e = t.indexOf(dt), n = t.indexOf(ft);
			o = dt, (e > -1 && n > -1 && n < e || e === -1 && n > -1) && (o = ft);
		} else {
			if (e === "href" || e === "xlink:href" || e === "font" || e === "id") return t;
			if (e === "imageSmoothing") return t === "optimizeQuality";
			a = i ? t.map(_r) : _r(t, r);
		}
	} else o = "";
	return !i && isNaN(a) ? o : a;
}
function Ya(e, t) {
	e.replace(/;\s*$/, "").split(";").forEach((e) => {
		if (!e) return;
		let [n, r] = e.split(":");
		t[n.trim().toLowerCase()] = r.trim();
	});
}
function Xa(e) {
	let t = {}, n = e.getAttribute("style");
	return n && (typeof n == "string" ? Ya(n, t) : function(e, t) {
		Object.entries(e).forEach(([e, n]) => {
			n !== void 0 && (t[e.toLowerCase()] = n);
		});
	}(n, t)), t;
}
var Za = {
	stroke: "strokeOpacity",
	fill: "fillOpacity"
};
function Qa(e, t, n) {
	if (!e) return {};
	let r, i = {}, a = 16;
	e.parentNode && Lr.test(e.parentNode.nodeName) && (i = Qa(e.parentElement, t, n), i.fontSize && (r = a = _r(i.fontSize)));
	let o = {
		...t.reduce((t, n) => {
			let r = e.getAttribute(n);
			return r && (t[n] = r), t;
		}, {}),
		...Na(e, n),
		...Xa(e)
	};
	o["clip-path"] && e.setAttribute(Ir, o[Ir]), o["font-size"] && (r = _r(o[Fr], a), o[Fr] = `${r}`);
	let s = {};
	for (let e in o) {
		let t = Pa(e);
		s[t] = Ja(t, o[e], i, r);
	}
	s && s.font && function(e, t) {
		let n = e.match(Nr);
		if (!n) return;
		let r = n[1], i = n[3], a = n[4], o = n[5], s = n[6];
		r && (t.fontStyle = r), i && (t.fontWeight = isNaN(parseFloat(i)) ? i : parseFloat(i)), a && (t.fontSize = _r(a)), s && (t.fontFamily = s), o && (t.lineHeight = o === "normal" ? 1 : o);
	}(s.font, s);
	let c = {
		...i,
		...s
	};
	return Lr.test(e.nodeName) ? c : function(e) {
		let t = Y.getDefaults();
		return Object.entries(Za).forEach(([n, r]) => {
			if (e[r] === void 0 || e[n] === "") return;
			if (e[n] === void 0) {
				if (!t[n]) return;
				e[n] = t[n];
			}
			if (e[n].indexOf("url(") === 0) return;
			let i = new hr(e[n]);
			e[n] = i.setAlpha(K(i.getAlpha() * e[r], 2)).toRgba();
		}), e;
	}(c);
}
var $a = ["rx", "ry"], eo = class e extends Y {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(t), this._initRxRy();
	}
	_initRxRy() {
		let { rx: e, ry: t } = this;
		e && !t ? this.ry = e : t && !e && (this.rx = t);
	}
	_render(e) {
		let { width: t, height: n } = this, r = -t / 2, i = -n / 2, a = this.rx ? Math.min(this.rx, t / 2) : 0, o = this.ry ? Math.min(this.ry, n / 2) : 0, s = a !== 0 || o !== 0;
		e.beginPath(), e.moveTo(r + a, i), e.lineTo(r + t - a, i), s && e.bezierCurveTo(r + t - .4477152502 * a, i, r + t, i + .4477152502 * o, r + t, i + o), e.lineTo(r + t, i + n - o), s && e.bezierCurveTo(r + t, i + n - .4477152502 * o, r + t - .4477152502 * a, i + n, r + t - a, i + n), e.lineTo(r + a, i + n), s && e.bezierCurveTo(r + .4477152502 * a, i + n, r, i + n - .4477152502 * o, r, i + n - o), e.lineTo(r, i + o), s && e.bezierCurveTo(r, i + .4477152502 * o, r + .4477152502 * a, i, r + a, i), e.closePath(), this._renderPaintInOrder(e);
	}
	toObject(e = []) {
		return super.toObject([...$a, ...e]);
	}
	_toSVG() {
		let { width: e, height: t, rx: n, ry: r } = this;
		return [
			"<rect ",
			"COMMON_PARTS",
			`x="${-e / 2}" y="${-t / 2}" rx="${q(n)}" ry="${q(r)}" width="${q(e)}" height="${q(t)}" />
`
		];
	}
	static async fromElement(e, t, n) {
		let { left: r = 0, top: i = 0, width: a = 0, height: o = 0, visible: s = !0, ...c } = Qa(e, this.ATTRIBUTE_NAMES, n);
		return new this({
			...t,
			...c,
			left: r,
			top: i,
			width: a,
			height: o,
			visible: !!(s && a && o)
		});
	}
};
L(eo, "type", "Rect"), L(eo, "cacheProperties", [...Ur, ...$a]), L(eo, "ownDefaults", {
	rx: 0,
	ry: 0
}), L(eo, "ATTRIBUTE_NAMES", [
	...Aa,
	"x",
	"y",
	"rx",
	"ry",
	"width",
	"height"
]), V.setClass(eo), V.setSVGClass(eo);
var to = "initialization", no = "added", ro = (e, t) => {
	let { strokeUniform: n, strokeWidth: r, width: i, height: a, group: o } = t, s = o && o !== e ? Pn(o.calcTransformMatrix(), e.calcTransformMatrix()) : null, c = s ? t.getRelativeCenterPoint().transform(s) : t.getRelativeCenterPoint(), l = !t.isStrokeAccountedForInDimensions(), u = n && l ? In(new H(r, r), void 0, e.calcTransformMatrix()) : xt, d = !n && l ? r : 0, f = Nn(i + d, a + d, Rt([s, t.calcOwnMatrix()], !0)).add(u).scalarDivide(2);
	return [c.subtract(f), c.add(f)];
}, io = class {
	calcLayoutResult(e, t) {
		if (this.shouldPerformLayout(e)) return this.calcBoundingBox(t, e);
	}
	shouldPerformLayout({ type: e, prevStrategy: t, strategy: n }) {
		return e === "initialization" || e === "imperative" || !!t && n !== t;
	}
	shouldLayoutClipPath({ type: e, target: { clipPath: t } }) {
		return e !== "initialization" && t && !t.absolutePositioned;
	}
	getInitialSize(e, t) {
		return t.size;
	}
	calcBoundingBox(e, t) {
		let { type: n, target: r } = t;
		if (n === "imperative" && t.overrides) return t.overrides;
		if (e.length === 0) return;
		let { left: i, top: a, width: o, height: s } = Dn(e.map((e) => ro(r, e)).reduce((e, t) => e.concat(t), [])), c = new H(o, s), l = new H(i, a).add(c.scalarDivide(2));
		if (n === "initialization") {
			let e = this.getInitialSize(t, {
				size: c,
				center: l
			});
			return {
				center: l,
				relativeCorrection: new H(0, 0),
				size: e
			};
		}
		return {
			center: l.transform(r.calcOwnMatrix()),
			size: c
		};
	}
};
L(io, "type", "strategy");
var ao = class extends io {
	shouldPerformLayout(e) {
		return !0;
	}
};
L(ao, "type", "fit-content"), V.setClass(ao);
var oo = "layoutManager", so = class {
	constructor(e = new ao()) {
		L(this, "strategy", void 0), this.strategy = e, this._subscriptions = /* @__PURE__ */ new Map();
	}
	performLayout(e) {
		let t = {
			bubbles: !0,
			strategy: this.strategy,
			...e,
			prevStrategy: this._prevLayoutStrategy,
			stopPropagation() {
				this.bubbles = !1;
			}
		};
		this.onBeforeLayout(t);
		let n = this.getLayoutResult(t);
		n && this.commitLayout(t, n), this.onAfterLayout(t, n), this._prevLayoutStrategy = t.strategy;
	}
	attachHandlers(e, t) {
		let { target: n } = t;
		return [
			pt,
			Qe,
			rt,
			et,
			$e,
			nt,
			at,
			it,
			"modifyPath"
		].map((t) => e.on(t, (e) => this.performLayout(t === "modified" ? {
			type: "object_modified",
			trigger: t,
			e,
			target: n
		} : {
			type: "object_modifying",
			trigger: t,
			e,
			target: n
		})));
	}
	subscribe(e, t) {
		this.unsubscribe(e, t);
		let n = this.attachHandlers(e, t);
		this._subscriptions.set(e, n);
	}
	unsubscribe(e, t) {
		(this._subscriptions.get(e) || []).forEach((e) => e()), this._subscriptions.delete(e);
	}
	unsubscribeTargets(e) {
		e.targets.forEach((t) => this.unsubscribe(t, e));
	}
	subscribeTargets(e) {
		e.targets.forEach((t) => this.subscribe(t, e));
	}
	onBeforeLayout(e) {
		let { target: t, type: n } = e, { canvas: r } = t;
		if (n === "initialization" || n === "added" ? this.subscribeTargets(e) : n === "removed" && this.unsubscribeTargets(e), t.fire("layout:before", { context: e }), r && r.fire("object:layout:before", {
			target: t,
			context: e
		}), n === "imperative" && e.deep) {
			let { strategy: n, ...r } = e;
			t.forEachObject((e) => e.layoutManager && e.layoutManager.performLayout({
				...r,
				bubbles: !1,
				target: e
			}));
		}
	}
	getLayoutResult(e) {
		let { target: t, strategy: n, type: r } = e, i = n.calcLayoutResult(e, t.getObjects());
		if (!i) return;
		let a = r === "initialization" ? new H() : t.getRelativeCenterPoint(), { center: o, correction: s = new H(), relativeCorrection: c = new H() } = i;
		return {
			result: i,
			prevCenter: a,
			nextCenter: o,
			offset: a.subtract(o).add(s).transform(r === "initialization" ? qe : Lt(t.calcOwnMatrix()), !0).add(c)
		};
	}
	commitLayout(e, t) {
		let { target: n } = e, { result: { size: r }, nextCenter: i } = t;
		n.set({
			width: r.x,
			height: r.y
		}), this.layoutObjects(e, t), e.type === "initialization" ? n.set({
			left: e.x ?? i.x + r.x * J(n.originX),
			top: e.y ?? i.y + r.y * J(n.originY)
		}) : (n.setPositionByOrigin(i, z, z), n.setCoords(), n.set("dirty", !0));
	}
	layoutObjects(e, t) {
		let { target: n } = e;
		n.forEachObject((r) => {
			r.group === n && this.layoutObject(e, t, r);
		}), e.strategy.shouldLayoutClipPath(e) && this.layoutObject(e, t, n.clipPath);
	}
	layoutObject(e, { offset: t }, n) {
		n.set({
			left: n.left + t.x,
			top: n.top + t.y
		});
	}
	onAfterLayout(e, t) {
		let { target: n, strategy: r, bubbles: i, prevStrategy: a, ...o } = e, { canvas: s } = n;
		n.fire("layout:after", {
			context: e,
			result: t
		}), s && s.fire("object:layout:after", {
			context: e,
			result: t,
			target: n
		});
		let c = n.parent;
		i && c != null && c.layoutManager && ((o.path ||= []).push(n), c.layoutManager.performLayout({
			...o,
			target: c
		})), n.set("dirty", !0);
	}
	dispose() {
		let { _subscriptions: e } = this;
		e.forEach((e) => e.forEach((e) => e())), e.clear();
	}
	toObject() {
		return {
			type: oo,
			strategy: this.strategy.constructor.type
		};
	}
	toJSON() {
		return this.toObject();
	}
};
V.setClass(so, oo);
var co = class extends so {
	performLayout() {}
}, lo = class e extends Ct(Y) {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t = [], n = {}) {
		super(), L(this, "_activeObjects", []), L(this, "__objectSelectionTracker", void 0), L(this, "__objectSelectionDisposer", void 0), Object.assign(this, e.ownDefaults), this.setOptions(n), this.groupInit(t, n);
	}
	groupInit(e, t) {
		this._objects = [...e], this.__objectSelectionTracker = this.__objectSelectionMonitor.bind(this, !0), this.__objectSelectionDisposer = this.__objectSelectionMonitor.bind(this, !1), this.forEachObject((e) => {
			this.enterGroup(e, !1);
		}), this.layoutManager = t.layoutManager ?? new so(), this.layoutManager.performLayout({
			type: to,
			target: this,
			targets: [...e],
			x: t.left,
			y: t.top
		});
	}
	canEnterGroup(e) {
		return e === this || this.isDescendantOf(e) ? (ke("error", "Group: circular object trees are not supported, this call has no effect"), !1) : this._objects.indexOf(e) === -1 || (ke("error", "Group: duplicate objects are not supported inside group, this call has no effect"), !1);
	}
	_filterObjectsBeforeEnteringGroup(e) {
		return e.filter((e, t, n) => this.canEnterGroup(e) && n.indexOf(e) === t);
	}
	add(...e) {
		let t = this._filterObjectsBeforeEnteringGroup(e), n = super.add(...t);
		return this._onAfterObjectsChange(no, t), n;
	}
	insertAt(e, ...t) {
		let n = this._filterObjectsBeforeEnteringGroup(t), r = super.insertAt(e, ...n);
		return this._onAfterObjectsChange(no, n), r;
	}
	remove(...e) {
		let t = super.remove(...e);
		return this._onAfterObjectsChange("removed", t), t;
	}
	_onObjectAdded(e) {
		this.enterGroup(e, !0), this.fire("object:added", { target: e }), e.fire("added", { target: this });
	}
	_onObjectRemoved(e, t) {
		this.exitGroup(e, t), this.fire("object:removed", { target: e }), e.fire("removed", { target: this });
	}
	_onAfterObjectsChange(e, t) {
		this.layoutManager.performLayout({
			type: e,
			targets: t,
			target: this
		});
	}
	_onStackOrderChanged() {
		this._set("dirty", !0);
	}
	_set(e, t) {
		let n = this[e];
		return super._set(e, t), e === "canvas" && n !== t && (this._objects || []).forEach((n) => {
			n._set(e, t);
		}), this;
	}
	_shouldSetNestedCoords() {
		return this.subTargetCheck;
	}
	removeAll() {
		return this._activeObjects = [], this.remove(...this._objects);
	}
	__objectSelectionMonitor(e, { target: t }) {
		let n = this._activeObjects;
		if (e) n.push(t), this._set("dirty", !0);
		else if (n.length > 0) {
			let e = n.indexOf(t);
			e > -1 && (n.splice(e, 1), this._set("dirty", !0));
		}
	}
	_watchObject(e, t) {
		e && this._watchObject(!1, t), e ? (t.on("selected", this.__objectSelectionTracker), t.on("deselected", this.__objectSelectionDisposer)) : (t.off("selected", this.__objectSelectionTracker), t.off("deselected", this.__objectSelectionDisposer));
	}
	enterGroup(e, t) {
		e.group && e.group.remove(e), e._set("parent", this), this._enterGroup(e, t);
	}
	_enterGroup(e, t) {
		t && An(e, G(Lt(this.calcTransformMatrix()), e.calcTransformMatrix())), this._shouldSetNestedCoords() && e.setCoords(), e._set("group", this), e._set("canvas", this.canvas), this._watchObject(!0, e);
		let n = this.canvas && this.canvas.getActiveObject && this.canvas.getActiveObject();
		n && (n === e || e.isDescendantOf(n)) && this._activeObjects.push(e);
	}
	exitGroup(e, t) {
		this._exitGroup(e, t), e._set("parent", void 0), e._set("canvas", void 0);
	}
	_exitGroup(e, t) {
		e._set("group", void 0), t || (An(e, G(this.calcTransformMatrix(), e.calcTransformMatrix())), e.setCoords()), this._watchObject(!1, e);
		let n = this._activeObjects.length > 0 ? this._activeObjects.indexOf(e) : -1;
		n > -1 && this._activeObjects.splice(n, 1);
	}
	shouldCache() {
		let e = Y.prototype.shouldCache.call(this);
		if (e) {
			for (let e = 0; e < this._objects.length; e++) if (this._objects[e].willDrawShadow()) return this.ownCaching = !1, !1;
		}
		return e;
	}
	willDrawShadow() {
		if (super.willDrawShadow()) return !0;
		for (let e = 0; e < this._objects.length; e++) if (this._objects[e].willDrawShadow()) return !0;
		return !1;
	}
	isOnACache() {
		return this.ownCaching || !!this.parent && this.parent.isOnACache();
	}
	drawObject(e, t, n) {
		this._renderBackground(e);
		for (let t = 0; t < this._objects.length; t++) {
			var r;
			let n = this._objects[t];
			(r = this.canvas) != null && r.preserveObjectStacking && n.group !== this ? (e.save(), e.transform(...Lt(this.calcTransformMatrix())), n.render(e), e.restore()) : n.group === this && n.render(e);
		}
		this._drawClipPath(e, this.clipPath, n);
	}
	setCoords() {
		super.setCoords(), this._shouldSetNestedCoords() && this.forEachObject((e) => e.setCoords());
	}
	triggerLayout(e = {}) {
		this.layoutManager.performLayout({
			target: this,
			type: "imperative",
			...e
		});
	}
	render(e) {
		this._transformDone = !0, super.render(e), this._transformDone = !1;
	}
	__serializeObjects(e, t) {
		let n = this.includeDefaultValues;
		return this._objects.filter(function(e) {
			return !e.excludeFromExport;
		}).map(function(r) {
			let i = r.includeDefaultValues;
			r.includeDefaultValues = n;
			let a = r[e || "toObject"](t);
			return r.includeDefaultValues = i, a;
		});
	}
	toObject(e = []) {
		let t = this.layoutManager.toObject();
		return {
			...super.toObject([
				"subTargetCheck",
				"interactive",
				...e
			]),
			...t.strategy !== "fit-content" || this.includeDefaultValues ? { layoutManager: t } : {},
			objects: this.__serializeObjects("toObject", e)
		};
	}
	toString() {
		return `#<Group: (${this.complexity()})>`;
	}
	dispose() {
		this.layoutManager.unsubscribeTargets({
			targets: this.getObjects(),
			target: this
		}), this._activeObjects = [], this.forEachObject((e) => {
			this._watchObject(!1, e), e.dispose();
		}), super.dispose();
	}
	_createSVGBgRect(e) {
		if (!this.backgroundColor) return "";
		let t = eo.prototype._toSVG.call(this), n = t.indexOf("COMMON_PARTS");
		t[n] = "for=\"group\" ";
		let r = t.join("");
		return e ? e(r) : r;
	}
	_toSVG(e) {
		let t = [
			"<g ",
			"COMMON_PARTS",
			" >\n"
		], n = this._createSVGBgRect(e);
		n && t.push("		", n);
		for (let n = 0; n < this._objects.length; n++) t.push("		", this._objects[n].toSVG(e));
		return t.push("</g>\n"), t;
	}
	getSvgStyles() {
		let e = this.opacity !== void 0 && this.opacity !== 1 ? `opacity: ${q(this.opacity)};` : "", t = this.visible ? "" : " visibility: hidden;";
		return [
			e,
			this.getSvgFilter(),
			t
		].join("");
	}
	toClipPathSVG(e) {
		let t = [], n = this._createSVGBgRect(e);
		n && t.push("	", n);
		for (let n = 0; n < this._objects.length; n++) t.push("	", this._objects[n].toClipPathSVG(e));
		return this._createBaseClipPathSVGMarkup(t, { reviver: e });
	}
	static fromObject({ type: e, objects: t = [], layoutManager: n, ...r }, i) {
		return Promise.all([Qt(t, i), $t(r, i)]).then(([e, t]) => {
			let i = new this(e, {
				...r,
				...t,
				layoutManager: new co()
			});
			return i.layoutManager = n ? new (V.getClass(n.type))(new (V.getClass(n.strategy))()) : new so(), i.layoutManager.subscribeTargets({
				type: to,
				target: i,
				targets: i.getObjects()
			}), i.setCoords(), i;
		});
	}
};
L(lo, "type", "Group"), L(lo, "ownDefaults", {
	strokeWidth: 0,
	subTargetCheck: !1,
	interactive: !1
}), V.setClass(lo);
var uo = (e, t) => e && e.length === 1 ? e[0] : new lo(e, t), fo = (e, t) => Math.min(t.width / e.width, t.height / e.height), po = (e, t) => Math.max(t.width / e.width, t.height / e.height), mo = "\\s*,?\\s*", ho = `${mo}(${jr})`, go = `${ho}${ho}${ho}${mo}([01])${mo}([01])${ho}${ho}`, _o = {
	m: "l",
	M: "L"
}, vo = (e, t, n, r, i, a, o, s, c, l, u) => {
	let d = yt(e), f = bt(e), p = yt(t), m = bt(t), h = n * i * p - r * a * m + o, g = r * i * p + n * a * m + s;
	return [
		"C",
		l + c * (-n * i * f - r * a * d),
		u + c * (-r * i * f + n * a * d),
		h + c * (n * i * m + r * a * p),
		g + c * (r * i * m - n * a * p),
		h,
		g
	];
}, yo = (e, t, n, r) => {
	let i = Math.atan2(t, e), a = Math.atan2(r, n);
	return a >= i ? a - i : 2 * Math.PI - (i - a);
};
function bo(e, t, n, r, i, a, o, s) {
	let c;
	if (R.cachesBoundsOfCurve && (c = [...arguments].join(), Be.boundsOfCurveCache[c])) return Be.boundsOfCurveCache[c];
	let l = Math.sqrt, u = Math.abs, d = [], f = [[0, 0], [0, 0]], p = 6 * e - 12 * n + 6 * i, m = -3 * e + 9 * n - 9 * i + 3 * o, h = 3 * n - 3 * e;
	for (let e = 0; e < 2; ++e) {
		if (e > 0 && (p = 6 * t - 12 * r + 6 * a, m = -3 * t + 9 * r - 9 * a + 3 * s, h = 3 * r - 3 * t), u(m) < 1e-12) {
			if (u(p) < 1e-12) continue;
			let e = -h / p;
			0 < e && e < 1 && d.push(e);
			continue;
		}
		let n = p * p - 4 * h * m;
		if (n < 0) continue;
		let i = l(n), o = (-p + i) / (2 * m);
		0 < o && o < 1 && d.push(o);
		let c = (-p - i) / (2 * m);
		0 < c && c < 1 && d.push(c);
	}
	let g = d.length, _ = g, v = wo(e, t, n, r, i, a, o, s);
	for (; g--;) {
		let { x: e, y: t } = v(d[g]);
		f[0][g] = e, f[1][g] = t;
	}
	f[0][_] = e, f[1][_] = t, f[0][_ + 1] = o, f[1][_ + 1] = s;
	let y = [new H(Math.min(...f[0]), Math.min(...f[1])), new H(Math.max(...f[0]), Math.max(...f[1]))];
	return R.cachesBoundsOfCurve && (Be.boundsOfCurveCache[c] = y), y;
}
var xo = (e, t, [n, r, i, a, o, s, c, l]) => {
	let u = ((e, t, n, r, i, a, o) => {
		if (n === 0 || r === 0) return [];
		let s = 0, c = 0, l = 0, u = Math.PI, d = o * Ke, f = bt(d), p = yt(d), m = .5 * (-p * e - f * t), h = .5 * (-p * t + f * e), g = n ** 2, _ = r ** 2, v = h ** 2, y = m ** 2, b = g * _ - g * v - _ * y, x = Math.abs(n), S = Math.abs(r);
		if (b < 0) {
			let e = Math.sqrt(1 - b / (g * _));
			x *= e, S *= e;
		} else l = (i === a ? -1 : 1) * Math.sqrt(b / (g * v + _ * y));
		let C = l * x * h / S, w = -l * S * m / x, T = p * C - f * w + .5 * e, E = f * C + p * w + .5 * t, D = yo(1, 0, (m - C) / x, (h - w) / S), O = yo((m - C) / x, (h - w) / S, (-m - C) / x, (-h - w) / S);
		a === 0 && O > 0 ? O -= 2 * u : a === 1 && O < 0 && (O += 2 * u);
		let k = Math.ceil(Math.abs(O / u * 2)), ee = [], A = O / k, te = 8 / 3 * Math.sin(A / 4) * Math.sin(A / 4) / Math.sin(A / 2), j = D + A;
		for (let e = 0; e < k; e++) ee[e] = vo(D, j, p, f, x, S, T, E, te, s, c), s = ee[e][5], c = ee[e][6], D = j, j += A;
		return ee;
	})(c - e, l - t, r, i, o, s, a);
	for (let n = 0, r = u.length; n < r; n++) u[n][1] += e, u[n][2] += t, u[n][3] += e, u[n][4] += t, u[n][5] += e, u[n][6] += t;
	return u;
}, So = (e) => {
	let t = 0, n = 0, r = 0, i = 0, a = [], o, s = 0, c = 0;
	for (let l of e) {
		let e = [...l], u;
		switch (e[0]) {
			case "l": e[1] += t, e[2] += n;
			case "L":
				t = e[1], n = e[2], u = [
					"L",
					t,
					n
				];
				break;
			case "h": e[1] += t;
			case "H":
				t = e[1], u = [
					"L",
					t,
					n
				];
				break;
			case "v": e[1] += n;
			case "V":
				n = e[1], u = [
					"L",
					t,
					n
				];
				break;
			case "m": e[1] += t, e[2] += n;
			case "M":
				t = e[1], n = e[2], r = e[1], i = e[2], u = [
					"M",
					t,
					n
				];
				break;
			case "c": e[1] += t, e[2] += n, e[3] += t, e[4] += n, e[5] += t, e[6] += n;
			case "C":
				s = e[3], c = e[4], t = e[5], n = e[6], u = [
					"C",
					e[1],
					e[2],
					s,
					c,
					t,
					n
				];
				break;
			case "s": e[1] += t, e[2] += n, e[3] += t, e[4] += n;
			case "S":
				o === "C" ? (s = 2 * t - s, c = 2 * n - c) : (s = t, c = n), t = e[3], n = e[4], u = [
					"C",
					s,
					c,
					e[1],
					e[2],
					t,
					n
				], s = u[3], c = u[4];
				break;
			case "q": e[1] += t, e[2] += n, e[3] += t, e[4] += n;
			case "Q":
				s = e[1], c = e[2], t = e[3], n = e[4], u = [
					"Q",
					s,
					c,
					t,
					n
				];
				break;
			case "t": e[1] += t, e[2] += n;
			case "T":
				o === "Q" ? (s = 2 * t - s, c = 2 * n - c) : (s = t, c = n), t = e[1], n = e[2], u = [
					"Q",
					s,
					c,
					t,
					n
				];
				break;
			case "a": e[6] += t, e[7] += n;
			case "A":
				xo(t, n, e).forEach((e) => a.push(e)), t = e[6], n = e[7];
				break;
			case "z":
			case "Z": t = r, n = i, u = ["Z"];
		}
		u ? (a.push(u), o = u[0]) : o = "";
	}
	return a;
}, Co = (e, t, n, r) => Math.sqrt((n - e) ** 2 + (r - t) ** 2), wo = (e, t, n, r, i, a, o, s) => (c) => {
	let l = c ** 3, u = ((e) => 3 * e ** 2 * (1 - e))(c), d = ((e) => 3 * e * (1 - e) ** 2)(c), f = ((e) => (1 - e) ** 3)(c);
	return new H(o * l + i * u + n * d + e * f, s * l + a * u + r * d + t * f);
}, To = (e) => e ** 2, Eo = (e) => 2 * e * (1 - e), Do = (e) => (1 - e) ** 2, Oo = (e, t, n, r, i, a, o, s) => (c) => {
	let l = To(c), u = Eo(c), d = Do(c), f = 3 * (d * (n - e) + u * (i - n) + l * (o - i)), p = 3 * (d * (r - t) + u * (a - r) + l * (s - a));
	return Math.atan2(p, f);
}, ko = (e, t, n, r, i, a) => (o) => {
	let s = To(o), c = Eo(o), l = Do(o);
	return new H(i * s + n * c + e * l, a * s + r * c + t * l);
}, Ao = (e, t, n, r, i, a) => (o) => {
	let s = 1 - o, c = 2 * (s * (n - e) + o * (i - n)), l = 2 * (s * (r - t) + o * (a - r));
	return Math.atan2(l, c);
}, jo = (e, t, n) => {
	let r = new H(t, n), i = 0;
	for (let t = 1; t <= 100; t += 1) {
		let n = e(t / 100);
		i += Co(r.x, r.y, n.x, n.y), r = n;
	}
	return i;
}, Mo = (e, t) => {
	let n, r = 0, i = 0, a = {
		x: e.x,
		y: e.y
	}, o = { ...a }, s = .01, c = 0, l = e.iterator, u = e.angleFinder;
	for (; i < t && s > 1e-4;) o = l(r), c = r, n = Co(a.x, a.y, o.x, o.y), n + i > t ? (r -= s, s /= 2) : (a = o, r += s, i += n);
	return {
		...o,
		angle: u(c)
	};
}, No = (e) => {
	let t, n, r = 0, i = 0, a = 0, o = 0, s = 0, c = [];
	for (let l of e) {
		let e = {
			x: i,
			y: a,
			command: l[0],
			length: 0
		};
		switch (l[0]) {
			case "M":
				n = e, n.x = o = i = l[1], n.y = s = a = l[2];
				break;
			case "L":
				n = e, n.length = Co(i, a, l[1], l[2]), i = l[1], a = l[2];
				break;
			case "C":
				t = wo(i, a, l[1], l[2], l[3], l[4], l[5], l[6]), n = e, n.iterator = t, n.angleFinder = Oo(i, a, l[1], l[2], l[3], l[4], l[5], l[6]), n.length = jo(t, i, a), i = l[5], a = l[6];
				break;
			case "Q":
				t = ko(i, a, l[1], l[2], l[3], l[4]), n = e, n.iterator = t, n.angleFinder = Ao(i, a, l[1], l[2], l[3], l[4]), n.length = jo(t, i, a), i = l[3], a = l[4];
				break;
			case "Z": n = e, n.destX = o, n.destY = s, n.length = Co(i, a, o, s), i = o, a = s;
		}
		r += n.length, c.push(n);
	}
	return c.push({
		length: r,
		x: i,
		y: a
	}), c;
}, Po = (e, t, n = No(e)) => {
	let r = 0;
	for (; t - n[r].length > 0 && r < n.length - 2;) t -= n[r].length, r++;
	let i = n[r], a = t / i.length, o = e[r];
	switch (i.command) {
		case "M": return {
			x: i.x,
			y: i.y,
			angle: 0
		};
		case "Z": return {
			...new H(i.x, i.y).lerp(new H(i.destX, i.destY), a),
			angle: Math.atan2(i.destY - i.y, i.destX - i.x)
		};
		case "L": return {
			...new H(i.x, i.y).lerp(new H(o[1], o[2]), a),
			angle: Math.atan2(o[2] - i.y, o[1] - i.x)
		};
		case "C":
		case "Q": return Mo(i, t);
	}
}, Fo = RegExp("[mzlhvcsqta][^mzlhvcsqta]*", "gi"), Io = new RegExp(go, "g"), Lo = new RegExp(jr, "gi"), Ro = {
	m: 2,
	l: 2,
	h: 1,
	v: 1,
	c: 6,
	s: 4,
	q: 4,
	t: 2,
	a: 7
}, zo = (e) => {
	let t = [], n = e.match(Fo) ?? [];
	for (let e of n) {
		let n = e[0];
		if (n === "z" || n === "Z") {
			t.push([n]);
			continue;
		}
		let r = Ro[n.toLowerCase()], i = [];
		if (n === "a" || n === "A") {
			let t;
			for (Io.lastIndex = 0; t = Io.exec(e);) i.push(...t.slice(1));
		} else i = e.match(Lo) || [];
		for (let e = 0; e < i.length; e += r) {
			let a = Array(r), o = _o[n];
			a[0] = e > 0 && o ? o : n;
			for (let t = 0; t < r; t++) a[t + 1] = parseFloat(i[e + t]);
			t.push(a);
		}
	}
	return t;
}, Bo = (e, t = 0) => {
	let n = new H(e[0]), r = new H(e[1]), i = 1, a = 0, o = [], s = e.length, c = s > 2, l;
	for (c && (i = e[2].x < r.x ? -1 : e[2].x === r.x ? 0 : 1, a = e[2].y < r.y ? -1 : e[2].y === r.y ? 0 : 1), o.push([
		"M",
		n.x - i * t,
		n.y - a * t
	]), l = 1; l < s; l++) {
		if (!n.eq(r)) {
			let e = n.midPointFrom(r);
			o.push([
				"Q",
				n.x,
				n.y,
				e.x,
				e.y
			]);
		}
		n = e[l], l + 1 < e.length && (r = e[l + 1]);
	}
	return c && (i = n.x > e[l - 2].x ? 1 : n.x === e[l - 2].x ? 0 : -1, a = n.y > e[l - 2].y ? 1 : n.y === e[l - 2].y ? 0 : -1), o.push([
		"L",
		n.x + i * t,
		n.y + a * t
	]), o;
}, Vo = (e, t, n) => (n && (t = G(t, [
	1,
	0,
	0,
	1,
	-n.x,
	-n.y
])), e.map((e) => {
	let n = [...e];
	for (let r = 1; r < e.length - 1; r += 2) {
		let { x: i, y: a } = W({
			x: e[r],
			y: e[r + 1]
		}, t);
		n[r] = i, n[r + 1] = a;
	}
	return n;
})), Ho = (e, t) => {
	let n = 2 * Math.PI / e, r = -Ue;
	e % 2 == 0 && (r += n / 2);
	let i = Array(e + 1);
	for (let a = 0; a < e; a++) {
		let e = a * n + r, { x: o, y: s } = new H(yt(e), bt(e)).scalarMultiply(t);
		i[a] = [
			a === 0 ? "M" : "L",
			o,
			s
		];
	}
	return i[e] = ["Z"], i;
}, Uo = (e, t) => e.map((e) => e.map((e, n) => n === 0 || t === void 0 ? e : K(e, t)).join(" ")).join(" "), Wo = (e, t) => {
	let n = e, r = t;
	n.inverted && !r.inverted && (n = t, r = e), Ln(r, r.group?.calcTransformMatrix(), n.calcTransformMatrix());
	let i = n.inverted && r.inverted;
	return i && (n.inverted = r.inverted = !1), new lo([n], {
		clipPath: r,
		inverted: i
	});
}, Go = (e, t) => Math.floor(Math.random() * (t - e + 1)) + e, Ko = (e, t) => {
	let n = e._findCenterFromElement();
	e.transformMatrix && (((e) => {
		if (e.transformMatrix) {
			let { scaleX: t, scaleY: n, angle: r, skewX: i } = Ht(e.transformMatrix);
			e.flipX = !1, e.flipY = !1, e.set(st, t), e.set(ct, n), e.angle = r, e.skewX = i, e.skewY = 0;
		}
	})(e), n = n.transform(e.transformMatrix)), delete e.transformMatrix, t && (e.scaleX *= t.scaleX, e.scaleY *= t.scaleY, e.cropX = t.cropX, e.cropY = t.cropY, n.x += t.offsetLeft, n.y += t.offsetTop, e.width = t.width, e.height = t.height), e.setPositionByOrigin(n, z, z);
};
Te({
	addTransformToObject: () => kn,
	animate: () => Mi,
	animateColor: () => Ni,
	applyTransformToObject: () => An,
	calcAngleBetweenVectors: () => Wn,
	calcDimensionsMatrix: () => Yt,
	calcPlaneChangeMatrix: () => Pn,
	calcVectorRotation: () => Gn,
	cancelAnimFrame: () => Et,
	capValue: () => Vr,
	composeMatrix: () => Xt,
	copyCanvasElement: () => jt,
	cos: () => yt,
	createCanvasElement: () => kt,
	createImage: () => At,
	createRotateMatrix: () => Wt,
	createScaleMatrix: () => Gt,
	createSkewXMatrix: () => qt,
	createSkewYMatrix: () => Jt,
	createTranslateMatrix: () => Ut,
	createVector: () => Hn,
	crossProduct: () => Jn,
	degreesToRadians: () => U,
	dotProduct: () => Yn,
	ease: () => Gr,
	enlivenObjectEnlivables: () => $t,
	enlivenObjects: () => Qt,
	findScaleToCover: () => po,
	findScaleToFit: () => fo,
	getBoundsOfCurve: () => bo,
	getOrthonormalVector: () => qn,
	getPathSegmentsInfo: () => No,
	getPointOnPath: () => Po,
	getPointer: () => wn,
	getRandomInt: () => Go,
	getRegularPolygonPath: () => Ho,
	getSmoothPathFromPoints: () => Bo,
	getSvgAttributes: () => gr,
	getUnitVector: () => Kn,
	groupSVGElements: () => uo,
	hasStyleChanged: () => Da,
	invertTransform: () => Lt,
	isBetweenVectors: () => Xn,
	isIdentityMatrix: () => It,
	isTouchEvent: () => Tn,
	isTransparent: () => ba,
	joinPath: () => Uo,
	loadImage: () => Zt,
	magnitude: () => Un,
	makeBoundingBoxFromPoints: () => Dn,
	makePathSimpler: () => So,
	matrixToSVG: () => nn,
	mergeClipPaths: () => Wo,
	multiplyTransformMatrices: () => G,
	multiplyTransformMatrixArray: () => Rt,
	parsePath: () => zo,
	parsePreserveAspectRatioAttribute: () => vr,
	parseUnit: () => _r,
	pick: () => en,
	projectStrokeOnPoints: () => Ta,
	qrDecompose: () => Ht,
	radiansToDegrees: () => Ft,
	removeFromArray: () => vt,
	removeTransformFromObject: () => On,
	removeTransformMatrixForSvgParsing: () => Ko,
	requestAnimFrame: () => Tt,
	resetObjectTransform: () => jn,
	rotateVector: () => Vn,
	saveObjectTransform: () => Mn,
	sendObjectToPlane: () => Ln,
	sendPointToPlane: () => Fn,
	sendVectorToPlane: () => In,
	sin: () => bt,
	sizeAfterTransform: () => Nn,
	string: () => gn,
	stylesFromArray: () => ka,
	stylesToArray: () => Oa,
	toBlob: () => Pt,
	toDataURL: () => Nt,
	toFixed: () => K,
	transformPath: () => Vo,
	transformPoint: () => W
});
function qo(e, t) {
	let n = e.style;
	n && Object.entries(t).forEach(([e, t]) => n.setProperty(e, t));
}
var Jo = class extends mn {
	constructor(e, { allowTouchScrolling: t = !1, containerClass: n = "" } = {}) {
		super(e), L(this, "upper", void 0), L(this, "container", void 0);
		let { el: r } = this.lower, i = this.createUpperCanvas();
		this.upper = {
			el: i,
			ctx: i.getContext("2d")
		}, this.applyCanvasStyle(r, { allowTouchScrolling: t }), this.applyCanvasStyle(i, {
			allowTouchScrolling: t,
			styles: {
				position: "absolute",
				left: "0",
				top: "0"
			}
		});
		let a = this.createContainerElement();
		a.classList.add(n), r.parentNode && r.parentNode.replaceChild(a, r), a.append(r, i), this.container = a;
	}
	createUpperCanvas() {
		let { el: e } = this.lower, t = kt();
		return t.className = e.className, t.classList.remove("lower-canvas"), t.classList.add("upper-canvas"), t.setAttribute("data-fabric", "top"), t.style.cssText = e.style.cssText, t.setAttribute("draggable", "true"), t;
	}
	createContainerElement() {
		let e = Le().createElement("div");
		return e.setAttribute("data-fabric", "wrapper"), qo(e, { position: "relative" }), pn(e), e;
	}
	applyCanvasStyle(e, t) {
		let { styles: n, allowTouchScrolling: r } = t;
		qo(e, {
			...n,
			"touch-action": r ? "manipulation" : Xe
		}), pn(e);
	}
	setDimensions(e, t) {
		super.setDimensions(e, t);
		let { el: n, ctx: r } = this.upper;
		dn(n, r, e, t);
	}
	setCSSDimensions(e) {
		super.setCSSDimensions(e), fn(this.upper.el, e), fn(this.container, e);
	}
	cleanupDOM(e) {
		let t = this.container, { el: n } = this.lower, { el: r } = this.upper;
		super.cleanupDOM(e), t.removeChild(r), t.removeChild(n), t.parentNode && t.parentNode.replaceChild(n, t);
	}
	dispose() {
		super.dispose(), Ie().dispose(this.upper.el), delete this.upper, delete this.container;
	}
}, Yo = (e, t, n, r) => {
	let { target: i, offsetX: a, offsetY: o } = t, s = n - a, c = r - o, l = !er(i, "lockMovementX") && i.left !== s, u = !er(i, "lockMovementY") && i.top !== c;
	return l && i.set("left", s), u && i.set("top", c), (l || u) && Li(Qe, tr(e, t, n, r)), l || u;
}, Xo = it, Zo = (e) => function(t, n, r) {
	let { points: i, pathOffset: a } = r;
	return new H(i[e]).subtract(a).transform(G(r.getViewportTransform(), r.calcTransformMatrix()));
}, Qo = (e, t, n, r) => {
	let { target: i, pointIndex: a } = t, o = i, s = Fn(new H(n, r), void 0, o.calcOwnMatrix());
	return o.points[a] = s.add(o.pathOffset), o.setDimensions(), o.set("dirty", !0), !0;
}, $o = (e, t) => function(n, r, i, a) {
	let o = r.target, s = new H(o.points[(e > 0 ? e : o.points.length) - 1]), c = s.subtract(o.pathOffset).transform(o.calcOwnMatrix()), l = t(n, {
		...r,
		pointIndex: e
	}, i, a), u = s.subtract(o.pathOffset).transform(o.calcOwnMatrix()).subtract(c);
	return o.left -= u.x, o.top -= u.y, l;
}, es = (e) => Ri(Xo, $o(e, Qo));
function ts(e, t = {}) {
	let n = {};
	for (let r = 0; r < (typeof e == "number" ? e : e.points.length); r++) n[`p${r}`] = new qi({
		actionName: Xo,
		positionHandler: Zo(r),
		actionHandler: es(r),
		...t
	});
	return n;
}
var ns = (e, t, n) => {
	let { path: r, pathOffset: i } = e, a = r[t];
	return new H(a[n] - i.x, a[n + 1] - i.y).transform(G(e.getViewportTransform(), e.calcTransformMatrix()));
};
function rs(e, t, n) {
	let { commandIndex: r, pointIndex: i } = this;
	return ns(n, r, i);
}
function is(e, t, n, r) {
	let { target: i } = t, { commandIndex: a, pointIndex: o } = this, s = ((e, t, n, r, i) => {
		let { path: a, pathOffset: o } = e, s = a[(r > 0 ? r : a.length) - 1], c = new H(s[i], s[i + 1]), l = c.subtract(o).transform(e.calcOwnMatrix()), u = Fn(new H(t, n), void 0, e.calcOwnMatrix());
		a[r][i] = u.x + o.x, a[r][i + 1] = u.y + o.y, e.setDimensions();
		let d = c.subtract(e.pathOffset).transform(e.calcOwnMatrix()).subtract(l);
		return e.left -= d.x, e.top -= d.y, e.set("dirty", !0), !0;
	})(i, n, r, a, o);
	return s && Li(this.actionName, {
		...tr(e, t, n, r),
		commandIndex: a,
		pointIndex: o
	}), s;
}
var as = class extends qi {
	constructor(e) {
		super(e);
	}
	render(e, t, n, r, i) {
		let a = {
			...r,
			cornerColor: this.controlFill,
			cornerStrokeColor: this.controlStroke,
			transparentCorners: !this.controlFill
		};
		super.render(e, t, n, a, i);
	}
}, os = class extends as {
	constructor(e) {
		super(e);
	}
	render(e, t, n, r, i) {
		let { path: a } = i, { commandIndex: o, pointIndex: s, connectToCommandIndex: c, connectToPointIndex: l } = this;
		e.save(), e.strokeStyle = this.controlStroke, this.connectionDashArray && e.setLineDash(this.connectionDashArray);
		let [u] = a[o], d = ns(i, c, l);
		if (u === "Q") {
			let r = ns(i, o, s + 2);
			e.moveTo(r.x, r.y), e.lineTo(t, n);
		} else e.moveTo(t, n);
		e.lineTo(d.x, d.y), e.stroke(), e.restore(), super.render(e, t, n, r, i);
	}
}, ss = (e, t, n, r, i, a) => new (n ? os : as)({
	commandIndex: e,
	pointIndex: t,
	actionName: "modifyPath",
	positionHandler: rs,
	actionHandler: is,
	connectToCommandIndex: i,
	connectToPointIndex: a,
	...r,
	...n ? r.controlPointStyle : r.pointStyle
});
function cs(e, t = {}) {
	let n = {}, r = "M";
	return e.path.forEach((e, i) => {
		let a = e[0];
		switch (a !== "Z" && (n[`c_${i}_${a}`] = ss(i, e.length - 2, !1, t)), a) {
			case "C":
				n[`c_${i}_C_CP_1`] = ss(i, 1, !0, t, i - 1, ((e) => e === "C" ? 5 : e === "Q" ? 3 : 1)(r)), n[`c_${i}_C_CP_2`] = ss(i, 3, !0, t, i, 5);
				break;
			case "Q": n[`c_${i}_Q_CP_1`] = ss(i, 1, !0, t, i, 3);
		}
		r = a;
	}), n;
}
Te({
	changeHeight: () => Wi,
	changeObjectHeight: () => Hi,
	changeObjectWidth: () => Vi,
	changeWidth: () => Ui,
	createObjectDefaultControls: () => ha,
	createPathControls: () => cs,
	createPolyActionHandler: () => es,
	createPolyControls: () => ts,
	createPolyPositionHandler: () => Zo,
	createResizeControls: () => ga,
	createTextboxDefaultControls: () => _a,
	dragHandler: () => Yo,
	factoryPolyActionHandler: () => $o,
	getLocalPoint: () => rr,
	polyActionHandler: () => Qo,
	renderCircleControl: () => Gi,
	renderSquareControl: () => Ki,
	rotationStyleHandler: () => Ji,
	rotationWithSnapping: () => Yi,
	scaleCursorStyleHandler: () => $i,
	scaleOrSkewActionName: () => da,
	scaleSkewCursorStyleHandler: () => fa,
	scalingEqually: () => ta,
	scalingX: () => na,
	scalingXOrSkewingY: () => pa,
	scalingY: () => ra,
	scalingYOrSkewingX: () => ma,
	skewCursorStyleHandler: () => oa,
	skewHandlerX: () => ca,
	skewHandlerY: () => la,
	wrapWithFireEvent: () => Ri,
	wrapWithFixedAnchor: () => zi
});
var ls = class e extends Sn {
	constructor(...e) {
		super(...e), L(this, "_hoveredTargets", []), L(this, "_currentTransform", null), L(this, "_groupSelector", null), L(this, "contextTopDirty", !1);
	}
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	get upperCanvasEl() {
		return this.elements.upper?.el;
	}
	get contextTop() {
		return this.elements.upper?.ctx;
	}
	get wrapperEl() {
		return this.elements.container;
	}
	initElements(e) {
		this.elements = new Jo(e, {
			allowTouchScrolling: this.allowTouchScrolling,
			containerClass: this.containerClass
		}), this._createCacheCanvas();
	}
	_onObjectAdded(e) {
		this._objectsToRender = void 0, super._onObjectAdded(e);
	}
	_onObjectRemoved(e) {
		this._objectsToRender = void 0, e === this._activeObject && (this.fire("before:selection:cleared", { deselected: [e] }), this._discardActiveObject(), this.fire("selection:cleared", { deselected: [e] }), e.fire("deselected", { target: e })), e === this._hoveredTarget && (this._hoveredTarget = void 0, this._hoveredTargets = []), super._onObjectRemoved(e);
	}
	_onStackOrderChanged() {
		this._objectsToRender = void 0, super._onStackOrderChanged();
	}
	_chooseObjectsToRender() {
		let e = this._activeObject;
		return !this.preserveObjectStacking && e ? this._objects.filter((t) => !t.group && t !== e).concat(e) : this._objects;
	}
	renderAll() {
		this.cancelRequestedRender(), this.destroyed || (!this.contextTopDirty || this._groupSelector || this.isDrawingMode || (this.clearContext(this.contextTop), this.contextTopDirty = !1), this.hasLostContext &&= (this.renderTopLayer(this.contextTop), !1), !this._objectsToRender && (this._objectsToRender = this._chooseObjectsToRender()), this.renderCanvas(this.getContext(), this._objectsToRender));
	}
	renderTopLayer(e) {
		e.save(), this.isDrawingMode && this._isCurrentlyDrawing && (this.freeDrawingBrush && this.freeDrawingBrush._render(), this.contextTopDirty = !0), this.selection && this._groupSelector && (this._drawSelection(e), this.contextTopDirty = !0), e.restore();
	}
	renderTop() {
		let e = this.contextTop;
		this.clearContext(e), this.renderTopLayer(e), this.fire("after:render", { ctx: e });
	}
	setTargetFindTolerance(e) {
		e = Math.round(e), this.targetFindTolerance = e;
		let t = this.getRetinaScaling(), n = Math.ceil((2 * e + 1) * t);
		this.pixelFindCanvasEl.width = this.pixelFindCanvasEl.height = n, this.pixelFindContext.scale(t, t);
	}
	isTargetTransparent(e, t, n) {
		let r = this.targetFindTolerance, i = this.pixelFindContext;
		this.clearContext(i), i.save(), i.translate(-t + r, -n + r), i.transform(...this.viewportTransform);
		let a = e.selectionBackgroundColor;
		e.selectionBackgroundColor = "", e.render(i), e.selectionBackgroundColor = a, i.restore();
		let o = Math.round(r * this.getRetinaScaling());
		return ba(i, o, o, o);
	}
	_isSelectionKeyPressed(e) {
		let t = this.selectionKey;
		return !!t && (Array.isArray(t) ? !!t.find((t) => !!t && !0 === e[t]) : e[t]);
	}
	_shouldClearSelection(e, t) {
		let n = this.getActiveObjects(), r = this._activeObject;
		return !!(!t || t && r && n.length > 1 && n.indexOf(t) === -1 && r !== t && !this._isSelectionKeyPressed(e) || t && !t.evented || t && !t.selectable && r && r !== t);
	}
	_shouldCenterTransform(e, t, n) {
		if (!e) return;
		let r;
		return t === "scale" || t === "scaleX" || t === "scaleY" || t === "resizing" ? r = this.centeredScaling || e.centeredScaling : t === "rotate" && (r = this.centeredRotation || e.centeredRotation), r ? !n : n;
	}
	_getOriginFromCorner(e, t) {
		let n = t ? e.controls[t].getTransformAnchorPoint() : {
			x: e.originX,
			y: e.originY
		};
		return t && ([
			"ml",
			"tl",
			"bl"
		].includes(t) ? n.x = Ye : [
			"mr",
			"tr",
			"br"
		].includes(t) && (n.x = B), [
			"tl",
			"mt",
			"tr"
		].includes(t) ? n.y = Je : [
			"bl",
			"mb",
			"br"
		].includes(t) && (n.y = "top")), n;
	}
	_setupCurrentTransform(e, t, n) {
		let r = t.group ? Fn(this.getScenePoint(e), void 0, t.group.calcTransformMatrix()) : this.getScenePoint(e), { key: i = "", control: a } = t.getActiveControl() || {}, o = n && a ? a.getActionHandler(e, t, a)?.bind(a) : Yo, s = ((e, t, n, r) => {
			if (!t || !e) return "drag";
			let i = r.controls[t];
			return i.getActionName(n, i, r);
		})(n, i, e, t), c = e[this.centeredKey], l = this._shouldCenterTransform(t, s, c) ? {
			x: z,
			y: z
		} : this._getOriginFromCorner(t, i), { scaleX: u, scaleY: d, skewX: f, skewY: p, left: m, top: h, angle: g, width: _, height: v, cropX: y, cropY: b } = t, x = {
			target: t,
			action: s,
			actionHandler: o,
			actionPerformed: !1,
			corner: i,
			scaleX: u,
			scaleY: d,
			skewX: f,
			skewY: p,
			offsetX: r.x - m,
			offsetY: r.y - h,
			originX: l.x,
			originY: l.y,
			ex: r.x,
			ey: r.y,
			lastX: r.x,
			lastY: r.y,
			theta: U(g),
			width: _,
			height: v,
			shiftKey: e.shiftKey,
			altKey: c,
			original: {
				...Mn(t),
				originX: l.x,
				originY: l.y,
				cropX: y,
				cropY: b
			}
		};
		this._currentTransform = x, this.fire("before:transform", {
			e,
			transform: x
		});
	}
	setCursor(e) {
		this.upperCanvasEl.style.cursor = e;
	}
	_drawSelection(e) {
		let { x: t, y: n, deltaX: r, deltaY: i } = this._groupSelector, a = new H(t, n).transform(this.viewportTransform), o = new H(t + r, n + i).transform(this.viewportTransform), s = this.selectionLineWidth / 2, c = Math.min(a.x, o.x), l = Math.min(a.y, o.y), u = Math.max(a.x, o.x), d = Math.max(a.y, o.y);
		this.selectionColor && (e.fillStyle = this.selectionColor, e.fillRect(c, l, u - c, d - l)), this.selectionLineWidth && this.selectionBorderColor && (e.lineWidth = this.selectionLineWidth, e.strokeStyle = this.selectionBorderColor, c += s, l += s, u -= s, d -= s, Y.prototype._setLineDash.call(this, e, this.selectionDashArray), e.strokeRect(c, l, u - c, d - l));
	}
	findTarget(e) {
		if (this._targetInfo) return this._targetInfo;
		if (this.skipTargetFind) return {
			subTargets: [],
			currentSubTargets: []
		};
		let t = this.getScenePoint(e), n = this._activeObject, r = this.getActiveObjects(), i = this.searchPossibleTargets(this._objects, t), { subTargets: a, container: o, target: s } = i, c = {
			...i,
			currentSubTargets: a,
			currentContainer: o,
			currentTarget: s
		};
		if (!n) return c;
		let l = {
			...this.searchPossibleTargets([n], t),
			currentSubTargets: a,
			currentContainer: o,
			currentTarget: s
		};
		return n.findControl(this.getViewportPoint(e), Tn(e)) ? {
			...l,
			target: n
		} : l.target && (r.length > 1 || !this.preserveObjectStacking || this.preserveObjectStacking && e[this.altSelectionKey]) ? l : c;
	}
	_pointIsInObjectSelectionArea(e, t) {
		let n = e.getCoords(), r = this.getZoom(), i = e.padding / r;
		if (i) {
			let [e, t, r, a] = n, o = Math.atan2(t.y - e.y, t.x - e.x), s = yt(o) * i, c = bt(o) * i, l = s + c, u = s - c;
			n = [
				new H(e.x - u, e.y - l),
				new H(t.x + l, t.y - u),
				new H(r.x + u, r.y + l),
				new H(a.x - l, a.y + u)
			];
		}
		return Pi.isPointInPolygon(t, n);
	}
	_checkTarget(e, t) {
		if (e && e.visible && e.evented && this._pointIsInObjectSelectionArea(e, t)) {
			if (!this.perPixelTargetFind && !e.perPixelTargetFind || e.isEditing) return !0;
			{
				let n = t.transform(this.viewportTransform);
				if (!this.isTargetTransparent(e, n.x, n.y)) return !0;
			}
		}
		return !1;
	}
	_searchPossibleTargets(e, t, n) {
		let r = e.length;
		for (; r--;) {
			let i = e[r];
			if (this._checkTarget(i, t)) {
				if (St(i) && i.subTargetCheck) {
					let { target: e } = this._searchPossibleTargets(i._objects, t, n);
					e && n.push(e);
				}
				return {
					target: i,
					subTargets: n
				};
			}
		}
		return { subTargets: [] };
	}
	searchPossibleTargets(e, t) {
		let n = this._searchPossibleTargets(e, t, []);
		n.container = n.target;
		let { container: r, subTargets: i } = n;
		if (r && St(r) && r.interactive && i[0]) {
			for (let e = i.length - 1; e > 0; e--) {
				let t = i[e];
				if (!St(t) || !t.interactive) return n.target = t, n;
			}
			return n.target = i[0], n;
		}
		return n;
	}
	getViewportPoint(e) {
		return this._viewportPoint ? this._viewportPoint : this._getPointerImpl(e, !0);
	}
	getScenePoint(e) {
		return this._scenePoint ? this._scenePoint : this._getPointerImpl(e);
	}
	_getPointerImpl(e, t = !1) {
		let n = this.upperCanvasEl, r = n.getBoundingClientRect(), i = wn(e), a = r.width || 0, o = r.height || 0;
		a && o || ("top" in r && "bottom" in r && (o = Math.abs(r.top - r.bottom)), "right" in r && "left" in r && (a = Math.abs(r.right - r.left))), this.calcOffset(), i.x -= this._offset.left, i.y -= this._offset.top, t || (i = Fn(i, void 0, this.viewportTransform));
		let s = this.getRetinaScaling();
		s !== 1 && (i.x /= s, i.y /= s);
		let c = a === 0 || o === 0 ? new H(1, 1) : new H(n.width / a, n.height / o);
		return i.multiply(c);
	}
	_setDimensionsImpl(e, t) {
		this._resetTransformEventData(), super._setDimensionsImpl(e, t), this._isCurrentlyDrawing && this.freeDrawingBrush && this.freeDrawingBrush._setBrushStyles(this.contextTop);
	}
	_createCacheCanvas() {
		this.pixelFindCanvasEl = kt(), this.pixelFindContext = this.pixelFindCanvasEl.getContext("2d", { willReadFrequently: !0 }), this.setTargetFindTolerance(this.targetFindTolerance);
	}
	getTopContext() {
		return this.elements.upper.ctx;
	}
	getSelectionContext() {
		return this.elements.upper.ctx;
	}
	getSelectionElement() {
		return this.elements.upper.el;
	}
	getActiveObject() {
		return this._activeObject;
	}
	getActiveObjects() {
		let e = this._activeObject;
		return sn(e) ? e.getObjects() : e ? [e] : [];
	}
	_fireSelectionEvents(e, t) {
		let n = !1, r = !1, i = this.getActiveObjects(), a = [], o = [];
		e.forEach((e) => {
			i.includes(e) || (n = !0, e.fire("deselected", {
				e: t,
				target: e
			}), o.push(e));
		}), i.forEach((r) => {
			e.includes(r) || (n = !0, r.fire("selected", {
				e: t,
				target: r
			}), a.push(r));
		}), e.length > 0 && i.length > 0 ? (r = !0, n && this.fire("selection:updated", {
			e: t,
			selected: a,
			deselected: o
		})) : i.length > 0 ? (r = !0, this.fire("selection:created", {
			e: t,
			selected: a
		})) : e.length > 0 && (r = !0, this.fire("selection:cleared", {
			e: t,
			deselected: o
		})), r && (this._objectsToRender = void 0);
	}
	setActiveObject(e, t) {
		let n = this.getActiveObjects(), r = this._setActiveObject(e, t);
		return this._fireSelectionEvents(n, t), r;
	}
	_setActiveObject(e, t) {
		let n = this._activeObject;
		return n !== e && !(!this._discardActiveObject(t, e) && this._activeObject) && !e.onSelect({ e: t }) && (this._activeObject = e, sn(e) && n !== e && e.set("canvas", this), e.setCoords(), !0);
	}
	_discardActiveObject(e, t) {
		let n = this._activeObject;
		return !!n && !n.onDeselect({
			e,
			object: t
		}) && (this._currentTransform && this._currentTransform.target === n && this.endCurrentTransform(e), sn(n) && n === this._hoveredTarget && (this._hoveredTarget = void 0), this._activeObject = void 0, !0);
	}
	discardActiveObject(e) {
		let t = this.getActiveObjects(), n = this.getActiveObject();
		t.length && this.fire("before:selection:cleared", {
			e,
			deselected: [n]
		});
		let r = this._discardActiveObject(e);
		return this._fireSelectionEvents(t, e), r;
	}
	endCurrentTransform(e) {
		let t = this._currentTransform;
		this._finalizeCurrentTransform(e), t && t.target && (t.target.isMoving = !1), this._currentTransform = null;
	}
	_finalizeCurrentTransform(e) {
		let t = this._currentTransform, n = t.target, r = {
			e,
			target: n,
			transform: t,
			action: t.action
		};
		n._scaling &&= !1, n.setCoords(), t.actionPerformed && (this.fire("object:modified", r), n.fire(pt, r));
	}
	setViewportTransform(e) {
		super.setViewportTransform(e);
		let t = this._activeObject;
		t && t.setCoords();
	}
	destroy() {
		let e = this._activeObject;
		sn(e) && (e.removeAll(), e.dispose()), delete this._activeObject, super.destroy(), this.pixelFindContext = null, this.pixelFindCanvasEl = void 0;
	}
	clear() {
		this.discardActiveObject(), this._activeObject = void 0, this.clearContext(this.contextTop), super.clear();
	}
	drawControls(e) {
		let t = this._activeObject;
		t && t._renderControls(e);
	}
	_toObject(e, t, n) {
		let r = this._realizeGroupTransformOnObject(e), i = super._toObject(e, t, n);
		return e.set(r), i;
	}
	_realizeGroupTransformOnObject(e) {
		let { group: t } = e;
		if (t && sn(t) && this._activeObject === t) {
			let n = en(e, [
				"angle",
				"flipX",
				"flipY",
				B,
				st,
				ct,
				lt,
				ut,
				"top"
			]);
			return kn(e, t.calcOwnMatrix()), n;
		}
		return {};
	}
	_setSVGObject(e, t, n) {
		let r = this._realizeGroupTransformOnObject(t);
		super._setSVGObject(e, t, n), t.set(r);
	}
};
L(ls, "ownDefaults", {
	uniformScaling: !0,
	uniScaleKey: "shiftKey",
	centeredScaling: !1,
	centeredRotation: !1,
	centeredKey: "altKey",
	altActionKey: "shiftKey",
	selection: !0,
	selectionKey: "shiftKey",
	selectionColor: "rgba(100, 100, 255, 0.3)",
	selectionDashArray: [],
	selectionBorderColor: "rgba(255, 255, 255, 0.3)",
	selectionLineWidth: 1,
	selectionFullyContained: !1,
	hoverCursor: "move",
	moveCursor: "move",
	defaultCursor: "default",
	freeDrawingCursor: "crosshair",
	notAllowedCursor: "not-allowed",
	perPixelTargetFind: !1,
	targetFindTolerance: 0,
	skipTargetFind: !1,
	stopContextMenu: !0,
	fireRightClick: !0,
	fireMiddleClick: !0,
	enablePointerEvents: !1,
	containerClass: "canvas-container",
	preserveObjectStacking: !0
});
var us = class {
	constructor(e) {
		L(this, "targets", []), L(this, "__disposer", void 0);
		let t = () => {
			let { hiddenTextarea: t } = e.getActiveObject() || {};
			t && t.focus();
		}, n = e.upperCanvasEl;
		n.addEventListener("click", t), this.__disposer = () => n.removeEventListener("click", t);
	}
	exitTextEditing() {
		this.target = void 0, this.targets.forEach((e) => {
			e.isEditing && e.exitEditing();
		});
	}
	add(e) {
		this.targets.push(e);
	}
	remove(e) {
		this.unregister(e), vt(this.targets, e);
	}
	register(e) {
		this.target = e;
	}
	unregister(e) {
		e === this.target && (this.target = void 0);
	}
	onMouseMove(e) {
		var t;
		(t = this.target) != null && t.isEditing && this.target.updateSelectionOnMouseMove(e);
	}
	clear() {
		this.targets = [], this.target = void 0;
	}
	dispose() {
		this.clear(), this.__disposer(), delete this.__disposer;
	}
}, ds = { passive: !1 }, fs = (e, t) => ({
	viewportPoint: e.getViewportPoint(t),
	scenePoint: e.getScenePoint(t)
}), ps = (e, ...t) => e.addEventListener(...t), ms = (e, ...t) => e.removeEventListener(...t), hs = {
	mouse: {
		in: "over",
		out: "out",
		targetIn: "mouseover",
		targetOut: "mouseout",
		canvasIn: "mouse:over",
		canvasOut: "mouse:out"
	},
	drag: {
		in: "enter",
		out: "leave",
		targetIn: "dragenter",
		targetOut: "dragleave",
		canvasIn: "drag:enter",
		canvasOut: "drag:leave"
	}
}, gs = class extends ls {
	constructor(e, t = {}) {
		super(e, t), L(this, "_isClick", void 0), L(this, "textEditingManager", new us(this)), [
			"_onMouseDown",
			"_onTouchStart",
			"_onMouseMove",
			"_onMouseUp",
			"_onTouchEnd",
			"_onResize",
			"_onMouseWheel",
			"_onMouseOut",
			"_onMouseEnter",
			"_onContextMenu",
			"_onClick",
			"_onDragStart",
			"_onDragEnd",
			"_onDragProgress",
			"_onDragOver",
			"_onDragEnter",
			"_onDragLeave",
			"_onDrop"
		].forEach((e) => {
			this[e] = this[e].bind(this);
		}), this.addOrRemove(ps);
	}
	_getEventPrefix() {
		return this.enablePointerEvents ? "pointer" : "mouse";
	}
	addOrRemove(e, t = !1) {
		let n = this.upperCanvasEl, r = this._getEventPrefix();
		e(un(n), "resize", this._onResize), e(n, r + "down", this._onMouseDown), e(n, `${r}move`, this._onMouseMove, ds), e(n, `${r}out`, this._onMouseOut), e(n, `${r}enter`, this._onMouseEnter), e(n, "wheel", this._onMouseWheel, { passive: !1 }), e(n, "contextmenu", this._onContextMenu), t || (e(n, "click", this._onClick), e(n, "dblclick", this._onClick)), e(n, "dragstart", this._onDragStart), e(n, "dragend", this._onDragEnd), e(n, "dragover", this._onDragOver), e(n, "dragenter", this._onDragEnter), e(n, "dragleave", this._onDragLeave), e(n, "drop", this._onDrop), this.enablePointerEvents || e(n, "touchstart", this._onTouchStart, ds);
	}
	removeListeners() {
		this.addOrRemove(ms);
		let e = this._getEventPrefix(), t = ln(this.upperCanvasEl);
		ms(t, `${e}up`, this._onMouseUp), ms(t, "touchend", this._onTouchEnd, ds), ms(t, `${e}move`, this._onMouseMove, ds), ms(t, "touchmove", this._onMouseMove, ds), clearTimeout(this._willAddMouseDown);
	}
	_onMouseWheel(e) {
		this._cacheTransformEventData(e), this._handleEvent(e, "wheel"), this._resetTransformEventData();
	}
	_onMouseOut(e) {
		let t = this._hoveredTarget, n = {
			e,
			...fs(this, e)
		};
		this.fire("mouse:out", {
			...n,
			target: t
		}), this._hoveredTarget = void 0, t && t.fire("mouseout", { ...n }), this._hoveredTargets.forEach((e) => {
			this.fire("mouse:out", {
				...n,
				target: e
			}), e && e.fire("mouseout", { ...n });
		}), this._hoveredTargets = [];
	}
	_onMouseEnter(e) {
		let { target: t } = this.findTarget(e);
		this._currentTransform || t || (this.fire("mouse:over", {
			e,
			...fs(this, e)
		}), this._hoveredTarget = void 0, this._hoveredTargets = []);
	}
	_onDragStart(e) {
		this._isClick = !1;
		let t = this.getActiveObject();
		if (t && t.onDragStart(e)) {
			this._dragSource = t;
			let n = {
				e,
				target: t
			};
			this.fire("dragstart", n), t.fire("dragstart", n), ps(this.upperCanvasEl, "drag", this._onDragProgress);
		} else En(e);
	}
	_renderDragEffects(e, t, n) {
		let r = !1, i = this._dropTarget;
		i && i !== t && i !== n && (i.clearContextTop(), r = !0), t?.clearContextTop(), n !== t && n?.clearContextTop();
		let a = this.contextTop;
		a.save(), a.transform(...this.viewportTransform), t && (a.save(), t.transform(a), t.renderDragSourceEffect(e), a.restore(), r = !0), n && (a.save(), n.transform(a), n.renderDropTargetEffect(e), a.restore(), r = !0), a.restore(), r && (this.contextTopDirty = !0);
	}
	_onDragEnd(e) {
		let { currentSubTargets: t } = this.findTarget(e), n = !!e.dataTransfer && e.dataTransfer.dropEffect !== "none", r = n ? this._activeObject : void 0, i = {
			e,
			target: this._dragSource,
			subTargets: t,
			dragSource: this._dragSource,
			didDrop: n,
			dropTarget: r
		};
		ms(this.upperCanvasEl, "drag", this._onDragProgress), this.fire("dragend", i), this._dragSource && this._dragSource.fire("dragend", i), delete this._dragSource, this._onMouseUp(e);
	}
	_onDragProgress(e) {
		let t = {
			e,
			target: this._dragSource,
			dragSource: this._dragSource,
			dropTarget: this._draggedoverTarget
		};
		this.fire("drag", t), this._dragSource && this._dragSource.fire("drag", t);
	}
	_onDragOver(e) {
		let t = "dragover", { currentContainer: n, currentSubTargets: r } = this.findTarget(e), i = this._dragSource, a = {
			e,
			target: n,
			subTargets: r,
			dragSource: i,
			canDrop: !1,
			dropTarget: void 0
		}, o;
		this.fire(t, a), this._fireEnterLeaveEvents(e, n, a), n && (n.canDrop(e) && (o = n), n.fire(t, a));
		for (let n = 0; n < r.length; n++) {
			let i = r[n];
			i.canDrop(e) && (o = i), i.fire(t, a);
		}
		this._renderDragEffects(e, i, o), this._dropTarget = o;
	}
	_onDragEnter(e) {
		let { currentContainer: t, currentSubTargets: n } = this.findTarget(e), r = {
			e,
			target: t,
			subTargets: n,
			dragSource: this._dragSource
		};
		this.fire("dragenter", r), this._fireEnterLeaveEvents(e, t, r);
	}
	_onDragLeave(e) {
		let { currentSubTargets: t } = this.findTarget(e), n = {
			e,
			target: this._draggedoverTarget,
			subTargets: t,
			dragSource: this._dragSource
		};
		this.fire("dragleave", n), this._fireEnterLeaveEvents(e, void 0, n), this._renderDragEffects(e, this._dragSource), this._dropTarget = void 0, this._hoveredTargets = [];
	}
	_onDrop(e) {
		let { currentContainer: t, currentSubTargets: n } = this.findTarget(e), r = this._basicEventHandler("drop:before", {
			e,
			target: t,
			subTargets: n,
			dragSource: this._dragSource,
			...fs(this, e)
		});
		r.didDrop = !1, r.dropTarget = void 0, this._basicEventHandler("drop", r), this.fire("drop:after", r);
	}
	_onContextMenu(e) {
		let { target: t, subTargets: n } = this.findTarget(e), r = this._basicEventHandler("contextmenu:before", {
			e,
			target: t,
			subTargets: n
		});
		return this.stopContextMenu && En(e), this._basicEventHandler("contextmenu", r), !1;
	}
	_onClick(e) {
		let t = e.detail;
		t > 3 || t < 2 || (this._cacheTransformEventData(e), t == 2 && e.type === "dblclick" && this._handleEvent(e, "dblclick"), t == 3 && this._handleEvent(e, "tripleclick"), this._resetTransformEventData());
	}
	fireEventFromPointerEvent(e, t, n, r = {}) {
		this._cacheTransformEventData(e);
		let { target: i, subTargets: a } = this.findTarget(e), o = {
			e,
			target: i,
			subTargets: a,
			...fs(this, e),
			transform: this._currentTransform,
			...r
		};
		this.fire(t, o), i && i.fire(n, o);
		for (let e = 0; e < a.length; e++) a[e] !== i && a[e].fire(n, o);
		this._resetTransformEventData();
	}
	getPointerId(e) {
		let t = e.changedTouches;
		return t ? t[0] && t[0].identifier : this.enablePointerEvents ? e.pointerId : -1;
	}
	_isMainEvent(e) {
		return !0 === e.isPrimary || !1 !== e.isPrimary && (e.type === "touchend" && e.touches.length === 0 || !e.changedTouches || e.changedTouches[0].identifier === this.mainTouchId);
	}
	_onTouchStart(e) {
		this._cacheTransformEventData(e);
		let t = !this.allowTouchScrolling, n = this._activeObject;
		this.mainTouchId === void 0 && (this.mainTouchId = this.getPointerId(e)), this.__onMouseDown(e);
		let { target: r } = this.findTarget(e);
		(this.isDrawingMode || n && r === n) && (t = !0), t && e.preventDefault();
		let i = this.upperCanvasEl, a = this._getEventPrefix(), o = ln(i);
		ps(o, "touchend", this._onTouchEnd, ds), t && ps(o, "touchmove", this._onMouseMove, ds), ms(i, `${a}down`, this._onMouseDown), this._resetTransformEventData();
	}
	_onMouseDown(e) {
		this._cacheTransformEventData(e), this.__onMouseDown(e);
		let t = this.upperCanvasEl, n = this._getEventPrefix();
		ms(t, `${n}move`, this._onMouseMove, ds);
		let r = ln(t);
		ps(r, `${n}up`, this._onMouseUp), ps(r, `${n}move`, this._onMouseMove, ds), this._resetTransformEventData();
	}
	_onTouchEnd(e) {
		if (e.touches.length > 0) return;
		this._cacheTransformEventData(e), this.__onMouseUp(e), this._resetTransformEventData(), delete this.mainTouchId;
		let t = this._getEventPrefix(), n = ln(this.upperCanvasEl);
		ms(n, "touchend", this._onTouchEnd, ds), ms(n, "touchmove", this._onMouseMove, ds), this._willAddMouseDown && clearTimeout(this._willAddMouseDown), this._willAddMouseDown = setTimeout(() => {
			ps(this.upperCanvasEl, `${t}down`, this._onMouseDown), this._willAddMouseDown = 0;
		}, 400);
	}
	_onMouseUp(e) {
		this._cacheTransformEventData(e), this.__onMouseUp(e);
		let t = this.upperCanvasEl, n = this._getEventPrefix();
		if (this._isMainEvent(e)) {
			let e = ln(this.upperCanvasEl);
			ms(e, `${n}up`, this._onMouseUp), ms(e, `${n}move`, this._onMouseMove, ds), ps(t, `${n}move`, this._onMouseMove, ds);
		}
		this._resetTransformEventData();
	}
	_onMouseMove(e) {
		this._cacheTransformEventData(e);
		let t = this.getActiveObject();
		this.allowTouchScrolling || t && t.shouldStartDragging(e) || !e.preventDefault || e.preventDefault(), this.__onMouseMove(e), this._resetTransformEventData();
	}
	_onResize() {
		this.calcOffset(), this._resetTransformEventData();
	}
	_shouldRender(e) {
		let t = this.getActiveObject();
		return !!t != !!e || t && e && t !== e;
	}
	__onMouseUp(e) {
		var t;
		this._handleEvent(e, "up:before");
		let n = this._currentTransform, r = this._isClick, { target: i } = this.findTarget(e), { button: a } = e;
		if (a) return void ((this.fireMiddleClick && a === 1 || this.fireRightClick && a === 2) && this._handleEvent(e, "up"));
		if (this.isDrawingMode && this._isCurrentlyDrawing) return void this._onMouseUpInDrawingMode(e);
		if (!this._isMainEvent(e)) return;
		let o, s, c = !1;
		if (n && (this._finalizeCurrentTransform(e), c = n.actionPerformed), !r) {
			let t = i === this._activeObject;
			this.handleSelection(e), c ||= this._shouldRender(i) || !t && i === this._activeObject;
		}
		if (i) {
			let { key: t, control: r } = i.findControl(this.getViewportPoint(e), Tn(e)) || {};
			if (s = t, i.selectable && i !== this._activeObject && i.activeOn === "up") this.setActiveObject(i, e), c = !0;
			else if (r) {
				let t = r.getMouseUpHandler(e, i, r);
				t && (o = this.getScenePoint(e), t.call(r, e, n, o.x, o.y));
			}
			i.isMoving = !1;
		}
		if (n && (n.target !== i || n.corner !== s)) {
			let t = n.target && n.target.controls[n.corner], r = t && t.getMouseUpHandler(e, n.target, t);
			o ||= this.getScenePoint(e), r && r.call(t, e, n, o.x, o.y);
		}
		this._setCursorFromEvent(e, i), this._handleEvent(e, "up"), this._groupSelector = null, this._currentTransform = null, i && (i.__corner = void 0), c ? this.requestRenderAll() : r || (t = this._activeObject) != null && t.isEditing || this.renderTop();
	}
	_basicEventHandler(e, t) {
		let { target: n, subTargets: r = [] } = t;
		this.fire(e, t), n && n.fire(e, t);
		for (let i = 0; i < r.length; i++) r[i] !== n && r[i].fire(e, t);
		return t;
	}
	_handleEvent(e, t, n) {
		let { target: r, subTargets: i } = this.findTarget(e), a = {
			e,
			target: r,
			subTargets: i,
			...fs(this, e),
			transform: this._currentTransform,
			...t === "down:before" || t === "down" ? n : {}
		};
		t !== "up:before" && t !== "up" || (a.isClick = this._isClick), this.fire(`mouse:${t}`, a), r && r.fire(`mouse${t}`, a);
		for (let e = 0; e < i.length; e++) i[e] !== r && i[e].fire(`mouse${t}`, a);
	}
	_onMouseDownInDrawingMode(e) {
		this._isCurrentlyDrawing = !0, this.getActiveObject() && (this.discardActiveObject(e), this.requestRenderAll());
		let t = this.getScenePoint(e);
		this.freeDrawingBrush && this.freeDrawingBrush.onMouseDown(t, {
			e,
			pointer: t
		}), this._handleEvent(e, "down", { alreadySelected: !1 });
	}
	_onMouseMoveInDrawingMode(e) {
		if (this._isCurrentlyDrawing) {
			let t = this.getScenePoint(e);
			this.freeDrawingBrush && this.freeDrawingBrush.onMouseMove(t, {
				e,
				pointer: t
			});
		}
		this.setCursor(this.freeDrawingCursor), this._handleEvent(e, "move");
	}
	_onMouseUpInDrawingMode(e) {
		let t = this.getScenePoint(e);
		this._isCurrentlyDrawing = this.freeDrawingBrush ? !!this.freeDrawingBrush.onMouseUp({
			e,
			pointer: t
		}) : !1, this._handleEvent(e, "up");
	}
	__onMouseDown(e) {
		this._isClick = !0, this._handleEvent(e, "down:before");
		let { target: t } = this.findTarget(e), n = !!t && t === this._activeObject, { button: r } = e;
		if (r) return void ((this.fireMiddleClick && r === 1 || this.fireRightClick && r === 2) && this._handleEvent(e, "down", { alreadySelected: n }));
		if (this.isDrawingMode) return void this._onMouseDownInDrawingMode(e);
		if (!this._isMainEvent(e) || this._currentTransform) return;
		let i = this._shouldRender(t), a = !1;
		if (this.handleMultiSelection(e, t) ? (t = this._activeObject, a = !0, i = !0) : this._shouldClearSelection(e, t) && this.discardActiveObject(e), this.selection && (!t || !t.selectable && !t.isEditing && t !== this._activeObject)) {
			let t = this.getScenePoint(e);
			this._groupSelector = {
				x: t.x,
				y: t.y,
				deltaY: 0,
				deltaX: 0
			};
		}
		if (n = !!t && t === this._activeObject, t) {
			t.selectable && t.activeOn === "down" && this.setActiveObject(t, e);
			let r = t.findControl(this.getViewportPoint(e), Tn(e));
			if (t === this._activeObject && (r || !a)) {
				this._setupCurrentTransform(e, t, n);
				let i = r ? r.control : void 0, a = this.getScenePoint(e), o = i && i.getMouseDownHandler(e, t, i);
				o && o.call(i, e, this._currentTransform, a.x, a.y);
			}
		}
		i && (this._objectsToRender = void 0), this._handleEvent(e, "down", { alreadySelected: n }), i && this.requestRenderAll();
	}
	_resetTransformEventData() {
		this._targetInfo = this._viewportPoint = this._scenePoint = void 0;
	}
	_cacheTransformEventData(e) {
		this._resetTransformEventData(), this._viewportPoint = this.getViewportPoint(e), this._scenePoint = Fn(this._viewportPoint, void 0, this.viewportTransform), this._targetInfo = this.findTarget(e), this._currentTransform && (this._targetInfo.target = this._currentTransform.target);
	}
	__onMouseMove(e) {
		if (this._isClick = !1, this._handleEvent(e, "move:before"), this.isDrawingMode) return void this._onMouseMoveInDrawingMode(e);
		if (!this._isMainEvent(e)) return;
		let t = this._groupSelector;
		if (t) {
			let n = this.getScenePoint(e);
			t.deltaX = n.x - t.x, t.deltaY = n.y - t.y, this.renderTop();
		} else if (this._currentTransform) this._transformObject(e);
		else {
			let { target: t } = this.findTarget(e);
			this._setCursorFromEvent(e, t), this._fireOverOutEvents(e, t);
		}
		this.textEditingManager.onMouseMove(e), this._handleEvent(e, "move");
	}
	_fireOverOutEvents(e, t) {
		let { _hoveredTarget: n, _hoveredTargets: r } = this, { subTargets: i, currentTarget: a } = this.findTarget(e), o = Math.max(r.length, i.length);
		this.fireSyntheticInOutEvents("mouse", {
			e,
			target: t,
			oldTarget: n,
			actualTarget: a,
			oldActualTarget: this._hoveredActualTarget,
			fireCanvas: !0
		});
		for (let a = 0; a < o; a++) i[a] === t || r[a] && r[a] === n || this.fireSyntheticInOutEvents("mouse", {
			e,
			target: i[a],
			oldTarget: r[a]
		});
		this._hoveredActualTarget = a, this._hoveredTarget = t, this._hoveredTargets = i;
	}
	_fireEnterLeaveEvents(e, t, n) {
		let r = this._draggedoverTarget, i = this._hoveredTargets, { subTargets: a } = this.findTarget(e), o = Math.max(i.length, a.length);
		this.fireSyntheticInOutEvents("drag", {
			...n,
			target: t,
			oldTarget: r,
			fireCanvas: !0
		});
		for (let e = 0; e < o; e++) this.fireSyntheticInOutEvents("drag", {
			...n,
			target: a[e],
			oldTarget: i[e]
		});
		this._draggedoverTarget = t;
	}
	fireSyntheticInOutEvents(e, { target: t, oldTarget: n, actualTarget: r, oldActualTarget: i, fireCanvas: a, e: o, ...s }) {
		let { targetIn: c, targetOut: l, canvasIn: u, canvasOut: d } = hs[e], f = n !== t, p = i !== r, m = t && f, h = r && p, g = n && f, _ = i && p, v = {
			...s,
			e: o,
			...fs(this, o)
		}, y = {
			...v,
			target: n,
			nextTarget: t,
			actualTarget: i,
			nextActualTarget: r
		};
		(g || _) && a && this.fire(d, y), g && n.fire(l, y), _ && n !== i && i.fire(l, y);
		let b = {
			...v,
			target: t,
			previousTarget: n,
			actualTarget: r,
			previousActualTarget: i
		};
		(m || h) && a && this.fire(u, b), m && t.fire(c, b), h && r !== t && r.fire(c, b);
	}
	_transformObject(e) {
		let t = this.getScenePoint(e), n = this._currentTransform, r = n.target, i = r.group ? Fn(t, void 0, r.group.calcTransformMatrix()) : t;
		n.shiftKey = e.shiftKey, n.altKey = !!this.centeredKey && e[this.centeredKey], this._performTransformAction(e, n, i), n.actionPerformed && this.requestRenderAll();
	}
	_performTransformAction(e, t, n) {
		let { action: r, actionHandler: i, target: a } = t, o = !!i && i(e, t, n.x, n.y);
		o && a.setCoords(), r === "drag" && o && (t.target.isMoving = !0, this.setCursor(t.target.moveCursor || this.moveCursor)), t.actionPerformed = t.actionPerformed || o;
	}
	_setCursorFromEvent(e, t) {
		if (!t) return void this.setCursor(this.defaultCursor);
		let n = t.hoverCursor || this.hoverCursor, r = sn(this._activeObject) ? this._activeObject : null, i = (!r || t.group !== r) && t.findControl(this.getViewportPoint(e));
		if (i) {
			let { control: n, coord: r } = i;
			this.setCursor(n.cursorStyleHandler(e, n, t, r));
		} else {
			if (t.subTargetCheck) {
				let { subTargets: t } = this.findTarget(e);
				t.concat().reverse().forEach((e) => {
					n = e.hoverCursor || n;
				});
			}
			this.setCursor(n);
		}
	}
	handleMultiSelection(e, t) {
		let n = this._activeObject, r = sn(n);
		if (n && this._isSelectionKeyPressed(e) && this.selection && t && t.selectable && (n !== t || r) && (r || !t.isDescendantOf(n) && !n.isDescendantOf(t)) && !t.onSelect({ e }) && !n.getActiveControl()) {
			if (r) {
				let r = n.getObjects(), i = [];
				if (t === n) {
					let n = this.getScenePoint(e), a = this.searchPossibleTargets(r, n);
					if (a.target ? (t = a.target, i = a.subTargets) : (a = this.searchPossibleTargets(this._objects, n), t = a.target, i = a.subTargets), !t || !t.selectable) return !1;
				}
				t.group === n ? (n.remove(t), this._hoveredTarget = t, this._hoveredTargets = i, n.size() === 1 && this._setActiveObject(n.item(0), e)) : (n.multiSelectAdd(t), this._hoveredTarget = n, this._hoveredTargets = i), this._fireSelectionEvents(r, e);
			} else {
				n.isEditing && n.exitEditing();
				let r = new (V.getClass("ActiveSelection"))([], { canvas: this });
				r.multiSelectAdd(n, t), this._hoveredTarget = r, this._setActiveObject(r, e), this._fireSelectionEvents([n], e);
			}
			return !0;
		}
		return !1;
	}
	handleSelection(e) {
		if (!this.selection || !this._groupSelector) return !1;
		let { x: t, y: n, deltaX: r, deltaY: i } = this._groupSelector, a = new H(t, n), o = a.add(new H(r, i)), s = a.min(o), c = a.max(o).subtract(s), l = this.collectObjects({
			left: s.x,
			top: s.y,
			width: c.x,
			height: c.y
		}, { includeIntersecting: !this.selectionFullyContained }), u = a.eq(o) ? l[0] ? [l[0]] : [] : l.length > 1 ? l.filter((t) => !t.onSelect({ e })).reverse() : l;
		if (u.length === 1) this.setActiveObject(u[0], e);
		else if (u.length > 1) {
			let t = V.getClass("ActiveSelection");
			this.setActiveObject(new t(u, { canvas: this }), e);
		}
		return this._groupSelector = null, !0;
	}
	toCanvasElement(e = 1, t) {
		let { upper: n } = this.elements;
		n.ctx = void 0;
		let r = super.toCanvasElement(e, t);
		return n.ctx = n.el.getContext("2d"), r;
	}
	clear() {
		this.textEditingManager.clear(), super.clear();
	}
	destroy() {
		this.removeListeners(), this.textEditingManager.dispose(), super.destroy();
	}
}, _s = {
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0
}, vs = {
	..._s,
	r1: 0,
	r2: 0
}, ys = (e, t) => isNaN(e) && typeof t == "number" ? t : e;
function bs(e) {
	return e && /%$/.test(e) && Number.isFinite(parseFloat(e));
}
function xs(e, t) {
	return Vr(0, ys(typeof e == "number" ? e : typeof e == "string" ? parseFloat(e) / (bs(e) ? 100 : 1) : NaN, t), 1);
}
var Ss = /\s*;\s*/, Cs = /\s*:\s*/;
function ws(e, t) {
	let n, r, i = e.getAttribute("style");
	if (i) {
		let e = i.split(Ss);
		e[e.length - 1] === "" && e.pop();
		for (let t = e.length; t--;) {
			let [i, a] = e[t].split(Cs).map((e) => e.trim());
			i === "stop-color" ? n = a : i === "stop-opacity" && (r = a);
		}
	}
	n = n || e.getAttribute("stop-color") || "rgb(0,0,0)", r = ys(parseFloat(r || e.getAttribute("stop-opacity") || ""), 1);
	let a = new hr(n);
	return a.setAlpha(a.getAlpha() * r * t), {
		offset: xs(e.getAttribute("offset"), 0),
		color: a.toRgba()
	};
}
function Ts(e, t) {
	let n = [], r = e.getElementsByTagName("stop"), i = xs(t, 1);
	for (let e = r.length; e--;) n.push(ws(r[e], i));
	return n;
}
function Es(e) {
	return e.nodeName === "linearGradient" || e.nodeName === "LINEARGRADIENT" ? "linear" : "radial";
}
function Ds(e) {
	return e.getAttribute("gradientUnits") === "userSpaceOnUse" ? "pixels" : "percentage";
}
function Os(e, t) {
	return e.getAttribute(t);
}
function ks(e, t) {
	return function(e, { width: t, height: n, gradientUnits: r }) {
		let i;
		return Object.entries(e).reduce((e, [a, o]) => {
			if (o === "Infinity") i = 1;
			else if (o === "-Infinity") i = 0;
			else {
				let e = typeof o == "string";
				i = e ? parseFloat(o) : o, e && bs(o) && (i *= .01, r === "pixels" && (a !== "x1" && a !== "x2" && a !== "r2" || (i *= t), a !== "y1" && a !== "y2" || (i *= n)));
			}
			return e[a] = i, e;
		}, {});
	}(Es(e) === "linear" ? function(e) {
		return {
			x1: Os(e, "x1") || 0,
			y1: Os(e, "y1") || 0,
			x2: Os(e, "x2") || "100%",
			y2: Os(e, "y2") || 0
		};
	}(e) : function(e) {
		return {
			x1: Os(e, "fx") || Os(e, "cx") || "50%",
			y1: Os(e, "fy") || Os(e, "cy") || "50%",
			r1: 0,
			x2: Os(e, "cx") || "50%",
			y2: Os(e, "cy") || "50%",
			r2: Os(e, "r") || "50%"
		};
	}(e), {
		...t,
		gradientUnits: Ds(e)
	});
}
var As = class {
	constructor(e) {
		let { type: t = "linear", gradientUnits: n = "pixels", coords: r = {}, colorStops: i = [], offsetX: a = 0, offsetY: o = 0, gradientTransform: s, id: c } = e || {};
		Object.assign(this, {
			type: t,
			gradientUnits: n,
			coords: {
				...t === "radial" ? vs : _s,
				...r
			},
			colorStops: i,
			offsetX: a,
			offsetY: o,
			gradientTransform: s,
			id: c ? `${c}_${Ot()}` : Ot()
		});
	}
	addColorStop(e) {
		for (let t in e) this.colorStops.push({
			offset: parseFloat(t),
			color: e[t]
		});
		return this;
	}
	toObject(e) {
		return {
			...en(this, e),
			type: this.type,
			coords: { ...this.coords },
			colorStops: this.colorStops.map((e) => ({ ...e })),
			offsetX: this.offsetX,
			offsetY: this.offsetY,
			gradientUnits: this.gradientUnits,
			gradientTransform: this.gradientTransform ? [...this.gradientTransform] : void 0
		};
	}
	toSVG(e, { additionalTransform: t } = {}) {
		let n = [], r = this.gradientTransform ? this.gradientTransform.concat() : qe.concat(), i = this.gradientUnits === "pixels" ? "userSpaceOnUse" : "objectBoundingBox", a = this.colorStops.map((e) => ({ ...e })).sort((e, t) => e.offset - t.offset), o = -this.offsetX, s = -this.offsetY;
		var c;
		i === "objectBoundingBox" ? (o /= e.width, s /= e.height) : (o += e.width / 2, s += e.height / 2), (c = e) && typeof c._renderPathCommands == "function" && this.gradientUnits !== "percentage" && (o -= e.pathOffset.x, s -= e.pathOffset.y), r[4] -= o, r[5] -= s;
		let l = [
			`id="SVGID_${q(String(this.id))}"`,
			`gradientUnits="${i}"`,
			`gradientTransform="${t ? t + " " : ""}${nn(r)}"`,
			""
		].join(" "), u = (e) => parseFloat(String(e));
		if (this.type === "linear") {
			let { x1: e, y1: t, x2: r, y2: i } = this.coords, a = u(e), o = u(t), s = u(r), c = u(i);
			n.push("<linearGradient ", l, " x1=\"", a, "\" y1=\"", o, "\" x2=\"", s, "\" y2=\"", c, "\">\n");
		} else if (this.type === "radial") {
			let { x1: e, y1: t, x2: r, y2: i, r1: o, r2: s } = this.coords, c = u(e), d = u(t), f = u(r), p = u(i), m = u(o), h = u(s), g = m > h;
			n.push("<radialGradient ", l, " cx=\"", g ? c : f, "\" cy=\"", g ? d : p, "\" r=\"", g ? m : h, "\" fx=\"", g ? f : c, "\" fy=\"", g ? p : d, "\">\n"), g && (a.reverse(), a.forEach((e) => {
				e.offset = 1 - e.offset;
			}));
			let _ = Math.min(m, h);
			if (_ > 0) {
				let e = _ / Math.max(m, h);
				a.forEach((t) => {
					t.offset += e * (1 - t.offset);
				});
			}
		}
		return a.forEach(({ color: e, offset: t }) => {
			let r = String(e), i = ar(r) ? r : new hr(r).toRgba();
			n.push(`<stop offset="${100 * t}%" style="stop-color:${q(i)};"/>
`);
		}), n.push(this.type === "linear" ? "</linearGradient>" : "</radialGradient>", "\n"), n.join("");
	}
	toLive(e) {
		let { x1: t, y1: n, x2: r, y2: i, r1: a, r2: o } = this.coords, s = this.type === "linear" ? e.createLinearGradient(t, n, r, i) : e.createRadialGradient(t, n, a, r, i, o);
		return this.colorStops.forEach(({ color: e, offset: t }) => {
			s.addColorStop(t, e);
		}), s;
	}
	static async fromObject(e) {
		let { colorStops: t, gradientTransform: n } = e;
		return new this({
			...e,
			colorStops: t ? t.map((e) => ({ ...e })) : void 0,
			gradientTransform: n ? [...n] : void 0
		});
	}
	static fromElement(e, t, n) {
		let r = Ds(e), i = t._findCenterFromElement();
		return new this({
			id: e.getAttribute("id") || void 0,
			type: Es(e),
			coords: ks(e, {
				width: n.viewBoxWidth || n.width,
				height: n.viewBoxHeight || n.height
			}),
			colorStops: Ts(e, n.opacity),
			gradientUnits: r,
			gradientTransform: qa(e.getAttribute("gradientTransform") || ""),
			...r === "pixels" ? {
				offsetX: t.width / 2 - i.x,
				offsetY: t.height / 2 - i.y
			} : {
				offsetX: 0,
				offsetY: 0
			}
		});
	}
};
L(As, "type", "Gradient"), V.setClass(As, "gradient"), V.setClass(As, "linear"), V.setClass(As, "radial");
var js = class {
	get type() {
		return "pattern";
	}
	set type(e) {
		ke("warn", "Setting type has no effect", e);
	}
	constructor(e) {
		L(this, "repeat", "repeat"), L(this, "offsetX", 0), L(this, "offsetY", 0), L(this, "crossOrigin", ""), this.id = Ot(), Object.assign(this, e);
	}
	isImageSource() {
		return !!this.source && typeof this.source.src == "string";
	}
	isCanvasSource() {
		return !!this.source && !!this.source.toDataURL;
	}
	sourceToString() {
		return this.isImageSource() ? this.source.src : this.isCanvasSource() ? this.source.toDataURL() : "";
	}
	toLive(e) {
		return this.source && (!this.isImageSource() || this.source.complete && this.source.naturalWidth !== 0 && this.source.naturalHeight !== 0) ? e.createPattern(this.source, this.repeat) : null;
	}
	toObject(e = []) {
		let { repeat: t, crossOrigin: n } = this;
		return {
			...en(this, e),
			type: "pattern",
			source: this.sourceToString(),
			repeat: t,
			crossOrigin: n,
			offsetX: K(this.offsetX, R.NUM_FRACTION_DIGITS),
			offsetY: K(this.offsetY, R.NUM_FRACTION_DIGITS),
			patternTransform: this.patternTransform ? [...this.patternTransform] : null
		};
	}
	toSVG({ width: e, height: t }) {
		let { source: n, repeat: r, id: i } = this, a = ys(this.offsetX / e, 0), o = ys(this.offsetY / t, 0), s = r === "repeat-y" || r === "no-repeat" ? 1 + Math.abs(a || 0) : ys(n.width / e, 0), c = r === "repeat-x" || r === "no-repeat" ? 1 + Math.abs(o || 0) : ys(n.height / t, 0);
		return [
			`<pattern id="SVGID_${q(i)}" x="${a}" y="${o}" width="${s}" height="${c}">`,
			`<image x="0" y="0" width="${n.width}" height="${n.height}" xlink:href="${q(this.sourceToString())}"></image>`,
			"</pattern>",
			""
		].join("\n");
	}
	static async fromObject({ type: e, source: t, patternTransform: n, ...r }, i) {
		let a = await Zt(t, {
			...i,
			crossOrigin: r.crossOrigin
		});
		return new this({
			...r,
			patternTransform: n && n.slice(0),
			source: a
		});
	}
};
L(js, "type", "Pattern"), V.setClass(js), V.setClass(js, "pattern");
var Ms = class e extends Y {
	constructor(t, { path: n, left: r, top: i, ...a } = {}) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(a), this._setPath(t || [], !0), typeof r == "number" && this.set("left", r), typeof i == "number" && this.set("top", i);
	}
	_setPath(e, t) {
		this.path = So(Array.isArray(e) ? e : zo(e)), this.setBoundingBox(t);
	}
	_findCenterFromElement() {
		let e = this._calcBoundsFromPath();
		return new H(e.left + e.width / 2, e.top + e.height / 2);
	}
	_renderPathCommands(e) {
		let t = -this.pathOffset.x, n = -this.pathOffset.y;
		e.beginPath();
		for (let r of this.path) switch (r[0]) {
			case "L":
				e.lineTo(r[1] + t, r[2] + n);
				break;
			case "M":
				e.moveTo(r[1] + t, r[2] + n);
				break;
			case "C":
				e.bezierCurveTo(r[1] + t, r[2] + n, r[3] + t, r[4] + n, r[5] + t, r[6] + n);
				break;
			case "Q":
				e.quadraticCurveTo(r[1] + t, r[2] + n, r[3] + t, r[4] + n);
				break;
			case "Z": e.closePath();
		}
	}
	_render(e) {
		this._renderPathCommands(e), this._renderPaintInOrder(e);
	}
	toString() {
		return `#<Path (${this.complexity()}): { "top": ${this.top}, "left": ${this.left} }>`;
	}
	toObject(e = []) {
		return {
			...super.toObject(e),
			path: this.path.map((e) => e.slice())
		};
	}
	toDatalessObject(e = []) {
		let t = this.toObject(e);
		return this.sourcePath && (delete t.path, t.sourcePath = this.sourcePath), t;
	}
	_toSVG() {
		return [
			"<path ",
			"COMMON_PARTS",
			`d="${Uo(this.path, R.NUM_FRACTION_DIGITS)}" stroke-linecap="round" />
`
		];
	}
	_getOffsetTransform() {
		let e = R.NUM_FRACTION_DIGITS;
		return ` translate(${K(-this.pathOffset.x, e)}, ${K(-this.pathOffset.y, e)})`;
	}
	toClipPathSVG(e) {
		let t = this._getOffsetTransform();
		return "	" + this._createBaseClipPathSVGMarkup(this._toSVG(), {
			reviver: e,
			additionalTransform: t
		});
	}
	toSVG(e) {
		let t = this._getOffsetTransform();
		return this._createBaseSVGMarkup(this._toSVG(), {
			reviver: e,
			additionalTransform: t
		});
	}
	complexity() {
		return this.path.length;
	}
	setDimensions() {
		this.setBoundingBox();
	}
	setBoundingBox(e) {
		let { width: t, height: n, pathOffset: r } = this._calcDimensions();
		this.set({
			width: t,
			height: n,
			pathOffset: r
		}), e && this.setPositionByOrigin(r, "center", "center");
	}
	_calcBoundsFromPath() {
		let e = [], t = 0, n = 0, r = 0, i = 0;
		for (let a of this.path) switch (a[0]) {
			case "L":
				r = a[1], i = a[2], e.push({
					x: t,
					y: n
				}, {
					x: r,
					y: i
				});
				break;
			case "M":
				r = a[1], i = a[2], t = r, n = i;
				break;
			case "C":
				e.push(...bo(r, i, a[1], a[2], a[3], a[4], a[5], a[6])), r = a[5], i = a[6];
				break;
			case "Q":
				e.push(...bo(r, i, a[1], a[2], a[1], a[2], a[3], a[4])), r = a[3], i = a[4];
				break;
			case "Z": r = t, i = n;
		}
		return Dn(e);
	}
	_calcDimensions() {
		let e = this._calcBoundsFromPath();
		return {
			...e,
			pathOffset: new H(e.left + e.width / 2, e.top + e.height / 2)
		};
	}
	static fromObject(e) {
		return this._fromObject(e, { extraParam: "path" });
	}
	static async fromElement(e, t, n) {
		let { d: r, ...i } = Qa(e, this.ATTRIBUTE_NAMES, n);
		return new this(r, {
			...i,
			...t,
			left: void 0,
			top: void 0
		});
	}
};
L(Ms, "type", "Path"), L(Ms, "cacheProperties", [
	...Ur,
	"path",
	"fillRule"
]), L(Ms, "ATTRIBUTE_NAMES", [...Aa, "d"]), V.setClass(Ms), V.setSVGClass(Ms);
var Ns = [
	"radius",
	"startAngle",
	"endAngle",
	"counterClockwise"
], Ps = class e extends Y {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(t);
	}
	_set(e, t) {
		return super._set(e, t), e === "radius" && this.setRadius(t), this;
	}
	_render(e) {
		e.beginPath(), e.arc(0, 0, this.radius, U(this.startAngle), U(this.endAngle), this.counterClockwise), this._renderPaintInOrder(e);
	}
	getRadiusX() {
		return this.get("radius") * this.get(st);
	}
	getRadiusY() {
		return this.get("radius") * this.get(ct);
	}
	setRadius(e) {
		this.radius = e, this.set({
			width: 2 * e,
			height: 2 * e
		});
	}
	toObject(e = []) {
		return super.toObject([...Ns, ...e]);
	}
	_toSVG() {
		let { radius: e, startAngle: t, endAngle: n } = this, r = (n - t) % 360;
		if (r === 0) return [
			"<circle ",
			"COMMON_PARTS",
			"cx=\"0\" cy=\"0\" ",
			"r=\"",
			`${q(e)}`,
			"\" />\n"
		];
		{
			let i = U(t), a = U(n), o = yt(i) * e, s = bt(i) * e, c = yt(a) * e, l = bt(a) * e;
			return [
				`<path d="M ${o} ${s} A ${e} ${e} 0 ${+(r > 180)} ${+!this.counterClockwise} ${c} ${l}" `,
				"COMMON_PARTS",
				" />\n"
			];
		}
	}
	static async fromElement(e, t, n) {
		let { left: r = 0, top: i = 0, radius: a = 0, ...o } = Qa(e, this.ATTRIBUTE_NAMES, n);
		return new this({
			...o,
			radius: a,
			left: r - a,
			top: i - a
		});
	}
	static fromObject(e) {
		return super._fromObject(e);
	}
};
L(Ps, "type", "Circle"), L(Ps, "cacheProperties", [...Ur, ...Ns]), L(Ps, "ownDefaults", {
	radius: 0,
	startAngle: 0,
	endAngle: 360,
	counterClockwise: !1
}), L(Ps, "ATTRIBUTE_NAMES", [
	"cx",
	"cy",
	"r",
	...Aa
]), V.setClass(Ps), V.setSVGClass(Ps);
var Fs = [
	"x1",
	"x2",
	"y1",
	"y2"
], Is = class e extends Y {
	constructor([t, n, r, i] = [
		0,
		0,
		0,
		0
	], a = {}) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(a), this.x1 = t, this.x2 = r, this.y1 = n, this.y2 = i, this._setWidthHeight();
		let { left: o, top: s } = a;
		typeof o == "number" && this.set("left", o), typeof s == "number" && this.set("top", s);
	}
	_setWidthHeight() {
		let { x1: e, y1: t, x2: n, y2: r } = this;
		this.width = Math.abs(n - e), this.height = Math.abs(r - t);
		let { left: i, top: a, width: o, height: s } = Dn([{
			x: e,
			y: t
		}, {
			x: n,
			y: r
		}]), c = new H(i + o / 2, a + s / 2);
		this.setPositionByOrigin(c, z, z);
	}
	_set(e, t) {
		return super._set(e, t), Fs.includes(e) && this._setWidthHeight(), this;
	}
	_render(e) {
		e.beginPath();
		let t = this.calcLinePoints();
		e.moveTo(t.x1, t.y1), e.lineTo(t.x2, t.y2), e.lineWidth = this.strokeWidth;
		let n = e.strokeStyle;
		e.strokeStyle = rn(this.stroke) ? this.stroke.toLive(e) : this.stroke ?? e.fillStyle, this.stroke && this._renderStroke(e), e.strokeStyle = n;
	}
	_findCenterFromElement() {
		return new H((this.x1 + this.x2) / 2, (this.y1 + this.y2) / 2);
	}
	toObject(e = []) {
		return {
			...super.toObject(e),
			...this.calcLinePoints()
		};
	}
	_getNonTransformedDimensions() {
		let e = super._getNonTransformedDimensions();
		return this.strokeLineCap === "butt" && (this.width === 0 && (e.y -= this.strokeWidth), this.height === 0 && (e.x -= this.strokeWidth)), e;
	}
	calcLinePoints() {
		let { x1: e, x2: t, y1: n, y2: r, width: i, height: a } = this, o = e <= t ? -.5 : .5, s = n <= r ? -.5 : .5;
		return {
			x1: o * i,
			x2: o * -i,
			y1: s * a,
			y2: s * -a
		};
	}
	_toSVG() {
		let { x1: e, x2: t, y1: n, y2: r } = this.calcLinePoints();
		return [
			"<line ",
			"COMMON_PARTS",
			`x1="${e}" y1="${n}" x2="${t}" y2="${r}" />
`
		];
	}
	static async fromElement(e, t, n) {
		let { x1: r = 0, y1: i = 0, x2: a = 0, y2: o = 0, ...s } = Qa(e, this.ATTRIBUTE_NAMES, n);
		return new this([
			r,
			i,
			a,
			o
		], s);
	}
	static fromObject({ x1: e, y1: t, x2: n, y2: r, ...i }) {
		return this._fromObject({
			...i,
			points: [
				e,
				t,
				n,
				r
			]
		}, { extraParam: "points" });
	}
};
L(Is, "type", "Line"), L(Is, "cacheProperties", [...Ur, ...Fs]), L(Is, "ATTRIBUTE_NAMES", Aa.concat(Fs)), V.setClass(Is), V.setSVGClass(Is);
var Ls = class e extends Y {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(t);
	}
	_render(e) {
		let t = this.width / 2, n = this.height / 2;
		e.beginPath(), e.moveTo(-t, n), e.lineTo(0, -n), e.lineTo(t, n), e.closePath(), this._renderPaintInOrder(e);
	}
	_toSVG() {
		let e = this.width / 2, t = this.height / 2;
		return [
			"<polygon ",
			"COMMON_PARTS",
			"points=\"",
			`${-e} ${t},0 ${-t},${e} ${t}`,
			"\" />"
		];
	}
};
L(Ls, "type", "Triangle"), L(Ls, "ownDefaults", {
	width: 100,
	height: 100
}), V.setClass(Ls), V.setSVGClass(Ls);
var Rs = ["rx", "ry"], zs = class e extends Y {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(t);
	}
	_set(e, t) {
		switch (super._set(e, t), e) {
			case "rx":
				this.rx = t, this.set("width", 2 * t);
				break;
			case "ry": this.ry = t, this.set("height", 2 * t);
		}
		return this;
	}
	getRx() {
		return this.get("rx") * this.get(st);
	}
	getRy() {
		return this.get("ry") * this.get(ct);
	}
	toObject(e = []) {
		return super.toObject([...Rs, ...e]);
	}
	_toSVG() {
		return [
			"<ellipse ",
			"COMMON_PARTS",
			`cx="0" cy="0" rx="${q(this.rx)}" ry="${q(this.ry)}" />
`
		];
	}
	_render(e) {
		e.beginPath(), e.save(), e.transform(1, 0, 0, this.ry / this.rx, 0, 0), e.arc(0, 0, this.rx, 0, Ge, !1), e.restore(), this._renderPaintInOrder(e);
	}
	static async fromElement(e, t, n) {
		let r = Qa(e, this.ATTRIBUTE_NAMES, n);
		return r.left = (r.left || 0) - r.rx, r.top = (r.top || 0) - r.ry, new this(r);
	}
};
L(zs, "type", "Ellipse"), L(zs, "cacheProperties", [...Ur, ...Rs]), L(zs, "ownDefaults", {
	rx: 0,
	ry: 0
}), L(zs, "ATTRIBUTE_NAMES", [
	...Aa,
	"cx",
	"cy",
	"rx",
	"ry"
]), V.setClass(zs), V.setSVGClass(zs);
var Bs = { exactBoundingBox: !1 }, Vs = class e extends Y {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t = [], n = {}) {
		super(), L(this, "strokeDiff", void 0), Object.assign(this, e.ownDefaults), this.setOptions(n), this.points = t;
		let { left: r, top: i } = n;
		this.initialized = !0, this.setBoundingBox(!0), typeof r == "number" && this.set("left", r), typeof i == "number" && this.set("top", i);
	}
	isOpen() {
		return !0;
	}
	_projectStrokeOnPoints(e) {
		return Ta(this.points, e, this.isOpen());
	}
	_calcDimensions(e) {
		e = {
			scaleX: this.scaleX,
			scaleY: this.scaleY,
			skewX: this.skewX,
			skewY: this.skewY,
			strokeLineCap: this.strokeLineCap,
			strokeLineJoin: this.strokeLineJoin,
			strokeMiterLimit: this.strokeMiterLimit,
			strokeUniform: this.strokeUniform,
			strokeWidth: this.strokeWidth,
			...e || {}
		};
		let t = this.exactBoundingBox ? this._projectStrokeOnPoints(e).map((e) => e.projectedPoint) : this.points;
		if (t.length === 0) return {
			left: 0,
			top: 0,
			width: 0,
			height: 0,
			pathOffset: new H(),
			strokeOffset: new H(),
			strokeDiff: new H()
		};
		let n = Dn(t), r = Yt({
			...e,
			scaleX: 1,
			scaleY: 1
		}), i = Dn(this.points.map((e) => W(e, r, !0))), a = new H(this.scaleX, this.scaleY), o = n.left + n.width / 2, s = n.top + n.height / 2;
		return this.exactBoundingBox && (o -= s * Math.tan(U(this.skewX)), s -= o * Math.tan(U(this.skewY))), {
			...n,
			pathOffset: new H(o, s),
			strokeOffset: new H(i.left, i.top).subtract(new H(n.left, n.top)).multiply(a),
			strokeDiff: new H(n.width, n.height).subtract(new H(i.width, i.height)).multiply(a)
		};
	}
	_findCenterFromElement() {
		let e = Dn(this.points);
		return new H(e.left + e.width / 2, e.top + e.height / 2);
	}
	setDimensions() {
		this.setBoundingBox();
	}
	setBoundingBox(e) {
		let { left: t, top: n, width: r, height: i, pathOffset: a, strokeOffset: o, strokeDiff: s } = this._calcDimensions();
		this.set({
			width: r,
			height: i,
			pathOffset: a,
			strokeOffset: o,
			strokeDiff: s
		}), e && this.setPositionByOrigin(new H(t + r / 2, n + i / 2), "center", "center");
	}
	isStrokeAccountedForInDimensions() {
		return this.exactBoundingBox;
	}
	_getNonTransformedDimensions() {
		return this.exactBoundingBox ? new H(this.width, this.height) : super._getNonTransformedDimensions();
	}
	_getTransformedDimensions(e = {}) {
		if (this.exactBoundingBox) {
			let t;
			if (Object.keys(e).some((e) => this.strokeUniform || this.constructor.layoutProperties.includes(e))) {
				let { width: n, height: r } = this._calcDimensions(e);
				t = new H(e.width ?? n, e.height ?? r);
			} else t = new H(e.width ?? this.width, e.height ?? this.height);
			return t.multiply(new H(e.scaleX || this.scaleX, e.scaleY || this.scaleY));
		}
		return super._getTransformedDimensions(e);
	}
	_set(e, t) {
		let n = this.initialized && this[e] !== t, r = super._set(e, t);
		return this.exactBoundingBox && n && ((e === "scaleX" || e === "scaleY") && this.strokeUniform && this.constructor.layoutProperties.includes("strokeUniform") || this.constructor.layoutProperties.includes(e)) && this.setDimensions(), r;
	}
	toObject(e = []) {
		return {
			...super.toObject(e),
			points: this.points.map(({ x: e, y: t }) => ({
				x: e,
				y: t
			}))
		};
	}
	_toSVG() {
		let e = this.pathOffset.x, t = this.pathOffset.y, n = R.NUM_FRACTION_DIGITS, r = this.points.map(({ x: r, y: i }) => `${K(r - e, n)},${K(i - t, n)}`).join(" ");
		return [
			`<${q(this.constructor.type).toLowerCase()} `,
			"COMMON_PARTS",
			`points="${r}" />
`
		];
	}
	_render(e) {
		let t = this.points.length, n = this.pathOffset.x, r = this.pathOffset.y;
		if (t && !isNaN(this.points[t - 1].y)) {
			e.beginPath(), e.moveTo(this.points[0].x - n, this.points[0].y - r);
			for (let i = 0; i < t; i++) {
				let t = this.points[i];
				e.lineTo(t.x - n, t.y - r);
			}
			!this.isOpen() && e.closePath(), this._renderPaintInOrder(e);
		}
	}
	complexity() {
		return this.points.length;
	}
	static async fromElement(e, t, n) {
		let r = function(e) {
			if (!e) return [];
			let t = e.replace(/,/g, " ").trim().split(/\s+/), n = [];
			for (let e = 0; e < t.length; e += 2) n.push({
				x: parseFloat(t[e]),
				y: parseFloat(t[e + 1])
			});
			return n;
		}(e.getAttribute("points")), { left: i, top: a, ...o } = Qa(e, this.ATTRIBUTE_NAMES, n);
		return new this(r, {
			...o,
			...t
		});
	}
	static fromObject(e) {
		return this._fromObject(e, { extraParam: "points" });
	}
};
L(Vs, "ownDefaults", Bs), L(Vs, "type", "Polyline"), L(Vs, "layoutProperties", [
	lt,
	ut,
	"strokeLineCap",
	"strokeLineJoin",
	"strokeMiterLimit",
	"strokeWidth",
	"strokeUniform",
	"points"
]), L(Vs, "cacheProperties", [...Ur, "points"]), L(Vs, "ATTRIBUTE_NAMES", [...Aa]), V.setClass(Vs), V.setSVGClass(Vs);
var Hs = class extends Vs {
	isOpen() {
		return !1;
	}
};
L(Hs, "ownDefaults", Bs), L(Hs, "type", "Polygon"), V.setClass(Hs), V.setSVGClass(Hs);
var Us = class extends Y {
	isEmptyStyles(e) {
		if (!this.styles || e !== void 0 && !this.styles[e]) return !0;
		let t = e === void 0 ? this.styles : { line: this.styles[e] };
		for (let e in t) for (let n in t[e]) for (let r in t[e][n]) return !1;
		return !0;
	}
	styleHas(e, t) {
		if (!this.styles || t !== void 0 && !this.styles[t]) return !1;
		let n = t === void 0 ? this.styles : { 0: this.styles[t] };
		for (let t in n) for (let r in n[t]) if (n[t][r][e] !== void 0) return !0;
		return !1;
	}
	cleanStyle(e) {
		if (!this.styles) return !1;
		let t = this.styles, n, r, i = 0, a = !0, o = 0;
		for (let o in t) {
			n = 0;
			for (let s in t[o]) {
				let c = t[o][s] || {};
				i++, c[e] === void 0 ? a = !1 : (r ? c[e] !== r && (a = !1) : r = c[e], c[e] === this[e] && delete c[e]), Object.keys(c).length === 0 ? delete t[o][s] : n++;
			}
			n === 0 && delete t[o];
		}
		for (let e = 0; e < this._textLines.length; e++) o += this._textLines[e].length;
		a && i === o && (this[e] = r, this.removeStyle(e));
	}
	removeStyle(e) {
		if (!this.styles) return;
		let t = this.styles, n, r, i;
		for (r in t) {
			for (i in n = t[r], n) delete n[i][e], Object.keys(n[i]).length === 0 && delete n[i];
			Object.keys(n).length === 0 && delete t[r];
		}
	}
	_extendStyles(e, t) {
		let { lineIndex: n, charIndex: r } = this.get2DCursorLocation(e);
		this._getLineStyle(n) || this._setLineStyle(n);
		let i = tn({
			...this._getStyleDeclaration(n, r),
			...t
		}, (e) => e !== void 0);
		this._setStyleDeclaration(n, r, i);
	}
	getSelectionStyles(e, t, n) {
		let r = [];
		for (let i = e; i < (t || e); i++) r.push(this.getStyleAtPosition(i, n));
		return r;
	}
	getStyleAtPosition(e, t) {
		let { lineIndex: n, charIndex: r } = this.get2DCursorLocation(e);
		return t ? this.getCompleteStyleDeclaration(n, r) : this._getStyleDeclaration(n, r);
	}
	setSelectionStyles(e, t, n) {
		for (let r = t; r < (n || t); r++) this._extendStyles(r, e);
		this._forceClearCache = !0;
	}
	_getStyleDeclaration(e, t) {
		var n;
		let r = this.styles && this.styles[e];
		return r && (n = r[t]) != null ? n : {};
	}
	getCompleteStyleDeclaration(e, t) {
		return {
			...en(this, this.constructor._styleProperties),
			...this._getStyleDeclaration(e, t)
		};
	}
	_setStyleDeclaration(e, t, n) {
		this.styles[e][t] = n;
	}
	_deleteStyleDeclaration(e, t) {
		delete this.styles[e][t];
	}
	_getLineStyle(e) {
		return !!this.styles[e];
	}
	_setLineStyle(e) {
		this.styles[e] = {};
	}
	_deleteLineStyle(e) {
		delete this.styles[e];
	}
};
L(Us, "_styleProperties", Or);
var Ws = /  +/g, Gs = /"/g;
function Ks(e, t, n, r, i) {
	return `		${((e, { left: t, top: n, width: r, height: i }, a = R.NUM_FRACTION_DIGITS) => {
		let o = yr(dt, e, !1), [s, c, l, u] = [
			t,
			n,
			r,
			i
		].map((e) => K(e, a));
		return `<rect ${o} x="${s}" y="${c}" width="${l}" height="${u}"></rect>`;
	})(e, {
		left: t,
		top: n,
		width: r,
		height: i
	})}
`;
}
var qs, Js = class e extends Us {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t, n) {
		super(), L(this, "__charBounds", []), Object.assign(this, e.ownDefaults), this.setOptions(n), this.styles ||= {}, this.text = t, this.initialized = !0, this.path && this.setPathInfo(), this.initDimensions(), this.setCoords();
	}
	setPathInfo() {
		let e = this.path;
		e && (e.segmentsInfo = No(e.path));
	}
	_splitText() {
		let e = this._splitTextIntoLines(this.text);
		return this.textLines = e.lines, this._textLines = e.graphemeLines, this._unwrappedTextLines = e._unwrappedLines, this._text = e.graphemeText, e;
	}
	initDimensions() {
		this._splitText(), this._clearCache(), this.dirty = !0, this.path ? (this.width = this.path.width, this.height = this.path.height) : (this.width = this.calcTextWidth() || this.cursorWidth || this.MIN_TEXT_WIDTH, this.height = this.calcTextHeight()), this.textAlign.includes("justify") && this.enlargeSpaces();
	}
	enlargeSpaces() {
		let e, t, n, r, i, a, o;
		for (let s = 0, c = this._textLines.length; s < c; s++) if ((this.textAlign === "justify" || s !== c - 1 && !this.isEndOfWrapping(s)) && (r = 0, i = this._textLines[s], t = this.getLineWidth(s), t < this.width && (o = this.textLines[s].match(this._reSpacesAndTabs)))) {
			n = o.length, e = (this.width - t) / n;
			for (let t = 0; t <= i.length; t++) a = this.__charBounds[s][t], this._reSpaceAndTab.test(i[t]) ? (a.width += e, a.kernedWidth += e, a.left += r, r += e) : a.left += r;
		}
	}
	isEndOfWrapping(e) {
		return e === this._textLines.length - 1;
	}
	missingNewlineOffset(e) {
		return 1;
	}
	get2DCursorLocation(e, t) {
		let n = t ? this._unwrappedTextLines : this._textLines, r = 0;
		for (; r < n.length; r++) {
			if (e <= n[r].length) return {
				lineIndex: r,
				charIndex: e
			};
			e -= n[r].length + this.missingNewlineOffset(r, t);
		}
		return {
			lineIndex: r - 1,
			charIndex: n[r - 1].length < e ? n[r - 1].length : e
		};
	}
	toString() {
		return `#<Text (${this.complexity()}): { "text": "${this.text}", "fontFamily": "${this.fontFamily}" }>`;
	}
	_getCacheCanvasDimensions() {
		let e = super._getCacheCanvasDimensions(), t = this.fontSize;
		return e.width += t * e.zoomX, e.height += t * e.zoomY, e;
	}
	_render(e) {
		let t = this.path;
		t && !t.isNotVisible() && t._render(e), this._setTextStyles(e), this._renderTextLinesBackground(e), this._renderTextDecoration(e, "underline"), this._renderText(e), this._renderTextDecoration(e, "overline"), this._renderTextDecoration(e, "linethrough");
	}
	_renderText(e) {
		this.paintFirst === "stroke" ? (this._renderTextStroke(e), this._renderTextFill(e)) : (this._renderTextFill(e), this._renderTextStroke(e));
	}
	_setTextStyles(e, t, n) {
		if (e.textBaseline = "alphabetic", this.path) switch (this.pathAlign) {
			case z:
				e.textBaseline = "middle";
				break;
			case "ascender":
				e.textBaseline = "top";
				break;
			case "descender": e.textBaseline = Je;
		}
		e.font = this._getFontDeclaration(t, n);
	}
	calcTextWidth() {
		let e = this.getLineWidth(0);
		for (let t = 1, n = this._textLines.length; t < n; t++) {
			let n = this.getLineWidth(t);
			n > e && (e = n);
		}
		return e;
	}
	_renderTextLine(e, t, n, r, i, a) {
		this._renderChars(e, t, n, r, i, a);
	}
	_renderTextLinesBackground(e) {
		if (!this.textBackgroundColor && !this.styleHas("textBackgroundColor")) return;
		let t = e.fillStyle, n = this._getLeftOffset(), r = this._getTopOffset();
		for (let t = 0, i = this._textLines.length; t < i; t++) {
			let i = this.getHeightOfLine(t);
			if (!this.textBackgroundColor && !this.styleHas("textBackgroundColor", t)) {
				r += i;
				continue;
			}
			let a = this._textLines[t].length, o = this._getLineLeftOffset(t), s, c, l = 0, u = 0, d = this.getValueOfPropertyAt(t, 0, "textBackgroundColor"), f = this.getHeightOfLineImpl(t);
			for (let i = 0; i < a; i++) {
				let a = this.__charBounds[t][i];
				c = this.getValueOfPropertyAt(t, i, "textBackgroundColor"), this.path ? (e.save(), e.translate(a.renderLeft, a.renderTop), e.rotate(a.angle), e.fillStyle = c, c && e.fillRect(-a.width / 2, -f * (1 - this._fontSizeFraction), a.width, f), e.restore()) : c === d ? l += a.kernedWidth : (s = n + o + u, this.direction === "rtl" && (s = this.width - s - l), e.fillStyle = d, d && e.fillRect(s, r, l, f), u = a.left, l = a.width, d = c);
			}
			c && !this.path && (s = n + o + u, this.direction === "rtl" && (s = this.width - s - l), e.fillStyle = c, e.fillRect(s, r, l, f)), r += i;
		}
		e.fillStyle = t, this._removeShadow(e);
	}
	_measureChar(e, t, n, r) {
		let i = Be.getFontCache(t), a = this._getFontDeclaration(t), o = n ? n + e : e, s = n && a === this._getFontDeclaration(r), c = t.fontSize / this.CACHE_FONT_SIZE, l, u, d, f;
		if (n && i.has(n) && (d = i.get(n)), i.has(e) && (f = l = i.get(e)), s && i.has(o) && (u = i.get(o), f = u - d), l === void 0 || d === void 0 || u === void 0) {
			let r = (qs ||= Mt({
				width: 0,
				height: 0
			}).getContext("2d"), qs);
			this._setTextStyles(r, t, !0), l === void 0 && (f = l = r.measureText(e).width, i.set(e, l)), d === void 0 && s && n && (d = r.measureText(n).width, i.set(n, d)), s && u === void 0 && (u = r.measureText(o).width, i.set(o, u), f = u - d);
		}
		return {
			width: l * c,
			kernedWidth: f * c
		};
	}
	getHeightOfChar(e, t) {
		return this.getValueOfPropertyAt(e, t, "fontSize");
	}
	measureLine(e) {
		let t = this._measureLine(e);
		return this.charSpacing !== 0 && (t.width -= this._getWidthOfCharSpacing()), t.width < 0 && (t.width = 0), t;
	}
	_measureLine(e) {
		let t, n, r = 0, i = this.pathSide === Ye, a = this.path, o = this._textLines[e], s = o.length, c = Array(s);
		this.__charBounds[e] = c;
		for (let i = 0; i < s; i++) {
			let a = o[i];
			n = this._getGraphemeBox(a, e, i, t), c[i] = n, r += n.kernedWidth, t = a;
		}
		if (c[s] = {
			left: n ? n.left + n.width : 0,
			width: 0,
			kernedWidth: 0,
			height: this.fontSize,
			deltaY: 0
		}, a && a.segmentsInfo) {
			let e = 0, t = a.segmentsInfo[a.segmentsInfo.length - 1].length;
			switch (this.textAlign) {
				case B:
					e = i ? t - r : 0;
					break;
				case z:
					e = (t - r) / 2;
					break;
				case Ye: e = i ? 0 : t - r;
			}
			e += this.pathStartOffset * (i ? -1 : 1);
			for (let r = i ? s - 1 : 0; i ? r >= 0 : r < s; i ? r-- : r++) n = c[r], e > t ? e %= t : e < 0 && (e += t), this._setGraphemeOnPath(e, n), e += n.kernedWidth;
		}
		return {
			width: r,
			numOfSpaces: 0
		};
	}
	_setGraphemeOnPath(e, t) {
		let n = e + t.kernedWidth / 2, r = this.path, i = Po(r.path, n, r.segmentsInfo);
		t.renderLeft = i.x - r.pathOffset.x, t.renderTop = i.y - r.pathOffset.y, t.angle = i.angle + (this.pathSide === "right" ? Math.PI : 0);
	}
	_getGraphemeBox(e, t, n, r, i) {
		let a = this.getCompleteStyleDeclaration(t, n), o = r ? this.getCompleteStyleDeclaration(t, n - 1) : {}, s = this._measureChar(e, a, r, o), c, l = s.kernedWidth, u = s.width;
		this.charSpacing !== 0 && (c = this._getWidthOfCharSpacing(), u += c, l += c);
		let d = {
			width: u,
			left: 0,
			height: a.fontSize,
			kernedWidth: l,
			deltaY: a.deltaY
		};
		if (n > 0 && !i) {
			let e = this.__charBounds[t][n - 1];
			d.left = e.left + e.width + s.kernedWidth - s.width;
		}
		return d;
	}
	getHeightOfLineImpl(e) {
		let t = this.__lineHeights;
		if (t[e]) return t[e];
		let n = this.getHeightOfChar(e, 0);
		for (let t = 1, r = this._textLines[e].length; t < r; t++) n = Math.max(this.getHeightOfChar(e, t), n);
		return t[e] = n * this._fontSizeMult;
	}
	getHeightOfLine(e) {
		return this.getHeightOfLineImpl(e) * this.lineHeight;
	}
	calcTextHeight() {
		let e = 0;
		for (let t = 0, n = this._textLines.length; t < n; t++) e += t === n - 1 ? this.getHeightOfLineImpl(t) : this.getHeightOfLine(t);
		return e;
	}
	_getLeftOffset() {
		return this.direction === "ltr" ? -this.width / 2 : this.width / 2;
	}
	_getTopOffset() {
		return -this.height / 2;
	}
	_renderTextCommon(e, t) {
		e.save();
		let n = 0, r = this._getLeftOffset(), i = this._getTopOffset();
		for (let a = 0, o = this._textLines.length; a < o; a++) this._renderTextLine(t, e, this._textLines[a], r + this._getLineLeftOffset(a), i + n + this.getHeightOfLineImpl(a), a), n += this.getHeightOfLine(a);
		e.restore();
	}
	_renderTextFill(e) {
		(this.fill || this.styleHas("fill")) && this._renderTextCommon(e, "fillText");
	}
	_renderTextStroke(e) {
		(this.stroke && this.strokeWidth !== 0 || !this.isEmptyStyles()) && (this.shadow && !this.shadow.affectStroke && this._removeShadow(e), e.save(), this._setLineDash(e, this.strokeDashArray), e.beginPath(), this._renderTextCommon(e, "strokeText"), e.closePath(), e.restore());
	}
	_renderChars(e, t, n, r, i, a) {
		let o = this.textAlign.includes(Ar), s = this.path, c = !o && this.charSpacing === 0 && this.isEmptyStyles(a) && !s, l = this.direction === "ltr", u = this.direction === "ltr" ? 1 : -1, d = t.direction, f, p, m, h, g, _ = "", v = 0;
		if (t.save(), d !== this.direction && (t.canvas.setAttribute("dir", l ? "ltr" : "rtl"), t.direction = l ? "ltr" : "rtl", t.textAlign = l ? B : Ye), i -= this.getHeightOfLineImpl(a) * this._fontSizeFraction, c) return this._renderChar(e, t, a, 0, n.join(""), r, i), void t.restore();
		for (let c = 0, l = n.length - 1; c <= l; c++) h = c === l || this.charSpacing || s, _ += n[c], m = this.__charBounds[a][c], v === 0 ? (r += u * (m.kernedWidth - m.width), v += m.width) : v += m.kernedWidth, o && !h && this._reSpaceAndTab.test(n[c]) && (h = !0), h ||= (f ||= this.getCompleteStyleDeclaration(a, c), p = this.getCompleteStyleDeclaration(a, c + 1), Da(f, p, !1)), h && (s ? (t.save(), t.translate(m.renderLeft, m.renderTop), t.rotate(m.angle), this._renderChar(e, t, a, c, _, -v / 2, 0), t.restore()) : (g = r, this._renderChar(e, t, a, c, _, g, i)), _ = "", f = p, r += u * v, v = 0);
		t.restore();
	}
	_applyPatternGradientTransformText(e) {
		let t = this.width + this.strokeWidth, n = this.height + this.strokeWidth, r = Mt({
			width: t,
			height: n
		}), i = r.getContext("2d");
		return r.width = t, r.height = n, i.beginPath(), i.moveTo(0, 0), i.lineTo(t, 0), i.lineTo(t, n), i.lineTo(0, n), i.closePath(), i.translate(t / 2, n / 2), i.fillStyle = e.toLive(i), this._applyPatternGradientTransform(i, e), i.fill(), i.createPattern(r, "no-repeat");
	}
	handleFiller(e, t, n) {
		let r, i;
		return rn(n) ? n.gradientUnits === "percentage" || n.gradientTransform || n.patternTransform ? (r = -this.width / 2, i = -this.height / 2, e.translate(r, i), e[t] = this._applyPatternGradientTransformText(n), {
			offsetX: r,
			offsetY: i
		}) : (e[t] = n.toLive(e), this._applyPatternGradientTransform(e, n)) : (e[t] = n, {
			offsetX: 0,
			offsetY: 0
		});
	}
	_setStrokeStyles(e, { stroke: t, strokeWidth: n }) {
		return e.lineWidth = n, e.lineCap = this.strokeLineCap, e.lineDashOffset = this.strokeDashOffset, e.lineJoin = this.strokeLineJoin, e.miterLimit = this.strokeMiterLimit, this.handleFiller(e, "strokeStyle", t);
	}
	_setFillStyles(e, { fill: t }) {
		return this.handleFiller(e, "fillStyle", t);
	}
	_renderChar(e, t, n, r, i, a, o) {
		let s = this._getStyleDeclaration(n, r), c = this.getCompleteStyleDeclaration(n, r), l = e === "fillText" && c.fill, u = e === "strokeText" && c.stroke && c.strokeWidth;
		if (u || l) {
			if (t.save(), t.font = this._getFontDeclaration(c), s.textBackgroundColor && this._removeShadow(t), s.deltaY && (o += s.deltaY), l) {
				let e = this._setFillStyles(t, c);
				t.fillText(i, a - e.offsetX, o - e.offsetY);
			}
			if (u) {
				let e = this._setStrokeStyles(t, c);
				t.strokeText(i, a - e.offsetX, o - e.offsetY);
			}
			t.restore();
		}
	}
	setSuperscript(e, t) {
		this._setScript(e, t, this.superscript);
	}
	setSubscript(e, t) {
		this._setScript(e, t, this.subscript);
	}
	_setScript(e, t, n) {
		let r = this.get2DCursorLocation(e, !0), i = this.getValueOfPropertyAt(r.lineIndex, r.charIndex, "fontSize"), a = this.getValueOfPropertyAt(r.lineIndex, r.charIndex, "deltaY"), o = {
			fontSize: i * n.size,
			deltaY: a + i * n.baseline
		};
		this.setSelectionStyles(o, e, t);
	}
	_getLineLeftOffset(e) {
		let t = this.getLineWidth(e), n = this.width - t, r = this.textAlign, i = this.direction, a = this.isEndOfWrapping(e), o = 0;
		return r === "justify" || r === "justify-center" && !a || r === "justify-right" && !a || r === "justify-left" && !a ? 0 : (r === "center" && (o = n / 2), r === "right" && (o = n), r === "justify-center" && (o = n / 2), r === "justify-right" && (o = n), i === "rtl" && (r === "right" || r === "justify-right" ? o = 0 : r === "left" || r === "justify-left" ? o = -n : r !== "center" && r !== "justify-center" || (o = -n / 2)), o);
	}
	_clearCache() {
		this._forceClearCache = !1, this.__lineWidths = [], this.__lineHeights = [], this.__charBounds = [];
	}
	getLineWidth(e) {
		if (this.__lineWidths[e] !== void 0) return this.__lineWidths[e];
		let { width: t } = this.measureLine(e);
		return this.__lineWidths[e] = t, t;
	}
	_getWidthOfCharSpacing() {
		return this.charSpacing === 0 ? 0 : this.fontSize * this.charSpacing / 1e3;
	}
	getValueOfPropertyAt(e, t, n) {
		return this._getStyleDeclaration(e, t)[n] ?? this[n];
	}
	_renderTextDecoration(e, t) {
		if (!this[t] && !this.styleHas(t)) return;
		let n = this._getTopOffset(), r = this._getLeftOffset(), i = this.path, a = this._getWidthOfCharSpacing(), o = t === "linethrough" ? .5 : +(t === "overline"), s = this.offsets[t];
		for (let c = 0, l = this._textLines.length; c < l; c++) {
			let l = this.getHeightOfLine(c);
			if (!this[t] && !this.styleHas(t, c)) {
				n += l;
				continue;
			}
			let u = this._textLines[c], d = l / this.lineHeight, f = this._getLineLeftOffset(c), p, m = 0, h = 0, g = this.getValueOfPropertyAt(c, 0, t), _ = this.getValueOfPropertyAt(c, 0, dt), v = this.getValueOfPropertyAt(c, 0, "textDecorationColor") || _, y = this.getValueOfPropertyAt(c, 0, Sr), b = g, x = v, S = y, C = n + d * (1 - this._fontSizeFraction), w = this.getHeightOfChar(c, 0), T = this.getValueOfPropertyAt(c, 0, "deltaY");
			for (let n = 0, a = u.length; n < a; n++) {
				let a = this.__charBounds[c][n];
				b = this.getValueOfPropertyAt(c, n, t), p = this.getValueOfPropertyAt(c, n, dt), x = this.getValueOfPropertyAt(c, n, "textDecorationColor") || p, S = this.getValueOfPropertyAt(c, n, Sr);
				let l = this.getHeightOfChar(c, n), u = this.getValueOfPropertyAt(c, n, "deltaY");
				if (i && b && p) {
					let t = this.fontSize * S / 1e3;
					e.save(), e.fillStyle = x, e.translate(a.renderLeft, a.renderTop), e.rotate(a.angle), e.fillRect(-a.kernedWidth / 2, s * l + u - o * t, a.kernedWidth, t), e.restore();
				} else if ((b !== g || p !== _ || x !== v || l !== w || S !== y || u !== T) && h > 0) {
					let t = this.fontSize * y / 1e3, n = r + f + m;
					this.direction === "rtl" && (n = this.width - n - h), g && v && y && (e.fillStyle = v, e.fillRect(n, C + s * w + T - o * t, h, t)), m = a.left, h = a.width, g = b, v = x, y = S, _ = p, w = l, T = u;
				} else h += a.kernedWidth;
			}
			let E = r + f + m;
			this.direction === "rtl" && (E = this.width - E - h), e.fillStyle = x;
			let D = this.fontSize * S / 1e3;
			b && x && S && e.fillRect(E, C + s * w + T - o * D, h - a, D), n += l;
		}
		this._removeShadow(e);
	}
	_getFontDeclaration({ fontFamily: t = this.fontFamily, fontStyle: n = this.fontStyle, fontWeight: r = this.fontWeight, fontSize: i = this.fontSize } = {}, a) {
		let o = t.includes("'") || t.includes("\"") || t.includes(",") || e.genericFonts.includes(t.toLowerCase()) ? t : `"${t}"`;
		return [
			n,
			r,
			`${a ? this.CACHE_FONT_SIZE : i}px`,
			o
		].join(" ");
	}
	render(e) {
		this.visible && (this.canvas && this.canvas.skipOffscreen && !this.group && !this.isOnScreen() || (this._forceClearCache && this.initDimensions(), super.render(e)));
	}
	graphemeSplit(e) {
		return yn(e);
	}
	_splitTextIntoLines(e) {
		let t = e.split(this._reNewline), n = Array(t.length), r = ["\n"], i = [];
		for (let e = 0; e < t.length; e++) n[e] = this.graphemeSplit(t[e]), i = i.concat(n[e], r);
		return i.pop(), {
			_unwrappedLines: n,
			lines: t,
			graphemeText: i,
			graphemeLines: n
		};
	}
	toObject(e = []) {
		return {
			...super.toObject([...Dr, ...e]),
			styles: Oa(this.styles, this.text),
			...this.path ? { path: this.path.toObject() } : {}
		};
	}
	set(e, t) {
		let { textLayoutProperties: n } = this.constructor;
		super.set(e, t);
		let r = !1, i = !1;
		if (typeof e == "object") for (let t in e) t === "path" && this.setPathInfo(), r ||= n.includes(t), i ||= t === "path";
		else r = n.includes(e), i = e === "path";
		return i && this.setPathInfo(), r && this.initialized && (this.initDimensions(), this.setCoords()), this;
	}
	complexity() {
		return 1;
	}
	static async fromElement(t, n, r) {
		let i = Qa(t, e.ATTRIBUTE_NAMES, r), { textAnchor: a = B, textDecoration: o = "", dx: s = 0, dy: c = 0, top: l = 0, left: u = 0, fontSize: d = 16, strokeWidth: f = 1, ...p } = {
			...n,
			...i
		}, m = new this(cr(t.textContent || "").trim(), {
			left: u + s,
			top: l + c,
			underline: o.includes("underline"),
			overline: o.includes("overline"),
			linethrough: o.includes("line-through"),
			strokeWidth: 0,
			fontSize: d,
			...p
		}), h = m.getScaledHeight() / m.height, g = ((m.height + m.strokeWidth) * m.lineHeight - m.height) * h, _ = m.getScaledHeight() + g, v = 0;
		return a === "center" && (v = m.getScaledWidth() / 2), a === "right" && (v = m.getScaledWidth()), m.set({
			left: m.left - v,
			top: m.top - (_ - m.fontSize * (.07 + m._fontSizeFraction)) / m.lineHeight,
			strokeWidth: f
		}), m;
	}
	static fromObject(e) {
		return this._fromObject({
			...e,
			styles: ka(e.styles || {}, e.text)
		}, { extraParam: "text" });
	}
};
L(Js, "textLayoutProperties", Er), L(Js, "cacheProperties", [...Ur, ...Dr]), L(Js, "ownDefaults", kr), L(Js, "type", "Text"), L(Js, "genericFonts", [
	"serif",
	"sans-serif",
	"monospace",
	"cursive",
	"fantasy",
	"system-ui",
	"ui-serif",
	"ui-sans-serif",
	"ui-monospace",
	"ui-rounded",
	"math",
	"emoji",
	"fangsong"
]), L(Js, "ATTRIBUTE_NAMES", Aa.concat("x", "y", "dx", "dy", "font-family", "font-style", "font-weight", "font-size", "letter-spacing", "text-decoration", "text-decoration-thickness", "text-decoration-color", "text-anchor")), ya(Js, [class extends br {
	_toSVG() {
		let e = this._getSVGLeftTopOffsets(), t = this._getSVGTextAndBg(e.textTop, e.textLeft);
		return this._wrapSVGTextAndBg(t);
	}
	toSVG(e) {
		let t = this._createBaseSVGMarkup(this._toSVG(), {
			reviver: e,
			noStyle: !0,
			withShadow: !0
		}), n = this.path;
		return n ? t + n._createBaseSVGMarkup(n._toSVG(), {
			reviver: e,
			withShadow: !0,
			additionalTransform: nn(this.calcOwnMatrix())
		}) : t;
	}
	_getSVGLeftTopOffsets() {
		return {
			textLeft: -this.width / 2,
			textTop: -this.height / 2,
			lineTop: this.getHeightOfLine(0)
		};
	}
	_wrapSVGTextAndBg({ textBgRects: e, textSpans: t }) {
		let n = this.getSvgTextDecoration(this);
		return [
			e.join(""),
			"		<text xml:space=\"preserve\" ",
			`font-family="${q(this.fontFamily.replace(Gs, "'"))}" `,
			`font-size="${q(this.fontSize)}" `,
			this.fontStyle ? `font-style="${q(this.fontStyle)}" ` : "",
			this.fontWeight ? `font-weight="${q(this.fontWeight)}" ` : "",
			n ? `text-decoration="${n}" ` : "",
			this.direction === "rtl" ? "direction=\"rtl\" " : "",
			"style=\"",
			this.getSvgStyles(!0),
			"\"",
			this.addPaintOrder(),
			" >",
			t.join(""),
			"</text>\n"
		];
	}
	_getSVGTextAndBg(e, t) {
		let n = [], r = [], i, a = e;
		this.backgroundColor && r.push(Ks(this.backgroundColor, -this.width / 2, -this.height / 2, this.width, this.height));
		for (let e = 0, o = this._textLines.length; e < o; e++) i = this._getLineLeftOffset(e), this.direction === "rtl" && (i += this.width), (this.textBackgroundColor || this.styleHas("textBackgroundColor", e)) && this._setSVGTextLineBg(r, e, t + i, a), this._setSVGTextLineText(n, e, t + i, a), a += this.getHeightOfLine(e);
		return {
			textSpans: n,
			textBgRects: r
		};
	}
	_createTextCharSpan(e, t, n, r, i) {
		let a = R.NUM_FRACTION_DIGITS, o = this.getSvgSpanStyles(t, e !== e.trim() || !!e.match(Ws)), s = o ? `style="${o}"` : "", c = t.deltaY, l = c ? ` dy="${K(c, a)}" ` : "", { angle: u, renderLeft: d, renderTop: f, width: p } = i, m = "";
		if (d !== void 0) {
			let e = p / 2;
			u && (m = ` rotate="${K(Ft(u), a)}"`);
			let t = Wt({ angle: Ft(u) });
			t[4] = d, t[5] = f;
			let i = new H(-e, 0).transform(t);
			n = i.x, r = i.y;
		}
		return `<tspan x="${K(n, a)}" y="${K(r, a)}" ${l}${m}${s}>${q(e)}</tspan>`;
	}
	_setSVGTextLineText(e, t, n, r) {
		let i = this.getHeightOfLine(t), a = this.textAlign.includes(Ar), o = this._textLines[t], s, c, l, u, d, f = "", p = 0;
		r += i * (1 - this._fontSizeFraction) / this.lineHeight;
		for (let i = 0, m = o.length - 1; i <= m; i++) d = i === m || this.charSpacing || this.path, f += o[i], l = this.__charBounds[t][i], p === 0 ? (n += l.kernedWidth - l.width, p += l.width) : p += l.kernedWidth, a && !d && this._reSpaceAndTab.test(o[i]) && (d = !0), d ||= (s ||= this.getCompleteStyleDeclaration(t, i), c = this.getCompleteStyleDeclaration(t, i + 1), Da(s, c, !0)), d && (u = this._getStyleDeclaration(t, i), e.push(this._createTextCharSpan(f, u, n, r, l)), f = "", s = c, this.direction === "rtl" ? n -= p : n += p, p = 0);
	}
	_setSVGTextLineBg(e, t, n, r) {
		let i = this._textLines[t], a = this.getHeightOfLine(t) / this.lineHeight, o, s = 0, c = 0, l = this.getValueOfPropertyAt(t, 0, "textBackgroundColor");
		for (let u = 0; u < i.length; u++) {
			let { left: i, width: d, kernedWidth: f } = this.__charBounds[t][u];
			o = this.getValueOfPropertyAt(t, u, "textBackgroundColor"), o === l ? s += f : (l && e.push(Ks(l, n + c, r, s, a)), c = i, s = d, l = o);
		}
		o && e.push(Ks(l, n + c, r, s, a));
	}
	getSvgStyles(e) {
		let t = ar(this.textDecorationColor) ? ` text-decoration-color: ${q(this[Cr])};` : "";
		return `${super.getSvgStyles(e)} text-decoration-thickness: ${K(this.textDecorationThickness * this.getObjectScaling().y / 10, R.NUM_FRACTION_DIGITS)}%;${t} white-space: pre;`;
	}
	getSvgSpanStyles(e, t) {
		let { fontFamily: n, strokeWidth: r, stroke: i, fill: a, fontSize: o, fontStyle: s, fontWeight: c, textDecorationThickness: l, textDecorationColor: u, linethrough: d, overline: f, underline: p } = e, m = this.getSvgTextDecoration({
			underline: p ?? this.underline,
			overline: f ?? this.overline,
			linethrough: d ?? this.linethrough
		}), h = l || this.textDecorationThickness, g = u || this.textDecorationColor, _ = or(r), v = sr(n), y = or(o), b = sr(s), x = or(c) || sr(c), S = sr(g);
		return [
			i ? yr(ft, i) : "",
			_ ? `stroke-width: ${q(_)}; ` : "",
			v ? `font-family: ${v.includes("'") || v.includes("\"") ? q(v) : `'${q(v)}'`}; ` : "",
			y ? `font-size: ${q(y)}px; ` : "",
			b ? `font-style: ${q(b)}; ` : "",
			x ? `font-weight: ${q(x)}; ` : "",
			m ? `text-decoration: ${m}; text-decoration-thickness: ${K(h * this.getObjectScaling().y / 10, R.NUM_FRACTION_DIGITS)}%;${S ? ` text-decoration-color: ${q(S)};` : ""} ` : "",
			a ? yr(dt, a) : "",
			t ? "white-space: pre; " : ""
		].join("");
	}
	getSvgTextDecoration(e) {
		return [
			"overline",
			"underline",
			"line-through"
		].filter((t) => e[t.replace("-", "")]).join(" ");
	}
}]), V.setClass(Js), V.setSVGClass(Js);
var Ys = class {
	constructor(e) {
		L(this, "target", void 0), L(this, "__mouseDownInPlace", !1), L(this, "__dragStartFired", !1), L(this, "__isDraggingOver", !1), L(this, "__dragStartSelection", void 0), L(this, "__dragImageDisposer", void 0), L(this, "_dispose", void 0), this.target = e;
		let t = [
			this.target.on("dragenter", this.dragEnterHandler.bind(this)),
			this.target.on("dragover", this.dragOverHandler.bind(this)),
			this.target.on("dragleave", this.dragLeaveHandler.bind(this)),
			this.target.on("dragend", this.dragEndHandler.bind(this)),
			this.target.on("drop", this.dropHandler.bind(this))
		];
		this._dispose = () => {
			t.forEach((e) => e()), this._dispose = void 0;
		};
	}
	isPointerOverSelection(e) {
		let t = this.target, n = t.getSelectionStartFromPointer(e);
		return t.isEditing && n >= t.selectionStart && n <= t.selectionEnd && t.selectionStart < t.selectionEnd;
	}
	start(e) {
		return this.__mouseDownInPlace = this.isPointerOverSelection(e);
	}
	isActive() {
		return this.__mouseDownInPlace;
	}
	end(e) {
		let t = this.isActive();
		return t && !this.__dragStartFired && (this.target.setCursorByClick(e), this.target.initDelayedCursor(!0)), this.__mouseDownInPlace = !1, this.__dragStartFired = !1, this.__isDraggingOver = !1, t;
	}
	getDragStartSelection() {
		return this.__dragStartSelection;
	}
	setDragImage(e, { selectionStart: t, selectionEnd: n }) {
		var r;
		let i = this.target, a = i.canvas, o = new H(i.flipX ? -1 : 1, i.flipY ? -1 : 1), s = i._getCursorBoundaries(t), c = new H(s.left + s.leftOffset, s.top + s.topOffset).multiply(o).transform(i.calcTransformMatrix()), l = a.getScenePoint(e).subtract(c), u = i.getCanvasRetinaScaling(), d = i.getBoundingRect(), f = c.subtract(new H(d.left, d.top)), p = a.viewportTransform, m = f.add(l).transform(p, !0), h = i.backgroundColor, g = Ea(i.styles);
		i.backgroundColor = "";
		let _ = {
			stroke: "transparent",
			fill: "transparent",
			textBackgroundColor: "transparent"
		};
		i.setSelectionStyles(_, 0, t), i.setSelectionStyles(_, n, i.text.length), i.dirty = !0;
		let v = i.toCanvasElement({
			enableRetinaScaling: a.enableRetinaScaling,
			viewportTransform: !0
		});
		i.backgroundColor = h, i.styles = g, i.dirty = !0, qo(v, {
			position: "fixed",
			left: -v.width + "px",
			border: Xe,
			width: v.width / u + "px",
			height: v.height / u + "px"
		}), this.__dragImageDisposer && this.__dragImageDisposer(), this.__dragImageDisposer = () => {
			v.remove();
		}, ln(e.target || this.target.hiddenTextarea).body.appendChild(v), (r = e.dataTransfer) == null || r.setDragImage(v, m.x, m.y);
	}
	onDragStart(e) {
		this.__dragStartFired = !0;
		let t = this.target, n = this.isActive();
		if (n && e.dataTransfer) {
			let n = this.__dragStartSelection = {
				selectionStart: t.selectionStart,
				selectionEnd: t.selectionEnd
			}, r = t._text.slice(n.selectionStart, n.selectionEnd).join(""), i = {
				text: t.text,
				value: r,
				...n
			};
			e.dataTransfer.setData("text/plain", r), e.dataTransfer.setData("application/fabric", JSON.stringify({
				value: r,
				styles: t.getSelectionStyles(n.selectionStart, n.selectionEnd, !0)
			})), e.dataTransfer.effectAllowed = "copyMove", this.setDragImage(e, i);
		}
		return t.abortCursorAnimation(), n;
	}
	canDrop(e) {
		if (this.target.editable && !this.target.getActiveControl() && !e.defaultPrevented) {
			if (this.isActive() && this.__dragStartSelection) {
				let t = this.target.getSelectionStartFromPointer(e), n = this.__dragStartSelection;
				return t < n.selectionStart || t > n.selectionEnd;
			}
			return !0;
		}
		return !1;
	}
	targetCanDrop(e) {
		return this.target.canDrop(e);
	}
	dragEnterHandler({ e }) {
		let t = this.targetCanDrop(e);
		!this.__isDraggingOver && t && (this.__isDraggingOver = !0);
	}
	dragOverHandler(e) {
		let { e: t } = e, n = this.targetCanDrop(t);
		!this.__isDraggingOver && n ? this.__isDraggingOver = !0 : this.__isDraggingOver && !n && (this.__isDraggingOver = !1), this.__isDraggingOver && (t.preventDefault(), e.canDrop = !0, e.dropTarget = this.target);
	}
	dragLeaveHandler() {
		(this.__isDraggingOver || this.isActive()) && (this.__isDraggingOver = !1);
	}
	dropHandler(e) {
		let { e: t } = e, n = t.defaultPrevented;
		this.__isDraggingOver = !1, t.preventDefault();
		let r = t.dataTransfer?.getData("text/plain");
		if (r && !n) {
			let n = this.target, i = n.canvas, a = n.getSelectionStartFromPointer(t), { styles: o } = t.dataTransfer.types.includes("application/fabric") ? JSON.parse(t.dataTransfer.getData("application/fabric")) : {}, s = r[Math.max(0, r.length - 1)];
			if (this.__dragStartSelection) {
				let e = this.__dragStartSelection.selectionStart, t = this.__dragStartSelection.selectionEnd;
				a > e && a <= t ? a = e : a > t && (a -= t - e), n.removeChars(e, t), delete this.__dragStartSelection;
			}
			n._reNewline.test(s) && (n._reNewline.test(n._text[a]) || a === n._text.length) && (r = r.trimEnd()), e.didDrop = !0, e.dropTarget = n, n.insertChars(r, o, a), i.setActiveObject(n), n.enterEditing(t), n.selectionStart = Math.min(a + 0, n._text.length), n.selectionEnd = Math.min(n.selectionStart + r.length, n._text.length), n.hiddenTextarea.value = n.text, n._updateTextarea(), n.hiddenTextarea.focus(), n.fire(at, {
				index: a + 0,
				action: "drop"
			}), i.fire("text:changed", { target: n }), i.contextTopDirty = !0, i.requestRenderAll();
		}
	}
	dragEndHandler({ e }) {
		if (this.isActive() && this.__dragStartFired && this.__dragStartSelection) {
			let t = this.target, n = this.target.canvas, { selectionStart: r, selectionEnd: i } = this.__dragStartSelection, a = e.dataTransfer?.dropEffect || "none";
			a === "none" ? (t.selectionStart = r, t.selectionEnd = i, t._updateTextarea(), t.hiddenTextarea.focus()) : (t.clearContextTop(), a === "move" && (t.removeChars(r, i), t.selectionStart = t.selectionEnd = r, t.hiddenTextarea && (t.hiddenTextarea.value = t.text), t._updateTextarea(), t.fire(at, {
				index: r,
				action: "dragend"
			}), n.fire("text:changed", { target: t }), n.requestRenderAll()), t.exitEditing());
		}
		this.__dragImageDisposer && this.__dragImageDisposer(), delete this.__dragImageDisposer, delete this.__dragStartSelection, this.__isDraggingOver = !1;
	}
	dispose() {
		this._dispose && this._dispose();
	}
}, Xs = /[ \n\.,;!\?\-]/, Zs = class extends Js {
	constructor(...e) {
		super(...e), L(this, "_currentCursorOpacity", 1);
	}
	initBehavior() {
		this._tick = this._tick.bind(this), this._onTickComplete = this._onTickComplete.bind(this), this.updateSelectionOnMouseMove = this.updateSelectionOnMouseMove.bind(this);
	}
	onDeselect(e) {
		return this.isEditing && this.exitEditing(), this.selected = !1, super.onDeselect(e);
	}
	_animateCursor({ toValue: e, duration: t, delay: n, onComplete: r }) {
		return Mi({
			startValue: this._currentCursorOpacity,
			endValue: e,
			duration: t,
			delay: n,
			onComplete: r,
			abort: () => !this.canvas || this.selectionStart !== this.selectionEnd,
			onChange: (e) => {
				this._currentCursorOpacity = e, this.renderCursorOrSelection();
			}
		});
	}
	_tick(e) {
		this._currentTickState = this._animateCursor({
			toValue: 0,
			duration: this.cursorDuration / 2,
			delay: Math.max(e || 0, 100),
			onComplete: this._onTickComplete
		});
	}
	_onTickComplete() {
		var e;
		(e = this._currentTickCompleteState) == null || e.abort(), this._currentTickCompleteState = this._animateCursor({
			toValue: 1,
			duration: this.cursorDuration,
			onComplete: this._tick
		});
	}
	initDelayedCursor(e) {
		this.abortCursorAnimation(), this._tick(e ? 0 : this.cursorDelay);
	}
	abortCursorAnimation() {
		let e = !1;
		[this._currentTickState, this._currentTickCompleteState].forEach((t) => {
			t && !t.isDone() && (e = !0, t.abort());
		}), this._currentCursorOpacity = 1, e && this.clearContextTop();
	}
	restartCursorIfNeeded() {
		[this._currentTickState, this._currentTickCompleteState].some((e) => !e || e.isDone()) && this.initDelayedCursor();
	}
	selectAll() {
		return this.selectionStart = 0, this.selectionEnd = this._text.length, this._fireSelectionChanged(), this._updateTextarea(), this;
	}
	cmdAll() {
		this.selectAll(), this.renderCursorOrSelection();
	}
	getSelectedText() {
		return this._text.slice(this.selectionStart, this.selectionEnd).join("");
	}
	findWordBoundaryLeft(e) {
		let t = 0, n = e - 1;
		if (this._reSpace.test(this._text[n])) for (; this._reSpace.test(this._text[n]);) t++, n--;
		for (; /\S/.test(this._text[n]) && n > -1;) t++, n--;
		return e - t;
	}
	findWordBoundaryRight(e) {
		let t = 0, n = e;
		if (this._reSpace.test(this._text[n])) for (; this._reSpace.test(this._text[n]);) t++, n++;
		for (; /\S/.test(this._text[n]) && n < this._text.length;) t++, n++;
		return e + t;
	}
	findLineBoundaryLeft(e) {
		let t = 0, n = e - 1;
		for (; !/\n/.test(this._text[n]) && n > -1;) t++, n--;
		return e - t;
	}
	findLineBoundaryRight(e) {
		let t = 0, n = e;
		for (; !/\n/.test(this._text[n]) && n < this._text.length;) t++, n++;
		return e + t;
	}
	searchWordBoundary(e, t) {
		let n = this._text, r = e > 0 && this._reSpace.test(n[e]) && (t === -1 || !Ze.test(n[e - 1])) ? e - 1 : e, i = n[r];
		for (; r > 0 && r < n.length && !Xs.test(i);) r += t, i = n[r];
		return t === -1 && Xs.test(i) && r++, r;
	}
	selectWord(e) {
		e ??= this.selectionStart;
		let t = this.searchWordBoundary(e, -1), n = Math.max(t, this.searchWordBoundary(e, 1));
		this.selectionStart = t, this.selectionEnd = n, this._fireSelectionChanged(), this._updateTextarea(), this.renderCursorOrSelection();
	}
	selectLine(e) {
		e ??= this.selectionStart;
		let t = this.findLineBoundaryLeft(e), n = this.findLineBoundaryRight(e);
		this.selectionStart = t, this.selectionEnd = n, this._fireSelectionChanged(), this._updateTextarea();
	}
	enterEditing(e) {
		!this.isEditing && this.editable && (this.enterEditingImpl(), this.fire("editing:entered", e ? { e } : void 0), this._fireSelectionChanged(), this.canvas && (this.canvas.fire("text:editing:entered", {
			target: this,
			e
		}), this.canvas.requestRenderAll()));
	}
	enterEditingImpl() {
		this.canvas && (this.canvas.calcOffset(), this.canvas.textEditingManager.exitTextEditing()), this.isEditing = !0, this.initHiddenTextarea(), this.hiddenTextarea.focus(), this.hiddenTextarea.value = this.text, this._updateTextarea(), this._saveEditingProps(), this._setEditingProps(), this._textBeforeEdit = this.text, this._tick();
	}
	updateSelectionOnMouseMove(e) {
		if (this.getActiveControl()) return;
		let t = this.hiddenTextarea;
		ln(t).activeElement !== t && t.focus();
		let n = this.getSelectionStartFromPointer(e), r = this.selectionStart, i = this.selectionEnd;
		(n === this.__selectionStartOnMouseDown && r !== i || r !== n && i !== n) && (n > this.__selectionStartOnMouseDown ? (this.selectionStart = this.__selectionStartOnMouseDown, this.selectionEnd = n) : (this.selectionStart = n, this.selectionEnd = this.__selectionStartOnMouseDown), this.selectionStart === r && this.selectionEnd === i || (this._fireSelectionChanged(), this._updateTextarea(), this.renderCursorOrSelection()));
	}
	_setEditingProps() {
		this.hoverCursor = "text", this.canvas && (this.canvas.defaultCursor = this.canvas.moveCursor = "text"), this.borderColor = this.editingBorderColor, this.hasControls = this.selectable = !1, this.lockMovementX = this.lockMovementY = !0;
	}
	fromStringToGraphemeSelection(e, t, n) {
		let r = n.slice(0, e), i = this.graphemeSplit(r).length;
		if (e === t) return {
			selectionStart: i,
			selectionEnd: i
		};
		let a = n.slice(e, t);
		return {
			selectionStart: i,
			selectionEnd: i + this.graphemeSplit(a).length
		};
	}
	fromGraphemeToStringSelection(e, t, n) {
		let r = n.slice(0, e).join("").length;
		return e === t ? {
			selectionStart: r,
			selectionEnd: r
		} : {
			selectionStart: r,
			selectionEnd: r + n.slice(e, t).join("").length
		};
	}
	_updateTextarea() {
		if (this.cursorOffsetCache = {}, this.hiddenTextarea) {
			if (!this.inCompositionMode) {
				let e = this.fromGraphemeToStringSelection(this.selectionStart, this.selectionEnd, this._text);
				this.hiddenTextarea.selectionStart = e.selectionStart, this.hiddenTextarea.selectionEnd = e.selectionEnd;
			}
			this.updateTextareaPosition();
		}
	}
	updateFromTextArea() {
		let { hiddenTextarea: e, direction: t, textAlign: n, inCompositionMode: r } = this;
		if (!e) return;
		let i = n === "justify" ? t === "ltr" ? B : Ye : n.replace("justify-", ""), a = this.getPositionByOrigin(i, "top");
		this.cursorOffsetCache = {}, this.text = e.value, this.set("dirty", !0), this.initDimensions(), this.setPositionByOrigin(a, i, "top"), this.setCoords();
		let o = this.fromStringToGraphemeSelection(e.selectionStart, e.selectionEnd, e.value);
		this.selectionEnd = this.selectionStart = o.selectionEnd, r || (this.selectionStart = o.selectionStart), this.updateTextareaPosition();
	}
	updateTextareaPosition() {
		if (this.selectionStart === this.selectionEnd) {
			let e = this._calcTextareaPosition();
			this.hiddenTextarea.style.left = e.left, this.hiddenTextarea.style.top = e.top;
		}
	}
	_calcTextareaPosition() {
		if (!this.canvas) return {
			left: "1px",
			top: "1px"
		};
		let e = this.inCompositionMode ? this.compositionStart : this.selectionStart, t = this._getCursorBoundaries(e), n = this.get2DCursorLocation(e), r = n.lineIndex, i = n.charIndex, a = this.getValueOfPropertyAt(r, i, "fontSize") * this.lineHeight, o = t.leftOffset, s = this.getCanvasRetinaScaling(), c = this.canvas.upperCanvasEl, l = c.width / s, u = c.height / s, d = l - a, f = u - a, p = new H(t.left + o, t.top + t.topOffset + a).transform(this.calcTransformMatrix()).transform(this.canvas.viewportTransform).multiply(new H(c.clientWidth / l, c.clientHeight / u));
		return p.x < 0 && (p.x = 0), p.x > d && (p.x = d), p.y < 0 && (p.y = 0), p.y > f && (p.y = f), p.x += this.canvas._offset.left, p.y += this.canvas._offset.top, {
			left: `${p.x}px`,
			top: `${p.y}px`,
			fontSize: `${a}px`,
			charHeight: a
		};
	}
	_saveEditingProps() {
		this._savedProps = {
			hasControls: this.hasControls,
			borderColor: this.borderColor,
			lockMovementX: this.lockMovementX,
			lockMovementY: this.lockMovementY,
			hoverCursor: this.hoverCursor,
			selectable: this.selectable,
			defaultCursor: this.canvas && this.canvas.defaultCursor,
			moveCursor: this.canvas && this.canvas.moveCursor
		};
	}
	_restoreEditingProps() {
		this._savedProps && (this.hoverCursor = this._savedProps.hoverCursor, this.hasControls = this._savedProps.hasControls, this.borderColor = this._savedProps.borderColor, this.selectable = this._savedProps.selectable, this.lockMovementX = this._savedProps.lockMovementX, this.lockMovementY = this._savedProps.lockMovementY, this.canvas && (this.canvas.defaultCursor = this._savedProps.defaultCursor || this.canvas.defaultCursor, this.canvas.moveCursor = this._savedProps.moveCursor || this.canvas.moveCursor), delete this._savedProps);
	}
	exitEditingImpl() {
		let e = this.hiddenTextarea;
		this.selected = !1, this.isEditing = !1, e && (e.blur && e.blur(), e.parentNode && e.parentNode.removeChild(e)), this.hiddenTextarea = null, this.abortCursorAnimation(), this.selectionStart !== this.selectionEnd && this.clearContextTop(), this.selectionEnd = this.selectionStart, this._restoreEditingProps(), this._forceClearCache && (this.initDimensions(), this.setCoords());
	}
	exitEditing() {
		let e = this._textBeforeEdit !== this.text;
		return this.exitEditingImpl(), this.fire("editing:exited"), e && this.fire("modified"), this.canvas && (this.canvas.fire("text:editing:exited", { target: this }), e && this.canvas.fire("object:modified", { target: this })), this;
	}
	_removeExtraneousStyles() {
		for (let e in this.styles) this._textLines[e] || delete this.styles[e];
	}
	removeStyleFromTo(e, t) {
		let { lineIndex: n, charIndex: r } = this.get2DCursorLocation(e, !0), { lineIndex: i, charIndex: a } = this.get2DCursorLocation(t, !0);
		if (n !== i) {
			if (this.styles[n]) for (let e = r; e < this._unwrappedTextLines[n].length; e++) delete this.styles[n][e];
			if (this.styles[i]) for (let e = a; e < this._unwrappedTextLines[i].length; e++) {
				let t = this.styles[i][e];
				t && (this.styles[n] || (this.styles[n] = {}), this.styles[n][r + e - a] = t);
			}
			for (let e = n + 1; e <= i; e++) delete this.styles[e];
			this.shiftLineStyles(i, n - i);
		} else if (this.styles[n]) {
			let e = this.styles[n], t = a - r;
			for (let t = r; t < a; t++) delete e[t];
			for (let r in this.styles[n]) {
				let n = parseInt(r, 10);
				n >= a && (e[n - t] = e[r], delete e[r]);
			}
		}
	}
	shiftLineStyles(e, t) {
		let n = Object.assign({}, this.styles);
		for (let r in this.styles) {
			let i = parseInt(r, 10);
			i > e && (this.styles[i + t] = n[i], n[i - t] || delete this.styles[i]);
		}
	}
	insertNewlineStyleObject(e, t, n, r) {
		let i = {}, a = this._unwrappedTextLines[e].length, o = a === t, s = !1;
		n ||= 1, this.shiftLineStyles(e, n);
		let c = this.styles[e] ? this.styles[e][t === 0 ? t : t - 1] : void 0;
		for (let n in this.styles[e]) {
			let r = parseInt(n, 10);
			r >= t && (s = !0, i[r - t] = this.styles[e][n], o && t === 0 || delete this.styles[e][n]);
		}
		let l = !1;
		for (s && !o && (this.styles[e + n] = i, l = !0), (l || a > t) && n--; n > 0;) r && r[n - 1] ? this.styles[e + n] = { 0: { ...r[n - 1] } } : c ? this.styles[e + n] = { 0: { ...c } } : delete this.styles[e + n], n--;
		this._forceClearCache = !0;
	}
	insertCharStyleObject(e, t, n, r) {
		this.styles ||= {};
		let i = this.styles[e], a = i ? { ...i } : {};
		n ||= 1;
		for (let e in a) {
			let r = parseInt(e, 10);
			r >= t && (i[r + n] = a[r], a[r - n] || delete i[r]);
		}
		if (this._forceClearCache = !0, r) {
			for (; n--;) Object.keys(r[n]).length && (this.styles[e] || (this.styles[e] = {}), this.styles[e][t + n] = { ...r[n] });
			return;
		}
		if (!i) return;
		let o = i[t ? t - 1 : 1];
		for (; o && n--;) this.styles[e][t + n] = { ...o };
	}
	insertNewStyleBlock(e, t, n) {
		let r = this.get2DCursorLocation(t, !0), i = [0], a, o = 0;
		for (let t = 0; t < e.length; t++) e[t] === "\n" ? (o++, i[o] = 0) : i[o]++;
		for (i[0] > 0 && (this.insertCharStyleObject(r.lineIndex, r.charIndex, i[0], n), n &&= n.slice(i[0] + 1)), o && this.insertNewlineStyleObject(r.lineIndex, r.charIndex + i[0], o), a = 1; a < o; a++) i[a] > 0 ? this.insertCharStyleObject(r.lineIndex + a, 0, i[a], n) : n && this.styles[r.lineIndex + a] && n[0] && (this.styles[r.lineIndex + a][0] = n[0]), n &&= n.slice(i[a] + 1);
		i[a] > 0 && this.insertCharStyleObject(r.lineIndex + a, 0, i[a], n);
	}
	removeChars(e, t = e + 1) {
		this.removeStyleFromTo(e, t), this._text.splice(e, t - e), this.text = this._text.join(""), this.set("dirty", !0), this.initDimensions(), this.setCoords(), this._removeExtraneousStyles();
	}
	insertChars(e, t, n, r = n) {
		r > n && this.removeStyleFromTo(n, r);
		let i = this.graphemeSplit(e);
		this.insertNewStyleBlock(i, n, t), this._text = [
			...this._text.slice(0, n),
			...i,
			...this._text.slice(r)
		], this.text = this._text.join(""), this.set("dirty", !0), this.initDimensions(), this.setCoords(), this._removeExtraneousStyles();
	}
	setSelectionStartEndWithShift(e, t, n) {
		n <= e ? (t === e ? this._selectionDirection = B : this._selectionDirection === "right" && (this._selectionDirection = B, this.selectionEnd = e), this.selectionStart = n) : n > e && n < t ? this._selectionDirection === "right" ? this.selectionEnd = n : this.selectionStart = n : (t === e ? this._selectionDirection = Ye : this._selectionDirection === "left" && (this._selectionDirection = Ye, this.selectionStart = t), this.selectionEnd = n);
	}
}, Qs = class extends Zs {
	initHiddenTextarea() {
		let e = this.canvas && ln(this.canvas.getElement()) || Le(), t = e.createElement("textarea");
		Object.entries({
			autocapitalize: "off",
			autocorrect: "off",
			autocomplete: "off",
			spellcheck: "false",
			"data-fabric": "textarea",
			wrap: "off",
			name: "fabricTextarea"
		}).map(([e, n]) => t.setAttribute(e, n));
		let { top: n, left: r, fontSize: i } = this._calcTextareaPosition();
		t.style.cssText = `position: absolute; top: ${n}; left: ${r}; z-index: -999; opacity: 0; width: 1px; height: 1px; font-size: 1px; padding-top: ${i};`, (this.hiddenTextareaContainer || e.body).appendChild(t), Object.entries({
			blur: "blur",
			keydown: "onKeyDown",
			keyup: "onKeyUp",
			input: "onInput",
			copy: "copy",
			cut: "copy",
			paste: "paste",
			compositionstart: "onCompositionStart",
			compositionupdate: "onCompositionUpdate",
			compositionend: "onCompositionEnd"
		}).map(([e, n]) => t.addEventListener(e, this[n].bind(this))), this.hiddenTextarea = t;
	}
	blur() {
		this.abortCursorAnimation();
	}
	onKeyDown(e) {
		if (!this.isEditing) return;
		let t = this.direction === "rtl" ? this.keysMapRtl : this.keysMap;
		if (e.keyCode in t) this[t[e.keyCode]](e);
		else {
			if (!(e.keyCode in this.ctrlKeysMapDown) || !e.ctrlKey && !e.metaKey) return;
			this[this.ctrlKeysMapDown[e.keyCode]](e);
		}
		e.stopImmediatePropagation(), e.preventDefault(), e.keyCode >= 33 && e.keyCode <= 40 ? (this.inCompositionMode = !1, this.clearContextTop(), this.renderCursorOrSelection()) : this.canvas && this.canvas.requestRenderAll();
	}
	onKeyUp(e) {
		!this.isEditing || this._copyDone || this.inCompositionMode ? this._copyDone = !1 : e.keyCode in this.ctrlKeysMapUp && (e.ctrlKey || e.metaKey) && (this[this.ctrlKeysMapUp[e.keyCode]](e), e.stopImmediatePropagation(), e.preventDefault(), this.canvas && this.canvas.requestRenderAll());
	}
	onInput(e) {
		let t = this.fromPaste, { value: n, selectionStart: r, selectionEnd: i } = this.hiddenTextarea;
		if (this.fromPaste = !1, e && e.stopPropagation(), !this.isEditing) return;
		let a = () => {
			this.updateFromTextArea(), this.fire(at), this.canvas && (this.canvas.fire("text:changed", { target: this }), this.canvas.requestRenderAll());
		};
		if (this.hiddenTextarea.value === "") return this.styles = {}, void a();
		let o = this._splitTextIntoLines(n).graphemeText, s = this._text.length, c = o.length, l = this.selectionStart, u = this.selectionEnd, d = l !== u, f, p, m, h, g = c - s, _ = this.fromStringToGraphemeSelection(r, i, n), v = l > _.selectionStart;
		d ? (p = this._text.slice(l, u), g += u - l) : c < s && (p = v ? this._text.slice(u + g, u) : this._text.slice(l, l - g));
		let y = o.slice(_.selectionEnd - g, _.selectionEnd);
		if (p && p.length && (y.length && (f = this.getSelectionStyles(l, l + 1, !1), f = y.map(() => f[0])), d ? (m = l, h = u) : v ? (m = u - p.length, h = u) : (m = u, h = u + p.length), this.removeStyleFromTo(m, h)), y.length) {
			let { copyPasteData: e } = Ie();
			t && y.join("") === e.copiedText && !R.disableStyleCopyPaste && (f = e.copiedTextStyle), this.insertNewStyleBlock(y, l, f);
		}
		a();
	}
	onCompositionStart() {
		this.inCompositionMode = !0;
	}
	onCompositionEnd() {
		this.inCompositionMode = !1;
	}
	onCompositionUpdate({ target: e }) {
		let { selectionStart: t, selectionEnd: n } = e;
		this.compositionStart = t, this.compositionEnd = n, this.updateTextareaPosition();
	}
	copy() {
		if (this.selectionStart === this.selectionEnd) return;
		let { copyPasteData: e } = Ie();
		e.copiedText = this.getSelectedText(), e.copiedTextStyle = R.disableStyleCopyPaste ? void 0 : this.getSelectionStyles(this.selectionStart, this.selectionEnd, !0), this._copyDone = !0;
	}
	paste() {
		this.fromPaste = !0;
	}
	_getWidthBeforeCursor(e, t) {
		let n, r = this._getLineLeftOffset(e);
		return t > 0 && (n = this.__charBounds[e][t - 1], r += n.left + n.width), r;
	}
	getDownCursorOffset(e, t) {
		let n = this._getSelectionForOffset(e, t), r = this.get2DCursorLocation(n), i = r.lineIndex;
		if (i === this._textLines.length - 1 || e.metaKey || e.keyCode === 34) return this._text.length - n;
		let a = r.charIndex, o = this._getWidthBeforeCursor(i, a), s = this._getIndexOnLine(i + 1, o);
		return this._textLines[i].slice(a).length + s + 1 + this.missingNewlineOffset(i);
	}
	_getSelectionForOffset(e, t) {
		return e.shiftKey && this.selectionStart !== this.selectionEnd && t ? this.selectionEnd : this.selectionStart;
	}
	getUpCursorOffset(e, t) {
		let n = this._getSelectionForOffset(e, t), r = this.get2DCursorLocation(n), i = r.lineIndex;
		if (i === 0 || e.metaKey || e.keyCode === 33) return -n;
		let a = r.charIndex, o = this._getWidthBeforeCursor(i, a), s = this._getIndexOnLine(i - 1, o), c = this._textLines[i].slice(0, a), l = this.missingNewlineOffset(i - 1);
		return -this._textLines[i - 1].length + s - c.length + (1 - l);
	}
	_getIndexOnLine(e, t) {
		let n = this._textLines[e], r, i, a = this._getLineLeftOffset(e), o = 0;
		for (let s = 0, c = n.length; s < c; s++) if (r = this.__charBounds[e][s].width, a += r, a > t) {
			i = !0;
			let e = a - r, n = a, c = Math.abs(e - t);
			o = Math.abs(n - t) < c ? s : s - 1;
			break;
		}
		return i || (o = n.length - 1), o;
	}
	moveCursorDown(e) {
		this.selectionStart >= this._text.length && this.selectionEnd >= this._text.length || this._moveCursorUpOrDown("Down", e);
	}
	moveCursorUp(e) {
		this.selectionStart === 0 && this.selectionEnd === 0 || this._moveCursorUpOrDown("Up", e);
	}
	_moveCursorUpOrDown(e, t) {
		let n = this[`get${e}CursorOffset`](t, this._selectionDirection === Ye);
		if (t.shiftKey ? this.moveCursorWithShift(n) : this.moveCursorWithoutShift(n), n !== 0) {
			let e = this.text.length;
			this.selectionStart = Vr(0, this.selectionStart, e), this.selectionEnd = Vr(0, this.selectionEnd, e), this.abortCursorAnimation(), this.initDelayedCursor(), this._fireSelectionChanged(), this._updateTextarea();
		}
	}
	moveCursorWithShift(e) {
		let t = this._selectionDirection === "left" ? this.selectionStart + e : this.selectionEnd + e;
		return this.setSelectionStartEndWithShift(this.selectionStart, this.selectionEnd, t), e !== 0;
	}
	moveCursorWithoutShift(e) {
		return e < 0 ? (this.selectionStart += e, this.selectionEnd = this.selectionStart) : (this.selectionEnd += e, this.selectionStart = this.selectionEnd), e !== 0;
	}
	moveCursorLeft(e) {
		this.selectionStart === 0 && this.selectionEnd === 0 || this._moveCursorLeftOrRight("Left", e);
	}
	_move(e, t, n) {
		let r;
		if (e.altKey) r = this[`findWordBoundary${n}`](this[t]);
		else {
			if (!e.metaKey && e.keyCode !== 35 && e.keyCode !== 36) return this[t] += n === "Left" ? -1 : 1, !0;
			r = this[`findLineBoundary${n}`](this[t]);
		}
		return r !== void 0 && this[t] !== r && (this[t] = r, !0);
	}
	_moveLeft(e, t) {
		return this._move(e, t, "Left");
	}
	_moveRight(e, t) {
		return this._move(e, t, "Right");
	}
	moveCursorLeftWithoutShift(e) {
		let t = !0;
		return this._selectionDirection = B, this.selectionEnd === this.selectionStart && this.selectionStart !== 0 && (t = this._moveLeft(e, "selectionStart")), this.selectionEnd = this.selectionStart, t;
	}
	moveCursorLeftWithShift(e) {
		return this._selectionDirection === "right" && this.selectionStart !== this.selectionEnd ? this._moveLeft(e, "selectionEnd") : this.selectionStart === 0 ? void 0 : (this._selectionDirection = B, this._moveLeft(e, "selectionStart"));
	}
	moveCursorRight(e) {
		this.selectionStart >= this._text.length && this.selectionEnd >= this._text.length || this._moveCursorLeftOrRight("Right", e);
	}
	_moveCursorLeftOrRight(e, t) {
		let n = `moveCursor${e}${t.shiftKey ? "WithShift" : "WithoutShift"}`;
		this._currentCursorOpacity = 1, this[n](t) && (this.abortCursorAnimation(), this.initDelayedCursor(), this._fireSelectionChanged(), this._updateTextarea());
	}
	moveCursorRightWithShift(e) {
		return this._selectionDirection === "left" && this.selectionStart !== this.selectionEnd ? this._moveRight(e, "selectionStart") : this.selectionEnd === this._text.length ? void 0 : (this._selectionDirection = Ye, this._moveRight(e, "selectionEnd"));
	}
	moveCursorRightWithoutShift(e) {
		let t = !0;
		return this._selectionDirection = Ye, this.selectionStart === this.selectionEnd ? (t = this._moveRight(e, "selectionStart"), this.selectionEnd = this.selectionStart) : this.selectionStart = this.selectionEnd, t;
	}
}, $s = (e) => !!e.button, ec = class extends Qs {
	constructor(...e) {
		super(...e), L(this, "draggableTextDelegate", void 0);
	}
	initBehavior() {
		this.on("mousedown", this._mouseDownHandler), this.on("mouseup", this.mouseUpHandler), this.on("mousedblclick", this.doubleClickHandler), this.on("mousetripleclick", this.tripleClickHandler), this.draggableTextDelegate = new Ys(this), super.initBehavior();
	}
	shouldStartDragging() {
		return this.draggableTextDelegate.isActive();
	}
	onDragStart(e) {
		return this.draggableTextDelegate.onDragStart(e);
	}
	canDrop(e) {
		return this.draggableTextDelegate.canDrop(e);
	}
	doubleClickHandler(e) {
		this.isEditing && (this.selectWord(this.getSelectionStartFromPointer(e.e)), this.renderCursorOrSelection());
	}
	tripleClickHandler(e) {
		this.isEditing && (this.selectLine(this.getSelectionStartFromPointer(e.e)), this.renderCursorOrSelection());
	}
	_mouseDownHandler({ e, alreadySelected: t }) {
		this.canvas && this.editable && !$s(e) && !this.getActiveControl() && (this.draggableTextDelegate.start(e) || (this.canvas.textEditingManager.register(this), t && (this.inCompositionMode = !1, this.setCursorByClick(e)), this.isEditing && (this.__selectionStartOnMouseDown = this.selectionStart, this.selectionStart === this.selectionEnd && this.abortCursorAnimation(), this.renderCursorOrSelection()), this.selected ||= t || this.isEditing));
	}
	mouseUpHandler({ e, transform: t }) {
		let n = this.draggableTextDelegate.end(e);
		if (this.canvas) {
			this.canvas.textEditingManager.unregister(this);
			let e = this.canvas._activeObject;
			if (e && e !== this) return;
		}
		!this.editable || this.group && !this.group.interactive || t && t.actionPerformed || $s(e) || n || this.selected && !this.getActiveControl() && (this.enterEditing(e), this.selectionStart === this.selectionEnd ? this.initDelayedCursor(!0) : this.renderCursorOrSelection());
	}
	setCursorByClick(e) {
		let t = this.getSelectionStartFromPointer(e), n = this.selectionStart, r = this.selectionEnd;
		e.shiftKey ? this.setSelectionStartEndWithShift(n, r, t) : (this.selectionStart = t, this.selectionEnd = t), this.isEditing && (this._fireSelectionChanged(), this._updateTextarea());
	}
	getSelectionStartFromPointer(e) {
		let t = this.canvas.getScenePoint(e).transform(Lt(this.calcTransformMatrix())).add(new H(-this._getLeftOffset(), -this._getTopOffset())), n = 0, r = 0, i = 0;
		for (let e = 0; e < this._textLines.length && n <= t.y; e++) n += this.getHeightOfLine(e), i = e, e > 0 && (r += this._textLines[e - 1].length + this.missingNewlineOffset(e - 1));
		let a = Math.abs(this._getLineLeftOffset(i)), o = this._textLines[i].length, s = this.__charBounds[i];
		for (let e = 0; e < o; e++) {
			let n = a + s[e].kernedWidth;
			if (t.x <= n) {
				Math.abs(t.x - n) <= Math.abs(t.x - a) && r++;
				break;
			}
			a = n, r++;
		}
		return Math.min(this.flipX ? o - r : r, this._text.length);
	}
}, tc = "moveCursorUp", nc = "moveCursorDown", rc = "moveCursorLeft", ic = "moveCursorRight", ac = "exitEditing", oc = (e, t) => {
	let n = t.getRetinaScaling();
	e.setTransform(n, 0, 0, n, 0, 0);
	let r = t.viewportTransform;
	e.transform(r[0], r[1], r[2], r[3], r[4], r[5]);
}, sc = {
	selectionStart: 0,
	selectionEnd: 0,
	selectionColor: "rgba(17,119,255,0.3)",
	isEditing: !1,
	editable: !0,
	editingBorderColor: "rgba(102,153,255,0.25)",
	cursorWidth: 2,
	cursorColor: "",
	cursorDelay: 1e3,
	cursorDuration: 600,
	caching: !0,
	hiddenTextareaContainer: null,
	keysMap: {
		9: ac,
		27: ac,
		33: tc,
		34: nc,
		35: ic,
		36: rc,
		37: rc,
		38: tc,
		39: ic,
		40: nc
	},
	keysMapRtl: {
		9: ac,
		27: ac,
		33: tc,
		34: nc,
		35: rc,
		36: ic,
		37: ic,
		38: tc,
		39: rc,
		40: nc
	},
	ctrlKeysMapDown: { 65: "cmdAll" },
	ctrlKeysMapUp: {
		67: "copy",
		88: "cut"
	},
	_selectionDirection: null,
	_reSpace: /\s|\r?\n/,
	inCompositionMode: !1
}, cc = class e extends ec {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	get type() {
		let e = super.type;
		return e === "itext" ? "i-text" : e;
	}
	constructor(t, n) {
		super(t, {
			...e.ownDefaults,
			...n
		}), this.initBehavior();
	}
	_set(e, t) {
		return this.isEditing && this._savedProps && e in this._savedProps ? (this._savedProps[e] = t, this) : (e === "canvas" && (this.canvas instanceof gs && this.canvas.textEditingManager.remove(this), t instanceof gs && t.textEditingManager.add(this)), super._set(e, t));
	}
	setSelectionStart(e) {
		e = Math.max(e, 0), this._updateAndFire("selectionStart", e);
	}
	setSelectionEnd(e) {
		e = Math.min(e, this.text.length), this._updateAndFire("selectionEnd", e);
	}
	_updateAndFire(e, t) {
		this[e] !== t && (this._fireSelectionChanged(), this[e] = t), this._updateTextarea();
	}
	_fireSelectionChanged() {
		this.fire("selection:changed"), this.canvas && this.canvas.fire("text:selection:changed", { target: this });
	}
	initDimensions() {
		this.isEditing && this.initDelayedCursor(), super.initDimensions();
	}
	getSelectionStyles(e = this.selectionStart || 0, t = this.selectionEnd, n) {
		return super.getSelectionStyles(e, t, n);
	}
	setSelectionStyles(e, t = this.selectionStart || 0, n = this.selectionEnd) {
		return super.setSelectionStyles(e, t, n);
	}
	get2DCursorLocation(e = this.selectionStart, t) {
		return super.get2DCursorLocation(e, t);
	}
	render(e) {
		super.render(e), this.cursorOffsetCache = {}, this.renderCursorOrSelection();
	}
	toCanvasElement(e) {
		let t = this.isEditing;
		this.isEditing = !1;
		let n = super.toCanvasElement(e);
		return this.isEditing = t, n;
	}
	renderCursorOrSelection() {
		if (!this.isEditing || !this.canvas) return;
		let e = this.clearContextTop(!0);
		if (!e) return;
		let t = this._getCursorBoundaries(), n = this.findAncestorsWithClipPath(), r = n.length > 0, i, a = e;
		if (r) {
			i = Mt(e.canvas), a = i.getContext("2d"), oc(a, this.canvas);
			let t = this.calcTransformMatrix();
			a.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
		}
		if (this.selectionStart !== this.selectionEnd || this.inCompositionMode ? this.renderSelection(a, t) : this.renderCursor(a, t), r) for (let t of n) {
			let n = t.clipPath, r = Mt(e.canvas), i = r.getContext("2d");
			if (oc(i, this.canvas), !n.absolutePositioned) {
				let e = t.calcTransformMatrix();
				i.transform(e[0], e[1], e[2], e[3], e[4], e[5]);
			}
			n.transform(i), n.drawObject(i, !0, {}), this.drawClipPathOnCache(a, n, r);
		}
		r && (e.setTransform(1, 0, 0, 1, 0, 0), e.drawImage(i, 0, 0)), this.canvas.contextTopDirty = !0, e.restore();
	}
	findAncestorsWithClipPath() {
		let e = [], t = this;
		for (; t;) t.clipPath && e.push(t), t = t.parent;
		return e;
	}
	_getCursorBoundaries(e = this.selectionStart, t) {
		let n = this._getLeftOffset(), r = this._getTopOffset(), i = this._getCursorBoundariesOffsets(e, t);
		return {
			left: n,
			top: r,
			leftOffset: i.left,
			topOffset: i.top
		};
	}
	_getCursorBoundariesOffsets(e, t) {
		return t ? this.__getCursorBoundariesOffsets(e) : this.cursorOffsetCache && "top" in this.cursorOffsetCache ? this.cursorOffsetCache : this.cursorOffsetCache = this.__getCursorBoundariesOffsets(e);
	}
	__getCursorBoundariesOffsets(e) {
		let t = 0, n = 0, { charIndex: r, lineIndex: i } = this.get2DCursorLocation(e), { textAlign: a, direction: o } = this;
		for (let e = 0; e < i; e++) t += this.getHeightOfLine(e);
		let s = this._getLineLeftOffset(i), c = this.__charBounds[i][r];
		c && (n = c.left), this.charSpacing !== 0 && r === this._textLines[i].length && (n -= this._getWidthOfCharSpacing());
		let l = s + (n > 0 ? n : 0);
		return o === "rtl" && (a === "right" || a === "justify" || a === "justify-right" ? l *= -1 : a === "left" || a === "justify-left" ? l = s - (n > 0 ? n : 0) : a !== "center" && a !== "justify-center" || (l = s - (n > 0 ? n : 0))), {
			top: t,
			left: l
		};
	}
	renderCursorAt(e) {
		this._renderCursor(this.canvas.contextTop, this._getCursorBoundaries(e, !0), e);
	}
	renderCursor(e, t) {
		this._renderCursor(e, t, this.selectionStart);
	}
	getCursorRenderingData(e = this.selectionStart, t = this._getCursorBoundaries(e)) {
		let n = this.get2DCursorLocation(e), r = n.lineIndex, i = n.charIndex > 0 ? n.charIndex - 1 : 0, a = this.getValueOfPropertyAt(r, i, "fontSize"), o = this.getObjectScaling().x * this.canvas.getZoom(), s = this.cursorWidth / o, c = this.getValueOfPropertyAt(r, i, "deltaY"), l = t.topOffset + (1 - this._fontSizeFraction) * this.getHeightOfLine(r) / this.lineHeight - a * (1 - this._fontSizeFraction);
		return {
			color: this.cursorColor || this.getValueOfPropertyAt(r, i, "fill"),
			opacity: this._currentCursorOpacity,
			left: t.left + t.leftOffset - s / 2,
			top: l + t.top + c,
			width: s,
			height: a
		};
	}
	_renderCursor(e, t, n) {
		let { color: r, opacity: i, left: a, top: o, width: s, height: c } = this.getCursorRenderingData(n, t);
		e.fillStyle = r, e.globalAlpha = i, e.fillRect(a, o, s, c);
	}
	renderSelection(e, t) {
		let n = {
			selectionStart: this.inCompositionMode ? this.hiddenTextarea.selectionStart : this.selectionStart,
			selectionEnd: this.inCompositionMode ? this.hiddenTextarea.selectionEnd : this.selectionEnd
		};
		this._renderSelection(e, n, t);
	}
	renderDragSourceEffect() {
		let e = this.draggableTextDelegate.getDragStartSelection();
		this._renderSelection(this.canvas.contextTop, e, this._getCursorBoundaries(e.selectionStart, !0));
	}
	renderDropTargetEffect(e) {
		let t = this.getSelectionStartFromPointer(e);
		this.renderCursorAt(t);
	}
	_renderSelection(e, t, n) {
		let { textAlign: r, direction: i } = this, a = t.selectionStart, o = t.selectionEnd, s = r.includes(Ar), c = this.get2DCursorLocation(a), l = this.get2DCursorLocation(o), u = c.lineIndex, d = l.lineIndex, f = c.charIndex < 0 ? 0 : c.charIndex, p = l.charIndex < 0 ? 0 : l.charIndex;
		for (let t = u; t <= d; t++) {
			let a = this._getLineLeftOffset(t) || 0, o = this.getHeightOfLine(t), c = 0, l = 0;
			if (t === u && (c = this.__charBounds[u][f].left), t >= u && t < d) l = s && !this.isEndOfWrapping(t) ? this.width : this.getLineWidth(t) || 5;
			else if (t === d) {
				if (p === 0) l = this.__charBounds[d][p].left;
				else {
					let e = this._getWidthOfCharSpacing();
					l = this.__charBounds[d][p - 1].left + this.__charBounds[d][p - 1].width - e;
				}
			}
			let m = o;
			(this.lineHeight < 1 || t === d && this.lineHeight > 1) && (o /= this.lineHeight);
			let h = n.left + a + c, g = o, _ = 0, v = l - c;
			this.inCompositionMode ? (e.fillStyle = this.compositionColor || "black", g = 1, _ = o) : e.fillStyle = this.selectionColor, i === "rtl" && (r === "right" || r === "justify" || r === "justify-right" ? h = this.width - h - v : r === "left" || r === "justify-left" ? h = n.left + a - l : r !== "center" && r !== "justify-center" || (h = n.left + a - l)), e.fillRect(h, n.top + n.topOffset + _, v, g), n.topOffset += m;
		}
	}
	getCurrentCharFontSize() {
		let e = this._getCurrentCharIndex();
		return this.getValueOfPropertyAt(e.l, e.c, "fontSize");
	}
	getCurrentCharColor() {
		let e = this._getCurrentCharIndex();
		return this.getValueOfPropertyAt(e.l, e.c, dt);
	}
	_getCurrentCharIndex() {
		let e = this.get2DCursorLocation(this.selectionStart, !0), t = e.charIndex > 0 ? e.charIndex - 1 : 0;
		return {
			l: e.lineIndex,
			c: t
		};
	}
	dispose() {
		this.exitEditingImpl(), this.draggableTextDelegate.dispose(), super.dispose();
	}
};
L(cc, "ownDefaults", sc), L(cc, "type", "IText"), V.setClass(cc), V.setClass(cc, "i-text");
var Z = class e extends cc {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t, n) {
		super(t, {
			...e.ownDefaults,
			...n
		});
	}
	static createControls() {
		return { controls: _a() };
	}
	initDimensions() {
		this.initialized && (this.isEditing && this.initDelayedCursor(), this._clearCache(), this.dynamicMinWidth = 0, this._styleMap = this._generateStyleMap(this._splitText()), this.dynamicMinWidth > this.width && this._set("width", this.dynamicMinWidth), this.textAlign.includes("justify") && this.enlargeSpaces(), this.height = this.calcTextHeight());
	}
	_generateStyleMap(e) {
		let t = 0, n = 0, r = 0, i = {};
		for (let a = 0; a < e.graphemeLines.length; a++) e.graphemeText[r] === "\n" && a > 0 ? (n = 0, r++, t++) : !this.splitByGrapheme && this._reSpaceAndTab.test(e.graphemeText[r]) && a > 0 && (n++, r++), i[a] = {
			line: t,
			offset: n
		}, r += e.graphemeLines[a].length, n += e.graphemeLines[a].length;
		return i;
	}
	styleHas(e, t) {
		if (this._styleMap && !this.isWrapping) {
			let e = this._styleMap[t];
			e && (t = e.line);
		}
		return super.styleHas(e, t);
	}
	isEmptyStyles(e) {
		if (!this.styles) return !0;
		let t, n, r = 0, i = !1, a = this._styleMap[e], o = this._styleMap[e + 1];
		a && (e = a.line, r = a.offset), o && (t = o.line, i = t === e, n = o.offset);
		let s = e === void 0 ? this.styles : { line: this.styles[e] };
		for (let e in s) for (let t in s[e]) {
			let a = parseInt(t, 10);
			if (a >= r && (!i || a < n)) for (let n in s[e][t]) return !1;
		}
		return !0;
	}
	_getStyleDeclaration(e, t) {
		if (this._styleMap && !this.isWrapping) {
			let n = this._styleMap[e];
			if (!n) return {};
			e = n.line, t = n.offset + t;
		}
		return super._getStyleDeclaration(e, t);
	}
	_setStyleDeclaration(e, t, n) {
		let r = this._styleMap[e];
		super._setStyleDeclaration(r.line, r.offset + t, n);
	}
	_deleteStyleDeclaration(e, t) {
		let n = this._styleMap[e];
		super._deleteStyleDeclaration(n.line, n.offset + t);
	}
	_getLineStyle(e) {
		let t = this._styleMap[e];
		return !!this.styles[t.line];
	}
	_setLineStyle(e) {
		let t = this._styleMap[e];
		super._setLineStyle(t.line);
	}
	_wrapText(e, t) {
		this.isWrapping = !0;
		let n = this.getGraphemeDataForRender(e), r = [];
		for (let e = 0; e < n.wordsData.length; e++) r.push(...this._wrapLine(e, t, n));
		return this.isWrapping = !1, r;
	}
	getGraphemeDataForRender(e) {
		let t = this.splitByGrapheme, n = t ? "" : " ", r = 0;
		return {
			wordsData: e.map((e, i) => {
				let a = 0, o = t ? this.graphemeSplit(e) : this.wordSplit(e);
				return o.length === 0 ? [{
					word: [],
					width: 0
				}] : o.map((e) => {
					let o = t ? [e] : this.graphemeSplit(e), s = this._measureWord(o, i, a);
					return r = Math.max(s, r), a += o.length + n.length, {
						word: o,
						width: s
					};
				});
			}),
			largestWordWidth: r
		};
	}
	_measureWord(e, t, n = 0) {
		let r, i = 0;
		for (let a = 0, o = e.length; a < o; a++) i += this._getGraphemeBox(e[a], t, a + n, r, !0).kernedWidth, r = e[a];
		return i;
	}
	wordSplit(e) {
		return e.split(this._wordJoiners);
	}
	_wrapLine(e, t, { largestWordWidth: n, wordsData: r }, i = 0) {
		let a = this._getWidthOfCharSpacing(), o = this.splitByGrapheme, s = [], c = o ? "" : " ", l = 0, u = [], d = 0, f = 0, p = !0;
		t -= i;
		let m = Math.max(t, n, this.dynamicMinWidth), h = r[e], g = 0;
		for (; g < h.length; g++) {
			let { word: t, width: n } = h[g];
			d += t.length, l += f + n - a, l > m && !p ? (s.push(u), u = [], l = n, p = !0) : l += a, p || o || u.push(c), u = u.concat(t), f = o ? 0 : this._measureWord([c], e, d), d++, p = !1;
		}
		return g && s.push(u), n + i > this.dynamicMinWidth && (this.dynamicMinWidth = n - a + i), s;
	}
	isEndOfWrapping(e) {
		return !this._styleMap[e + 1] || this._styleMap[e + 1].line !== this._styleMap[e].line;
	}
	missingNewlineOffset(e, t) {
		return this.splitByGrapheme && !t ? +!!this.isEndOfWrapping(e) : 1;
	}
	_splitTextIntoLines(e) {
		let t = super._splitTextIntoLines(e), n = this._wrapText(t.lines, this.width), r = Array(n.length);
		for (let e = 0; e < n.length; e++) r[e] = n[e].join("");
		return t.lines = r, t.graphemeLines = n, t;
	}
	getMinWidth() {
		return Math.max(this.minWidth, this.dynamicMinWidth);
	}
	_removeExtraneousStyles() {
		let e = /* @__PURE__ */ new Map();
		for (let t in this._styleMap) {
			let n = parseInt(t, 10);
			if (this._textLines[n]) {
				let n = this._styleMap[t].line;
				e.set(`${n}`, !0);
			}
		}
		for (let t in this.styles) e.has(t) || delete this.styles[t];
	}
	toObject(e = []) {
		return super.toObject([
			"minWidth",
			"splitByGrapheme",
			...e
		]);
	}
};
L(Z, "type", "Textbox"), L(Z, "textLayoutProperties", [...cc.textLayoutProperties, "width"]), L(Z, "ownDefaults", {
	minWidth: 20,
	dynamicMinWidth: 2,
	lockScalingFlip: !0,
	noScaleCache: !1,
	_wordJoiners: /[ \t\r]/,
	splitByGrapheme: !1
}), V.setClass(Z);
var lc = class extends io {
	shouldPerformLayout(e) {
		return !!e.target.clipPath && super.shouldPerformLayout(e);
	}
	shouldLayoutClipPath() {
		return !1;
	}
	calcLayoutResult(e, t) {
		let { target: n } = e, { clipPath: r, group: i } = n;
		if (!r || !this.shouldPerformLayout(e)) return;
		let { width: a, height: o } = Dn(ro(n, r)), s = new H(a, o);
		if (r.absolutePositioned) return {
			center: Fn(r.getRelativeCenterPoint(), void 0, i ? i.calcTransformMatrix() : void 0),
			size: s
		};
		{
			let i = r.getRelativeCenterPoint().transform(n.calcOwnMatrix(), !0);
			if (this.shouldPerformLayout(e)) {
				let { center: n = new H(), correction: r = new H() } = this.calcBoundingBox(t, e) || {};
				return {
					center: n.add(i),
					correction: r.subtract(i),
					size: s
				};
			}
			return {
				center: n.getRelativeCenterPoint().add(i),
				size: s
			};
		}
	}
};
L(lc, "type", "clip-path"), V.setClass(lc);
var uc = class extends io {
	getInitialSize({ target: e }, { size: t }) {
		return new H(e.width || t.x, e.height || t.y);
	}
};
L(uc, "type", "fixed"), V.setClass(uc);
var dc = class extends so {
	subscribeTargets(e) {
		let t = e.target;
		e.targets.reduce((e, t) => (t.parent && e.add(t.parent), e), /* @__PURE__ */ new Set()).forEach((e) => {
			e.layoutManager.subscribeTargets({
				target: e,
				targets: [t]
			});
		});
	}
	unsubscribeTargets(e) {
		let t = e.target, n = t.getObjects();
		e.targets.reduce((e, t) => (t.parent && e.add(t.parent), e), /* @__PURE__ */ new Set()).forEach((e) => {
			!n.some((t) => t.parent === e) && e.layoutManager.unsubscribeTargets({
				target: e,
				targets: [t]
			});
		});
	}
}, fc = class e extends lo {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t = [], n = {}) {
		super(), Object.assign(this, e.ownDefaults), this.setOptions(n);
		let { left: r, top: i, layoutManager: a } = n;
		this.groupInit(t, {
			left: r,
			top: i,
			layoutManager: a ?? new dc()
		});
	}
	_shouldSetNestedCoords() {
		return !0;
	}
	__objectSelectionMonitor() {}
	multiSelectAdd(...e) {
		this.multiSelectionStacking === "selection-order" ? this.add(...e) : e.forEach((e) => {
			let t = this._objects.findIndex((t) => t.isInFrontOf(e)), n = t === -1 ? this.size() : t;
			this.insertAt(n, e);
		});
	}
	canEnterGroup(e) {
		return this.getObjects().some((t) => t.isDescendantOf(e) || e.isDescendantOf(t)) ? (ke("error", "ActiveSelection: circular object trees are not supported, this call has no effect"), !1) : super.canEnterGroup(e);
	}
	enterGroup(e, t) {
		e.parent && e.parent === e.group ? e.parent._exitGroup(e) : e.group && e.parent !== e.group && e.group.remove(e), this._enterGroup(e, t);
	}
	exitGroup(e, t) {
		this._exitGroup(e, t), e.parent && e.parent._enterGroup(e, !0);
	}
	_onAfterObjectsChange(e, t) {
		super._onAfterObjectsChange(e, t);
		let n = /* @__PURE__ */ new Set();
		t.forEach((e) => {
			let { parent: t } = e;
			t && n.add(t);
		}), e === "removed" ? n.forEach((e) => {
			e._onAfterObjectsChange(no, t);
		}) : n.forEach((e) => {
			e._set("dirty", !0);
		});
	}
	onDeselect() {
		return this.removeAll(), !1;
	}
	toString() {
		return `#<ActiveSelection: (${this.complexity()})>`;
	}
	shouldCache() {
		return !1;
	}
	isOnACache() {
		return !1;
	}
	_renderControls(e, t, n) {
		e.save(), e.globalAlpha = this.isMoving ? this.borderOpacityWhenMoving : 1;
		let r = {
			hasControls: !1,
			...n,
			forActiveSelection: !0
		};
		for (let t = 0; t < this._objects.length; t++) this._objects[t]._renderControls(e, r);
		super._renderControls(e, t), e.restore();
	}
};
L(fc, "type", "ActiveSelection"), L(fc, "ownDefaults", { multiSelectionStacking: "canvas-stacking" }), V.setClass(fc), V.setClass(fc, "activeSelection");
var pc = class {
	constructor() {
		L(this, "resources", {});
	}
	applyFilters(e, t, n, r, i) {
		let a = i.getContext("2d", {
			willReadFrequently: !0,
			desynchronized: !0
		});
		if (!a) return;
		a.drawImage(t, 0, 0, n, r);
		let o = {
			sourceWidth: n,
			sourceHeight: r,
			imageData: a.getImageData(0, 0, n, r),
			originalEl: t,
			originalImageData: a.getImageData(0, 0, n, r),
			canvasEl: i,
			ctx: a,
			filterBackend: this
		};
		e.forEach((e) => {
			e.applyTo(o);
		});
		let { imageData: s } = o;
		return s.width === n && s.height === r || (i.width = s.width, i.height = s.height), a.putImageData(s, 0, 0), o;
	}
}, mc = class {
	constructor({ tileSize: e = R.textureSize } = {}) {
		L(this, "aPosition", new Float32Array([
			0,
			0,
			0,
			1,
			1,
			0,
			1,
			1
		])), L(this, "resources", {}), this.tileSize = e, this.setupGLContext(e, e), this.captureGPUInfo();
	}
	setupGLContext(e, t) {
		this.dispose(), this.createWebGLCanvas(e, t);
	}
	createWebGLCanvas(e, t) {
		let n = Mt({
			width: e,
			height: t
		}), r = n.getContext("webgl", {
			alpha: !0,
			premultipliedAlpha: !1,
			depth: !1,
			stencil: !1,
			antialias: !1
		});
		r && (r.clearColor(0, 0, 0, 0), this.canvas = n, this.gl = r);
	}
	applyFilters(e, t, n, r, i, a) {
		let o = this.gl, s = i.getContext("2d");
		if (!o || !s) return;
		let c;
		a && (c = this.getCachedTexture(a, t));
		let l = {
			originalWidth: t.width || t.naturalWidth || 0,
			originalHeight: t.height || t.naturalHeight || 0,
			sourceWidth: n,
			sourceHeight: r,
			destinationWidth: n,
			destinationHeight: r,
			context: o,
			sourceTexture: this.createTexture(o, n, r, c ? void 0 : t),
			targetTexture: this.createTexture(o, n, r),
			originalTexture: c || this.createTexture(o, n, r, c ? void 0 : t),
			passes: e.length,
			webgl: !0,
			aPosition: this.aPosition,
			programCache: this.programCache,
			pass: 0,
			filterBackend: this,
			targetCanvas: i
		}, u = o.createFramebuffer();
		return o.bindFramebuffer(o.FRAMEBUFFER, u), e.forEach((e) => {
			e && e.applyTo(l);
		}), function(e) {
			let t = e.targetCanvas, n = t.width, r = t.height, i = e.destinationWidth, a = e.destinationHeight;
			n === i && r === a || (t.width = i, t.height = a);
		}(l), this.copyGLTo2D(o, l), o.bindTexture(o.TEXTURE_2D, null), o.deleteTexture(l.sourceTexture), o.deleteTexture(l.targetTexture), o.deleteFramebuffer(u), s.setTransform(1, 0, 0, 1, 0, 0), l;
	}
	dispose() {
		this.canvas && (this.canvas = null, this.gl = null), this.clearWebGLCaches();
	}
	clearWebGLCaches() {
		this.programCache = {}, this.textureCache = {};
	}
	createTexture(e, t, n, r, i) {
		let { NEAREST: a, TEXTURE_2D: o, RGBA: s, UNSIGNED_BYTE: c, CLAMP_TO_EDGE: l, TEXTURE_MAG_FILTER: u, TEXTURE_MIN_FILTER: d, TEXTURE_WRAP_S: f, TEXTURE_WRAP_T: p } = e, m = e.createTexture();
		return e.bindTexture(o, m), e.texParameteri(o, u, i || a), e.texParameteri(o, d, i || a), e.texParameteri(o, f, l), e.texParameteri(o, p, l), r ? e.texImage2D(o, 0, s, s, c, r) : e.texImage2D(o, 0, s, t, n, 0, s, c, null), m;
	}
	getCachedTexture(e, t, n) {
		let { textureCache: r } = this;
		if (r[e]) return r[e];
		{
			let i = this.createTexture(this.gl, t.width, t.height, t, n);
			return i && (r[e] = i), i;
		}
	}
	evictCachesForKey(e) {
		this.textureCache[e] && (this.gl.deleteTexture(this.textureCache[e]), delete this.textureCache[e]);
	}
	copyGLTo2D(e, t) {
		let n = e.canvas, r = t.targetCanvas, i = r.getContext("2d");
		if (!i) return;
		i.translate(0, r.height), i.scale(1, -1);
		let a = n.height - r.height;
		i.drawImage(n, 0, a, r.width, r.height, 0, 0, r.width, r.height);
	}
	copyGLTo2DPutImageData(e, t) {
		let n = t.targetCanvas.getContext("2d"), r = t.destinationWidth, i = t.destinationHeight, a = r * i * 4;
		if (!n) return;
		let o = new Uint8Array(this.imageBuffer, 0, a), s = new Uint8ClampedArray(this.imageBuffer, 0, a);
		e.readPixels(0, 0, r, i, e.RGBA, e.UNSIGNED_BYTE, o);
		let c = new ImageData(s, r, i);
		n.putImageData(c, 0, 0);
	}
	captureGPUInfo() {
		if (this.gpuInfo) return this.gpuInfo;
		let e = this.gl, t = {
			renderer: "",
			vendor: ""
		};
		if (!e) return t;
		let n = e.getExtension("WEBGL_debug_renderer_info");
		if (n) {
			let r = e.getParameter(n.UNMASKED_RENDERER_WEBGL), i = e.getParameter(n.UNMASKED_VENDOR_WEBGL);
			r && (t.renderer = r.toLowerCase()), i && (t.vendor = i.toLowerCase());
		}
		return this.gpuInfo = t, t;
	}
}, hc;
function gc() {
	let { WebGLProbe: e } = Ie();
	return e.queryWebGL(kt()), R.enableGLFiltering && e.isSupported(R.textureSize) ? new mc({ tileSize: R.textureSize }) : new pc();
}
function _c(e = !0) {
	return !hc && e && (hc = gc()), hc;
}
var vc = ["cropX", "cropY"], Q = class e extends Y {
	static getDefaults() {
		return {
			...super.getDefaults(),
			...e.ownDefaults
		};
	}
	constructor(t, n) {
		super(), L(this, "_lastScaleX", 1), L(this, "_lastScaleY", 1), L(this, "_filterScalingX", 1), L(this, "_filterScalingY", 1), this.filters = [], Object.assign(this, e.ownDefaults), this.setOptions(n), this.cacheKey = `texture${Ot()}`, this.setElement(typeof t == "string" ? (this.canvas && ln(this.canvas.getElement()) || Le()).getElementById(t) : t, n);
	}
	getElement() {
		return this._element;
	}
	setElement(e, t = {}) {
		this.removeTexture(this.cacheKey), this.removeTexture(`${this.cacheKey}_filtered`), this._element = e, this._originalElement = e, this._setWidthHeight(t), this.filters.length !== 0 && this.applyFilters(), this.resizeFilter && this.applyResizeFilters();
	}
	removeTexture(e) {
		let t = _c(!1);
		t instanceof mc && t.evictCachesForKey(e);
	}
	dispose() {
		super.dispose(), this.removeTexture(this.cacheKey), this.removeTexture(`${this.cacheKey}_filtered`), this._cacheContext = null, [
			"_originalElement",
			"_element",
			"_filteredEl",
			"_cacheCanvas"
		].forEach((e) => {
			let t = this[e];
			t && Ie().dispose(t), this[e] = void 0;
		});
	}
	getCrossOrigin() {
		return this._originalElement && (this._originalElement.crossOrigin || null);
	}
	getOriginalSize() {
		let e = this.getElement();
		return e ? {
			width: e.naturalWidth || e.width,
			height: e.naturalHeight || e.height
		} : {
			width: 0,
			height: 0
		};
	}
	_stroke(e) {
		if (!this.stroke || this.strokeWidth === 0) return;
		let t = this.width / 2, n = this.height / 2;
		e.beginPath(), e.moveTo(-t, -n), e.lineTo(t, -n), e.lineTo(t, n), e.lineTo(-t, n), e.lineTo(-t, -n), e.closePath();
	}
	toObject(e = []) {
		let t = [];
		return this.filters.forEach((e) => {
			e && t.push(e.toObject());
		}), {
			...super.toObject([...vc, ...e]),
			src: this.getSrc(),
			crossOrigin: this.getCrossOrigin(),
			filters: t,
			...this.resizeFilter ? { resizeFilter: this.resizeFilter.toObject() } : {}
		};
	}
	hasCrop() {
		return !!this.cropX || !!this.cropY || this.width < this._element.width || this.height < this._element.height;
	}
	_toSVG() {
		let e = [], t = this._element, n = -this.width / 2, r = -this.height / 2, i = [], a = [], o = "", s = "";
		if (!t) return [];
		if (this.hasCrop()) {
			let e = Ot();
			i.push("<clipPath id=\"imageCrop_" + e + "\">\n", "	<rect x=\"" + n + "\" y=\"" + r + "\" width=\"" + q(this.width) + "\" height=\"" + q(this.height) + "\" />\n", "</clipPath>\n"), o = " clip-path=\"url(#imageCrop_" + e + ")\" ";
		}
		if (this.imageSmoothing || (s = " image-rendering=\"optimizeSpeed\""), e.push("	<image ", "COMMON_PARTS", `xlink:href="${q(this.getSrc(!0))}" x="${n - this.cropX}" y="${r - this.cropY}" width="${t.width || t.naturalWidth}" height="${t.height || t.naturalHeight}"${s}${o}></image>
`), this.stroke || this.strokeDashArray) {
			let e = this.fill;
			this.fill = null, a = [`	<rect x="${n}" y="${r}" width="${q(this.width)}" height="${q(this.height)}" style="${this.getSvgStyles()}" />
`], this.fill = e;
		}
		return i = this.paintFirst === "fill" ? i.concat(e, a) : i.concat(a, e), i;
	}
	getSrc(e) {
		let t = e ? this._element : this._originalElement;
		return t ? t.toDataURL ? t.toDataURL() : this.srcFromAttribute ? t.getAttribute("src") || "" : t.src : this.src || "";
	}
	getSvgSrc(e) {
		return this.getSrc(e);
	}
	setSrc(e, { crossOrigin: t, signal: n } = {}) {
		return Zt(e, {
			crossOrigin: t,
			signal: n
		}).then((e) => {
			t !== void 0 && this.set({ crossOrigin: t }), this.setElement(e);
		});
	}
	toString() {
		return `#<Image: { src: "${this.getSrc()}" }>`;
	}
	applyResizeFilters() {
		let e = this.resizeFilter, t = this.minimumScaleTrigger, n = this.getTotalObjectScaling(), r = n.x, i = n.y, a = this._filteredEl || this._originalElement;
		if (this.group && this.set("dirty", !0), !e || r > t && i > t) return this._element = a, this._filterScalingX = 1, this._filterScalingY = 1, this._lastScaleX = r, void (this._lastScaleY = i);
		let o = Mt(a), { width: s, height: c } = a;
		this._element = o, this._lastScaleX = e.scaleX = r, this._lastScaleY = e.scaleY = i, _c().applyFilters([e], a, s, c, this._element), this._filterScalingX = o.width / this._originalElement.width, this._filterScalingY = o.height / this._originalElement.height;
	}
	applyFilters(e = this.filters || []) {
		if (e = e.filter((e) => e && !e.isNeutralState()), this.set("dirty", !0), this.removeTexture(`${this.cacheKey}_filtered`), e.length === 0) return this._element = this._originalElement, this._filteredEl = void 0, this._filterScalingX = 1, void (this._filterScalingY = 1);
		let t = this._originalElement, n = t.naturalWidth || t.width, r = t.naturalHeight || t.height;
		if (this._element === this._originalElement) {
			let e = Mt({
				width: n,
				height: r
			});
			this._element = e, this._filteredEl = e;
		} else this._filteredEl && (this._element = this._filteredEl, this._filteredEl.getContext("2d").clearRect(0, 0, n, r), this._lastScaleX = 1, this._lastScaleY = 1);
		_c().applyFilters(e, this._originalElement, n, r, this._element, this.cacheKey), this._originalElement.width === this._element.width && this._originalElement.height === this._element.height || (this._filterScalingX = this._element.width / this._originalElement.width, this._filterScalingY = this._element.height / this._originalElement.height);
	}
	_render(e) {
		e.imageSmoothingEnabled = this.imageSmoothing, !0 !== this.isMoving && this.resizeFilter && this._needsResize() && this.applyResizeFilters(), this._stroke(e), this._renderPaintInOrder(e);
	}
	drawCacheOnCanvas(e) {
		e.imageSmoothingEnabled = this.imageSmoothing, super.drawCacheOnCanvas(e);
	}
	shouldCache() {
		return this.needsItsOwnCache();
	}
	_renderFill(e) {
		let t = this._element;
		if (!t) return;
		let n = this._filterScalingX, r = this._filterScalingY, i = this.width, a = this.height, o = Math.max(this.cropX, 0), s = Math.max(this.cropY, 0), c = t.naturalWidth || t.width, l = t.naturalHeight || t.height, u = o * n, d = s * r, f = Math.min(i * n, c - u), p = Math.min(a * r, l - d), m = -i / 2, h = -a / 2, g = Math.min(i, c / n - o), _ = Math.min(a, l / r - s);
		t && e.drawImage(t, u, d, f, p, m, h, g, _);
	}
	_needsResize() {
		let e = this.getTotalObjectScaling();
		return e.x !== this._lastScaleX || e.y !== this._lastScaleY;
	}
	_resetWidthHeight() {
		this.set(this.getOriginalSize());
	}
	_setWidthHeight({ width: e, height: t } = {}) {
		let n = this.getOriginalSize();
		this.width = e || n.width, this.height = t || n.height;
	}
	parsePreserveAspectRatioAttribute() {
		let e = vr(this.preserveAspectRatio || ""), t = this.width, n = this.height, r = {
			width: t,
			height: n
		}, i, a = this._element.width, o = this._element.height, s = 1, c = 1, l = 0, u = 0, d = 0, f = 0;
		return !e || e.alignX === "none" && e.alignY === "none" ? (s = t / a, c = n / o) : (e.meetOrSlice === "meet" && (s = c = fo(this._element, r), i = (t - a * s) / 2, e.alignX === "Min" && (l = -i), e.alignX === "Max" && (l = i), i = (n - o * c) / 2, e.alignY === "Min" && (u = -i), e.alignY === "Max" && (u = i)), e.meetOrSlice === "slice" && (s = c = po(this._element, r), i = a - t / s, e.alignX === "Mid" && (d = i / 2), e.alignX === "Max" && (d = i), i = o - n / c, e.alignY === "Mid" && (f = i / 2), e.alignY === "Max" && (f = i), a = t / s, o = n / c)), {
			width: a,
			height: o,
			scaleX: s,
			scaleY: c,
			offsetLeft: l,
			offsetTop: u,
			cropX: d,
			cropY: f
		};
	}
	static fromObject({ filters: e, resizeFilter: t, src: n, crossOrigin: r, type: i, ...a }, o) {
		return Promise.all([
			Zt(n, {
				...o,
				crossOrigin: r
			}),
			e && Qt(e, o),
			t ? Qt([t], o) : [],
			$t(a, o)
		]).then(([e, t = [], [r], i = {}]) => new this(e, {
			...a,
			src: n,
			filters: t,
			resizeFilter: r,
			...i
		}));
	}
	static fromURL(e, { crossOrigin: t = null, signal: n } = {}, r) {
		return Zt(e, {
			crossOrigin: t,
			signal: n
		}).then((e) => new this(e, r));
	}
	static async fromElement(e, t = {}, n) {
		let r = Qa(e, this.ATTRIBUTE_NAMES, n);
		return this.fromURL(r["xlink:href"] || r.href, t, r).catch((e) => (ke("log", "Unable to parse Image", e), null));
	}
};
L(Q, "type", "Image"), L(Q, "cacheProperties", [...Ur, ...vc]), L(Q, "ownDefaults", {
	strokeWidth: 0,
	srcFromAttribute: !1,
	minimumScaleTrigger: .5,
	cropX: 0,
	cropY: 0,
	imageSmoothing: !0
}), L(Q, "ATTRIBUTE_NAMES", [
	...Aa,
	"x",
	"y",
	"width",
	"height",
	"preserveAspectRatio",
	"xlink:href",
	"href",
	"crossOrigin",
	"image-rendering"
]), V.setClass(Q), V.setSVGClass(Q), xr([
	"pattern",
	"defs",
	"symbol",
	"metadata",
	"clipPath",
	"mask",
	"desc"
]);
var yc = (e) => e.webgl !== void 0, bc = "precision highp float", xc = `
    ${bc};
    varying vec2 vTexCoord;
    uniform sampler2D uTexture;
    void main() {
      gl_FragColor = texture2D(uTexture, vTexCoord);
    }`, Sc = new RegExp(bc, "g"), $ = class {
	get type() {
		return this.constructor.type;
	}
	constructor({ type: e, ...t } = {}) {
		Object.assign(this, this.constructor.defaults, t);
	}
	getFragmentSource() {
		return xc;
	}
	getVertexSource() {
		return "\n    attribute vec2 aPosition;\n    varying vec2 vTexCoord;\n    void main() {\n      vTexCoord = aPosition;\n      gl_Position = vec4(aPosition * 2.0 - 1.0, 0.0, 1.0);\n    }";
	}
	createProgram(e, t = this.getFragmentSource(), n = this.getVertexSource()) {
		let { WebGLProbe: { GLPrecision: r = "highp" } } = Ie();
		r !== "highp" && (t = t.replace(Sc, bc.replace("highp", r)));
		let i = e.createShader(e.VERTEX_SHADER), a = e.createShader(e.FRAGMENT_SHADER), o = e.createProgram();
		if (!i || !a || !o) throw new Ae("Vertex, fragment shader or program creation error");
		if (e.shaderSource(i, n), e.compileShader(i), !e.getShaderParameter(i, e.COMPILE_STATUS)) throw new Ae(`Vertex shader compile error for ${this.type}: ${e.getShaderInfoLog(i)}`);
		if (e.shaderSource(a, t), e.compileShader(a), !e.getShaderParameter(a, e.COMPILE_STATUS)) throw new Ae(`Fragment shader compile error for ${this.type}: ${e.getShaderInfoLog(a)}`);
		if (e.attachShader(o, i), e.attachShader(o, a), e.linkProgram(o), !e.getProgramParameter(o, e.LINK_STATUS)) throw new Ae(`Shader link error for "${this.type}" ${e.getProgramInfoLog(o)}`);
		let s = this.getUniformLocations(e, o) || {};
		return s.uStepW = e.getUniformLocation(o, "uStepW"), s.uStepH = e.getUniformLocation(o, "uStepH"), {
			program: o,
			attributeLocations: this.getAttributeLocations(e, o),
			uniformLocations: s
		};
	}
	getAttributeLocations(e, t) {
		return { aPosition: e.getAttribLocation(t, "aPosition") };
	}
	getUniformLocations(e, t) {
		let n = this.constructor.uniformLocations, r = {};
		for (let i = 0; i < n.length; i++) r[n[i]] = e.getUniformLocation(t, n[i]);
		return r;
	}
	sendAttributeData(e, t, n) {
		let r = t.aPosition, i = e.createBuffer();
		e.bindBuffer(e.ARRAY_BUFFER, i), e.enableVertexAttribArray(r), e.vertexAttribPointer(r, 2, e.FLOAT, !1, 0, 0), e.bufferData(e.ARRAY_BUFFER, n, e.STATIC_DRAW);
	}
	_setupFrameBuffer(e) {
		let t = e.context;
		if (e.passes > 1) {
			let n = e.destinationWidth, r = e.destinationHeight;
			e.sourceWidth === n && e.sourceHeight === r || (t.deleteTexture(e.targetTexture), e.targetTexture = e.filterBackend.createTexture(t, n, r)), t.framebufferTexture2D(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, e.targetTexture, 0);
		} else t.bindFramebuffer(t.FRAMEBUFFER, null), t.finish();
	}
	_swapTextures(e) {
		e.passes--, e.pass++;
		let t = e.targetTexture;
		e.targetTexture = e.sourceTexture, e.sourceTexture = t;
	}
	isNeutralState(e) {
		return !1;
	}
	applyTo(e) {
		yc(e) ? (this._setupFrameBuffer(e), this.applyToWebGL(e), this._swapTextures(e)) : this.applyTo2d(e);
	}
	applyTo2d(e) {}
	getCacheKey() {
		return this.type;
	}
	retrieveShader(e) {
		let t = this.getCacheKey();
		return e.programCache[t] || (e.programCache[t] = this.createProgram(e.context)), e.programCache[t];
	}
	applyToWebGL(e) {
		let t = e.context, n = this.retrieveShader(e);
		e.pass === 0 && e.originalTexture ? t.bindTexture(t.TEXTURE_2D, e.originalTexture) : t.bindTexture(t.TEXTURE_2D, e.sourceTexture), t.useProgram(n.program), this.sendAttributeData(t, n.attributeLocations, e.aPosition), t.uniform1f(n.uniformLocations.uStepW, 1 / e.sourceWidth), t.uniform1f(n.uniformLocations.uStepH, 1 / e.sourceHeight), this.sendUniformData(t, n.uniformLocations), t.viewport(0, 0, e.destinationWidth, e.destinationHeight), t.drawArrays(t.TRIANGLE_STRIP, 0, 4);
	}
	bindAdditionalTexture(e, t, n) {
		e.activeTexture(n), e.bindTexture(e.TEXTURE_2D, t), e.activeTexture(e.TEXTURE0);
	}
	unbindAdditionalTexture(e, t) {
		e.activeTexture(t), e.bindTexture(e.TEXTURE_2D, null), e.activeTexture(e.TEXTURE0);
	}
	sendUniformData(e, t) {}
	createHelpLayer(e) {
		if (!e.helpLayer) {
			let { sourceWidth: t, sourceHeight: n } = e;
			e.helpLayer = Mt({
				width: t,
				height: n
			});
		}
	}
	toObject() {
		let e = Object.keys(this.constructor.defaults || {});
		return {
			type: this.type,
			...e.reduce((e, t) => (e[t] = this[t], e), {})
		};
	}
	toJSON() {
		return this.toObject();
	}
	static async fromObject({ type: e, ...t }, n) {
		return new this(t);
	}
};
L($, "type", "BaseFilter"), L($, "uniformLocations", []);
var Cc = {
	multiply: "gl_FragColor.rgb *= uColor.rgb;\n",
	screen: "gl_FragColor.rgb = 1.0 - (1.0 - gl_FragColor.rgb) * (1.0 - uColor.rgb);\n",
	add: "gl_FragColor.rgb += uColor.rgb;\n",
	difference: "gl_FragColor.rgb = abs(gl_FragColor.rgb - uColor.rgb);\n",
	subtract: "gl_FragColor.rgb -= uColor.rgb;\n",
	lighten: "gl_FragColor.rgb = max(gl_FragColor.rgb, uColor.rgb);\n",
	darken: "gl_FragColor.rgb = min(gl_FragColor.rgb, uColor.rgb);\n",
	exclusion: "gl_FragColor.rgb += uColor.rgb - 2.0 * (uColor.rgb * gl_FragColor.rgb);\n",
	overlay: "\n    if (uColor.r < 0.5) {\n      gl_FragColor.r *= 2.0 * uColor.r;\n    } else {\n      gl_FragColor.r = 1.0 - 2.0 * (1.0 - gl_FragColor.r) * (1.0 - uColor.r);\n    }\n    if (uColor.g < 0.5) {\n      gl_FragColor.g *= 2.0 * uColor.g;\n    } else {\n      gl_FragColor.g = 1.0 - 2.0 * (1.0 - gl_FragColor.g) * (1.0 - uColor.g);\n    }\n    if (uColor.b < 0.5) {\n      gl_FragColor.b *= 2.0 * uColor.b;\n    } else {\n      gl_FragColor.b = 1.0 - 2.0 * (1.0 - gl_FragColor.b) * (1.0 - uColor.b);\n    }\n    ",
	tint: "\n    gl_FragColor.rgb *= (1.0 - uColor.a);\n    gl_FragColor.rgb += uColor.rgb;\n    "
}, wc = class extends $ {
	getCacheKey() {
		return `${this.type}_${this.mode}`;
	}
	getFragmentSource() {
		return `
      precision highp float;
      uniform sampler2D uTexture;
      uniform vec4 uColor;
      varying vec2 vTexCoord;
      void main() {
        vec4 color = texture2D(uTexture, vTexCoord);
        gl_FragColor = color;
        if (color.a > 0.0) {
          ${Cc[this.mode]}
        }
      }
      `;
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = new hr(this.color).getSource(), n = this.alpha, r = t[0] * n, i = t[1] * n, a = t[2] * n, o = 1 - n;
		for (let t = 0; t < e.length; t += 4) {
			let n = e[t], s = e[t + 1], c = e[t + 2], l, u, d;
			switch (this.mode) {
				case "multiply":
					l = n * r / 255, u = s * i / 255, d = c * a / 255;
					break;
				case "screen":
					l = 255 - (255 - n) * (255 - r) / 255, u = 255 - (255 - s) * (255 - i) / 255, d = 255 - (255 - c) * (255 - a) / 255;
					break;
				case "add":
					l = n + r, u = s + i, d = c + a;
					break;
				case "difference":
					l = Math.abs(n - r), u = Math.abs(s - i), d = Math.abs(c - a);
					break;
				case "subtract":
					l = n - r, u = s - i, d = c - a;
					break;
				case "darken":
					l = Math.min(n, r), u = Math.min(s, i), d = Math.min(c, a);
					break;
				case "lighten":
					l = Math.max(n, r), u = Math.max(s, i), d = Math.max(c, a);
					break;
				case "overlay":
					l = r < 128 ? 2 * n * r / 255 : 255 - 2 * (255 - n) * (255 - r) / 255, u = i < 128 ? 2 * s * i / 255 : 255 - 2 * (255 - s) * (255 - i) / 255, d = a < 128 ? 2 * c * a / 255 : 255 - 2 * (255 - c) * (255 - a) / 255;
					break;
				case "exclusion":
					l = r + n - 2 * r * n / 255, u = i + s - 2 * i * s / 255, d = a + c - 2 * a * c / 255;
					break;
				case "tint": l = r + n * o, u = i + s * o, d = a + c * o;
			}
			e[t] = l, e[t + 1] = u, e[t + 2] = d;
		}
	}
	sendUniformData(e, t) {
		let n = new hr(this.color).getSource();
		n[0] = this.alpha * n[0] / 255, n[1] = this.alpha * n[1] / 255, n[2] = this.alpha * n[2] / 255, n[3] = this.alpha, e.uniform4fv(t.uColor, n);
	}
};
L(wc, "defaults", {
	color: "#F95C63",
	mode: "multiply",
	alpha: 1
}), L(wc, "type", "BlendColor"), L(wc, "uniformLocations", ["uColor"]), V.setClass(wc);
var Tc = {
	multiply: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform sampler2D uImage;\n    uniform vec4 uColor;\n    varying vec2 vTexCoord;\n    varying vec2 vTexCoord2;\n    void main() {\n      vec4 color = texture2D(uTexture, vTexCoord);\n      vec4 color2 = texture2D(uImage, vTexCoord2);\n      color.rgba *= color2.rgba;\n      gl_FragColor = color;\n    }\n    ",
	mask: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform sampler2D uImage;\n    uniform vec4 uColor;\n    varying vec2 vTexCoord;\n    varying vec2 vTexCoord2;\n    void main() {\n      vec4 color = texture2D(uTexture, vTexCoord);\n      vec4 color2 = texture2D(uImage, vTexCoord2);\n      color.a = color2.a;\n      gl_FragColor = color;\n    }\n    "
}, Ec = class extends $ {
	getCacheKey() {
		return `${this.type}_${this.mode}`;
	}
	getFragmentSource() {
		return Tc[this.mode];
	}
	getVertexSource() {
		return "\n    attribute vec2 aPosition;\n    varying vec2 vTexCoord;\n    varying vec2 vTexCoord2;\n    uniform mat3 uTransformMatrix;\n    void main() {\n      vTexCoord = aPosition;\n      vTexCoord2 = (uTransformMatrix * vec3(aPosition, 1.0)).xy;\n      gl_Position = vec4(aPosition * 2.0 - 1.0, 0.0, 1.0);\n    }\n    ";
	}
	applyToWebGL(e) {
		let t = e.context, n = this.createTexture(e.filterBackend, this.image);
		this.bindAdditionalTexture(t, n, t.TEXTURE1), super.applyToWebGL(e), this.unbindAdditionalTexture(t, t.TEXTURE1);
	}
	createTexture(e, t) {
		return e.getCachedTexture(t.cacheKey, t.getElement());
	}
	calculateMatrix() {
		let e = this.image, { width: t, height: n } = e.getElement();
		return [
			1 / e.scaleX,
			0,
			0,
			0,
			1 / e.scaleY,
			0,
			-e.left / t,
			-e.top / n,
			1
		];
	}
	applyTo2d({ imageData: { data: e, width: t, height: n }, filterBackend: { resources: r } }) {
		let i = this.image;
		r.blendImage ||= kt();
		let a = r.blendImage, o = a.getContext("2d");
		a.width !== t || a.height !== n ? (a.width = t, a.height = n) : o.clearRect(0, 0, t, n), o.setTransform(i.scaleX, 0, 0, i.scaleY, i.left, i.top), o.drawImage(i.getElement(), 0, 0, t, n);
		let s = o.getImageData(0, 0, t, n).data;
		for (let t = 0; t < e.length; t += 4) {
			let n = e[t], r = e[t + 1], i = e[t + 2], a = e[t + 3], o = s[t], c = s[t + 1], l = s[t + 2], u = s[t + 3];
			switch (this.mode) {
				case "multiply":
					e[t] = n * o / 255, e[t + 1] = r * c / 255, e[t + 2] = i * l / 255, e[t + 3] = a * u / 255;
					break;
				case "mask": e[t + 3] = u;
			}
		}
	}
	sendUniformData(e, t) {
		let n = this.calculateMatrix();
		e.uniform1i(t.uImage, 1), e.uniformMatrix3fv(t.uTransformMatrix, !1, n);
	}
	toObject() {
		return {
			...super.toObject(),
			image: this.image && this.image.toObject()
		};
	}
	static async fromObject({ type: e, image: t, ...n }, r) {
		return Q.fromObject(t, r).then((e) => new this({
			...n,
			image: e
		}));
	}
};
L(Ec, "type", "BlendImage"), L(Ec, "defaults", {
	mode: "multiply",
	alpha: 1
}), L(Ec, "uniformLocations", ["uTransformMatrix", "uImage"]), V.setClass(Ec);
var Dc = class extends $ {
	getFragmentSource() {
		return "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform vec2 uDelta;\n    varying vec2 vTexCoord;\n    const float nSamples = 15.0;\n    vec3 v3offset = vec3(12.9898, 78.233, 151.7182);\n    float random(vec3 scale) {\n      /* use the fragment position for a different seed per-pixel */\n      return fract(sin(dot(gl_FragCoord.xyz, scale)) * 43758.5453);\n    }\n    void main() {\n      vec4 color = vec4(0.0);\n      float totalC = 0.0;\n      float totalA = 0.0;\n      float offset = random(v3offset);\n      for (float t = -nSamples; t <= nSamples; t++) {\n        float percent = (t + offset - 0.5) / nSamples;\n        vec4 sample = texture2D(uTexture, vTexCoord + uDelta * percent);\n        float weight = 1.0 - abs(percent);\n        float alpha = weight * sample.a;\n        color.rgb += sample.rgb * alpha;\n        color.a += alpha;\n        totalA += weight;\n        totalC += alpha;\n      }\n      gl_FragColor.rgb = color.rgb / totalC;\n      gl_FragColor.a = color.a / totalA;\n    }\n  ";
	}
	applyTo(e) {
		yc(e) ? (this.aspectRatio = e.sourceWidth / e.sourceHeight, e.passes++, this._setupFrameBuffer(e), this.horizontal = !0, this.applyToWebGL(e), this._swapTextures(e), this._setupFrameBuffer(e), this.horizontal = !1, this.applyToWebGL(e), this._swapTextures(e)) : this.applyTo2d(e);
	}
	applyTo2d({ imageData: { data: e, width: t, height: n } }) {
		this.aspectRatio = t / n, this.horizontal = !0;
		let r = this.getBlurValue() * t, i = new Uint8ClampedArray(e), a = 4 * t;
		for (let t = 0; t < e.length; t += 4) {
			let n = 0, o = 0, s = 0, c = 0, l = 0, u = t - t % a, d = u + a;
			for (let i = -14; i < 15; i++) {
				let a = i / 15, f = 4 * Math.floor(r * a), p = 1 - Math.abs(a), m = t + f;
				m < u ? m = u : m > d && (m = d);
				let h = e[m + 3] * p;
				n += e[m] * h, o += e[m + 1] * h, s += e[m + 2] * h, c += h, l += p;
			}
			i[t] = n / c, i[t + 1] = o / c, i[t + 2] = s / c, i[t + 3] = c / l;
		}
		this.horizontal = !1, r = this.getBlurValue() * n;
		for (let t = 0; t < i.length; t += 4) {
			let n = 0, o = 0, s = 0, c = 0, l = 0, u = t % a, d = i.length - a + u;
			for (let e = -14; e < 15; e++) {
				let f = e / 15, p = Math.floor(r * f) * a, m = 1 - Math.abs(f), h = t + p;
				h < u ? h = u : h > d && (h = d);
				let g = i[h + 3] * m;
				n += i[h] * g, o += i[h + 1] * g, s += i[h + 2] * g, c += g, l += m;
			}
			e[t] = n / c, e[t + 1] = o / c, e[t + 2] = s / c, e[t + 3] = c / l;
		}
	}
	sendUniformData(e, t) {
		let n = this.chooseRightDelta();
		e.uniform2fv(t.uDelta, n);
	}
	isNeutralState() {
		return this.blur === 0;
	}
	getBlurValue() {
		let e = 1, { horizontal: t, aspectRatio: n } = this;
		return t ? n > 1 && (e = 1 / n) : n < 1 && (e = n), e * this.blur * .12;
	}
	chooseRightDelta() {
		let e = this.getBlurValue();
		return this.horizontal ? [e, 0] : [0, e];
	}
};
L(Dc, "type", "Blur"), L(Dc, "defaults", { blur: 0 }), L(Dc, "uniformLocations", ["uDelta"]), V.setClass(Dc);
var Oc = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform float uBrightness;\n  varying vec2 vTexCoord;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    color.rgb += uBrightness;\n    gl_FragColor = color;\n  }\n";
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = Math.round(255 * this.brightness);
		for (let n = 0; n < e.length; n += 4) e[n] += t, e[n + 1] += t, e[n + 2] += t;
	}
	isNeutralState() {
		return this.brightness === 0;
	}
	sendUniformData(e, t) {
		e.uniform1f(t.uBrightness, this.brightness);
	}
};
L(Oc, "type", "Brightness"), L(Oc, "defaults", { brightness: 0 }), L(Oc, "uniformLocations", ["uBrightness"]), V.setClass(Oc);
var kc = {
	matrix: [
		1,
		0,
		0,
		0,
		0,
		0,
		1,
		0,
		0,
		0,
		0,
		0,
		1,
		0,
		0,
		0,
		0,
		0,
		1,
		0
	],
	colorsOnly: !0
}, Ac = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  varying vec2 vTexCoord;\n  uniform mat4 uColorMatrix;\n  uniform vec4 uConstants;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    color *= uColorMatrix;\n    color += uConstants;\n    gl_FragColor = color;\n  }";
	}
	applyTo2d(e) {
		let t = e.imageData.data, n = this.matrix, r = this.colorsOnly;
		for (let e = 0; e < t.length; e += 4) {
			let i = t[e], a = t[e + 1], o = t[e + 2];
			if (t[e] = i * n[0] + a * n[1] + o * n[2] + 255 * n[4], t[e + 1] = i * n[5] + a * n[6] + o * n[7] + 255 * n[9], t[e + 2] = i * n[10] + a * n[11] + o * n[12] + 255 * n[14], !r) {
				let r = t[e + 3];
				t[e] += r * n[3], t[e + 1] += r * n[8], t[e + 2] += r * n[13], t[e + 3] = i * n[15] + a * n[16] + o * n[17] + r * n[18] + 255 * n[19];
			}
		}
	}
	sendUniformData(e, t) {
		let n = this.matrix, r = [
			n[0],
			n[1],
			n[2],
			n[3],
			n[5],
			n[6],
			n[7],
			n[8],
			n[10],
			n[11],
			n[12],
			n[13],
			n[15],
			n[16],
			n[17],
			n[18]
		], i = [
			n[4],
			n[9],
			n[14],
			n[19]
		];
		e.uniformMatrix4fv(t.uColorMatrix, !1, r), e.uniform4fv(t.uConstants, i);
	}
	toObject() {
		return {
			...super.toObject(),
			matrix: [...this.matrix]
		};
	}
};
function jc(e, t) {
	var n;
	let r = (L(n = class extends Ac {
		toObject() {
			return {
				type: this.type,
				colorsOnly: this.colorsOnly
			};
		}
	}, "type", e), L(n, "defaults", {
		colorsOnly: !1,
		matrix: t
	}), n);
	return V.setClass(r, e), r;
}
L(Ac, "type", "ColorMatrix"), L(Ac, "defaults", kc), L(Ac, "uniformLocations", ["uColorMatrix", "uConstants"]), V.setClass(Ac);
var Mc = jc("Brownie", [
	.5997,
	.34553,
	-.27082,
	0,
	.186,
	-.0377,
	.86095,
	.15059,
	0,
	-.1449,
	.24113,
	-.07441,
	.44972,
	0,
	-.02965,
	0,
	0,
	0,
	1,
	0
]), Nc = jc("Vintage", [
	.62793,
	.32021,
	-.03965,
	0,
	.03784,
	.02578,
	.64411,
	.03259,
	0,
	.02926,
	.0466,
	-.08512,
	.52416,
	0,
	.02023,
	0,
	0,
	0,
	1,
	0
]), Pc = jc("Kodachrome", [
	1.12855,
	-.39673,
	-.03992,
	0,
	.24991,
	-.16404,
	1.08352,
	-.05498,
	0,
	.09698,
	-.16786,
	-.56034,
	1.60148,
	0,
	.13972,
	0,
	0,
	0,
	1,
	0
]), Fc = jc("Technicolor", [
	1.91252,
	-.85453,
	-.09155,
	0,
	.04624,
	-.30878,
	1.76589,
	-.10601,
	0,
	-.27589,
	-.2311,
	-.75018,
	1.84759,
	0,
	.12137,
	0,
	0,
	0,
	1,
	0
]), Ic = jc("Polaroid", [
	1.438,
	-.062,
	-.062,
	0,
	0,
	-.122,
	1.378,
	-.122,
	0,
	0,
	-.016,
	-.016,
	1.483,
	0,
	0,
	0,
	0,
	0,
	1,
	0
]), Lc = jc("Sepia", [
	.393,
	.769,
	.189,
	0,
	0,
	.349,
	.686,
	.168,
	0,
	0,
	.272,
	.534,
	.131,
	0,
	0,
	0,
	0,
	0,
	1,
	0
]), Rc = jc("BlackWhite", [
	1.5,
	1.5,
	1.5,
	0,
	-1,
	1.5,
	1.5,
	1.5,
	0,
	-1,
	1.5,
	1.5,
	1.5,
	0,
	-1,
	0,
	0,
	0,
	1,
	0
]), zc = class extends $ {
	constructor(e = {}) {
		super(e), this.subFilters = e.subFilters || [];
	}
	applyTo(e) {
		yc(e) && (e.passes += this.subFilters.length - 1), this.subFilters.forEach((t) => {
			t.applyTo(e);
		});
	}
	toObject() {
		return {
			type: this.type,
			subFilters: this.subFilters.map((e) => e.toObject())
		};
	}
	isNeutralState() {
		return !this.subFilters.some((e) => !e.isNeutralState());
	}
	static fromObject(e, t) {
		return Promise.all((e.subFilters || []).map((e) => V.getClass(e.type).fromObject(e, t))).then((e) => new this({ subFilters: e }));
	}
};
L(zc, "type", "Composed"), V.setClass(zc);
var Bc = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform float uContrast;\n  varying vec2 vTexCoord;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    float contrastF = 1.015 * (uContrast + 1.0) / (1.0 * (1.015 - uContrast));\n    color.rgb = contrastF * (color.rgb - 0.5) + 0.5;\n    gl_FragColor = color;\n  }";
	}
	isNeutralState() {
		return this.contrast === 0;
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = Math.floor(255 * this.contrast), n = 259 * (t + 255) / (255 * (259 - t));
		for (let t = 0; t < e.length; t += 4) e[t] = n * (e[t] - 128) + 128, e[t + 1] = n * (e[t + 1] - 128) + 128, e[t + 2] = n * (e[t + 2] - 128) + 128;
	}
	sendUniformData(e, t) {
		e.uniform1f(t.uContrast, this.contrast);
	}
};
L(Bc, "type", "Contrast"), L(Bc, "defaults", { contrast: 0 }), L(Bc, "uniformLocations", ["uContrast"]), V.setClass(Bc);
var Vc = {
	Convolute_3_1: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[9];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 0);\n      for (float h = 0.0; h < 3.0; h+=1.0) {\n        for (float w = 0.0; w < 3.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 1), uStepH * (h - 1));\n          color += texture2D(uTexture, vTexCoord + matrixPos) * uMatrix[int(h * 3.0 + w)];\n        }\n      }\n      gl_FragColor = color;\n    }\n    ",
	Convolute_3_0: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[9];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 1);\n      for (float h = 0.0; h < 3.0; h+=1.0) {\n        for (float w = 0.0; w < 3.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 1.0), uStepH * (h - 1.0));\n          color.rgb += texture2D(uTexture, vTexCoord + matrixPos).rgb * uMatrix[int(h * 3.0 + w)];\n        }\n      }\n      float alpha = texture2D(uTexture, vTexCoord).a;\n      gl_FragColor = color;\n      gl_FragColor.a = alpha;\n    }\n    ",
	Convolute_5_1: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[25];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 0);\n      for (float h = 0.0; h < 5.0; h+=1.0) {\n        for (float w = 0.0; w < 5.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 2.0), uStepH * (h - 2.0));\n          color += texture2D(uTexture, vTexCoord + matrixPos) * uMatrix[int(h * 5.0 + w)];\n        }\n      }\n      gl_FragColor = color;\n    }\n    ",
	Convolute_5_0: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[25];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 1);\n      for (float h = 0.0; h < 5.0; h+=1.0) {\n        for (float w = 0.0; w < 5.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 2.0), uStepH * (h - 2.0));\n          color.rgb += texture2D(uTexture, vTexCoord + matrixPos).rgb * uMatrix[int(h * 5.0 + w)];\n        }\n      }\n      float alpha = texture2D(uTexture, vTexCoord).a;\n      gl_FragColor = color;\n      gl_FragColor.a = alpha;\n    }\n    ",
	Convolute_7_1: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[49];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 0);\n      for (float h = 0.0; h < 7.0; h+=1.0) {\n        for (float w = 0.0; w < 7.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 3.0), uStepH * (h - 3.0));\n          color += texture2D(uTexture, vTexCoord + matrixPos) * uMatrix[int(h * 7.0 + w)];\n        }\n      }\n      gl_FragColor = color;\n    }\n    ",
	Convolute_7_0: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[49];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 1);\n      for (float h = 0.0; h < 7.0; h+=1.0) {\n        for (float w = 0.0; w < 7.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 3.0), uStepH * (h - 3.0));\n          color.rgb += texture2D(uTexture, vTexCoord + matrixPos).rgb * uMatrix[int(h * 7.0 + w)];\n        }\n      }\n      float alpha = texture2D(uTexture, vTexCoord).a;\n      gl_FragColor = color;\n      gl_FragColor.a = alpha;\n    }\n    ",
	Convolute_9_1: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[81];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 0);\n      for (float h = 0.0; h < 9.0; h+=1.0) {\n        for (float w = 0.0; w < 9.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 4.0), uStepH * (h - 4.0));\n          color += texture2D(uTexture, vTexCoord + matrixPos) * uMatrix[int(h * 9.0 + w)];\n        }\n      }\n      gl_FragColor = color;\n    }\n    ",
	Convolute_9_0: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform float uMatrix[81];\n    uniform float uStepW;\n    uniform float uStepH;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = vec4(0, 0, 0, 1);\n      for (float h = 0.0; h < 9.0; h+=1.0) {\n        for (float w = 0.0; w < 9.0; w+=1.0) {\n          vec2 matrixPos = vec2(uStepW * (w - 4.0), uStepH * (h - 4.0));\n          color.rgb += texture2D(uTexture, vTexCoord + matrixPos).rgb * uMatrix[int(h * 9.0 + w)];\n        }\n      }\n      float alpha = texture2D(uTexture, vTexCoord).a;\n      gl_FragColor = color;\n      gl_FragColor.a = alpha;\n    }\n    "
}, Hc = class extends $ {
	getCacheKey() {
		return `${this.type}_${Math.sqrt(this.matrix.length)}_${+!!this.opaque}`;
	}
	getFragmentSource() {
		return Vc[this.getCacheKey()];
	}
	applyTo2d(e) {
		let t = e.imageData, n = t.data, r = this.matrix, i = Math.round(Math.sqrt(r.length)), a = Math.floor(i / 2), o = t.width, s = t.height, c = e.ctx.createImageData(o, s), l = c.data, u = +!!this.opaque, d, f, p, m, h, g, _, v, y, b, x, S, C;
		for (x = 0; x < s; x++) for (b = 0; b < o; b++) {
			for (h = 4 * (x * o + b), d = 0, f = 0, p = 0, m = 0, C = 0; C < i; C++) for (S = 0; S < i; S++) _ = x + C - a, g = b + S - a, _ < 0 || _ >= s || g < 0 || g >= o || (v = 4 * (_ * o + g), y = r[C * i + S], d += n[v] * y, f += n[v + 1] * y, p += n[v + 2] * y, u || (m += n[v + 3] * y));
			l[h] = d, l[h + 1] = f, l[h + 2] = p, l[h + 3] = u ? n[h + 3] : m;
		}
		e.imageData = c;
	}
	sendUniformData(e, t) {
		e.uniform1fv(t.uMatrix, this.matrix);
	}
	toObject() {
		return {
			...super.toObject(),
			opaque: this.opaque,
			matrix: [...this.matrix]
		};
	}
};
L(Hc, "type", "Convolute"), L(Hc, "defaults", {
	opaque: !1,
	matrix: [
		0,
		0,
		0,
		0,
		1,
		0,
		0,
		0,
		0
	]
}), L(Hc, "uniformLocations", [
	"uMatrix",
	"uOpaque",
	"uHalfSize",
	"uSize"
]), V.setClass(Hc);
var Uc = "Gamma", Wc = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform vec3 uGamma;\n  varying vec2 vTexCoord;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    vec3 correction = (1.0 / uGamma);\n    color.r = pow(color.r, correction.r);\n    color.g = pow(color.g, correction.g);\n    color.b = pow(color.b, correction.b);\n    gl_FragColor = color;\n    gl_FragColor.rgb *= color.a;\n  }\n";
	}
	constructor(e = {}) {
		super(e), this.gamma = e.gamma || this.constructor.defaults.gamma.concat();
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = this.gamma, n = 1 / t[0], r = 1 / t[1], i = 1 / t[2];
		this.rgbValues ||= {
			r: /* @__PURE__ */ new Uint8Array(256),
			g: /* @__PURE__ */ new Uint8Array(256),
			b: /* @__PURE__ */ new Uint8Array(256)
		};
		let a = this.rgbValues;
		for (let e = 0; e < 256; e++) a.r[e] = 255 * (e / 255) ** n, a.g[e] = 255 * (e / 255) ** r, a.b[e] = 255 * (e / 255) ** i;
		for (let t = 0; t < e.length; t += 4) e[t] = a.r[e[t]], e[t + 1] = a.g[e[t + 1]], e[t + 2] = a.b[e[t + 2]];
	}
	sendUniformData(e, t) {
		e.uniform3fv(t.uGamma, this.gamma);
	}
	isNeutralState() {
		let { gamma: e } = this;
		return e[0] === 1 && e[1] === 1 && e[2] === 1;
	}
	toObject() {
		return {
			type: Uc,
			gamma: this.gamma.concat()
		};
	}
};
L(Wc, "type", Uc), L(Wc, "defaults", { gamma: [
	1,
	1,
	1
] }), L(Wc, "uniformLocations", ["uGamma"]), V.setClass(Wc);
var Gc = {
	average: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 color = texture2D(uTexture, vTexCoord);\n      float average = (color.r + color.b + color.g) / 3.0;\n      gl_FragColor = vec4(average, average, average, color.a);\n    }\n    ",
	lightness: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform int uMode;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 col = texture2D(uTexture, vTexCoord);\n      float average = (max(max(col.r, col.g),col.b) + min(min(col.r, col.g),col.b)) / 2.0;\n      gl_FragColor = vec4(average, average, average, col.a);\n    }\n    ",
	luminosity: "\n    precision highp float;\n    uniform sampler2D uTexture;\n    uniform int uMode;\n    varying vec2 vTexCoord;\n    void main() {\n      vec4 col = texture2D(uTexture, vTexCoord);\n      float average = 0.21 * col.r + 0.72 * col.g + 0.07 * col.b;\n      gl_FragColor = vec4(average, average, average, col.a);\n    }\n    "
}, Kc = class extends $ {
	applyTo2d({ imageData: { data: e } }) {
		for (let t, n = 0; n < e.length; n += 4) {
			let r = e[n], i = e[n + 1], a = e[n + 2];
			switch (this.mode) {
				case "average":
					t = (r + i + a) / 3;
					break;
				case "lightness":
					t = (Math.min(r, i, a) + Math.max(r, i, a)) / 2;
					break;
				case "luminosity": t = .21 * r + .72 * i + .07 * a;
			}
			e[n + 2] = e[n + 1] = e[n] = t;
		}
	}
	getCacheKey() {
		return `${this.type}_${this.mode}`;
	}
	getFragmentSource() {
		return Gc[this.mode];
	}
	sendUniformData(e, t) {
		e.uniform1i(t.uMode, 1);
	}
	isNeutralState() {
		return !1;
	}
};
L(Kc, "type", "Grayscale"), L(Kc, "defaults", { mode: "average" }), L(Kc, "uniformLocations", ["uMode"]), V.setClass(Kc);
var qc = {
	...kc,
	rotation: 0
}, Jc = class extends Ac {
	calculateMatrix() {
		let e = this.rotation * Math.PI, t = yt(e), n = bt(e), r = 1 / 3, i = Math.sqrt(r) * n, a = 1 - t;
		this.matrix = [
			t + a / 3,
			r * a - i,
			r * a + i,
			0,
			0,
			r * a + i,
			t + r * a,
			r * a - i,
			0,
			0,
			r * a - i,
			r * a + i,
			t + r * a,
			0,
			0,
			0,
			0,
			0,
			1,
			0
		];
	}
	isNeutralState() {
		return this.rotation === 0;
	}
	applyTo(e) {
		this.calculateMatrix(), super.applyTo(e);
	}
	toObject() {
		return {
			type: this.type,
			rotation: this.rotation
		};
	}
};
L(Jc, "type", "HueRotation"), L(Jc, "defaults", qc), V.setClass(Jc);
var Yc = class extends $ {
	applyTo2d({ imageData: { data: e } }) {
		for (let t = 0; t < e.length; t += 4) e[t] = 255 - e[t], e[t + 1] = 255 - e[t + 1], e[t + 2] = 255 - e[t + 2], this.alpha && (e[t + 3] = 255 - e[t + 3]);
	}
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform int uInvert;\n  uniform int uAlpha;\n  varying vec2 vTexCoord;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    if (uInvert == 1) {\n      if (uAlpha == 1) {\n        gl_FragColor = vec4(1.0 - color.r,1.0 -color.g,1.0 -color.b,1.0 -color.a);\n      } else {\n        gl_FragColor = vec4(1.0 - color.r,1.0 -color.g,1.0 -color.b,color.a);\n      }\n    } else {\n      gl_FragColor = color;\n    }\n  }\n";
	}
	isNeutralState() {
		return !this.invert;
	}
	sendUniformData(e, t) {
		e.uniform1i(t.uInvert, Number(this.invert)), e.uniform1i(t.uAlpha, Number(this.alpha));
	}
};
L(Yc, "type", "Invert"), L(Yc, "defaults", {
	alpha: !1,
	invert: !0
}), L(Yc, "uniformLocations", ["uInvert", "uAlpha"]), V.setClass(Yc);
var Xc = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform float uStepH;\n  uniform float uNoise;\n  uniform float uSeed;\n  varying vec2 vTexCoord;\n  float rand(vec2 co, float seed, float vScale) {\n    return fract(sin(dot(co.xy * vScale ,vec2(12.9898 , 78.233))) * 43758.5453 * (seed + 0.01) / 2.0);\n  }\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    color.rgb += (0.5 - rand(vTexCoord, uSeed, 0.1 / uStepH)) * uNoise;\n    gl_FragColor = color;\n  }\n";
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = this.noise;
		for (let n = 0; n < e.length; n += 4) {
			let r = (.5 - Math.random()) * t;
			e[n] += r, e[n + 1] += r, e[n + 2] += r;
		}
	}
	sendUniformData(e, t) {
		e.uniform1f(t.uNoise, this.noise / 255), e.uniform1f(t.uSeed, Math.random());
	}
	isNeutralState() {
		return this.noise === 0;
	}
};
L(Xc, "type", "Noise"), L(Xc, "defaults", { noise: 0 }), L(Xc, "uniformLocations", ["uNoise", "uSeed"]), V.setClass(Xc);
var Zc = class extends $ {
	applyTo2d({ imageData: { data: e, width: t, height: n } }) {
		for (let r = 0; r < n; r += this.blocksize) for (let i = 0; i < t; i += this.blocksize) {
			let a = 4 * r * t + 4 * i, o = e[a], s = e[a + 1], c = e[a + 2], l = e[a + 3];
			for (let a = r; a < Math.min(r + this.blocksize, n); a++) for (let n = i; n < Math.min(i + this.blocksize, t); n++) {
				let r = 4 * a * t + 4 * n;
				e[r] = o, e[r + 1] = s, e[r + 2] = c, e[r + 3] = l;
			}
		}
	}
	isNeutralState() {
		return this.blocksize === 1;
	}
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform float uBlocksize;\n  uniform float uStepW;\n  uniform float uStepH;\n  varying vec2 vTexCoord;\n  void main() {\n    float blockW = uBlocksize * uStepW;\n    float blockH = uBlocksize * uStepH;\n    int posX = int(vTexCoord.x / blockW);\n    int posY = int(vTexCoord.y / blockH);\n    float fposX = float(posX);\n    float fposY = float(posY);\n    vec2 squareCoords = vec2(fposX * blockW, fposY * blockH);\n    vec4 color = texture2D(uTexture, squareCoords);\n    gl_FragColor = color;\n  }\n";
	}
	sendUniformData(e, t) {
		e.uniform1f(t.uBlocksize, this.blocksize);
	}
};
L(Zc, "type", "Pixelate"), L(Zc, "defaults", { blocksize: 4 }), L(Zc, "uniformLocations", ["uBlocksize"]), V.setClass(Zc);
var Qc = class extends $ {
	getFragmentSource() {
		return "\nprecision highp float;\nuniform sampler2D uTexture;\nuniform vec4 uLow;\nuniform vec4 uHigh;\nvarying vec2 vTexCoord;\nvoid main() {\n  gl_FragColor = texture2D(uTexture, vTexCoord);\n  if(all(greaterThan(gl_FragColor.rgb,uLow.rgb)) && all(greaterThan(uHigh.rgb,gl_FragColor.rgb))) {\n    gl_FragColor.a = 0.0;\n  }\n}\n";
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = 255 * this.distance, n = new hr(this.color).getSource(), r = [
			n[0] - t,
			n[1] - t,
			n[2] - t
		], i = [
			n[0] + t,
			n[1] + t,
			n[2] + t
		];
		for (let t = 0; t < e.length; t += 4) {
			let n = e[t], a = e[t + 1], o = e[t + 2];
			n > r[0] && a > r[1] && o > r[2] && n < i[0] && a < i[1] && o < i[2] && (e[t + 3] = 0);
		}
	}
	sendUniformData(e, t) {
		let n = new hr(this.color).getSource(), r = this.distance, i = [
			0 + n[0] / 255 - r,
			0 + n[1] / 255 - r,
			0 + n[2] / 255 - r,
			1
		], a = [
			n[0] / 255 + r,
			n[1] / 255 + r,
			n[2] / 255 + r,
			1
		];
		e.uniform4fv(t.uLow, i), e.uniform4fv(t.uHigh, a);
	}
};
L(Qc, "type", "RemoveColor"), L(Qc, "defaults", {
	color: "#FFFFFF",
	distance: .02,
	useAlpha: !1
}), L(Qc, "uniformLocations", ["uLow", "uHigh"]), V.setClass(Qc);
var $c = class extends $ {
	sendUniformData(e, t) {
		e.uniform2fv(t.uDelta, this.horizontal ? [1 / this.width, 0] : [0, 1 / this.height]), e.uniform1fv(t.uTaps, this.taps);
	}
	getFilterWindow() {
		let e = this.tempScale;
		return Math.ceil(this.lanczosLobes / e);
	}
	getCacheKey() {
		let e = this.getFilterWindow();
		return `${this.type}_${e}`;
	}
	getFragmentSource() {
		let e = this.getFilterWindow();
		return this.generateShader(e);
	}
	getTaps() {
		let e = this.lanczosCreate(this.lanczosLobes), t = this.tempScale, n = this.getFilterWindow(), r = Array(n);
		for (let i = 1; i <= n; i++) r[i - 1] = e(i * t);
		return r;
	}
	generateShader(e) {
		let t = Array(e);
		for (let n = 1; n <= e; n++) t[n - 1] = `${n}.0 * uDelta`;
		return `
      precision highp float;
      uniform sampler2D uTexture;
      uniform vec2 uDelta;
      varying vec2 vTexCoord;
      uniform float uTaps[${e}];
      void main() {
        vec4 color = texture2D(uTexture, vTexCoord);
        float sum = 1.0;
        ${t.map((e, t) => `
              color += texture2D(uTexture, vTexCoord + ${e}) * uTaps[${t}] + texture2D(uTexture, vTexCoord - ${e}) * uTaps[${t}];
              sum += 2.0 * uTaps[${t}];
            `).join("\n")}
        gl_FragColor = color / sum;
      }
    `;
	}
	applyToForWebgl(e) {
		e.passes++, this.width = e.sourceWidth, this.horizontal = !0, this.dW = Math.round(this.width * this.scaleX), this.dH = e.sourceHeight, this.tempScale = this.dW / this.width, this.taps = this.getTaps(), e.destinationWidth = this.dW, super.applyTo(e), e.sourceWidth = e.destinationWidth, this.height = e.sourceHeight, this.horizontal = !1, this.dH = Math.round(this.height * this.scaleY), this.tempScale = this.dH / this.height, this.taps = this.getTaps(), e.destinationHeight = this.dH, super.applyTo(e), e.sourceHeight = e.destinationHeight;
	}
	applyTo(e) {
		yc(e) ? this.applyToForWebgl(e) : this.applyTo2d(e);
	}
	isNeutralState() {
		return this.scaleX === 1 && this.scaleY === 1;
	}
	lanczosCreate(e) {
		return (t) => {
			if (t >= e || t <= -e) return 0;
			if (t < 1.1920929e-7 && t > -1.1920929e-7) return 1;
			let n = (t *= Math.PI) / e;
			return Math.sin(t) / t * Math.sin(n) / n;
		};
	}
	applyTo2d(e) {
		let t = e.imageData, n = this.scaleX, r = this.scaleY;
		this.rcpScaleX = 1 / n, this.rcpScaleY = 1 / r;
		let i = t.width, a = t.height, o = Math.round(i * n), s = Math.round(a * r), c;
		c = this.resizeType === "sliceHack" ? this.sliceByTwo(e, i, a, o, s) : this.resizeType === "hermite" ? this.hermiteFastResize(e, i, a, o, s) : this.resizeType === "bilinear" ? this.bilinearFiltering(e, i, a, o, s) : this.resizeType === "lanczos" ? this.lanczosResize(e, i, a, o, s) : new ImageData(o, s), e.imageData = c;
	}
	sliceByTwo(e, t, n, r, i) {
		let a = e.imageData, o = .5, s = !1, c = !1, l = t * o, u = n * o, d = e.filterBackend.resources, f = 0, p = 0, m = t, h = 0;
		d.sliceByTwo ||= kt();
		let g = d.sliceByTwo;
		(g.width < 1.5 * t || g.height < n) && (g.width = 1.5 * t, g.height = n);
		let _ = g.getContext("2d");
		for (_.clearRect(0, 0, 1.5 * t, n), _.putImageData(a, 0, 0), r = Math.floor(r), i = Math.floor(i); !s || !c;) t = l, n = u, r < Math.floor(l * o) ? l = Math.floor(l * o) : (l = r, s = !0), i < Math.floor(u * o) ? u = Math.floor(u * o) : (u = i, c = !0), _.drawImage(g, f, p, t, n, m, h, l, u), f = m, p = h, h += u;
		return _.getImageData(f, p, r, i);
	}
	lanczosResize(e, t, n, r, i) {
		let a = e.imageData.data, o = e.ctx.createImageData(r, i), s = o.data, c = this.lanczosCreate(this.lanczosLobes), l = this.rcpScaleX, u = this.rcpScaleY, d = 2 / this.rcpScaleX, f = 2 / this.rcpScaleY, p = Math.ceil(l * this.lanczosLobes / 2), m = Math.ceil(u * this.lanczosLobes / 2), h = {}, g = {
			x: 0,
			y: 0
		}, _ = {
			x: 0,
			y: 0
		};
		return function e(v) {
			let y, b, x, S, C, w, T, E, D, O, k;
			for (g.x = (v + .5) * l, _.x = Math.floor(g.x), y = 0; y < i; y++) {
				for (g.y = (y + .5) * u, _.y = Math.floor(g.y), C = 0, w = 0, T = 0, E = 0, D = 0, b = _.x - p; b <= _.x + p; b++) if (!(b < 0 || b >= t)) {
					O = Math.floor(1e3 * Math.abs(b - g.x)), h[O] || (h[O] = {});
					for (let e = _.y - m; e <= _.y + m; e++) e < 0 || e >= n || (k = Math.floor(1e3 * Math.abs(e - g.y)), h[O][k] || (h[O][k] = c(Math.sqrt((O * d) ** 2 + (k * f) ** 2) / 1e3)), x = h[O][k], x > 0 && (S = 4 * (e * t + b), C += x, w += x * a[S], T += x * a[S + 1], E += x * a[S + 2], D += x * a[S + 3]));
				}
				S = 4 * (y * r + v), s[S] = w / C, s[S + 1] = T / C, s[S + 2] = E / C, s[S + 3] = D / C;
			}
			return ++v < r ? e(v) : o;
		}(0);
	}
	bilinearFiltering(e, t, n, r, i) {
		let a, o, s, c, l, u, d, f, p, m, h, g, _, v = 0, y = this.rcpScaleX, b = this.rcpScaleY, x = 4 * (t - 1), S = e.imageData.data, C = e.ctx.createImageData(r, i), w = C.data;
		for (d = 0; d < i; d++) for (f = 0; f < r; f++) for (l = Math.floor(y * f), u = Math.floor(b * d), p = y * f - l, m = b * d - u, _ = 4 * (u * t + l), h = 0; h < 4; h++) a = S[_ + h], o = S[_ + 4 + h], s = S[_ + x + h], c = S[_ + x + 4 + h], g = a * (1 - p) * (1 - m) + o * p * (1 - m) + s * m * (1 - p) + c * p * m, w[v++] = g;
		return C;
	}
	hermiteFastResize(e, t, n, r, i) {
		let a = this.rcpScaleX, o = this.rcpScaleY, s = Math.ceil(a / 2), c = Math.ceil(o / 2), l = e.imageData.data, u = e.ctx.createImageData(r, i), d = u.data;
		for (let e = 0; e < i; e++) for (let n = 0; n < r; n++) {
			let i = 4 * (n + e * r), u, f = 0, p = 0, m = 0, h = 0, g = 0, _ = 0, v = (e + .5) * o;
			for (let r = Math.floor(e * o); r < (e + 1) * o; r++) {
				let e = Math.abs(v - (r + .5)) / c, i = (n + .5) * a, o = e * e;
				for (let e = Math.floor(n * a); e < (n + 1) * a; e++) {
					let n = Math.abs(i - (e + .5)) / s, a = Math.sqrt(o + n * n);
					a > 1 && a < -1 || (u = 2 * a * a * a - 3 * a * a + 1, u > 0 && (n = 4 * (e + r * t), _ += u * l[n + 3], p += u, l[n + 3] < 255 && (u = u * l[n + 3] / 250), m += u * l[n], h += u * l[n + 1], g += u * l[n + 2], f += u));
				}
			}
			d[i] = m / f, d[i + 1] = h / f, d[i + 2] = g / f, d[i + 3] = _ / p;
		}
		return u;
	}
};
L($c, "type", "Resize"), L($c, "defaults", {
	resizeType: "hermite",
	scaleX: 1,
	scaleY: 1,
	lanczosLobes: 3
}), L($c, "uniformLocations", ["uDelta", "uTaps"]), V.setClass($c);
var el = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform float uSaturation;\n  varying vec2 vTexCoord;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    float rgMax = max(color.r, color.g);\n    float rgbMax = max(rgMax, color.b);\n    color.r += rgbMax != color.r ? (rgbMax - color.r) * uSaturation : 0.00;\n    color.g += rgbMax != color.g ? (rgbMax - color.g) * uSaturation : 0.00;\n    color.b += rgbMax != color.b ? (rgbMax - color.b) * uSaturation : 0.00;\n    gl_FragColor = color;\n  }\n";
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = -this.saturation;
		for (let n = 0; n < e.length; n += 4) {
			let r = e[n], i = e[n + 1], a = e[n + 2], o = Math.max(r, i, a);
			e[n] += o === r ? 0 : (o - r) * t, e[n + 1] += o === i ? 0 : (o - i) * t, e[n + 2] += o === a ? 0 : (o - a) * t;
		}
	}
	sendUniformData(e, t) {
		e.uniform1f(t.uSaturation, -this.saturation);
	}
	isNeutralState() {
		return this.saturation === 0;
	}
};
L(el, "type", "Saturation"), L(el, "defaults", { saturation: 0 }), L(el, "uniformLocations", ["uSaturation"]), V.setClass(el);
var tl = class extends $ {
	getFragmentSource() {
		return "\n  precision highp float;\n  uniform sampler2D uTexture;\n  uniform float uVibrance;\n  varying vec2 vTexCoord;\n  void main() {\n    vec4 color = texture2D(uTexture, vTexCoord);\n    float max = max(color.r, max(color.g, color.b));\n    float avg = (color.r + color.g + color.b) / 3.0;\n    float amt = (abs(max - avg) * 2.0) * uVibrance;\n    color.r += max != color.r ? (max - color.r) * amt : 0.00;\n    color.g += max != color.g ? (max - color.g) * amt : 0.00;\n    color.b += max != color.b ? (max - color.b) * amt : 0.00;\n    gl_FragColor = color;\n  }\n";
	}
	applyTo2d({ imageData: { data: e } }) {
		let t = -this.vibrance;
		for (let n = 0; n < e.length; n += 4) {
			let r = e[n], i = e[n + 1], a = e[n + 2], o = Math.max(r, i, a), s = (r + i + a) / 3, c = 2 * Math.abs(o - s) / 255 * t;
			e[n] += o === r ? 0 : (o - r) * c, e[n + 1] += o === i ? 0 : (o - i) * c, e[n + 2] += o === a ? 0 : (o - a) * c;
		}
	}
	sendUniformData(e, t) {
		e.uniform1f(t.uVibrance, -this.vibrance);
	}
	isNeutralState() {
		return this.vibrance === 0;
	}
};
L(tl, "type", "Vibrance"), L(tl, "defaults", { vibrance: 0 }), L(tl, "uniformLocations", ["uVibrance"]), V.setClass(tl);
var nl = Te({
	BaseFilter: () => $,
	BlackWhite: () => Rc,
	BlendColor: () => wc,
	BlendImage: () => Ec,
	Blur: () => Dc,
	Brightness: () => Oc,
	Brownie: () => Mc,
	ColorMatrix: () => Ac,
	Composed: () => zc,
	Contrast: () => Bc,
	Convolute: () => Hc,
	Gamma: () => Wc,
	Grayscale: () => Kc,
	HueRotation: () => Jc,
	Invert: () => Yc,
	Kodachrome: () => Pc,
	Noise: () => Xc,
	Pixelate: () => Zc,
	Polaroid: () => Ic,
	RemoveColor: () => Qc,
	Resize: () => $c,
	Saturation: () => el,
	Sepia: () => Lc,
	Technicolor: () => Fc,
	Vibrance: () => tl,
	Vintage: () => Nc
}), rl = {
	status: "idle",
	promptLabel: null,
	baselineDiff: ""
};
function il() {
	return {
		interactionMode: "design",
		dragMode: "blocks",
		fullPreview: !1,
		hasActiveCanvas: !1,
		selectedElement: null,
		layers: [],
		pages: [],
		activeUrl: null,
		hasProjectWorkspace: !1,
		studioScope: "project",
		artboards: [],
		activeArtboard: null,
		agentWorking: !1,
		aiReview: rl,
		undoStack: [],
		redoStack: []
	};
}
({ ...il() });
var al = 30, ol = "sandbox.design.diagnostics.v1";
function sl() {
	if (typeof window > "u") return [];
	try {
		let e = window.sessionStorage.getItem(ol);
		if (!e) return [];
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => !!(e && typeof e == "object")).slice(0, al) : [];
	} catch {
		return [];
	}
}
sl();
var cl = null;
function ll(e) {
	return cl = e, () => {
		cl === e && (cl = null);
	};
}
// src/ui/observeResize.ts
function ul(e, t) {
	let n = new ResizeObserver((e) => {
		let n = e[0];
		n && t(n);
	});
	return n.observe(e), () => n.disconnect();
}
// src/ui/FabricArtboardCanvas.tsx
var dl = /<script\b[^>]*type=["']application\/json["'][^>]*data-sandbox-fabric-state[^>]*>([\s\S]*?)<\/script>/i, fl = "[data-sandbox-artboard=\"true\"]", pl = [
	"sandboxId",
	"sandboxName",
	"sandboxLocked",
	"sandboxCornerRadius"
];
function ml() {
	return `fb-${Math.random().toString(36).slice(2, 9)}`;
}
function hl() {
	if (typeof window > "u") return "#6366f1";
	let e = document.createElement("span");
	e.style.color = "var(--primary, #6366f1)", e.style.display = "none", document.body.appendChild(e);
	let t = window.getComputedStyle(e).color;
	return e.remove(), t || "#6366f1";
}
function gl(e, t) {
	e.set({
		borderColor: t,
		borderScaleFactor: 1,
		borderOpacityWhenMoving: .35,
		cornerColor: "#ffffff",
		cornerStrokeColor: t,
		cornerStyle: "rect",
		cornerSize: 6,
		touchCornerSize: 16,
		transparentCorners: !1,
		padding: 0
	});
	let n = e.controls.mtr;
	n && (e.controls = {
		...e.controls,
		mtr: new qi({
			x: 0,
			y: -.5,
			offsetY: -18,
			cursorStyleHandler: n.cursorStyleHandler,
			actionHandler: n.actionHandler,
			actionName: n.actionName,
			withConnection: !1,
			render: (e, n, r, i, a) => {
				e.save(), e.fillStyle = "#ffffff", e.strokeStyle = a.cornerStrokeColor || t, e.lineWidth = 1.25, e.beginPath(), e.arc(n, r, 3.5, 0, Math.PI * 2), e.fill(), e.stroke(), e.restore();
			}
		})
	}), e instanceof Z ? e.setControlsVisibility({
		tl: !0,
		tr: !0,
		bl: !0,
		br: !0,
		ml: !0,
		mr: !0,
		mt: !1,
		mb: !1,
		mtr: !0
	}) : e instanceof Is ? e.setControlsVisibility({
		tl: !1,
		tr: !1,
		bl: !1,
		br: !1,
		mt: !1,
		mb: !1,
		ml: !0,
		mr: !0,
		mtr: !0
	}) : e instanceof Ps ? e.setControlsVisibility({
		tl: !0,
		tr: !0,
		bl: !0,
		br: !0,
		ml: !1,
		mr: !1,
		mt: !1,
		mb: !1,
		mtr: !1
	}) : e.setControlsVisibility({
		tl: !0,
		tr: !0,
		bl: !0,
		br: !0,
		ml: !0,
		mr: !0,
		mt: !0,
		mb: !0,
		mtr: !0
	});
}
function _l(e) {
	if (e.sandboxId ||= ml(), !e.sandboxName) {
		let t = e.type ?? "object";
		e.sandboxName = t === "textbox" || t === "i-text" || t === "text" ? "Text" : t === "image" ? "Image" : t === "circle" ? "Circle" : t === "line" ? "Line" : t === "rect" ? "Rectangle" : "Layer";
	}
	return e.sandboxId;
}
function vl(e) {
	let t = e.type ?? "";
	return t === "textbox" || t === "i-text" || t === "text" ? "text" : t === "image" ? "image" : t === "circle" || t === "line" || t === "rect" || t === "path" ? "icon" : "container";
}
function yl(e) {
	let t = e.type ?? "";
	return t === "textbox" || t === "i-text" || t === "text" ? "p" : t === "image" ? "img" : "div";
}
function bl(e) {
	let t = _l(e), n = e instanceof Z ? e.text : void 0, r = e.sandboxName ?? "Layer", i = n ? n.slice(0, 28) : r;
	return {
		id: t,
		tag: yl(e),
		label: r,
		displayName: i,
		kind: vl(e),
		selector: t,
		textPreview: n ? n.slice(0, 80) : null,
		locked: !!e.sandboxLocked,
		hidden: e.visible === !1
	};
}
function xl(e, t) {
	let n = Math.max(0, Math.round(t));
	if (e.sandboxCornerRadius = n, n <= 0) {
		delete e.clipPath;
		return;
	}
	let r = Math.max(.01, Math.abs(e.scaleX ?? 1)), i = Math.max(.01, Math.abs(e.scaleY ?? 1));
	e.clipPath = new eo({
		left: 0,
		top: 0,
		width: e.width,
		height: e.height,
		rx: n / r,
		ry: n / i,
		originX: "center",
		originY: "center"
	});
}
function Sl(e) {
	let t = 0, n = 0, r = 0, i = 0;
	for (let a of e.filters ?? []) a instanceof nl.Brightness ? t = Math.round((a.brightness ?? 0) * 100) : a instanceof nl.Contrast ? n = Math.round((a.contrast ?? 0) * 100) : a instanceof nl.Saturation ? r = Math.round((a.saturation ?? 0) * 100) : a instanceof nl.Blur && (i = Math.round((a.blur ?? 0) * 100));
	return {
		brightness: t,
		contrast: n,
		saturation: r,
		blur: i
	};
}
function Cl(e, t, n) {
	let r = [...e.filters ?? []].filter((e) => t === "brightness" ? !(e instanceof nl.Brightness) : t === "contrast" ? !(e instanceof nl.Contrast) : t === "saturation" ? !(e instanceof nl.Saturation) : !(e instanceof nl.Blur));
	n !== 0 && (t === "brightness" ? r.push(new nl.Brightness({ brightness: Math.max(-1, Math.min(1, n / 100)) })) : t === "contrast" ? r.push(new nl.Contrast({ contrast: Math.max(-1, Math.min(1, n / 100)) })) : t === "saturation" ? r.push(new nl.Saturation({ saturation: Math.max(-1, Math.min(1, n / 100)) })) : r.push(new nl.Blur({ blur: Math.max(0, Math.min(1, n / 100)) }))), e.filters = r, e.applyFilters();
}
function wl(e) {
	return e === "multiply" || e === "screen" || e === "overlay" ? e : "normal";
}
function Tl(e) {
	return e === "multiply" || e === "screen" || e === "overlay" ? e : "source-over";
}
function El(e) {
	return !e || e.length === 0 ? "solid" : (e[0] ?? 0) <= 4 ? "dotted" : "dashed";
}
function Dl(e) {
	return e === "dashed" ? [10, 6] : e === "dotted" ? [2, 4] : null;
}
function Ol(e) {
	if (e instanceof fc) {
		let t = e.getObjects(), n = Math.round(e.getScaledWidth()), r = Math.round(e.getScaledHeight()), i = `${t.length} ${A(ee("Layers"))}`;
		return {
			source: null,
			label: i,
			displayName: i,
			tagName: "div",
			selector: "__multi__",
			isMultiSelect: !0,
			selectedCount: t.length,
			computedStyles: {
				width: `${n}px`,
				height: `${r}px`,
				translateX: Math.round(e.left ?? 0),
				translateY: Math.round(e.top ?? 0),
				rotate: Math.round(e.angle ?? 0),
				opacity: String(e.opacity ?? 1),
				mixBlendMode: wl(e.globalCompositeOperation)
			},
			breadcrumb: ["Artboard", i]
		};
	}
	let t = _l(e), n = e instanceof Z, r = e instanceof Q, i = e instanceof Is, a = e instanceof lo, o = Math.round(e.getScaledWidth()), s = Math.round(e.getScaledHeight()), c = typeof e.fill == "string" ? e.fill : void 0, l = typeof e.stroke == "string" ? e.stroke : void 0, u = r ? Sl(e) : null, d = r ? e : null, f = d && typeof d.sandboxCornerRadius == "number" ? d.sandboxCornerRadius : void 0, p = {
		...n && typeof e.fontFamily == "string" && e.fontFamily ? { fontFamily: e.fontFamily } : {},
		...n && typeof e.fontSize == "number" ? { fontSize: `${Math.round(e.fontSize)}px` } : {},
		...n && e.fontWeight !== void 0 ? { fontWeight: String(e.fontWeight) } : {},
		...n && typeof e.textAlign == "string" ? { textAlign: e.textAlign } : {},
		...n && typeof e.lineHeight == "number" ? { lineHeight: String(e.lineHeight) } : {},
		...n && typeof e.charSpacing == "number" ? { letterSpacing: `${Number((e.charSpacing / 1e3).toFixed(3))}em` } : {},
		...n && c ? { color: c } : {},
		...n && typeof e.textBackgroundColor == "string" && e.textBackgroundColor ? { backgroundColor: e.textBackgroundColor } : {},
		...i && l ? { backgroundColor: l } : {},
		...!n && !i && c ? { backgroundColor: c } : {},
		...l ? { borderColor: l } : {},
		...typeof e.strokeWidth == "number" && e.strokeWidth > 0 ? { borderWidth: `${Math.round(e.strokeWidth)}px` } : {},
		borderStyle: El(e.strokeDashArray),
		mixBlendMode: wl(e.globalCompositeOperation),
		...e instanceof eo && typeof e.rx == "number" ? { borderRadius: `${Math.round(e.rx)}px` } : f === void 0 ? {} : { borderRadius: `${Math.round(f)}px` },
		...typeof e.opacity == "number" ? { opacity: String(e.opacity) } : {},
		...e.shadow instanceof Br ? { boxShadow: `${Math.round(e.shadow.offsetX)}px ${Math.round(e.shadow.offsetY)}px ${Math.round(e.shadow.blur)}px ${e.shadow.color}` } : {},
		...u ? {
			filterBrightness: u.brightness,
			filterContrast: u.contrast,
			filterSaturation: u.saturation,
			filterBlur: u.blur
		} : {},
		flipX: !!e.flipX,
		flipY: !!e.flipY,
		width: `${o}px`,
		height: `${s}px`,
		translateX: Math.round(e.left ?? 0),
		translateY: Math.round(e.top ?? 0),
		rotate: Math.round(e.angle ?? 0)
	};
	return {
		source: null,
		label: e.sandboxName ?? A(ee("Layer")),
		displayName: n && e.text ? e.text.slice(0, 32) : e.sandboxName ?? A(ee("Layer")),
		tagName: yl(e),
		selector: t,
		textContent: n ? e.text : null,
		imageSrc: r ? e.getSrc() : null,
		locked: !!e.sandboxLocked,
		hidden: e.visible === !1,
		isGroup: a,
		computedStyles: p,
		breadcrumb: ["Artboard", e.sandboxName ?? "Layer"]
	};
}
function kl(e, t) {
	return {
		source: null,
		label: A(ee("Artboard Background")),
		displayName: e.title,
		tagName: "div",
		selector: fl,
		computedStyles: {
			backgroundColor: t,
			width: `${e.width}px`,
			height: `${e.height}px`
		},
		breadcrumb: ["Artboard"]
	};
}
function Al(e) {
	let t = e.trim();
	if (!t || t === "none") return null;
	let n = t.match(/^(-?\d+(?:\.\d+)?)(?:px)?\s+(-?\d+(?:\.\d+)?)(?:px)?\s+(\d+(?:\.\d+)?)(?:px)?\s+(.+)$/);
	return n ? new Br({
		offsetX: Number.parseFloat(n[1] ?? "0") || 0,
		offsetY: Number.parseFloat(n[2] ?? "0") || 0,
		blur: Number.parseFloat(n[3] ?? "0") || 0,
		color: (n[4] ?? "rgba(0,0,0,0.18)").trim()
	}) : new Br({
		color: "rgba(0,0,0,0.18)",
		blur: 12,
		offsetX: 0,
		offsetY: 4
	});
}
function jl(e) {
	let t = e.match(dl);
	if (!t?.[1]) return null;
	try {
		let e = JSON.parse(t[1]);
		return e && typeof e == "object" ? e : null;
	} catch {
		return null;
	}
}
function Ml(e) {
	return e.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1] ?? null;
}
function Nl(e, t, n, r) {
	let i = `<script type="application/json" data-sandbox-fabric-state>${JSON.stringify(n).replace(/<\/script/gi, "<\\/script")}<\/script>`;
	if (e) {
		let n = e.replace(/data-artboard-width=["']\d+["']/i, `data-artboard-width="${t.width}"`).replace(/data-artboard-height=["']\d+["']/i, `data-artboard-height="${t.height}"`).replace(/(<(?:main|div)\b[^>]*data-sandbox-artboard="true"[^>]*\bstyle=")([^"]*)(")/i, (e, n, r, i) => `${n}${r.replace(/\bwidth:\s*\d+(?:\.\d+)?px\s*;?/i, `width:${t.width}px;`).replace(/\bheight:\s*\d+(?:\.\d+)?px\s*;?/i, `height:${t.height}px;`)}${i}`);
		if (dl.test(n)) return n.replace(dl, i);
		if (/<\/body>/i.test(n)) return n.replace(/<\/body>/i, `${i}
</body>`);
	}
	return `<!doctype html>
<html lang="en" data-artboard-width="${t.width}" data-artboard-height="${t.height}">
<head>
  <meta charset="utf-8" />
  <title>${t.title.replace(/</g, "&lt;")}</title>
</head>
<body style="margin:0;background:${r};">
  <div data-sandbox-artboard="true" style="position:relative;width:${t.width}px;height:${t.height}px;background:${r};overflow:hidden;"></div>
  ${i}
</body>
</html>`;
}
var Pl = r(function({ artboard: e, artboardUrl: t, fetchCredentials: n, fetchHeaders: r, activeTool: i, onSelectTool: u, onLayersChange: d, onSelectionChange: f, onPersistHtml: h }, g) {
	let _ = te(), v = c(null), y = c(null), b = c(null), x = c(""), S = c("#6366f1"), C = c(!1), w = c(!1), T = c(i);
	T.current = i;
	let E = c(null), D = c(!1), O = c(!1), ee = c(!1), A = c(null), j = c({
		width: e.width,
		height: e.height
	}), ne = c(null), M = c({
		vertical: [],
		horizontal: []
	}), [re, ie] = l(100), [ae, oe] = l(!1), N = o(() => {
		let e = b.current;
		e && d([...e.getObjects()].reverse().map(bl));
	}), P = o(() => {
		let t = b.current;
		if (!t) return;
		let n = t.getActiveObject();
		n ? (O.current = !1, f(Ol(n))) : O.current ? f(kl(e, typeof t.backgroundColor == "string" && t.backgroundColor ? t.backgroundColor : "#ffffff")) : f(null);
	}), F = o((t) => {
		if (D.current) return;
		let n = b.current;
		if (!n) return;
		let r = x.current, i = typeof n.backgroundColor == "string" && n.backgroundColor ? n.backgroundColor : "#ffffff", a = Nl(r, e, n.toObject([...pl]), i);
		a !== r && (x.current = a, h(a, r, t));
	}), I = o(() => {
		let e = b.current, t = v.current;
		if (!e || !t) return;
		let n = Math.max(1, t.clientWidth), r = Math.max(1, t.clientHeight), { width: i, height: a } = j.current;
		e.setDimensions({
			width: n,
			height: r
		}), e.calcOffset();
		let o = Math.max(16, Math.min(28, Math.round(Math.min(n, r) * .04))), s = Math.max(80, n - o * 2), c = Math.max(80, r - o * 2), l = Math.max(.05, Math.min(s / i, c / a, 2)), u = Math.round((n - i * l) / 2), d = Math.round((r - a * l) / 2);
		e.setViewportTransform([
			l,
			0,
			0,
			l,
			u,
			d
		]), e.requestRenderAll(), ie(Math.round(l * 100));
	}), se = (e, t) => new eo({
		left: 0,
		top: 0,
		width: e,
		height: t,
		originX: "left",
		originY: "top"
	}), ce = o(async (t) => {
		let n = b.current;
		if (n) {
			D.current = !0, x.current = t;
			try {
				let r = jl(t);
				if (n.clear(), n.backgroundColor = "#ffffff", r) {
					await n.loadFromJSON(r), n.backgroundColor && typeof n.backgroundColor == "string" || (n.backgroundColor = "#ffffff");
					for (let e of n.getObjects()) {
						let t = e;
						if (_l(t), gl(t, S.current), e instanceof Q) {
							let t = e;
							t.filters && t.filters.length > 0 && t.applyFilters(), typeof t.sandboxCornerRadius == "number" && t.sandboxCornerRadius > 0 && xl(t, t.sandboxCornerRadius);
						}
						t.sandboxLocked && t.set({
							lockMovementX: !0,
							lockMovementY: !0,
							lockRotation: !0,
							lockScalingX: !0,
							lockScalingY: !0,
							hasControls: !1
						});
					}
				} else {
					let r = Ml(t);
					if (r) try {
						let t = await Q.fromURL(r, { crossOrigin: "anonymous" }), i = Math.min(e.width / Math.max(1, t.width), e.height / Math.max(1, t.height));
						t.set({
							left: (e.width - t.width * i) / 2,
							top: (e.height - t.height * i) / 2,
							originX: "left",
							originY: "top",
							scaleX: i,
							scaleY: i
						}), t.sandboxId = ml(), t.sandboxName = "Image", gl(t, S.current), n.add(t);
					} catch {}
				}
				j.current = {
					width: e.width,
					height: e.height
				}, ne.current = e.id, n.clipPath = se(e.width, e.height), I(), N(), P();
			} finally {
				D.current = !1;
			}
		}
	}), le = (e) => {
		let t = b.current;
		return t ? t.getObjects().find((t) => t.sandboxId === e) ?? null : null;
	};
	a(() => {
		let t = y.current, n = v.current;
		if (!t || !n) return;
		let r = hl();
		S.current = r;
		let i = new gs(t, {
			width: Math.max(1, n.clientWidth),
			height: Math.max(1, n.clientHeight),
			backgroundColor: "#ffffff",
			preserveObjectStacking: !0,
			selectionColor: "rgba(99, 102, 241, 0.08)",
			selectionBorderColor: r,
			selectionLineWidth: 1
		});
		b.current = i, j.current = {
			width: e.width,
			height: e.height
		}, i.clipPath = se(e.width, e.height), i.on("after:render", () => {
			if (ee.current) return;
			let e = i.getContext(), t = i.viewportTransform;
			if (!e || !t) return;
			let { width: n, height: r } = j.current, a = 1 / Math.max(.1, t[0]);
			e.save(), e.transform(t[0], t[1], t[2], t[3], t[4], t[5]), e.strokeStyle = "rgba(128, 128, 128, 0.35)", e.lineWidth = a, e.strokeRect(0, 0, n, r);
			let o = A.current;
			if (o && o.visible !== !1 && i.getActiveObject() !== o) {
				let t = o.getScaledWidth(), n = o.getScaledHeight(), r = o.originX === "center" ? t / 2 : o.originX === "right" ? t : 0, i = o.originY === "center" ? n / 2 : o.originY === "bottom" ? n : 0;
				e.save(), e.globalAlpha = .55, e.strokeStyle = S.current, e.lineWidth = a, e.strokeRect((o.left ?? 0) - r, (o.top ?? 0) - i, t, n), e.restore();
			}
			let s = M.current;
			if (s.vertical.length > 0 || s.horizontal.length > 0) {
				e.strokeStyle = S.current, e.lineWidth = a, e.setLineDash([4 * a, 3 * a]);
				for (let t of s.vertical) e.beginPath(), e.moveTo(t, 0), e.lineTo(t, r), e.stroke();
				for (let t of s.horizontal) e.beginPath(), e.moveTo(0, t), e.lineTo(n, t), e.stroke();
			}
			e.restore();
		}), i.on("object:moving", (e) => {
			let t = e.target;
			if (!t) return;
			let { width: n, height: r } = j.current, a = 6 / Math.max(.25, i.getZoom()), o = t.getScaledWidth(), s = t.getScaledHeight(), c = t.originX === "center" ? o / 2 : t.originX === "right" ? o : 0, l = t.originY === "center" ? s / 2 : t.originY === "bottom" ? s : 0, u = (t.left ?? 0) - c, d = (t.top ?? 0) - l, f = u + o / 2, p = d + s / 2, m = u + o, h = d + s, g = [
				0,
				n / 2,
				n
			], _ = [
				0,
				r / 2,
				r
			];
			for (let e of i.getObjects()) {
				if (e === t || e.visible === !1) continue;
				let n = e.getScaledWidth(), r = e.getScaledHeight(), i = e.originX === "center" ? n / 2 : e.originX === "right" ? n : 0, a = e.originY === "center" ? r / 2 : e.originY === "bottom" ? r : 0, o = (e.left ?? 0) - i, s = (e.top ?? 0) - a;
				g.push(o, o + n / 2, o + n), _.push(s, s + r / 2, s + r);
			}
			let v = [], y = a + 1, b = null, x = null;
			for (let e of g) {
				let t = [
					{
						delta: Math.abs(u - e),
						nextLeft: e
					},
					{
						delta: Math.abs(f - e),
						nextLeft: e - o / 2
					},
					{
						delta: Math.abs(m - e),
						nextLeft: e - o
					}
				];
				for (let n of t) n.delta <= a && n.delta < y && (y = n.delta, b = n.nextLeft, x = e);
			}
			b !== null && x !== null && (t.set("left", b + c), v.push(x));
			let S = [], C = a + 1, w = null, T = null;
			for (let e of _) {
				let t = [
					{
						delta: Math.abs(d - e),
						nextTop: e
					},
					{
						delta: Math.abs(p - e),
						nextTop: e - s / 2
					},
					{
						delta: Math.abs(h - e),
						nextTop: e - s
					}
				];
				for (let n of t) n.delta <= a && n.delta < C && (C = n.delta, w = n.nextTop, T = e);
			}
			w !== null && T !== null && (t.set("top", w + l), S.push(T)), M.current = {
				vertical: v,
				horizontal: S
			};
		});
		let a = () => {
			(M.current.vertical.length > 0 || M.current.horizontal.length > 0) && (M.current = {
				vertical: [],
				horizontal: []
			}, i.requestRenderAll());
		}, o = () => {
			P();
		};
		i.on("selection:created", o), i.on("selection:updated", o), i.on("selection:cleared", () => {
			O.current || f(null);
		}), i.on("object:modified", (e) => {
			let t = e.target;
			if (t instanceof Q) {
				let e = t;
				typeof e.sandboxCornerRadius == "number" && e.sandboxCornerRadius > 0 && xl(e, e.sandboxCornerRadius);
			}
			a(), N(), P(), F("Modified layer");
		}), i.on("text:changed", () => {
			N(), P();
		}), i.on("text:editing:exited", () => {
			N(), P(), F("Edited text");
		}), i.on("mouse:dblclick", (e) => {
			if (i.defaultCursor === "grab") return;
			let t = e.target ?? i.getActiveObject(), n = !!t?.sandboxLocked;
			t instanceof Z && !n && t.editable !== !1 && (t.isEditing || (i.setActiveObject(t), t.enterEditing(e.e), t.selectAll(), i.requestRenderAll()));
		}), i.on("mouse:wheel", (e) => {
			let t = e.e;
			if (!t.ctrlKey && !t.metaKey) return;
			t.preventDefault(), t.stopPropagation();
			let n = i.getZoom();
			n *= .999 ** t.deltaY, n = Math.max(.1, Math.min(5, n)), i.zoomToPoint(new H(t.offsetX, t.offsetY), n), ie(Math.round(n * 100)), i.requestRenderAll();
		}), i.on("mouse:over", (e) => {
			if (i.defaultCursor === "grab") return;
			let t = e.target;
			t && !t.sandboxLocked && A.current !== t && (A.current = t, i.requestRenderAll());
		}), i.on("mouse:out", () => {
			A.current && (A.current = null, i.requestRenderAll());
		}), i.on("mouse:down", (e) => {
			if (i.calcOffset(), i.defaultCursor === "grab" || w.current) {
				C.current = !0, i.defaultCursor = "grabbing";
				let t = e.e;
				E.current = {
					x: t.clientX,
					y: t.clientY
				};
			} else e.target || (A.current = null, (O.current || i.getActiveObject()) && (O.current = !1, i.discardActiveObject(), i.requestRenderAll(), f(null)));
		}), i.on("mouse:move", (e) => {
			if (!C.current || !E.current) return;
			let t = e.e, n = t.clientX - E.current.x, r = t.clientY - E.current.y;
			E.current = {
				x: t.clientX,
				y: t.clientY
			}, i.relativePan(new H(n, r)), i.requestRenderAll();
		}), i.on("mouse:up", () => {
			a(), C.current && (C.current = !1, E.current = null, i.defaultCursor = w.current || T.current === "hand" ? "grab" : "default");
		});
		let s = window.requestAnimationFrame(() => {
			I();
		}), c = ul(n, () => {
			I();
		});
		return () => {
			window.cancelAnimationFrame(s), c(), i.dispose(), b.current = null, ne.current = null;
		};
	}, [e.id]), a(() => {
		let t = b.current;
		if (!t || ne.current !== e.id) {
			j.current = {
				width: e.width,
				height: e.height
			};
			return;
		}
		let { width: n, height: r } = j.current, i = e.width, a = e.height;
		if (n === i && r === a) return;
		j.current = {
			width: i,
			height: a
		};
		let o = t.getObjects();
		if (o.length > 0 && n > 0 && r > 0) {
			let e = Math.min(i / n, a / r), t = (i - n * e) / 2, s = (a - r * e) / 2;
			for (let n of o) {
				let r = Math.round((n.left ?? 0) * e + t), i = Math.round((n.top ?? 0) * e + s);
				n instanceof Z ? n.set({
					left: r,
					top: i,
					width: Math.max(40, Math.round((n.width ?? 200) * e)),
					fontSize: Math.max(10, Math.round((n.fontSize ?? 32) * e))
				}) : n.set({
					left: r,
					top: i,
					scaleX: (n.scaleX ?? 1) * e,
					scaleY: (n.scaleY ?? 1) * e
				}), n.setCoords();
			}
		}
		t.clipPath = se(i, a), I(), N(), P(), F(`Resized artboard to ${i}×${a}`);
	}, [
		e.id,
		e.width,
		e.height
	]), a(() => {
		let e = !1;
		return fetch(t, {
			credentials: n,
			...r ? { headers: r } : {}
		}).then((e) => e.ok ? e.text() : "").then((t) => {
			if (!e) return ce(t);
		}).catch(() => {
			e || ce("");
		}), () => {
			e = !0;
		};
	}, [t, e.id]);
	let ue = o((e) => {
		let t = b.current;
		t && (t.selection = !e, t.defaultCursor = e ? "grab" : "default", t.setCursor(e ? "grab" : "default"), t.forEachObject((t) => {
			let n = t;
			t.selectable = !e && !n.sandboxLocked, t.hoverCursor = e ? "grab" : n.sandboxLocked ? "default" : "move";
		}), e && !w.current && t.discardActiveObject(), t.requestRenderAll());
	}), de = o(async (e, t) => {
		let n = b.current;
		if (n) try {
			let r = await Q.fromURL(e, { crossOrigin: "anonymous" }), { width: i, height: a } = j.current, o = i * .7, s = a * .7, c = Math.min(o / Math.max(1, r.width), s / Math.max(1, r.height), 1), l = r.width * c, d = r.height * c, f = Math.round(t ? t.x - l / 2 : (i - l) / 2), p = Math.round(t ? t.y - d / 2 : (a - d) / 2);
			r.set({
				left: f,
				top: p,
				originX: "left",
				originY: "top",
				scaleX: c,
				scaleY: c
			}), r.sandboxId = ml(), r.sandboxName = "Image", gl(r, S.current), n.add(r), n.setActiveObject(r), n.requestRenderAll(), u?.("select"), N(), P(), F("Inserted image");
		} catch {}
	}), fe = o(() => {
		let e = b.current;
		if (!e) return;
		let t = e.getActiveObject();
		if (!(t instanceof fc)) return;
		let n = [...t.getObjects()];
		if (n.length < 2) return;
		e.discardActiveObject();
		for (let t of n) e.remove(t);
		let r = new lo(n);
		r.sandboxId = ml(), r.sandboxName = "Group", gl(r, S.current), e.add(r), e.setActiveObject(r), e.requestRenderAll(), N(), P(), F("Grouped layers");
	}), pe = o(() => {
		let e = b.current;
		if (!e) return;
		let t = e.getActiveObject();
		if (!(t instanceof lo) || t instanceof fc) return;
		let n = t.removeAll();
		e.remove(t);
		for (let t of n) _l(t), gl(t, S.current), e.add(t);
		if (n.length > 1) {
			let t = new fc(n, { canvas: e });
			e.setActiveObject(t);
		} else n[0] && e.setActiveObject(n[0]);
		e.requestRenderAll(), N(), P(), F("Ungrouped layers");
	}), me = o((e) => {
		let t = b.current;
		if (!t) return;
		let n = t.getActiveObject();
		if (n) {
			if (n instanceof fc) {
				let r = [...n.getObjects()];
				if (r.length < 2) return;
				t.discardActiveObject();
				let i = r.map((e) => ({
					item: e,
					rect: e.getBoundingRect()
				})), a = Math.min(...i.map((e) => e.rect.left)), o = Math.max(...i.map((e) => e.rect.left + e.rect.width)), s = Math.min(...i.map((e) => e.rect.top)), c = Math.max(...i.map((e) => e.rect.top + e.rect.height)), l = (a + o) / 2, u = (s + c) / 2;
				for (let { item: t, rect: n } of i) {
					if (t.sandboxLocked) continue;
					let r = 0, i = 0;
					e === "left" ? r = a - n.left : e === "center-h" ? r = l - (n.left + n.width / 2) : e === "right" ? r = o - (n.left + n.width) : e === "top" ? i = s - n.top : e === "center-v" ? i = u - (n.top + n.height / 2) : e === "bottom" && (i = c - (n.top + n.height)), t.set({
						left: Math.round((t.left ?? 0) + r),
						top: Math.round((t.top ?? 0) + i)
					}), t.setCoords();
				}
				let d = new fc(r, { canvas: t });
				t.setActiveObject(d);
			} else {
				let t = n;
				if (t.sandboxLocked) return;
				let { width: r, height: i } = j.current, a = t.getBoundingRect(), o = 0, s = 0;
				e === "left" ? o = -a.left : e === "center-h" ? o = r / 2 - (a.left + a.width / 2) : e === "right" ? o = r - (a.left + a.width) : e === "top" ? s = -a.top : e === "center-v" ? s = i / 2 - (a.top + a.height / 2) : e === "bottom" && (s = i - (a.top + a.height)), t.set({
					left: Math.round((t.left ?? 0) + o),
					top: Math.round((t.top ?? 0) + s)
				}), t.setCoords();
			}
			t.requestRenderAll(), N(), P(), F(`Aligned ${e}`);
		}
	}), he = o(() => {
		let t = b.current;
		if (!t) return null;
		let n = typeof t.backgroundColor == "string" && t.backgroundColor ? t.backgroundColor : "#ffffff", r = t.getActiveObject(), i = r && !(r instanceof fc) ? r.sandboxId ?? null : null, a = r ? r instanceof fc ? "multi-selection" : vl(r) : null, o = r ? {
			left: Math.round(r.left ?? 0),
			top: Math.round(r.top ?? 0),
			width: Math.round(r.getScaledWidth()),
			height: Math.round(r.getScaledHeight())
		} : null, s = t.getObjects().map((e) => {
			let t = _l(e), n = e instanceof Q, r = e instanceof Z, i = n ? e.getSrc() : void 0;
			return {
				sandboxId: t,
				type: e.type,
				sandboxName: e.sandboxName ?? "Layer",
				left: Math.round(e.left ?? 0),
				top: Math.round(e.top ?? 0),
				width: Math.round(e.getScaledWidth()),
				height: Math.round(e.getScaledHeight()),
				angle: Math.round(e.angle ?? 0),
				opacity: Number((e.opacity ?? 1).toFixed(2)),
				mixBlendMode: wl(e.globalCompositeOperation),
				...typeof e.fill == "string" && e.fill ? { fill: e.fill } : {},
				...typeof e.stroke == "string" && e.stroke ? {
					stroke: e.stroke,
					strokeWidth: e.strokeWidth ?? 0
				} : {},
				...r ? {
					text: e.text,
					fontSize: e.fontSize,
					fontFamily: e.fontFamily
				} : {},
				...n ? {
					imageSrc: i && i.startsWith("data:") ? `${i.slice(0, 48)}…(${i.length} chars)` : i,
					cornerRadius: e.sandboxCornerRadius ?? 0,
					filters: Sl(e)
				} : {},
				...e.sandboxLocked ? { locked: !0 } : {},
				...e.visible === !1 ? { hidden: !0 } : {}
			};
		}), c = {
			artboard: {
				id: e.id,
				title: e.title,
				fileName: e.fileName,
				scope: e.scope,
				width: e.width,
				height: e.height,
				backgroundColor: n
			},
			selectedLayerId: i,
			layerCount: s.length,
			layers: s
		};
		return {
			fabricSummaryJson: JSON.stringify(c),
			selectedLayerId: i,
			selectedLayerKind: a,
			selectedLayerBounds: o
		};
	}), ge = o((e) => {
		let t = b.current, n = v.current;
		if (!t || !n) return;
		if (e === "fit") {
			I();
			return;
		}
		let r = Math.max(1, n.clientWidth), i = Math.max(1, n.clientHeight), a = t.getZoom(), o = e === "50" ? .5 : e === "100" ? 1 : e === "in" ? Math.min(5, a * 1.2) : Math.max(.1, a / 1.2), { width: s, height: c } = j.current, l = Math.round((r - s * o) / 2), u = Math.round((i - c * o) / 2);
		t.setViewportTransform([
			o,
			0,
			0,
			o,
			l,
			u
		]), t.requestRenderAll(), ie(Math.round(o * 100));
	});
	return a(() => ll(() => he()), []), a(() => {
		w.current || ue(i === "hand");
	}, [i]), a(() => {
		let e = (e) => e instanceof HTMLElement && (e.tagName === "INPUT" || e.tagName === "TEXTAREA" || e.tagName === "SELECT" || e.isContentEditable), t = (t) => {
			if (e(t.target)) return;
			let n = b.current;
			if (!n) return;
			let r = n.getActiveObject();
			if (r instanceof Z && r.isEditing) return;
			if (t.code === "Space" && !t.metaKey && !t.ctrlKey && !t.altKey) {
				t.preventDefault(), w.current || (w.current = !0, ue(!0));
				return;
			}
			if (t.key === "Escape") {
				(r || O.current) && (t.preventDefault(), t.stopImmediatePropagation(), O.current = !1, n.discardActiveObject(), n.requestRenderAll(), f(null));
				return;
			}
			if ((t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "g") {
				if (t.shiftKey && r instanceof lo && !(r instanceof fc)) {
					t.preventDefault(), t.stopImmediatePropagation(), pe();
					return;
				}
				if (!t.shiftKey && r instanceof fc && r.getObjects().length >= 2) {
					t.preventDefault(), t.stopImmediatePropagation(), fe();
					return;
				}
			}
			if ((t.metaKey || t.ctrlKey) && t.key.toLowerCase() === "d" && r && !r.sandboxLocked) {
				t.preventDefault(), t.stopImmediatePropagation(), r.clone([...pl]).then((e) => {
					let t = e;
					t.sandboxId = ml(), t.sandboxName = `${r.sandboxName ?? "Layer"} Copy`, t.set({
						left: (r.left ?? 0) + 20,
						top: (r.top ?? 0) + 20
					}), gl(t, S.current), n.add(t), n.setActiveObject(t), n.requestRenderAll(), N(), P(), F("Duplicated layer");
				});
				return;
			}
			if (r && !r.sandboxLocked && (t.key === "ArrowUp" || t.key === "ArrowDown" || t.key === "ArrowLeft" || t.key === "ArrowRight")) {
				t.preventDefault();
				let e = t.shiftKey ? 10 : 1, i = t.key === "ArrowLeft" ? -e : t.key === "ArrowRight" ? e : 0, a = t.key === "ArrowUp" ? -e : t.key === "ArrowDown" ? e : 0;
				r.set({
					left: Math.round((r.left ?? 0) + i),
					top: Math.round((r.top ?? 0) + a)
				}), r.setCoords(), n.requestRenderAll(), P(), F("Moved layer");
				return;
			}
			if (t.key !== "Delete" && t.key !== "Backspace" || !r) return;
			let i = n.getActiveObjects().filter((e) => !e.sandboxLocked);
			if (i.length !== 0) {
				t.preventDefault();
				for (let e of i) n.remove(e);
				n.discardActiveObject(), n.requestRenderAll(), N(), f(null), F("Deleted layer");
			}
		}, n = () => {
			w.current && (w.current = !1, C.current = !1, E.current = null, ue(T.current === "hand"));
		}, r = (e) => {
			e.code === "Space" && n();
		}, i = (t) => {
			if (e(t.target)) return;
			let n = b.current;
			if (!n) return;
			let r = n.getActiveObject();
			if (r instanceof Z && r.isEditing) return;
			let i = t.clipboardData?.items, a = [];
			if (i) {
				for (let e of Array.from(i)) if (e.type.startsWith("image/")) {
					let t = e.getAsFile();
					t && a.push(t);
				}
			}
			if (a.length === 0 && t.clipboardData?.files) for (let e of Array.from(t.clipboardData.files)) e.type.startsWith("image/") && a.push(e);
			if (a.length !== 0) {
				t.preventDefault();
				for (let e of a) {
					let t = new FileReader();
					t.onload = () => {
						typeof t.result == "string" && de(t.result);
					}, t.readAsDataURL(e);
				}
			}
		};
		return window.addEventListener("keydown", t, !0), window.addEventListener("keyup", r, !0), window.addEventListener("blur", n), window.addEventListener("paste", i), () => {
			window.removeEventListener("keydown", t, !0), window.removeEventListener("keyup", r, !0), window.removeEventListener("blur", n), window.removeEventListener("paste", i);
		};
	}, []), s(g, () => ({
		insertText: (t) => {
			let n = b.current;
			if (!n) return;
			let r = new Z(t ?? "Double-click to edit", {
				left: Math.round(e.width * .2),
				top: Math.round(e.height * .25),
				width: Math.min(480, Math.round(e.width * .6)),
				originX: "left",
				originY: "top",
				fontSize: 42,
				fontWeight: "600",
				fontFamily: "Inter, system-ui, sans-serif",
				fill: "#111827",
				lineHeight: 1.2,
				editable: !0
			});
			r.sandboxId = ml(), r.sandboxName = "Text", gl(r, S.current), n.add(r), n.setActiveObject(r), n.requestRenderAll(), u?.("select"), N(), P(), F("Added text");
		},
		insertShape: (t = "shape-rect") => {
			let n = b.current;
			if (!n) return;
			let r = Math.round(e.width / 2), i = Math.round(e.height / 2), a;
			t === "shape-circle" ? (a = new Ps({
				left: r - 90,
				top: i - 90,
				originX: "left",
				originY: "top",
				radius: 90,
				fill: S.current
			}), a.sandboxName = "Circle") : t === "shape-pill" ? (a = new eo({
				left: r - 120,
				top: i - 36,
				originX: "left",
				originY: "top",
				width: 240,
				height: 72,
				rx: 36,
				ry: 36,
				fill: S.current
			}), a.sandboxName = "Pill") : t === "shape-line" ? (a = new Is([
				r - 140,
				i,
				r + 140,
				i
			], {
				originX: "left",
				originY: "top",
				stroke: "#111827",
				strokeWidth: 4
			}), a.sandboxName = "Line") : (a = new eo({
				left: r - 120,
				top: i - 80,
				originX: "left",
				originY: "top",
				width: 240,
				height: 160,
				rx: 12,
				ry: 12,
				fill: S.current
			}), a.sandboxName = "Rectangle"), a.sandboxId = ml(), gl(a, S.current), n.add(a), n.setActiveObject(a), n.requestRenderAll(), u?.("select"), N(), P(), F(`Added ${a.sandboxName ?? "shape"}`);
		},
		insertImage: async (e, t) => {
			await de(e, t);
		},
		selectBackground: () => {
			let t = b.current;
			t && (O.current = !0, t.discardActiveObject(), t.requestRenderAll(), f(kl(e, typeof t.backgroundColor == "string" && t.backgroundColor ? t.backgroundColor : "#ffffff")));
		},
		selectLayer: (t) => {
			let n = b.current;
			if (!n) return;
			if (t === fl) {
				O.current = !0, n.discardActiveObject(), n.requestRenderAll(), f(kl(e, typeof n.backgroundColor == "string" && n.backgroundColor ? n.backgroundColor : "#ffffff"));
				return;
			}
			let r = le(t);
			r && (O.current = !1, n.setActiveObject(r), n.requestRenderAll(), P());
		},
		clearSelection: () => {
			let e = b.current;
			e && (O.current = !1, e.discardActiveObject(), e.requestRenderAll(), f(null));
		},
		applyCss: (t) => {
			let n = b.current;
			if (!n) return;
			let r = {};
			for (let [e, n] of Object.entries(t)) {
				r[e] = n;
				let t = e.replace(/-([a-z])/g, (e, t) => t.toUpperCase());
				r[t] = n;
			}
			if (O.current) {
				let t = r.backgroundColor ?? r.background;
				if (t) {
					let r = t === "transparent" ? "#ffffff" : t;
					n.backgroundColor = r, n.requestRenderAll(), f(kl(e, r)), F("Updated artboard background");
				}
				return;
			}
			let i = n.getActiveObject();
			if (!i || i.sandboxLocked) return;
			let a = i instanceof Z, o = i instanceof Is;
			if (r.fontFamily !== void 0 && a && i.set("fontFamily", r.fontFamily || "Inter, system-ui, sans-serif"), r.fontSize !== void 0 && a) {
				let e = Number.parseFloat(r.fontSize);
				Number.isFinite(e) && e > 0 && i.set("fontSize", e);
			}
			if (r.fontWeight !== void 0 && a && i.set("fontWeight", r.fontWeight), r.textAlign !== void 0 && a && i.set("textAlign", r.textAlign), r.lineHeight !== void 0 && a) {
				let e = Number.parseFloat(r.lineHeight);
				Number.isFinite(e) && e > 0 && i.set("lineHeight", e);
			}
			if (r.letterSpacing !== void 0 && a) {
				let e = Number.parseFloat(r.letterSpacing);
				Number.isFinite(e) && i.set("charSpacing", r.letterSpacing.endsWith("em") ? Math.round(e * 1e3) : Math.round(e * 25));
			}
			if (r.color !== void 0 && a && i.set("fill", r.color), r.backgroundColor !== void 0) {
				let e = r.backgroundColor === "transparent" ? "" : r.backgroundColor;
				a ? i.set("textBackgroundColor", e) : o ? i.set("stroke", e || "#111827") : i.set("fill", e);
			}
			if (r.borderColor !== void 0 && i.set("stroke", r.borderColor), r.borderWidth !== void 0) {
				let e = Number.parseFloat(r.borderWidth);
				Number.isFinite(e) && e >= 0 && i.set("strokeWidth", e);
			}
			if (r.borderStyle !== void 0 && i.set("strokeDashArray", Dl(r.borderStyle)), r.mixBlendMode !== void 0 && i.set("globalCompositeOperation", Tl(r.mixBlendMode)), r.borderRadius !== void 0) {
				let e = Number.parseFloat(r.borderRadius);
				Number.isFinite(e) && e >= 0 && (i instanceof eo ? i.set({
					rx: e,
					ry: e
				}) : i instanceof Q && xl(i, e));
			}
			if (r.opacity !== void 0) {
				let e = Number.parseFloat(r.opacity);
				Number.isFinite(e) && i.set("opacity", Math.max(0, Math.min(1, e)));
			}
			if (r.boxShadow !== void 0 && i.set("shadow", Al(r.boxShadow)), r.flipX !== void 0 && i.set("flipX", r.flipX === "true" || r.flipX === "1"), r.flipY !== void 0 && i.set("flipY", r.flipY === "true" || r.flipY === "1"), i instanceof Q) {
				if (r.filterBrightness !== void 0) {
					let e = Number.parseFloat(r.filterBrightness);
					Number.isFinite(e) && Cl(i, "brightness", e);
				}
				if (r.filterContrast !== void 0) {
					let e = Number.parseFloat(r.filterContrast);
					Number.isFinite(e) && Cl(i, "contrast", e);
				}
				if (r.filterSaturation !== void 0) {
					let e = Number.parseFloat(r.filterSaturation);
					Number.isFinite(e) && Cl(i, "saturation", e);
				}
				if (r.filterBlur !== void 0) {
					let e = Number.parseFloat(r.filterBlur);
					Number.isFinite(e) && Cl(i, "blur", e);
				}
			}
			if (r.width !== void 0) {
				let e = Number.parseFloat(r.width);
				Number.isFinite(e) && e > 0 && (a ? i.set({
					width: e,
					scaleX: 1
				}) : i.width > 0 && i.set("scaleX", e / i.width));
			}
			if (r.height !== void 0) {
				let e = Number.parseFloat(r.height);
				Number.isFinite(e) && e > 0 && i.height > 0 && !a && i.set("scaleY", e / i.height);
			}
			if ((r.width !== void 0 || r.height !== void 0) && i instanceof Q) {
				let e = i;
				typeof e.sandboxCornerRadius == "number" && e.sandboxCornerRadius > 0 && xl(e, e.sandboxCornerRadius);
			}
			if (r.left !== void 0) {
				let e = Number.parseFloat(r.left);
				Number.isFinite(e) && i.set("left", e);
			}
			if (r.top !== void 0) {
				let e = Number.parseFloat(r.top);
				Number.isFinite(e) && i.set("top", e);
			}
			if (r.transform !== void 0) {
				let e = r.transform.trim();
				if (!e) i.set({
					angle: 0,
					flipX: !1,
					flipY: !1
				});
				else {
					let t = /scale[XY]\(\s*-1\s*\)/.test(e);
					(t || e.includes("scaleX") || e.includes("scaleY")) && (i.set("flipX", /scaleX\(\s*-1\s*\)/.test(e)), i.set("flipY", /scaleY\(\s*-1\s*\)/.test(e)));
					let n = e.match(/translate\(\s*(-?\d+(?:\.\d+)?)px\s*,\s*(-?\d+(?:\.\d+)?)px\s*\)/);
					if (n) {
						let e = Number.parseFloat(n[1] ?? "0"), t = Number.parseFloat(n[2] ?? "0");
						Number.isFinite(e) && i.set("left", e), Number.isFinite(t) && i.set("top", t);
					}
					let r = e.match(/scale\(\s*(-?\d+(?:\.\d+)?)\s*\)/);
					if (r) {
						let e = Number.parseFloat(r[1] ?? "1");
						Number.isFinite(e) && e > 0 && i.set({
							scaleX: e,
							scaleY: e
						});
					}
					let a = e.match(/rotate\(\s*(-?\d+(?:\.\d+)?)deg\s*\)/);
					if (a) {
						let e = Number.parseFloat(a[1] ?? "0");
						Number.isFinite(e) && i.set("angle", e);
					} else t || i.set("angle", 0);
				}
			}
			i.setCoords(), n.requestRenderAll(), N(), P(), F("Updated layer style");
		},
		applyText: (e) => {
			let t = b.current;
			if (!t) return;
			let n = t.getActiveObject();
			n instanceof Z && (n.set("text", e), t.requestRenderAll(), N(), P(), F("Updated text"));
		},
		replaceImage: async (e, t) => {
			let n = b.current;
			if (!n) return;
			let r = t ? le(t) : n.getActiveObject();
			if (!(r instanceof Q)) return;
			let i = r, a = i.getScaledWidth(), o = i.getScaledHeight(), s = i.getCenterPoint(), c = i.angle ?? 0, l = !!i.flipX, u = !!i.flipY, d = i.sandboxCornerRadius ?? 0;
			try {
				await i.setSrc(e, { crossOrigin: "anonymous" });
				let t = Math.max(1, i.width), r = Math.max(1, i.height), f = a / Math.max(1, o), p = t / r;
				if (Math.abs(f - p) / Math.max(.01, f) <= .05) i.set({
					scaleX: a / t,
					scaleY: o / r
				});
				else {
					let e = Math.min(a / t, o / r);
					i.set({
						scaleX: e,
						scaleY: e
					});
				}
				i.set({
					angle: c,
					flipX: l,
					flipY: u
				}), i.setPositionByOrigin(s, "center", "center"), d > 0 && xl(i, d), i.filters && i.filters.length > 0 && i.applyFilters(), i.setCoords(), n.requestRenderAll(), N(), P(), F("Replaced image");
			} catch {}
		},
		alignSelected: (e) => {
			me(e);
		},
		groupSelected: () => {
			fe();
		},
		ungroupSelected: () => {
			pe();
		},
		reorderLayer: (e) => {
			let t = b.current;
			if (!t) return;
			let n = t.getActiveObject();
			n && (e === "up" ? t.bringObjectForward(n) : t.sendObjectBackwards(n), t.requestRenderAll(), N(), F(`Moved layer ${e}`));
		},
		performLayerAction: (e, t) => {
			let n = b.current;
			if (!n) return;
			let r = le(e);
			if (r) {
				if (t === "lock") {
					let e = !r.sandboxLocked;
					r.sandboxLocked = e, r.set({
						lockMovementX: e,
						lockMovementY: e,
						lockRotation: e,
						lockScalingX: e,
						lockScalingY: e,
						hasControls: !e,
						selectable: !e
					}), n.requestRenderAll(), N(), P(), F(e ? "Locked layer" : "Unlocked layer");
				} else if (t === "hide") {
					let e = r.visible !== !1;
					r.set("visible", !e), e && n.getActiveObject() === r && n.discardActiveObject(), n.requestRenderAll(), N(), P(), F(e ? "Hid layer" : "Showed layer");
				} else t === "duplicate" ? r.clone([...pl]).then((e) => {
					let t = e;
					t.sandboxId = ml(), t.sandboxName = `${r.sandboxName ?? "Layer"} Copy`, t.set({
						left: (r.left ?? 0) + 24,
						top: (r.top ?? 0) + 24
					}), gl(t, S.current), n.add(t), n.setActiveObject(t), n.requestRenderAll(), N(), P(), F("Duplicated layer");
				}) : t === "delete" && (n.remove(r), n.getActiveObject() === r && n.discardActiveObject(), n.requestRenderAll(), N(), P(), F("Deleted layer"));
			}
		},
		deleteSelected: () => {
			let e = b.current;
			if (!e) return;
			let t = e.getActiveObjects().filter((e) => !e.sandboxLocked);
			if (t.length !== 0) {
				for (let n of t) e.remove(n);
				e.discardActiveObject(), e.requestRenderAll(), N(), f(null), F("Deleted layer");
			}
		},
		exportPng: () => {
			let t = b.current;
			if (!t) return null;
			let n = t.getWidth(), r = t.getHeight(), i = [...t.viewportTransform ?? [
				1,
				0,
				0,
				1,
				0,
				0
			]], a = t.getActiveObject();
			ee.current = !0;
			try {
				return t.discardActiveObject(), t.setDimensions({
					width: e.width,
					height: e.height
				}, { backstoreOnly: !0 }), t.setViewportTransform([
					1,
					0,
					0,
					1,
					0,
					0
				]), t.renderAll(), t.toDataURL({
					format: "png",
					left: 0,
					top: 0,
					width: e.width,
					height: e.height,
					multiplier: 1
				});
			} finally {
				ee.current = !1, t.setDimensions({
					width: n,
					height: r
				}, { backstoreOnly: !0 }), t.setViewportTransform(i), a && t.setActiveObject(a), t.requestRenderAll();
			}
		},
		fitCanvas: () => {
			I();
		},
		setZoomPreset: (e) => {
			ge(e);
		},
		loadFromHtml: async (e) => {
			await ce(e);
		},
		reloadIfChanged: async (e) => {
			if (!e.trim() || e === x.current) return !1;
			let t = b.current?.getActiveObject(), n = t && !(t instanceof fc) ? t.sandboxId ?? null : null;
			if (await ce(e), n && b.current) {
				let e = le(n);
				e && (b.current.setActiveObject(e), b.current.requestRenderAll(), P());
			}
			return !0;
		},
		getAiContext: () => he()
	})), /* @__PURE__ */ m("div", {
		ref: v,
		"data-sandbox-fabric-artboard": !0,
		onDragOver: (e) => {
			e.dataTransfer.types.includes("Files") && (e.preventDefault(), e.dataTransfer.dropEffect = "copy", ae || oe(!0));
		},
		onDragLeave: (e) => {
			e.currentTarget.contains(e.relatedTarget) || oe(!1);
		},
		onDrop: (e) => {
			oe(!1);
			let t = Array.from(e.dataTransfer.files).filter((e) => e.type.startsWith("image/"));
			if (t.length === 0) return;
			e.preventDefault();
			let n = b.current, r;
			if (n && v.current) {
				let t = v.current.getBoundingClientRect(), i = n.viewportTransform;
				i && i[0] > 0 && (r = {
					x: (e.clientX - t.left - i[4]) / i[0],
					y: (e.clientY - t.top - i[5]) / i[3]
				});
			}
			for (let e of t) {
				let t = new FileReader();
				t.onload = () => {
					typeof t.result == "string" && de(t.result, r);
				}, t.readAsDataURL(e);
			}
		},
		className: "relative h-full w-full overflow-hidden bg-muted/40",
		children: [
			/* @__PURE__ */ p("canvas", {
				ref: y,
				className: "block"
			}),
			ae ? /* @__PURE__ */ p("div", {
				className: "pointer-events-none absolute inset-3 z-20 flex items-center justify-center rounded-xl border-2 border-dashed border-primary/70 bg-primary/10 backdrop-blur-xs",
				children: /* @__PURE__ */ p("span", {
					className: "rounded-lg bg-popover/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-md",
					children: /* @__PURE__ */ p(k, { children: "Drop image to add to artboard" })
				})
			}) : null,
			/* @__PURE__ */ m("div", {
				"data-sandbox-zoom-pill": !0,
				className: "absolute right-2.5 bottom-2.5 z-10 flex items-center gap-0.5 rounded-lg border border-border/60 bg-popover/90 p-0.5 font-mono text-3xs text-muted-foreground shadow-sm backdrop-blur-sm",
				children: [
					/* @__PURE__ */ m("span", {
						className: "px-1.5 opacity-80",
						children: [
							e.width,
							"×",
							e.height
						]
					}),
					/* @__PURE__ */ p("span", { className: "h-3 w-px bg-border/60" }),
					/* @__PURE__ */ p("button", {
						type: "button",
						onClick: () => ge("50"),
						"aria-label": _`Zoom 50%`,
						className: `cursor-pointer rounded px-1.5 py-0.5 transition-colors hover:bg-accent/60 hover:text-foreground ${re === 50 ? "bg-accent text-foreground" : ""}`,
						children: "50%"
					}),
					/* @__PURE__ */ p("button", {
						type: "button",
						onClick: () => ge("100"),
						"aria-label": _`Zoom 100%`,
						className: `cursor-pointer rounded px-1.5 py-0.5 transition-colors hover:bg-accent/60 hover:text-foreground ${re === 100 ? "bg-accent text-foreground" : ""}`,
						children: "100%"
					}),
					/* @__PURE__ */ p("button", {
						type: "button",
						onClick: () => ge("fit"),
						"aria-label": _`Fit canvas`,
						className: "cursor-pointer rounded px-1.5 py-0.5 transition-colors hover:bg-accent/60 hover:text-foreground",
						children: /* @__PURE__ */ p(k, { children: "Fit" })
					}),
					/* @__PURE__ */ p("span", { className: "h-3 w-px bg-border/60" }),
					/* @__PURE__ */ m("span", {
						className: "px-1.5 tabular-nums text-foreground/85",
						children: [re, "%"]
					})
				]
			})
		]
	});
}), Fl = {
	artboards: [],
	activeArtboard: null,
	activeTool: "select",
	layers: [],
	selected: null,
	previewTabId: null,
	previewUrl: null,
	surfaceKind: "home"
}, Il = /* @__PURE__ */ new Set();
function Ll() {
	for (let e of Il) e();
}
function Rl(e) {
	Fl = {
		...Fl,
		...e
	}, Ll();
}
function zl(e) {
	Fl = {
		...Fl,
		activeArtboard: e,
		surfaceKind: "artboard"
	}, Ll();
}
function Bl() {
	let [, e] = l(0);
	return a(() => {
		let t = () => e((e) => e + 1);
		return Il.add(t), () => {
			Il.delete(t);
		};
	}, []), Fl;
}
async function Vl(e) {
	let t = await C(`/artboards?${new URLSearchParams({
		scope: e ? "project" : "studio",
		...e ? { workspaceRoot: e } : {}
	}).toString()}`).catch(() => null);
	if (!t?.ok) return;
	let n = await t.json().catch(() => null);
	n?.artboards && Rl({ artboards: n.artboards });
}
function Hl() {
	let e = _(), t = S(), n = Bl(), r = c(null), [o, s] = l(!1);
	a(() => {
		let t = e.workspace.consumeHandoff("design");
		t?.artboard ? zl(t.artboard) : t?.tabId && (E(t.tabId), Rl({
			previewTabId: t.tabId,
			previewUrl: t.url ?? null,
			surfaceKind: "preview"
		}));
	}, [e]), a(() => {
		Vl(t.workspaceRoot);
	}, [t.workspaceRoot]);
	let u = i(async () => {
		if (!o) {
			s(!0);
			try {
				let e = await C("/artboards", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						scope: t.workspaceRoot ? "project" : "studio",
						...t.workspaceRoot ? { workspaceRoot: t.workspaceRoot } : {},
						preset: "custom",
						title: `Artboard ${Fl.artboards.length + 1}`,
						width: 1080,
						height: 1350
					})
				}), n = e.ok ? await e.json().catch(() => null) : null;
				n?.artboard && (await Vl(t.workspaceRoot), zl(n.artboard));
			} finally {
				s(!1);
			}
		}
	}, [o, t.workspaceRoot]), d = i((e) => {
		n.activeArtboard && C("/artboards/save", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				scope: t.workspaceRoot ? "project" : "studio",
				...t.workspaceRoot ? { workspaceRoot: t.workspaceRoot } : {},
				fileName: n.activeArtboard.fileName,
				html: e
			})
		});
	}, [t.workspaceRoot, n.activeArtboard]);
	if (n.surfaceKind === "preview" && n.previewTabId && t.environmentId && t.threadId) {
		let r = e.preview.Surface;
		return /* @__PURE__ */ m("div", {
			className: "flex h-full min-h-0 flex-col bg-background",
			children: [/* @__PURE__ */ m("div", {
				className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3",
				children: [/* @__PURE__ */ m("span", {
					className: "text-xs font-medium text-foreground",
					children: ["Live Preview Inspector ", n.previewUrl ? `— ${n.previewUrl}` : ""]
				}), /* @__PURE__ */ p("div", {
					className: "flex items-center gap-2",
					children: /* @__PURE__ */ p(y, {
						size: "xs",
						variant: "outline",
						onClick: () => Rl({ surfaceKind: "home" }),
						children: "Design Home"
					})
				})]
			}), /* @__PURE__ */ p("div", {
				className: "relative min-h-0 flex-1",
				children: /* @__PURE__ */ p(r, {
					environmentId: t.environmentId,
					threadId: t.threadId,
					tabId: n.previewTabId,
					visible: !0,
					interceptPointer: !0,
					overlay: O
				})
			})]
		});
	}
	if (n.surfaceKind === "artboard" && n.activeArtboard) {
		let t = n.activeArtboard, i = `/api/extensions/${encodeURIComponent(e.extensionId)}/srv/artboard-file/${encodeURIComponent(t.fileName)}`;
		return /* @__PURE__ */ m("div", {
			className: "relative flex h-full min-h-0 flex-col bg-background",
			children: [/* @__PURE__ */ m("div", {
				className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3",
				children: [/* @__PURE__ */ m("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ p(y, {
							size: "xs",
							variant: "ghost",
							onClick: () => Rl({
								surfaceKind: "home",
								activeArtboard: null
							}),
							children: "All Artboards"
						}),
						/* @__PURE__ */ p("span", {
							className: "text-xs font-medium text-foreground",
							children: t.title
						}),
						/* @__PURE__ */ m("span", {
							className: "text-[11px] text-muted-foreground",
							children: [
								t.width,
								"×",
								t.height
							]
						})
					]
				}), /* @__PURE__ */ p(y, {
					size: "xs",
					variant: "outline",
					onClick: () => e.setWorkspaceMode("code"),
					children: "Back to Build"
				})]
			}), /* @__PURE__ */ m("div", {
				className: "relative flex min-h-0 flex-1",
				children: [/* @__PURE__ */ p(Pl, {
					ref: r,
					artboard: t,
					artboardUrl: i,
					fetchCredentials: "include",
					activeTool: n.activeTool,
					onSelectTool: (e) => Rl({ activeTool: e }),
					onLayersChange: (e) => Rl({ layers: e }),
					onSelectionChange: (e) => Rl({ selected: e }),
					onPersistHtml: (e) => d(e)
				}), /* @__PURE__ */ p(Ce, {
					activeTool: n.activeTool,
					onSelectTool: (e) => Rl({ activeTool: e }),
					onInsertShape: (e) => r.current?.insertShape(e),
					onInsertText: () => r.current?.insertText("Heading"),
					onResetView: () => r.current?.fitCanvas()
				})]
			})]
		});
	}
	return /* @__PURE__ */ m("div", {
		className: "flex h-full min-h-0 flex-col bg-background",
		children: [/* @__PURE__ */ m("div", {
			className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-4",
			children: [/* @__PURE__ */ p("span", {
				className: "text-xs font-semibold text-foreground",
				children: "Design Studio"
			}), /* @__PURE__ */ m("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ p(y, {
					size: "xs",
					variant: "default",
					disabled: o,
					onClick: () => void u(),
					children: o ? "Creating..." : "New Artboard"
				}), /* @__PURE__ */ p(y, {
					size: "xs",
					variant: "outline",
					onClick: () => e.setWorkspaceMode("code"),
					children: "Switch to Build"
				})]
			})]
		}), /* @__PURE__ */ m("div", {
			className: "mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 overflow-y-auto p-6",
			children: [/* @__PURE__ */ m("div", { children: [/* @__PURE__ */ p("h1", {
				className: "text-lg font-semibold tracking-tight text-foreground",
				children: "Design Studio"
			}), /* @__PURE__ */ p("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: "Create interactive artboards or inspect live app previews—running as a standalone Design Mode DLC."
			})] }), n.artboards.length === 0 ? /* @__PURE__ */ m("div", {
				className: "flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border/80 bg-card/40 p-6",
				children: [
					/* @__PURE__ */ p("p", {
						className: "text-sm font-medium text-foreground",
						children: "No artboards yet"
					}),
					/* @__PURE__ */ p("p", {
						className: "text-xs text-muted-foreground",
						children: "Create your first artboard to sketch layouts, or open any app preview in Design Mode."
					}),
					/* @__PURE__ */ p(y, {
						size: "sm",
						variant: "default",
						disabled: o,
						onClick: () => void u(),
						children: "Create Artboard"
					})
				]
			}) : /* @__PURE__ */ p("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: n.artboards.map((e) => /* @__PURE__ */ m("button", {
					type: "button",
					onClick: () => zl(e),
					className: "flex cursor-pointer flex-col items-start justify-between rounded-xl border border-border/75 bg-card/60 p-4 text-left transition-colors hover:bg-accent/50",
					children: [/* @__PURE__ */ p("span", {
						className: "text-sm font-medium text-foreground",
						children: e.title
					}), /* @__PURE__ */ m("span", {
						className: "mt-2 text-[11px] text-muted-foreground",
						children: [
							e.width,
							"×",
							e.height,
							" · ",
							e.preset
						]
					})]
				}, e.fileName))
			})]
		})]
	});
}
function Ul() {
	let e = Bl();
	return /* @__PURE__ */ m("div", {
		className: "flex h-full min-h-0 flex-col",
		children: [/* @__PURE__ */ p(x, { title: "Design Explorer" }), /* @__PURE__ */ m("div", {
			className: "flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-xs",
			children: [
				/* @__PURE__ */ m("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ p("span", {
						className: "font-medium text-muted-foreground",
						children: "Artboards"
					}), /* @__PURE__ */ p("span", {
						className: "text-[11px] text-muted-foreground",
						children: e.artboards.length
					})]
				}),
				e.artboards.map((e) => /* @__PURE__ */ m("button", {
					type: "button",
					onClick: () => zl(e),
					className: "flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-accent",
					children: [/* @__PURE__ */ p("span", {
						className: "truncate font-medium text-foreground",
						children: e.title
					}), /* @__PURE__ */ m("span", {
						className: "text-[10px] text-muted-foreground",
						children: [
							e.width,
							"×",
							e.height
						]
					})]
				}, e.fileName)),
				e.layers.length > 0 ? /* @__PURE__ */ m(f, { children: [/* @__PURE__ */ p("div", {
					className: "mt-2 font-medium text-muted-foreground",
					children: "Layers"
				}), e.layers.map((e) => /* @__PURE__ */ p("div", {
					className: "truncate rounded px-2 py-1 text-[11px] text-foreground/90",
					children: e.name || e.kind
				}, e.id))] }) : null
			]
		})]
	});
}
// src/ui.tsx
function Wl({ sdk: e }) {
	return /* @__PURE__ */ m("div", {
		className: "flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4",
		children: [/* @__PURE__ */ m("div", { children: [/* @__PURE__ */ m("div", {
			className: "flex items-center gap-2 text-sm font-medium text-foreground",
			children: [/* @__PURE__ */ m("svg", {
				"aria-hidden": "true",
				className: "size-4 text-primary",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ p("circle", {
						cx: "13.5",
						cy: "6.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ p("circle", {
						cx: "17.5",
						cy: "10.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ p("circle", {
						cx: "8.5",
						cy: "7.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ p("circle", {
						cx: "6.5",
						cy: "12.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ p("path", { d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" })
				]
			}), /* @__PURE__ */ p("span", { children: "Design Mode" })]
		}), /* @__PURE__ */ p("p", {
			className: "mt-1.5 text-xs text-muted-foreground",
			children: "Sketch interactive UI artboards, inspect layers, and edit live apps visually."
		})] }), /* @__PURE__ */ p("div", {
			className: "mt-4 flex gap-2",
			children: /* @__PURE__ */ p("button", {
				type: "button",
				onClick: () => e.setWorkspaceMode("design"),
				className: "inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent",
				children: "Open Design"
			})
		})]
	});
}
var Gl = {
	id: "sandbox.design",
	activate(e) {
		g(e);
		let t = [];
		t.push(e.registerSlot({
			kind: "workspace-mode",
			id: "design",
			label: "Design",
			description: "Visual artboard and live DOM/React design studio.",
			order: 20,
			render: () => null
		})), t.push(e.registerSlot({
			kind: "sidebar",
			id: "design",
			label: "Design Explorer",
			order: 20,
			render: () => /* @__PURE__ */ p(Ul, {})
		})), t.push(e.registerSlot({
			kind: "main-canvas",
			id: "design",
			label: "Design Studio",
			order: 20,
			render: () => /* @__PURE__ */ p(Hl, {})
		})), t.push(e.registerSlot({
			kind: "home-card",
			id: "design-launcher",
			label: "Design Mode",
			order: 20,
			render: () => /* @__PURE__ */ p(Wl, { sdk: e })
		})), t.push(e.registerMentionSource({
			id: "design-artboards",
			fetchItems: async ({ workspaceRoot: e }) => {
				let t = await C(`/assets?${new URLSearchParams({
					scope: e ? "project" : "studio",
					...e ? { workspaceRoot: e } : {}
				}).toString()}`).catch(() => null);
				return t?.ok ? ((await t.json().catch(() => null))?.assets ?? []).map((e) => ({
					path: e.fileName,
					label: e.title,
					kind: "asset"
				})) : [];
			}
		})), t.push(e.registerArtifactAction({
			id: "open-in-design-mode",
			targets: ["image", "html-render"],
			label: "Edit in Design",
			run: async (t) => {
				let n = t.workspaceRoot ? "project" : "studio";
				if (t.target === "image" && (t.filePath || t.htmlSourcePath)) {
					let r = await C("/artboards/resolve-source", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({
							scope: n,
							...t.workspaceRoot ? { workspaceRoot: t.workspaceRoot } : {},
							...t.filePath ? { imagePath: t.filePath } : {},
							...t.htmlSourcePath ? { htmlSourcePath: t.htmlSourcePath } : {},
							title: t.title
						})
					}).then((e) => e.ok ? e.json() : null).catch(() => null);
					if (r?.matched && r.artboard) {
						zl(r.artboard), e.workspace.requestMode("design", { artboard: r.artboard });
						return;
					}
				}
				let r = t.readHtml ? await t.readHtml() : void 0, i = await C("/artboards", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						scope: n,
						...t.workspaceRoot ? { workspaceRoot: t.workspaceRoot } : {},
						preset: "custom",
						title: t.title,
						width: t.width ?? 1080,
						height: t.height ?? 1350,
						...r ? { initialHtml: r } : {}
					})
				}), a = i.ok ? await i.json().catch(() => null) : null;
				a?.artboard && (zl(a.artboard), e.workspace.requestMode("design", { artboard: a.artboard }));
			}
		})), t.push(e.registerPreviewToolbarAction({
			id: "open-preview-in-design",
			label: "Design",
			run: ({ tabId: t, url: n }) => {
				e.workspace.requestMode("design", {
					tabId: t,
					url: n
				});
			}
		}));
		let n = null, r = (t) => {
			n?.(), n = null, t && (n = e.http.subscribeSse("/events", { threadId: t }, (t, n) => {
				if (t === "state" && n && typeof n == "object" && "mode" in n) {
					let t = n.mode;
					(t === "design" || t === "code") && e.setWorkspaceMode(t);
				}
			}));
		};
		return r(e.workspace.getActiveScope().threadId), t.push(e.workspace.subscribeScope((e) => r(e.threadId))), () => {
			n?.(), g(null);
			for (let e of t) e();
		};
	}
};
export { Gl as default };
