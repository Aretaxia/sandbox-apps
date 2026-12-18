// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
t(), t().Component, t().Fragment, t().Suspense;
var n = (...e) => t().createContext(...e), r = (...e) => t().useCallback(...e), i = (...e) => t().useEffect(...e), a = (...e) => t().useRef(...e), o = (...e) => t().useState(...e), s = (...e) => t().useSyncExternalStore(...e), c = /* @__PURE__ */ e(((e) => {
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
})), l = /* @__PURE__ */ e(((e, t) => {
	t.exports = c();
})), u = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), d = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), f = (e) => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) => n ? n.toUpperCase() : t.toLowerCase()), p = (e) => {
	let t = f(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, m = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
}, ee = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
	return !1;
}, h = l(), g = (0, h.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, h.createElement)("svg", {
	ref: c,
	...m,
	width: t,
	height: t,
	stroke: e,
	strokeWidth: r ? Number(n) * 24 / Number(t) : n,
	className: u("lucide", i),
	...!a && !ee(s) && { "aria-hidden": "true" },
	...s
}, [...o.map(([e, t]) => (0, h.createElement)(e, t)), ...Array.isArray(a) ? a : [a]])), _ = (e, t) => {
	let n = (0, h.forwardRef)(({ className: n, ...r }, i) => (0, h.createElement)(g, {
		ref: i,
		iconNode: t,
		className: u(`lucide-${d(p(e))}`, `lucide-${e}`, n),
		...r
	}));
	return n.displayName = p(e), n;
}, te = _("sliders-horizontal", [
	["path", {
		d: "M10 5H3",
		key: "1qgfaw"
	}],
	["path", {
		d: "M12 19H3",
		key: "yhmn1j"
	}],
	["path", {
		d: "M14 3v4",
		key: "1sua03"
	}],
	["path", {
		d: "M16 17v4",
		key: "1q0r14"
	}],
	["path", {
		d: "M21 12h-9",
		key: "1o4lsq"
	}],
	["path", {
		d: "M21 19h-5",
		key: "1rlt1p"
	}],
	["path", {
		d: "M21 5h-7",
		key: "1oszz2"
	}],
	["path", {
		d: "M8 10v4",
		key: "tgpxqk"
	}],
	["path", {
		d: "M8 12H3",
		key: "a7s4jb"
	}]
]), ne = _("triangle-alert", [
	["path", {
		d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
		key: "wmoenq"
	}],
	["path", {
		d: "M12 9v4",
		key: "juzpu7"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]), v = /* @__PURE__ */ function(e) {
	return e.Normal = "normal", e.Coarse = "coarse", e.Fine = "fine", e;
}({}), re = /* @__PURE__ */ function(e) {
	return e[e.Up = 1] = "Up", e[e.Down = -1] = "Down", e;
}({}), ie = {
	[v.Normal]: 1,
	[v.Coarse]: 10,
	[v.Fine]: .1
}, ae = (e) => Math.max(0, -Math.floor(Math.log10(e)));
function oe(e, t, n) {
	let r = 10 ** ae(n);
	return Math.min(t.max, Math.max(t.min, Math.round(e * r) / r));
}
function se(e) {
	return e.shiftKey ? v.Coarse : e.altKey ? v.Fine : v.Normal;
}
function y(e, t, n, r) {
	let i = n.step * ie[r];
	return oe(e + t * i, n, i);
}
function ce(e, t, n, r) {
	let i = r.step * ie[n];
	return oe(e + t * i, r, i);
}
var le = /* @__PURE__ */ function(e) {
	return e.Step = "step", e.Precise = "precise", e;
}({});
le.Step, le.Precise;
var b = /* @__PURE__ */ function(e) {
	return e.Click = "click", e.Scrub = "scrub", e;
}({}), ue = 3, de = (e) => Math.abs(e) > ue ? b.Scrub : b.Click, fe = (e) => ({
	make: (t) => `${e}-[${t}]`,
	owns: (t) => t.replace(/^-/, "").startsWith(`${e}-`)
}), pe = [
	0,
	.5,
	1,
	1.5,
	2,
	2.5,
	3,
	3.5,
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	11,
	12,
	14,
	16,
	20,
	24,
	28,
	32,
	36,
	40,
	44,
	48,
	52,
	56,
	60,
	64,
	72,
	80,
	96
], me = 4, he = 16, ge = /^(-?[\d.]+)(px|rem|%)?$/, _e = {
	"50%": "1/2",
	"100%": "full",
	"25%": "1/4",
	"75%": "3/4"
};
function ve(e, t) {
	let n = t.startsWith("-") ? `-${e}-[${t.slice(1)}]` : `${e}-[${t}]`;
	if (t === "auto") return `${e}-auto`;
	let r = ge.exec(t);
	if (!r) return n;
	let i = r[1] ?? "", a = i.startsWith("-"), o = a ? "-" : "", s = Math.abs(Number(i));
	if (r[2] === "%") {
		let t = _e[`${s}%`];
		return t && (!a || t !== "full") ? `${o}${e}-${t}` : n;
	}
	let c = r[2] === "rem" ? s * he : s;
	if (c === 1) return `${o}${e}-px`;
	let l = c / me;
	return pe.includes(l) && !(a && l === 0) ? `${o}${e}-${l}` : n;
}
var ye = {
	...Object.fromEntries(Object.entries({
		20: "xs",
		24: "sm",
		28: "md",
		32: "lg",
		36: "xl",
		42: "2xl",
		48: "3xl",
		56: "4xl",
		64: "5xl",
		72: "6xl",
		80: "7xl"
	}).map(([e, t]) => [`${Number(e) * he}px`, t])),
	"65ch": "prose",
	"640px": "screen-sm",
	"1536px": "screen-2xl"
}, x = {
	"100%": "full",
	"fit-content": "fit",
	"min-content": "min",
	"max-content": "max"
}, be = { none: "none" }, S = {
	"100vh": "screen",
	"100dvh": "dvh",
	"100svh": "svh",
	"100lvh": "lvh"
}, xe = Object.fromEntries([...pe.filter((e) => e > 0 && e !== .5).map((e) => [`${e * me}px`, String(e)]), ["1px", "px"]]), C = { "0px": "0" }, Se = {
	w: {
		...x,
		auto: "auto",
		"100vw": "screen",
		...C
	},
	h: {
		...x,
		auto: "auto",
		...S,
		...C
	},
	"min-w": {
		...x,
		...C
	},
	"max-w": {
		...x,
		...be,
		...ye,
		...C
	},
	"min-h": {
		...x,
		...S,
		...C
	},
	"max-h": {
		...x,
		...be,
		...S,
		...xe,
		...C
	}
}, Ce = /^(-?[\d.]+)(px|rem)?$/;
function we(e) {
	let t = Ce.exec(e);
	return t ? `${Number(t[1]) * (t[2] === "rem" ? he : 1)}px` : e;
}
var w = (e) => ({
	make: (t) => {
		let n = Se[e]?.[we(t)];
		return n ? `${e}-${n}` : `${e}-[${t}]`;
	},
	owns: fe(e).owns
}), T = (e) => ({
	make: (t) => ve(e, t),
	owns: fe(e).owns
}), Te = [
	"static",
	"relative",
	"absolute",
	"fixed",
	"sticky"
], Ee = /^repeat\(\s*(\d+)\s*,\s*minmax\(\s*0\s*,\s*1fr\s*\)\s*\)$/;
function De(e) {
	let t = fe(e);
	return {
		make: (n) => {
			let r = n.replace(/_/g, " ").trim();
			if (r === "none") return `${e}-none`;
			let i = Ee.exec(r);
			if (i) {
				let t = Number(i[1]);
				if (Number.isInteger(t) && t >= 1 && t <= 12) return `${e}-${t}`;
			}
			return t.make(n);
		},
		owns: t.owns
	};
}
[...Te], w("w"), w("h"), w("min-w"), w("max-w"), w("min-h"), w("max-h"), T("top"), T("right"), T("bottom"), T("left"), fe("z").owns, De("grid-cols"), De("grid-rows");
// src/core/live-edit/live-fields.ts
var E = /* @__PURE__ */ function(e) {
	return e.Text = "text", e.Color = "color", e.Fill = "fill", e.FontSize = "fontSize", e.FontWeight = "fontWeight", e.Padding = "padding", e.Margin = "margin", e.Gap = "gap", e.Radius = "radius", e.Class = "class", e;
}({}), D = /* @__PURE__ */ function(e) {
	return e.All = "", e.X = "x", e.Y = "y", e.Top = "t", e.Right = "r", e.Bottom = "b", e.Left = "l", e;
}({});
D.All, D.X, D.Y, D.Top, D.Right, D.Bottom, D.Left, E.Color, E.Fill, E.FontSize, E.FontWeight, E.Padding, E.Margin, E.Gap, E.Radius;
var O = /* @__PURE__ */ function(e) {
	return e.Opacity = "opacity", e.Rotate = "rotate", e.TranslateX = "translate-x", e.TranslateY = "translate-y", e.Width = "width", e.Height = "height", e.Scale = "scale", e.FlipX = "flip-x", e.FlipY = "flip-y", e.Hidden = "hidden", e.Blend = "blend", e.FontFamily = "font-family", e.Tracking = "tracking", e.Leading = "leading", e.TextAlign = "text-align", e.Case = "case", e.Italic = "italic", e.Decoration = "decoration", e.Clamp = "clamp", e.Direction = "direction", e.Items = "items", e.Justify = "justify", e.Wrap = "wrap", e.Shadow = "shadow", e.Filter = "filter", e.Backdrop = "backdrop", e.Border = "border", e.Display = "display", e;
}({});
O.Opacity, O.Rotate, O.TranslateX, O.TranslateY, O.Width, O.Height, O.Scale, O.FlipX, O.FlipY, O.Hidden, O.Blend, O.FontFamily, O.Tracking, O.Leading, O.TextAlign, O.Case, O.Italic, O.Decoration, O.Clamp, O.Direction, O.Items, O.Justify, O.Wrap, O.Shadow, O.Filter, O.Backdrop, O.Display, O.Border;
// src/core/react/designWorkspaceStore.ts
var Oe = {
	status: "idle",
	promptLabel: null,
	baselineDiff: ""
};
function ke() {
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
		aiReview: Oe,
		undoStack: [],
		redoStack: []
	};
}
var Ae = {
	mode: "code",
	...ke()
}, je = 30, Me = "sandbox.design.diagnostics.v1";
function Ne() {
	if (typeof window > "u") return [];
	try {
		let e = window.sessionStorage.getItem(Me);
		if (!e) return [];
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => !!(e && typeof e == "object")).slice(0, je) : [];
	} catch {
		return [];
	}
}
function Pe(e) {
	if (typeof window < "u") try {
		e.length === 0 ? window.sessionStorage.removeItem(Me) : window.sessionStorage.setItem(Me, JSON.stringify(e));
	} catch {}
}
var Fe = Ne(), Ie = /* @__PURE__ */ new Set();
function Le() {
	if (Fe.length !== 0) {
		Fe = [], Pe(Fe);
		for (let e of Ie) e();
	}
}
function Re() {
	return s((e) => (Ie.add(e), () => {
		Ie.delete(e);
	}), () => Fe, () => Fe);
}
function ze(e) {
	let t = (e) => {
		switch (e) {
			case "failed": return "Failed";
			case "preview-only": return "Preview only";
			case "blocked": return "Blocked";
			case "css-fallback": return "CSS fallback";
		}
	}, n = [
		"## Design Mode Diagnostics Report",
		`- **Surface:** ${e.surface}`,
		...e.activeUrl ? [`- **URL:** \`${e.activeUrl}\``] : [],
		...e.workspaceRoot ? [`- **Workspace:** \`${e.workspaceRoot}\``] : [],
		`- **Working (recent saved edits):** ${e.recentEdits.length}`,
		`- **Failing / Issues recorded:** ${e.diagnostics.length}`,
		"",
		"### Working"
	];
	if (e.recentEdits.length === 0) n.push("- None recorded in this session.");
	else for (let t of e.recentEdits.slice(0, 10)) {
		let e = t.file.split(/[\\/]/).pop() || t.file;
		n.push(`- ${t.summary} (\`${e}:${t.line}\`)`);
	}
	return n.push("", "### Failing / Preview-only / Blocked"), e.diagnostics.length === 0 ? n.push("- No issues recorded.") : e.diagnostics.forEach((e, r) => {
		let i = [e.targetLabel, e.selector ? `\`${e.selector}\`` : void 0].filter(Boolean), a = i.length > 0 ? i.join(" ") : "Not specified", o = e.file ? `\`${e.file}${e.line === void 0 ? "" : `:${e.line}`}\`` : "Unresolved", s = (e.count ?? 1) > 1 ? ` (×${e.count})` : "";
		n.push(`${r + 1}. **[${t(e.status)}] ${e.action}**${s}`, `   - **Target:** ${a}`, `   - **File:** ${o}`, `   - **Reason:** ${e.reason}`);
	}), n.join("\n");
}
var Be = /* @__PURE__ */ new Set();
function Ve(e) {
	for (let t of Be) t(e);
}
function He(e) {
	return Be.add(e), () => {
		Be.delete(e);
	};
}
function Ue() {
	return Ae;
}
var k = "__default__", We = /* @__PURE__ */ new Map(), Ge = [], Ke = /* @__PURE__ */ new Set();
function qe() {
	for (let e of Ke) e();
}
function Je(e) {
	return Ke.add(e), () => {
		Ke.delete(e);
	};
}
function Ye() {
	return Ge;
}
function Xe() {
	return s(Je, Ye, Ye);
}
function Ze() {
	Ge = [], We.set(k, Ge), qe();
}
// \0sandbox-host-external:react/jsx-runtime
var A = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime, Qe = A().Fragment, j = (...e) => A().jsx(...e), M = (...e) => A().jsxs(...e), $e = [
	{
		value: "",
		label: "Default"
	},
	{
		value: "system-ui, -apple-system, sans-serif",
		label: "System Sans"
	},
	{
		value: "Inter, sans-serif",
		label: "Inter"
	},
	{
		value: "Geist, sans-serif",
		label: "Geist"
	},
	{
		value: "'Plus Jakarta Sans', sans-serif",
		label: "Plus Jakarta Sans"
	},
	{
		value: "'Space Grotesk', sans-serif",
		label: "Space Grotesk"
	},
	{
		value: "'Playfair Display', serif",
		label: "Playfair Display"
	},
	{
		value: "Georgia, serif",
		label: "Serif"
	},
	{
		value: "'JetBrains Mono', monospace",
		label: "JetBrains Mono"
	}
], et = [
	{
		value: "300",
		label: "Light"
	},
	{
		value: "400",
		label: "Normal"
	},
	{
		value: "500",
		label: "Medium"
	},
	{
		value: "600",
		label: "Semibold"
	},
	{
		value: "700",
		label: "Bold"
	},
	{
		value: "800",
		label: "Extra"
	}
], tt = [
	"1",
	"1.2",
	"1.4",
	"1.5",
	"1.75"
], nt = [
	{
		value: "-0.02em",
		label: "Tight"
	},
	{
		value: "0em",
		label: "Normal"
	},
	{
		value: "0.02em",
		label: "Wide"
	},
	{
		value: "0.06em",
		label: "Wider"
	}
], rt = {
	none: "none",
	sm: "0 1px 2px rgba(0, 0, 0, 0.08)",
	md: "0 4px 12px rgba(0, 0, 0, 0.14)",
	lg: "0 12px 28px rgba(0, 0, 0, 0.22)"
}, N = {
	min: 0,
	max: 2e3,
	step: 1
}, it = {
	min: -2e3,
	max: 2e3,
	step: 1
}, at = {
	min: 8,
	max: 160,
	step: 1
}, ot = {
	min: 0,
	max: 999,
	step: 1
}, st = {
	min: 0,
	max: 100,
	step: 5
}, ct = {
	min: 10,
	max: 300,
	step: 5
}, lt = {
	min: -360,
	max: 360,
	step: 1
};
function P(e, t) {
	if (!e) return t;
	let n = Number.parseFloat(e);
	return Number.isFinite(n) ? `${Math.round(n)}px` : t;
}
function ut(e) {
	if (!e) return "auto";
	let t = e.trim();
	if (t === "auto" || t === "fit-content" || t.endsWith("%")) return t;
	let n = Number.parseFloat(t);
	return Number.isFinite(n) ? `${Math.round(n)}px` : t;
}
function dt(e) {
	if (!e) return "400";
	let t = Number.parseInt(e, 10);
	if (!Number.isFinite(t)) {
		let t = e.toLowerCase();
		return t === "bold" ? "700" : t === "normal" ? "400" : "500";
	}
	return t <= 350 ? "300" : t <= 450 ? "400" : t <= 550 ? "500" : t <= 650 ? "600" : t <= 750 ? "700" : "800";
}
function ft(e) {
	let t = e ? Number.parseFloat(e) : 1;
	return Number.isFinite(t) ? String(Math.round(Math.min(1, Math.max(0, t)) * 100)) : "100";
}
function pt(e) {
	if (!e) return "0px";
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t >= 999 ? "9999px" : `${Math.round(t)}px` : "0px";
}
function mt(e, t) {
	return !e || e === "transparent" ? t : /^#[0-9a-f]{6}$/i.test(e) ? e.toLowerCase() : t;
}
function ht(e) {
	let t = (e ?? "").toLowerCase();
	return t.includes("flex") ? "flex" : t.includes("grid") ? "grid" : "block";
}
function gt(e) {
	return (e ?? "").toLowerCase().startsWith("column") ? "column" : "row";
}
function _t(e) {
	return (e ?? "").toLowerCase().startsWith("wrap") ? "wrap" : "nowrap";
}
function vt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "flex-start" || t === "start" ? "flex-start" : t === "center" ? "center" : t === "flex-end" || t === "end" ? "flex-end" : "stretch";
}
function yt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "center" ? "center" : t === "space-between" ? "space-between" : t === "flex-end" || t === "end" ? "flex-end" : "flex-start";
}
function bt(e) {
	return typeof e != "number" || !Number.isFinite(e) ? "3" : String(Math.min(4, Math.max(1, Math.round(e))));
}
function xt(e) {
	if (!e) return "";
	let t = e.toLowerCase();
	return t.includes("inter") ? "Inter, sans-serif" : t.includes("geist") ? "Geist, sans-serif" : t.includes("plus jakarta") ? "'Plus Jakarta Sans', sans-serif" : t.includes("space grotesk") ? "'Space Grotesk', sans-serif" : t.includes("playfair") ? "'Playfair Display', serif" : t.includes("jetbrains") || t.includes("ui-monospace") || t.includes("monospace") ? "'JetBrains Mono', monospace" : t.includes("georgia") || t.includes("ui-serif") ? "Georgia, serif" : "";
}
function St(e) {
	if (!e || e === "normal") return "1.5";
	let t = Number.parseFloat(e);
	if (!Number.isFinite(t)) return "1.5";
	let n = "1.5", r = 1e400;
	for (let e of tt) {
		let i = Math.abs(Number(e) - t);
		i < r && (r = i, n = e);
	}
	return n;
}
function Ct(e) {
	if (!e || e === "normal") return "0em";
	let t = Number.parseFloat(e);
	if (!Number.isFinite(t)) return "0em";
	let n = "0em", r = 1e400;
	for (let e of nt) {
		let i = Math.abs(Number.parseFloat(e.value) - t);
		i < r && (r = i, n = e.value);
	}
	return n;
}
function wt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "center" ? "center" : t === "right" || t === "end" ? "right" : "left";
}
function Tt(e) {
	let t = e ? Number.parseFloat(e) : 0;
	return !Number.isFinite(t) || t <= 0 ? "0px" : t >= 7 ? "8px" : t >= 5 ? "6px" : t >= 3 ? "4px" : t >= 2 ? "2px" : "1px";
}
function Et(e) {
	if (!e || e === "none") return "none";
	let t = [...e.matchAll(/(\d+(?:\.\d+)?)px/g)].map((e) => Number(e[1]))[2] ?? 0;
	return t >= 15 ? "lg" : t >= 6 ? "md" : "sm";
}
function Dt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "sticky" ? "sticky" : t === "absolute" || t === "fixed" ? "absolute" : "relative";
}
function Ot(e) {
	let t = (e ?? "").toLowerCase();
	return t === "hidden" || t === "clip" ? "hidden" : "visible";
}
function kt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "contain" ? "contain" : t === "fill" ? "fill" : "cover";
}
function F(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : null;
}
function At(e, t) {
	let n = e.trim();
	if (!n) return `0${t}`;
	if (/^(auto|fit-content|min-content|max-content)$/i.test(n)) return n.toLowerCase();
	if (/[a-z%]+$/i.test(n)) return n;
	let r = Number.parseFloat(n);
	return Number.isFinite(r) ? `${Math.round(r)}${t}` : n;
}
function jt(e, t, n, r) {
	let i = [];
	return (e !== 0 || t !== 0) && i.push(`translate(${e}px, ${t}px)`), n !== 100 && i.push(`scale(${Number((n / 100).toFixed(2))})`), r !== 0 && i.push(`rotate(${r}deg)`), i.length > 0 ? i.join(" ") : null;
}
function Mt(e, t, n) {
	if (t && t.trim().length > 0) return !0;
	let r = (n ?? e ?? "").trim().split(/[.#]/)[0] ?? "";
	return /^(h[1-6]|p|span|a|button|label|strong|em|small|li|figcaption|blockquote)$/i.test(r);
}
function Nt(e, t) {
	let n = (t ?? e ?? "").trim().split(/[.#]/)[0] ?? "";
	return /^(img|video|picture|svg)$/i.test(n);
}
var Pt = "h-7 rounded-md border border-transparent bg-muted/35 px-2 text-2xs text-foreground outline-none transition-colors hover:border-border/60 focus:border-ring/70", I = "h-7 w-full cursor-pointer rounded-md border border-transparent bg-muted/35 px-2 text-2xs text-foreground outline-none transition-colors hover:border-border/60 focus:border-ring/70", L = "rounded-md bg-muted/25 p-0.5";
function R(e, t = "") {
	return `cursor-pointer rounded-sm text-2xs font-medium transition-colors ${e ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"} ${t}`.trim();
}
function z(e = !1, t = "") {
	return `cursor-pointer rounded-md transition-colors ${e ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"} ${t}`.trim();
}
function B({ open: e }) {
	return /* @__PURE__ */ j("svg", {
		viewBox: "0 0 12 12",
		fill: "none",
		"aria-hidden": "true",
		className: `size-3 shrink-0 text-muted-foreground/70 transition-transform ${e ? "rotate-90" : ""}`,
		children: /* @__PURE__ */ j("path", {
			d: "M4.5 2.75L7.75 6L4.5 9.25",
			stroke: "currentColor",
			strokeWidth: "1.25",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
}
function V({ axis: e, ariaLabel: t, value: n, unit: r = "px", range: i, keywords: a, onCommit: s }) {
	let [c, l] = o(null), [u, d] = o(!1), f = c ?? n, p = (e) => {
		l(null);
		let t = At(e, r);
		t !== n && s(t);
	};
	return /* @__PURE__ */ M("div", {
		className: `flex h-7 items-center rounded-md border bg-muted/35 transition-colors ${u ? "border-ring/70 bg-muted/50" : "border-transparent hover:border-border/60 focus-within:border-ring/70"}`,
		children: [
			/* @__PURE__ */ j("span", {
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.preventDefault();
					let t = e.currentTarget;
					t.setPointerCapture(e.pointerId);
					let a = e.clientX, o = F(n) ?? 0, c = o, u = !1, f = (e) => {
						let t = e.clientX - a;
						(u || de(t) === b.Scrub) && (u = !0, d(!0), c = y(o, t, i, se(e)), l(`${Math.round(c)}${r}`));
					}, p = () => {
						if (t.removeEventListener("pointermove", f), t.removeEventListener("pointerup", p), t.removeEventListener("pointercancel", p), d(!1), u) {
							let e = `${Math.round(c)}${r}`;
							l(null), e !== n && s(e);
						}
					};
					t.addEventListener("pointermove", f), t.addEventListener("pointerup", p), t.addEventListener("pointercancel", p);
				},
				className: "flex h-full shrink-0 cursor-ew-resize select-none items-center pl-2 pr-1 font-mono text-3xs text-muted-foreground/80 transition-colors hover:text-foreground",
				children: e
			}),
			/* @__PURE__ */ j("input", {
				type: "text",
				"aria-label": t,
				value: f,
				onChange: (e) => l(e.target.value),
				onBlur: (e) => p(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter") e.currentTarget.blur();
					else if (e.key === "Escape") l(null), e.currentTarget.blur();
					else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
						e.preventDefault();
						let t = ce(F(f) ?? 0, e.key === "ArrowUp" ? re.Up : re.Down, se(e), i), n = `${Math.round(t)}${r}`;
						l(null), s(n);
					}
				},
				className: "h-full min-w-0 flex-1 bg-transparent px-1 font-mono text-2xs text-foreground outline-none"
			}),
			a && a.length > 0 ? /* @__PURE__ */ M("select", {
				"aria-label": `${t} preset`,
				value: a.includes(n) ? n : "",
				onChange: (e) => {
					e.target.value && (l(null), s(e.target.value));
				},
				className: "h-full w-4 shrink-0 cursor-pointer bg-transparent pr-1 text-3xs text-muted-foreground/70 outline-none hover:text-foreground",
				children: [/* @__PURE__ */ j("option", {
					value: "",
					disabled: !0,
					children: "▾"
				}), a.map((e) => /* @__PURE__ */ j("option", {
					value: e,
					children: e
				}, e))]
			}) : null
		]
	});
}
function H({ title: e, defaultOpen: t = !0, autoOpen: n, active: r = !1, rightSlot: i, children: a }) {
	let [s, c] = o(t), [l, u] = o(n);
	return n !== l && (u(n), n && c(!0)), /* @__PURE__ */ M("section", {
		className: "flex flex-col border-b border-border/50",
		children: [/* @__PURE__ */ M("div", {
			className: "flex items-center justify-between gap-2 px-3 py-2",
			children: [/* @__PURE__ */ M("button", {
				type: "button",
				"aria-expanded": s,
				onClick: () => c((e) => !e),
				className: "inline-flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-2xs font-medium text-muted-foreground transition-colors hover:text-foreground",
				children: [
					/* @__PURE__ */ j(B, { open: s }),
					/* @__PURE__ */ j("span", {
						className: "truncate",
						children: e
					}),
					r ? /* @__PURE__ */ j("span", { className: "size-1.5 shrink-0 rounded-full bg-primary" }) : null
				]
			}), i]
		}), s ? /* @__PURE__ */ j("div", {
			className: "flex flex-col gap-2 px-3 pb-3",
			children: a
		}) : null]
	});
}
function Ft({ selectedKey: e, selectedSource: t, selectedLabel: n, selectedDisplayName: r, selectedComponentName: s, selectedText: c, selectedStyles: l, selectedTagName: u, selectedClassName: d, selectedLocked: f = !1, selectedHidden: p = !1, selectedImageSrc: m, selectedIsMultiSelect: ee = !1, selectedIsGroup: h = !1, isArtboard: g = !1, artboardDimensions: _ = null, pickActive: te, activeWorkspaceRoot: ne, saveError: v, onDismissSaveError: re, gitDiffSummary: ie, onRefreshDiff: ae, onPickElement: oe, onApplyCss: se, onApplyStyle: y, onApplyText: ce, onRemoveClass: le, onSelectParent: b, onReorderSibling: ue, onAlign: de, onGroupSelected: fe, onUngroupSelected: pe, onLayerAction: me, onReplaceImage: he, onConvertToEditableLayers: ge }) {
	let _e = a(null), [ve, ye] = o(!!l?.flipX), [x, be] = o(!!l?.flipY), [S, xe] = o(!!m || u?.toLowerCase() === "img"), [C, Se] = o(l?.filterBrightness ?? 0), [Ce, we] = o(l?.filterContrast ?? 0), [w, T] = o(l?.filterSaturation ?? 0), [Te, Ee] = o(l?.filterBlur ?? 0), [De, D] = o(l?.borderStyle === "dashed" ? "dashed" : l?.borderStyle === "dotted" ? "dotted" : "solid"), [O, Oe] = o(l?.mixBlendMode === "multiply" || l?.mixBlendMode === "screen" || l?.mixBlendMode === "overlay" ? l.mixBlendMode : "normal"), [ke, Ae] = o(!0), [je, Me] = o("properties"), [Ne, Pe] = o(!1), [Fe, Ie] = o(!1), [Be, Ve] = o(!1), k = Re();
	i(() => He((e) => {
		Me(e);
	}), []), i(() => {
		if (!b) return;
		let e = (e) => {
			if (e.key !== "Escape" || e.defaultPrevented) return;
			let t = document.activeElement;
			t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || t instanceof HTMLElement && t.isContentEditable || (e.preventDefault(), b());
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [b]);
	let We = P(l?.paddingY ?? l?.padding, "0px"), Ge = P(l?.paddingX ?? l?.padding, "0px"), Ke = P(l?.marginY ?? l?.margin, "0px"), qe = P(l?.marginX ?? l?.margin, "0px"), [Je, Ye] = o(Ge !== We || qe !== Ke), [A, At] = o(c ?? ""), [B, Ft] = o(ht(l?.display)), [It, Lt] = o(gt(l?.flexDirection)), [Rt, zt] = o(_t(l?.flexWrap)), [U, Bt] = o(vt(l?.alignItems)), [Vt, Ht] = o(yt(l?.justifyContent)), [W, Ut] = o(bt(l?.gridColumns)), [Wt, G] = o(ut(l?.width)), [K, q] = o(ut(l?.height)), [Gt, Kt] = o(We), [qt, Jt] = o(Ge), [Yt, Xt] = o(We), [J, Zt] = o(Ke), [Qt, $t] = o(qe), [en, tn] = o(Ke), [nn, rn] = o(P(l?.gap, "0px")), [an, on] = o(xt(l?.fontFamily)), [sn, cn] = o(P(l?.fontSize, "16px")), [ln, un] = o(dt(l?.fontWeight)), [dn, fn] = o(St(l?.lineHeight)), [pn, mn] = o(Ct(l?.letterSpacing)), [hn, gn] = o(wt(l?.textAlign)), [_n, vn] = o(mt(l?.color, "#ffffff")), [Y, yn] = o(l?.backgroundColor && l.backgroundColor !== "transparent" ? mt(l.backgroundColor, "#000000") : "transparent"), [bn, xn] = o(Tt(l?.borderWidth)), [Sn, Cn] = o(mt(l?.borderColor, "#27272a")), [wn, Tn] = o(pt(l?.borderRadius)), [En, Dn] = o(Et(l?.boxShadow)), [On, kn] = o(ft(l?.opacity)), [An, jn] = o(kt(l?.objectFit)), [Mn, Nn] = o(Dt(l?.position)), [Pn, Fn] = o(Ot(l?.overflow)), [In, Ln] = o(String(l?.translateX ?? 0)), [Rn, zn] = o(String(l?.translateY ?? 0)), [Bn, Vn] = o(String(l?.scale ?? 100)), [Hn, Un] = o(String(l?.rotate ?? 0)), Wn = [
		e ?? "",
		c ?? "",
		l?.display ?? "",
		l?.flexDirection ?? "",
		l?.flexWrap ?? "",
		l?.alignItems ?? "",
		l?.justifyContent ?? "",
		l?.gridColumns ?? "",
		l?.fontFamily ?? "",
		l?.fontSize ?? "",
		l?.fontWeight ?? "",
		l?.lineHeight ?? "",
		l?.letterSpacing ?? "",
		l?.textAlign ?? "",
		l?.color ?? "",
		l?.backgroundColor ?? "",
		l?.padding ?? "",
		l?.paddingX ?? "",
		l?.paddingY ?? "",
		l?.margin ?? "",
		l?.marginX ?? "",
		l?.marginY ?? "",
		l?.gap ?? "",
		l?.borderRadius ?? "",
		l?.borderWidth ?? "",
		l?.borderStyle ?? "",
		l?.borderColor ?? "",
		l?.mixBlendMode ?? "",
		l?.boxShadow ?? "",
		l?.opacity ?? "",
		l?.width ?? "",
		l?.height ?? "",
		l?.position ?? "",
		l?.overflow ?? "",
		l?.objectFit ?? "",
		l?.translateX ?? 0,
		l?.translateY ?? 0,
		l?.scale ?? 100,
		l?.rotate ?? 0,
		l?.flipX ? "1" : "0",
		l?.flipY ? "1" : "0",
		l?.filterBrightness ?? 0,
		l?.filterContrast ?? 0,
		l?.filterSaturation ?? 0,
		l?.filterBlur ?? 0
	].join("|"), [Gn, Kn] = o(Wn), [qn, Jn] = o(e);
	if (Wn !== Gn) {
		let t = e !== qn;
		Kn(Wn), Jn(e), At(c ?? ""), Ft(ht(l?.display)), Lt(gt(l?.flexDirection)), zt(_t(l?.flexWrap)), Bt(vt(l?.alignItems)), Ht(yt(l?.justifyContent)), Ut(bt(l?.gridColumns)), G(ut(l?.width)), q(ut(l?.height));
		let n = P(l?.paddingY ?? l?.padding, "0px"), r = P(l?.paddingX ?? l?.padding, "0px"), i = P(l?.marginY ?? l?.margin, "0px"), a = P(l?.marginX ?? l?.margin, "0px");
		Kt(n), Jt(r), Xt(n), Zt(i), $t(a), tn(i), ye(!!l?.flipX), be(!!l?.flipY), Se(l?.filterBrightness ?? 0), we(l?.filterContrast ?? 0), T(l?.filterSaturation ?? 0), Ee(l?.filterBlur ?? 0), D(l?.borderStyle === "dashed" ? "dashed" : l?.borderStyle === "dotted" ? "dotted" : "solid"), Oe(l?.mixBlendMode === "multiply" || l?.mixBlendMode === "screen" || l?.mixBlendMode === "overlay" ? l.mixBlendMode : "normal"), t && (Ye(r !== n || a !== i), xe(!!m || u?.toLowerCase() === "img"), Ie(!1)), rn(P(l?.gap, "0px")), on(xt(l?.fontFamily)), cn(P(l?.fontSize, "16px")), un(dt(l?.fontWeight)), fn(St(l?.lineHeight)), mn(Ct(l?.letterSpacing)), gn(wt(l?.textAlign)), vn(mt(l?.color, "#ffffff")), yn(l?.backgroundColor && l.backgroundColor !== "transparent" ? mt(l.backgroundColor, "#000000") : "transparent"), xn(Tt(l?.borderWidth)), Cn(mt(l?.borderColor, "#27272a")), Tn(pt(l?.borderRadius)), Dn(Et(l?.boxShadow)), kn(ft(l?.opacity)), jn(kt(l?.objectFit)), Nn(Dt(l?.position)), Fn(Ot(l?.overflow)), Ln(String(l?.translateX ?? 0)), zn(String(l?.translateY ?? 0)), Vn(String(l?.scale ?? 100)), Un(String(l?.rotate ?? 0));
	}
	let X = Xe(), Z = (e, t, n) => {
		se ? se(e, t) : n?.();
	}, Yn = (e, t, n, r) => {
		let i = Math.round(F(e) ?? 0), a = Math.round(F(t) ?? 0), o = Math.round(F(n) ?? 100), s = Math.round(F(r) ?? 0);
		Ln(String(i)), zn(String(a)), Vn(String(o)), Un(String(s));
		let c = jt(i, a, o, s);
		Z({ transform: c ?? "" }, c ? `transform -> ${c}` : "reset transform");
	}, Xn = !!(e || r || n), Q = !!(g && e === "[data-sandbox-artboard=\"true\"]"), $ = !Q && Mt(n, c, u), Zn = !Q && (u?.toLowerCase() === "img" || !!m || Nt(n, u)), Qn = !g || !$ && n !== "Circle" && n !== "Line", $n = Y !== "transparent" || bn !== "0px" || De !== "solid" || O !== "normal" || wn !== "0px" || En !== "none" || On !== "100", er = C !== 0 || Ce !== 0 || w !== 0 || Te !== 0, tr = Number(In) !== 0 || Number(Rn) !== 0 || Number(Bn) !== 100 || Number(Hn) !== 0 || Mn !== "relative" || Pn !== "visible", nr = Gt !== "0px" || qt !== "0px" || Yt !== "0px" || J !== "0px" || Qt !== "0px" || en !== "0px", rr = B === "flex" ? `Flex · ${It === "column" ? "Col" : "Row"}` : B === "grid" ? `Grid · ${W}c` : "Block";
	return /* @__PURE__ */ M("aside", {
		"data-sandbox-design-bar": !0,
		"aria-label": "Design inspector",
		className: "flex w-full shrink-0 flex-col overflow-hidden bg-transparent text-xs",
		children: [
			/* @__PURE__ */ M("div", {
				className: "flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3",
				children: [/* @__PURE__ */ M("div", {
					role: "tablist",
					"aria-label": "Inspector tabs",
					className: "inline-flex items-center gap-1",
					children: [/* @__PURE__ */ j("button", {
						type: "button",
						role: "tab",
						"aria-selected": je === "properties",
						onClick: () => Me("properties"),
						className: z(je === "properties", "inline-flex h-6 items-center px-2 text-2xs font-medium"),
						children: "Style"
					}), /* @__PURE__ */ M("button", {
						type: "button",
						role: "tab",
						"aria-selected": je === "changes",
						onClick: () => Me("changes"),
						className: z(je === "changes", "inline-flex h-6 items-center gap-1.5 px-2 text-2xs font-medium"),
						children: [
							/* @__PURE__ */ j("span", { children: "Changes" }),
							X.length > 0 ? /* @__PURE__ */ j("span", {
								className: "rounded-full bg-primary/15 px-1.5 text-3xs font-medium tabular-nums text-primary",
								children: X.length
							}) : null,
							k.length > 0 ? /* @__PURE__ */ j("span", {
								"data-sandbox-design-tab-issues": !0,
								className: "rounded-full bg-destructive/15 px-1.5 text-3xs font-medium tabular-nums text-destructive",
								children: k.length
							}) : null
						]
					})]
				}), /* @__PURE__ */ j("button", {
					type: "button",
					onClick: oe,
					"aria-pressed": te,
					"aria-label": te ? "Picking element on canvas" : "Select element on canvas",
					className: `inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-2xs font-medium transition-colors ${te ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`,
					children: /* @__PURE__ */ j("span", { children: te ? "Picking…" : "Select" })
				})]
			}),
			v ? /* @__PURE__ */ M("div", {
				role: "alert",
				"data-sandbox-design-save-error": !0,
				className: "flex items-start justify-between gap-2 border-b border-warning/30 bg-warning-surface px-3 py-2 text-2xs leading-snug text-warning-foreground",
				children: [/* @__PURE__ */ j("span", {
					className: "min-w-0 break-words",
					children: v
				}), re ? /* @__PURE__ */ j("button", {
					type: "button",
					onClick: re,
					"aria-label": "Dismiss save warning",
					className: "shrink-0 cursor-pointer rounded px-1 text-2xs font-medium opacity-75 transition-opacity hover:opacity-100",
					children: "×"
				}) : null]
			}) : null,
			/* @__PURE__ */ j("div", {
				className: "flex flex-1 flex-col overflow-y-auto",
				children: je === "properties" ? Xn ? /* @__PURE__ */ M(Qe, { children: [
					/* @__PURE__ */ M("div", {
						className: "flex flex-col gap-2 border-b border-border/50 px-3 py-2.5",
						children: [
							/* @__PURE__ */ M("div", {
								className: "flex items-center justify-between gap-1.5",
								children: [/* @__PURE__ */ M("div", {
									className: "flex min-w-0 items-center gap-1.5",
									children: [
										/* @__PURE__ */ j("span", {
											className: "truncate text-2xs font-medium text-foreground",
											children: r || n
										}),
										s ? /* @__PURE__ */ M("span", {
											className: "shrink-0 rounded bg-muted/50 px-1.5 py-0.5 font-mono text-3xs text-primary",
											children: [
												"<",
												s,
												">"
											]
										}) : null,
										p ? /* @__PURE__ */ j("span", {
											className: "shrink-0 rounded bg-warning-surface px-1 py-0.5 text-3xs font-medium text-warning-foreground",
											children: "Hidden"
										}) : null,
										f ? /* @__PURE__ */ j("span", {
											className: "shrink-0 rounded bg-muted/60 px-1 py-0.5 text-3xs font-medium text-muted-foreground",
											children: "Locked"
										}) : null
									]
								}), Q ? null : /* @__PURE__ */ M("div", {
									className: "flex shrink-0 items-center gap-0.5",
									children: [
										b ? /* @__PURE__ */ j("button", {
											type: "button",
											onClick: b,
											"aria-label": "Select parent element",
											className: z(!1, "inline-flex h-6 items-center px-1.5 text-3xs font-medium"),
											children: "Parent"
										}) : null,
										/* @__PURE__ */ j("button", {
											type: "button",
											onClick: () => ue?.("up"),
											"aria-label": "Move block up",
											className: z(!1, "flex size-6 items-center justify-center text-2xs"),
											children: "↑"
										}),
										/* @__PURE__ */ j("button", {
											type: "button",
											onClick: () => ue?.("down"),
											"aria-label": "Move block down",
											className: z(!1, "flex size-6 items-center justify-center text-2xs"),
											children: "↓"
										})
									]
								})]
							}),
							!g && t ? /* @__PURE__ */ M("div", {
								className: "truncate font-mono text-3xs text-muted-foreground/80",
								children: [
									t.file.split(/[\\/]/).pop(),
									":",
									t.line
								]
							}) : null,
							!g && d ? (() => {
								let e = d.trim().split(/\s+/).filter(Boolean);
								if (e.length === 0) return null;
								let t = Fe ? e : e.slice(0, 8), n = e.length - t.length;
								return /* @__PURE__ */ M("div", {
									"data-sandbox-class-pills": !0,
									className: "flex flex-wrap items-center gap-1",
									children: [t.map((e) => /* @__PURE__ */ M("span", {
										className: "inline-flex max-w-full items-center gap-0.5 rounded bg-muted/45 px-1.5 py-0.5 font-mono text-3xs text-foreground/85",
										children: [/* @__PURE__ */ j("span", {
											className: "truncate",
											children: e
										}), le ? /* @__PURE__ */ j("button", {
											type: "button",
											"aria-label": `Remove class ${e}`,
											onClick: () => le(e),
											className: "ml-0.5 cursor-pointer text-muted-foreground transition-colors hover:text-destructive",
											children: "×"
										}) : null]
									}, e)), n > 0 ? /* @__PURE__ */ M("button", {
										type: "button",
										onClick: () => Ie(!0),
										className: "cursor-pointer rounded bg-muted/30 px-1.5 py-0.5 font-mono text-3xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
										children: ["+", n]
									}) : e.length > 8 ? /* @__PURE__ */ j("button", {
										type: "button",
										onClick: () => Ie(!1),
										className: "cursor-pointer rounded bg-muted/30 px-1.5 py-0.5 font-mono text-3xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
										children: "Less"
									}) : null]
								});
							})() : null,
							me && !Q ? /* @__PURE__ */ M("div", {
								className: `grid grid-cols-4 gap-0.5 ${L}`,
								children: [
									/* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": f,
										onClick: () => me("lock"),
										className: R(f, "h-6 text-3xs"),
										children: f ? "Unlock" : "Lock"
									}),
									/* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": p,
										onClick: () => me("hide"),
										className: R(p, "h-6 text-3xs"),
										children: p ? "Show" : "Hide"
									}),
									/* @__PURE__ */ j("button", {
										type: "button",
										onClick: () => me("duplicate"),
										className: R(!1, "h-6 text-3xs"),
										children: "Duplicate"
									}),
									/* @__PURE__ */ j("button", {
										type: "button",
										onClick: () => me("delete"),
										className: "h-6 cursor-pointer rounded-sm text-3xs font-medium text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive",
										children: "Delete"
									})
								]
							}) : null
						]
					}),
					Q ? /* @__PURE__ */ M(H, {
						title: "Canvas Background",
						defaultOpen: !0,
						active: Y !== "#ffffff",
						children: [
							/* @__PURE__ */ j("div", {
								className: `flex items-center justify-between gap-1 ${Pt}`,
								children: /* @__PURE__ */ M("label", {
									className: "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5",
									children: [/* @__PURE__ */ j("input", {
										type: "color",
										"aria-label": "Background fill",
										value: Y === "transparent" ? "#ffffff" : Y,
										onChange: (e) => {
											let t = e.target.value;
											yn(t), Z({ "background-color": t }, `background -> ${t}`);
										},
										className: "size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
									}), /* @__PURE__ */ j("span", {
										className: "truncate font-mono text-2xs text-foreground",
										children: Y === "transparent" ? "#ffffff" : Y
									})]
								})
							}),
							/* @__PURE__ */ j("div", {
								className: "grid grid-cols-6 gap-1.5",
								children: [
									"#ffffff",
									"#f8fafc",
									"#f5f0e8",
									"#e0f2fe",
									"#18181b",
									"#0f172a"
								].map((e) => /* @__PURE__ */ j("button", {
									type: "button",
									"aria-label": `Set background ${e}`,
									onClick: () => {
										yn(e), Z({ "background-color": e }, `background -> ${e}`);
									},
									className: `h-6 cursor-pointer rounded-md border transition-transform hover:scale-105 ${Y.toLowerCase() === e ? "border-primary ring-1 ring-primary/40" : "border-border/70"}`,
									style: { backgroundColor: e }
								}, e))
							}),
							_ ? /* @__PURE__ */ M("div", {
								className: "font-mono text-3xs text-muted-foreground",
								children: [
									_.width,
									" × ",
									_.height,
									" px"
								]
							}) : null
						]
					}) : null,
					!Q && ($ || Zn) ? /* @__PURE__ */ M(H, {
						title: Zn ? "Content & Media" : "Content",
						defaultOpen: !0,
						autoOpen: $ || Zn,
						active: ve || x || er,
						children: [$ ? /* @__PURE__ */ j("input", {
							type: "text",
							value: A,
							onChange: (e) => At(e.target.value),
							onBlur: () => {
								let e = A.trim();
								e && e !== (c ?? "").trim() && ce?.(A);
							},
							onKeyDown: (e) => {
								e.key === "Enter" && A.trim() && (ce?.(A), e.currentTarget.blur());
							},
							placeholder: "Edit text…",
							"aria-label": "Inline text edit",
							className: `${Pt} w-full placeholder:text-muted-foreground/60`
						}) : null, Zn ? /* @__PURE__ */ M(Qe, { children: [
							/* @__PURE__ */ j("input", {
								ref: _e,
								type: "file",
								accept: "image/*",
								className: "hidden",
								onChange: (e) => {
									let t = e.currentTarget.files?.[0];
									if (e.currentTarget.value = "", !t || !he) return;
									let n = new FileReader();
									n.onload = () => {
										typeof n.result == "string" && he(n.result);
									}, n.readAsDataURL(t);
								}
							}),
							/* @__PURE__ */ M("div", {
								className: "flex items-center gap-1",
								children: [
									he ? /* @__PURE__ */ j("button", {
										type: "button",
										onClick: () => _e.current?.click(),
										className: "h-7 flex-1 cursor-pointer rounded-md bg-muted/35 px-2 text-2xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Replace image"
									}) : null,
									/* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": ve,
										onClick: () => {
											let e = !ve;
											if (ye(e), g) {
												Z({ flipX: String(e) }, e ? "flip horizontal" : "reset flip horizontal");
												return;
											}
											let t = [e ? "scaleX(-1)" : "", x ? "scaleY(-1)" : ""].filter(Boolean);
											Z({ transform: t.join(" ") }, e ? "flip horizontal" : "reset flip horizontal");
										},
										className: z(ve, "h-7 px-2 text-2xs font-medium"),
										children: "Flip H"
									}),
									/* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": x,
										onClick: () => {
											let e = !x;
											if (be(e), g) {
												Z({ flipY: String(e) }, e ? "flip vertical" : "reset flip vertical");
												return;
											}
											let t = [ve ? "scaleX(-1)" : "", e ? "scaleY(-1)" : ""].filter(Boolean);
											Z({ transform: t.join(" ") }, e ? "flip vertical" : "reset flip vertical");
										},
										className: z(x, "h-7 px-2 text-2xs font-medium"),
										children: "Flip V"
									})
								]
							}),
							g ? /* @__PURE__ */ M("div", {
								"data-sandbox-photo-adjustments": !0,
								className: "flex flex-col gap-1.5 rounded-md bg-muted/20 p-2",
								children: [/* @__PURE__ */ M("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ j("span", {
										className: "text-3xs font-medium text-muted-foreground",
										children: "Adjustments"
									}), er ? /* @__PURE__ */ j("button", {
										type: "button",
										onClick: () => {
											Se(0), we(0), T(0), Ee(0), Z({
												filterBrightness: "0",
												filterContrast: "0",
												filterSaturation: "0",
												filterBlur: "0"
											}, "reset photo adjustments");
										},
										className: "cursor-pointer rounded px-1 py-0.5 text-3xs font-medium text-primary hover:bg-primary/10",
										children: "Reset"
									}) : null]
								}), [
									{
										id: "filterBrightness",
										label: "Brightness",
										value: C,
										min: -100,
										max: 100,
										onChange: (e) => {
											Se(e), Z({ filterBrightness: String(e) }, `brightness -> ${e}`);
										}
									},
									{
										id: "filterContrast",
										label: "Contrast",
										value: Ce,
										min: -100,
										max: 100,
										onChange: (e) => {
											we(e), Z({ filterContrast: String(e) }, `contrast -> ${e}`);
										}
									},
									{
										id: "filterSaturation",
										label: "Saturation",
										value: w,
										min: -100,
										max: 100,
										onChange: (e) => {
											T(e), Z({ filterSaturation: String(e) }, `saturation -> ${e}`);
										}
									},
									{
										id: "filterBlur",
										label: "Blur",
										value: Te,
										min: 0,
										max: 100,
										onChange: (e) => {
											Ee(e), Z({ filterBlur: String(e) }, `blur -> ${e}`);
										}
									}
								].map((e) => /* @__PURE__ */ M("label", {
									className: "flex flex-col gap-0.5",
									children: [/* @__PURE__ */ M("div", {
										className: "flex items-center justify-between text-3xs",
										children: [/* @__PURE__ */ j("span", {
											className: "text-muted-foreground",
											children: e.label
										}), /* @__PURE__ */ j("span", {
											className: "font-mono tabular-nums text-foreground/85",
											children: e.value > 0 && e.min < 0 ? `+${e.value}` : e.value
										})]
									}), /* @__PURE__ */ j("input", {
										type: "range",
										"aria-label": e.label,
										min: e.min,
										max: e.max,
										step: 1,
										value: e.value,
										onChange: (t) => e.onChange(Number(t.target.value)),
										className: "h-1.5 w-full cursor-pointer accent-primary"
									})]
								}, e.id))]
							}) : /* @__PURE__ */ j("div", {
								role: "group",
								"aria-label": "Image object fit",
								className: `grid grid-cols-3 ${L}`,
								children: [
									"cover",
									"contain",
									"fill"
								].map((e) => /* @__PURE__ */ j("button", {
									type: "button",
									"aria-pressed": An === e,
									onClick: () => {
										jn(e), Z({ "object-fit": e }, `object-fit -> ${e}`);
									},
									className: R(An === e, "h-6 capitalize"),
									children: e
								}, e))
							}),
							g && ge ? /* @__PURE__ */ M("div", {
								className: "flex flex-col gap-2 pt-1",
								children: [/* @__PURE__ */ j("button", {
									type: "button",
									"data-sandbox-convert-editable-layers": !0,
									onClick: () => ge({ cleanPlate: ke }),
									className: "h-7 w-full cursor-pointer rounded-md bg-primary px-2.5 text-2xs font-medium text-primary-foreground transition-colors hover:bg-primary/90",
									children: "Convert to Editable Layers"
								}), /* @__PURE__ */ M("label", {
									className: "flex cursor-pointer items-center gap-1.5 text-3xs text-muted-foreground/80 hover:text-foreground",
									children: [/* @__PURE__ */ j("input", {
										type: "checkbox",
										checked: ke,
										onChange: (e) => Ae(e.currentTarget.checked),
										className: "size-3 rounded border-border accent-primary"
									}), /* @__PURE__ */ j("span", { children: "Separate clean-plate background" })]
								})]
							}) : null
						] }) : null]
					}) : null,
					g ? null : /* @__PURE__ */ M(H, {
						title: "Layout",
						defaultOpen: !$ || B !== "block",
						autoOpen: B !== "block",
						active: B !== "block",
						rightSlot: /* @__PURE__ */ j("span", {
							className: "text-3xs text-muted-foreground/80",
							children: rr
						}),
						children: [/* @__PURE__ */ j("div", {
							role: "group",
							"aria-label": "Display layout",
							className: `grid grid-cols-3 ${L}`,
							children: [
								"block",
								"flex",
								"grid"
							].map((e) => /* @__PURE__ */ j("button", {
								type: "button",
								"aria-pressed": B === e,
								onClick: () => {
									Ft(e), e === "grid" ? Z({
										display: "grid",
										"grid-template-columns": `repeat(${W}, minmax(0, 1fr))`
									}, `grid-cols -> ${W} cols`) : Z({ display: e }, `display -> ${e}`);
								},
								className: R(B === e, "h-6 capitalize"),
								children: e
							}, e))
						}), B === "flex" ? /* @__PURE__ */ M("div", {
							className: "flex flex-col gap-1.5",
							children: [/* @__PURE__ */ M("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ j("div", {
									className: `inline-flex h-7 items-center ${L}`,
									children: [{
										value: "row",
										label: "Row →"
									}, {
										value: "column",
										label: "Col ↓"
									}].map((e) => /* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": It === e.value,
										onClick: () => {
											Lt(e.value), Z({
												display: "flex",
												"flex-direction": e.value
											}, `flex-direction -> ${e.value}`);
										},
										className: R(It === e.value, "h-6 flex-1 text-3xs"),
										children: e.label
									}, e.value))
								}), /* @__PURE__ */ j(V, {
									axis: "Gap",
									ariaLabel: "Gap",
									value: nn,
									range: N,
									onCommit: (e) => {
										rn(e), Z({ gap: e }, `gap -> ${e}`, () => y?.(E.Gap, `[${e}]`));
									}
								})]
							}), /* @__PURE__ */ M("div", {
								className: "grid grid-cols-3 gap-1",
								children: [
									/* @__PURE__ */ M("select", {
										"aria-label": "Align items",
										value: U,
										onChange: (e) => {
											let t = e.target.value;
											Bt(t), Z({ "align-items": t }, `align -> ${t}`);
										},
										className: `${I} px-1.5 text-3xs`,
										children: [
											/* @__PURE__ */ j("option", {
												value: "flex-start",
												children: "Align: Start"
											}),
											/* @__PURE__ */ j("option", {
												value: "center",
												children: "Align: Center"
											}),
											/* @__PURE__ */ j("option", {
												value: "flex-end",
												children: "Align: End"
											}),
											/* @__PURE__ */ j("option", {
												value: "stretch",
												children: "Align: Stretch"
											})
										]
									}),
									/* @__PURE__ */ M("select", {
										"aria-label": "Justify content",
										value: Vt,
										onChange: (e) => {
											let t = e.target.value;
											Ht(t), Z({ "justify-content": t }, `justify -> ${t}`);
										},
										className: `${I} px-1.5 text-3xs`,
										children: [
											/* @__PURE__ */ j("option", {
												value: "flex-start",
												children: "Pack: Start"
											}),
											/* @__PURE__ */ j("option", {
												value: "center",
												children: "Pack: Center"
											}),
											/* @__PURE__ */ j("option", {
												value: "space-between",
												children: "Pack: Spread"
											}),
											/* @__PURE__ */ j("option", {
												value: "flex-end",
												children: "Pack: End"
											})
										]
									}),
									/* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": Rt === "wrap",
										onClick: () => {
											let e = Rt === "wrap" ? "nowrap" : "wrap";
											zt(e), Z({ "flex-wrap": e }, `flex-wrap -> ${e}`);
										},
										className: z(Rt === "wrap", "h-7 px-1.5 text-3xs font-medium"),
										children: Rt === "wrap" ? "Wrap: On" : "Wrap: Off"
									})
								]
							})]
						}) : B === "grid" ? /* @__PURE__ */ M("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [/* @__PURE__ */ j("div", {
								role: "group",
								"aria-label": "Grid columns",
								className: `inline-flex h-7 items-center ${L}`,
								children: [
									"1",
									"2",
									"3",
									"4"
								].map((e) => /* @__PURE__ */ M("button", {
									type: "button",
									"aria-pressed": W === e,
									onClick: () => {
										Ut(e), Z({
											display: "grid",
											"grid-template-columns": `repeat(${e}, minmax(0, 1fr))`
										}, `grid-cols -> ${e} cols`);
									},
									className: R(W === e, "h-6 flex-1 text-3xs"),
									children: [e, "c"]
								}, e))
							}), /* @__PURE__ */ j(V, {
								axis: "Gap",
								ariaLabel: "Gap",
								value: nn,
								range: N,
								onCommit: (e) => {
									rn(e), Z({ gap: e }, `gap -> ${e}`, () => y?.(E.Gap, `[${e}]`));
								}
							})]
						}) : null]
					}),
					Q ? null : /* @__PURE__ */ j(H, {
						title: g ? "Dimensions" : "Size & Space",
						defaultOpen: !0,
						active: !g && nr,
						rightSlot: g ? /* @__PURE__ */ j("button", {
							type: "button",
							"aria-pressed": S,
							"aria-label": S ? "Unlock aspect ratio" : "Lock aspect ratio",
							onClick: () => xe((e) => !e),
							className: z(S, "px-1.5 py-0.5 text-3xs font-medium"),
							children: S ? "Ratio: Locked" : "Ratio: Free"
						}) : /* @__PURE__ */ j("button", {
							type: "button",
							onClick: () => Ye((e) => !e),
							className: z(Je, "px-1.5 py-0.5 text-3xs"),
							children: Je ? "All sides" : "Split X/Y"
						}),
						children: /* @__PURE__ */ M("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [
								/* @__PURE__ */ j(V, {
									axis: "W",
									ariaLabel: "Width",
									value: Wt,
									range: N,
									...g ? {} : { keywords: [
										"auto",
										"100%",
										"50%",
										"fit-content"
									] },
									onCommit: (e) => {
										let t = F(e), n = F(Wt), r = F(K);
										if (G(e), g && S && t && t > 0 && n && n > 0 && r && r > 0) {
											let i = `${Math.max(1, Math.round(t / n * r))}px`;
											q(i), Z({
												width: e,
												height: i
											}, `size -> ${e} × ${i}`);
										} else Z({ width: e }, `width -> ${e}`, () => y?.(E.Class, `w-[${e}]`));
									}
								}),
								/* @__PURE__ */ j(V, {
									axis: "H",
									ariaLabel: "Height",
									value: K,
									range: N,
									...g ? {} : { keywords: [
										"auto",
										"100%",
										"fit-content"
									] },
									onCommit: (e) => {
										let t = F(e), n = F(Wt), r = F(K);
										if (q(e), g && S && t && t > 0 && n && n > 0 && r && r > 0) {
											let i = `${Math.max(1, Math.round(t / r * n))}px`;
											G(i), Z({
												width: i,
												height: e
											}, `size -> ${i} × ${e}`);
										} else Z({ height: e }, `height -> ${e}`, () => y?.(E.Class, `h-[${e}]`));
									}
								}),
								g ? null : Je ? /* @__PURE__ */ M(Qe, { children: [
									/* @__PURE__ */ j(V, {
										axis: "PX",
										ariaLabel: "Horizontal padding",
										value: qt,
										range: N,
										onCommit: (e) => {
											Jt(e), Z({ "padding-inline": e }, `padding-x -> ${e}`);
										}
									}),
									/* @__PURE__ */ j(V, {
										axis: "PY",
										ariaLabel: "Vertical padding",
										value: Yt,
										range: N,
										onCommit: (e) => {
											Xt(e), Z({ "padding-block": e }, `padding-y -> ${e}`);
										}
									}),
									/* @__PURE__ */ j(V, {
										axis: "MX",
										ariaLabel: "Horizontal margin",
										value: Qt,
										range: it,
										onCommit: (e) => {
											$t(e), Z({ "margin-inline": e }, `margin-x -> ${e}`);
										}
									}),
									/* @__PURE__ */ j(V, {
										axis: "MY",
										ariaLabel: "Vertical margin",
										value: en,
										range: it,
										onCommit: (e) => {
											tn(e), Z({ "margin-block": e }, `margin-y -> ${e}`);
										}
									})
								] }) : /* @__PURE__ */ M(Qe, { children: [/* @__PURE__ */ j(V, {
									axis: "Pad",
									ariaLabel: "Padding",
									value: Gt,
									range: N,
									onCommit: (e) => {
										Kt(e), Jt(e), Xt(e), Z({ padding: e }, `padding -> ${e}`, () => y?.(E.Padding, `[${e}]`));
									}
								}), /* @__PURE__ */ j(V, {
									axis: "Mar",
									ariaLabel: "Margin",
									value: J,
									range: it,
									onCommit: (e) => {
										Zt(e), $t(e), tn(e), Z({ margin: e }, `margin -> ${e}`, () => y?.(E.Margin, `[${e}]`));
									}
								})] })
							]
						})
					}),
					!Q && (!g || !Zn && $) ? /* @__PURE__ */ M(H, {
						title: "Typography",
						defaultOpen: $,
						autoOpen: $,
						active: !!an || hn !== "left",
						children: [
							/* @__PURE__ */ j("select", {
								"aria-label": "Font family",
								value: an,
								onChange: (e) => {
									let t = e.target.value;
									on(t);
									let n = $e.find((e) => e.value === t)?.label ?? "Default";
									Z({ "font-family": t }, `font-family -> ${n}`);
								},
								className: I,
								children: $e.map((e) => /* @__PURE__ */ M("option", {
									value: e.value,
									children: ["Font: ", e.label]
								}, e.label))
							}),
							/* @__PURE__ */ M("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ j(V, {
										axis: "Size",
										ariaLabel: "Font size",
										value: sn,
										range: at,
										onCommit: (e) => {
											cn(e), Z({ "font-size": e }, `font-size -> ${e}`, () => y?.(E.FontSize, `[${e}]`));
										}
									}),
									/* @__PURE__ */ j("select", {
										"aria-label": "Font weight",
										value: ln,
										onChange: (e) => {
											let t = e.target.value;
											un(t), Z({ "font-weight": t }, `font-weight -> ${t}`, () => y?.(E.FontWeight, `[${t}]`));
										},
										className: I,
										children: et.map((e) => /* @__PURE__ */ j("option", {
											value: e.value,
											children: e.label
										}, e.value))
									}),
									/* @__PURE__ */ j("select", {
										"aria-label": "Line height",
										value: dn,
										onChange: (e) => {
											let t = e.target.value;
											fn(t), Z({ "line-height": t }, `line-height -> ${t}`);
										},
										className: I,
										children: tt.map((e) => /* @__PURE__ */ M("option", {
											value: e,
											children: ["Line: ", e]
										}, e))
									}),
									/* @__PURE__ */ j("select", {
										"aria-label": "Letter spacing",
										value: pn,
										onChange: (e) => {
											let t = e.target.value;
											mn(t), Z({ "letter-spacing": t }, `letter-spacing -> ${t}`);
										},
										className: I,
										children: nt.map((e) => /* @__PURE__ */ M("option", {
											value: e.value,
											children: ["Track: ", e.label]
										}, e.value))
									})
								]
							}),
							/* @__PURE__ */ M("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ M("label", {
									className: `flex cursor-pointer items-center gap-1.5 ${Pt}`,
									children: [/* @__PURE__ */ j("input", {
										type: "color",
										"aria-label": "Text color",
										value: _n,
										onChange: (e) => {
											let t = e.target.value;
											vn(t), Z({ color: t }, `color -> ${t}`);
										},
										className: "size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
									}), /* @__PURE__ */ j("span", {
										className: "truncate font-mono text-2xs text-foreground",
										children: _n
									})]
								}), /* @__PURE__ */ j("div", {
									role: "group",
									"aria-label": "Text alignment",
									className: `grid h-7 grid-cols-3 ${L}`,
									children: [
										"left",
										"center",
										"right"
									].map((e) => /* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": hn === e,
										onClick: () => {
											gn(e), Z({ "text-align": e }, `text-align -> ${e}`);
										},
										className: R(hn === e, "uppercase text-3xs"),
										children: e[0]
									}, e))
								})]
							})
						]
					}) : null,
					Q ? null : /* @__PURE__ */ M(H, {
						title: "Appearance",
						defaultOpen: !0,
						active: $n,
						children: [
							/* @__PURE__ */ M("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ M("div", {
										className: `flex items-center justify-between gap-1 ${Pt}`,
										children: [/* @__PURE__ */ M("label", {
											className: "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5",
											children: [/* @__PURE__ */ j("input", {
												type: "color",
												"aria-label": "Background fill",
												value: Y === "transparent" ? "#000000" : Y,
												onChange: (e) => {
													let t = e.target.value;
													yn(t), Z({ "background-color": t }, `fill -> ${t}`);
												},
												className: `size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-opacity ${Y === "transparent" ? "opacity-35" : ""}`
											}), /* @__PURE__ */ j("span", {
												className: "truncate font-mono text-2xs text-foreground",
												children: Y === "transparent" ? "No fill" : Y
											})]
										}), Y === "transparent" ? null : /* @__PURE__ */ j("button", {
											type: "button",
											"aria-label": "Clear fill",
											onClick: () => {
												yn("transparent"), Z({ "background-color": "transparent" }, "clear fill");
											},
											className: "cursor-pointer text-2xs text-muted-foreground transition-colors hover:text-foreground",
											children: "×"
										})]
									}),
									/* @__PURE__ */ j(V, {
										axis: "Op%",
										ariaLabel: "Opacity",
										value: `${On}%`,
										unit: "%",
										range: st,
										onCommit: (e) => {
											let t = Math.min(100, Math.max(0, Math.round(F(e) ?? 100)));
											kn(String(t)), Z({ opacity: String(Number((t / 100).toFixed(2))) }, `opacity -> ${t}%`);
										}
									}),
									/* @__PURE__ */ M("div", {
										className: `flex items-center gap-1.5 ${Pt}`,
										children: [/* @__PURE__ */ j("input", {
											type: "color",
											"aria-label": "Border color",
											value: Sn,
											onChange: (e) => {
												let t = e.target.value;
												Cn(t);
												let n = bn === "0px" ? "1px" : bn;
												bn === "0px" && xn("1px"), Z({
													"border-width": n,
													"border-style": De,
													"border-color": t
												}, `border-color -> ${t}`);
											},
											className: `size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-opacity ${bn === "0px" ? "opacity-35" : ""}`
										}), /* @__PURE__ */ M("select", {
											"aria-label": "Border width",
											value: bn,
											onChange: (e) => {
												let t = e.target.value;
												xn(t), Z(t === "0px" ? { "border-width": "0px" } : {
													"border-width": t,
													"border-style": De,
													"border-color": Sn
												}, `border-width -> ${t}`);
											},
											className: "min-w-0 flex-1 cursor-pointer bg-transparent text-2xs text-foreground outline-none",
											children: [
												/* @__PURE__ */ j("option", {
													value: "0px",
													children: "No border"
												}),
												/* @__PURE__ */ j("option", {
													value: "1px",
													children: "1px"
												}),
												/* @__PURE__ */ j("option", {
													value: "2px",
													children: "2px"
												}),
												/* @__PURE__ */ j("option", {
													value: "4px",
													children: "4px"
												}),
												/* @__PURE__ */ j("option", {
													value: "6px",
													children: "6px"
												}),
												/* @__PURE__ */ j("option", {
													value: "8px",
													children: "8px"
												})
											]
										})]
									}),
									Qn ? /* @__PURE__ */ j(V, {
										axis: "Rad",
										ariaLabel: "Border radius",
										value: wn,
										range: ot,
										onCommit: (e) => {
											Tn(e), Z({ "border-radius": e }, `radius -> ${e}`, () => y?.(E.Radius, `[${e}]`));
										}
									}) : null
								]
							}),
							/* @__PURE__ */ M("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ j("div", {
									role: "group",
									"aria-label": "Stroke style",
									className: `grid h-7 grid-cols-3 ${L}`,
									children: [
										{
											id: "solid",
											label: "Solid"
										},
										{
											id: "dashed",
											label: "Dash"
										},
										{
											id: "dotted",
											label: "Dot"
										}
									].map((e) => /* @__PURE__ */ j("button", {
										type: "button",
										"aria-pressed": De === e.id,
										onClick: () => {
											D(e.id), Z({ "border-style": e.id }, `stroke-style -> ${e.id}`);
										},
										className: R(De === e.id, "text-3xs"),
										children: e.label
									}, e.id))
								}), /* @__PURE__ */ M("select", {
									"aria-label": "Blend mode",
									value: O,
									onChange: (e) => {
										let t = e.target.value;
										Oe(t), Z({ "mix-blend-mode": t }, `blend-mode -> ${t}`);
									},
									className: I,
									children: [
										/* @__PURE__ */ j("option", {
											value: "normal",
											children: "Blend: Normal"
										}),
										/* @__PURE__ */ j("option", {
											value: "multiply",
											children: "Blend: Multiply"
										}),
										/* @__PURE__ */ j("option", {
											value: "screen",
											children: "Blend: Screen"
										}),
										/* @__PURE__ */ j("option", {
											value: "overlay",
											children: "Blend: Overlay"
										})
									]
								})]
							}),
							/* @__PURE__ */ j("div", {
								role: "group",
								"aria-label": "Shadow preset",
								className: `grid grid-cols-4 ${L}`,
								children: [
									{
										id: "none",
										label: "Flat"
									},
									{
										id: "sm",
										label: "Soft"
									},
									{
										id: "md",
										label: "Med"
									},
									{
										id: "lg",
										label: "Deep"
									}
								].map((e) => /* @__PURE__ */ j("button", {
									type: "button",
									"aria-pressed": En === e.id,
									onClick: () => {
										Dn(e.id), Z({ "box-shadow": rt[e.id] }, `shadow -> ${e.id}`);
									},
									className: R(En === e.id, "h-6 text-3xs"),
									children: e.label
								}, e.id))
							})
						]
					}),
					Q ? null : /* @__PURE__ */ M(H, {
						title: g ? "Transform" : "Position & Transform",
						defaultOpen: g || tr,
						autoOpen: tr,
						active: tr,
						rightSlot: tr ? /* @__PURE__ */ j("button", {
							type: "button",
							"data-sandbox-reset-xy": !0,
							onClick: () => {
								Ln("0"), zn("0"), Vn("100"), Un("0"), Nn("relative"), Fn("visible"), Z(g ? { transform: "" } : {
									transform: "",
									position: "relative",
									overflow: "visible"
								}, "reset position");
							},
							className: "cursor-pointer rounded-md px-1.5 py-0.5 text-3xs font-medium text-primary transition-colors hover:bg-primary/10",
							children: "Reset"
						}) : null,
						children: [
							g && de ? /* @__PURE__ */ M("div", {
								className: "flex flex-col gap-1.5",
								children: [
									/* @__PURE__ */ j("div", {
										role: "group",
										"aria-label": "Align layers",
										"data-sandbox-align-bar": !0,
										className: `grid grid-cols-6 gap-0.5 ${L}`,
										children: [
											{
												id: "left",
												label: "⇤",
												title: "Align Left"
											},
											{
												id: "center-h",
												label: "↔",
												title: "Align Center Horizontal"
											},
											{
												id: "right",
												label: "⇥",
												title: "Align Right"
											},
											{
												id: "top",
												label: "⤒",
												title: "Align Top"
											},
											{
												id: "center-v",
												label: "↕",
												title: "Align Center Vertical"
											},
											{
												id: "bottom",
												label: "⤓",
												title: "Align Bottom"
											}
										].map((e) => /* @__PURE__ */ j("button", {
											type: "button",
											"aria-label": e.title,
											onClick: () => de(e.id),
											className: R(!1, "h-6 text-2xs"),
											children: e.label
										}, e.id))
									}),
									ee && fe ? /* @__PURE__ */ j("button", {
										type: "button",
										onClick: fe,
										className: "h-6 w-full cursor-pointer rounded-md bg-muted/35 px-2 text-3xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Group Layers (⌘G)"
									}) : null,
									h && pe ? /* @__PURE__ */ j("button", {
										type: "button",
										onClick: pe,
										className: "h-6 w-full cursor-pointer rounded-md bg-muted/35 px-2 text-3xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Ungroup Layers (⇧⌘G)"
									}) : null
								]
							}) : null,
							g ? null : /* @__PURE__ */ j("div", {
								role: "group",
								"aria-label": "Position mode",
								className: `grid grid-cols-3 ${L}`,
								children: [
									{
										value: "relative",
										label: "Normal"
									},
									{
										value: "sticky",
										label: "Sticky"
									},
									{
										value: "absolute",
										label: "Free"
									}
								].map((e) => /* @__PURE__ */ j("button", {
									type: "button",
									"aria-pressed": Mn === e.value,
									onClick: () => {
										Nn(e.value), Z({ position: e.value }, `position -> ${e.value}`);
									},
									className: R(Mn === e.value, "h-6 text-3xs"),
									children: e.label
								}, e.value))
							}),
							/* @__PURE__ */ M("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ j(V, {
										axis: "X",
										ariaLabel: "Offset X (px)",
										value: `${In}px`,
										range: it,
										onCommit: (e) => Yn(String(F(e) ?? 0), Rn, Bn, Hn)
									}),
									/* @__PURE__ */ j(V, {
										axis: "Y",
										ariaLabel: "Offset Y (px)",
										value: `${Rn}px`,
										range: it,
										onCommit: (e) => Yn(In, String(F(e) ?? 0), Bn, Hn)
									}),
									/* @__PURE__ */ j(V, {
										axis: "Sc%",
										ariaLabel: "Scale (%)",
										value: `${Bn}%`,
										unit: "%",
										range: ct,
										onCommit: (e) => Yn(In, Rn, String(F(e) ?? 100), Hn)
									}),
									/* @__PURE__ */ j(V, {
										axis: "Rot",
										ariaLabel: "Rotate (deg)",
										value: `${Hn}deg`,
										unit: "deg",
										range: lt,
										onCommit: (e) => Yn(In, Rn, Bn, String(F(e) ?? 0))
									})
								]
							}),
							g ? null : /* @__PURE__ */ M("div", {
								className: "flex h-7 items-center justify-between px-0.5 text-2xs",
								children: [/* @__PURE__ */ j("span", {
									className: "text-3xs text-muted-foreground/80",
									children: "Clip overflow"
								}), /* @__PURE__ */ j("button", {
									type: "button",
									"aria-pressed": Pn === "hidden",
									onClick: () => {
										let e = Pn === "hidden" ? "visible" : "hidden";
										Fn(e), Z({ overflow: e }, `overflow -> ${e}`);
									},
									className: z(Pn === "hidden", "h-6 px-2 text-3xs font-medium"),
									children: Pn === "hidden" ? "Hidden" : "Visible"
								})]
							})
						]
					})
				] }) : g ? /* @__PURE__ */ M("div", {
					className: "flex flex-col gap-1.5 px-3 py-4 text-left",
					children: [
						/* @__PURE__ */ j("div", {
							className: "text-2xs font-medium text-foreground",
							children: "Canvas Properties"
						}),
						_ ? /* @__PURE__ */ M("div", {
							className: "font-mono text-2xs text-muted-foreground",
							children: [
								_.width,
								" × ",
								_.height,
								" px"
							]
						}) : null,
						/* @__PURE__ */ j("p", {
							className: "text-2xs leading-relaxed text-muted-foreground/80",
							children: "Select a layer on the artboard, or press T, R, or I to add text, shapes, or images."
						})
					]
				}) : /* @__PURE__ */ j("div", {
					className: "px-3 py-6 text-center text-2xs leading-relaxed text-muted-foreground/80",
					children: "Click any block on the artboard or in Layers to customize layout, size, text, and style."
				}) : /* @__PURE__ */ M("div", {
					className: "flex flex-col",
					children: [
						/* @__PURE__ */ M("div", {
							"data-sandbox-design-diagnostics": !0,
							className: "flex flex-col border-b border-border/60 bg-background/60",
							children: [/* @__PURE__ */ M("div", {
								className: "flex items-center justify-between gap-1.5 border-b border-border/50 px-3 py-2",
								children: [/* @__PURE__ */ M("span", {
									className: "truncate whitespace-nowrap text-2xs font-medium text-foreground",
									children: [
										"Diagnostics (",
										k.length,
										")"
									]
								}), /* @__PURE__ */ M("div", {
									className: "flex shrink-0 items-center gap-1",
									children: [/* @__PURE__ */ j("button", {
										type: "button",
										"data-sandbox-copy-diagnostics-report": !0,
										onClick: () => {
											let e = Ue(), t = ze({
												diagnostics: k,
												recentEdits: X,
												surface: g ? "Artboard" : "Live Site",
												activeUrl: e.activeUrl,
												workspaceRoot: ne ?? null
											}), n = () => {
												Ve(!0), window.setTimeout(() => Ve(!1), 1800);
											}, r = () => {
												let e = document.createElement("textarea");
												e.value = t, e.setAttribute("readonly", ""), e.style.position = "fixed", e.style.opacity = "0", document.body.appendChild(e), e.select();
												let r = document.execCommand("copy");
												e.remove(), r && n();
											};
											navigator.clipboard?.writeText ? navigator.clipboard.writeText(t).then(n).catch(r) : r();
										},
										className: z(Be, "whitespace-nowrap px-1.5 py-0.5 text-3xs font-medium"),
										children: Be ? "Copied" : "Copy Report"
									}), k.length > 0 ? /* @__PURE__ */ j("button", {
										type: "button",
										"data-sandbox-clear-diagnostics": !0,
										onClick: () => Le(),
										className: z(!1, "whitespace-nowrap px-1.5 py-0.5 text-3xs"),
										children: "Clear"
									}) : null]
								})]
							}), k.length > 0 ? /* @__PURE__ */ j("ul", {
								className: "max-h-60 divide-y divide-border/40 overflow-y-auto text-2xs",
								children: k.map((e) => {
									let t = {
										failed: "bg-destructive/15 text-destructive",
										"preview-only": "bg-warning/20 text-warning-foreground",
										blocked: "bg-warning/20 text-warning-foreground",
										"css-fallback": "bg-info/15 text-info"
									}, n = {
										failed: "Failed",
										"preview-only": "Preview only",
										blocked: "Blocked",
										"css-fallback": "CSS fallback"
									}, r = e.file ? `${e.file.split(/[\\/]/).pop() || e.file}${e.line === void 0 ? "" : `:${e.line}`}` : null;
									return /* @__PURE__ */ M("li", {
										className: "space-y-1 px-3 py-2",
										children: [
											/* @__PURE__ */ M("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ j("span", {
													className: "truncate font-medium text-foreground",
													children: e.action
												}), /* @__PURE__ */ j("span", {
													className: `shrink-0 rounded px-1.5 py-0.5 text-3xs font-medium ${t[e.status]}`,
													children: n[e.status]
												})]
											}),
											e.targetLabel || e.selector ? /* @__PURE__ */ M("div", {
												className: "truncate font-mono text-3xs text-muted-foreground",
												children: [
													/* @__PURE__ */ j("span", { children: "Target: " }),
													e.targetLabel ? /* @__PURE__ */ j("span", {
														className: "text-foreground/85",
														children: e.targetLabel
													}) : null,
													e.selector ? /* @__PURE__ */ j("span", {
														className: "opacity-75",
														children: e.targetLabel ? ` (${e.selector})` : e.selector
													}) : null
												]
											}) : null,
											r ? /* @__PURE__ */ M("div", {
												className: "truncate font-mono text-3xs text-muted-foreground",
												children: ["File: ", /* @__PURE__ */ j("span", {
													className: "text-foreground/85",
													children: r
												})]
											}) : null,
											/* @__PURE__ */ j("div", {
												className: "break-words text-3xs leading-snug text-muted-foreground",
												children: e.reason
											})
										]
									}, e.id);
								})
							}) : /* @__PURE__ */ j("div", {
								className: "px-3 py-2.5 text-3xs text-muted-foreground/80",
								children: "No issues recorded. Failed, preview-only, or blocked edits appear here with their exact cause."
							})]
						}),
						/* @__PURE__ */ M("div", {
							className: "flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2.5",
							children: [/* @__PURE__ */ M("span", {
								className: "text-2xs font-medium text-muted-foreground",
								children: [
									"Recent Changes (",
									X.length,
									")"
								]
							}), /* @__PURE__ */ M("div", {
								className: "flex items-center gap-1",
								children: [ae ? /* @__PURE__ */ j("button", {
									type: "button",
									onClick: ae,
									className: z(!1, "px-1.5 py-0.5 text-3xs"),
									children: "Refresh"
								}) : null, X.length > 0 ? /* @__PURE__ */ j("button", {
									type: "button",
									onClick: () => Ze(),
									className: z(!1, "px-1.5 py-0.5 text-3xs"),
									children: "Clear"
								}) : null]
							})]
						}),
						X.length > 0 ? /* @__PURE__ */ j("ul", {
							className: "divide-y divide-border/40 text-2xs",
							children: X.map((e) => /* @__PURE__ */ M("li", {
								className: "px-3 py-2",
								children: [/* @__PURE__ */ j("div", {
									className: "font-medium text-foreground",
									children: e.summary
								}), /* @__PURE__ */ M("div", {
									className: "mt-0.5 flex items-center justify-between gap-2 font-mono text-3xs text-muted-foreground/80",
									children: [/* @__PURE__ */ M("span", {
										className: "truncate",
										children: [
											e.file.split("/").pop(),
											":",
											e.line
										]
									}), e.technicalSummary ? /* @__PURE__ */ j("span", {
										className: "shrink-0 opacity-75",
										children: e.technicalSummary
									}) : null]
								})]
							}, e.id))
						}) : /* @__PURE__ */ j("div", {
							className: "px-3 py-6 text-center text-2xs leading-relaxed text-muted-foreground/80",
							children: "No changes recorded yet. Your edits save automatically and appear here in plain English."
						}),
						!g && ie ? /* @__PURE__ */ M("div", {
							className: "flex flex-col gap-2 border-t border-border/50 px-3 py-2.5",
							children: [/* @__PURE__ */ M("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ j("span", {
									className: "text-2xs font-medium text-muted-foreground",
									children: "Code Diff"
								}), /* @__PURE__ */ j("button", {
									type: "button",
									onClick: () => Pe((e) => !e),
									className: z(Ne, "px-1.5 py-0.5 text-3xs font-medium"),
									children: Ne ? "Hide code diff" : "Show code diff"
								})]
							}), Ne ? /* @__PURE__ */ j("pre", {
								className: "max-h-64 overflow-auto rounded-md bg-muted/35 p-2 font-mono text-3xs leading-relaxed",
								children: (() => {
									let e = 0;
									return ie.split("\n").map((t) => {
										let n = e;
										return e += t.length + 1, /* @__PURE__ */ j("span", {
											className: `block whitespace-pre ${t.startsWith("+") && !t.startsWith("+++") ? "text-success" : t.startsWith("-") && !t.startsWith("---") ? "text-destructive" : t.startsWith("@@") || t.startsWith("diff --git") ? "text-info" : "text-muted-foreground"}`,
											children: t || " "
										}, n);
									});
								})()
							}) : null]
						}) : null
					]
				})
			})
		]
	});
}
// src/ui/gtShim.tsx
function It({ children: e }) {
	return /* @__PURE__ */ j(Qe, { children: e });
}
function Lt({ children: e }) {
	return /* @__PURE__ */ j(Qe, { children: e });
}
function Rt() {
	return (e, ...t) => e.reduce((e, n, r) => e + n + (r < t.length ? String(t[r]) : ""), "");
}
// src/ui/DesignRightPanel.tsx
function zt({ inspectorProps: e }) {
	let t = Rt(), n = Re();
	return /* @__PURE__ */ M("aside", {
		"data-sandbox-design-right-panel": !0,
		className: "flex h-full w-64 shrink-0 flex-col border-l border-border/50 bg-sidebar/95",
		children: [n.length > 0 ? /* @__PURE__ */ M("div", {
			className: "flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3",
			children: [/* @__PURE__ */ M("div", {
				className: "flex items-center gap-1.5 text-2xs font-medium text-muted-foreground",
				children: [/* @__PURE__ */ j(te, { className: "size-3" }), /* @__PURE__ */ j("span", { children: /* @__PURE__ */ j(It, { children: "Design" }) })]
			}), /* @__PURE__ */ M("button", {
				type: "button",
				onClick: () => Ve("changes"),
				"aria-label": t`Open Design diagnostics in Changes tab`,
				className: "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-destructive/10 px-1.5 text-3xs font-medium text-destructive transition-colors hover:bg-destructive/20",
				children: [/* @__PURE__ */ j(ne, { className: "size-3" }), /* @__PURE__ */ j("span", { children: /* @__PURE__ */ M(It, { children: [
					"Issues (",
					/* @__PURE__ */ j(Lt, { children: n.length }),
					")"
				] }) })]
			})]
		}) : null, /* @__PURE__ */ j("div", {
			className: "flex min-h-0 flex-1 flex-col overflow-hidden",
			children: /* @__PURE__ */ j("div", {
				className: "min-h-0 flex-1 overflow-y-auto [&>aside]:w-full [&>aside]:border-l-0",
				children: /* @__PURE__ */ j(Ft, { ...e })
			})
		})]
	});
}
// src/ui/hostKit.tsx
var U = null;
function Bt(e) {
	U = e;
}
function Vt() {
	if (!U) throw Error("Design extension SDK is not initialized.");
	return U;
}
function Ht(...e) {
	return U?.ui?.cn ? U.ui.cn(...e) : e.filter(Boolean).join(" ");
}
typeof navigator < "u" && navigator.userAgent.toLowerCase().includes("electron");
function W({ className: e, variant: t = "outline", size: n = "default", children: r, ...i }) {
	return /* @__PURE__ */ j("button", {
		type: "button",
		className: Ht("inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50", n === "xs" ? "h-6 px-2 text-xs" : n === "sm" ? "h-7 px-2.5 text-xs" : n === "icon" ? "size-8" : n === "icon-xs" ? "size-6" : "h-8 px-3 text-xs", t === "default" ? "bg-primary text-primary-foreground hover:bg-primary/90" : t === "ghost" ? "hover:bg-accent hover:text-accent-foreground" : t === "secondary" ? "bg-secondary text-secondary-foreground hover:bg-secondary/80" : "border border-border bg-background text-foreground hover:bg-accent", e),
		...i,
		children: r
	});
}
n({
	open: !1,
	setOpen: () => {}
});
function Ut({ title: e = "Design Mode", onBackToBuild: t }) {
	return /* @__PURE__ */ M("div", {
		className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3",
		children: [/* @__PURE__ */ j("span", {
			className: "text-xs font-semibold text-foreground",
			children: e
		}), /* @__PURE__ */ j("button", {
			type: "button",
			onClick: () => {
				t ? t() : U?.setWorkspaceMode("code");
			},
			className: "cursor-pointer rounded-md border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground",
			children: "Build"
		})]
	});
}
function Wt() {
	return s((e) => U?.workspace.subscribeScope(e) ?? (() => {}), () => U?.workspace.getActiveScope() ?? {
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
async function G(e, t) {
	if (!U) throw Error("Design extension SDK is not initialized.");
	return await U.http.fetch(e, t);
}
// src/ui/DesignSurfaceOverlay.tsx
var K = {
	hoverBox: null,
	selectedBox: null,
	selectedElement: null,
	tabId: null
}, q = /* @__PURE__ */ new Set();
function Gt(e) {
	if (K.tabId !== e) {
		K = {
			...K,
			tabId: e
		};
		for (let e of q) e();
	}
}
function Kt() {
	return s((e) => (q.add(e), () => q.delete(e)), () => K, () => K);
}
function qt({ clientToPage: e, pageToDisplay: t, sendWheel: n }) {
	let r = Wt(), i = Kt(), a = (t) => {
		let n = e(t.clientX, t.clientY);
		n && r.threadId && i.tabId && G("/pick", {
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
				K = {
					...K,
					selectedBox: {
						...e.element.rect,
						label: e.element.tagName ?? null
					},
					selectedElement: e.element
				};
				for (let e of q) e();
			}
		}).catch(() => void 0);
	}, o = i.selectedBox ? t(i.selectedBox) : null, s = i.hoverBox ? t(i.hoverBox) : null;
	return /* @__PURE__ */ M("div", {
		onClick: a,
		onWheel: (t) => {
			let r = e(t.clientX, t.clientY);
			r && n(t.deltaX, t.deltaY, r.x, r.y);
		},
		className: "absolute inset-0 cursor-crosshair",
		children: [s ? /* @__PURE__ */ j("div", {
			className: "pointer-events-none absolute border border-primary/60 bg-primary/5",
			style: {
				left: s.left,
				top: s.top,
				width: s.width,
				height: s.height
			}
		}) : null, o ? /* @__PURE__ */ j("div", {
			className: "pointer-events-none absolute border-2 border-primary bg-primary/10",
			style: {
				left: o.left,
				top: o.top,
				width: o.width,
				height: o.height
			},
			children: i.selectedBox?.label ? /* @__PURE__ */ j("span", {
				className: "absolute -top-5 left-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground",
				children: i.selectedBox.label
			}) : null
		}) : null]
	});
}
// src/ui/DesignWorkspaceCanvas.tsx
var Jt = {
	activeTool: "select",
	layers: [],
	selected: null,
	previewTabId: null,
	previewUrl: null,
	viewport: "desktop",
	pickActive: !0,
	serverStatus: "idle",
	serverError: null,
	saveError: null
}, Yt = /* @__PURE__ */ new Set();
function Xt() {
	for (let e of Yt) e();
}
function J(e) {
	Jt = {
		...Jt,
		...e
	}, Xt();
}
function Zt(e) {
	Xt();
}
function Qt() {
	let [, e] = o(0);
	return i(() => {
		let t = () => e((e) => e + 1);
		return Yt.add(t), () => {
			Yt.delete(t);
		};
	}, []), Jt;
}
function $t(e) {
	return e ? e.split(/[/\\]/).filter(Boolean).at(-1) ?? e : "No project";
}
function en() {
	let e = Vt(), t = Wt(), n = Qt(), [s, c] = o(n.previewUrl ?? ""), [l, u] = o(""), d = a(null), f = r(async (e) => {
		J({
			serverStatus: "starting",
			serverError: null
		});
		let t = await G("/preview/start", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ workspaceRoot: e })
		}).catch(() => null);
		if (!t?.ok) {
			J({
				serverStatus: "error",
				serverError: "Could not start the project dev server automatically."
			});
			return;
		}
		let n = await t.json().catch(() => null);
		n && (J({
			serverStatus: n.status,
			serverError: n.error,
			...n.url ? {
				previewUrl: n.url,
				previewTabId: "liveui-preview"
			} : {}
		}), n.url && (c(n.url), Gt("liveui-preview")));
	}, []);
	i(() => {
		let e = t.workspaceRoot;
		e && d.current !== e && (d.current = e, f(e));
	}, [t.workspaceRoot, f]), i(() => {
		if (n.serverStatus !== "starting" || !t.workspaceRoot) return;
		let e = window.setInterval(() => {
			G(`/preview/status?workspaceRoot=${encodeURIComponent(t.workspaceRoot)}`).then((e) => e.ok ? e.json() : null).then((e) => {
				e && (J({
					serverStatus: e.status,
					serverError: e.error,
					...e.url ? {
						previewUrl: e.url,
						previewTabId: "liveui-preview"
					} : {}
				}), e.url && (c(e.url), Gt("liveui-preview")));
			}).catch(() => void 0);
		}, 900);
		return () => window.clearInterval(e);
	}, [t.workspaceRoot, n.serverStatus]);
	let p = () => {
		let e = s.trim();
		if (!e) return;
		let t = /^https?:\/\//i.test(e) ? e : `http://${e}`;
		Gt("liveui-preview"), J({
			previewUrl: t,
			previewTabId: "liveui-preview"
		});
	}, m = async (e) => {
		!t.workspaceRoot || !n.selected?.source ? J({ saveError: "Select an element from your running app (or use AI Edit below) to apply code changes." }) : (J({ saveError: null }), (await G("/apply", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				workspaceRoot: t.workspaceRoot,
				source: n.selected.source,
				...e
			})
		}).catch(() => null))?.ok || J({ saveError: "Failed to write visual edit to source file." }));
	}, ee = async () => {
		let r = l.trim();
		r && (u(""), await e.agent.openWithContext({
			prompt: r,
			context: {
				workspaceRoot: t.workspaceRoot,
				previewUrl: n.previewUrl,
				selected: n.selected
			}
		}));
	}, h = n.viewport === "mobile" ? "390px" : n.viewport === "tablet" ? "820px" : "100%", g = $t(t.workspaceRoot);
	return /* @__PURE__ */ M("div", {
		className: "flex h-full min-h-0 flex-col bg-background",
		children: [/* @__PURE__ */ M("div", {
			className: "flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3",
			children: [/* @__PURE__ */ M("div", {
				className: "flex min-w-0 flex-1 items-center gap-2",
				children: [/* @__PURE__ */ M("span", {
					className: "inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 text-xs font-medium text-foreground",
					children: [/* @__PURE__ */ j("span", { className: `size-1.5 rounded-full ${n.serverStatus === "running" || n.previewUrl ? "bg-emerald-500" : n.serverStatus === "starting" ? "bg-amber-400" : "bg-muted-foreground/50"}` }), /* @__PURE__ */ j("span", {
						className: "truncate max-w-36",
						children: g
					})]
				}), /* @__PURE__ */ M("form", {
					className: "flex min-w-0 flex-1 max-w-sm items-center gap-1.5",
					onSubmit: (e) => {
						e.preventDefault(), p();
					},
					children: [/* @__PURE__ */ j("input", {
						type: "text",
						value: s,
						onChange: (e) => c(e.target.value),
						placeholder: n.serverStatus === "starting" ? "Starting project dev server…" : "http://localhost:3000",
						className: "h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2.5 text-xs text-foreground outline-none focus:border-primary"
					}), /* @__PURE__ */ j(W, {
						size: "xs",
						variant: "outline",
						type: "submit",
						children: "Go"
					})]
				})]
			}), /* @__PURE__ */ M("div", {
				className: "flex items-center gap-1.5",
				children: [
					[
						"desktop",
						"tablet",
						"mobile"
					].map((e) => /* @__PURE__ */ j(W, {
						size: "xs",
						variant: n.viewport === e ? "secondary" : "ghost",
						onClick: () => J({ viewport: e }),
						children: e[0].toUpperCase() + e.slice(1)
					}, e)),
					t.workspaceRoot ? /* @__PURE__ */ j(W, {
						size: "xs",
						variant: "ghost",
						onClick: () => void f(t.workspaceRoot),
						children: "Restart"
					}) : null,
					/* @__PURE__ */ j(W, {
						size: "xs",
						variant: "outline",
						onClick: () => e.setWorkspaceMode("code"),
						children: "Back to Chat"
					})
				]
			})]
		}), /* @__PURE__ */ M("div", {
			className: "flex min-h-0 flex-1 overflow-hidden",
			children: [
				/* @__PURE__ */ j(tn, {}),
				/* @__PURE__ */ M("div", {
					className: "relative flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/20",
					children: [n.previewUrl ? /* @__PURE__ */ j("div", {
						className: "relative flex min-h-0 flex-1 items-stretch justify-center overflow-auto p-3",
						children: /* @__PURE__ */ M("div", {
							className: "relative h-full overflow-hidden rounded-lg border border-border/70 bg-background shadow-sm transition-[width]",
							style: { width: h },
							children: [/* @__PURE__ */ j("iframe", {
								title: "LiveUI Target",
								src: n.previewUrl,
								className: "h-full w-full border-0 bg-white"
							}), /* @__PURE__ */ j(qt, { tabId: n.previewTabId ?? "liveui-preview" })]
						})
					}) : /* @__PURE__ */ M("div", {
						className: "mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 p-6 text-center",
						children: [
							/* @__PURE__ */ j("h1", {
								className: "text-base font-semibold text-foreground",
								children: n.serverStatus === "starting" ? `Starting ${g}…` : t.workspaceRoot ? `Ready to inspect ${g}` : "Open a project or URL in LiveUI"
							}),
							/* @__PURE__ */ j("p", {
								className: "text-xs leading-relaxed text-muted-foreground",
								children: n.serverError ? n.serverError : n.serverStatus === "no-script" ? "No dev script found in package.json. Enter a running URL above or ask your Sandbox AI to set up and run this project." : "LiveUI automatically starts your active project's dev server so you can inspect elements and edit styles straight into code."
							}),
							/* @__PURE__ */ M("div", {
								className: "flex flex-wrap items-center justify-center gap-2",
								children: [t.workspaceRoot ? /* @__PURE__ */ j(W, {
									size: "sm",
									variant: "default",
									disabled: n.serverStatus === "starting",
									onClick: () => void f(t.workspaceRoot),
									children: n.serverStatus === "starting" ? "Starting…" : `Start ${g}`
								}) : null, /* @__PURE__ */ j(W, {
									size: "sm",
									variant: "outline",
									onClick: () => void e.agent.openWithContext({ prompt: `Set up and start ${g} so I can inspect and visually edit it in LiveUI.` }),
									children: "Set up with AI"
								})]
							})
						]
					}), /* @__PURE__ */ M("form", {
						onSubmit: (e) => {
							e.preventDefault(), ee();
						},
						className: "flex shrink-0 items-center gap-2 border-t border-border/60 bg-background/95 px-3 py-2",
						children: [/* @__PURE__ */ j("input", {
							type: "text",
							value: l,
							onChange: (e) => u(e.target.value),
							placeholder: "Ask AI to edit this page (e.g. 'Make the hero heading bolder and add more breathing room')…",
							className: "h-8 min-w-0 flex-1 rounded-lg border border-border bg-muted/40 px-3 text-xs text-foreground outline-none focus:border-primary"
						}), /* @__PURE__ */ j(W, {
							size: "sm",
							variant: "default",
							type: "submit",
							disabled: !l.trim(),
							children: "Apply with AI"
						})]
					})]
				}),
				/* @__PURE__ */ j(zt, { inspectorProps: {
					selectedSource: n.selected?.source ?? null,
					selectedLabel: n.selected?.label ?? null,
					selectedTagName: n.selected?.tagName ?? null,
					selectedClassName: n.selected?.className ?? null,
					selectedText: n.selected?.textPreview ?? null,
					selectedStyles: n.selected?.computedStyles ?? null,
					pickActive: n.pickActive,
					activeWorkspaceRoot: t.workspaceRoot ?? null,
					saveError: n.saveError,
					onDismissSaveError: () => J({ saveError: null }),
					onPickElement: () => J({ pickActive: !n.pickActive }),
					onApplyCss: (e, t) => void m({
						css: e,
						summary: t
					}),
					onApplyStyle: (e, t) => void m({
						style: {
							prop: e,
							value: t
						},
						summary: `Update ${e}`
					}),
					onApplyText: (e) => void m({
						text: e,
						summary: "Update text"
					}),
					onRemoveClass: (e) => void m({
						removeClass: e,
						summary: `Remove ${e}`
					}),
					onReorderSibling: (e) => void m({
						reorder: e,
						summary: `Move block ${e}`
					})
				} })
			]
		})]
	});
}
function tn() {
	let e = Qt();
	return /* @__PURE__ */ M("aside", {
		className: "flex h-full w-56 shrink-0 flex-col border-r border-border/50 bg-sidebar/95",
		children: [/* @__PURE__ */ j(Ut, { title: "Layers" }), /* @__PURE__ */ M("div", {
			className: "flex flex-1 flex-col gap-2 overflow-y-auto p-2.5 text-xs",
			children: [
				/* @__PURE__ */ M("div", {
					className: "rounded-lg border border-border/60 bg-muted/30 px-2.5 py-2",
					children: [/* @__PURE__ */ j("div", {
						className: "text-[10px] font-medium uppercase tracking-wider text-muted-foreground",
						children: "Target"
					}), /* @__PURE__ */ j("div", {
						className: "mt-0.5 truncate text-xs text-foreground",
						children: e.previewUrl ?? "Not started"
					})]
				}),
				/* @__PURE__ */ M("div", {
					className: "mt-1 text-[11px] font-medium text-muted-foreground",
					children: [
						"Elements (",
						e.layers.length,
						")"
					]
				}),
				e.layers.length === 0 ? /* @__PURE__ */ j("p", {
					className: "text-[11px] leading-relaxed text-muted-foreground",
					children: "Click elements on the live site or use the Inspector on the right to edit styles & blocks."
				}) : e.layers.map((e) => /* @__PURE__ */ j("div", {
					className: "truncate rounded-md px-2 py-1 text-[11px] text-foreground/90 hover:bg-accent/60",
					children: e.name || e.kind
				}, e.id))
			]
		})]
	});
}
// src/ui.tsx
function nn({ sdk: e }) {
	return /* @__PURE__ */ M("div", {
		className: "flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4",
		children: [/* @__PURE__ */ M("div", { children: [/* @__PURE__ */ M("div", {
			className: "flex items-center gap-2 text-sm font-medium text-foreground",
			children: [/* @__PURE__ */ M("svg", {
				"aria-hidden": "true",
				className: "size-4 text-primary",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ j("circle", {
						cx: "13.5",
						cy: "6.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ j("circle", {
						cx: "17.5",
						cy: "10.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ j("circle", {
						cx: "8.5",
						cy: "7.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ j("circle", {
						cx: "6.5",
						cy: "12.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ j("path", { d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" })
				]
			}), /* @__PURE__ */ j("span", { children: "Design Mode" })]
		}), /* @__PURE__ */ j("p", {
			className: "mt-1.5 text-xs text-muted-foreground",
			children: "Sketch interactive UI artboards, inspect layers, and edit live apps visually."
		})] }), /* @__PURE__ */ j("div", {
			className: "mt-4 flex gap-2",
			children: /* @__PURE__ */ j("button", {
				type: "button",
				onClick: () => e.setWorkspaceMode("design"),
				className: "inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent",
				children: "Open Design"
			})
		})]
	});
}
var rn = {
	id: "sandbox.design",
	activate(e) {
		Bt(e);
		let t = [];
		t.push(e.registerSlot({
			kind: "workspace-mode",
			id: "design",
			label: "LiveUI",
			description: "Figma-style visual editor for live running websites and apps.",
			order: 20,
			render: () => null
		})), t.push(e.registerSlot({
			kind: "sidebar",
			id: "design",
			label: "LiveUI Inspector",
			order: 20,
			render: () => /* @__PURE__ */ j(tn, {})
		})), t.push(e.registerSlot({
			kind: "main-canvas",
			id: "design",
			label: "LiveUI",
			order: 20,
			render: () => /* @__PURE__ */ j(en, {})
		})), t.push(e.registerSlot({
			kind: "home-card",
			id: "design-launcher",
			label: "LiveUI",
			description: "Inspect and visually edit your live websites and apps like Figma.",
			order: 20,
			render: () => /* @__PURE__ */ j(nn, { sdk: e })
		})), t.push(e.registerMentionSource({
			id: "design-artboards",
			fetchItems: async ({ workspaceRoot: e }) => {
				let t = await G(`/assets?${new URLSearchParams({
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
					let r = await G("/artboards/resolve-source", {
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
						Zt(r.artboard), e.workspace.requestMode("design", { artboard: r.artboard });
						return;
					}
				}
				let r = t.readHtml ? await t.readHtml() : void 0, i = await G("/artboards", {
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
				a?.artboard && (Zt(a.artboard), e.workspace.requestMode("design", { artboard: a.artboard }));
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
			n?.(), Bt(null);
			for (let e of t) e();
		};
	}
};
export { rn as default };
