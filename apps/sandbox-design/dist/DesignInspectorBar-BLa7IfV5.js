import { _ as e, a as t, c as n, g as r, h as i, i as a, l as o, m as s, n as c, o as l, r as u, t as d } from "./jsx-runtime-BtLK7O9J.js";
// src/core/inspector/number-field.ts
var f = /* @__PURE__ */ function(e) {
	return e.Normal = "normal", e.Coarse = "coarse", e.Fine = "fine", e;
}({}), p = /* @__PURE__ */ function(e) {
	return e[e.Up = 1] = "Up", e[e.Down = -1] = "Down", e;
}({}), m = {
	[f.Normal]: 1,
	[f.Coarse]: 10,
	[f.Fine]: .1
}, ee = (e) => Math.max(0, -Math.floor(Math.log10(e)));
function h(e, t, n) {
	let r = 10 ** ee(n);
	return Math.min(t.max, Math.max(t.min, Math.round(e * r) / r));
}
function g(e) {
	return e.shiftKey ? f.Coarse : e.altKey ? f.Fine : f.Normal;
}
function _(e, t, n, r) {
	let i = n.step * m[r];
	return h(e + t * i, n, i);
}
function te(e, t, n, r) {
	let i = r.step * m[n];
	return h(e + t * i, r, i);
}
var v = /* @__PURE__ */ function(e) {
	return e.Step = "step", e.Precise = "precise", e;
}({});
v.Step, v.Precise;
var y = /* @__PURE__ */ function(e) {
	return e.Click = "click", e.Scrub = "scrub", e;
}({}), ne = 3, re = (e) => Math.abs(e) > ne ? y.Scrub : y.Click, ie = (e) => ({
	make: (t) => `${e}-[${t}]`,
	owns: (t) => t.replace(/^-/, "").startsWith(`${e}-`)
}), b = [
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
], x = 4, S = 16, ae = /^(-?[\d.]+)(px|rem|%)?$/, oe = {
	"50%": "1/2",
	"100%": "full",
	"25%": "1/4",
	"75%": "3/4"
};
function se(e, t) {
	let n = t.startsWith("-") ? `-${e}-[${t.slice(1)}]` : `${e}-[${t}]`;
	if (t === "auto") return `${e}-auto`;
	let r = ae.exec(t);
	if (!r) return n;
	let i = r[1] ?? "", a = i.startsWith("-"), o = a ? "-" : "", s = Math.abs(Number(i));
	if (r[2] === "%") {
		let t = oe[`${s}%`];
		return t && (!a || t !== "full") ? `${o}${e}-${t}` : n;
	}
	let c = r[2] === "rem" ? s * S : s;
	if (c === 1) return `${o}${e}-px`;
	let l = c / x;
	return b.includes(l) && !(a && l === 0) ? `${o}${e}-${l}` : n;
}
var ce = {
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
	}).map(([e, t]) => [`${Number(e) * S}px`, t])),
	"65ch": "prose",
	"640px": "screen-sm",
	"1536px": "screen-2xl"
}, C = {
	"100%": "full",
	"fit-content": "fit",
	"min-content": "min",
	"max-content": "max"
}, le = { none: "none" }, ue = {
	"100vh": "screen",
	"100dvh": "dvh",
	"100svh": "svh",
	"100lvh": "lvh"
}, w = Object.fromEntries([...b.filter((e) => e > 0 && e !== .5).map((e) => [`${e * x}px`, String(e)]), ["1px", "px"]]), T = { "0px": "0" }, de = {
	w: {
		...C,
		auto: "auto",
		"100vw": "screen",
		...T
	},
	h: {
		...C,
		auto: "auto",
		...ue,
		...T
	},
	"min-w": {
		...C,
		...T
	},
	"max-w": {
		...C,
		...le,
		...ce,
		...T
	},
	"min-h": {
		...C,
		...ue,
		...T
	},
	"max-h": {
		...C,
		...le,
		...ue,
		...w,
		...T
	}
}, E = /^(-?[\d.]+)(px|rem)?$/;
function fe(e) {
	let t = E.exec(e);
	return t ? `${Number(t[1]) * (t[2] === "rem" ? S : 1)}px` : e;
}
var D = (e) => ({
	make: (t) => {
		let n = de[e]?.[fe(t)];
		return n ? `${e}-${n}` : `${e}-[${t}]`;
	},
	owns: ie(e).owns
}), O = (e) => ({
	make: (t) => se(e, t),
	owns: ie(e).owns
}), pe = [
	"static",
	"relative",
	"absolute",
	"fixed",
	"sticky"
], k = /^repeat\(\s*(\d+)\s*,\s*minmax\(\s*0\s*,\s*1fr\s*\)\s*\)$/;
function me(e) {
	let t = ie(e);
	return {
		make: (n) => {
			let r = n.replace(/_/g, " ").trim();
			if (r === "none") return `${e}-none`;
			let i = k.exec(r);
			if (i) {
				let t = Number(i[1]);
				if (Number.isInteger(t) && t >= 1 && t <= 12) return `${e}-${t}`;
			}
			return t.make(n);
		},
		owns: t.owns
	};
}
[...pe], D("w"), D("h"), D("min-w"), D("max-w"), D("min-h"), D("max-h"), O("top"), O("right"), O("bottom"), O("left"), ie("z").owns, me("grid-cols"), me("grid-rows");
// src/core/live-edit/live-fields.ts
var A = /* @__PURE__ */ function(e) {
	return e.Text = "text", e.Color = "color", e.Fill = "fill", e.FontSize = "fontSize", e.FontWeight = "fontWeight", e.Padding = "padding", e.Margin = "margin", e.Gap = "gap", e.Radius = "radius", e.Class = "class", e;
}({}), j = /* @__PURE__ */ function(e) {
	return e.All = "", e.X = "x", e.Y = "y", e.Top = "t", e.Right = "r", e.Bottom = "b", e.Left = "l", e;
}({});
j.All, j.X, j.Y, j.Top, j.Right, j.Bottom, j.Left, A.Color, A.Fill, A.FontSize, A.FontWeight, A.Padding, A.Margin, A.Gap, A.Radius;
var M = /* @__PURE__ */ function(e) {
	return e.Opacity = "opacity", e.Rotate = "rotate", e.TranslateX = "translate-x", e.TranslateY = "translate-y", e.Width = "width", e.Height = "height", e.Scale = "scale", e.FlipX = "flip-x", e.FlipY = "flip-y", e.Hidden = "hidden", e.Blend = "blend", e.FontFamily = "font-family", e.Tracking = "tracking", e.Leading = "leading", e.TextAlign = "text-align", e.Case = "case", e.Italic = "italic", e.Decoration = "decoration", e.Clamp = "clamp", e.Direction = "direction", e.Items = "items", e.Justify = "justify", e.Wrap = "wrap", e.Shadow = "shadow", e.Filter = "filter", e.Backdrop = "backdrop", e.Border = "border", e.Display = "display", e;
}({});
M.Opacity, M.Rotate, M.TranslateX, M.TranslateY, M.Width, M.Height, M.Scale, M.FlipX, M.FlipY, M.Hidden, M.Blend, M.FontFamily, M.Tracking, M.Leading, M.TextAlign, M.Case, M.Italic, M.Decoration, M.Clamp, M.Direction, M.Items, M.Justify, M.Wrap, M.Shadow, M.Filter, M.Backdrop, M.Display, M.Border;
var N = "__default__", he = /* @__PURE__ */ new Map(), P = [], ge = /* @__PURE__ */ new Set();
function F() {
	for (let e of ge) e();
}
function _e(e) {
	return ge.add(e), () => {
		ge.delete(e);
	};
}
function ve() {
	return P;
}
function ye() {
	return e(_e, ve, ve);
}
function be() {
	P = [], he.set(N, P), F();
}
// src/core/react/DesignInspectorBar.tsx
var xe = [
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
], Se = [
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
], Ce = [
	"1",
	"1.2",
	"1.4",
	"1.5",
	"1.75"
], we = [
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
], Te = {
	none: "none",
	sm: "0 1px 2px rgba(0, 0, 0, 0.08)",
	md: "0 4px 12px rgba(0, 0, 0, 0.14)",
	lg: "0 12px 28px rgba(0, 0, 0, 0.22)"
}, I = {
	min: 0,
	max: 2e3,
	step: 1
}, Ee = {
	min: -2e3,
	max: 2e3,
	step: 1
}, De = {
	min: 8,
	max: 160,
	step: 1
}, Oe = {
	min: 0,
	max: 999,
	step: 1
}, ke = {
	min: 0,
	max: 100,
	step: 5
}, Ae = {
	min: 10,
	max: 300,
	step: 5
}, je = {
	min: -360,
	max: 360,
	step: 1
};
function L(e, t) {
	if (!e) return t;
	let n = Number.parseFloat(e);
	return Number.isFinite(n) ? `${Math.round(n)}px` : t;
}
function Me(e) {
	if (!e) return "auto";
	let t = e.trim();
	if (t === "auto" || t === "fit-content" || t.endsWith("%")) return t;
	let n = Number.parseFloat(t);
	return Number.isFinite(n) ? `${Math.round(n)}px` : t;
}
function Ne(e) {
	if (!e) return "400";
	let t = Number.parseInt(e, 10);
	if (!Number.isFinite(t)) {
		let t = e.toLowerCase();
		return t === "bold" ? "700" : t === "normal" ? "400" : "500";
	}
	return t <= 350 ? "300" : t <= 450 ? "400" : t <= 550 ? "500" : t <= 650 ? "600" : t <= 750 ? "700" : "800";
}
function Pe(e) {
	let t = e ? Number.parseFloat(e) : 1;
	return Number.isFinite(t) ? String(Math.round(Math.min(1, Math.max(0, t)) * 100)) : "100";
}
function Fe(e) {
	if (!e) return "0px";
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t >= 999 ? "9999px" : `${Math.round(t)}px` : "0px";
}
function R(e, t) {
	return !e || e === "transparent" ? t : /^#[0-9a-f]{6}$/i.test(e) ? e.toLowerCase() : t;
}
function Ie(e) {
	let t = (e ?? "").toLowerCase();
	return t.includes("flex") ? "flex" : t.includes("grid") ? "grid" : "block";
}
function Le(e) {
	return (e ?? "").toLowerCase().startsWith("column") ? "column" : "row";
}
function Re(e) {
	return (e ?? "").toLowerCase().startsWith("wrap") ? "wrap" : "nowrap";
}
function ze(e) {
	let t = (e ?? "").toLowerCase();
	return t === "flex-start" || t === "start" ? "flex-start" : t === "center" ? "center" : t === "flex-end" || t === "end" ? "flex-end" : "stretch";
}
function Be(e) {
	let t = (e ?? "").toLowerCase();
	return t === "center" ? "center" : t === "space-between" ? "space-between" : t === "flex-end" || t === "end" ? "flex-end" : "flex-start";
}
function Ve(e) {
	return typeof e != "number" || !Number.isFinite(e) ? "3" : String(Math.min(4, Math.max(1, Math.round(e))));
}
function He(e) {
	if (!e) return "";
	let t = e.toLowerCase();
	return t.includes("inter") ? "Inter, sans-serif" : t.includes("geist") ? "Geist, sans-serif" : t.includes("plus jakarta") ? "'Plus Jakarta Sans', sans-serif" : t.includes("space grotesk") ? "'Space Grotesk', sans-serif" : t.includes("playfair") ? "'Playfair Display', serif" : t.includes("jetbrains") || t.includes("ui-monospace") || t.includes("monospace") ? "'JetBrains Mono', monospace" : t.includes("georgia") || t.includes("ui-serif") ? "Georgia, serif" : "";
}
function Ue(e) {
	if (!e || e === "normal") return "1.5";
	let t = Number.parseFloat(e);
	if (!Number.isFinite(t)) return "1.5";
	let n = "1.5", r = 1e400;
	for (let e of Ce) {
		let i = Math.abs(Number(e) - t);
		i < r && (r = i, n = e);
	}
	return n;
}
function We(e) {
	if (!e || e === "normal") return "0em";
	let t = Number.parseFloat(e);
	if (!Number.isFinite(t)) return "0em";
	let n = "0em", r = 1e400;
	for (let e of we) {
		let i = Math.abs(Number.parseFloat(e.value) - t);
		i < r && (r = i, n = e.value);
	}
	return n;
}
function Ge(e) {
	let t = (e ?? "").toLowerCase();
	return t === "center" ? "center" : t === "right" || t === "end" ? "right" : "left";
}
function Ke(e) {
	let t = e ? Number.parseFloat(e) : 0;
	return !Number.isFinite(t) || t <= 0 ? "0px" : t >= 7 ? "8px" : t >= 5 ? "6px" : t >= 3 ? "4px" : t >= 2 ? "2px" : "1px";
}
function qe(e) {
	if (!e || e === "none") return "none";
	let t = [...e.matchAll(/(\d+(?:\.\d+)?)px/g)].map((e) => Number(e[1]))[2] ?? 0;
	return t >= 15 ? "lg" : t >= 6 ? "md" : "sm";
}
function Je(e) {
	let t = (e ?? "").toLowerCase();
	return t === "sticky" ? "sticky" : t === "absolute" || t === "fixed" ? "absolute" : "relative";
}
function Ye(e) {
	let t = (e ?? "").toLowerCase();
	return t === "hidden" || t === "clip" ? "hidden" : "visible";
}
function Xe(e) {
	let t = (e ?? "").toLowerCase();
	return t === "contain" ? "contain" : t === "fill" ? "fill" : "cover";
}
function z(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : null;
}
function Ze(e, t) {
	let n = e.trim();
	if (!n) return `0${t}`;
	if (/^(auto|fit-content|min-content|max-content)$/i.test(n)) return n.toLowerCase();
	if (/[a-z%]+$/i.test(n)) return n;
	let r = Number.parseFloat(n);
	return Number.isFinite(r) ? `${Math.round(r)}${t}` : n;
}
function Qe(e, t, n, r) {
	let i = [];
	return (e !== 0 || t !== 0) && i.push(`translate(${e}px, ${t}px)`), n !== 100 && i.push(`scale(${Number((n / 100).toFixed(2))})`), r !== 0 && i.push(`rotate(${r}deg)`), i.length > 0 ? i.join(" ") : null;
}
function $e(e, t, n) {
	if (t && t.trim().length > 0) return !0;
	let r = (n ?? e ?? "").trim().split(/[.#]/)[0] ?? "";
	return /^(h[1-6]|p|span|a|button|label|strong|em|small|li|figcaption|blockquote)$/i.test(r);
}
function et(e, t) {
	let n = (t ?? e ?? "").trim().split(/[.#]/)[0] ?? "";
	return /^(img|video|picture|svg)$/i.test(n);
}
var tt = "h-7 rounded-md border border-transparent bg-muted/35 px-2 text-2xs text-foreground outline-none transition-colors hover:border-border/60 focus:border-ring/70", B = "h-7 w-full cursor-pointer rounded-md border border-transparent bg-muted/35 px-2 text-2xs text-foreground outline-none transition-colors hover:border-border/60 focus:border-ring/70", V = "rounded-md bg-muted/25 p-0.5";
function H(e, t = "") {
	return `cursor-pointer rounded-sm text-2xs font-medium transition-colors ${e ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"} ${t}`.trim();
}
function U(e = !1, t = "") {
	return `cursor-pointer rounded-md transition-colors ${e ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"} ${t}`.trim();
}
function nt({ open: e }) {
	return /* @__PURE__ */ c("svg", {
		viewBox: "0 0 12 12",
		fill: "none",
		"aria-hidden": "true",
		className: `size-3 shrink-0 text-muted-foreground/70 transition-transform ${e ? "rotate-90" : ""}`,
		children: /* @__PURE__ */ c("path", {
			d: "M4.5 2.75L7.75 6L4.5 9.25",
			stroke: "currentColor",
			strokeWidth: "1.25",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
}
function W({ axis: e, ariaLabel: t, value: n, unit: i = "px", range: a, keywords: o, onCommit: s }) {
	let [l, d] = r(null), [f, m] = r(!1), ee = l ?? n, h = (e) => {
		d(null);
		let t = Ze(e, i);
		t !== n && s(t);
	};
	return /* @__PURE__ */ u("div", {
		className: `flex h-7 items-center rounded-md border bg-muted/35 transition-colors ${f ? "border-ring/70 bg-muted/50" : "border-transparent hover:border-border/60 focus-within:border-ring/70"}`,
		children: [
			/* @__PURE__ */ c("span", {
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.preventDefault();
					let t = e.currentTarget;
					t.setPointerCapture(e.pointerId);
					let r = e.clientX, o = z(n) ?? 0, c = o, l = !1, u = (e) => {
						let t = e.clientX - r;
						(l || re(t) === y.Scrub) && (l = !0, m(!0), c = _(o, t, a, g(e)), d(`${Math.round(c)}${i}`));
					}, f = () => {
						if (t.removeEventListener("pointermove", u), t.removeEventListener("pointerup", f), t.removeEventListener("pointercancel", f), m(!1), l) {
							let e = `${Math.round(c)}${i}`;
							d(null), e !== n && s(e);
						}
					};
					t.addEventListener("pointermove", u), t.addEventListener("pointerup", f), t.addEventListener("pointercancel", f);
				},
				className: "flex h-full shrink-0 cursor-ew-resize select-none items-center pl-2 pr-1 font-mono text-3xs text-muted-foreground/80 transition-colors hover:text-foreground",
				children: e
			}),
			/* @__PURE__ */ c("input", {
				type: "text",
				"aria-label": t,
				value: ee,
				onChange: (e) => d(e.target.value),
				onBlur: (e) => h(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter") e.currentTarget.blur();
					else if (e.key === "Escape") d(null), e.currentTarget.blur();
					else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
						e.preventDefault();
						let t = te(z(ee) ?? 0, e.key === "ArrowUp" ? p.Up : p.Down, g(e), a), n = `${Math.round(t)}${i}`;
						d(null), s(n);
					}
				},
				className: "h-full min-w-0 flex-1 bg-transparent px-1 font-mono text-2xs text-foreground outline-none"
			}),
			o && o.length > 0 ? /* @__PURE__ */ u("select", {
				"aria-label": `${t} preset`,
				value: o.includes(n) ? n : "",
				onChange: (e) => {
					e.target.value && (d(null), s(e.target.value));
				},
				className: "h-full w-4 shrink-0 cursor-pointer bg-transparent pr-1 text-3xs text-muted-foreground/70 outline-none hover:text-foreground",
				children: [/* @__PURE__ */ c("option", {
					value: "",
					disabled: !0,
					children: "▾"
				}), o.map((e) => /* @__PURE__ */ c("option", {
					value: e,
					children: e
				}, e))]
			}) : null
		]
	});
}
function G({ title: e, defaultOpen: t = !0, autoOpen: n, active: i = !1, rightSlot: a, children: o }) {
	let [s, l] = r(t), [d, f] = r(n);
	return n !== d && (f(n), n && l(!0)), /* @__PURE__ */ u("section", {
		className: "flex flex-col border-b border-border/50",
		children: [/* @__PURE__ */ u("div", {
			className: "flex items-center justify-between gap-2 px-3 py-2",
			children: [/* @__PURE__ */ u("button", {
				type: "button",
				"aria-expanded": s,
				onClick: () => l((e) => !e),
				className: "inline-flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-2xs font-medium text-muted-foreground transition-colors hover:text-foreground",
				children: [
					/* @__PURE__ */ c(nt, { open: s }),
					/* @__PURE__ */ c("span", {
						className: "truncate",
						children: e
					}),
					i ? /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-primary" }) : null
				]
			}), a]
		}), s ? /* @__PURE__ */ c("div", {
			className: "flex flex-col gap-2 px-3 pb-3",
			children: o
		}) : null]
	});
}
function rt({ selectedKey: e, selectedSource: f, selectedLabel: p, selectedDisplayName: m, selectedComponentName: ee, selectedText: h, selectedStyles: g, selectedTagName: _, selectedClassName: te, selectedLocked: v = !1, selectedHidden: y = !1, selectedImageSrc: ne, selectedIsMultiSelect: re = !1, selectedIsGroup: ie = !1, isArtboard: b = !1, artboardDimensions: x = null, pickActive: S, activeWorkspaceRoot: ae, saveError: oe, onDismissSaveError: se, gitDiffSummary: ce, onRefreshDiff: C, onPickElement: le, onApplyCss: ue, onApplyStyle: w, onApplyText: T, onRemoveClass: de, onSelectParent: E, onReorderSibling: fe, onAlign: D, onGroupSelected: O, onUngroupSelected: pe, onLayerAction: k, onReplaceImage: me, onConvertToEditableLayers: j }) {
	let M = i(null), [N, he] = r(!!g?.flipX), [P, ge] = r(!!g?.flipY), [F, _e] = r(!!ne || _?.toLowerCase() === "img"), [ve, Ze] = r(g?.filterBrightness ?? 0), [nt, rt] = r(g?.filterContrast ?? 0), [it, at] = r(g?.filterSaturation ?? 0), [ot, st] = r(g?.filterBlur ?? 0), [ct, lt] = r(g?.borderStyle === "dashed" ? "dashed" : g?.borderStyle === "dotted" ? "dotted" : "solid"), [ut, dt] = r(g?.mixBlendMode === "multiply" || g?.mixBlendMode === "screen" || g?.mixBlendMode === "overlay" ? g.mixBlendMode : "normal"), [ft, pt] = r(!0), [mt, ht] = r("properties"), [gt, _t] = r(!1), [vt, yt] = r(!1), [bt, xt] = r(!1), K = o();
	s(() => n((e) => {
		ht(e);
	}), []), s(() => {
		if (!E) return;
		let e = (e) => {
			if (e.key !== "Escape" || e.defaultPrevented) return;
			let t = document.activeElement;
			t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || t instanceof HTMLElement && t.isContentEditable || (e.preventDefault(), E());
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [E]);
	let St = L(g?.paddingY ?? g?.padding, "0px"), Ct = L(g?.paddingX ?? g?.padding, "0px"), wt = L(g?.marginY ?? g?.margin, "0px"), Tt = L(g?.marginX ?? g?.margin, "0px"), [Et, Dt] = r(Ct !== St || Tt !== wt), [Ot, kt] = r(h ?? ""), [q, At] = r(Ie(g?.display)), [jt, Mt] = r(Le(g?.flexDirection)), [Nt, Pt] = r(Re(g?.flexWrap)), [Ft, It] = r(ze(g?.alignItems)), [Lt, Rt] = r(Be(g?.justifyContent)), [zt, Bt] = r(Ve(g?.gridColumns)), [Vt, Ht] = r(Me(g?.width)), [Ut, Wt] = r(Me(g?.height)), [Gt, Kt] = r(St), [qt, Jt] = r(Ct), [Yt, Xt] = r(St), [Zt, Qt] = r(wt), [$t, en] = r(Tt), [tn, nn] = r(wt), [rn, an] = r(L(g?.gap, "0px")), [on, sn] = r(He(g?.fontFamily)), [cn, ln] = r(L(g?.fontSize, "16px")), [un, dn] = r(Ne(g?.fontWeight)), [fn, pn] = r(Ue(g?.lineHeight)), [mn, hn] = r(We(g?.letterSpacing)), [gn, _n] = r(Ge(g?.textAlign)), [vn, yn] = r(R(g?.color, "#ffffff")), [J, bn] = r(g?.backgroundColor && g.backgroundColor !== "transparent" ? R(g.backgroundColor, "#000000") : "transparent"), [Y, xn] = r(Ke(g?.borderWidth)), [Sn, Cn] = r(R(g?.borderColor, "#27272a")), [wn, Tn] = r(Fe(g?.borderRadius)), [En, Dn] = r(qe(g?.boxShadow)), [On, kn] = r(Pe(g?.opacity)), [An, jn] = r(Xe(g?.objectFit)), [Mn, Nn] = r(Je(g?.position)), [Pn, Fn] = r(Ye(g?.overflow)), [In, Ln] = r(String(g?.translateX ?? 0)), [Rn, zn] = r(String(g?.translateY ?? 0)), [Bn, Vn] = r(String(g?.scale ?? 100)), [Hn, Un] = r(String(g?.rotate ?? 0)), Wn = [
		e ?? "",
		h ?? "",
		g?.display ?? "",
		g?.flexDirection ?? "",
		g?.flexWrap ?? "",
		g?.alignItems ?? "",
		g?.justifyContent ?? "",
		g?.gridColumns ?? "",
		g?.fontFamily ?? "",
		g?.fontSize ?? "",
		g?.fontWeight ?? "",
		g?.lineHeight ?? "",
		g?.letterSpacing ?? "",
		g?.textAlign ?? "",
		g?.color ?? "",
		g?.backgroundColor ?? "",
		g?.padding ?? "",
		g?.paddingX ?? "",
		g?.paddingY ?? "",
		g?.margin ?? "",
		g?.marginX ?? "",
		g?.marginY ?? "",
		g?.gap ?? "",
		g?.borderRadius ?? "",
		g?.borderWidth ?? "",
		g?.borderStyle ?? "",
		g?.borderColor ?? "",
		g?.mixBlendMode ?? "",
		g?.boxShadow ?? "",
		g?.opacity ?? "",
		g?.width ?? "",
		g?.height ?? "",
		g?.position ?? "",
		g?.overflow ?? "",
		g?.objectFit ?? "",
		g?.translateX ?? 0,
		g?.translateY ?? 0,
		g?.scale ?? 100,
		g?.rotate ?? 0,
		g?.flipX ? "1" : "0",
		g?.flipY ? "1" : "0",
		g?.filterBrightness ?? 0,
		g?.filterContrast ?? 0,
		g?.filterSaturation ?? 0,
		g?.filterBlur ?? 0
	].join("|"), [Gn, Kn] = r(Wn), [qn, Jn] = r(e);
	if (Wn !== Gn) {
		let t = e !== qn;
		Kn(Wn), Jn(e), kt(h ?? ""), At(Ie(g?.display)), Mt(Le(g?.flexDirection)), Pt(Re(g?.flexWrap)), It(ze(g?.alignItems)), Rt(Be(g?.justifyContent)), Bt(Ve(g?.gridColumns)), Ht(Me(g?.width)), Wt(Me(g?.height));
		let n = L(g?.paddingY ?? g?.padding, "0px"), r = L(g?.paddingX ?? g?.padding, "0px"), i = L(g?.marginY ?? g?.margin, "0px"), a = L(g?.marginX ?? g?.margin, "0px");
		Kt(n), Jt(r), Xt(n), Qt(i), en(a), nn(i), he(!!g?.flipX), ge(!!g?.flipY), Ze(g?.filterBrightness ?? 0), rt(g?.filterContrast ?? 0), at(g?.filterSaturation ?? 0), st(g?.filterBlur ?? 0), lt(g?.borderStyle === "dashed" ? "dashed" : g?.borderStyle === "dotted" ? "dotted" : "solid"), dt(g?.mixBlendMode === "multiply" || g?.mixBlendMode === "screen" || g?.mixBlendMode === "overlay" ? g.mixBlendMode : "normal"), t && (Dt(r !== n || a !== i), _e(!!ne || _?.toLowerCase() === "img"), yt(!1)), an(L(g?.gap, "0px")), sn(He(g?.fontFamily)), ln(L(g?.fontSize, "16px")), dn(Ne(g?.fontWeight)), pn(Ue(g?.lineHeight)), hn(We(g?.letterSpacing)), _n(Ge(g?.textAlign)), yn(R(g?.color, "#ffffff")), bn(g?.backgroundColor && g.backgroundColor !== "transparent" ? R(g.backgroundColor, "#000000") : "transparent"), xn(Ke(g?.borderWidth)), Cn(R(g?.borderColor, "#27272a")), Tn(Fe(g?.borderRadius)), Dn(qe(g?.boxShadow)), kn(Pe(g?.opacity)), jn(Xe(g?.objectFit)), Nn(Je(g?.position)), Fn(Ye(g?.overflow)), Ln(String(g?.translateX ?? 0)), zn(String(g?.translateY ?? 0)), Vn(String(g?.scale ?? 100)), Un(String(g?.rotate ?? 0));
	}
	let X = ye(), Z = (e, t, n) => {
		ue ? ue(e, t) : n?.();
	}, Yn = (e, t, n, r) => {
		let i = Math.round(z(e) ?? 0), a = Math.round(z(t) ?? 0), o = Math.round(z(n) ?? 100), s = Math.round(z(r) ?? 0);
		Ln(String(i)), zn(String(a)), Vn(String(o)), Un(String(s));
		let c = Qe(i, a, o, s);
		Z({ transform: c ?? "" }, c ? `transform -> ${c}` : "reset transform");
	}, Xn = !!(e || m || p), Q = !!(b && e === "[data-sandbox-artboard=\"true\"]"), $ = !Q && $e(p, h, _), Zn = !Q && (_?.toLowerCase() === "img" || !!ne || et(p, _)), Qn = !b || !$ && p !== "Circle" && p !== "Line", $n = J !== "transparent" || Y !== "0px" || ct !== "solid" || ut !== "normal" || wn !== "0px" || En !== "none" || On !== "100", er = ve !== 0 || nt !== 0 || it !== 0 || ot !== 0, tr = Number(In) !== 0 || Number(Rn) !== 0 || Number(Bn) !== 100 || Number(Hn) !== 0 || Mn !== "relative" || Pn !== "visible", nr = Gt !== "0px" || qt !== "0px" || Yt !== "0px" || Zt !== "0px" || $t !== "0px" || tn !== "0px", rr = q === "flex" ? `Flex · ${jt === "column" ? "Col" : "Row"}` : q === "grid" ? `Grid · ${zt}c` : "Block";
	return /* @__PURE__ */ u("aside", {
		"data-sandbox-design-bar": !0,
		"aria-label": "Design inspector",
		className: "flex w-full shrink-0 flex-col overflow-hidden bg-transparent text-xs",
		children: [
			/* @__PURE__ */ u("div", {
				className: "flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3",
				children: [/* @__PURE__ */ u("div", {
					role: "tablist",
					"aria-label": "Inspector tabs",
					className: "inline-flex items-center gap-1",
					children: [/* @__PURE__ */ c("button", {
						type: "button",
						role: "tab",
						"aria-selected": mt === "properties",
						onClick: () => ht("properties"),
						className: U(mt === "properties", "inline-flex h-6 items-center px-2 text-2xs font-medium"),
						children: "Style"
					}), /* @__PURE__ */ u("button", {
						type: "button",
						role: "tab",
						"aria-selected": mt === "changes",
						onClick: () => ht("changes"),
						className: U(mt === "changes", "inline-flex h-6 items-center gap-1.5 px-2 text-2xs font-medium"),
						children: [
							/* @__PURE__ */ c("span", { children: "Changes" }),
							X.length > 0 ? /* @__PURE__ */ c("span", {
								className: "rounded-full bg-primary/15 px-1.5 text-3xs font-medium tabular-nums text-primary",
								children: X.length
							}) : null,
							K.length > 0 ? /* @__PURE__ */ c("span", {
								"data-sandbox-design-tab-issues": !0,
								className: "rounded-full bg-destructive/15 px-1.5 text-3xs font-medium tabular-nums text-destructive",
								children: K.length
							}) : null
						]
					})]
				}), /* @__PURE__ */ c("button", {
					type: "button",
					onClick: le,
					"aria-pressed": S,
					"aria-label": S ? "Picking element on canvas" : "Select element on canvas",
					className: `inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-2xs font-medium transition-colors ${S ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"}`,
					children: /* @__PURE__ */ c("span", { children: S ? "Picking…" : "Select" })
				})]
			}),
			oe ? /* @__PURE__ */ u("div", {
				role: "alert",
				"data-sandbox-design-save-error": !0,
				className: "flex items-start justify-between gap-2 border-b border-warning/30 bg-warning-surface px-3 py-2 text-2xs leading-snug text-warning-foreground",
				children: [/* @__PURE__ */ c("span", {
					className: "min-w-0 break-words",
					children: oe
				}), se ? /* @__PURE__ */ c("button", {
					type: "button",
					onClick: se,
					"aria-label": "Dismiss save warning",
					className: "shrink-0 cursor-pointer rounded px-1 text-2xs font-medium opacity-75 transition-opacity hover:opacity-100",
					children: "×"
				}) : null]
			}) : null,
			/* @__PURE__ */ c("div", {
				className: "flex flex-1 flex-col overflow-y-auto",
				children: mt === "properties" ? Xn ? /* @__PURE__ */ u(d, { children: [
					/* @__PURE__ */ u("div", {
						className: "flex flex-col gap-2 border-b border-border/50 px-3 py-2.5",
						children: [
							/* @__PURE__ */ u("div", {
								className: "flex items-center justify-between gap-1.5",
								children: [/* @__PURE__ */ u("div", {
									className: "flex min-w-0 items-center gap-1.5",
									children: [
										/* @__PURE__ */ c("span", {
											className: "truncate text-2xs font-medium text-foreground",
											children: m || p
										}),
										ee ? /* @__PURE__ */ u("span", {
											className: "shrink-0 rounded bg-muted/50 px-1.5 py-0.5 font-mono text-3xs text-primary",
											children: [
												"<",
												ee,
												">"
											]
										}) : null,
										y ? /* @__PURE__ */ c("span", {
											className: "shrink-0 rounded bg-warning-surface px-1 py-0.5 text-3xs font-medium text-warning-foreground",
											children: "Hidden"
										}) : null,
										v ? /* @__PURE__ */ c("span", {
											className: "shrink-0 rounded bg-muted/60 px-1 py-0.5 text-3xs font-medium text-muted-foreground",
											children: "Locked"
										}) : null
									]
								}), Q ? null : /* @__PURE__ */ u("div", {
									className: "flex shrink-0 items-center gap-0.5",
									children: [
										E ? /* @__PURE__ */ c("button", {
											type: "button",
											onClick: E,
											"aria-label": "Select parent element",
											className: U(!1, "inline-flex h-6 items-center px-1.5 text-3xs font-medium"),
											children: "Parent"
										}) : null,
										/* @__PURE__ */ c("button", {
											type: "button",
											onClick: () => fe?.("up"),
											"aria-label": "Move block up",
											className: U(!1, "flex size-6 items-center justify-center text-2xs"),
											children: "↑"
										}),
										/* @__PURE__ */ c("button", {
											type: "button",
											onClick: () => fe?.("down"),
											"aria-label": "Move block down",
											className: U(!1, "flex size-6 items-center justify-center text-2xs"),
											children: "↓"
										})
									]
								})]
							}),
							!b && f ? /* @__PURE__ */ u("div", {
								className: "truncate font-mono text-3xs text-muted-foreground/80",
								children: [
									f.file.split(/[\\/]/).pop(),
									":",
									f.line
								]
							}) : null,
							!b && te ? (() => {
								let e = te.trim().split(/\s+/).filter(Boolean);
								if (e.length === 0) return null;
								let t = vt ? e : e.slice(0, 8), n = e.length - t.length;
								return /* @__PURE__ */ u("div", {
									"data-sandbox-class-pills": !0,
									className: "flex flex-wrap items-center gap-1",
									children: [t.map((e) => /* @__PURE__ */ u("span", {
										className: "inline-flex max-w-full items-center gap-0.5 rounded bg-muted/45 px-1.5 py-0.5 font-mono text-3xs text-foreground/85",
										children: [/* @__PURE__ */ c("span", {
											className: "truncate",
											children: e
										}), de ? /* @__PURE__ */ c("button", {
											type: "button",
											"aria-label": `Remove class ${e}`,
											onClick: () => de(e),
											className: "ml-0.5 cursor-pointer text-muted-foreground transition-colors hover:text-destructive",
											children: "×"
										}) : null]
									}, e)), n > 0 ? /* @__PURE__ */ u("button", {
										type: "button",
										onClick: () => yt(!0),
										className: "cursor-pointer rounded bg-muted/30 px-1.5 py-0.5 font-mono text-3xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
										children: ["+", n]
									}) : e.length > 8 ? /* @__PURE__ */ c("button", {
										type: "button",
										onClick: () => yt(!1),
										className: "cursor-pointer rounded bg-muted/30 px-1.5 py-0.5 font-mono text-3xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground",
										children: "Less"
									}) : null]
								});
							})() : null,
							k && !Q ? /* @__PURE__ */ u("div", {
								className: `grid grid-cols-4 gap-0.5 ${V}`,
								children: [
									/* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": v,
										onClick: () => k("lock"),
										className: H(v, "h-6 text-3xs"),
										children: v ? "Unlock" : "Lock"
									}),
									/* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": y,
										onClick: () => k("hide"),
										className: H(y, "h-6 text-3xs"),
										children: y ? "Show" : "Hide"
									}),
									/* @__PURE__ */ c("button", {
										type: "button",
										onClick: () => k("duplicate"),
										className: H(!1, "h-6 text-3xs"),
										children: "Duplicate"
									}),
									/* @__PURE__ */ c("button", {
										type: "button",
										onClick: () => k("delete"),
										className: "h-6 cursor-pointer rounded-sm text-3xs font-medium text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive",
										children: "Delete"
									})
								]
							}) : null
						]
					}),
					Q ? /* @__PURE__ */ u(G, {
						title: "Canvas Background",
						defaultOpen: !0,
						active: J !== "#ffffff",
						children: [
							/* @__PURE__ */ c("div", {
								className: `flex items-center justify-between gap-1 ${tt}`,
								children: /* @__PURE__ */ u("label", {
									className: "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5",
									children: [/* @__PURE__ */ c("input", {
										type: "color",
										"aria-label": "Background fill",
										value: J === "transparent" ? "#ffffff" : J,
										onChange: (e) => {
											let t = e.target.value;
											bn(t), Z({ "background-color": t }, `background -> ${t}`);
										},
										className: "size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
									}), /* @__PURE__ */ c("span", {
										className: "truncate font-mono text-2xs text-foreground",
										children: J === "transparent" ? "#ffffff" : J
									})]
								})
							}),
							/* @__PURE__ */ c("div", {
								className: "grid grid-cols-6 gap-1.5",
								children: [
									"#ffffff",
									"#f8fafc",
									"#f5f0e8",
									"#e0f2fe",
									"#18181b",
									"#0f172a"
								].map((e) => /* @__PURE__ */ c("button", {
									type: "button",
									"aria-label": `Set background ${e}`,
									onClick: () => {
										bn(e), Z({ "background-color": e }, `background -> ${e}`);
									},
									className: `h-6 cursor-pointer rounded-md border transition-transform hover:scale-105 ${J.toLowerCase() === e ? "border-primary ring-1 ring-primary/40" : "border-border/70"}`,
									style: { backgroundColor: e }
								}, e))
							}),
							x ? /* @__PURE__ */ u("div", {
								className: "font-mono text-3xs text-muted-foreground",
								children: [
									x.width,
									" × ",
									x.height,
									" px"
								]
							}) : null
						]
					}) : null,
					!Q && ($ || Zn) ? /* @__PURE__ */ u(G, {
						title: Zn ? "Content & Media" : "Content",
						defaultOpen: !0,
						autoOpen: $ || Zn,
						active: N || P || er,
						children: [$ ? /* @__PURE__ */ c("input", {
							type: "text",
							value: Ot,
							onChange: (e) => kt(e.target.value),
							onBlur: () => {
								let e = Ot.trim();
								e && e !== (h ?? "").trim() && T?.(Ot);
							},
							onKeyDown: (e) => {
								e.key === "Enter" && Ot.trim() && (T?.(Ot), e.currentTarget.blur());
							},
							placeholder: "Edit text…",
							"aria-label": "Inline text edit",
							className: `${tt} w-full placeholder:text-muted-foreground/60`
						}) : null, Zn ? /* @__PURE__ */ u(d, { children: [
							/* @__PURE__ */ c("input", {
								ref: M,
								type: "file",
								accept: "image/*",
								className: "hidden",
								onChange: (e) => {
									let t = e.currentTarget.files?.[0];
									if (e.currentTarget.value = "", !t || !me) return;
									let n = new FileReader();
									n.onload = () => {
										typeof n.result == "string" && me(n.result);
									}, n.readAsDataURL(t);
								}
							}),
							/* @__PURE__ */ u("div", {
								className: "flex items-center gap-1",
								children: [
									me ? /* @__PURE__ */ c("button", {
										type: "button",
										onClick: () => M.current?.click(),
										className: "h-7 flex-1 cursor-pointer rounded-md bg-muted/35 px-2 text-2xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Replace image"
									}) : null,
									/* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": N,
										onClick: () => {
											let e = !N;
											if (he(e), b) {
												Z({ flipX: String(e) }, e ? "flip horizontal" : "reset flip horizontal");
												return;
											}
											let t = [e ? "scaleX(-1)" : "", P ? "scaleY(-1)" : ""].filter(Boolean);
											Z({ transform: t.join(" ") }, e ? "flip horizontal" : "reset flip horizontal");
										},
										className: U(N, "h-7 px-2 text-2xs font-medium"),
										children: "Flip H"
									}),
									/* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": P,
										onClick: () => {
											let e = !P;
											if (ge(e), b) {
												Z({ flipY: String(e) }, e ? "flip vertical" : "reset flip vertical");
												return;
											}
											let t = [N ? "scaleX(-1)" : "", e ? "scaleY(-1)" : ""].filter(Boolean);
											Z({ transform: t.join(" ") }, e ? "flip vertical" : "reset flip vertical");
										},
										className: U(P, "h-7 px-2 text-2xs font-medium"),
										children: "Flip V"
									})
								]
							}),
							b ? /* @__PURE__ */ u("div", {
								"data-sandbox-photo-adjustments": !0,
								className: "flex flex-col gap-1.5 rounded-md bg-muted/20 p-2",
								children: [/* @__PURE__ */ u("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ c("span", {
										className: "text-3xs font-medium text-muted-foreground",
										children: "Adjustments"
									}), er ? /* @__PURE__ */ c("button", {
										type: "button",
										onClick: () => {
											Ze(0), rt(0), at(0), st(0), Z({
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
										value: ve,
										min: -100,
										max: 100,
										onChange: (e) => {
											Ze(e), Z({ filterBrightness: String(e) }, `brightness -> ${e}`);
										}
									},
									{
										id: "filterContrast",
										label: "Contrast",
										value: nt,
										min: -100,
										max: 100,
										onChange: (e) => {
											rt(e), Z({ filterContrast: String(e) }, `contrast -> ${e}`);
										}
									},
									{
										id: "filterSaturation",
										label: "Saturation",
										value: it,
										min: -100,
										max: 100,
										onChange: (e) => {
											at(e), Z({ filterSaturation: String(e) }, `saturation -> ${e}`);
										}
									},
									{
										id: "filterBlur",
										label: "Blur",
										value: ot,
										min: 0,
										max: 100,
										onChange: (e) => {
											st(e), Z({ filterBlur: String(e) }, `blur -> ${e}`);
										}
									}
								].map((e) => /* @__PURE__ */ u("label", {
									className: "flex flex-col gap-0.5",
									children: [/* @__PURE__ */ u("div", {
										className: "flex items-center justify-between text-3xs",
										children: [/* @__PURE__ */ c("span", {
											className: "text-muted-foreground",
											children: e.label
										}), /* @__PURE__ */ c("span", {
											className: "font-mono tabular-nums text-foreground/85",
											children: e.value > 0 && e.min < 0 ? `+${e.value}` : e.value
										})]
									}), /* @__PURE__ */ c("input", {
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
							}) : /* @__PURE__ */ c("div", {
								role: "group",
								"aria-label": "Image object fit",
								className: `grid grid-cols-3 ${V}`,
								children: [
									"cover",
									"contain",
									"fill"
								].map((e) => /* @__PURE__ */ c("button", {
									type: "button",
									"aria-pressed": An === e,
									onClick: () => {
										jn(e), Z({ "object-fit": e }, `object-fit -> ${e}`);
									},
									className: H(An === e, "h-6 capitalize"),
									children: e
								}, e))
							}),
							b && j ? /* @__PURE__ */ u("div", {
								className: "flex flex-col gap-2 pt-1",
								children: [/* @__PURE__ */ c("button", {
									type: "button",
									"data-sandbox-convert-editable-layers": !0,
									onClick: () => j({ cleanPlate: ft }),
									className: "h-7 w-full cursor-pointer rounded-md bg-primary px-2.5 text-2xs font-medium text-primary-foreground transition-colors hover:bg-primary/90",
									children: "Convert to Editable Layers"
								}), /* @__PURE__ */ u("label", {
									className: "flex cursor-pointer items-center gap-1.5 text-3xs text-muted-foreground/80 hover:text-foreground",
									children: [/* @__PURE__ */ c("input", {
										type: "checkbox",
										checked: ft,
										onChange: (e) => pt(e.currentTarget.checked),
										className: "size-3 rounded border-border accent-primary"
									}), /* @__PURE__ */ c("span", { children: "Separate clean-plate background" })]
								})]
							}) : null
						] }) : null]
					}) : null,
					b ? null : /* @__PURE__ */ u(G, {
						title: "Layout",
						defaultOpen: !$ || q !== "block",
						autoOpen: q !== "block",
						active: q !== "block",
						rightSlot: /* @__PURE__ */ c("span", {
							className: "text-3xs text-muted-foreground/80",
							children: rr
						}),
						children: [/* @__PURE__ */ c("div", {
							role: "group",
							"aria-label": "Display layout",
							className: `grid grid-cols-3 ${V}`,
							children: [
								"block",
								"flex",
								"grid"
							].map((e) => /* @__PURE__ */ c("button", {
								type: "button",
								"aria-pressed": q === e,
								onClick: () => {
									At(e), e === "grid" ? Z({
										display: "grid",
										"grid-template-columns": `repeat(${zt}, minmax(0, 1fr))`
									}, `grid-cols -> ${zt} cols`) : Z({ display: e }, `display -> ${e}`);
								},
								className: H(q === e, "h-6 capitalize"),
								children: e
							}, e))
						}), q === "flex" ? /* @__PURE__ */ u("div", {
							className: "flex flex-col gap-1.5",
							children: [/* @__PURE__ */ u("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ c("div", {
									className: `inline-flex h-7 items-center ${V}`,
									children: [{
										value: "row",
										label: "Row →"
									}, {
										value: "column",
										label: "Col ↓"
									}].map((e) => /* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": jt === e.value,
										onClick: () => {
											Mt(e.value), Z({
												display: "flex",
												"flex-direction": e.value
											}, `flex-direction -> ${e.value}`);
										},
										className: H(jt === e.value, "h-6 flex-1 text-3xs"),
										children: e.label
									}, e.value))
								}), /* @__PURE__ */ c(W, {
									axis: "Gap",
									ariaLabel: "Gap",
									value: rn,
									range: I,
									onCommit: (e) => {
										an(e), Z({ gap: e }, `gap -> ${e}`, () => w?.(A.Gap, `[${e}]`));
									}
								})]
							}), /* @__PURE__ */ u("div", {
								className: "grid grid-cols-3 gap-1",
								children: [
									/* @__PURE__ */ u("select", {
										"aria-label": "Align items",
										value: Ft,
										onChange: (e) => {
											let t = e.target.value;
											It(t), Z({ "align-items": t }, `align -> ${t}`);
										},
										className: `${B} px-1.5 text-3xs`,
										children: [
											/* @__PURE__ */ c("option", {
												value: "flex-start",
												children: "Align: Start"
											}),
											/* @__PURE__ */ c("option", {
												value: "center",
												children: "Align: Center"
											}),
											/* @__PURE__ */ c("option", {
												value: "flex-end",
												children: "Align: End"
											}),
											/* @__PURE__ */ c("option", {
												value: "stretch",
												children: "Align: Stretch"
											})
										]
									}),
									/* @__PURE__ */ u("select", {
										"aria-label": "Justify content",
										value: Lt,
										onChange: (e) => {
											let t = e.target.value;
											Rt(t), Z({ "justify-content": t }, `justify -> ${t}`);
										},
										className: `${B} px-1.5 text-3xs`,
										children: [
											/* @__PURE__ */ c("option", {
												value: "flex-start",
												children: "Pack: Start"
											}),
											/* @__PURE__ */ c("option", {
												value: "center",
												children: "Pack: Center"
											}),
											/* @__PURE__ */ c("option", {
												value: "space-between",
												children: "Pack: Spread"
											}),
											/* @__PURE__ */ c("option", {
												value: "flex-end",
												children: "Pack: End"
											})
										]
									}),
									/* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": Nt === "wrap",
										onClick: () => {
											let e = Nt === "wrap" ? "nowrap" : "wrap";
											Pt(e), Z({ "flex-wrap": e }, `flex-wrap -> ${e}`);
										},
										className: U(Nt === "wrap", "h-7 px-1.5 text-3xs font-medium"),
										children: Nt === "wrap" ? "Wrap: On" : "Wrap: Off"
									})
								]
							})]
						}) : q === "grid" ? /* @__PURE__ */ u("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [/* @__PURE__ */ c("div", {
								role: "group",
								"aria-label": "Grid columns",
								className: `inline-flex h-7 items-center ${V}`,
								children: [
									"1",
									"2",
									"3",
									"4"
								].map((e) => /* @__PURE__ */ u("button", {
									type: "button",
									"aria-pressed": zt === e,
									onClick: () => {
										Bt(e), Z({
											display: "grid",
											"grid-template-columns": `repeat(${e}, minmax(0, 1fr))`
										}, `grid-cols -> ${e} cols`);
									},
									className: H(zt === e, "h-6 flex-1 text-3xs"),
									children: [e, "c"]
								}, e))
							}), /* @__PURE__ */ c(W, {
								axis: "Gap",
								ariaLabel: "Gap",
								value: rn,
								range: I,
								onCommit: (e) => {
									an(e), Z({ gap: e }, `gap -> ${e}`, () => w?.(A.Gap, `[${e}]`));
								}
							})]
						}) : null]
					}),
					Q ? null : /* @__PURE__ */ c(G, {
						title: b ? "Dimensions" : "Size & Space",
						defaultOpen: !0,
						active: !b && nr,
						rightSlot: b ? /* @__PURE__ */ c("button", {
							type: "button",
							"aria-pressed": F,
							"aria-label": F ? "Unlock aspect ratio" : "Lock aspect ratio",
							onClick: () => _e((e) => !e),
							className: U(F, "px-1.5 py-0.5 text-3xs font-medium"),
							children: F ? "Ratio: Locked" : "Ratio: Free"
						}) : /* @__PURE__ */ c("button", {
							type: "button",
							onClick: () => Dt((e) => !e),
							className: U(Et, "px-1.5 py-0.5 text-3xs"),
							children: Et ? "All sides" : "Split X/Y"
						}),
						children: /* @__PURE__ */ u("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [
								/* @__PURE__ */ c(W, {
									axis: "W",
									ariaLabel: "Width",
									value: Vt,
									range: I,
									...b ? {} : { keywords: [
										"auto",
										"100%",
										"50%",
										"fit-content"
									] },
									onCommit: (e) => {
										let t = z(e), n = z(Vt), r = z(Ut);
										if (Ht(e), b && F && t && t > 0 && n && n > 0 && r && r > 0) {
											let i = `${Math.max(1, Math.round(t / n * r))}px`;
											Wt(i), Z({
												width: e,
												height: i
											}, `size -> ${e} × ${i}`);
										} else Z({ width: e }, `width -> ${e}`, () => w?.(A.Class, `w-[${e}]`));
									}
								}),
								/* @__PURE__ */ c(W, {
									axis: "H",
									ariaLabel: "Height",
									value: Ut,
									range: I,
									...b ? {} : { keywords: [
										"auto",
										"100%",
										"fit-content"
									] },
									onCommit: (e) => {
										let t = z(e), n = z(Vt), r = z(Ut);
										if (Wt(e), b && F && t && t > 0 && n && n > 0 && r && r > 0) {
											let i = `${Math.max(1, Math.round(t / r * n))}px`;
											Ht(i), Z({
												width: i,
												height: e
											}, `size -> ${i} × ${e}`);
										} else Z({ height: e }, `height -> ${e}`, () => w?.(A.Class, `h-[${e}]`));
									}
								}),
								b ? null : Et ? /* @__PURE__ */ u(d, { children: [
									/* @__PURE__ */ c(W, {
										axis: "PX",
										ariaLabel: "Horizontal padding",
										value: qt,
										range: I,
										onCommit: (e) => {
											Jt(e), Z({ "padding-inline": e }, `padding-x -> ${e}`);
										}
									}),
									/* @__PURE__ */ c(W, {
										axis: "PY",
										ariaLabel: "Vertical padding",
										value: Yt,
										range: I,
										onCommit: (e) => {
											Xt(e), Z({ "padding-block": e }, `padding-y -> ${e}`);
										}
									}),
									/* @__PURE__ */ c(W, {
										axis: "MX",
										ariaLabel: "Horizontal margin",
										value: $t,
										range: Ee,
										onCommit: (e) => {
											en(e), Z({ "margin-inline": e }, `margin-x -> ${e}`);
										}
									}),
									/* @__PURE__ */ c(W, {
										axis: "MY",
										ariaLabel: "Vertical margin",
										value: tn,
										range: Ee,
										onCommit: (e) => {
											nn(e), Z({ "margin-block": e }, `margin-y -> ${e}`);
										}
									})
								] }) : /* @__PURE__ */ u(d, { children: [/* @__PURE__ */ c(W, {
									axis: "Pad",
									ariaLabel: "Padding",
									value: Gt,
									range: I,
									onCommit: (e) => {
										Kt(e), Jt(e), Xt(e), Z({ padding: e }, `padding -> ${e}`, () => w?.(A.Padding, `[${e}]`));
									}
								}), /* @__PURE__ */ c(W, {
									axis: "Mar",
									ariaLabel: "Margin",
									value: Zt,
									range: Ee,
									onCommit: (e) => {
										Qt(e), en(e), nn(e), Z({ margin: e }, `margin -> ${e}`, () => w?.(A.Margin, `[${e}]`));
									}
								})] })
							]
						})
					}),
					!Q && (!b || !Zn && $) ? /* @__PURE__ */ u(G, {
						title: "Typography",
						defaultOpen: $,
						autoOpen: $,
						active: !!on || gn !== "left",
						children: [
							/* @__PURE__ */ c("select", {
								"aria-label": "Font family",
								value: on,
								onChange: (e) => {
									let t = e.target.value;
									sn(t);
									let n = xe.find((e) => e.value === t)?.label ?? "Default";
									Z({ "font-family": t }, `font-family -> ${n}`);
								},
								className: B,
								children: xe.map((e) => /* @__PURE__ */ u("option", {
									value: e.value,
									children: ["Font: ", e.label]
								}, e.label))
							}),
							/* @__PURE__ */ u("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ c(W, {
										axis: "Size",
										ariaLabel: "Font size",
										value: cn,
										range: De,
										onCommit: (e) => {
											ln(e), Z({ "font-size": e }, `font-size -> ${e}`, () => w?.(A.FontSize, `[${e}]`));
										}
									}),
									/* @__PURE__ */ c("select", {
										"aria-label": "Font weight",
										value: un,
										onChange: (e) => {
											let t = e.target.value;
											dn(t), Z({ "font-weight": t }, `font-weight -> ${t}`, () => w?.(A.FontWeight, `[${t}]`));
										},
										className: B,
										children: Se.map((e) => /* @__PURE__ */ c("option", {
											value: e.value,
											children: e.label
										}, e.value))
									}),
									/* @__PURE__ */ c("select", {
										"aria-label": "Line height",
										value: fn,
										onChange: (e) => {
											let t = e.target.value;
											pn(t), Z({ "line-height": t }, `line-height -> ${t}`);
										},
										className: B,
										children: Ce.map((e) => /* @__PURE__ */ u("option", {
											value: e,
											children: ["Line: ", e]
										}, e))
									}),
									/* @__PURE__ */ c("select", {
										"aria-label": "Letter spacing",
										value: mn,
										onChange: (e) => {
											let t = e.target.value;
											hn(t), Z({ "letter-spacing": t }, `letter-spacing -> ${t}`);
										},
										className: B,
										children: we.map((e) => /* @__PURE__ */ u("option", {
											value: e.value,
											children: ["Track: ", e.label]
										}, e.value))
									})
								]
							}),
							/* @__PURE__ */ u("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ u("label", {
									className: `flex cursor-pointer items-center gap-1.5 ${tt}`,
									children: [/* @__PURE__ */ c("input", {
										type: "color",
										"aria-label": "Text color",
										value: vn,
										onChange: (e) => {
											let t = e.target.value;
											yn(t), Z({ color: t }, `color -> ${t}`);
										},
										className: "size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0"
									}), /* @__PURE__ */ c("span", {
										className: "truncate font-mono text-2xs text-foreground",
										children: vn
									})]
								}), /* @__PURE__ */ c("div", {
									role: "group",
									"aria-label": "Text alignment",
									className: `grid h-7 grid-cols-3 ${V}`,
									children: [
										"left",
										"center",
										"right"
									].map((e) => /* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": gn === e,
										onClick: () => {
											_n(e), Z({ "text-align": e }, `text-align -> ${e}`);
										},
										className: H(gn === e, "uppercase text-3xs"),
										children: e[0]
									}, e))
								})]
							})
						]
					}) : null,
					Q ? null : /* @__PURE__ */ u(G, {
						title: "Appearance",
						defaultOpen: !0,
						active: $n,
						children: [
							/* @__PURE__ */ u("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ u("div", {
										className: `flex items-center justify-between gap-1 ${tt}`,
										children: [/* @__PURE__ */ u("label", {
											className: "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5",
											children: [/* @__PURE__ */ c("input", {
												type: "color",
												"aria-label": "Background fill",
												value: J === "transparent" ? "#000000" : J,
												onChange: (e) => {
													let t = e.target.value;
													bn(t), Z({ "background-color": t }, `fill -> ${t}`);
												},
												className: `size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-opacity ${J === "transparent" ? "opacity-35" : ""}`
											}), /* @__PURE__ */ c("span", {
												className: "truncate font-mono text-2xs text-foreground",
												children: J === "transparent" ? "No fill" : J
											})]
										}), J === "transparent" ? null : /* @__PURE__ */ c("button", {
											type: "button",
											"aria-label": "Clear fill",
											onClick: () => {
												bn("transparent"), Z({ "background-color": "transparent" }, "clear fill");
											},
											className: "cursor-pointer text-2xs text-muted-foreground transition-colors hover:text-foreground",
											children: "×"
										})]
									}),
									/* @__PURE__ */ c(W, {
										axis: "Op%",
										ariaLabel: "Opacity",
										value: `${On}%`,
										unit: "%",
										range: ke,
										onCommit: (e) => {
											let t = Math.min(100, Math.max(0, Math.round(z(e) ?? 100)));
											kn(String(t)), Z({ opacity: String(Number((t / 100).toFixed(2))) }, `opacity -> ${t}%`);
										}
									}),
									/* @__PURE__ */ u("div", {
										className: `flex items-center gap-1.5 ${tt}`,
										children: [/* @__PURE__ */ c("input", {
											type: "color",
											"aria-label": "Border color",
											value: Sn,
											onChange: (e) => {
												let t = e.target.value;
												Cn(t);
												let n = Y === "0px" ? "1px" : Y;
												Y === "0px" && xn("1px"), Z({
													"border-width": n,
													"border-style": ct,
													"border-color": t
												}, `border-color -> ${t}`);
											},
											className: `size-3.5 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-opacity ${Y === "0px" ? "opacity-35" : ""}`
										}), /* @__PURE__ */ u("select", {
											"aria-label": "Border width",
											value: Y,
											onChange: (e) => {
												let t = e.target.value;
												xn(t), Z(t === "0px" ? { "border-width": "0px" } : {
													"border-width": t,
													"border-style": ct,
													"border-color": Sn
												}, `border-width -> ${t}`);
											},
											className: "min-w-0 flex-1 cursor-pointer bg-transparent text-2xs text-foreground outline-none",
											children: [
												/* @__PURE__ */ c("option", {
													value: "0px",
													children: "No border"
												}),
												/* @__PURE__ */ c("option", {
													value: "1px",
													children: "1px"
												}),
												/* @__PURE__ */ c("option", {
													value: "2px",
													children: "2px"
												}),
												/* @__PURE__ */ c("option", {
													value: "4px",
													children: "4px"
												}),
												/* @__PURE__ */ c("option", {
													value: "6px",
													children: "6px"
												}),
												/* @__PURE__ */ c("option", {
													value: "8px",
													children: "8px"
												})
											]
										})]
									}),
									Qn ? /* @__PURE__ */ c(W, {
										axis: "Rad",
										ariaLabel: "Border radius",
										value: wn,
										range: Oe,
										onCommit: (e) => {
											Tn(e), Z({ "border-radius": e }, `radius -> ${e}`, () => w?.(A.Radius, `[${e}]`));
										}
									}) : null
								]
							}),
							/* @__PURE__ */ u("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ c("div", {
									role: "group",
									"aria-label": "Stroke style",
									className: `grid h-7 grid-cols-3 ${V}`,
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
									].map((e) => /* @__PURE__ */ c("button", {
										type: "button",
										"aria-pressed": ct === e.id,
										onClick: () => {
											lt(e.id), Z({ "border-style": e.id }, `stroke-style -> ${e.id}`);
										},
										className: H(ct === e.id, "text-3xs"),
										children: e.label
									}, e.id))
								}), /* @__PURE__ */ u("select", {
									"aria-label": "Blend mode",
									value: ut,
									onChange: (e) => {
										let t = e.target.value;
										dt(t), Z({ "mix-blend-mode": t }, `blend-mode -> ${t}`);
									},
									className: B,
									children: [
										/* @__PURE__ */ c("option", {
											value: "normal",
											children: "Blend: Normal"
										}),
										/* @__PURE__ */ c("option", {
											value: "multiply",
											children: "Blend: Multiply"
										}),
										/* @__PURE__ */ c("option", {
											value: "screen",
											children: "Blend: Screen"
										}),
										/* @__PURE__ */ c("option", {
											value: "overlay",
											children: "Blend: Overlay"
										})
									]
								})]
							}),
							/* @__PURE__ */ c("div", {
								role: "group",
								"aria-label": "Shadow preset",
								className: `grid grid-cols-4 ${V}`,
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
								].map((e) => /* @__PURE__ */ c("button", {
									type: "button",
									"aria-pressed": En === e.id,
									onClick: () => {
										Dn(e.id), Z({ "box-shadow": Te[e.id] }, `shadow -> ${e.id}`);
									},
									className: H(En === e.id, "h-6 text-3xs"),
									children: e.label
								}, e.id))
							})
						]
					}),
					Q ? null : /* @__PURE__ */ u(G, {
						title: b ? "Transform" : "Position & Transform",
						defaultOpen: b || tr,
						autoOpen: tr,
						active: tr,
						rightSlot: tr ? /* @__PURE__ */ c("button", {
							type: "button",
							"data-sandbox-reset-xy": !0,
							onClick: () => {
								Ln("0"), zn("0"), Vn("100"), Un("0"), Nn("relative"), Fn("visible"), Z(b ? { transform: "" } : {
									transform: "",
									position: "relative",
									overflow: "visible"
								}, "reset position");
							},
							className: "cursor-pointer rounded-md px-1.5 py-0.5 text-3xs font-medium text-primary transition-colors hover:bg-primary/10",
							children: "Reset"
						}) : null,
						children: [
							b && D ? /* @__PURE__ */ u("div", {
								className: "flex flex-col gap-1.5",
								children: [
									/* @__PURE__ */ c("div", {
										role: "group",
										"aria-label": "Align layers",
										"data-sandbox-align-bar": !0,
										className: `grid grid-cols-6 gap-0.5 ${V}`,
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
										].map((e) => /* @__PURE__ */ c("button", {
											type: "button",
											"aria-label": e.title,
											onClick: () => D(e.id),
											className: H(!1, "h-6 text-2xs"),
											children: e.label
										}, e.id))
									}),
									re && O ? /* @__PURE__ */ c("button", {
										type: "button",
										onClick: O,
										className: "h-6 w-full cursor-pointer rounded-md bg-muted/35 px-2 text-3xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Group Layers (⌘G)"
									}) : null,
									ie && pe ? /* @__PURE__ */ c("button", {
										type: "button",
										onClick: pe,
										className: "h-6 w-full cursor-pointer rounded-md bg-muted/35 px-2 text-3xs font-medium text-foreground transition-colors hover:bg-accent/60",
										children: "Ungroup Layers (⇧⌘G)"
									}) : null
								]
							}) : null,
							b ? null : /* @__PURE__ */ c("div", {
								role: "group",
								"aria-label": "Position mode",
								className: `grid grid-cols-3 ${V}`,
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
								].map((e) => /* @__PURE__ */ c("button", {
									type: "button",
									"aria-pressed": Mn === e.value,
									onClick: () => {
										Nn(e.value), Z({ position: e.value }, `position -> ${e.value}`);
									},
									className: H(Mn === e.value, "h-6 text-3xs"),
									children: e.label
								}, e.value))
							}),
							/* @__PURE__ */ u("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [
									/* @__PURE__ */ c(W, {
										axis: "X",
										ariaLabel: "Offset X (px)",
										value: `${In}px`,
										range: Ee,
										onCommit: (e) => Yn(String(z(e) ?? 0), Rn, Bn, Hn)
									}),
									/* @__PURE__ */ c(W, {
										axis: "Y",
										ariaLabel: "Offset Y (px)",
										value: `${Rn}px`,
										range: Ee,
										onCommit: (e) => Yn(In, String(z(e) ?? 0), Bn, Hn)
									}),
									/* @__PURE__ */ c(W, {
										axis: "Sc%",
										ariaLabel: "Scale (%)",
										value: `${Bn}%`,
										unit: "%",
										range: Ae,
										onCommit: (e) => Yn(In, Rn, String(z(e) ?? 100), Hn)
									}),
									/* @__PURE__ */ c(W, {
										axis: "Rot",
										ariaLabel: "Rotate (deg)",
										value: `${Hn}deg`,
										unit: "deg",
										range: je,
										onCommit: (e) => Yn(In, Rn, Bn, String(z(e) ?? 0))
									})
								]
							}),
							b ? null : /* @__PURE__ */ u("div", {
								className: "flex h-7 items-center justify-between px-0.5 text-2xs",
								children: [/* @__PURE__ */ c("span", {
									className: "text-3xs text-muted-foreground/80",
									children: "Clip overflow"
								}), /* @__PURE__ */ c("button", {
									type: "button",
									"aria-pressed": Pn === "hidden",
									onClick: () => {
										let e = Pn === "hidden" ? "visible" : "hidden";
										Fn(e), Z({ overflow: e }, `overflow -> ${e}`);
									},
									className: U(Pn === "hidden", "h-6 px-2 text-3xs font-medium"),
									children: Pn === "hidden" ? "Hidden" : "Visible"
								})]
							})
						]
					})
				] }) : b ? /* @__PURE__ */ u("div", {
					className: "flex flex-col gap-1.5 px-3 py-4 text-left",
					children: [
						/* @__PURE__ */ c("div", {
							className: "text-2xs font-medium text-foreground",
							children: "Canvas Properties"
						}),
						x ? /* @__PURE__ */ u("div", {
							className: "font-mono text-2xs text-muted-foreground",
							children: [
								x.width,
								" × ",
								x.height,
								" px"
							]
						}) : null,
						/* @__PURE__ */ c("p", {
							className: "text-2xs leading-relaxed text-muted-foreground/80",
							children: "Select a layer on the artboard, or press T, R, or I to add text, shapes, or images."
						})
					]
				}) : /* @__PURE__ */ c("div", {
					className: "px-3 py-6 text-center text-2xs leading-relaxed text-muted-foreground/80",
					children: "Click any block on the artboard or in Layers to customize layout, size, text, and style."
				}) : /* @__PURE__ */ u("div", {
					className: "flex flex-col",
					children: [
						/* @__PURE__ */ u("div", {
							"data-sandbox-design-diagnostics": !0,
							className: "flex flex-col border-b border-border/60 bg-background/60",
							children: [/* @__PURE__ */ u("div", {
								className: "flex items-center justify-between gap-1.5 border-b border-border/50 px-3 py-2",
								children: [/* @__PURE__ */ u("span", {
									className: "truncate whitespace-nowrap text-2xs font-medium text-foreground",
									children: [
										"Diagnostics (",
										K.length,
										")"
									]
								}), /* @__PURE__ */ u("div", {
									className: "flex shrink-0 items-center gap-1",
									children: [/* @__PURE__ */ c("button", {
										type: "button",
										"data-sandbox-copy-diagnostics-report": !0,
										onClick: () => {
											let e = l(), n = t({
												diagnostics: K,
												recentEdits: X,
												surface: b ? "Artboard" : "Live Site",
												activeUrl: e.activeUrl,
												workspaceRoot: ae ?? null
											}), r = () => {
												xt(!0), window.setTimeout(() => xt(!1), 1800);
											}, i = () => {
												let e = document.createElement("textarea");
												e.value = n, e.setAttribute("readonly", ""), e.style.position = "fixed", e.style.opacity = "0", document.body.appendChild(e), e.select();
												let t = document.execCommand("copy");
												e.remove(), t && r();
											};
											navigator.clipboard?.writeText ? navigator.clipboard.writeText(n).then(r).catch(i) : i();
										},
										className: U(bt, "whitespace-nowrap px-1.5 py-0.5 text-3xs font-medium"),
										children: bt ? "Copied" : "Copy Report"
									}), K.length > 0 ? /* @__PURE__ */ c("button", {
										type: "button",
										"data-sandbox-clear-diagnostics": !0,
										onClick: () => a(),
										className: U(!1, "whitespace-nowrap px-1.5 py-0.5 text-3xs"),
										children: "Clear"
									}) : null]
								})]
							}), K.length > 0 ? /* @__PURE__ */ c("ul", {
								className: "max-h-60 divide-y divide-border/40 overflow-y-auto text-2xs",
								children: K.map((e) => {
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
									return /* @__PURE__ */ u("li", {
										className: "space-y-1 px-3 py-2",
										children: [
											/* @__PURE__ */ u("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ c("span", {
													className: "truncate font-medium text-foreground",
													children: e.action
												}), /* @__PURE__ */ c("span", {
													className: `shrink-0 rounded px-1.5 py-0.5 text-3xs font-medium ${t[e.status]}`,
													children: n[e.status]
												})]
											}),
											e.targetLabel || e.selector ? /* @__PURE__ */ u("div", {
												className: "truncate font-mono text-3xs text-muted-foreground",
												children: [
													/* @__PURE__ */ c("span", { children: "Target: " }),
													e.targetLabel ? /* @__PURE__ */ c("span", {
														className: "text-foreground/85",
														children: e.targetLabel
													}) : null,
													e.selector ? /* @__PURE__ */ c("span", {
														className: "opacity-75",
														children: e.targetLabel ? ` (${e.selector})` : e.selector
													}) : null
												]
											}) : null,
											r ? /* @__PURE__ */ u("div", {
												className: "truncate font-mono text-3xs text-muted-foreground",
												children: ["File: ", /* @__PURE__ */ c("span", {
													className: "text-foreground/85",
													children: r
												})]
											}) : null,
											/* @__PURE__ */ c("div", {
												className: "break-words text-3xs leading-snug text-muted-foreground",
												children: e.reason
											})
										]
									}, e.id);
								})
							}) : /* @__PURE__ */ c("div", {
								className: "px-3 py-2.5 text-3xs text-muted-foreground/80",
								children: "No issues recorded. Failed, preview-only, or blocked edits appear here with their exact cause."
							})]
						}),
						/* @__PURE__ */ u("div", {
							className: "flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2.5",
							children: [/* @__PURE__ */ u("span", {
								className: "text-2xs font-medium text-muted-foreground",
								children: [
									"Recent Changes (",
									X.length,
									")"
								]
							}), /* @__PURE__ */ u("div", {
								className: "flex items-center gap-1",
								children: [C ? /* @__PURE__ */ c("button", {
									type: "button",
									onClick: C,
									className: U(!1, "px-1.5 py-0.5 text-3xs"),
									children: "Refresh"
								}) : null, X.length > 0 ? /* @__PURE__ */ c("button", {
									type: "button",
									onClick: () => be(),
									className: U(!1, "px-1.5 py-0.5 text-3xs"),
									children: "Clear"
								}) : null]
							})]
						}),
						X.length > 0 ? /* @__PURE__ */ c("ul", {
							className: "divide-y divide-border/40 text-2xs",
							children: X.map((e) => /* @__PURE__ */ u("li", {
								className: "px-3 py-2",
								children: [/* @__PURE__ */ c("div", {
									className: "font-medium text-foreground",
									children: e.summary
								}), /* @__PURE__ */ u("div", {
									className: "mt-0.5 flex items-center justify-between gap-2 font-mono text-3xs text-muted-foreground/80",
									children: [/* @__PURE__ */ u("span", {
										className: "truncate",
										children: [
											e.file.split("/").pop(),
											":",
											e.line
										]
									}), e.technicalSummary ? /* @__PURE__ */ c("span", {
										className: "shrink-0 opacity-75",
										children: e.technicalSummary
									}) : null]
								})]
							}, e.id))
						}) : /* @__PURE__ */ c("div", {
							className: "px-3 py-6 text-center text-2xs leading-relaxed text-muted-foreground/80",
							children: "No changes recorded yet. Your edits save automatically and appear here in plain English."
						}),
						!b && ce ? /* @__PURE__ */ u("div", {
							className: "flex flex-col gap-2 border-t border-border/50 px-3 py-2.5",
							children: [/* @__PURE__ */ u("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ c("span", {
									className: "text-2xs font-medium text-muted-foreground",
									children: "Code Diff"
								}), /* @__PURE__ */ c("button", {
									type: "button",
									onClick: () => _t((e) => !e),
									className: U(gt, "px-1.5 py-0.5 text-3xs font-medium"),
									children: gt ? "Hide code diff" : "Show code diff"
								})]
							}), gt ? /* @__PURE__ */ c("pre", {
								className: "max-h-64 overflow-auto rounded-md bg-muted/35 p-2 font-mono text-3xs leading-relaxed",
								children: (() => {
									let e = 0;
									return ce.split("\n").map((t) => {
										let n = e;
										e += t.length + 1;
										let r = t.startsWith("+") && !t.startsWith("+++") ? "text-success" : t.startsWith("-") && !t.startsWith("---") ? "text-destructive" : t.startsWith("@@") || t.startsWith("diff --git") ? "text-info" : "text-muted-foreground";
										return /* @__PURE__ */ c("span", {
											className: `block whitespace-pre ${r}`,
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
export { rt as DesignInspectorBar, rt as default };
