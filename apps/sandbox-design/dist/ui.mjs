// \0sandbox-host-external:react
var e = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
e(), e().Component, e().Fragment, e().Suspense;
var t = (...t) => e().createContext(...t), n = (...t) => e().useEffect(...t), r = (...t) => e().useState(...t), i = (...t) => e().useSyncExternalStore(...t), a = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime;
a().Fragment;
var o = (...e) => a().jsx(...e), s = (...e) => a().jsxs(...e), c = null;
function l(e) {
	c = e;
}
function u() {
	if (!c) throw Error("Design extension SDK is not initialized.");
	return c;
}
function d(...e) {
	return c?.ui?.cn ? c.ui.cn(...e) : e.filter(Boolean).join(" ");
}
typeof navigator < "u" && navigator.userAgent.toLowerCase().includes("electron");
function f({ className: e, variant: t = "outline", size: n = "default", children: r, ...i }) {
	return /* @__PURE__ */ o("button", {
		type: "button",
		className: d("inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50", n === "xs" ? "h-6 px-2 text-xs" : n === "sm" ? "h-7 px-2.5 text-xs" : n === "icon" ? "size-8" : n === "icon-xs" ? "size-6" : "h-8 px-3 text-xs", t === "default" ? "bg-primary text-primary-foreground hover:bg-primary/90" : t === "ghost" ? "hover:bg-accent hover:text-accent-foreground" : t === "secondary" ? "bg-secondary text-secondary-foreground hover:bg-secondary/80" : "border border-border bg-background text-foreground hover:bg-accent", e),
		...i,
		children: r
	});
}
t({
	open: !1,
	setOpen: () => {}
});
function p({ title: e = "Design Mode", onBackToBuild: t }) {
	return /* @__PURE__ */ s("div", {
		className: "flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3",
		children: [/* @__PURE__ */ o("span", {
			className: "text-xs font-semibold text-foreground",
			children: e
		}), /* @__PURE__ */ o("button", {
			type: "button",
			onClick: () => {
				t ? t() : c?.setWorkspaceMode("code");
			},
			className: "cursor-pointer rounded-md border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground",
			children: "Build"
		})]
	});
}
function m() {
	return i((e) => c?.workspace.subscribeScope(e) ?? (() => {}), () => c?.workspace.getActiveScope() ?? {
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
async function h(e, t) {
	if (!c) throw Error("Design extension SDK is not initialized.");
	return await c.http.fetch(e, t);
}
// src/ui/DesignSurfaceOverlay.tsx
var g = {
	hoverBox: null,
	selectedBox: null,
	selectedElement: null,
	tabId: null
}, _ = /* @__PURE__ */ new Set();
function v(e) {
	if (g.tabId !== e) {
		g = {
			...g,
			tabId: e
		};
		for (let e of _) e();
	}
}
function y() {
	return i((e) => (_.add(e), () => _.delete(e)), () => g, () => g);
}
function b({ clientToPage: e, pageToDisplay: t, sendWheel: n }) {
	let r = m(), i = y(), a = (t) => {
		let n = e(t.clientX, t.clientY);
		n && r.threadId && i.tabId && h("/pick", {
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
				g = {
					...g,
					selectedBox: {
						...e.element.rect,
						label: e.element.tagName ?? null
					},
					selectedElement: e.element
				};
				for (let e of _) e();
			}
		}).catch(() => void 0);
	}, c = i.selectedBox ? t(i.selectedBox) : null, l = i.hoverBox ? t(i.hoverBox) : null;
	return /* @__PURE__ */ s("div", {
		onClick: a,
		onWheel: (t) => {
			let r = e(t.clientX, t.clientY);
			r && n(t.deltaX, t.deltaY, r.x, r.y);
		},
		className: "absolute inset-0 cursor-crosshair",
		children: [l ? /* @__PURE__ */ o("div", {
			className: "pointer-events-none absolute border border-primary/60 bg-primary/5",
			style: {
				left: l.left,
				top: l.top,
				width: l.width,
				height: l.height
			}
		}) : null, c ? /* @__PURE__ */ o("div", {
			className: "pointer-events-none absolute border-2 border-primary bg-primary/10",
			style: {
				left: c.left,
				top: c.top,
				width: c.width,
				height: c.height
			},
			children: i.selectedBox?.label ? /* @__PURE__ */ o("span", {
				className: "absolute -top-5 left-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground",
				children: i.selectedBox.label
			}) : null
		}) : null]
	});
}
// src/ui/DesignWorkspaceCanvas.tsx
var x = {
	activeTool: "select",
	layers: [],
	selected: null,
	previewTabId: null,
	previewUrl: null,
	viewport: "desktop"
}, S = /* @__PURE__ */ new Set();
function C() {
	for (let e of S) e();
}
function w(e) {
	x = {
		...x,
		...e
	}, C();
}
function T(e) {
	C();
}
function E() {
	let [, e] = r(0);
	return n(() => {
		let t = () => e((e) => e + 1);
		return S.add(t), () => {
			S.delete(t);
		};
	}, []), x;
}
function D() {
	let e = u(), t = E(), [n, i] = r(t.previewUrl ?? "http://127.0.0.1:5173"), a = () => {
		let e = n.trim();
		if (!e) return;
		let r = /^https?:\/\//i.test(e) ? e : `http://${e}`;
		v(t.previewTabId ?? "liveui-preview"), w({
			previewUrl: r,
			previewTabId: t.previewTabId ?? "liveui-preview"
		});
	}, c = t.viewport === "mobile" ? "390px" : t.viewport === "tablet" ? "820px" : "100%";
	return /* @__PURE__ */ s("div", {
		className: "flex h-full min-h-0 flex-col bg-background",
		children: [/* @__PURE__ */ s("div", {
			className: "flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3",
			children: [/* @__PURE__ */ s("div", {
				className: "flex min-w-0 flex-1 items-center gap-2",
				children: [/* @__PURE__ */ o("span", {
					className: "text-xs font-semibold text-foreground",
					children: "LiveUI"
				}), /* @__PURE__ */ s("form", {
					className: "flex min-w-0 flex-1 max-w-md items-center gap-1.5",
					onSubmit: (e) => {
						e.preventDefault(), a();
					},
					children: [/* @__PURE__ */ o("input", {
						type: "text",
						value: n,
						onChange: (e) => i(e.target.value),
						placeholder: "http://localhost:3000",
						className: "h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2.5 text-xs text-foreground outline-none focus:border-primary"
					}), /* @__PURE__ */ o(f, {
						size: "xs",
						variant: "default",
						type: "submit",
						children: "Inspect"
					})]
				})]
			}), /* @__PURE__ */ s("div", {
				className: "flex items-center gap-1.5",
				children: [[
					"desktop",
					"tablet",
					"mobile"
				].map((e) => /* @__PURE__ */ o(f, {
					size: "xs",
					variant: t.viewport === e ? "secondary" : "ghost",
					onClick: () => w({ viewport: e }),
					children: e[0].toUpperCase() + e.slice(1)
				}, e)), /* @__PURE__ */ o(f, {
					size: "xs",
					variant: "outline",
					onClick: () => e.setWorkspaceMode("code"),
					children: "Back to Chat"
				})]
			})]
		}), t.previewUrl ? /* @__PURE__ */ o("div", {
			className: "relative flex min-h-0 flex-1 items-stretch justify-center overflow-auto bg-muted/20 p-3",
			children: /* @__PURE__ */ s("div", {
				className: "relative h-full overflow-hidden rounded-lg border border-border/70 bg-background shadow-sm transition-[width]",
				style: { width: c },
				children: [/* @__PURE__ */ o("iframe", {
					title: "LiveUI Target",
					src: t.previewUrl,
					className: "h-full w-full border-0 bg-white"
				}), /* @__PURE__ */ o(b, { tabId: t.previewTabId ?? "liveui-preview" })]
			})
		}) : /* @__PURE__ */ s("div", {
			className: "mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 p-6 text-center",
			children: [
				/* @__PURE__ */ o("h1", {
					className: "text-lg font-semibold tracking-tight text-foreground",
					children: "LiveUI Visual Editor"
				}),
				/* @__PURE__ */ s("p", {
					className: "text-xs leading-relaxed text-muted-foreground",
					children: [
						"Enter your running app URL above (e.g. ",
						/* @__PURE__ */ o("code", { children: "http://localhost:3000" }),
						" or",
						" ",
						/* @__PURE__ */ o("code", { children: "http://127.0.0.1:5173" }),
						") to inspect elements, preview responsive viewports, and edit UI visually with your Sandbox AI."
					]
				}),
				/* @__PURE__ */ s(f, {
					size: "sm",
					variant: "default",
					onClick: a,
					children: ["Open ", n]
				})
			]
		})]
	});
}
function O() {
	let e = E();
	return /* @__PURE__ */ s("div", {
		className: "flex h-full min-h-0 flex-col",
		children: [/* @__PURE__ */ o(p, { title: "LiveUI Inspector" }), /* @__PURE__ */ s("div", {
			className: "flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-xs",
			children: [
				/* @__PURE__ */ s("div", {
					className: "rounded-lg border border-border/60 bg-muted/30 p-2.5",
					children: [/* @__PURE__ */ o("div", {
						className: "text-[11px] font-medium text-muted-foreground",
						children: "Target URL"
					}), /* @__PURE__ */ o("div", {
						className: "mt-1 truncate text-xs text-foreground",
						children: e.previewUrl ?? "No site loaded yet"
					})]
				}),
				/* @__PURE__ */ s("div", {
					className: "font-medium text-muted-foreground",
					children: [
						"Layers (",
						e.layers.length,
						")"
					]
				}),
				e.layers.length === 0 ? /* @__PURE__ */ o("p", {
					className: "text-[11px] text-muted-foreground",
					children: "Inspect a running site to browse its live UI layers."
				}) : e.layers.map((e) => /* @__PURE__ */ o("div", {
					className: "truncate rounded px-2 py-1 text-[11px] text-foreground/90",
					children: e.name || e.kind
				}, e.id))
			]
		})]
	});
}
// src/ui.tsx
function k({ sdk: e }) {
	return /* @__PURE__ */ s("div", {
		className: "flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4",
		children: [/* @__PURE__ */ s("div", { children: [/* @__PURE__ */ s("div", {
			className: "flex items-center gap-2 text-sm font-medium text-foreground",
			children: [/* @__PURE__ */ s("svg", {
				"aria-hidden": "true",
				className: "size-4 text-primary",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ o("circle", {
						cx: "13.5",
						cy: "6.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ o("circle", {
						cx: "17.5",
						cy: "10.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ o("circle", {
						cx: "8.5",
						cy: "7.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ o("circle", {
						cx: "6.5",
						cy: "12.5",
						r: ".5",
						fill: "currentColor"
					}),
					/* @__PURE__ */ o("path", { d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" })
				]
			}), /* @__PURE__ */ o("span", { children: "Design Mode" })]
		}), /* @__PURE__ */ o("p", {
			className: "mt-1.5 text-xs text-muted-foreground",
			children: "Sketch interactive UI artboards, inspect layers, and edit live apps visually."
		})] }), /* @__PURE__ */ o("div", {
			className: "mt-4 flex gap-2",
			children: /* @__PURE__ */ o("button", {
				type: "button",
				onClick: () => e.setWorkspaceMode("design"),
				className: "inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent",
				children: "Open Design"
			})
		})]
	});
}
var A = {
	id: "sandbox.design",
	activate(e) {
		l(e);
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
			render: () => /* @__PURE__ */ o(O, {})
		})), t.push(e.registerSlot({
			kind: "main-canvas",
			id: "design",
			label: "LiveUI",
			order: 20,
			render: () => /* @__PURE__ */ o(D, {})
		})), t.push(e.registerSlot({
			kind: "home-card",
			id: "design-launcher",
			label: "LiveUI",
			description: "Inspect and visually edit your live websites and apps like Figma.",
			order: 20,
			render: () => /* @__PURE__ */ o(k, { sdk: e })
		})), t.push(e.registerMentionSource({
			id: "design-artboards",
			fetchItems: async ({ workspaceRoot: e }) => {
				let t = await h(`/assets?${new URLSearchParams({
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
					let r = await h("/artboards/resolve-source", {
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
						T(r.artboard), e.workspace.requestMode("design", { artboard: r.artboard });
						return;
					}
				}
				let r = t.readHtml ? await t.readHtml() : void 0, i = await h("/artboards", {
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
				a?.artboard && (T(a.artboard), e.workspace.requestMode("design", { artboard: a.artboard }));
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
			n?.(), l(null);
			for (let e of t) e();
		};
	}
};
export { A as default };
