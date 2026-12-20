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
}, ee = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
}, te = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
	return !1;
}, m = l(), h = (0, m.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, m.createElement)("svg", {
	ref: c,
	...ee,
	width: t,
	height: t,
	stroke: e,
	strokeWidth: r ? Number(n) * 24 / Number(t) : n,
	className: u("lucide", i),
	...!a && !te(s) && { "aria-hidden": "true" },
	...s
}, [...o.map(([e, t]) => (0, m.createElement)(e, t)), ...Array.isArray(a) ? a : [a]])), g = (e, t) => {
	let n = (0, m.forwardRef)(({ className: n, ...r }, i) => (0, m.createElement)(h, {
		ref: i,
		iconNode: t,
		className: u(`lucide-${d(p(e))}`, `lucide-${e}`, n),
		...r
	}));
	return n.displayName = p(e), n;
}, _ = g("sliders-horizontal", [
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
]), v = g("triangle-alert", [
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
]), y = /* @__PURE__ */ function(e) {
	return e.Normal = "normal", e.Coarse = "coarse", e.Fine = "fine", e;
}({}), ne = /* @__PURE__ */ function(e) {
	return e[e.Up = 1] = "Up", e[e.Down = -1] = "Down", e;
}({}), re = {
	[y.Normal]: 1,
	[y.Coarse]: 10,
	[y.Fine]: .1
}, b = (e) => Math.max(0, -Math.floor(Math.log10(e)));
function ie(e, t, n) {
	let r = 10 ** b(n);
	return Math.min(t.max, Math.max(t.min, Math.round(e * r) / r));
}
function ae(e) {
	return e.shiftKey ? y.Coarse : e.altKey ? y.Fine : y.Normal;
}
function x(e, t, n, r) {
	let i = n.step * re[r];
	return ie(e + t * i, n, i);
}
function oe(e, t, n, r) {
	let i = r.step * re[n];
	return ie(e + t * i, r, i);
}
var se = /* @__PURE__ */ function(e) {
	return e.Step = "step", e.Precise = "precise", e;
}({});
se.Step, se.Precise;
var S = /* @__PURE__ */ function(e) {
	return e.Click = "click", e.Scrub = "scrub", e;
}({}), ce = 3, le = (e) => Math.abs(e) > ce ? S.Scrub : S.Click, ue = (e) => ({
	make: (t) => `${e}-[${t}]`,
	owns: (t) => t.replace(/^-/, "").startsWith(`${e}-`)
}), de = [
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
], fe = 4, pe = 16, me = /^(-?[\d.]+)(px|rem|%)?$/, he = {
	"50%": "1/2",
	"100%": "full",
	"25%": "1/4",
	"75%": "3/4"
};
function ge(e, t) {
	let n = t.startsWith("-") ? `-${e}-[${t.slice(1)}]` : `${e}-[${t}]`;
	if (t === "auto") return `${e}-auto`;
	let r = me.exec(t);
	if (!r) return n;
	let i = r[1] ?? "", a = i.startsWith("-"), o = a ? "-" : "", s = Math.abs(Number(i));
	if (r[2] === "%") {
		let t = he[`${s}%`];
		return t && (!a || t !== "full") ? `${o}${e}-${t}` : n;
	}
	let c = r[2] === "rem" ? s * pe : s;
	if (c === 1) return `${o}${e}-px`;
	let l = c / fe;
	return de.includes(l) && !(a && l === 0) ? `${o}${e}-${l}` : n;
}
var _e = {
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
	}).map(([e, t]) => [`${Number(e) * pe}px`, t])),
	"65ch": "prose",
	"640px": "screen-sm",
	"1536px": "screen-2xl"
}, C = {
	"100%": "full",
	"fit-content": "fit",
	"min-content": "min",
	"max-content": "max"
}, ve = { none: "none" }, w = {
	"100vh": "screen",
	"100dvh": "dvh",
	"100svh": "svh",
	"100lvh": "lvh"
}, ye = Object.fromEntries([...de.filter((e) => e > 0 && e !== .5).map((e) => [`${e * fe}px`, String(e)]), ["1px", "px"]]), T = { "0px": "0" }, be = {
	w: {
		...C,
		auto: "auto",
		"100vw": "screen",
		...T
	},
	h: {
		...C,
		auto: "auto",
		...w,
		...T
	},
	"min-w": {
		...C,
		...T
	},
	"max-w": {
		...C,
		...ve,
		..._e,
		...T
	},
	"min-h": {
		...C,
		...w,
		...T
	},
	"max-h": {
		...C,
		...ve,
		...w,
		...ye,
		...T
	}
}, xe = /^(-?[\d.]+)(px|rem)?$/;
function Se(e) {
	let t = xe.exec(e);
	return t ? `${Number(t[1]) * (t[2] === "rem" ? pe : 1)}px` : e;
}
var E = (e) => ({
	make: (t) => {
		let n = be[e]?.[Se(t)];
		return n ? `${e}-${n}` : `${e}-[${t}]`;
	},
	owns: ue(e).owns
}), Ce = (e) => ({
	make: (t) => ge(e, t),
	owns: ue(e).owns
}), we = [
	"static",
	"relative",
	"absolute",
	"fixed",
	"sticky"
], Te = /^repeat\(\s*(\d+)\s*,\s*minmax\(\s*0\s*,\s*1fr\s*\)\s*\)$/;
function D(e) {
	let t = ue(e);
	return {
		make: (n) => {
			let r = n.replace(/_/g, " ").trim();
			if (r === "none") return `${e}-none`;
			let i = Te.exec(r);
			if (i) {
				let t = Number(i[1]);
				if (Number.isInteger(t) && t >= 1 && t <= 12) return `${e}-${t}`;
			}
			return t.make(n);
		},
		owns: t.owns
	};
}
[...we], E("w"), E("h"), E("min-w"), E("max-w"), E("min-h"), E("max-h"), Ce("top"), Ce("right"), Ce("bottom"), Ce("left"), ue("z").owns, D("grid-cols"), D("grid-rows");
// src/core/live-edit/live-fields.ts
var O = /* @__PURE__ */ function(e) {
	return e.Text = "text", e.Color = "color", e.Fill = "fill", e.FontSize = "fontSize", e.FontWeight = "fontWeight", e.Padding = "padding", e.Margin = "margin", e.Gap = "gap", e.Radius = "radius", e.Class = "class", e;
}({}), k = /* @__PURE__ */ function(e) {
	return e.All = "", e.X = "x", e.Y = "y", e.Top = "t", e.Right = "r", e.Bottom = "b", e.Left = "l", e;
}({});
k.All, k.X, k.Y, k.Top, k.Right, k.Bottom, k.Left, O.Color, O.Fill, O.FontSize, O.FontWeight, O.Padding, O.Margin, O.Gap, O.Radius;
var A = /* @__PURE__ */ function(e) {
	return e.Opacity = "opacity", e.Rotate = "rotate", e.TranslateX = "translate-x", e.TranslateY = "translate-y", e.Width = "width", e.Height = "height", e.Scale = "scale", e.FlipX = "flip-x", e.FlipY = "flip-y", e.Hidden = "hidden", e.Blend = "blend", e.FontFamily = "font-family", e.Tracking = "tracking", e.Leading = "leading", e.TextAlign = "text-align", e.Case = "case", e.Italic = "italic", e.Decoration = "decoration", e.Clamp = "clamp", e.Direction = "direction", e.Items = "items", e.Justify = "justify", e.Wrap = "wrap", e.Shadow = "shadow", e.Filter = "filter", e.Backdrop = "backdrop", e.Border = "border", e.Display = "display", e;
}({});
A.Opacity, A.Rotate, A.TranslateX, A.TranslateY, A.Width, A.Height, A.Scale, A.FlipX, A.FlipY, A.Hidden, A.Blend, A.FontFamily, A.Tracking, A.Leading, A.TextAlign, A.Case, A.Italic, A.Decoration, A.Clamp, A.Direction, A.Items, A.Justify, A.Wrap, A.Shadow, A.Filter, A.Backdrop, A.Display, A.Border;
// src/core/react/designWorkspaceStore.ts
var Ee = {
	status: "idle",
	promptLabel: null,
	baselineDiff: ""
};
function De() {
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
		aiReview: Ee,
		undoStack: [],
		redoStack: []
	};
}
var Oe = {
	mode: "code",
	...De()
}, ke = 30, Ae = "sandbox.design.diagnostics.v1";
function je() {
	if (typeof window > "u") return [];
	try {
		let e = window.sessionStorage.getItem(Ae);
		if (!e) return [];
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => !!(e && typeof e == "object")).slice(0, ke) : [];
	} catch {
		return [];
	}
}
function Me(e) {
	if (typeof window < "u") try {
		e.length === 0 ? window.sessionStorage.removeItem(Ae) : window.sessionStorage.setItem(Ae, JSON.stringify(e));
	} catch {}
}
var Ne = je(), Pe = /* @__PURE__ */ new Set();
function Fe() {
	if (Ne.length !== 0) {
		Ne = [], Me(Ne);
		for (let e of Pe) e();
	}
}
function Ie() {
	return s((e) => (Pe.add(e), () => {
		Pe.delete(e);
	}), () => Ne, () => Ne);
}
function Le(e) {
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
var Re = /* @__PURE__ */ new Set();
function ze(e) {
	for (let t of Re) t(e);
}
function Be(e) {
	return Re.add(e), () => {
		Re.delete(e);
	};
}
function Ve() {
	return Oe;
}
var j = "__default__", He = /* @__PURE__ */ new Map(), Ue = [], We = /* @__PURE__ */ new Set();
function Ge() {
	for (let e of We) e();
}
function Ke(e) {
	return We.add(e), () => {
		We.delete(e);
	};
}
function qe() {
	return Ue;
}
function Je() {
	return s(Ke, qe, qe);
}
function Ye() {
	Ue = [], He.set(j, Ue), Ge();
}
// \0sandbox-host-external:react/jsx-runtime
var M = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime, Xe = M().Fragment, N = (...e) => M().jsx(...e), P = (...e) => M().jsxs(...e), Ze = [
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
], Qe = [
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
], $e = [
	"1",
	"1.2",
	"1.4",
	"1.5",
	"1.75"
], et = [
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
], tt = {
	none: "none",
	sm: "0 1px 2px rgba(0, 0, 0, 0.08)",
	md: "0 4px 12px rgba(0, 0, 0, 0.14)",
	lg: "0 12px 28px rgba(0, 0, 0, 0.22)"
}, F = {
	min: 0,
	max: 2e3,
	step: 1
}, nt = {
	min: -2e3,
	max: 2e3,
	step: 1
}, rt = {
	min: 8,
	max: 160,
	step: 1
}, it = {
	min: 0,
	max: 999,
	step: 1
}, at = {
	min: 0,
	max: 100,
	step: 5
}, ot = {
	min: 10,
	max: 300,
	step: 5
}, st = {
	min: -360,
	max: 360,
	step: 1
};
function I(e, t) {
	if (!e) return t;
	let n = Number.parseFloat(e);
	return Number.isFinite(n) ? `${Math.round(n)}px` : t;
}
function ct(e) {
	if (!e) return "auto";
	let t = e.trim();
	if (t === "auto" || t === "fit-content" || t.endsWith("%")) return t;
	let n = Number.parseFloat(t);
	return Number.isFinite(n) ? `${Math.round(n)}px` : t;
}
function lt(e) {
	if (!e) return "400";
	let t = Number.parseInt(e, 10);
	if (!Number.isFinite(t)) {
		let t = e.toLowerCase();
		return t === "bold" ? "700" : t === "normal" ? "400" : "500";
	}
	return t <= 350 ? "300" : t <= 450 ? "400" : t <= 550 ? "500" : t <= 650 ? "600" : t <= 750 ? "700" : "800";
}
function ut(e) {
	let t = e ? Number.parseFloat(e) : 1;
	return Number.isFinite(t) ? String(Math.round(Math.min(1, Math.max(0, t)) * 100)) : "100";
}
function dt(e) {
	if (!e) return "0px";
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t >= 999 ? "9999px" : `${Math.round(t)}px` : "0px";
}
function ft(e, t) {
	return !e || e === "transparent" ? t : /^#[0-9a-f]{6}$/i.test(e) ? e.toLowerCase() : t;
}
function pt(e) {
	let t = (e ?? "").toLowerCase();
	return t.includes("flex") ? "flex" : t.includes("grid") ? "grid" : "block";
}
function mt(e) {
	return (e ?? "").toLowerCase().startsWith("column") ? "column" : "row";
}
function ht(e) {
	return (e ?? "").toLowerCase().startsWith("wrap") ? "wrap" : "nowrap";
}
function gt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "flex-start" || t === "start" ? "flex-start" : t === "center" ? "center" : t === "flex-end" || t === "end" ? "flex-end" : "stretch";
}
function _t(e) {
	let t = (e ?? "").toLowerCase();
	return t === "center" ? "center" : t === "space-between" ? "space-between" : t === "flex-end" || t === "end" ? "flex-end" : "flex-start";
}
function vt(e) {
	return typeof e != "number" || !Number.isFinite(e) ? "3" : String(Math.min(4, Math.max(1, Math.round(e))));
}
function yt(e) {
	if (!e) return "";
	let t = e.toLowerCase();
	return t.includes("inter") ? "Inter, sans-serif" : t.includes("geist") ? "Geist, sans-serif" : t.includes("plus jakarta") ? "'Plus Jakarta Sans', sans-serif" : t.includes("space grotesk") ? "'Space Grotesk', sans-serif" : t.includes("playfair") ? "'Playfair Display', serif" : t.includes("jetbrains") || t.includes("ui-monospace") || t.includes("monospace") ? "'JetBrains Mono', monospace" : t.includes("georgia") || t.includes("ui-serif") ? "Georgia, serif" : "";
}
function bt(e) {
	if (!e || e === "normal") return "1.5";
	let t = Number.parseFloat(e);
	if (!Number.isFinite(t)) return "1.5";
	let n = "1.5", r = 1e400;
	for (let e of $e) {
		let i = Math.abs(Number(e) - t);
		i < r && (r = i, n = e);
	}
	return n;
}
function xt(e) {
	if (!e || e === "normal") return "0em";
	let t = Number.parseFloat(e);
	if (!Number.isFinite(t)) return "0em";
	let n = "0em", r = 1e400;
	for (let e of et) {
		let i = Math.abs(Number.parseFloat(e.value) - t);
		i < r && (r = i, n = e.value);
	}
	return n;
}
function St(e) {
	let t = (e ?? "").toLowerCase();
	return t === "center" ? "center" : t === "right" || t === "end" ? "right" : "left";
}
function Ct(e) {
	let t = e ? Number.parseFloat(e) : 0;
	return !Number.isFinite(t) || t <= 0 ? "0px" : t >= 7 ? "8px" : t >= 5 ? "6px" : t >= 3 ? "4px" : t >= 2 ? "2px" : "1px";
}
function wt(e) {
	if (!e || e === "none") return "none";
	let t = [...e.matchAll(/(\d+(?:\.\d+)?)px/g)].map((e) => Number(e[1]))[2] ?? 0;
	return t >= 15 ? "lg" : t >= 6 ? "md" : "sm";
}
function Tt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "sticky" ? "sticky" : t === "absolute" || t === "fixed" ? "absolute" : "relative";
}
function Et(e) {
	let t = (e ?? "").toLowerCase();
	return t === "hidden" || t === "clip" ? "hidden" : "visible";
}
function Dt(e) {
	let t = (e ?? "").toLowerCase();
	return t === "contain" ? "contain" : t === "fill" ? "fill" : "cover";
}
function L(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : null;
}
function Ot(e, t) {
	let n = e.trim();
	if (!n) return `0${t}`;
	if (/^(auto|fit-content|min-content|max-content)$/i.test(n)) return n.toLowerCase();
	if (/[a-z%]+$/i.test(n)) return n;
	let r = Number.parseFloat(n);
	return Number.isFinite(r) ? `${Math.round(r)}${t}` : n;
}
function kt(e, t, n, r) {
	let i = [];
	return (e !== 0 || t !== 0) && i.push(`translate(${e}px, ${t}px)`), n !== 100 && i.push(`scale(${Number((n / 100).toFixed(2))})`), r !== 0 && i.push(`rotate(${r}deg)`), i.length > 0 ? i.join(" ") : null;
}
function At(e, t, n) {
	if (t && t.trim().length > 0) return !0;
	let r = (n ?? e ?? "").trim().split(/[.#]/)[0] ?? "";
	return /^(h[1-6]|p|span|a|button|label|strong|em|small|li|figcaption|blockquote)$/i.test(r);
}
function jt(e, t) {
	let n = (t ?? e ?? "").trim().split(/[.#]/)[0] ?? "";
	return /^(img|video|picture|svg)$/i.test(n);
}
var Mt = "h-7 rounded-md border border-transparent bg-muted/35 px-2 text-2xs text-foreground outline-none transition-colors hover:border-border/60 focus:border-ring/70", R = "h-7 w-full cursor-pointer rounded-md border border-transparent bg-muted/35 px-2 text-2xs text-foreground outline-none transition-colors hover:border-border/60 focus:border-ring/70", z = "rounded-md bg-muted/25 p-0.5";
function B(e, t = "") {
	return `cursor-pointer rounded-sm text-2xs font-medium transition-colors ${e ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"} ${t}`.trim();
}
function V(e = !1, t = "") {
	return `cursor-pointer rounded-md transition-colors ${e ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"} ${t}`.trim();
}
function H({ open: e }) {
	return /* @__PURE__ */ N("svg", {
		viewBox: "0 0 12 12",
		fill: "none",
		"aria-hidden": "true",
		className: `size-3 shrink-0 text-muted-foreground/70 transition-transform ${e ? "rotate-90" : ""}`,
		children: /* @__PURE__ */ N("path", {
			d: "M4.5 2.75L7.75 6L4.5 9.25",
			stroke: "currentColor",
			strokeWidth: "1.25",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
}
function U({ axis: e, ariaLabel: t, value: n, unit: r = "px", range: i, keywords: a, onCommit: s }) {
	let [c, l] = o(null), [u, d] = o(!1), f = c ?? n, p = (e) => {
		l(null);
		let t = Ot(e, r);
		t !== n && s(t);
	};
	return /* @__PURE__ */ P("div", {
		className: `flex h-7 items-center rounded-md border bg-muted/35 transition-colors ${u ? "border-ring/70 bg-muted/50" : "border-transparent hover:border-border/60 focus-within:border-ring/70"}`,
		children: [
			/* @__PURE__ */ N("span", {
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.preventDefault();
					let t = e.currentTarget;
					t.setPointerCapture(e.pointerId);
					let a = e.clientX, o = L(n) ?? 0, c = o, u = !1, f = (e) => {
						let t = e.clientX - a;
						(u || le(t) === S.Scrub) && (u = !0, d(!0), c = x(o, t, i, ae(e)), l(`${Math.round(c)}${r}`));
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
			/* @__PURE__ */ N("input", {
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
						let t = oe(L(f) ?? 0, e.key === "ArrowUp" ? ne.Up : ne.Down, ae(e), i), n = `${Math.round(t)}${r}`;
						l(null), s(n);
					}
				},
				className: "h-full min-w-0 flex-1 bg-transparent px-1 font-mono text-2xs text-foreground outline-none"
			}),
			a && a.length > 0 ? /* @__PURE__ */ P("select", {
				"aria-label": `${t} preset`,
				value: a.includes(n) ? n : "",
				onChange: (e) => {
					e.target.value && (l(null), s(e.target.value));
				},
				className: "h-full w-4 shrink-0 cursor-pointer bg-transparent pr-1 text-3xs text-muted-foreground/70 outline-none hover:text-foreground",
				children: [/* @__PURE__ */ N("option", {
					value: "",
					disabled: !0,
					children: "▾"
				}), a.map((e) => /* @__PURE__ */ N("option", {
					value: e,
					children: e
				}, e))]
			}) : null
		]
	});
}
function Nt({ title: e, defaultOpen: t = !0, autoOpen: n, active: r = !1, rightSlot: i, children: a }) {
	let [s, c] = o(t), [l, u] = o(n);
	return n !== l && (u(n), n && c(!0)), /* @__PURE__ */ P("section", {
		className: "flex flex-col border-b border-border/50",
		children: [/* @__PURE__ */ P("div", {
			className: "flex items-center justify-between gap-2 px-3 py-2",
			children: [/* @__PURE__ */ P("button", {
				type: "button",
				"aria-expanded": s,
				onClick: () => c((e) => !e),
				className: "inline-flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-2xs font-medium text-muted-foreground transition-colors hover:text-foreground",
				children: [
					/* @__PURE__ */ N(H, { open: s }),
					/* @__PURE__ */ N("span", {
						className: "truncate",
						children: e
					}),
					r ? /* @__PURE__ */ N("span", { className: "size-1.5 shrink-0 rounded-full bg-primary" }) : null
				]
			}), i]
		}), s ? /* @__PURE__ */ N("div", {
			className: "flex flex-col gap-2 px-3 pb-3",
			children: a
		}) : null]
	});
}
function Pt({ selectedKey: e, selectedSource: t, selectedLabel: n, selectedDisplayName: r, selectedComponentName: s, selectedText: c, selectedStyles: l, selectedTagName: u, selectedClassName: d, selectedLocked: f = !1, selectedHidden: p = !1, selectedImageSrc: ee, selectedIsMultiSelect: te = !1, selectedIsGroup: m = !1, isArtboard: h = !1, artboardDimensions: g = null, pickActive: _, activeWorkspaceRoot: v, saveError: y, onDismissSaveError: ne, gitDiffSummary: re, onRefreshDiff: b, onPickElement: ie, onApplyCss: ae, onApplyStyle: x, onApplyText: oe, onRemoveClass: se, onSelectParent: S, onReorderSibling: ce, onAlign: le, onGroupSelected: ue, onUngroupSelected: de, onLayerAction: fe, onReplaceImage: pe, onConvertToEditableLayers: me }) {
	let he = a(null), [ge, _e] = o(!!l?.flipX), [C, ve] = o(!!l?.flipY), [w, ye] = o(!!ee || u?.toLowerCase() === "img"), [T, be] = o(l?.filterBrightness ?? 0), [xe, Se] = o(l?.filterContrast ?? 0), [E, Ce] = o(l?.filterSaturation ?? 0), [we, Te] = o(l?.filterBlur ?? 0), [D, k] = o(l?.borderStyle === "dashed" ? "dashed" : l?.borderStyle === "dotted" ? "dotted" : "solid"), [A, Ee] = o(l?.mixBlendMode === "multiply" || l?.mixBlendMode === "screen" || l?.mixBlendMode === "overlay" ? l.mixBlendMode : "normal"), [De, Oe] = o(!0), [ke, Ae] = o("properties"), [je, Me] = o(!1), [Ne, Pe] = o(!1), [Re, ze] = o(!1), j = Ie();
	i(() => Be((e) => {
		Ae(e);
	}), []), i(() => {
		if (!S) return;
		let e = (e) => {
			if (e.key !== "Escape" || e.defaultPrevented) return;
			let t = document.activeElement;
			t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || t instanceof HTMLElement && t.isContentEditable || (e.preventDefault(), S());
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [S]);
	let He = I(l?.paddingY ?? l?.padding, "0px"), Ue = I(l?.paddingX ?? l?.padding, "0px"), We = I(l?.marginY ?? l?.margin, "0px"), Ge = I(l?.marginX ?? l?.margin, "0px"), [Ke, qe] = o(Ue !== He || Ge !== We), [M, Ot] = o(c ?? ""), [H, Pt] = o(pt(l?.display)), [Ft, It] = o(mt(l?.flexDirection)), [Lt, Rt] = o(ht(l?.flexWrap)), [W, zt] = o(gt(l?.alignItems)), [Bt, Vt] = o(_t(l?.justifyContent)), [G, Ht] = o(vt(l?.gridColumns)), [Ut, K] = o(ct(l?.width)), [q, Wt] = o(ct(l?.height)), [Gt, Kt] = o(He), [J, qt] = o(Ue), [Jt, Yt] = o(He), [Y, Xt] = o(We), [Zt, Qt] = o(Ge), [$t, en] = o(We), [tn, nn] = o(I(l?.gap, "0px")), [rn, an] = o(yt(l?.fontFamily)), [on, sn] = o(I(l?.fontSize, "16px")), [cn, ln] = o(lt(l?.fontWeight)), [un, dn] = o(bt(l?.lineHeight)), [fn, pn] = o(xt(l?.letterSpacing)), [mn, hn] = o(St(l?.textAlign)), [gn, _n] = o(ft(l?.color, "#ffffff")), [X, vn] = o(l?.backgroundColor && l.backgroundColor !== "transparent" ? ft(l.backgroundColor, "#000000") : "transparent"), [yn, bn] = o(Ct(l?.borderWidth)), [xn, Sn] = o(ft(l?.borderColor, "#27272a")), [Cn, wn] = o(dt(l?.borderRadius)), [Tn, En] = o(wt(l?.boxShadow)), [Dn, On] = o(ut(l?.opacity)), [kn, An] = o(Dt(l?.objectFit)), [jn, Mn] = o(Tt(l?.position)), [Nn, Pn] = o(Et(l?.overflow)), [Fn, In] = o(String(l?.translateX ?? 0)), [Ln, Rn] = o(String(l?.translateY ?? 0)), [zn, Bn] = o(String(l?.scale ?? 100)), [Vn, Hn] = o(String(l?.rotate ?? 0)), Un = [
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
	].join("|"), [Wn, Gn] = o(Un), [Kn, qn] = o(e);
	if (Un !== Wn) {
		let t = e !== Kn;
		Gn(Un), qn(e), Ot(c ?? ""), Pt(pt(l?.display)), It(mt(l?.flexDirection)), Rt(ht(l?.flexWrap)), zt(gt(l?.alignItems)), Vt(_t(l?.justifyContent)), Ht(vt(l?.gridColumns)), K(ct(l?.width)), Wt(ct(l?.height));
		let n = I(l?.paddingY ?? l?.padding, "0px"), r = I(l?.paddingX ?? l?.padding, "0px"), i = I(l?.marginY ?? l?.margin, "0px"), a = I(l?.marginX ?? l?.margin, "0px");
		Kt(n), qt(r), Yt(n), Xt(i), Qt(a), en(i), _e(!!l?.flipX), ve(!!l?.flipY), be(l?.filterBrightness ?? 0), Se(l?.filterContrast ?? 0), Ce(l?.filterSaturation ?? 0), Te(l?.filterBlur ?? 0), k(l?.borderStyle === "dashed" ? "dashed" : l?.borderStyle === "dotted" ? "dotted" : "solid"), Ee(l?.mixBlendMode === "multiply" || l?.mixBlendMode === "screen" || l?.mixBlendMode === "overlay" ? l.mixBlendMode : "normal"), t && (qe(r !== n || a !== i), ye(!!ee || u?.toLowerCase() === "img"), Pe(!1)), nn(I(l?.gap, "0px")), an(yt(l?.fontFamily)), sn(I(l?.fontSize, "16px")), ln(lt(l?.fontWeight)), dn(bt(l?.lineHeight)), pn(xt(l?.letterSpacing)), hn(St(l?.textAlign)), _n(ft(l?.color, "#ffffff")), vn(l?.backgroundColor && l.backgroundColor !== "transparent" ? ft(l.backgroundColor, "#000000") : "transparent"), bn(Ct(l?.borderWidth)), Sn(ft(l?.borderColor, "#27272a")), wn(dt(l?.borderRadius)), En(wt(l?.boxShadow)), On(ut(l?.opacity)), An(Dt(l?.objectFit)), Mn(Tt(l?.position)), Pn(Et(l?.overflow)), In(String(l?.translateX ?? 0)), Rn(String(l?.translateY ?? 0)), Bn(String(l?.scale ?? 100)), Hn(String(l?.rotate ?? 0));
	}
	let Jn = Je(), Z = (e, t, n) => {
		ae ? ae(e, t) : n?.();
	}, Yn = (e, t, n, r) => {
		let i = Math.round(L(e) ?? 0), a = Math.round(L(t) ?? 0), o = Math.round(L(n) ?? 100), s = Math.round(L(r) ?? 0);
		In(String(i)), Rn(String(a)), Bn(String(o)), Hn(String(s));
		let c = kt(i, a, o, s);
		Z({ transform: c ?? "" }, c ? `transform -> ${c}` : "reset transform");
	}, Xn = !!(e || r || n), Q = !!(h && e === "[data-sandbox-artboard=\"true\"]"), $ = !Q && At(n, c, u), Zn = !Q && (u?.toLowerCase() === "img" || !!ee || jt(n, u)), Qn = !h || !$ && n !== "Circle" && n !== "Line", $n = X !== "transparent" || yn !== "0px" || D !== "solid" || A !== "normal" || Cn !== "0px" || Tn !== "none" || Dn !== "100", er = T !== 0 || xe !== 0 || E !== 0 || we !== 0, tr = Number(Fn) !== 0 || Number(Ln) !== 0 || Number(zn) !== 100 || Number(Vn) !== 0 || jn !== "relative" || Nn !== "visible", nr = Gt !== "0px" || J !== "0px" || Jt !== "0px" || Y !== "0px" || Zt !== "0px" || $t !== "0px", rr = H === "flex" ? `Flex · ${Ft === "column" ? "Col" : "Row"}` : H === "grid" ? `Grid · ${G}c` : "Block";
	return /* @__PURE__ */ P("aside", {
		"data-sandbox-design-bar": !0,
		"aria-label": "Design inspector",
		className: "flex w-full shrink-0 flex-col overflow-hidden bg-transparent text-xs",
		children: [
			/* @__PURE__ */ P("div", {
				className: "flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3",
				children: [/* @__PURE__ */ P("div", {
					role: "tablist",
					"aria-label": "Inspector tabs",
					className: "inline-flex items-center gap-1",
					children: [/* @__PURE__ */ N("button", {
						type: "button",
						role: "tab",
						"aria-selected": ke === "properties",
						onClick: () => Ae("properties"),
						className: V(ke === "properties", "inline-flex h-6 items-center px-2 text-2xs font-medium"),
						children: "Style"
					}), /* @__PURE__ */ P("button", {
						type: "button",
						role: "tab",
						"aria-selected": ke === "changes",
						onClick: () => Ae("changes"),
						className: V(ke === "changes", "inline-flex h-6 items-center gap-1.5 px-2 text-2xs font-medium"),
						children: [
							/* @__PURE__ */ N("span", { children: "Changes" }),
							Jn.length > 0 ? /* @__PURE__ */ N("span", {
								className: "rounded-full bg-primary/15 px-1.5 text-3xs font-medium tabular-nums text-primary",
								children: Jn.length
							}) : null,
							j.length > 0 ? /* @__PURE__ */ N("span", {
								"data-sandbox-design-tab-issues": !0,
								className: "rounded-full bg-destructive/15 px-1.5 text-3xs font-medium tabular-nums text-destructive",
								children: j.length
							}) : null
						]
					})]
				}), /* @__PURE__ */ N("button", {
					type: "button",
					onClick: ie,
					"aria-pressed": _,
					"aria-label": _ ? "Picking element on canvas" : "Select element on canvas",
					className: `inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-2xs font-medium transition-colors ${_ ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`,
					children: /* @__PURE__ */ N("span", { children: _ ? "Picking…" : "Select" })
				})]
			}),
			y ? /* @__PURE__ */ P("div", {
				role: "alert",
				"data-sandbox-design-save-error": !0,
				className: "flex items-start justify-between gap-2 border-b border-warning/30 bg-warning-surface px-3 py-2 text-2xs leading-snug text-warning-foreground",
				children: [/* @__PURE__ */ N("span", {
					className: "min-w-0 break-words",
					children: y
				}), ne ? /* @__PURE__ */ N("button", {
					type: "button",
					onClick: ne,
					"aria-label": "Dismiss save warning",
					className: "shrink-0 cursor-pointer rounded px-1 text-2xs font-medium opacity-75 transition-opacity hover:opacity-100",
					children: "×"
				}) : null]
			}) : null,
			/* @__PURE__ */ N("div", {
				className: "flex flex-1 flex-col overflow-y-auto",
				children: ke === "properties" ? Xn ? /* @__PURE__ */ P(Xe, { children: [
					/* @__PURE__ */ P("div", {
						className: "flex flex-col gap-2 border-b border-border/50 px-3 py-2.5",
						children: [
							/* @__PURE__ */ P("div", {
								className: "flex items-center justify-between gap-1.5",
								children: [/* @__PURE__ */ P("div", {
									className: "flex min-w-0 items-center gap-1.5",
									children: [
										/* @__PURE__ */ N("span", {
											className: "truncate text-2xs font-medium text-foreground",
											children: r || n
										}),
										s ? /* @__PURE__ */ P("span", {
											className: "shrink-0 rounded bg-muted/50 px-1.5 py-0.5 font-mono text-3xs text-primary",
											children: [
												"<",
												s,
												">"
											]
										}) : null,
										p ? /* @__PURE__ */ N("span", {
											className: "shrink-0 rounded bg-warning-surface px-1 py-0.5 text-3xs font-medium text-warning-foreground",
											children: "Hidden"
										}) : null,
										f ? /* @__PURE__ */ N("span", {
											className: "shrink-0 rounded bg-muted/60 px-1 py-0.5 text-3xs font-medium text-muted-foreground",
											children: "Locked"
										}) : null
									]
								}), Q ? null : /* @__PURE__ */ P("div", {
									className: "flex shrink-0 items-center gap-0.5",
									children: [
										S ? /* @__PURE__ */ N("button", {
											type: "button",
											onClick: S,
											"aria-label": "Select parent element",
											className: V(!1, "inline-flex h-6 items-center px-1.5 text-3xs font-medium"),
											children: "Parent"
										}) : null,
										/* @__PURE__ */ N("button", {
											type: "button",
											onClick: () => ce?.("up"),
											"aria-label": "Move block up",
											className: V(!1, "flex size-6 items-center justify-center text-2xs"),
											children: "↑"
										}),
										/* @__PURE__ */ N("button", {
											type: "button",
											onClick: () => ce?.("down"),
											"aria-label": "Move block down",
											className: V(!1, "flex size-6 items-center justify-center text-2xs"),
											children: "↓"
										})
									]
								})]
							}),
							!h && t ? /* @__PURE__ */ P("div", {
								className: "truncate font-mono text-3xs text-muted-foreground/80",
								children: [
									t.file.split(/[\\/]/).pop(),
									":",
									t.line
								]
							}) : null,
							!h && d ? (() => {
								let e = d.trim().split(/\s+/).filter(Boolean);
								if (e.length === 0) return null;
								let t = Ne ? e : e.slice(0, 8), n = e.length - t.length;
								return /* @__PURE__ */ P("div", {
									"data-sandbox-class-pills": !0,
									className: "flex flex-wrap items-center gap-1",
									children: [t.map((e) => /* @__PURE__ */ P("span", {
										className: "inline-flex max-w-full items-center gap-0.5 rounded bg-muted/45 px-1.5 py-0.5 font-mono text-3xs text-foreground/85",
										children: [/* @__PURE__ */ N("span", {
											className: "truncate",
											children: e
										}), se ? /* @__PURE__ */ N("button", {
											type: "button",
											"aria-label": `Remove class ${e}`,
											onClick: () => se(e),
											className: "ml-0.5 cursor-pointer text-muted-foreground transition-colors hover:text-destructive",
											children: "×"
										}) : null]
									}, e)), n > 0 ? /* @__PURE__ */ P("button", {
										type: "button",
										onClick: () => Pe(!0),
										className: "cursor-pointer rounded bg-muted/30 px-1.5 py-0.5 font-mono text-3xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
										children: ["+", n]
									}) : e.length > 8 ? /* @__PURE__ */ N("button", {
										type: "button",
										onClick: () => Pe(!1),
										className: "cursor-pointer rounded bg-muted/30 px-1.5 py-0.5 font-mono text-3xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
										children: "Less"
									}) : null]
								});
							})() : null,
							fe && !Q ? /* @__PURE__ */ P("div", {
								className: `grid grid-cols-4 gap-0.5 ${z}`,
								children: [
									/* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": f,
										onClick: () => fe("lock"),
										className: B(f, "h-6 text-3xs"),
										children: f ? "Unlock" : "Lock"
									}),
									/* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": p,
										onClick: () => fe("hide"),
										className: B(p, "h-6 text-3xs"),
										children: p ? "Show" : "Hide"
									}),
									/* @__PURE__ */ N("button", {
										type: "button",
										onClick: () => fe("duplicate"),
										className: B(!1, "h-6 text-3xs"),
										children: "Duplicate"
									}),
									/* @__PURE__ */ N("button", {
										type: "button",
										onClick: () => fe("delete"),
										className: "h-6 cursor-pointer rounded-sm text-3xs font-medium text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive",
										children: "Delete"
									})
								]
							}) : null
						]
					}),
					Q ? /* @__PURE__ */ P(Nt, {
						title: "Canvas Background",
						defaultOpen: !0,
						active: X !== "#ffffff",
						children: [
							/* @__PURE__ */ N("div", {
								className: `flex items-center justify-between gap-1 ${Mt}`,
								children: /* @__PURE__ */ P("label", {
									className: "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5",
									children: [/* @__PURE__ */ N("input", {
										type: "color",
										"aria-label": "Background fill",
										value: X === "transparent" ? "#ffffff" : X,
										onChange: (e) => {
											let t = e.target.value;
											vn(t), Z({ "background-color": t }, `background -> ${t}`);
										},
										className: "size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
									}), /* @__PURE__ */ N("span", {
										className: "truncate font-mono text-2xs text-foreground",
										children: X === "transparent" ? "#ffffff" : X
									})]
								})
							}),
							/* @__PURE__ */ N("div", {
								className: "grid grid-cols-6 gap-1.5",
								children: [
									"#ffffff",
									"#f8fafc",
									"#f5f0e8",
									"#e0f2fe",
									"#18181b",
									"#0f172a"
								].map((e) => /* @__PURE__ */ N("button", {
									type: "button",
									"aria-label": `Set background ${e}`,
									onClick: () => {
										vn(e), Z({ "background-color": e }, `background -> ${e}`);
									},
									className: `h-6 cursor-pointer rounded-md border transition-transform hover:scale-105 ${X.toLowerCase() === e ? "border-primary ring-1 ring-primary/40" : "border-border/70"}`,
									style: { backgroundColor: e }
								}, e))
							}),
							g ? /* @__PURE__ */ P("div", {
								className: "font-mono text-3xs text-muted-foreground",
								children: [
									g.width,
									" × ",
									g.height,
									" px"
								]
							}) : null
						]
					}) : null,
					!Q && ($ || Zn) ? /* @__PURE__ */ P(Nt, {
						title: Zn ? "Content & Media" : "Content",
						defaultOpen: !0,
						autoOpen: $ || Zn,
						active: ge || C || er,
						children: [$ ? /* @__PURE__ */ N("input", {
							type: "text",
							value: M,
							onChange: (e) => Ot(e.target.value),
							onBlur: () => {
								let e = M.trim();
								e && e !== (c ?? "").trim() && oe?.(M);
							},
							onKeyDown: (e) => {
								e.key === "Enter" && M.trim() && (oe?.(M), e.currentTarget.blur());
							},
							placeholder: "Edit text…",
							"aria-label": "Inline text edit",
							className: `${Mt} w-full placeholder:text-muted-foreground/60`
						}) : null, Zn ? /* @__PURE__ */ P(Xe, { children: [
							/* @__PURE__ */ N("input", {
								ref: he,
								type: "file",
								accept: "image/*",
								className: "hidden",
								onChange: (e) => {
									let t = e.currentTarget.files?.[0];
									if (e.currentTarget.value = "", !t || !pe) return;
									let n = new FileReader();
									n.onload = () => {
										typeof n.result == "string" && pe(n.result);
									}, n.readAsDataURL(t);
								}
							}),
							/* @__PURE__ */ P("div", {
								className: "flex items-center gap-1",
								children: [
									pe ? /* @__PURE__ */ N("button", {
										type: "button",
										onClick: () => he.current?.click(),
										className: "h-7 flex-1 cursor-pointer rounded-md bg-muted/35 px-2 text-2xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Replace image"
									}) : null,
									/* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": ge,
										onClick: () => {
											let e = !ge;
											if (_e(e), h) {
												Z({ flipX: String(e) }, e ? "flip horizontal" : "reset flip horizontal");
												return;
											}
											let t = [e ? "scaleX(-1)" : "", C ? "scaleY(-1)" : ""].filter(Boolean);
											Z({ transform: t.join(" ") }, e ? "flip horizontal" : "reset flip horizontal");
										},
										className: V(ge, "h-7 px-2 text-2xs font-medium"),
										children: "Flip H"
									}),
									/* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": C,
										onClick: () => {
											let e = !C;
											if (ve(e), h) {
												Z({ flipY: String(e) }, e ? "flip vertical" : "reset flip vertical");
												return;
											}
											let t = [ge ? "scaleX(-1)" : "", e ? "scaleY(-1)" : ""].filter(Boolean);
											Z({ transform: t.join(" ") }, e ? "flip vertical" : "reset flip vertical");
										},
										className: V(C, "h-7 px-2 text-2xs font-medium"),
										children: "Flip V"
									})
								]
							}),
							h ? /* @__PURE__ */ P("div", {
								"data-sandbox-photo-adjustments": !0,
								className: "flex flex-col gap-1.5 rounded-md bg-muted/20 p-2",
								children: [/* @__PURE__ */ P("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ N("span", {
										className: "text-3xs font-medium text-muted-foreground",
										children: "Adjustments"
									}), er ? /* @__PURE__ */ N("button", {
										type: "button",
										onClick: () => {
											be(0), Se(0), Ce(0), Te(0), Z({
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
										value: T,
										min: -100,
										max: 100,
										onChange: (e) => {
											be(e), Z({ filterBrightness: String(e) }, `brightness -> ${e}`);
										}
									},
									{
										id: "filterContrast",
										label: "Contrast",
										value: xe,
										min: -100,
										max: 100,
										onChange: (e) => {
											Se(e), Z({ filterContrast: String(e) }, `contrast -> ${e}`);
										}
									},
									{
										id: "filterSaturation",
										label: "Saturation",
										value: E,
										min: -100,
										max: 100,
										onChange: (e) => {
											Ce(e), Z({ filterSaturation: String(e) }, `saturation -> ${e}`);
										}
									},
									{
										id: "filterBlur",
										label: "Blur",
										value: we,
										min: 0,
										max: 100,
										onChange: (e) => {
											Te(e), Z({ filterBlur: String(e) }, `blur -> ${e}`);
										}
									}
								].map((e) => /* @__PURE__ */ P("label", {
									className: "flex flex-col gap-0.5",
									children: [/* @__PURE__ */ P("div", {
										className: "flex items-center justify-between text-3xs",
										children: [/* @__PURE__ */ N("span", {
											className: "text-muted-foreground",
											children: e.label
										}), /* @__PURE__ */ N("span", {
											className: "font-mono tabular-nums text-foreground/85",
											children: e.value > 0 && e.min < 0 ? `+${e.value}` : e.value
										})]
									}), /* @__PURE__ */ N("input", {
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
							}) : /* @__PURE__ */ N("div", {
								role: "group",
								"aria-label": "Image object fit",
								className: `grid grid-cols-3 ${z}`,
								children: [
									"cover",
									"contain",
									"fill"
								].map((e) => /* @__PURE__ */ N("button", {
									type: "button",
									"aria-pressed": kn === e,
									onClick: () => {
										An(e), Z({ "object-fit": e }, `object-fit -> ${e}`);
									},
									className: B(kn === e, "h-6 capitalize"),
									children: e
								}, e))
							}),
							h && me ? /* @__PURE__ */ P("div", {
								className: "flex flex-col gap-2 pt-1",
								children: [/* @__PURE__ */ N("button", {
									type: "button",
									"data-sandbox-convert-editable-layers": !0,
									onClick: () => me({ cleanPlate: De }),
									className: "h-7 w-full cursor-pointer rounded-md bg-primary px-2.5 text-2xs font-medium text-primary-foreground transition-colors hover:bg-primary/90",
									children: "Convert to Editable Layers"
								}), /* @__PURE__ */ P("label", {
									className: "flex cursor-pointer items-center gap-1.5 text-3xs text-muted-foreground/80 hover:text-foreground",
									children: [/* @__PURE__ */ N("input", {
										type: "checkbox",
										checked: De,
										onChange: (e) => Oe(e.currentTarget.checked),
										className: "size-3 rounded border-border accent-primary"
									}), /* @__PURE__ */ N("span", { children: "Separate clean-plate background" })]
								})]
							}) : null
						] }) : null]
					}) : null,
					h ? null : /* @__PURE__ */ P(Nt, {
						title: "Layout",
						defaultOpen: !$ || H !== "block",
						autoOpen: H !== "block",
						active: H !== "block",
						rightSlot: /* @__PURE__ */ N("span", {
							className: "text-3xs text-muted-foreground/80",
							children: rr
						}),
						children: [/* @__PURE__ */ N("div", {
							role: "group",
							"aria-label": "Display layout",
							className: `grid grid-cols-3 ${z}`,
							children: [
								"block",
								"flex",
								"grid"
							].map((e) => /* @__PURE__ */ N("button", {
								type: "button",
								"aria-pressed": H === e,
								onClick: () => {
									Pt(e), e === "grid" ? Z({
										display: "grid",
										"grid-template-columns": `repeat(${G}, minmax(0, 1fr))`
									}, `grid-cols -> ${G} cols`) : Z({ display: e }, `display -> ${e}`);
								},
								className: B(H === e, "h-6 capitalize"),
								children: e
							}, e))
						}), H === "flex" ? /* @__PURE__ */ P("div", {
							className: "flex flex-col gap-1.5",
							children: [/* @__PURE__ */ P("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ N("div", {
									className: `inline-flex h-7 items-center ${z}`,
									children: [{
										value: "row",
										label: "Row →"
									}, {
										value: "column",
										label: "Col ↓"
									}].map((e) => /* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": Ft === e.value,
										onClick: () => {
											It(e.value), Z({
												display: "flex",
												"flex-direction": e.value
											}, `flex-direction -> ${e.value}`);
										},
										className: B(Ft === e.value, "h-6 flex-1 text-3xs"),
										children: e.label
									}, e.value))
								}), /* @__PURE__ */ N(U, {
									axis: "Gap",
									ariaLabel: "Gap",
									value: tn,
									range: F,
									onCommit: (e) => {
										nn(e), Z({ gap: e }, `gap -> ${e}`, () => x?.(O.Gap, `[${e}]`));
									}
								})]
							}), /* @__PURE__ */ P("div", {
								className: "grid grid-cols-3 gap-1",
								children: [
									/* @__PURE__ */ P("select", {
										"aria-label": "Align items",
										value: W,
										onChange: (e) => {
											let t = e.target.value;
											zt(t), Z({ "align-items": t }, `align -> ${t}`);
										},
										className: `${R} px-1.5 text-3xs`,
										children: [
											/* @__PURE__ */ N("option", {
												value: "flex-start",
												children: "Align: Start"
											}),
											/* @__PURE__ */ N("option", {
												value: "center",
												children: "Align: Center"
											}),
											/* @__PURE__ */ N("option", {
												value: "flex-end",
												children: "Align: End"
											}),
											/* @__PURE__ */ N("option", {
												value: "stretch",
												children: "Align: Stretch"
											})
										]
									}),
									/* @__PURE__ */ P("select", {
										"aria-label": "Justify content",
										value: Bt,
										onChange: (e) => {
											let t = e.target.value;
											Vt(t), Z({ "justify-content": t }, `justify -> ${t}`);
										},
										className: `${R} px-1.5 text-3xs`,
										children: [
											/* @__PURE__ */ N("option", {
												value: "flex-start",
												children: "Pack: Start"
											}),
											/* @__PURE__ */ N("option", {
												value: "center",
												children: "Pack: Center"
											}),
											/* @__PURE__ */ N("option", {
												value: "space-between",
												children: "Pack: Spread"
											}),
											/* @__PURE__ */ N("option", {
												value: "flex-end",
												children: "Pack: End"
											})
										]
									}),
									/* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": Lt === "wrap",
										onClick: () => {
											let e = Lt === "wrap" ? "nowrap" : "wrap";
											Rt(e), Z({ "flex-wrap": e }, `flex-wrap -> ${e}`);
										},
										className: V(Lt === "wrap", "h-7 px-1.5 text-3xs font-medium"),
										children: Lt === "wrap" ? "Wrap: On" : "Wrap: Off"
									})
								]
							})]
						}) : H === "grid" ? /* @__PURE__ */ P("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [/* @__PURE__ */ N("div", {
								role: "group",
								"aria-label": "Grid columns",
								className: `inline-flex h-7 items-center ${z}`,
								children: [
									"1",
									"2",
									"3",
									"4"
								].map((e) => /* @__PURE__ */ P("button", {
									type: "button",
									"aria-pressed": G === e,
									onClick: () => {
										Ht(e), Z({
											display: "grid",
											"grid-template-columns": `repeat(${e}, minmax(0, 1fr))`
										}, `grid-cols -> ${e} cols`);
									},
									className: B(G === e, "h-6 flex-1 text-3xs"),
									children: [e, "c"]
								}, e))
							}), /* @__PURE__ */ N(U, {
								axis: "Gap",
								ariaLabel: "Gap",
								value: tn,
								range: F,
								onCommit: (e) => {
									nn(e), Z({ gap: e }, `gap -> ${e}`, () => x?.(O.Gap, `[${e}]`));
								}
							})]
						}) : null]
					}),
					Q ? null : /* @__PURE__ */ N(Nt, {
						title: h ? "Dimensions" : "Size & Space",
						defaultOpen: !0,
						active: !h && nr,
						rightSlot: h ? /* @__PURE__ */ N("button", {
							type: "button",
							"aria-pressed": w,
							"aria-label": w ? "Unlock aspect ratio" : "Lock aspect ratio",
							onClick: () => ye((e) => !e),
							className: V(w, "px-1.5 py-0.5 text-3xs font-medium"),
							children: w ? "Ratio: Locked" : "Ratio: Free"
						}) : /* @__PURE__ */ N("button", {
							type: "button",
							onClick: () => qe((e) => !e),
							className: V(Ke, "px-1.5 py-0.5 text-3xs"),
							children: Ke ? "All sides" : "Split X/Y"
						}),
						children: /* @__PURE__ */ P("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [
								/* @__PURE__ */ N(U, {
									axis: "W",
									ariaLabel: "Width",
									value: Ut,
									range: F,
									...h ? {} : { keywords: [
										"auto",
										"100%",
										"50%",
										"fit-content"
									] },
									onCommit: (e) => {
										let t = L(e), n = L(Ut), r = L(q);
										if (K(e), h && w && t && t > 0 && n && n > 0 && r && r > 0) {
											let i = `${Math.max(1, Math.round(t / n * r))}px`;
											Wt(i), Z({
												width: e,
												height: i
											}, `size -> ${e} × ${i}`);
										} else Z({ width: e }, `width -> ${e}`, () => x?.(O.Class, `w-[${e}]`));
									}
								}),
								/* @__PURE__ */ N(U, {
									axis: "H",
									ariaLabel: "Height",
									value: q,
									range: F,
									...h ? {} : { keywords: [
										"auto",
										"100%",
										"fit-content"
									] },
									onCommit: (e) => {
										let t = L(e), n = L(Ut), r = L(q);
										if (Wt(e), h && w && t && t > 0 && n && n > 0 && r && r > 0) {
											let i = `${Math.max(1, Math.round(t / r * n))}px`;
											K(i), Z({
												width: i,
												height: e
											}, `size -> ${i} × ${e}`);
										} else Z({ height: e }, `height -> ${e}`, () => x?.(O.Class, `h-[${e}]`));
									}
								}),
								h ? null : Ke ? /* @__PURE__ */ P(Xe, { children: [
									/* @__PURE__ */ N(U, {
										axis: "PX",
										ariaLabel: "Horizontal padding",
										value: J,
										range: F,
										onCommit: (e) => {
											qt(e), Z({ "padding-inline": e }, `padding-x -> ${e}`);
										}
									}),
									/* @__PURE__ */ N(U, {
										axis: "PY",
										ariaLabel: "Vertical padding",
										value: Jt,
										range: F,
										onCommit: (e) => {
											Yt(e), Z({ "padding-block": e }, `padding-y -> ${e}`);
										}
									}),
									/* @__PURE__ */ N(U, {
										axis: "MX",
										ariaLabel: "Horizontal margin",
										value: Zt,
										range: nt,
										onCommit: (e) => {
											Qt(e), Z({ "margin-inline": e }, `margin-x -> ${e}`);
										}
									}),
									/* @__PURE__ */ N(U, {
										axis: "MY",
										ariaLabel: "Vertical margin",
										value: $t,
										range: nt,
										onCommit: (e) => {
											en(e), Z({ "margin-block": e }, `margin-y -> ${e}`);
										}
									})
								] }) : /* @__PURE__ */ P(Xe, { children: [/* @__PURE__ */ N(U, {
									axis: "Pad",
									ariaLabel: "Padding",
									value: Gt,
									range: F,
									onCommit: (e) => {
										Kt(e), qt(e), Yt(e), Z({ padding: e }, `padding -> ${e}`, () => x?.(O.Padding, `[${e}]`));
									}
								}), /* @__PURE__ */ N(U, {
									axis: "Mar",
									ariaLabel: "Margin",
									value: Y,
									range: nt,
									onCommit: (e) => {
										Xt(e), Qt(e), en(e), Z({ margin: e }, `margin -> ${e}`, () => x?.(O.Margin, `[${e}]`));
									}
								})] })
							]
						})
					}),
					!Q && (!h || !Zn && $) ? /* @__PURE__ */ P(Nt, {
						title: "Typography",
						defaultOpen: $,
						autoOpen: $,
						active: !!rn || mn !== "left",
						children: [
							/* @__PURE__ */ N("select", {
								"aria-label": "Font family",
								value: rn,
								onChange: (e) => {
									let t = e.target.value;
									an(t);
									let n = Ze.find((e) => e.value === t)?.label ?? "Default";
									Z({ "font-family": t }, `font-family -> ${n}`);
								},
								className: R,
								children: Ze.map((e) => /* @__PURE__ */ P("option", {
									value: e.value,
									children: ["Font: ", e.label]
								}, e.label))
							}),
							/* @__PURE__ */ P("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ N(U, {
										axis: "Size",
										ariaLabel: "Font size",
										value: on,
										range: rt,
										onCommit: (e) => {
											sn(e), Z({ "font-size": e }, `font-size -> ${e}`, () => x?.(O.FontSize, `[${e}]`));
										}
									}),
									/* @__PURE__ */ N("select", {
										"aria-label": "Font weight",
										value: cn,
										onChange: (e) => {
											let t = e.target.value;
											ln(t), Z({ "font-weight": t }, `font-weight -> ${t}`, () => x?.(O.FontWeight, `[${t}]`));
										},
										className: R,
										children: Qe.map((e) => /* @__PURE__ */ N("option", {
											value: e.value,
											children: e.label
										}, e.value))
									}),
									/* @__PURE__ */ N("select", {
										"aria-label": "Line height",
										value: un,
										onChange: (e) => {
											let t = e.target.value;
											dn(t), Z({ "line-height": t }, `line-height -> ${t}`);
										},
										className: R,
										children: $e.map((e) => /* @__PURE__ */ P("option", {
											value: e,
											children: ["Line: ", e]
										}, e))
									}),
									/* @__PURE__ */ N("select", {
										"aria-label": "Letter spacing",
										value: fn,
										onChange: (e) => {
											let t = e.target.value;
											pn(t), Z({ "letter-spacing": t }, `letter-spacing -> ${t}`);
										},
										className: R,
										children: et.map((e) => /* @__PURE__ */ P("option", {
											value: e.value,
											children: ["Track: ", e.label]
										}, e.value))
									})
								]
							}),
							/* @__PURE__ */ P("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ P("label", {
									className: `flex cursor-pointer items-center gap-1.5 ${Mt}`,
									children: [/* @__PURE__ */ N("input", {
										type: "color",
										"aria-label": "Text color",
										value: gn,
										onChange: (e) => {
											let t = e.target.value;
											_n(t), Z({ color: t }, `color -> ${t}`);
										},
										className: "size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
									}), /* @__PURE__ */ N("span", {
										className: "truncate font-mono text-2xs text-foreground",
										children: gn
									})]
								}), /* @__PURE__ */ N("div", {
									role: "group",
									"aria-label": "Text alignment",
									className: `grid h-7 grid-cols-3 ${z}`,
									children: [
										"left",
										"center",
										"right"
									].map((e) => /* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": mn === e,
										onClick: () => {
											hn(e), Z({ "text-align": e }, `text-align -> ${e}`);
										},
										className: B(mn === e, "uppercase text-3xs"),
										children: e[0]
									}, e))
								})]
							})
						]
					}) : null,
					Q ? null : /* @__PURE__ */ P(Nt, {
						title: "Appearance",
						defaultOpen: !0,
						active: $n,
						children: [
							/* @__PURE__ */ P("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ P("div", {
										className: `flex items-center justify-between gap-1 ${Mt}`,
										children: [/* @__PURE__ */ P("label", {
											className: "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5",
											children: [/* @__PURE__ */ N("input", {
												type: "color",
												"aria-label": "Background fill",
												value: X === "transparent" ? "#000000" : X,
												onChange: (e) => {
													let t = e.target.value;
													vn(t), Z({ "background-color": t }, `fill -> ${t}`);
												},
												className: `size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-opacity ${X === "transparent" ? "opacity-35" : ""}`
											}), /* @__PURE__ */ N("span", {
												className: "truncate font-mono text-2xs text-foreground",
												children: X === "transparent" ? "No fill" : X
											})]
										}), X === "transparent" ? null : /* @__PURE__ */ N("button", {
											type: "button",
											"aria-label": "Clear fill",
											onClick: () => {
												vn("transparent"), Z({ "background-color": "transparent" }, "clear fill");
											},
											className: "cursor-pointer text-2xs text-muted-foreground transition-colors hover:text-foreground",
											children: "×"
										})]
									}),
									/* @__PURE__ */ N(U, {
										axis: "Op%",
										ariaLabel: "Opacity",
										value: `${Dn}%`,
										unit: "%",
										range: at,
										onCommit: (e) => {
											let t = Math.min(100, Math.max(0, Math.round(L(e) ?? 100)));
											On(String(t)), Z({ opacity: String(Number((t / 100).toFixed(2))) }, `opacity -> ${t}%`);
										}
									}),
									/* @__PURE__ */ P("div", {
										className: `flex items-center gap-1.5 ${Mt}`,
										children: [/* @__PURE__ */ N("input", {
											type: "color",
											"aria-label": "Border color",
											value: xn,
											onChange: (e) => {
												let t = e.target.value;
												Sn(t);
												let n = yn === "0px" ? "1px" : yn;
												yn === "0px" && bn("1px"), Z({
													"border-width": n,
													"border-style": D,
													"border-color": t
												}, `border-color -> ${t}`);
											},
											className: `size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-opacity ${yn === "0px" ? "opacity-35" : ""}`
										}), /* @__PURE__ */ P("select", {
											"aria-label": "Border width",
											value: yn,
											onChange: (e) => {
												let t = e.target.value;
												bn(t), Z(t === "0px" ? { "border-width": "0px" } : {
													"border-width": t,
													"border-style": D,
													"border-color": xn
												}, `border-width -> ${t}`);
											},
											className: "min-w-0 flex-1 cursor-pointer bg-transparent text-2xs text-foreground outline-none",
											children: [
												/* @__PURE__ */ N("option", {
													value: "0px",
													children: "No border"
												}),
												/* @__PURE__ */ N("option", {
													value: "1px",
													children: "1px"
												}),
												/* @__PURE__ */ N("option", {
													value: "2px",
													children: "2px"
												}),
												/* @__PURE__ */ N("option", {
													value: "4px",
													children: "4px"
												}),
												/* @__PURE__ */ N("option", {
													value: "6px",
													children: "6px"
												}),
												/* @__PURE__ */ N("option", {
													value: "8px",
													children: "8px"
												})
											]
										})]
									}),
									Qn ? /* @__PURE__ */ N(U, {
										axis: "Rad",
										ariaLabel: "Border radius",
										value: Cn,
										range: it,
										onCommit: (e) => {
											wn(e), Z({ "border-radius": e }, `radius -> ${e}`, () => x?.(O.Radius, `[${e}]`));
										}
									}) : null
								]
							}),
							/* @__PURE__ */ P("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ N("div", {
									role: "group",
									"aria-label": "Stroke style",
									className: `grid h-7 grid-cols-3 ${z}`,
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
									].map((e) => /* @__PURE__ */ N("button", {
										type: "button",
										"aria-pressed": D === e.id,
										onClick: () => {
											k(e.id), Z({ "border-style": e.id }, `stroke-style -> ${e.id}`);
										},
										className: B(D === e.id, "text-3xs"),
										children: e.label
									}, e.id))
								}), /* @__PURE__ */ P("select", {
									"aria-label": "Blend mode",
									value: A,
									onChange: (e) => {
										let t = e.target.value;
										Ee(t), Z({ "mix-blend-mode": t }, `blend-mode -> ${t}`);
									},
									className: R,
									children: [
										/* @__PURE__ */ N("option", {
											value: "normal",
											children: "Blend: Normal"
										}),
										/* @__PURE__ */ N("option", {
											value: "multiply",
											children: "Blend: Multiply"
										}),
										/* @__PURE__ */ N("option", {
											value: "screen",
											children: "Blend: Screen"
										}),
										/* @__PURE__ */ N("option", {
											value: "overlay",
											children: "Blend: Overlay"
										})
									]
								})]
							}),
							/* @__PURE__ */ N("div", {
								role: "group",
								"aria-label": "Shadow preset",
								className: `grid grid-cols-4 ${z}`,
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
								].map((e) => /* @__PURE__ */ N("button", {
									type: "button",
									"aria-pressed": Tn === e.id,
									onClick: () => {
										En(e.id), Z({ "box-shadow": tt[e.id] }, `shadow -> ${e.id}`);
									},
									className: B(Tn === e.id, "h-6 text-3xs"),
									children: e.label
								}, e.id))
							})
						]
					}),
					Q ? null : /* @__PURE__ */ P(Nt, {
						title: h ? "Transform" : "Position & Transform",
						defaultOpen: h || tr,
						autoOpen: tr,
						active: tr,
						rightSlot: tr ? /* @__PURE__ */ N("button", {
							type: "button",
							"data-sandbox-reset-xy": !0,
							onClick: () => {
								In("0"), Rn("0"), Bn("100"), Hn("0"), Mn("relative"), Pn("visible"), Z(h ? { transform: "" } : {
									transform: "",
									position: "relative",
									overflow: "visible"
								}, "reset position");
							},
							className: "cursor-pointer rounded-md px-1.5 py-0.5 text-3xs font-medium text-primary transition-colors hover:bg-primary/10",
							children: "Reset"
						}) : null,
						children: [
							h && le ? /* @__PURE__ */ P("div", {
								className: "flex flex-col gap-1.5",
								children: [
									/* @__PURE__ */ N("div", {
										role: "group",
										"aria-label": "Align layers",
										"data-sandbox-align-bar": !0,
										className: `grid grid-cols-6 gap-0.5 ${z}`,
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
										].map((e) => /* @__PURE__ */ N("button", {
											type: "button",
											"aria-label": e.title,
											onClick: () => le(e.id),
											className: B(!1, "h-6 text-2xs"),
											children: e.label
										}, e.id))
									}),
									te && ue ? /* @__PURE__ */ N("button", {
										type: "button",
										onClick: ue,
										className: "h-6 w-full cursor-pointer rounded-md bg-muted/35 px-2 text-3xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Group Layers (⌘G)"
									}) : null,
									m && de ? /* @__PURE__ */ N("button", {
										type: "button",
										onClick: de,
										className: "h-6 w-full cursor-pointer rounded-md bg-muted/35 px-2 text-3xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Ungroup Layers (⇧⌘G)"
									}) : null
								]
							}) : null,
							h ? null : /* @__PURE__ */ N("div", {
								role: "group",
								"aria-label": "Position mode",
								className: `grid grid-cols-3 ${z}`,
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
								].map((e) => /* @__PURE__ */ N("button", {
									type: "button",
									"aria-pressed": jn === e.value,
									onClick: () => {
										Mn(e.value), Z({ position: e.value }, `position -> ${e.value}`);
									},
									className: B(jn === e.value, "h-6 text-3xs"),
									children: e.label
								}, e.value))
							}),
							/* @__PURE__ */ P("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ N(U, {
										axis: "X",
										ariaLabel: "Offset X (px)",
										value: `${Fn}px`,
										range: nt,
										onCommit: (e) => Yn(String(L(e) ?? 0), Ln, zn, Vn)
									}),
									/* @__PURE__ */ N(U, {
										axis: "Y",
										ariaLabel: "Offset Y (px)",
										value: `${Ln}px`,
										range: nt,
										onCommit: (e) => Yn(Fn, String(L(e) ?? 0), zn, Vn)
									}),
									/* @__PURE__ */ N(U, {
										axis: "Sc%",
										ariaLabel: "Scale (%)",
										value: `${zn}%`,
										unit: "%",
										range: ot,
										onCommit: (e) => Yn(Fn, Ln, String(L(e) ?? 100), Vn)
									}),
									/* @__PURE__ */ N(U, {
										axis: "Rot",
										ariaLabel: "Rotate (deg)",
										value: `${Vn}deg`,
										unit: "deg",
										range: st,
										onCommit: (e) => Yn(Fn, Ln, zn, String(L(e) ?? 0))
									})
								]
							}),
							h ? null : /* @__PURE__ */ P("div", {
								className: "flex h-7 items-center justify-between px-0.5 text-2xs",
								children: [/* @__PURE__ */ N("span", {
									className: "text-3xs text-muted-foreground/80",
									children: "Clip overflow"
								}), /* @__PURE__ */ N("button", {
									type: "button",
									"aria-pressed": Nn === "hidden",
									onClick: () => {
										let e = Nn === "hidden" ? "visible" : "hidden";
										Pn(e), Z({ overflow: e }, `overflow -> ${e}`);
									},
									className: V(Nn === "hidden", "h-6 px-2 text-3xs font-medium"),
									children: Nn === "hidden" ? "Hidden" : "Visible"
								})]
							})
						]
					})
				] }) : h ? /* @__PURE__ */ P("div", {
					className: "flex flex-col gap-1.5 px-3 py-4 text-left",
					children: [
						/* @__PURE__ */ N("div", {
							className: "text-2xs font-medium text-foreground",
							children: "Canvas Properties"
						}),
						g ? /* @__PURE__ */ P("div", {
							className: "font-mono text-2xs text-muted-foreground",
							children: [
								g.width,
								" × ",
								g.height,
								" px"
							]
						}) : null,
						/* @__PURE__ */ N("p", {
							className: "text-2xs leading-relaxed text-muted-foreground/80",
							children: "Select a layer on the artboard, or press T, R, or I to add text, shapes, or images."
						})
					]
				}) : /* @__PURE__ */ N("div", {
					className: "px-3 py-6 text-center text-2xs leading-relaxed text-muted-foreground/80",
					children: "Click any block on the artboard or in Layers to customize layout, size, text, and style."
				}) : /* @__PURE__ */ P("div", {
					className: "flex flex-col",
					children: [
						/* @__PURE__ */ P("div", {
							"data-sandbox-design-diagnostics": !0,
							className: "flex flex-col border-b border-border/60 bg-background/60",
							children: [/* @__PURE__ */ P("div", {
								className: "flex items-center justify-between gap-1.5 border-b border-border/50 px-3 py-2",
								children: [/* @__PURE__ */ P("span", {
									className: "truncate whitespace-nowrap text-2xs font-medium text-foreground",
									children: [
										"Diagnostics (",
										j.length,
										")"
									]
								}), /* @__PURE__ */ P("div", {
									className: "flex shrink-0 items-center gap-1",
									children: [/* @__PURE__ */ N("button", {
										type: "button",
										"data-sandbox-copy-diagnostics-report": !0,
										onClick: () => {
											let e = Ve(), t = Le({
												diagnostics: j,
												recentEdits: Jn,
												surface: h ? "Artboard" : "Live Site",
												activeUrl: e.activeUrl,
												workspaceRoot: v ?? null
											}), n = () => {
												ze(!0), window.setTimeout(() => ze(!1), 1800);
											}, r = () => {
												let e = document.createElement("textarea");
												e.value = t, e.setAttribute("readonly", ""), e.style.position = "fixed", e.style.opacity = "0", document.body.appendChild(e), e.select();
												let r = document.execCommand("copy");
												e.remove(), r && n();
											};
											navigator.clipboard?.writeText ? navigator.clipboard.writeText(t).then(n).catch(r) : r();
										},
										className: V(Re, "whitespace-nowrap px-1.5 py-0.5 text-3xs font-medium"),
										children: Re ? "Copied" : "Copy Report"
									}), j.length > 0 ? /* @__PURE__ */ N("button", {
										type: "button",
										"data-sandbox-clear-diagnostics": !0,
										onClick: () => Fe(),
										className: V(!1, "whitespace-nowrap px-1.5 py-0.5 text-3xs"),
										children: "Clear"
									}) : null]
								})]
							}), j.length > 0 ? /* @__PURE__ */ N("ul", {
								className: "max-h-60 divide-y divide-border/40 overflow-y-auto text-2xs",
								children: j.map((e) => {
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
									return /* @__PURE__ */ P("li", {
										className: "space-y-1 px-3 py-2",
										children: [
											/* @__PURE__ */ P("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ N("span", {
													className: "truncate font-medium text-foreground",
													children: e.action
												}), /* @__PURE__ */ N("span", {
													className: `shrink-0 rounded px-1.5 py-0.5 text-3xs font-medium ${t[e.status]}`,
													children: n[e.status]
												})]
											}),
											e.targetLabel || e.selector ? /* @__PURE__ */ P("div", {
												className: "truncate font-mono text-3xs text-muted-foreground",
												children: [
													/* @__PURE__ */ N("span", { children: "Target: " }),
													e.targetLabel ? /* @__PURE__ */ N("span", {
														className: "text-foreground/85",
														children: e.targetLabel
													}) : null,
													e.selector ? /* @__PURE__ */ N("span", {
														className: "opacity-75",
														children: e.targetLabel ? ` (${e.selector})` : e.selector
													}) : null
												]
											}) : null,
											r ? /* @__PURE__ */ P("div", {
												className: "truncate font-mono text-3xs text-muted-foreground",
												children: ["File: ", /* @__PURE__ */ N("span", {
													className: "text-foreground/85",
													children: r
												})]
											}) : null,
											/* @__PURE__ */ N("div", {
												className: "break-words text-3xs leading-snug text-muted-foreground",
												children: e.reason
											})
										]
									}, e.id);
								})
							}) : /* @__PURE__ */ N("div", {
								className: "px-3 py-2.5 text-3xs text-muted-foreground/80",
								children: "No issues recorded. Failed, preview-only, or blocked edits appear here with their exact cause."
							})]
						}),
						/* @__PURE__ */ P("div", {
							className: "flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2.5",
							children: [/* @__PURE__ */ P("span", {
								className: "text-2xs font-medium text-muted-foreground",
								children: [
									"Recent Changes (",
									Jn.length,
									")"
								]
							}), /* @__PURE__ */ P("div", {
								className: "flex items-center gap-1",
								children: [b ? /* @__PURE__ */ N("button", {
									type: "button",
									onClick: b,
									className: V(!1, "px-1.5 py-0.5 text-3xs"),
									children: "Refresh"
								}) : null, Jn.length > 0 ? /* @__PURE__ */ N("button", {
									type: "button",
									onClick: () => Ye(),
									className: V(!1, "px-1.5 py-0.5 text-3xs"),
									children: "Clear"
								}) : null]
							})]
						}),
						Jn.length > 0 ? /* @__PURE__ */ N("ul", {
							className: "divide-y divide-border/40 text-2xs",
							children: Jn.map((e) => /* @__PURE__ */ P("li", {
								className: "px-3 py-2",
								children: [/* @__PURE__ */ N("div", {
									className: "font-medium text-foreground",
									children: e.summary
								}), /* @__PURE__ */ P("div", {
									className: "mt-0.5 flex items-center justify-between gap-2 font-mono text-3xs text-muted-foreground/80",
									children: [/* @__PURE__ */ P("span", {
										className: "truncate",
										children: [
											e.file.split("/").pop(),
											":",
											e.line
										]
									}), e.technicalSummary ? /* @__PURE__ */ N("span", {
										className: "shrink-0 opacity-75",
										children: e.technicalSummary
									}) : null]
								})]
							}, e.id))
						}) : /* @__PURE__ */ N("div", {
							className: "px-3 py-6 text-center text-2xs leading-relaxed text-muted-foreground/80",
							children: "No changes recorded yet. Your edits save automatically and appear here in plain English."
						}),
						!h && re ? /* @__PURE__ */ P("div", {
							className: "flex flex-col gap-2 border-t border-border/50 px-3 py-2.5",
							children: [/* @__PURE__ */ P("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ N("span", {
									className: "text-2xs font-medium text-muted-foreground",
									children: "Code Diff"
								}), /* @__PURE__ */ N("button", {
									type: "button",
									onClick: () => Me((e) => !e),
									className: V(je, "px-1.5 py-0.5 text-3xs font-medium"),
									children: je ? "Hide code diff" : "Show code diff"
								})]
							}), je ? /* @__PURE__ */ N("pre", {
								className: "max-h-64 overflow-auto rounded-md bg-muted/35 p-2 font-mono text-3xs leading-relaxed",
								children: (() => {
									let e = 0;
									return re.split("\n").map((t) => {
										let n = e;
										return e += t.length + 1, /* @__PURE__ */ N("span", {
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
function Ft({ children: e }) {
	return /* @__PURE__ */ N(Xe, { children: e });
}
function It({ children: e }) {
	return /* @__PURE__ */ N(Xe, { children: e });
}
function Lt() {
	return (e, ...t) => e.reduce((e, n, r) => e + n + (r < t.length ? String(t[r]) : ""), "");
}
// src/ui/DesignRightPanel.tsx
function Rt({ inspectorProps: e }) {
	let t = Lt(), n = Ie();
	return /* @__PURE__ */ P("aside", {
		"data-sandbox-design-right-panel": !0,
		className: "flex h-full w-64 shrink-0 flex-col border-l border-border/50 bg-sidebar/95",
		children: [n.length > 0 ? /* @__PURE__ */ P("div", {
			className: "flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3",
			children: [/* @__PURE__ */ P("div", {
				className: "flex items-center gap-1.5 text-2xs font-medium text-muted-foreground",
				children: [/* @__PURE__ */ N(_, { className: "size-3" }), /* @__PURE__ */ N("span", { children: /* @__PURE__ */ N(Ft, { children: "Design" }) })]
			}), /* @__PURE__ */ P("button", {
				type: "button",
				onClick: () => ze("changes"),
				"aria-label": t`Open Design diagnostics in Changes tab`,
				className: "inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-destructive/10 px-1.5 text-3xs font-medium text-destructive transition-colors hover:bg-destructive/20",
				children: [/* @__PURE__ */ N(v, { className: "size-3" }), /* @__PURE__ */ N("span", { children: /* @__PURE__ */ P(Ft, { children: [
					"Issues (",
					/* @__PURE__ */ N(It, { children: n.length }),
					")"
				] }) })]
			})]
		}) : null, /* @__PURE__ */ N("div", {
			className: "flex min-h-0 flex-1 flex-col overflow-hidden",
			children: /* @__PURE__ */ N("div", {
				className: "min-h-0 flex-1 overflow-y-auto [&>aside]:w-full [&>aside]:border-l-0",
				children: /* @__PURE__ */ N(Pt, { ...e })
			})
		})]
	});
}
// src/ui/hostKit.tsx
var W = null;
function zt(e) {
	W = e;
}
function Bt() {
	if (!W) throw Error("Design extension SDK is not initialized.");
	return W;
}
function Vt(...e) {
	return W?.ui?.cn ? W.ui.cn(...e) : e.filter(Boolean).join(" ");
}
typeof navigator < "u" && navigator.userAgent.toLowerCase().includes("electron");
function G({ className: e, variant: t = "outline", size: n = "default", children: r, ...i }) {
	return /* @__PURE__ */ N("button", {
		type: "button",
		className: Vt("inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50", n === "xs" ? "h-6 px-2 text-xs" : n === "sm" ? "h-7 px-2.5 text-xs" : n === "icon" ? "size-8" : n === "icon-xs" ? "size-6" : "h-8 px-3 text-xs", t === "default" ? "bg-primary text-primary-foreground hover:bg-primary/90" : t === "ghost" ? "hover:bg-accent hover:text-accent-foreground" : t === "secondary" ? "bg-secondary text-secondary-foreground hover:bg-secondary/80" : "border border-border bg-background text-foreground hover:bg-accent", e),
		...i,
		children: r
	});
}
n({
	open: !1,
	setOpen: () => {}
});
function Ht({ title: e = "Design Mode", onBackToBuild: t }) {
	return /* @__PURE__ */ P("div", {
		className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3",
		children: [/* @__PURE__ */ N("span", {
			className: "text-xs font-semibold text-foreground",
			children: e
		}), /* @__PURE__ */ N("button", {
			type: "button",
			onClick: () => {
				t ? t() : W?.setWorkspaceMode("code");
			},
			className: "cursor-pointer rounded-md border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground",
			children: "Build"
		})]
	});
}
function Ut() {
	return s((e) => W?.workspace.subscribeScope(e) ?? (() => {}), () => W?.workspace.getActiveScope() ?? {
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
async function K(e, t) {
	if (!W) throw Error("Design extension SDK is not initialized.");
	return await W.http.fetch(e, t);
}
// src/ui/DesignWorkspaceCanvas.tsx
var q = {
	activeTool: "select",
	activeWorkspaceRoot: null,
	layers: [],
	selected: null,
	previewUrl: null,
	proxyUrl: null,
	viewport: "desktop",
	pickActive: !0,
	serverStatus: "idle",
	serverError: null,
	saveError: null,
	applyToSimilar: !1,
	checkIssues: null
}, Wt = /* @__PURE__ */ new Set(), Gt = null;
function Kt() {
	for (let e of Wt) e();
}
function J(e) {
	q = {
		...q,
		...e
	}, Kt();
}
function qt(e) {
	Kt();
}
function Jt() {
	let [, e] = o(0);
	return i(() => {
		let t = () => e((e) => e + 1);
		return Wt.add(t), () => {
			Wt.delete(t);
		};
	}, []), q;
}
function Yt() {
	return q;
}
function Y(e) {
	Gt?.postMessage(e, "*");
}
function Xt(e) {
	return e ? e.split(/[/\\]/).filter(Boolean).at(-1) ?? e : "No project";
}
function Zt() {
	let e = Bt(), t = Ut(), n = Jt(), [s, c] = o(n.previewUrl ?? ""), [l, u] = o(""), [d, f] = o(!1), [p, ee] = o([]), [te, m] = o(""), h = a(null), g = a(null), _ = n.activeWorkspaceRoot ?? t.workspaceRoot ?? null;
	i(() => {
		let e = (e) => {
			let t = e.data;
			if (t && typeof t == "object") {
				if (t.type === "liveui:ready") Array.isArray(t.layers) && J({ layers: t.layers }), Y({
					type: "liveui:set-mode",
					pickActive: q.pickActive
				});
				else if (t.type === "liveui:layers" && Array.isArray(t.layers)) J({ layers: t.layers });
				else if (t.type === "liveui:checks-result" && Array.isArray(t.issues)) J({ checkIssues: t.issues });
				else if (t.type === "liveui:selected" && t.element) J({
					selected: t.element,
					saveError: null
				});
				else if (t.type === "liveui:reorder-request" && t.element) {
					let e = t.element, n = t.direction === "up" || t.direction === "down" ? t.direction : null;
					n && _ && e.source && K("/apply", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({
							workspaceRoot: _,
							source: e.source,
							reorder: n,
							summary: `Move block ${n}`
						})
					}).catch(() => void 0);
				}
			}
		};
		return window.addEventListener("message", e), () => window.removeEventListener("message", e);
	}, [_]), i(() => {
		Y({
			type: "liveui:set-mode",
			pickActive: n.pickActive
		});
	}, [n.pickActive]);
	let v = r(async (e) => {
		J({
			activeWorkspaceRoot: e,
			serverStatus: "starting",
			serverError: null,
			checkIssues: null
		});
		let t = await K("/preview/start", {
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
			...n.url ? { previewUrl: n.url } : {},
			...n.proxyUrl ? { proxyUrl: n.proxyUrl } : {}
		}), n.url && c(n.url));
	}, []), y = async () => {
		let e = !d;
		if (f(e), !e) return;
		let t = await K(`/projects?workspaceRoot=${encodeURIComponent(_ ?? "")}`).catch(() => null);
		if (!t?.ok) return;
		let n = await t.json().catch(() => null);
		Array.isArray(n?.projects) && ee(n.projects);
	}, ne = (e) => {
		let t = e.trim();
		t && (f(!1), h.current = t, J({
			activeWorkspaceRoot: t,
			previewUrl: null,
			proxyUrl: null,
			layers: [],
			selected: null,
			checkIssues: null
		}), v(t));
	};
	i(() => {
		let e = t.workspaceRoot;
		e && !n.activeWorkspaceRoot && h.current !== e && (h.current = e, v(e));
	}, [
		t.workspaceRoot,
		n.activeWorkspaceRoot,
		v
	]), i(() => {
		if (n.serverStatus !== "starting" || !_) return;
		let e = window.setInterval(() => {
			K(`/preview/status?workspaceRoot=${encodeURIComponent(_)}`).then((e) => e.ok ? e.json() : null).then((e) => {
				e && (J({
					serverStatus: e.status,
					serverError: e.error,
					...e.url ? { previewUrl: e.url } : {},
					...e.proxyUrl ? { proxyUrl: e.proxyUrl } : {}
				}), e.url && c(e.url));
			}).catch(() => void 0);
		}, 900);
		return () => window.clearInterval(e);
	}, [_, n.serverStatus]);
	let re = async () => {
		let e = s.trim();
		if (!e) return;
		let t = /^https?:\/\//i.test(e) ? e : `http://${e}`;
		J({
			previewUrl: t,
			proxyUrl: (await (await K("/preview/proxy", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ url: t })
			}).catch(() => null))?.json().catch(() => null))?.proxyUrl ?? t,
			layers: [],
			selected: null
		});
	}, b = async (e) => {
		let t = n.selected;
		t ? (J({ saveError: null }), t.selector && Y({
			type: "liveui:apply-dom",
			selector: t.selector,
			...n.applyToSimilar ? { applyToSimilar: !0 } : {},
			...e.css ? { css: e.css } : {},
			...typeof e.text == "string" ? { text: e.text } : {},
			...e.reorder ? { reorder: e.reorder } : {}
		}), !_ || !t.source ? J({ saveError: "Live preview updated. This element has no source-map tag — use 'Apply with AI' below to save it to code." }) : (await K("/apply", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				workspaceRoot: _,
				source: t.source,
				...e
			})
		}).catch(() => null))?.ok || J({ saveError: "Failed to write visual edit to source file." })) : J({ saveError: "Click any element on the page first to edit its styles or text." });
	}, ie = async () => {
		let t = l.trim();
		t && (u(""), await e.agent.openWithContext({
			prompt: t,
			context: {
				workspaceRoot: _,
				previewUrl: n.previewUrl,
				selected: n.selected
			}
		}));
	}, ae = n.viewport === "mobile" ? "390px" : n.viewport === "tablet" ? "820px" : "100%", x = Xt(_), oe = n.proxyUrl ?? n.previewUrl;
	return /* @__PURE__ */ P("div", {
		className: "flex h-full min-h-0 flex-col bg-background",
		children: [/* @__PURE__ */ P("div", {
			className: "flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3",
			children: [/* @__PURE__ */ P("div", {
				className: "relative flex min-w-0 flex-1 items-center gap-2",
				children: [
					/* @__PURE__ */ P("button", {
						type: "button",
						onClick: () => void y(),
						className: "inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent",
						title: "Switch project",
						children: [
							/* @__PURE__ */ N("span", { className: `size-1.5 rounded-full ${n.serverStatus === "running" || n.previewUrl ? "bg-emerald-500" : n.serverStatus === "starting" ? "bg-amber-400" : "bg-muted-foreground/50"}` }),
							/* @__PURE__ */ N("span", {
								className: "max-w-36 truncate",
								children: x
							}),
							/* @__PURE__ */ N("span", {
								className: "text-[10px] text-muted-foreground",
								children: "▾"
							})
						]
					}),
					d ? /* @__PURE__ */ P("div", {
						className: "absolute top-9 left-0 z-50 w-72 rounded-lg border border-border bg-popover p-2 text-xs shadow-lg",
						children: [
							/* @__PURE__ */ N("div", {
								className: "mb-1.5 px-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground",
								children: "Switch Project"
							}),
							/* @__PURE__ */ P("div", {
								className: "flex max-h-52 flex-col gap-0.5 overflow-y-auto",
								children: [p.map((e) => /* @__PURE__ */ P("button", {
									type: "button",
									onClick: () => ne(e.path),
									className: `flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors ${e.path === _ ? "bg-primary/15 font-medium text-foreground" : "hover:bg-accent"}`,
									children: [/* @__PURE__ */ N("span", {
										className: "truncate",
										children: e.name
									}), /* @__PURE__ */ N("span", {
										className: "shrink-0 text-[10px] text-muted-foreground",
										children: e.kind
									})]
								}, e.path)), p.length === 0 ? /* @__PURE__ */ N("div", {
									className: "px-2 py-1.5 text-[11px] text-muted-foreground",
									children: "No sibling projects detected. Paste a folder path below."
								}) : null]
							}),
							/* @__PURE__ */ P("form", {
								className: "mt-2 flex items-center gap-1 border-t border-border/60 pt-2",
								onSubmit: (e) => {
									e.preventDefault(), ne(te), m("");
								},
								children: [/* @__PURE__ */ N("input", {
									type: "text",
									value: te,
									onChange: (e) => m(e.target.value),
									placeholder: "/path/to/project",
									className: "h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2 text-[11px] outline-none focus:border-primary"
								}), /* @__PURE__ */ N(G, {
									size: "xs",
									variant: "outline",
									type: "submit",
									children: "Open"
								})]
							})
						]
					}) : null,
					/* @__PURE__ */ P("form", {
						className: "flex min-w-0 max-w-sm flex-1 items-center gap-1.5",
						onSubmit: (e) => {
							e.preventDefault(), re();
						},
						children: [/* @__PURE__ */ N("input", {
							type: "text",
							value: s,
							onChange: (e) => c(e.target.value),
							placeholder: n.serverStatus === "starting" ? "Starting project dev server…" : "http://localhost:3000",
							className: "h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2.5 text-xs text-foreground outline-none focus:border-primary"
						}), /* @__PURE__ */ N(G, {
							size: "xs",
							variant: "outline",
							type: "submit",
							children: "Go"
						})]
					})
				]
			}), /* @__PURE__ */ P("div", {
				className: "flex items-center gap-1.5",
				children: [
					/* @__PURE__ */ N(G, {
						size: "xs",
						variant: n.pickActive ? "default" : "outline",
						onClick: () => J({ pickActive: !n.pickActive }),
						title: n.pickActive ? "Design mode: click to select, drag blocks to reorder, or use arrows" : "Interact mode: browse and click links normally",
						children: n.pickActive ? "Design" : "Interact"
					}),
					oe ? /* @__PURE__ */ N(G, {
						size: "xs",
						variant: n.checkIssues ? "secondary" : "ghost",
						onClick: () => Y({ type: "liveui:run-checks" }),
						title: "Scan page for layout overflow, small tap targets, and broken images",
						children: "Check"
					}) : null,
					[
						"desktop",
						"tablet",
						"mobile"
					].map((e) => /* @__PURE__ */ N(G, {
						size: "xs",
						variant: n.viewport === e ? "secondary" : "ghost",
						onClick: () => J({ viewport: e }),
						children: e[0].toUpperCase() + e.slice(1)
					}, e)),
					_ ? /* @__PURE__ */ N(G, {
						size: "xs",
						variant: "ghost",
						onClick: () => void v(_),
						children: "Restart"
					}) : null,
					/* @__PURE__ */ N(G, {
						size: "xs",
						variant: "outline",
						onClick: () => e.setWorkspaceMode("code"),
						children: "Back to Chat"
					})
				]
			})]
		}), /* @__PURE__ */ P("div", {
			className: "flex min-h-0 flex-1 overflow-hidden",
			children: [/* @__PURE__ */ P("div", {
				className: "relative flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/20",
				children: [
					n.checkIssues ? /* @__PURE__ */ P("div", {
						className: "flex shrink-0 items-center justify-between gap-2 border-b border-border/50 bg-background/90 px-3 py-1.5 text-[11px]",
						children: [/* @__PURE__ */ P("div", {
							className: "flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
							children: [/* @__PURE__ */ N("span", {
								className: "shrink-0 font-medium text-foreground",
								children: n.checkIssues.length === 0 ? `✓ No layout issues found (${n.viewport})` : `${n.checkIssues.length} issue${n.checkIssues.length === 1 ? "" : "s"} (${n.viewport}):`
							}), n.checkIssues.map((e) => /* @__PURE__ */ P("button", {
								type: "button",
								onClick: () => Y({
									type: "liveui:select-selector",
									selector: e.selector
								}),
								className: "shrink-0 cursor-pointer rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-300 transition-colors hover:bg-amber-500/25",
								title: e.message,
								children: [
									e.label,
									": ",
									e.message
								]
							}, e.id))]
						}), /* @__PURE__ */ P("div", {
							className: "flex shrink-0 items-center gap-1",
							children: [n.checkIssues.length > 0 ? /* @__PURE__ */ N(G, {
								size: "xs",
								variant: "default",
								onClick: () => void e.agent.openWithContext({
									prompt: `Fix these ${n.viewport} layout issues found by LiveUI Page Checks:
${n.checkIssues.map((e) => `- ${e.label} (${e.selector}): ${e.message}`).join("\n")}`,
									context: {
										workspaceRoot: _,
										previewUrl: n.previewUrl
									}
								}),
								children: "Fix with AI"
							}) : null, /* @__PURE__ */ N(G, {
								size: "xs",
								variant: "ghost",
								onClick: () => J({ checkIssues: null }),
								children: "×"
							})]
						})]
					}) : null,
					oe ? /* @__PURE__ */ N("div", {
						className: "relative flex min-h-0 flex-1 items-stretch justify-center overflow-auto p-3",
						children: /* @__PURE__ */ N("div", {
							className: "relative h-full overflow-hidden rounded-lg border border-border/70 bg-background shadow-sm transition-[width]",
							style: { width: ae },
							children: /* @__PURE__ */ N("iframe", {
								ref: (e) => {
									g.current = e, Gt = e?.contentWindow ?? null;
								},
								onLoad: () => {
									Gt = g.current?.contentWindow ?? null, Y({
										type: "liveui:set-mode",
										pickActive: n.pickActive
									}), Y({ type: "liveui:get-layers" });
								},
								title: "LiveUI Target",
								src: oe,
								className: "h-full w-full border-0 bg-white"
							})
						})
					}) : /* @__PURE__ */ P("div", {
						className: "mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 p-6 text-center",
						children: [
							/* @__PURE__ */ N("h1", {
								className: "text-base font-semibold text-foreground",
								children: n.serverStatus === "starting" ? `Starting ${x}…` : _ ? `Ready to inspect ${x}` : "Open a project or URL in LiveUI"
							}),
							/* @__PURE__ */ N("p", {
								className: "text-xs leading-relaxed text-muted-foreground",
								children: n.serverError ? n.serverError : n.serverStatus === "no-script" ? "No dev script or index.html found. Enter a running URL above, switch projects, or ask Sandbox AI to set up this project." : "LiveUI automatically starts your active project's dev server so you can inspect elements and edit styles straight into code."
							}),
							/* @__PURE__ */ P("div", {
								className: "flex flex-wrap items-center justify-center gap-2",
								children: [_ ? /* @__PURE__ */ N(G, {
									size: "sm",
									variant: "default",
									disabled: n.serverStatus === "starting",
									onClick: () => void v(_),
									children: n.serverStatus === "starting" ? "Starting…" : `Start ${x}`
								}) : null, /* @__PURE__ */ N(G, {
									size: "sm",
									variant: "outline",
									onClick: () => void e.agent.openWithContext({ prompt: `Set up and start ${x} so I can inspect and visually edit it in LiveUI.` }),
									children: "Set up with AI"
								})]
							})
						]
					}),
					n.selected?.breadcrumbNodes && n.selected.breadcrumbNodes.length > 0 ? /* @__PURE__ */ P("div", {
						className: "flex shrink-0 items-center justify-between gap-2 border-t border-border/50 bg-background/85 px-3 py-1.5 text-[11px]",
						children: [/* @__PURE__ */ N("div", {
							className: "flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
							children: n.selected.breadcrumbNodes.map((e, t) => {
								let r = t === n.selected.breadcrumbNodes.length - 1;
								return /* @__PURE__ */ P("span", {
									className: "flex shrink-0 items-center gap-1",
									children: [t > 0 ? /* @__PURE__ */ N("span", {
										className: "text-muted-foreground/50",
										children: "›"
									}) : null, /* @__PURE__ */ N("button", {
										type: "button",
										onMouseEnter: () => Y({
											type: "liveui:hover-selector",
											selector: e.selector
										}),
										onMouseLeave: () => Y({
											type: "liveui:hover-selector",
											selector: null
										}),
										onClick: () => Y({
											type: "liveui:select-selector",
											selector: e.selector
										}),
										className: `cursor-pointer rounded px-1.5 py-0.5 transition-colors ${r ? "bg-primary/15 font-medium text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`,
										children: e.label
									})]
								}, e.selector);
							})
						}), /* @__PURE__ */ P("div", {
							className: "flex shrink-0 items-center gap-1",
							children: [
								n.selected.similarCount && n.selected.similarCount > 1 ? /* @__PURE__ */ N(G, {
									size: "xs",
									variant: n.applyToSimilar ? "default" : "outline",
									onClick: () => J({ applyToSimilar: !n.applyToSimilar }),
									title: "Apply style edits to all matching sibling elements",
									children: n.applyToSimilar ? `✓ All ${n.selected.similarCount} similar` : `All ${n.selected.similarCount} similar`
								}) : null,
								/* @__PURE__ */ N(G, {
									size: "xs",
									variant: "ghost",
									onClick: () => Y({
										type: "liveui:navigate",
										direction: "parent"
									}),
									title: "Select parent container (Esc)",
									children: "↑ Parent"
								}),
								/* @__PURE__ */ N(G, {
									size: "xs",
									variant: "ghost",
									onClick: () => Y({
										type: "liveui:navigate",
										direction: "prev"
									}),
									title: "Select previous sibling (←)",
									children: "←"
								}),
								/* @__PURE__ */ N(G, {
									size: "xs",
									variant: "ghost",
									onClick: () => Y({
										type: "liveui:navigate",
										direction: "next"
									}),
									title: "Select next sibling (→)",
									children: "→"
								}),
								/* @__PURE__ */ N(G, {
									size: "xs",
									variant: "ghost",
									onClick: () => Y({
										type: "liveui:navigate",
										direction: "child"
									}),
									title: "Select first child (Cmd+↓)",
									children: "↓ Child"
								})
							]
						})]
					}) : null,
					/* @__PURE__ */ P("form", {
						onSubmit: (e) => {
							e.preventDefault(), ie();
						},
						className: "flex shrink-0 items-center gap-2 border-t border-border/60 bg-background/95 px-3 py-2",
						children: [/* @__PURE__ */ N("input", {
							type: "text",
							value: l,
							onChange: (e) => u(e.target.value),
							placeholder: "Ask AI to edit this page (e.g. 'Make the hero heading bolder and add more breathing room')…",
							className: "h-8 min-w-0 flex-1 rounded-lg border border-border bg-muted/40 px-3 text-xs text-foreground outline-none focus:border-primary"
						}), /* @__PURE__ */ N(G, {
							size: "sm",
							variant: "default",
							type: "submit",
							disabled: !l.trim(),
							children: "Apply with AI"
						})]
					})
				]
			}), /* @__PURE__ */ N(Rt, { inspectorProps: {
				selectedSource: n.selected?.source ?? null,
				selectedLabel: n.selected?.label ?? null,
				selectedTagName: n.selected?.tagName ?? null,
				selectedClassName: n.selected?.className ?? null,
				selectedText: n.selected?.textContent ?? null,
				selectedStyles: n.selected?.computedStyles ?? null,
				pickActive: n.pickActive,
				activeWorkspaceRoot: _,
				saveError: n.saveError,
				onDismissSaveError: () => J({ saveError: null }),
				onPickElement: () => J({ pickActive: !n.pickActive }),
				onApplyCss: (e, t) => void b({
					css: e,
					summary: t
				}),
				onApplyStyle: (e, t) => void b({
					style: {
						prop: e,
						value: t
					},
					summary: `Update ${e}`
				}),
				onApplyText: (e) => void b({
					text: e,
					summary: "Update text"
				}),
				onRemoveClass: (e) => void b({
					removeClass: e,
					summary: `Remove ${e}`
				}),
				onReorderSibling: (e) => void b({
					reorder: e,
					summary: `Move block ${e}`
				})
			} })]
		})]
	});
}
function Qt() {
	let e = Jt();
	return /* @__PURE__ */ P("aside", {
		className: "flex h-full w-full flex-col bg-sidebar/95",
		children: [/* @__PURE__ */ N(Ht, { title: "Layers" }), /* @__PURE__ */ P("div", {
			className: "flex flex-1 flex-col gap-2 overflow-y-auto p-2.5 text-xs",
			children: [
				/* @__PURE__ */ P("div", {
					className: "rounded-lg border border-border/60 bg-muted/30 px-2.5 py-2",
					children: [/* @__PURE__ */ N("div", {
						className: "text-[10px] font-medium uppercase tracking-wider text-muted-foreground",
						children: "Target"
					}), /* @__PURE__ */ N("div", {
						className: "mt-0.5 truncate text-xs text-foreground",
						children: e.previewUrl ?? "Not started"
					})]
				}),
				/* @__PURE__ */ P("div", {
					className: "mt-1 flex items-center justify-between",
					children: [/* @__PURE__ */ P("span", {
						className: "text-[11px] font-medium text-muted-foreground",
						children: [
							"Elements (",
							e.layers.length,
							")"
						]
					}), /* @__PURE__ */ N(G, {
						size: "xs",
						variant: "ghost",
						onClick: () => Y({ type: "liveui:get-layers" }),
						children: "Refresh"
					})]
				}),
				e.layers.length === 0 ? /* @__PURE__ */ N("p", {
					className: "text-[11px] leading-relaxed text-muted-foreground",
					children: "Click elements on the live site or hit Refresh once the page loads."
				}) : /* @__PURE__ */ N("div", {
					className: "flex flex-col gap-0.5",
					children: e.layers.map((t) => {
						let n = !!t.selector && e.selected?.selector === t.selector, r = t.depth ?? 0;
						return /* @__PURE__ */ P("button", {
							type: "button",
							onClick: () => {
								t.selector && Y({
									type: "liveui:select-selector",
									selector: t.selector
								});
							},
							style: { paddingLeft: `${8 + Math.min(r, 5) * 10}px` },
							className: `flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-md py-1 pr-2 text-left text-[11px] transition-colors ${n ? "bg-primary/15 font-medium text-foreground" : "text-foreground/85 hover:bg-accent/60"}`,
							children: [/* @__PURE__ */ N("span", {
								className: "truncate",
								children: t.label || t.tag
							}), t.kind ? /* @__PURE__ */ N("span", {
								className: "shrink-0 text-[10px] text-muted-foreground",
								children: t.kind
							}) : null]
						}, t.id);
					})
				})
			]
		})]
	});
}
// src/ui.tsx
function $t({ sdk: e }) {
	return /* @__PURE__ */ P("div", {
		className: "flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4",
		children: [/* @__PURE__ */ P("div", { children: [/* @__PURE__ */ P("div", {
			className: "flex items-center gap-2 text-sm font-medium text-foreground",
			children: [/* @__PURE__ */ P("svg", {
				"aria-hidden": "true",
				className: "size-4 text-primary",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ N("circle", {
						cx: "13.5",
						cy: "6.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ N("circle", {
						cx: "17.5",
						cy: "10.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ N("circle", {
						cx: "8.5",
						cy: "7.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ N("circle", {
						cx: "6.5",
						cy: "12.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ N("path", { d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" })
				]
			}), /* @__PURE__ */ N("span", { children: "Design Mode" })]
		}), /* @__PURE__ */ N("p", {
			className: "mt-1.5 text-xs text-muted-foreground",
			children: "Sketch interactive UI artboards, inspect layers, and edit live apps visually."
		})] }), /* @__PURE__ */ N("div", {
			className: "mt-4 flex gap-2",
			children: /* @__PURE__ */ N("button", {
				type: "button",
				onClick: () => e.setWorkspaceMode("design"),
				className: "inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent",
				children: "Open Design"
			})
		})]
	});
}
var en = {
	id: "sandbox.design",
	activate(e) {
		zt(e);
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
			render: () => /* @__PURE__ */ N(Qt, {})
		})), t.push(e.registerSlot({
			kind: "main-canvas",
			id: "design",
			label: "LiveUI",
			order: 20,
			render: () => /* @__PURE__ */ N(Zt, {})
		})), t.push(e.registerSlot({
			kind: "home-card",
			id: "design-launcher",
			label: "LiveUI",
			description: "Inspect and visually edit your live websites and apps like Figma.",
			order: 20,
			render: () => /* @__PURE__ */ N($t, { sdk: e })
		})), t.push(e.registerMentionSource({
			id: "design-artboards",
			fetchItems: async ({ workspaceRoot: e }) => {
				let t = await K(`/assets?${new URLSearchParams({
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
					let r = await K("/artboards/resolve-source", {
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
						qt(r.artboard), e.workspace.requestMode("design", { artboard: r.artboard });
						return;
					}
				}
				let r = t.readHtml ? await t.readHtml() : void 0, i = await K("/artboards", {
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
				a?.artboard && (qt(a.artboard), e.workspace.requestMode("design", { artboard: a.artboard }));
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
		let n = e.actions;
		n?.register && (t.push(n.register({
			id: "get-state",
			title: "Get LiveUI State",
			description: "Return active project, preview URL, viewport, selected element, and layer count.",
			run: () => {
				let t = Yt();
				return {
					workspaceRoot: t.activeWorkspaceRoot ?? e.workspace.getActiveScope().workspaceRoot,
					previewUrl: t.previewUrl,
					viewport: t.viewport,
					mode: t.pickActive ? "design" : "interact",
					layerCount: t.layers.length,
					selected: t.selected ? {
						label: t.selected.label,
						selector: t.selected.selector,
						tagName: t.selected.tagName,
						source: t.selected.source
					} : null
				};
			}
		})), t.push(n.register({
			id: "set-viewport",
			title: "Set LiveUI Viewport",
			description: "Switch LiveUI viewport between desktop, tablet, and mobile.",
			inputSchema: {
				type: "object",
				properties: { viewport: {
					type: "string",
					enum: [
						"desktop",
						"tablet",
						"mobile"
					]
				} },
				required: ["viewport"]
			},
			run: (e) => {
				let t = e?.viewport;
				return t === "desktop" || t === "tablet" || t === "mobile" ? (J({ viewport: t }), {
					ok: !0,
					viewport: t
				}) : {
					ok: !1,
					error: "Invalid viewport"
				};
			}
		})), t.push(n.register({
			id: "set-mode",
			title: "Set LiveUI Mode",
			description: "Switch LiveUI between design (select/reorder) and interact (browse).",
			inputSchema: {
				type: "object",
				properties: { mode: {
					type: "string",
					enum: ["design", "interact"]
				} },
				required: ["mode"]
			},
			run: (e) => {
				let t = e?.mode;
				if (t === "design" || t === "interact") {
					let e = t === "design";
					return J({ pickActive: e }), Y({
						type: "liveui:set-mode",
						pickActive: e
					}), {
						ok: !0,
						mode: t
					};
				}
				return {
					ok: !1,
					error: "Invalid mode"
				};
			}
		})), t.push(n.register({
			id: "run-checks",
			title: "Run LiveUI Page Checks",
			description: "Scan the active LiveUI preview for overflow, broken images, and small tap targets.",
			run: () => (Y({ type: "liveui:run-checks" }), { ok: !0 })
		})), t.push(n.register({
			id: "select-element",
			title: "Select LiveUI Element",
			description: "Scroll to and select an element inside the LiveUI preview by CSS selector.",
			inputSchema: {
				type: "object",
				properties: { selector: { type: "string" } },
				required: ["selector"]
			},
			run: (e) => {
				let t = e?.selector?.trim();
				return t ? (Y({
					type: "liveui:select-selector",
					selector: t
				}), {
					ok: !0,
					selector: t
				}) : {
					ok: !1,
					error: "Missing selector"
				};
			}
		})));
		let r = null, i = (t) => {
			r?.(), r = null, t && (r = e.http.subscribeSse("/events", { threadId: t }, (t, n) => {
				if (t === "state" && n && typeof n == "object" && "mode" in n) {
					let t = n.mode;
					(t === "design" || t === "code") && e.setWorkspaceMode(t);
				}
			}));
		};
		return i(e.workspace.getActiveScope().threadId), t.push(e.workspace.subscribeScope((e) => i(e.threadId))), () => {
			r?.(), zt(null);
			for (let e of t) e();
		};
	}
};
export { en as default };
