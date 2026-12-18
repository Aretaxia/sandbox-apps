// \0sandbox-host-external:react
var e = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
e(), e().Component, e().Fragment;
var t = e().Suspense, n = (...t) => e().createContext(...t), r = (...t) => e().lazy(...t), i = (...t) => e().useCallback(...t), a = (...t) => e().useEffect(...t), o = (...t) => e().useRef(...t), s = (...t) => e().useState(...t), c = (...t) => e().useSyncExternalStore(...t), l = {
	status: "idle",
	promptLabel: null,
	baselineDiff: ""
};
function u() {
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
		aiReview: l,
		undoStack: [],
		redoStack: []
	};
}
var d = {
	mode: "code",
	...u()
}, f = 30, p = "sandbox.design.diagnostics.v1";
function m() {
	if (typeof window > "u") return [];
	try {
		let e = window.sessionStorage.getItem(p);
		if (!e) return [];
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => !!(e && typeof e == "object")).slice(0, f) : [];
	} catch {
		return [];
	}
}
function h(e) {
	if (typeof window < "u") try {
		e.length === 0 ? window.sessionStorage.removeItem(p) : window.sessionStorage.setItem(p, JSON.stringify(e));
	} catch {}
}
var g = m(), _ = /* @__PURE__ */ new Set();
function v() {
	if (g.length !== 0) {
		g = [], h(g);
		for (let e of _) e();
	}
}
function y() {
	return c((e) => (_.add(e), () => {
		_.delete(e);
	}), () => g, () => g);
}
function b(e) {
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
var x = /* @__PURE__ */ new Set();
function S(e) {
	for (let t of x) t(e);
}
function C(e) {
	return x.add(e), () => {
		x.delete(e);
	};
}
function w() {
	return d;
}
// \0sandbox-host-external:react/jsx-runtime
var T = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime, E = T().Fragment, D = (...e) => T().jsx(...e), O = (...e) => T().jsxs(...e);
export { c as _, b as a, C as c, n as d, r as f, s as g, o as h, v as i, y as l, a as m, D as n, w as o, i as p, O as r, S as s, E as t, t as u };
