// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.React;
t(), t().Component, t().Fragment, t().Suspense;
var n = (...e) => t().useCallback(...e), r = (...e) => t().useEffect(...e), i = (...e) => t().useRef(...e), a = (...e) => t().useState(...e), o = "#version 300 es\nprecision highp float;\n\nlayout(location = 0) in vec2 a_pos;\nlayout(location = 1) in vec2 a_uv;\n\nout vec2 v_uv;\n\nvoid main() {\n  v_uv = a_uv;\n  gl_Position = vec4(a_pos, 0.0, 1.0);\n}\n", s = "#version 300 es\nprecision highp float;\n\nlayout(location = 0) in vec2 a_pos;\nlayout(location = 1) in vec2 a_uv;\n\nuniform vec2 u_canvasSize;\nuniform vec2 u_layerPos;\nuniform vec2 u_layerSize;\nuniform float u_rotation;\nuniform vec2 u_flip;\n\nout vec2 v_layerUv;\nout vec2 v_canvasUv;\n\nvoid main() {\n  // a_pos is in [0, 1] x [0, 1]\n  vec2 local = (a_pos - 0.5) * u_layerSize;\n  float c = cos(u_rotation);\n  float s = sin(u_rotation);\n  vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);\n  vec2 center = u_layerPos + u_layerSize * 0.5;\n  vec2 canvasPx = center + rotated;\n\n  vec2 uv = canvasPx / u_canvasSize;\n  vec2 clip = vec2(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);\n  gl_Position = vec4(clip, 0.0, 1.0);\n\n  vec2 luv = a_uv;\n  if (u_flip.x < 0.0) luv.x = 1.0 - luv.x;\n  if (u_flip.y < 0.0) luv.y = 1.0 - luv.y;\n  v_layerUv = luv;\n  v_canvasUv = vec2(uv.x, 1.0 - uv.y);\n}\n", c = "#version 300 es\nprecision highp float;\n\nin vec2 v_layerUv;\nin vec2 v_canvasUv;\n\nuniform sampler2D u_backdrop;\nuniform sampler2D u_layerTex;\nuniform sampler2D u_maskTex;\nuniform sampler2D u_clipTex;\nuniform int u_hasMask;\nuniform int u_maskInverted;\nuniform int u_hasClip;\nuniform int u_blendMode;\nuniform float u_opacity;\nuniform int u_hasColorOverlay;\nuniform vec4 u_colorOverlay;\n\nout vec4 outColor;\n\n\nfloat lum(vec3 c) {\n  return dot(c, vec3(0.3, 0.59, 0.11));\n}\n\nvec3 clipColor(vec3 c) {\n  float l = lum(c);\n  float n = min(min(c.r, c.g), c.b);\n  float x = max(max(c.r, c.g), c.b);\n  if (n < 0.0) c = l + ((c - l) * l) / max(l - n, 0.0001);\n  if (x > 1.0) c = l + ((c - l) * (1.0 - l)) / max(x - l, 0.0001);\n  return c;\n}\n\nvec3 setLum(vec3 c, float l) {\n  float d = l - lum(c);\n  return clipColor(c + d);\n}\n\nfloat sat(vec3 c) {\n  return max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);\n}\n\nvec3 setSat(vec3 c, float s) {\n  float cmin = min(min(c.r, c.g), c.b);\n  float cmax = max(max(c.r, c.g), c.b);\n  if (cmax > cmin) {\n    return (c - cmin) * (s / (cmax - cmin));\n  }\n  return vec3(0.0);\n}\n\nfloat blendOverlayC(float b, float s) {\n  return b < 0.5 ? (2.0 * b * s) : (1.0 - 2.0 * (1.0 - b) * (1.0 - s));\n}\n\nfloat blendSoftLightC(float b, float s) {\n  if (s <= 0.5) {\n    return b - (1.0 - 2.0 * s) * b * (1.0 - b);\n  }\n  float d = b <= 0.25 ? ((16.0 * b - 12.0) * b + 4.0) * b : sqrt(b);\n  return b + (2.0 * s - 1.0) * (d - b);\n}\n\nfloat blendColorDodgeC(float b, float s) {\n  return b <= 0.0 ? 0.0 : (s >= 1.0 ? 1.0 : min(1.0, b / max(1.0 - s, 0.0001)));\n}\n\nfloat blendColorBurnC(float b, float s) {\n  return b >= 1.0 ? 1.0 : (s <= 0.0 ? 0.0 : 1.0 - min(1.0, (1.0 - b) / max(s, 0.0001)));\n}\n\nfloat blendVividLightC(float b, float s) {\n  return s <= 0.5 ? blendColorBurnC(b, 2.0 * s) : blendColorDodgeC(b, 2.0 * (s - 0.5));\n}\n\nfloat blendPinLightC(float b, float s) {\n  return s <= 0.5 ? min(b, 2.0 * s) : max(b, 2.0 * s - 1.0);\n}\n\nvec3 applyBlend(vec3 b, vec3 s, int mode) {\n  if (mode == 0) return s; // normal\n  if (mode == 1) return min(b, s); // darken\n  if (mode == 2) return b * s; // multiply\n  if (mode == 3) return vec3(blendColorBurnC(b.r, s.r), blendColorBurnC(b.g, s.g), blendColorBurnC(b.b, s.b)); // color-burn\n  if (mode == 4) return max(b + s - 1.0, 0.0); // linear-burn\n  if (mode == 5) return max(b, s); // lighten\n  if (mode == 6) return 1.0 - (1.0 - b) * (1.0 - s); // screen\n  if (mode == 7) return vec3(blendColorDodgeC(b.r, s.r), blendColorDodgeC(b.g, s.g), blendColorDodgeC(b.b, s.b)); // color-dodge\n  if (mode == 8) return min(b + s, 1.0); // linear-dodge\n  if (mode == 9) return vec3(blendOverlayC(b.r, s.r), blendOverlayC(b.g, s.g), blendOverlayC(b.b, s.b)); // overlay\n  if (mode == 10) return vec3(blendSoftLightC(b.r, s.r), blendSoftLightC(b.g, s.g), blendSoftLightC(b.b, s.b)); // soft-light\n  if (mode == 11) return vec3(blendOverlayC(s.r, b.r), blendOverlayC(s.g, b.g), blendOverlayC(s.b, b.b)); // hard-light\n  if (mode == 12) return vec3(blendVividLightC(b.r, s.r), blendVividLightC(b.g, s.g), blendVividLightC(b.b, s.b)); // vivid-light\n  if (mode == 13) return clamp(b + 2.0 * s - 1.0, 0.0, 1.0); // linear-light\n  if (mode == 14) return vec3(blendPinLightC(b.r, s.r), blendPinLightC(b.g, s.g), blendPinLightC(b.b, s.b)); // pin-light\n  if (mode == 15) return abs(b - s); // difference\n  if (mode == 16) return b + s - 2.0 * b * s; // exclusion\n  if (mode == 17) return max(b - s, 0.0); // subtract\n  if (mode == 18) return min(b / max(s, vec3(0.0001)), 1.0); // divide\n  if (mode == 19) return setLum(setSat(s, sat(b)), lum(b)); // hue\n  if (mode == 20) return setLum(setSat(b, sat(s)), lum(b)); // saturation\n  if (mode == 21) return setLum(s, lum(b)); // color\n  if (mode == 22) return setLum(b, lum(s)); // luminosity\n  return s;\n}\n\n\nvoid main() {\n  vec4 dst = texture(u_backdrop, v_canvasUv);\n  vec4 src = texture(u_layerTex, v_layerUv);\n\n  if (u_hasColorOverlay == 1 && src.a > 0.0001) {\n    vec3 srcStraight = src.rgb / src.a;\n    vec3 overlaid = mix(srcStraight, u_colorOverlay.rgb, u_colorOverlay.a);\n    src.rgb = overlaid * src.a;\n  }\n\n  float maskFactor = 1.0;\n  if (u_hasMask == 1) {\n    vec4 m = texture(u_maskTex, v_canvasUv);\n    float mVal = lum(m.rgb);\n    maskFactor = u_maskInverted == 1 ? (1.0 - mVal) : mVal;\n  }\n\n  float clipFactor = 1.0;\n  if (u_hasClip == 1) {\n    clipFactor = texture(u_clipTex, v_canvasUv).a;\n  }\n\n  float sa = clamp(src.a * u_opacity * maskFactor * clipFactor, 0.0, 1.0);\n  if (sa <= 0.0001) {\n    outColor = dst;\n    return;\n  }\n\n  vec3 sRgb = src.a > 0.0001 ? clamp(src.rgb / src.a, 0.0, 1.0) : vec3(0.0);\n  vec3 dRgb = dst.a > 0.0001 ? clamp(dst.rgb / dst.a, 0.0, 1.0) : vec3(0.0);\n\n  vec3 blended = applyBlend(dRgb, sRgb, u_blendMode);\n  // Porter-Duff source-over with separable/non-separable blend\n  float outA = sa + dst.a * (1.0 - sa);\n  vec3 outPremul = sa * ((1.0 - dst.a) * sRgb + dst.a * blended) + dst.rgb * (1.0 - sa);\n  outColor = vec4(outPremul, outA);\n}\n", l = "#version 300 es\nprecision highp float;\n\nin vec2 v_uv;\n\nuniform sampler2D u_backdrop;\nuniform sampler2D u_maskTex;\nuniform int u_hasMask;\nuniform int u_maskInverted;\nuniform float u_opacity;\nuniform int u_kind; // 0=exposure, 1=hueSat, 2=levels, 3=curves, 4=colorBalance, 5=bw, 6=gradientMap, 7=invert\nuniform vec4 u_p0;\nuniform vec4 u_p1;\nuniform vec4 u_c0;\nuniform vec4 u_c1;\nuniform float u_curveLut[5];\n\nout vec4 outColor;\n\nvec3 rgb2hsl(vec3 c) {\n  float maxC = max(max(c.r, c.g), c.b);\n  float minC = min(min(c.r, c.g), c.b);\n  float l = (maxC + minC) * 0.5;\n  float d = maxC - minC;\n  float h = 0.0;\n  float s = 0.0;\n  if (d > 0.0001) {\n    s = l > 0.5 ? d / max(2.0 - maxC - minC, 0.0001) : d / max(maxC + minC, 0.0001);\n    if (maxC == c.r) h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);\n    else if (maxC == c.g) h = (c.b - c.r) / d + 2.0;\n    else h = (c.r - c.g) / d + 4.0;\n    h /= 6.0;\n  }\n  return vec3(h, s, l);\n}\n\nfloat hue2rgb(float p, float q, float t) {\n  if (t < 0.0) t += 1.0;\n  if (t > 1.0) t -= 1.0;\n  if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;\n  if (t < 0.5) return q;\n  if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;\n  return p;\n}\n\nvec3 hsl2rgb(vec3 hsl) {\n  if (hsl.y <= 0.0001) return vec3(hsl.z);\n  float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;\n  float p = 2.0 * hsl.z - q;\n  return vec3(\n    hue2rgb(p, q, hsl.x + 1.0 / 3.0),\n    hue2rgb(p, q, hsl.x),\n    hue2rgb(p, q, hsl.x - 1.0 / 3.0)\n  );\n}\n\nfloat sampleCurve(float x) {\n  float scaled = clamp(x, 0.0, 1.0) * 4.0;\n  int idx = int(floor(scaled));\n  float f = fract(scaled);\n  if (idx >= 4) return u_curveLut[4];\n  return mix(u_curveLut[idx], u_curveLut[idx + 1], f);\n}\n\nvoid main() {\n  vec4 dst = texture(u_backdrop, v_uv);\n  if (dst.a <= 0.0001) {\n    outColor = dst;\n    return;\n  }\n  vec3 rgb = clamp(dst.rgb / dst.a, 0.0, 1.0);\n  vec3 adj = rgb;\n\n  if (u_kind == 0) {\n    // Exposure, Contrast, Gamma\n    adj = rgb * pow(2.0, u_p0.x);\n    adj = (adj - 0.5) * (1.0 + u_p0.y) + 0.5;\n    adj = pow(max(adj, 0.0), vec3(1.0 / max(u_p0.z, 0.05)));\n  } else if (u_kind == 1) {\n    // Hue / Saturation / Lightness\n    vec3 hsl = rgb2hsl(rgb);\n    hsl.x = fract(hsl.x + u_p0.x / 360.0);\n    hsl.y = clamp(hsl.y * (1.0 + u_p0.y), 0.0, 1.0);\n    hsl.z = clamp(hsl.z + u_p0.z * 0.5, 0.0, 1.0);\n    adj = hsl2rgb(hsl);\n  } else if (u_kind == 2) {\n    // Levels\n    float bp = u_p0.x;\n    float wp = max(u_p0.z, bp + 0.004);\n    float mid = max(u_p0.y, 0.1);\n    vec3 norm = clamp((rgb - bp) / (wp - bp), 0.0, 1.0);\n    norm = pow(norm, vec3(1.0 / mid));\n    adj = mix(vec3(u_p1.x), vec3(u_p1.y), norm);\n  } else if (u_kind == 3) {\n    // Curves\n    adj = vec3(sampleCurve(rgb.r), sampleCurve(rgb.g), sampleCurve(rgb.b));\n  } else if (u_kind == 4) {\n    // Color Balance\n    adj = clamp(rgb + vec3(u_p0.x, u_p0.y, u_p0.z) * 0.35, 0.0, 1.0);\n  } else if (u_kind == 5) {\n    // Black & White\n    float l = dot(rgb, vec3(0.299, 0.587, 0.114));\n    adj = vec3(l);\n  } else if (u_kind == 6) {\n    // Gradient Map\n    float l = dot(rgb, vec3(0.299, 0.587, 0.114));\n    adj = mix(u_c0.rgb, u_c1.rgb, l);\n  } else if (u_kind == 7) {\n    // Invert\n    adj = 1.0 - rgb;\n  }\n\n  float maskFactor = 1.0;\n  if (u_hasMask == 1) {\n    vec4 m = texture(u_maskTex, v_uv);\n    float mv = dot(m.rgb, vec3(0.3, 0.59, 0.11));\n    maskFactor = u_maskInverted == 1 ? (1.0 - mv) : mv;\n  }\n\n  vec3 finalRgb = mix(rgb, clamp(adj, 0.0, 1.0), clamp(u_opacity * maskFactor, 0.0, 1.0));\n  outColor = vec4(finalRgb * dst.a, dst.a);\n}\n", u = "#version 300 es\nprecision highp float;\n\nin vec2 v_uv;\n\nuniform sampler2D u_backdrop;\nuniform sampler2D u_maskTex;\nuniform int u_hasMask;\nuniform int u_maskInverted;\nuniform vec2 u_texelSize;\nuniform float u_opacity;\nuniform int u_kind; // 0=gaussian, 1=motion, 2=sharpen, 3=grain, 4=vignette, 5=bloom, 6=rgbSplit\nuniform vec4 u_params; // radius, angle, amount, threshold/softness\n\nout vec4 outColor;\n\nfloat hash12(vec2 p) {\n  vec3 p3 = fract(vec3(p.xyx) * 0.1031);\n  p3 += dot(p3, p3.yzx + 33.33);\n  return fract((p3.x + p3.y) * p3.z);\n}\n\nvoid main() {\n  vec4 orig = texture(u_backdrop, v_uv);\n  vec4 res = orig;\n\n  if (u_kind == 0) {\n    // Separable-quality 9-tap circular Gaussian blur\n    float r = max(u_params.x, 0.5);\n    vec4 acc = orig * 0.22;\n    float wSum = 0.22;\n    for (int i = 0; i < 8; i++) {\n      float a = float(i) * 0.78539816;\n      vec2 d = vec2(cos(a), sin(a)) * u_texelSize;\n      acc += texture(u_backdrop, v_uv + d * r * 0.5) * 0.06;\n      acc += texture(u_backdrop, v_uv + d * r) * 0.0375;\n      wSum += 0.0975;\n    }\n    res = acc / wSum;\n  } else if (u_kind == 1) {\n    // Motion blur\n    float r = max(u_params.x, 1.0);\n    float rad = radians(u_params.y);\n    vec2 dir = vec2(cos(rad), sin(rad)) * u_texelSize * r;\n    vec4 acc = vec4(0.0);\n    for (int i = -4; i <= 4; i++) {\n      acc += texture(u_backdrop, v_uv + dir * (float(i) / 4.0));\n    }\n    res = acc / 9.0;\n  } else if (u_kind == 2) {\n    // Unsharp mask sharpen\n    float r = max(u_params.x, 1.0);\n    float amt = u_params.z;\n    vec4 blur = (\n      texture(u_backdrop, v_uv + vec2(u_texelSize.x, 0.0) * r) +\n      texture(u_backdrop, v_uv - vec2(u_texelSize.x, 0.0) * r) +\n      texture(u_backdrop, v_uv + vec2(0.0, u_texelSize.y) * r) +\n      texture(u_backdrop, v_uv - vec2(0.0, u_texelSize.y) * r)\n    ) * 0.25;\n    res = clamp(orig + (orig - blur) * amt, 0.0, 1.0);\n  } else if (u_kind == 3) {\n    // Film Grain\n    float amt = u_params.z * 0.22;\n    float n = (hash12(v_uv * 2048.0) - 0.5) * amt;\n    res = vec4(clamp(orig.rgb + n * orig.a, 0.0, orig.a), orig.a);\n  } else if (u_kind == 4) {\n    // Vignette\n    float amt = u_params.z;\n    float soft = max(u_params.w, 0.15);\n    float dist = distance(v_uv, vec2(0.5)) * 1.4142;\n    float vig = smoothstep(1.0 - soft, 1.0, dist);\n    res = vec4(orig.rgb * (1.0 - vig * amt * 0.85), orig.a);\n  } else if (u_kind == 5) {\n    // Bloom / Glow\n    float r = max(u_params.x, 2.0);\n    float amt = u_params.z;\n    float thresh = u_params.w;\n    vec4 glow = vec4(0.0);\n    for (int i = 0; i < 8; i++) {\n      float a = float(i) * 0.78539816;\n      vec2 d = vec2(cos(a), sin(a)) * u_texelSize * r;\n      vec4 s = texture(u_backdrop, v_uv + d);\n      float l = dot(s.rgb, vec3(0.299, 0.587, 0.114));\n      glow += s * smoothstep(thresh, thresh + 0.25, l);\n    }\n    glow /= 8.0;\n    res = vec4(min(orig.rgb + glow.rgb * amt, vec3(1.0)), orig.a);\n  } else if (u_kind == 6) {\n    // RGB Split / Chromatic Aberration\n    float r = u_params.x;\n    float rad = radians(u_params.y);\n    vec2 off = vec2(cos(rad), sin(rad)) * u_texelSize * r;\n    float rr = texture(u_backdrop, v_uv + off).r;\n    float gg = orig.g;\n    float bb = texture(u_backdrop, v_uv - off).b;\n    res = vec4(rr, gg, bb, orig.a);\n  }\n\n  float maskFactor = 1.0;\n  if (u_hasMask == 1) {\n    vec4 m = texture(u_maskTex, v_uv);\n    float mv = dot(m.rgb, vec3(0.3, 0.59, 0.11));\n    maskFactor = u_maskInverted == 1 ? (1.0 - mv) : mv;\n  }\n\n  outColor = mix(orig, res, clamp(u_opacity * maskFactor, 0.0, 1.0));\n}\n", d = "#version 300 es\nprecision highp float;\n\nin vec2 v_uv;\nuniform sampler2D u_tex;\nuniform vec2 u_canvasSize;\nuniform int u_showChecker;\nuniform vec4 u_bgColor;\n\nout vec4 outColor;\n\nvoid main() {\n  vec4 fg = texture(u_tex, v_uv);\n  vec3 bg;\n  if (u_showChecker == 1) {\n    vec2 cell = floor((v_uv * u_canvasSize) / 12.0);\n    float checker = mod(cell.x + cell.y, 2.0);\n    bg = mix(vec3(0.16), vec3(0.22), checker);\n  } else {\n    bg = u_bgColor.rgb;\n  }\n  vec3 rgb = fg.rgb + bg * (1.0 - fg.a);\n  outColor = vec4(rgb, 1.0);\n}\n";
// src/engine/documentStore.ts
function f(e) {
	return `${e}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
function p(e) {
	let t = Math.max(16, Math.min(8192, Math.round(e?.width ?? 1200))), n = Math.max(16, Math.min(8192, Math.round(e?.height ?? 800))), r = e?.backgroundColor ?? "#14161b", i = (/* @__PURE__ */ new Date()).toISOString(), a = {
		id: f("lyr"),
		name: "Background",
		kind: "shape",
		parentId: null,
		visible: r !== "transparent",
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: 0,
			y: 0,
			width: t,
			height: n,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		shape: {
			shape: "rectangle",
			fill: r === "transparent" ? "#ffffff" : r,
			fillOpacity: r === "transparent" ? 0 : 1,
			stroke: "transparent",
			strokeWidth: 0,
			cornerRadius: 0
		}
	};
	return {
		id: e?.id ?? f("comp"),
		format: "com.compositor.project",
		formatVersion: 28,
		title: e?.title?.trim() || "Untitled Canvas",
		width: t,
		height: n,
		resolution: 72,
		backgroundColor: r,
		activeLayerId: a.id,
		selectedLayerIds: [a.id],
		layers: [a],
		updatedAt: i
	};
}
function m(e) {
	return e.activeLayerId ? e.layers.find((t) => t.id === e.activeLayerId) ?? null : null;
}
function h(e, t) {
	if (!t.visible) return !1;
	let n = t.parentId, r = 0;
	for (; n && r < 64;) {
		let t = e.layers.find((e) => e.id === n);
		if (!t) break;
		if (!t.visible) return !1;
		n = t.parentId, r++;
	}
	return !0;
}
function g(e, t) {
	let n = t.opacity, r = t.parentId, i = 0;
	for (; r && i < 64;) {
		let t = e.layers.find((e) => e.id === r);
		if (!t) break;
		n *= t.opacity, r = t.parentId, i++;
	}
	return Math.max(0, Math.min(1, n));
}
function _(e, t, n) {
	let r = !1, i = e.layers.map((e) => e.id === t ? (r = !0, n(e)) : e);
	return r ? {
		...e,
		layers: i,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	} : e;
}
function v(e, t, n) {
	let r = [...e.layers], i = n === void 0 ? e.activeLayerId ? (() => {
		let t = r.findIndex((t) => t.id === e.activeLayerId);
		return t >= 0 ? t + 1 : r.length;
	})() : r.length : Math.max(0, Math.min(r.length, n));
	return r.splice(i, 0, t), {
		...e,
		layers: r,
		activeLayerId: t.id,
		selectedLayerIds: [t.id],
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function y(e, t) {
	let n = t?.fontSize ?? Math.max(24, Math.round(e.width * .055)), r = Math.round(e.width * .6), i = Math.round(n * 1.8);
	return {
		id: f("lyr"),
		name: t?.text?.slice(0, 24) || "Text Layer",
		kind: "text",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: t?.x ?? Math.round((e.width - r) / 2),
			y: t?.y ?? Math.round((e.height - i) / 2),
			width: r,
			height: i,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		text: {
			text: t?.text ?? "Double-click to edit",
			fontFamily: t?.fontFamily ?? "Inter, system-ui, sans-serif",
			fontSize: n,
			fontWeight: 700,
			fontStyle: "normal",
			color: t?.color ?? "#ffffff",
			align: "center",
			lineHeight: 1.2,
			letterSpacing: -.02
		}
	};
}
function b(e, t = "rounded-rect", n) {
	let r = n?.width ?? Math.round(e.width * .28), i = n?.height ?? Math.round(e.height * .28);
	return {
		id: f("lyr"),
		name: {
			rectangle: "Rectangle",
			"rounded-rect": "Rounded Rectangle",
			ellipse: "Ellipse",
			line: "Line",
			polygon: "Polygon"
		}[t],
		kind: "shape",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: n?.x ?? Math.round((e.width - r) / 2),
			y: n?.y ?? Math.round((e.height - i) / 2),
			width: r,
			height: i,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		shape: {
			shape: t,
			fill: n?.fill ?? "#6366f1",
			fillOpacity: 1,
			stroke: n?.stroke ?? "transparent",
			strokeWidth: n?.strokeWidth ?? 0,
			cornerRadius: t === "rounded-rect" ? 24 : 0,
			sides: t === "polygon" ? 6 : void 0
		}
	};
}
function x(e, t) {
	let n = t?.width ?? e.width, r = t?.height ?? e.height;
	return {
		id: f("lyr"),
		name: t?.name ?? "Pixel Layer",
		kind: "raster",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: t?.x ?? Math.round((e.width - n) / 2),
			y: t?.y ?? Math.round((e.height - r) / 2),
			width: n,
			height: r,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		...t?.imageDataUrl ? { imageDataUrl: t.imageDataUrl } : {}
	};
}
function S(e, t, n) {
	return {
		id: f("adj"),
		name: {
			exposure: "Exposure / Contrast",
			"hue-saturation": "Hue / Saturation",
			levels: "Levels",
			curves: "Curves",
			"color-balance": "Color Balance",
			"black-white": "Black & White",
			"gradient-map": "Gradient Map",
			invert: "Invert"
		}[t],
		kind: "adjustment",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: 0,
			y: 0,
			width: e.width,
			height: e.height,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		adjustment: {
			...{
				exposure: {
					kind: "exposure",
					exposure: 0,
					contrast: 0,
					gamma: 1
				},
				"hue-saturation": {
					kind: "hue-saturation",
					hue: 0,
					saturation: 0,
					lightness: 0
				},
				levels: {
					kind: "levels",
					blackPoint: 0,
					midtone: 1,
					whitePoint: 1,
					outBlack: 0,
					outWhite: 1
				},
				curves: {
					kind: "curves",
					curvePoints: [
						[0, 0],
						[.25, .25],
						[.5, .5],
						[.75, .75],
						[1, 1]
					]
				},
				"color-balance": {
					kind: "color-balance",
					cyanRed: 0,
					magentaGreen: 0,
					yellowBlue: 0
				},
				"black-white": { kind: "black-white" },
				"gradient-map": {
					kind: "gradient-map",
					shadowColor: "#1b1464",
					highlightColor: "#ffd32a"
				},
				invert: { kind: "invert" }
			}[t],
			...n
		}
	};
}
function C(e, t, n) {
	return {
		id: f("flt"),
		name: {
			"gaussian-blur": "Gaussian Blur",
			"motion-blur": "Motion Blur",
			sharpen: "Sharpen",
			grain: "Film Grain",
			vignette: "Vignette",
			bloom: "Bloom / Glow",
			"rgb-split": "RGB Split"
		}[t],
		kind: "filter",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: 0,
			y: 0,
			width: e.width,
			height: e.height,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		filter: {
			...{
				"gaussian-blur": {
					kind: "gaussian-blur",
					radius: 8,
					amount: 1
				},
				"motion-blur": {
					kind: "motion-blur",
					radius: 14,
					angle: 0,
					amount: 1
				},
				sharpen: {
					kind: "sharpen",
					radius: 2,
					amount: .8
				},
				grain: {
					kind: "grain",
					amount: .45
				},
				vignette: {
					kind: "vignette",
					amount: .6,
					softness: .55
				},
				bloom: {
					kind: "bloom",
					radius: 14,
					amount: .65,
					threshold: .65
				},
				"rgb-split": {
					kind: "rgb-split",
					radius: 6,
					angle: 0,
					amount: 1
				}
			}[t],
			...n
		}
	};
}
function w(e, t = "Group") {
	return {
		id: f("grp"),
		name: t,
		kind: "group",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: 0,
			y: 0,
			width: e.width,
			height: e.height,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		collapsed: !1
	};
}
function T(e, t) {
	let n = /* @__PURE__ */ new Set([t]), r = !0;
	for (; r;) {
		r = !1;
		for (let t of e.layers) t.parentId && n.has(t.parentId) && !n.has(t.id) && (n.add(t.id), r = !0);
	}
	let i = e.layers.filter((e) => !n.has(e.id)), a = e.activeLayerId && !n.has(e.activeLayerId) ? e.activeLayerId : i[i.length - 1]?.id ?? null;
	return {
		...e,
		layers: i,
		activeLayerId: a,
		selectedLayerIds: a ? [a] : [],
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function E(e, t) {
	let n = e.layers.findIndex((e) => e.id === t);
	if (n < 0) return e;
	let r = e.layers[n];
	return v(e, {
		...r,
		id: f("lyr"),
		name: `${r.name} copy`,
		transform: {
			...r.transform,
			x: r.transform.x + (r.kind === "raster" || r.kind === "shape" || r.kind === "text" ? 16 : 0),
			y: r.transform.y + (r.kind === "raster" || r.kind === "shape" || r.kind === "text" ? 16 : 0)
		}
	}, n + 1);
}
function D(e, t, n, r) {
	if (t === n) return e;
	let i = e.layers.findIndex((e) => e.id === t);
	if (i < 0) return e;
	let a = [...e.layers], [o] = a.splice(i, 1);
	if (!o) return e;
	let s = a.findIndex((e) => e.id === n);
	if (s < 0) return e;
	let c = r === "above" ? s + 1 : s;
	return a.splice(c, 0, o), {
		...e,
		layers: a,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function O(e, t, n) {
	return _(e, t, (t) => {
		let r = t.transform, i = {
			...r,
			x: n === "left" ? 0 : n === "center-x" ? Math.round((e.width - r.width) / 2) : n === "right" ? e.width - r.width : r.x,
			y: n === "top" ? 0 : n === "center-y" ? Math.round((e.height - r.height) / 2) : n === "bottom" ? e.height - r.height : r.y
		};
		return {
			...t,
			transform: i
		};
	});
}
function k(e, t) {
	let n = Math.round(t.x), r = Math.round(t.y), i = Math.max(16, Math.round(t.width)), a = Math.max(16, Math.round(t.height));
	return {
		...e,
		width: i,
		height: a,
		layers: e.layers.map((e) => e.kind === "adjustment" || e.kind === "filter" || e.kind === "group" ? {
			...e,
			transform: {
				...e.transform,
				width: i,
				height: a
			}
		} : {
			...e,
			transform: {
				...e.transform,
				x: e.transform.x - n,
				y: e.transform.y - r
			}
		}),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function A(e, t, n, r, i, a, o = 6) {
	let s = [
		0,
		e.width / 2,
		e.width
	], c = [
		0,
		e.height / 2,
		e.height
	];
	for (let n of e.layers) {
		if (n.id === t || !n.visible || n.kind === "adjustment" || n.kind === "filter" || n.kind === "group") continue;
		let e = n.transform;
		s.push(e.x, e.x + e.width / 2, e.x + e.width), c.push(e.y, e.y + e.height / 2, e.y + e.height);
	}
	let l = n, u = o + 1, d = null;
	for (let e of [
		0,
		i / 2,
		i
	]) {
		let t = n + e;
		for (let n of s) {
			let r = Math.abs(t - n);
			r < u && (u = r, l = n - e, d = {
				axis: "x",
				position: n
			});
		}
	}
	let f = r, p = o + 1, m = null;
	for (let e of [
		0,
		a / 2,
		a
	]) {
		let t = r + e;
		for (let n of c) {
			let r = Math.abs(t - n);
			r < p && (p = r, f = n - e, m = {
				axis: "y",
				position: n
			});
		}
	}
	let h = [];
	return d && u <= o && h.push(d), m && p <= o && h.push(m), {
		x: Math.round(u <= o ? l : n),
		y: Math.round(p <= o ? f : r),
		guides: h
	};
}
var ee = 60;
function j(e) {
	return {
		past: [],
		present: e,
		future: []
	};
}
function M(e, t) {
	return t === e.present ? e : {
		past: [...e.past, e.present].slice(-60),
		present: t,
		future: []
	};
}
function te(e) {
	if (e.past.length === 0) return e;
	let t = e.past[e.past.length - 1];
	return {
		past: e.past.slice(0, -1),
		present: t,
		future: [e.present, ...e.future].slice(0, ee)
	};
}
function ne(e) {
	if (e.future.length === 0) return e;
	let t = e.future[0];
	return {
		past: [...e.past, e.present].slice(-60),
		present: t,
		future: e.future.slice(1)
	};
}
function N(e, t, n) {
	return _(e, t, (e) => ({
		...e,
		blendMode: n
	}));
}
// src/engine/webglCompositor.ts
var P = {
	normal: "source-over",
	darken: "darken",
	multiply: "multiply",
	"color-burn": "color-burn",
	lighten: "lighten",
	screen: "screen",
	"color-dodge": "color-dodge",
	overlay: "overlay",
	"soft-light": "soft-light",
	"hard-light": "hard-light",
	difference: "difference",
	exclusion: "exclusion",
	hue: "hue",
	saturation: "saturation",
	color: "color",
	luminosity: "luminosity"
};
function F(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
function re(e, t) {
	return e <= 0 ? 0 : t >= 1 ? 1 : Math.min(1, e / Math.max(1 - t, 1e-4));
}
function ie(e, t) {
	return e >= 1 ? 1 : t <= 0 ? 0 : 1 - Math.min(1, (1 - e) / Math.max(t, 1e-4));
}
function I(e, t, n) {
	switch (n) {
		case "linear-burn": return Math.max(e + t - 1, 0);
		case "linear-dodge": return Math.min(e + t, 1);
		case "vivid-light": return t <= .5 ? ie(e, 2 * t) : re(e, 2 * (t - .5));
		case "linear-light": return F(e + 2 * t - 1);
		case "pin-light": return t <= .5 ? Math.min(e, 2 * t) : Math.max(e, 2 * t - 1);
		case "subtract": return Math.max(e - t, 0);
		case "divide": return Math.min(e / Math.max(t, 1e-4), 1);
		default: return t;
	}
}
function ae(e, t, n, r) {
	let i = Math.min(e.length, t.length);
	for (let a = 0; a < i; a += 4) {
		let i = F(t[a + 3] / 255 * r);
		if (i <= 1e-4) continue;
		let o = e[a + 3] / 255, s = t[a] / 255, c = t[a + 1] / 255, l = t[a + 2] / 255, u = e[a] / 255, d = e[a + 1] / 255, f = e[a + 2] / 255, p = I(u, s, n), m = I(d, c, n), h = I(f, l, n), g = i + o * (1 - i);
		if (g <= 1e-4) {
			e[a] = 0, e[a + 1] = 0, e[a + 2] = 0, e[a + 3] = 0;
			continue;
		}
		let _ = u * o, v = d * o, y = f * o, b = i * ((1 - o) * s + o * p) + _ * (1 - i), x = i * ((1 - o) * c + o * m) + v * (1 - i), S = i * ((1 - o) * l + o * h) + y * (1 - i);
		e[a] = Math.round(F(b / g) * 255), e[a + 1] = Math.round(F(x / g) * 255), e[a + 2] = Math.round(F(S / g) * 255), e[a + 3] = Math.round(F(g) * 255);
	}
}
var oe = {
	normal: 0,
	darken: 1,
	multiply: 2,
	"color-burn": 3,
	"linear-burn": 4,
	lighten: 5,
	screen: 6,
	"color-dodge": 7,
	"linear-dodge": 8,
	overlay: 9,
	"soft-light": 10,
	"hard-light": 11,
	"vivid-light": 12,
	"linear-light": 13,
	"pin-light": 14,
	difference: 15,
	exclusion: 16,
	subtract: 17,
	divide: 18,
	hue: 19,
	saturation: 20,
	color: 21,
	luminosity: 22
}, se = {
	exposure: 0,
	"hue-saturation": 1,
	levels: 2,
	curves: 3,
	"color-balance": 4,
	"black-white": 5,
	"gradient-map": 6,
	invert: 7
}, ce = {
	"gaussian-blur": 0,
	"motion-blur": 1,
	sharpen: 2,
	grain: 3,
	vignette: 4,
	bloom: 5,
	"rgb-split": 6
};
function le(e, t = 1) {
	let n = e.trim().replace(/^#/, "");
	if (n === "transparent" || n.length === 0) return [
		0,
		0,
		0,
		0
	];
	let r = 0, i = 0, a = 0;
	return n.length === 3 ? (r = parseInt(n[0] + n[0], 16), i = parseInt(n[1] + n[1], 16), a = parseInt(n[2] + n[2], 16)) : n.length >= 6 && (r = parseInt(n.slice(0, 2), 16), i = parseInt(n.slice(2, 4), 16), a = parseInt(n.slice(4, 6), 16)), [
		Number.isFinite(r) ? r / 255 : 0,
		Number.isFinite(i) ? i / 255 : 0,
		Number.isFinite(a) ? a / 255 : 0,
		Math.max(0, Math.min(1, t))
	];
}
function ue(e, t, n, r) {
	let i = L(r), a = Math.max(1, Math.round(t) + i * 2), o = Math.max(1, Math.round(n) + i * 2), s = document.createElement("canvas");
	s.width = a, s.height = o;
	let c = s.getContext("2d");
	if (!c) return s;
	let l = () => {
		let r = i, a = i, o = Math.max(1, t), s = Math.max(1, n);
		if (c.beginPath(), e.shape === "ellipse") c.ellipse(r + o / 2, a + s / 2, o / 2, s / 2, 0, 0, Math.PI * 2);
		else if (e.shape === "rounded-rect") {
			let t = Math.min(e.cornerRadius, o / 2, s / 2);
			c.roundRect(r, a, o, s, t);
		} else if (e.shape === "line") c.moveTo(r, a + s / 2), c.lineTo(r + o, a + s / 2);
		else if (e.shape === "polygon") {
			let t = Math.max(3, Math.min(16, e.sides ?? 6)), n = r + o / 2, i = a + s / 2, l = o / 2, u = s / 2;
			for (let e = 0; e < t; e++) {
				let r = e / t * Math.PI * 2 - Math.PI / 2, a = n + Math.cos(r) * l, o = i + Math.sin(r) * u;
				e === 0 ? c.moveTo(a, o) : c.lineTo(a, o);
			}
			c.closePath();
		} else c.rect(r, a, o, s);
	};
	fe(c, r);
	let u = (e.fillOpacity ?? 1) * (r?.fillOpacity ?? 1);
	return e.fill && e.fill !== "transparent" && e.shape !== "line" && u > 0 && (c.save(), c.globalAlpha = u, c.fillStyle = e.fill, l(), c.fill(), c.restore()), c.shadowColor = "transparent", c.shadowBlur = 0, e.stroke && e.stroke !== "transparent" && e.strokeWidth > 0 && (c.save(), c.strokeStyle = e.stroke, c.lineWidth = e.strokeWidth, l(), c.stroke(), c.restore()), r?.stroke?.enabled && r.stroke.width > 0 && (c.save(), c.globalAlpha = r.stroke.opacity, c.strokeStyle = r.stroke.color, c.lineWidth = r.stroke.width * 2, l(), c.stroke(), c.restore()), s;
}
function de(e, t, n, r) {
	let i = L(r), a = Math.max(1, Math.round(t) + i * 2), o = Math.max(1, Math.round(n) + i * 2), s = document.createElement("canvas");
	s.width = a, s.height = o;
	let c = s.getContext("2d");
	if (!c) return s;
	c.font = `${e.fontStyle} ${e.fontWeight} ${e.fontSize}px ${e.fontFamily}`, c.textBaseline = "top", c.textAlign = e.align;
	let l = e.text.split("\n"), u = e.fontSize * e.lineHeight, d = l.length * u, f = i + Math.max(0, (n - d) / 2), p = e.align === "center" ? i + t / 2 : e.align === "right" ? i + t : i;
	fe(c, r);
	let m = r?.fillOpacity ?? 1;
	if (m > 0) {
		c.save(), c.globalAlpha = m, c.fillStyle = e.color;
		for (let e = 0; e < l.length; e++) c.fillText(l[e] ?? "", p, f + e * u);
		c.restore();
	}
	if (c.shadowColor = "transparent", c.shadowBlur = 0, r?.stroke?.enabled && r.stroke.width > 0) {
		c.save(), c.globalAlpha = r.stroke.opacity, c.strokeStyle = r.stroke.color, c.lineWidth = r.stroke.width, c.lineJoin = "round";
		for (let e = 0; e < l.length; e++) c.strokeText(l[e] ?? "", p, f + e * u);
		c.restore();
	}
	return s;
}
function L(e) {
	if (!e) return 0;
	let t = 0;
	if (e.stroke?.enabled && (t = Math.max(t, Math.ceil(e.stroke.width) + 2)), e.outerGlow?.enabled && (t = Math.max(t, Math.ceil(e.outerGlow.blur * 1.5) + 4)), e.dropShadow?.enabled) {
		let n = Math.max(Math.abs(e.dropShadow.offsetX), Math.abs(e.dropShadow.offsetY)) + Math.ceil(e.dropShadow.blur * 1.5) + 4;
		t = Math.max(t, n);
	}
	return Math.min(t, 160);
}
function fe(e, t) {
	if (t?.dropShadow?.enabled) {
		let [n, r, i] = le(t.dropShadow.color, t.dropShadow.opacity);
		e.shadowColor = `rgba(${Math.round(n * 255)}, ${Math.round(r * 255)}, ${Math.round(i * 255)}, ${t.dropShadow.opacity})`, e.shadowBlur = t.dropShadow.blur, e.shadowOffsetX = t.dropShadow.offsetX, e.shadowOffsetY = t.dropShadow.offsetY;
	} else if (t?.outerGlow?.enabled) {
		let [n, r, i] = le(t.outerGlow.color, t.outerGlow.opacity);
		e.shadowColor = `rgba(${Math.round(n * 255)}, ${Math.round(r * 255)}, ${Math.round(i * 255)}, ${t.outerGlow.opacity})`, e.shadowBlur = t.outerGlow.blur, e.shadowOffsetX = 0, e.shadowOffsetY = 0;
	}
}
function pe(e, t, n) {
	let r = e.createShader(t);
	if (!r) throw Error("Failed to create WebGL2 shader");
	if (e.shaderSource(r, n), e.compileShader(r), !e.getShaderParameter(r, e.COMPILE_STATUS)) {
		let t = e.getShaderInfoLog(r) ?? "Unknown shader compile error";
		throw e.deleteShader(r), Error(t);
	}
	return r;
}
function R(e, t, n) {
	let r = pe(e, e.VERTEX_SHADER, t), i = pe(e, e.FRAGMENT_SHADER, n), a = e.createProgram();
	if (!a) throw Error("Failed to create WebGL2 program");
	if (e.attachShader(a, r), e.attachShader(a, i), e.linkProgram(a), e.deleteShader(r), e.deleteShader(i), !e.getProgramParameter(a, e.LINK_STATUS)) {
		let t = e.getProgramInfoLog(a) ?? "Unknown program link error";
		throw e.deleteProgram(a), Error(t);
	}
	return a;
}
var z = class {
	canvas;
	gl;
	fallback2d;
	imageCache = /* @__PURE__ */ new Map();
	textureCache = /* @__PURE__ */ new Map();
	maskTextureCache = /* @__PURE__ */ new Map();
	onImageLoaded;
	compositeProg = null;
	adjustmentProg = null;
	filterProg = null;
	displayProg = null;
	fullQuadVao = null;
	layerQuadVao = null;
	fbA = null;
	fbB = null;
	fbClip = null;
	fbWidth = 0;
	fbHeight = 0;
	scratch2dCanvas = null;
	scratch2dCtx = null;
	constructor(e, t) {
		this.canvas = e, this.onImageLoaded = t?.onImageLoaded;
		let n = [
			{
				alpha: !0,
				premultipliedAlpha: !0,
				preserveDrawingBuffer: !0,
				antialias: !0
			},
			{
				alpha: !0,
				premultipliedAlpha: !0,
				preserveDrawingBuffer: !0
			},
			{
				alpha: !0,
				preserveDrawingBuffer: !0
			}
		], r = null;
		for (let t of n) {
			try {
				r = e.getContext("webgl2", t);
			} catch {
				r = null;
			}
			if (r) break;
		}
		if (r) try {
			this.initWebGL(r), this.gl = r, this.fallback2d = null;
			return;
		} catch (e) {
			console.warn("[designer] WebGL2 init failed; falling back to Canvas2D:", e);
		}
		else console.warn("[designer] WebGL2 context unavailable; falling back to Canvas2D.");
		this.gl = null, this.fallback2d = e.getContext("2d");
	}
	get backend() {
		return this.gl ? "webgl2" : "canvas2d";
	}
	initWebGL(e) {
		this.compositeProg = R(e, s, c), this.adjustmentProg = R(e, o, l), this.filterProg = R(e, o, u), this.displayProg = R(e, o, d);
		let t = new Float32Array([
			-1,
			-1,
			0,
			0,
			1,
			-1,
			1,
			0,
			-1,
			1,
			0,
			1,
			1,
			1,
			1,
			1
		]);
		this.fullQuadVao = this.createQuadVao(e, t);
		let n = new Float32Array([
			0,
			0,
			0,
			0,
			1,
			0,
			1,
			0,
			0,
			1,
			0,
			1,
			1,
			1,
			1,
			1
		]);
		this.layerQuadVao = this.createQuadVao(e, n);
	}
	createQuadVao(e, t) {
		let n = e.createVertexArray(), r = e.createBuffer();
		if (!n || !r) throw Error("Failed to allocate WebGL2 VAO");
		return e.bindVertexArray(n), e.bindBuffer(e.ARRAY_BUFFER, r), e.bufferData(e.ARRAY_BUFFER, t, e.STATIC_DRAW), e.enableVertexAttribArray(0), e.vertexAttribPointer(0, 2, e.FLOAT, !1, 16, 0), e.enableVertexAttribArray(1), e.vertexAttribPointer(1, 2, e.FLOAT, !1, 16, 8), e.bindVertexArray(null), n;
	}
	createFramebuffer(e, t, n) {
		let r = e.createTexture(), i = e.createFramebuffer();
		if (!r || !i) throw Error("Failed to allocate WebGL2 framebuffer");
		return e.bindTexture(e.TEXTURE_2D, r), e.texImage2D(e.TEXTURE_2D, 0, e.RGBA, t, n, 0, e.RGBA, e.UNSIGNED_BYTE, null), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE), e.bindFramebuffer(e.FRAMEBUFFER, i), e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, r, 0), e.bindFramebuffer(e.FRAMEBUFFER, null), {
			fb: i,
			tex: r
		};
	}
	ensureFramebuffers(e, t, n) {
		if (!(this.fbWidth === t && this.fbHeight === n && this.fbA && this.fbB && this.fbClip)) {
			for (let t of [
				this.fbA,
				this.fbB,
				this.fbClip
			]) t && (e.deleteFramebuffer(t.fb), e.deleteTexture(t.tex));
			this.fbA = this.createFramebuffer(e, t, n), this.fbB = this.createFramebuffer(e, t, n), this.fbClip = this.createFramebuffer(e, t, n), this.fbWidth = t, this.fbHeight = n;
		}
	}
	getOrLoadImage(e) {
		let t = this.imageCache.get(e);
		if (t) return t.complete && t.naturalWidth > 0 ? t : null;
		let n = new Image();
		return e.startsWith("data:") || (n.crossOrigin = "anonymous"), n.onload = () => {
			this.onImageLoaded?.();
		}, n.onerror = () => {
			this.imageCache.get(e) === n && this.imageCache.delete(e);
		}, n.src = e, this.imageCache.set(e, n), n.complete && n.naturalWidth > 0 ? n : null;
	}
	clampTextureSource(e, t) {
		let n = Number(e.getParameter(e.MAX_TEXTURE_SIZE)) || 4096, r = t instanceof HTMLImageElement ? t.naturalWidth : "width" in t ? Number(t.width) : 0, i = t instanceof HTMLImageElement ? t.naturalHeight : "height" in t ? Number(t.height) : 0;
		if (r <= n && i <= n) return t;
		let a = Math.min(n / Math.max(1, r), n / Math.max(1, i)), o = document.createElement("canvas");
		o.width = Math.max(1, Math.floor(r * a)), o.height = Math.max(1, Math.floor(i * a));
		let s = o.getContext("2d");
		return s && (t instanceof HTMLImageElement || t instanceof HTMLCanvasElement) ? (s.drawImage(t, 0, 0, o.width, o.height), o) : t;
	}
	uploadSourceTexture(e, t, n, r, i, a) {
		let o = a.get(t);
		if (o && o.signature === n) return o;
		let s = this.clampTextureSource(e, r), c = o?.texture ?? e.createTexture();
		e.bindTexture(e.TEXTURE_2D, c), e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1), e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL, 0), e.texImage2D(e.TEXTURE_2D, 0, e.RGBA, e.RGBA, e.UNSIGNED_BYTE, s), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE);
		let l = {
			signature: n,
			texture: c,
			padding: i
		};
		return a.set(t, l), l;
	}
	resolveLayerTexture(e, t) {
		if (t.kind === "shape" && t.shape) {
			let n = JSON.stringify([
				t.shape,
				t.transform.width,
				t.transform.height,
				t.effects
			]), r = this.textureCache.get(t.id);
			if (r && r.signature === n) return r;
			let i = ue(t.shape, t.transform.width, t.transform.height, t.effects), a = L(t.effects);
			return this.uploadSourceTexture(e, t.id, n, i, a, this.textureCache);
		}
		if (t.kind === "text" && t.text) {
			let n = JSON.stringify([
				t.text,
				t.transform.width,
				t.transform.height,
				t.effects
			]), r = this.textureCache.get(t.id);
			if (r && r.signature === n) return r;
			let i = de(t.text, t.transform.width, t.transform.height, t.effects), a = L(t.effects);
			return this.uploadSourceTexture(e, t.id, n, i, a, this.textureCache);
		}
		if (t.kind === "raster" && t.imageDataUrl) {
			let n = this.getOrLoadImage(t.imageDataUrl);
			if (!n) return null;
			let r = L(t.effects), i = `${t.imageDataUrl.slice(0, 64)}:${t.imageDataUrl.length}:${t.imageDataUrl.slice(-32)}:${JSON.stringify(t.effects ?? null)}`, a = this.textureCache.get(t.id);
			if (a && a.signature === i) return a;
			if (r > 0 || t.effects?.fillOpacity !== void 0 && t.effects.fillOpacity < 1) {
				let a = document.createElement("canvas");
				a.width = n.naturalWidth + r * 2, a.height = n.naturalHeight + r * 2;
				let o = a.getContext("2d");
				return o && (fe(o, t.effects), o.globalAlpha = t.effects?.fillOpacity ?? 1, o.drawImage(n, r, r)), this.uploadSourceTexture(e, t.id, i, a, r, this.textureCache);
			}
			return this.uploadSourceTexture(e, t.id, i, n, 0, this.textureCache);
		}
		return null;
	}
	resolveMaskTexture(e, t) {
		if (!t.mask?.enabled || !t.mask.imageDataUrl) return null;
		let n = this.getOrLoadImage(t.mask.imageDataUrl);
		if (!n) return null;
		let r = `${t.mask.imageDataUrl.slice(0, 48)}:${t.mask.imageDataUrl.length}:${t.mask.feather}`;
		return this.uploadSourceTexture(e, `mask:${t.id}`, r, n, 0, this.maskTextureCache).texture;
	}
	render(e, t) {
		let n = t?.maxDimension ?? 2048, r = Math.min(1, n / Math.max(e.width, e.height)), i = Math.max(1, Math.round(e.width * r)), a = Math.max(1, Math.round(e.height * r));
		if ((this.canvas.width !== i || this.canvas.height !== a) && (this.canvas.width = i, this.canvas.height = a), !this.gl) {
			this.renderFallback2D(e, i, a, r, t?.showCheckerboard ?? !0);
			return;
		}
		let o = this.gl;
		if (this.ensureFramebuffers(o, i, a), !this.fbA || !this.fbB || !this.fbClip) return;
		let s = this.fbA, c = this.fbB;
		o.bindFramebuffer(o.FRAMEBUFFER, s.fb), o.viewport(0, 0, i, a), o.clearColor(0, 0, 0, 0), o.clear(o.COLOR_BUFFER_BIT);
		let l = null;
		for (let t of e.layers) {
			if (t.kind === "group" || !h(e, t)) continue;
			let n = g(e, t);
			if (n <= 1e-4) continue;
			if (t.kind === "adjustment" && t.adjustment && this.adjustmentProg && this.fullQuadVao) {
				let e = this.resolveMaskTexture(o, t);
				o.bindFramebuffer(o.FRAMEBUFFER, c.fb), o.viewport(0, 0, i, a), o.useProgram(this.adjustmentProg), o.bindVertexArray(this.fullQuadVao), o.activeTexture(o.TEXTURE0), o.bindTexture(o.TEXTURE_2D, s.tex), o.uniform1i(o.getUniformLocation(this.adjustmentProg, "u_backdrop"), 0), e ? (o.activeTexture(o.TEXTURE1), o.bindTexture(o.TEXTURE_2D, e), o.uniform1i(o.getUniformLocation(this.adjustmentProg, "u_maskTex"), 1), o.uniform1i(o.getUniformLocation(this.adjustmentProg, "u_hasMask"), 1), o.uniform1i(o.getUniformLocation(this.adjustmentProg, "u_maskInverted"), +!!t.mask?.inverted)) : o.uniform1i(o.getUniformLocation(this.adjustmentProg, "u_hasMask"), 0);
				let r = t.adjustment;
				if (o.uniform1f(o.getUniformLocation(this.adjustmentProg, "u_opacity"), n), o.uniform1i(o.getUniformLocation(this.adjustmentProg, "u_kind"), se[r.kind]), r.kind === "exposure") o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_p0"), r.exposure ?? 0, r.contrast ?? 0, r.gamma ?? 1, 0);
				else if (r.kind === "hue-saturation") o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_p0"), r.hue ?? 0, r.saturation ?? 0, r.lightness ?? 0, 0);
				else if (r.kind === "levels") o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_p0"), r.blackPoint ?? 0, r.midtone ?? 1, r.whitePoint ?? 1, 0), o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_p1"), r.outBlack ?? 0, r.outWhite ?? 1, 0, 0);
				else if (r.kind === "color-balance") o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_p0"), r.cyanRed ?? 0, r.magentaGreen ?? 0, r.yellowBlue ?? 0, 0);
				else if (r.kind === "gradient-map") {
					let [e, t, n, i] = le(r.shadowColor ?? "#000000", 1), [a, s, c, l] = le(r.highlightColor ?? "#ffffff", 1);
					o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_c0"), e, t, n, i), o.uniform4f(o.getUniformLocation(this.adjustmentProg, "u_c1"), a, s, c, l);
				}
				let l = r.curvePoints ?? [
					[0, 0],
					[.25, .25],
					[.5, .5],
					[.75, .75],
					[1, 1]
				];
				o.uniform1fv(o.getUniformLocation(this.adjustmentProg, "u_curveLut"), new Float32Array(l.slice(0, 5).map((e) => e[1]))), o.drawArrays(o.TRIANGLE_STRIP, 0, 4);
				let u = s;
				s = c, c = u;
				continue;
			}
			if (t.kind === "filter" && t.filter && this.filterProg && this.fullQuadVao) {
				let e = this.resolveMaskTexture(o, t);
				o.bindFramebuffer(o.FRAMEBUFFER, c.fb), o.viewport(0, 0, i, a), o.useProgram(this.filterProg), o.bindVertexArray(this.fullQuadVao), o.activeTexture(o.TEXTURE0), o.bindTexture(o.TEXTURE_2D, s.tex), o.uniform1i(o.getUniformLocation(this.filterProg, "u_backdrop"), 0), e ? (o.activeTexture(o.TEXTURE1), o.bindTexture(o.TEXTURE_2D, e), o.uniform1i(o.getUniformLocation(this.filterProg, "u_maskTex"), 1), o.uniform1i(o.getUniformLocation(this.filterProg, "u_hasMask"), 1), o.uniform1i(o.getUniformLocation(this.filterProg, "u_maskInverted"), +!!t.mask?.inverted)) : o.uniform1i(o.getUniformLocation(this.filterProg, "u_hasMask"), 0);
				let l = t.filter;
				o.uniform2f(o.getUniformLocation(this.filterProg, "u_texelSize"), 1 / i, 1 / a), o.uniform1f(o.getUniformLocation(this.filterProg, "u_opacity"), n), o.uniform1i(o.getUniformLocation(this.filterProg, "u_kind"), ce[l.kind]), o.uniform4f(o.getUniformLocation(this.filterProg, "u_params"), (l.radius ?? 6) * r, l.angle ?? 0, l.amount ?? 1, l.kind === "bloom" ? l.threshold ?? .65 : l.softness ?? .5), o.drawArrays(o.TRIANGLE_STRIP, 0, 4);
				let u = s;
				s = c, c = u;
				continue;
			}
			let u = this.resolveLayerTexture(o, t);
			if (!u || !this.compositeProg || !this.layerQuadVao || !this.displayProg || !this.fullQuadVao) continue;
			o.bindFramebuffer(o.READ_FRAMEBUFFER, s.fb), o.bindFramebuffer(o.DRAW_FRAMEBUFFER, c.fb), o.blitFramebuffer(0, 0, i, a, 0, 0, i, a, o.COLOR_BUFFER_BIT, o.NEAREST);
			let d = !1;
			if (t.clippingMask && l) {
				let t = this.resolveLayerTexture(o, l);
				t && (o.bindFramebuffer(o.FRAMEBUFFER, this.fbClip.fb), o.viewport(0, 0, i, a), o.clearColor(0, 0, 0, 0), o.clear(o.COLOR_BUFFER_BIT), this.drawLayerQuad(o, this.fbClip.tex, t, l, e, 1, 0, null, !1, !1), d = !0);
			} else l = t;
			let f = this.resolveMaskTexture(o, t);
			o.bindFramebuffer(o.FRAMEBUFFER, c.fb), o.viewport(0, 0, i, a), this.drawLayerQuad(o, s.tex, u, t, e, n, oe[t.blendMode] ?? 0, f, !!t.mask?.inverted, d);
			let p = s;
			s = c, c = p;
		}
		o.bindFramebuffer(o.FRAMEBUFFER, null), o.viewport(0, 0, i, a), o.useProgram(this.displayProg), o.bindVertexArray(this.fullQuadVao), o.activeTexture(o.TEXTURE0), o.bindTexture(o.TEXTURE_2D, s.tex), o.uniform1i(o.getUniformLocation(this.displayProg, "u_tex"), 0), o.uniform2f(o.getUniformLocation(this.displayProg, "u_canvasSize"), i, a), o.uniform1i(o.getUniformLocation(this.displayProg, "u_showChecker"), t?.showCheckerboard === !1 ? 0 : 1);
		let [u, d, f, p] = le(e.backgroundColor === "transparent" ? "#000000" : e.backgroundColor, e.backgroundColor === "transparent" ? 0 : 1);
		o.uniform4f(o.getUniformLocation(this.displayProg, "u_bgColor"), u, d, f, p), o.drawArrays(o.TRIANGLE_STRIP, 0, 4);
	}
	drawLayerQuad(e, t, n, r, i, a, o, s, c, l) {
		let u = this.compositeProg;
		e.useProgram(u), e.bindVertexArray(this.layerQuadVao);
		let d = n.padding;
		if (e.uniform2f(e.getUniformLocation(u, "u_canvasSize"), i.width, i.height), e.uniform2f(e.getUniformLocation(u, "u_layerPos"), r.transform.x - d, r.transform.y - d), e.uniform2f(e.getUniformLocation(u, "u_layerSize"), r.transform.width + d * 2, r.transform.height + d * 2), e.uniform1f(e.getUniformLocation(u, "u_rotation"), r.transform.rotation * Math.PI / 180), e.uniform2f(e.getUniformLocation(u, "u_flip"), r.transform.flipX ? -1 : 1, r.transform.flipY ? -1 : 1), e.activeTexture(e.TEXTURE0), e.bindTexture(e.TEXTURE_2D, t), e.uniform1i(e.getUniformLocation(u, "u_backdrop"), 0), e.activeTexture(e.TEXTURE1), e.bindTexture(e.TEXTURE_2D, n.texture), e.uniform1i(e.getUniformLocation(u, "u_layerTex"), 1), s ? (e.activeTexture(e.TEXTURE2), e.bindTexture(e.TEXTURE_2D, s), e.uniform1i(e.getUniformLocation(u, "u_maskTex"), 2), e.uniform1i(e.getUniformLocation(u, "u_hasMask"), 1), e.uniform1i(e.getUniformLocation(u, "u_maskInverted"), +!!c)) : e.uniform1i(e.getUniformLocation(u, "u_hasMask"), 0), l && this.fbClip ? (e.activeTexture(e.TEXTURE3), e.bindTexture(e.TEXTURE_2D, this.fbClip.tex), e.uniform1i(e.getUniformLocation(u, "u_clipTex"), 3), e.uniform1i(e.getUniformLocation(u, "u_hasClip"), 1)) : e.uniform1i(e.getUniformLocation(u, "u_hasClip"), 0), e.uniform1i(e.getUniformLocation(u, "u_blendMode"), o), e.uniform1f(e.getUniformLocation(u, "u_opacity"), a), r.effects?.colorOverlay?.enabled) {
			let [t, n, i] = le(r.effects.colorOverlay.color, 1);
			e.uniform1i(e.getUniformLocation(u, "u_hasColorOverlay"), 1), e.uniform4f(e.getUniformLocation(u, "u_colorOverlay"), t, n, i, r.effects.colorOverlay.opacity);
		} else e.uniform1i(e.getUniformLocation(u, "u_hasColorOverlay"), 0);
		e.drawArrays(e.TRIANGLE_STRIP, 0, 4);
	}
	renderFallback2D(e, t, n, r, i) {
		let a = this.fallback2d;
		if (!a) return;
		if (a.clearRect(0, 0, t, n), i) for (let e = 0; e < n; e += 12) for (let n = 0; n < t; n += 12) a.fillStyle = n / 12 + e / 12 & 1 ? "#353942" : "#282b30", a.fillRect(n, e, 12, 12);
		let o = (e, t) => {
			let n = t.transform.x + t.transform.width / 2, r = t.transform.y + t.transform.height / 2;
			if (e.save(), e.translate(n, r), e.rotate(t.transform.rotation * Math.PI / 180), e.scale(t.transform.flipX ? -1 : 1, t.transform.flipY ? -1 : 1), t.kind === "shape" && t.shape) {
				let n = ue(t.shape, t.transform.width, t.transform.height, t.effects);
				e.drawImage(n, -n.width / 2, -n.height / 2);
			} else if (t.kind === "text" && t.text) {
				let n = de(t.text, t.transform.width, t.transform.height, t.effects);
				e.drawImage(n, -n.width / 2, -n.height / 2);
			} else if (t.kind === "raster" && t.imageDataUrl) {
				let n = this.getOrLoadImage(t.imageDataUrl);
				n && e.drawImage(n, -t.transform.width / 2, -t.transform.height / 2, t.transform.width, t.transform.height);
			}
			e.restore();
		}, s = () => (this.scratch2dCanvas || (this.scratch2dCanvas = document.createElement("canvas"), this.scratch2dCtx = this.scratch2dCanvas.getContext("2d", { willReadFrequently: !0 })), (this.scratch2dCanvas.width !== t || this.scratch2dCanvas.height !== n) && (this.scratch2dCanvas.width = t, this.scratch2dCanvas.height = n), this.scratch2dCtx);
		for (let i of e.layers) {
			if (!h(e, i) || i.kind === "group" || i.kind === "adjustment" || i.kind === "filter") continue;
			let c = g(e, i);
			if (c <= 1e-4) continue;
			let l = P[i.blendMode];
			if (l) {
				a.save(), a.scale(r, r), a.globalAlpha = c, a.globalCompositeOperation = l, o(a, i), a.restore();
				continue;
			}
			let u = s();
			if (!u) {
				a.save(), a.scale(r, r), a.globalAlpha = c, o(a, i), a.restore();
				continue;
			}
			u.clearRect(0, 0, t, n), u.save(), u.scale(r, r), o(u, i), u.restore();
			let d = a.getImageData(0, 0, t, n), f = u.getImageData(0, 0, t, n);
			ae(d.data, f.data, i.blendMode, c), a.putImageData(d, 0, 0);
		}
	}
	samplePixelHex(e, t, n) {
		let r = Math.max(0, Math.min(this.canvas.width - 1, Math.round(t / e.width * this.canvas.width))), i = Math.max(0, Math.min(this.canvas.height - 1, Math.round(n / e.height * this.canvas.height)));
		if (this.gl) {
			let e = /* @__PURE__ */ new Uint8Array(4);
			this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null), this.gl.readPixels(r, this.canvas.height - 1 - i, 1, 1, this.gl.RGBA, this.gl.UNSIGNED_BYTE, e);
			let t = (e) => e.toString(16).padStart(2, "0");
			return `#${t(e[0])}${t(e[1])}${t(e[2])}`;
		}
		if (this.fallback2d) {
			let e = this.fallback2d.getImageData(r, i, 1, 1).data, t = (e) => e.toString(16).padStart(2, "0");
			return `#${t(e[0])}${t(e[1])}${t(e[2])}`;
		}
		return null;
	}
	dispose() {
		let e = this.gl;
		if (e) {
			for (let t of this.textureCache.values()) e.deleteTexture(t.texture);
			for (let t of this.maskTextureCache.values()) e.deleteTexture(t.texture);
			this.textureCache.clear(), this.maskTextureCache.clear();
			for (let t of [
				this.fbA,
				this.fbB,
				this.fbClip
			]) t && (e.deleteFramebuffer(t.fb), e.deleteTexture(t.tex));
			for (let t of [
				this.compositeProg,
				this.adjustmentProg,
				this.filterProg,
				this.displayProg
			]) t && e.deleteProgram(t);
		}
	}
};
async function me(e, t) {
	let n = t?.scale ?? 1, r = Math.round(Math.max(e.width, e.height) * n), i = [];
	for (let t of e.layers) t.imageDataUrl && i.push(t.imageDataUrl), t.mask?.imageDataUrl && i.push(t.mask.imageDataUrl);
	await Promise.all(i.map((e) => new Promise((t) => {
		let n = new Image();
		n.crossOrigin = "anonymous", n.onload = () => t(), n.onerror = () => t(), n.src = e;
	})));
	let a = document.createElement("canvas"), o = new z(a);
	o.render(e, {
		showCheckerboard: !1,
		maxDimension: Math.max(16, Math.min(8192, r))
	});
	let s = document.createElement("canvas");
	s.width = a.width, s.height = a.height;
	let c = s.getContext("2d");
	return c && c.drawImage(a, 0, 0), o.dispose(), s;
}
// src/engine/pixelOps.ts
async function he(e, t, n) {
	let r = document.createElement("canvas");
	r.width = Math.max(1, Math.round(t)), r.height = Math.max(1, Math.round(n));
	let i = r.getContext("2d", { willReadFrequently: !0 });
	return e && await new Promise((t) => {
		let n = new Image();
		n.crossOrigin = "anonymous", n.onload = () => {
			i.drawImage(n, 0, 0, r.width, r.height), t();
		}, n.onerror = () => t(), n.src = e;
	}), {
		canvas: r,
		ctx: i,
		width: r.width,
		height: r.height
	};
}
function B(e, t, n = !0) {
	let r = document.createElement("canvas");
	r.width = Math.max(1, Math.round(e)), r.height = Math.max(1, Math.round(t));
	let i = r.getContext("2d");
	return i.fillStyle = n ? "#ffffff" : "#000000", i.fillRect(0, 0, r.width, r.height), r.toDataURL("image/png");
}
function ge(e, t, n) {
	if (!n) return !0;
	let r = n.bounds;
	if (e < r.x || t < r.y || e > r.x + r.width || t > r.y + r.height) return !1;
	if (n.kind === "ellipse") {
		let n = Math.max(1, r.width / 2), i = Math.max(1, r.height / 2), a = (e - (r.x + n)) / n, o = (t - (r.y + i)) / i;
		return a * a + o * o <= 1;
	}
	return !0;
}
function _e(e, t, n, r, i, a = 1, o = null) {
	let s = Math.max(1, r.size * (.45 + .55 * a) / 2), c = Math.max(0, Math.floor(t - s - 1)), l = Math.max(0, Math.floor(n - s - 1)), u = Math.min(e.width - 1, Math.ceil(t + s + 1)), d = Math.min(e.height - 1, Math.ceil(n + s + 1)), f = u - c + 1, p = d - l + 1;
	if (f <= 0 || p <= 0) return;
	let m = e.ctx.getImageData(c, l, f, p), h = m.data;
	if (i === "blur") {
		let i = new Uint8ClampedArray(h);
		for (let e = 0; e < p; e++) for (let a = 0; a < f; a++) {
			let u = c + a, d = l + e, m = Math.hypot(u - t, d - n);
			if (m > s || !ge(u, d, o)) continue;
			let g = Math.max(0, 1 - m / s) * r.opacity, _ = 0, v = 0, y = 0, b = 0, x = 0;
			for (let t = -2; t <= 2; t++) for (let n = -2; n <= 2; n++) {
				let r = Math.max(0, Math.min(f - 1, a + n)), o = (Math.max(0, Math.min(p - 1, e + t)) * f + r) * 4;
				_ += i[o], v += i[o + 1], y += i[o + 2], b += i[o + 3], x++;
			}
			let S = (e * f + a) * 4;
			h[S] = Math.round(i[S] + (_ / x - i[S]) * g), h[S + 1] = Math.round(i[S + 1] + (v / x - i[S + 1]) * g), h[S + 2] = Math.round(i[S + 2] + (y / x - i[S + 2]) * g), h[S + 3] = Math.round(i[S + 3] + (b / x - i[S + 3]) * g);
		}
		e.ctx.putImageData(m, c, l);
		return;
	}
	let [g, _, v] = le(r.color, 1), y = Math.round(g * 255), b = Math.round(_ * 255), x = Math.round(v * 255), S = r.preset === "pen" ? .94 : r.preset === "pencil" ? .78 : r.hardness, C = s * Math.min(.98, S);
	for (let e = 0; e < p; e++) for (let a = 0; a < f; a++) {
		let u = c + a, d = l + e, p = Math.hypot(u - t, d - n);
		if (p > s || !ge(u, d, o)) continue;
		let m = p <= C ? 1 : Math.max(0, 1 - (p - C) / Math.max(.5, s - C));
		if (m = m * m * (3 - 2 * m), r.preset === "pencil") {
			let e = Math.sin(u * 12.9898 + d * 78.233) * 43758.5453 % 1;
			m *= .65 + .35 * Math.abs(e);
		}
		let g = Math.max(0, Math.min(1, m * r.opacity));
		if (g <= .001) continue;
		let _ = (e * f + a) * 4;
		if (i === "erase") {
			h[_ + 3] = Math.round(h[_ + 3] * (1 - g));
			continue;
		}
		if (r.preset === "light") {
			let e = ((y * .299 + b * .587 + x * .114) / 255 - .5) * 2 * g * 90;
			h[_] = Math.max(0, Math.min(255, Math.round(h[_] + e))), h[_ + 1] = Math.max(0, Math.min(255, Math.round(h[_ + 1] + e))), h[_ + 2] = Math.max(0, Math.min(255, Math.round(h[_ + 2] + e))), h[_ + 3] < 255 && (h[_ + 3] = Math.min(255, Math.round(h[_ + 3] + g * 180)));
			continue;
		}
		let v = h[_ + 3] / 255, S = g + v * (1 - g);
		S > 1e-4 && (h[_] = Math.round((y * g + h[_] * v * (1 - g)) / S), h[_ + 1] = Math.round((b * g + h[_ + 1] * v * (1 - g)) / S), h[_ + 2] = Math.round((x * g + h[_ + 2] * v * (1 - g)) / S), h[_ + 3] = Math.round(S * 255));
	}
	e.ctx.putImageData(m, c, l);
}
function V(e, t, n, r, i, a, o, s = 1, c = null) {
	let l = Math.hypot(r - t, i - n), u = Math.max(1.5, a.size * .18), d = Math.max(1, Math.ceil(l / u));
	for (let l = 0; l <= d; l++) {
		let u = d === 0 ? 1 : l / d;
		_e(e, t + (r - t) * u, n + (i - n) * u, a, o, s, c);
	}
}
function H(e, t, n, r, i, a) {
	let o = Math.max(2, a.size / 2), s = Math.max(0, Math.floor(t - o)), c = Math.max(0, Math.floor(n - o)), l = Math.min(e.width - 1, Math.ceil(t + o)), u = Math.min(e.height - 1, Math.ceil(n + o)), d = l - s + 1, f = u - c + 1;
	if (d <= 0 || f <= 0) return;
	let p = e.ctx.getImageData(0, 0, e.width, e.height).data, m = new Uint8ClampedArray(p), h = o * Math.min(.95, a.hardness);
	for (let d = c; d <= u; d++) for (let c = s; c <= l; c++) {
		let s = Math.hypot(c - t, d - n);
		if (s > o) continue;
		let l = Math.round(c + r), u = Math.round(d + i);
		if (l < 0 || u < 0 || l >= e.width || u >= e.height) continue;
		let f = s <= h ? 1 : Math.max(0, 1 - (s - h) / Math.max(.5, o - h));
		f = f * f * (3 - 2 * f) * a.opacity;
		let g = (d * e.width + c) * 4, _ = (u * e.width + l) * 4;
		m[g] = Math.round(p[g] + (p[_] - p[g]) * f), m[g + 1] = Math.round(p[g + 1] + (p[_ + 1] - p[g + 1]) * f), m[g + 2] = Math.round(p[g + 2] + (p[_ + 2] - p[g + 2]) * f), m[g + 3] = Math.round(p[g + 3] + (p[_ + 3] - p[g + 3]) * f);
	}
	e.ctx.putImageData(new ImageData(m, e.width, e.height), 0, 0);
}
function U(e, t, n, r) {
	let i = Math.max(3, Math.round(r)), a = i + Math.max(3, Math.round(i * .35)), o = Math.max(0, Math.floor(t - a)), s = Math.max(0, Math.floor(n - a)), c = Math.min(e.width - 1, Math.ceil(t + a)), l = Math.min(e.height - 1, Math.ceil(n + a)), u = c - o + 1, d = l - s + 1;
	if (u <= 0 || d <= 0) return;
	let f = e.ctx.getImageData(o, s, u, d), p = f.data, m = [];
	for (let e = 0; e < d; e++) for (let r = 0; r < u; r++) {
		let c = Math.hypot(o + r - t, s + e - n);
		if (c >= i && c <= a) {
			let t = (e * u + r) * 4;
			m.push({
				x: o + r,
				y: s + e,
				r: p[t],
				g: p[t + 1],
				b: p[t + 2],
				a: p[t + 3]
			});
		}
	}
	if (m.length === 0) return;
	let h = Math.max(1, Math.floor(m.length / 48)), g = m.filter((e, t) => t % h === 0);
	for (let e = 0; e < d; e++) for (let r = 0; r < u; r++) {
		let a = o + r, c = s + e, l = Math.hypot(a - t, c - n);
		if (l > i) continue;
		let d = 0, f = 0, m = 0, h = 0, _ = 0;
		for (let e of g) {
			let t = 1 / ((a - e.x) * (a - e.x) + (c - e.y) * (c - e.y) + 1);
			d += e.r * t, f += e.g * t, m += e.b * t, h += e.a * t, _ += t;
		}
		let v = Math.min(1, (1 - l / i) * 1.45), y = (e * u + r) * 4;
		p[y] = Math.round(p[y] + (d / _ - p[y]) * v), p[y + 1] = Math.round(p[y + 1] + (f / _ - p[y + 1]) * v), p[y + 2] = Math.round(p[y + 2] + (m / _ - p[y + 2]) * v), p[y + 3] = Math.round(p[y + 3] + (h / _ - p[y + 3]) * v);
	}
	e.ctx.putImageData(f, o, s);
}
function W(e, t) {
	let n = t.bounds, r = Math.max(0, Math.floor(n.x)), i = Math.max(0, Math.floor(n.y)), a = Math.min(e.width - 1, Math.ceil(n.x + n.width)), o = Math.min(e.height - 1, Math.ceil(n.y + n.height));
	if (a <= r || o <= i) return;
	let s = Math.max(0, r - 8), c = Math.max(0, i - 8), l = Math.min(e.width - 1, a + 8), u = Math.min(e.height - 1, o + 8), d = l - s + 1, f = u - c + 1, p = e.ctx.getImageData(s, c, d, f), m = p.data, h = new Uint8Array(d * f);
	for (let e = 0; e < f; e++) for (let n = 0; n < d; n++) ge(s + n, c + e, t) && (h[e * d + n] = 1);
	let g = Math.min(48, Math.max(12, Math.round(Math.max(n.width, n.height) * .35))), _ = new Float32Array(m.length);
	for (let e = 0; e < m.length; e++) _[e] = m[e];
	for (let e = 0; e < g; e++) for (let e = 1; e < f - 1; e++) for (let t = 1; t < d - 1; t++) {
		if (h[e * d + t] !== 1) continue;
		let n = (e * d + t) * 4, r = n - 4, i = n + 4, a = n - d * 4, o = n + d * 4;
		for (let e = 0; e < 4; e++) _[n + e] = (_[r + e] + _[i + e] + _[a + e] + _[o + e]) * .25;
	}
	for (let e = 0; e < f; e++) for (let t = 0; t < d; t++) {
		if (h[e * d + t] !== 1) continue;
		let n = (e * d + t) * 4;
		m[n] = Math.round(_[n]), m[n + 1] = Math.round(_[n + 1]), m[n + 2] = Math.round(_[n + 2]), m[n + 3] = Math.round(_[n + 3]);
	}
	e.ctx.putImageData(p, s, c);
}
function ve(e, t, n, r) {
	let i = Math.max(0, Math.min(e.width - 1, Math.round(t))), a = Math.max(0, Math.min(e.height - 1, Math.round(n))), o = e.ctx.getImageData(0, 0, e.width, e.height).data, s = e.width, c = e.height, l = (a * s + i) * 4, u = o[l], d = o[l + 1], f = o[l + 2], p = o[l + 3], m = r * r * 3, h = new Uint8Array(s * c), g = new Int32Array(s * c), _ = 0, v = 0;
	g[v++] = a * s + i, h[a * s + i] = 1;
	let y = i, b = i, x = a, S = a;
	for (; _ < v;) {
		let e = g[_++], t = e % s, n = (e - t) / s;
		t < y && (y = t), t > b && (b = t), n < x && (x = n), n > S && (S = n);
		let r = [
			t > 0 ? e - 1 : -1,
			t < s - 1 ? e + 1 : -1,
			n > 0 ? e - s : -1,
			n < c - 1 ? e + s : -1
		];
		for (let e of r) {
			if (e < 0 || h[e]) continue;
			let t = e * 4, n = o[t] - u, r = o[t + 1] - d, i = o[t + 2] - f, a = o[t + 3] - p;
			n * n + r * r + i * i + a * a <= m && (h[e] = 1, g[v++] = e);
		}
	}
	return {
		kind: "rect",
		bounds: {
			x: y,
			y: x,
			width: Math.max(1, b - y + 1),
			height: Math.max(1, S - x + 1)
		},
		feather: 0
	};
}
function G(e, t, n, r, i, a, o, s = 1) {
	let c = e.ctx;
	c.save(), c.globalAlpha = s;
	let l = c.createLinearGradient(t, n, r, i);
	l.addColorStop(0, a), l.addColorStop(1, o), c.fillStyle = l, c.fillRect(0, 0, e.width, e.height), c.restore();
}
// src/engine/backgroundRemoval.ts
async function K(e, t, n, r = 36) {
	let i = await he(e, t, n), a = i.width, o = i.height, s = i.ctx.getImageData(0, 0, a, o), c = s.data, l = [], u = Math.max(1, Math.floor(a / 32)), d = Math.max(1, Math.floor(o / 32));
	for (let e = 0; e < a; e += u) {
		let t = e * 4, n = ((o - 1) * a + e) * 4;
		l.push([
			c[t],
			c[t + 1],
			c[t + 2]
		]), l.push([
			c[n],
			c[n + 1],
			c[n + 2]
		]);
	}
	for (let e = 0; e < o; e += d) {
		let t = e * a * 4, n = (e * a + (a - 1)) * 4;
		l.push([
			c[t],
			c[t + 1],
			c[t + 2]
		]), l.push([
			c[n],
			c[n + 1],
			c[n + 2]
		]);
	}
	let f = [
		0,
		(a - 1) * 4,
		(o - 1) * a * 4,
		((o - 1) * a + (a - 1)) * 4
	].map((e) => [
		c[e],
		c[e + 1],
		c[e + 2]
	]), p = (e, t, n) => {
		let r = 1e400;
		for (let i of f) {
			let a = Math.hypot(e - i[0], t - i[1], n - i[2]);
			a < r && (r = a);
		}
		return r;
	}, m = new Uint8Array(a * o), h = new Int32Array(a * o), g = 0, _ = 0, v = (e, t) => {
		let n = t * a + e;
		if (m[n]) return;
		let i = n * 4;
		(c[i + 3] < 16 || p(c[i], c[i + 1], c[i + 2]) <= r * 1.35) && (m[n] = 1, h[_++] = n);
	};
	for (let e = 0; e < a; e++) v(e, 0), v(e, o - 1);
	for (let e = 0; e < o; e++) v(0, e), v(a - 1, e);
	for (; g < _;) {
		let e = h[g++], t = e % a, n = (e - t) / a, i = e * 4, s = c[i], l = c[i + 1], u = c[i + 2], d = [
			t > 0 ? e - 1 : -1,
			t < a - 1 ? e + 1 : -1,
			n > 0 ? e - a : -1,
			n < o - 1 ? e + a : -1
		];
		for (let e of d) {
			if (e < 0 || m[e]) continue;
			let t = e * 4, n = Math.hypot(c[t] - s, c[t + 1] - l, c[t + 2] - u), i = p(c[t], c[t + 1], c[t + 2]);
			(i <= r || n <= r * .45 && i <= r * 1.85) && (m[e] = 1, h[_++] = e);
		}
	}
	let y = new Uint8Array(a * o);
	for (let e = 0; e < o; e++) for (let t = 0; t < a; t++) {
		let n = e * a + t;
		if (m[n]) {
			y[n] = 0;
			continue;
		}
		let r = 0;
		t > 0 && m[n - 1] && r++, t < a - 1 && m[n + 1] && r++, e > 0 && m[n - a] && r++, e < o - 1 && m[n + a] && r++;
		let i = c[n * 4 + 3];
		y[n] = r > 0 ? Math.round(i * (1 - r * .18)) : i;
	}
	for (let e = 0; e < a * o; e++) c[e * 4 + 3] = y[e];
	return i.ctx.putImageData(s, 0, 0), i.canvas.toDataURL("image/png");
}
// src/engine/exportEngine.ts
async function ye(e, t) {
	let n = await me(e, {
		scale: t.scale,
		transparentBackground: t.format !== "jpeg"
	}), r = t.format === "jpeg" ? "image/jpeg" : t.format === "webp" ? "image/webp" : "image/png";
	return {
		blob: await new Promise((e, i) => {
			n.toBlob((t) => t ? e(t) : i(/* @__PURE__ */ Error("Canvas export returned empty blob")), r, t.format === "png" ? void 0 : t.quality);
		}),
		dataUrl: n.toDataURL(r, t.format === "png" ? void 0 : t.quality),
		width: n.width,
		height: n.height
	};
}
function be(e, t) {
	let n = URL.createObjectURL(e), r = document.createElement("a");
	r.href = n, r.download = t, r.click(), window.setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
async function q(e) {
	try {
		let { blob: t } = await ye(e, {
			format: "png",
			quality: 1,
			scale: 1
		});
		return navigator.clipboard && typeof ClipboardItem < "u" ? (await navigator.clipboard.write([new ClipboardItem({ "image/png": t })]), !0) : !1;
	} catch {
		return !1;
	}
}
// src/vendor/ag-psd.mjs
var xe = Object.create, J = Object.defineProperty, Y = Object.getOwnPropertyDescriptor, Se = Object.getOwnPropertyNames, Ce = Object.getPrototypeOf, we = Object.prototype.hasOwnProperty, X = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports), Te = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of Se(t)) !we.call(e, i) && i !== n && J(e, i, {
		get: () => t[i],
		enumerable: !(r = Y(t, i)) || r.enumerable
	});
	return e;
}, Ee = (e, t, n) => (n = e == null ? {} : xe(Ce(e)), Te(t || !e || !e.__esModule ? J(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), De = X((e, t) => {
	function n(e) {
		let t = e.length;
		for (; --t >= 0;) e[t] = 0;
	}
	var r = 3, i = 258, a = 29, o = 256, s = o + 1 + a, c = 30, l = 19, u = 2 * s + 1, d = 15, f = 16, p = 7, m = 256, h = 16, g = 17, _ = 18, v = new Uint8Array([
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		1,
		1,
		1,
		1,
		2,
		2,
		2,
		2,
		3,
		3,
		3,
		3,
		4,
		4,
		4,
		4,
		5,
		5,
		5,
		5,
		0
	]), y = new Uint8Array([
		0,
		0,
		0,
		0,
		1,
		1,
		2,
		2,
		3,
		3,
		4,
		4,
		5,
		5,
		6,
		6,
		7,
		7,
		8,
		8,
		9,
		9,
		10,
		10,
		11,
		11,
		12,
		12,
		13,
		13
	]), b = new Uint8Array([
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		2,
		3,
		7
	]), x = new Uint8Array([
		16,
		17,
		18,
		0,
		8,
		7,
		9,
		6,
		10,
		5,
		11,
		4,
		12,
		3,
		13,
		2,
		14,
		1,
		15
	]), S = 512, C = Array((s + 2) * 2);
	n(C);
	var w = Array(c * 2);
	n(w);
	var T = Array(S);
	n(T);
	var E = Array(i - r + 1);
	n(E);
	var D = Array(a);
	n(D);
	var O = Array(c);
	n(O);
	function k(e, t, n, r, i) {
		this.static_tree = e, this.extra_bits = t, this.extra_base = n, this.elems = r, this.max_length = i, this.has_stree = e && e.length;
	}
	var A, ee, j;
	function M(e, t) {
		this.dyn_tree = e, this.max_code = 0, this.stat_desc = t;
	}
	var te = (e) => e < 256 ? T[e] : T[256 + (e >>> 7)], ne = (e, t) => {
		e.pending_buf[e.pending++] = t & 255, e.pending_buf[e.pending++] = t >>> 8 & 255;
	}, N = (e, t, n) => {
		e.bi_valid > f - n ? (e.bi_buf |= t << e.bi_valid & 65535, ne(e, e.bi_buf), e.bi_buf = t >> f - e.bi_valid, e.bi_valid += n - f) : (e.bi_buf |= t << e.bi_valid & 65535, e.bi_valid += n);
	}, P = (e, t, n) => {
		N(e, n[t * 2], n[t * 2 + 1]);
	}, F = (e, t) => {
		let n = 0;
		do
			n |= e & 1, e >>>= 1, n <<= 1;
		while (--t > 0);
		return n >>> 1;
	}, re = (e) => {
		e.bi_valid === 16 ? (ne(e, e.bi_buf), e.bi_buf = 0, e.bi_valid = 0) : e.bi_valid >= 8 && (e.pending_buf[e.pending++] = e.bi_buf & 255, e.bi_buf >>= 8, e.bi_valid -= 8);
	}, ie = (e, t) => {
		let n = t.dyn_tree, r = t.max_code, i = t.stat_desc.static_tree, a = t.stat_desc.has_stree, o = t.stat_desc.extra_bits, s = t.stat_desc.extra_base, c = t.stat_desc.max_length, l, f, p, m, h, g, _ = 0;
		for (m = 0; m <= d; m++) e.bl_count[m] = 0;
		for (n[e.heap[e.heap_max] * 2 + 1] = 0, l = e.heap_max + 1; l < u; l++) f = e.heap[l], m = n[n[f * 2 + 1] * 2 + 1] + 1, m > c && (m = c, _++), n[f * 2 + 1] = m, !(f > r) && (e.bl_count[m]++, h = 0, f >= s && (h = o[f - s]), g = n[f * 2], e.opt_len += g * (m + h), a && (e.static_len += g * (i[f * 2 + 1] + h)));
		if (_ !== 0) {
			do {
				for (m = c - 1; e.bl_count[m] === 0;) m--;
				e.bl_count[m]--, e.bl_count[m + 1] += 2, e.bl_count[c]--, _ -= 2;
			} while (_ > 0);
			for (m = c; m !== 0; m--) for (f = e.bl_count[m]; f !== 0;) p = e.heap[--l], !(p > r) && (n[p * 2 + 1] !== m && (e.opt_len += (m - n[p * 2 + 1]) * n[p * 2], n[p * 2 + 1] = m), f--);
		}
	}, I = (e, t, n) => {
		let r = Array(d + 1), i = 0, a, o;
		for (a = 1; a <= d; a++) i = i + n[a - 1] << 1, r[a] = i;
		for (o = 0; o <= t; o++) {
			let t = e[o * 2 + 1];
			t !== 0 && (e[o * 2] = F(r[t]++, t));
		}
	}, ae = () => {
		let e, t, n, r, i, u = Array(d + 1);
		for (n = 0, r = 0; r < a - 1; r++) for (D[r] = n, e = 0; e < 1 << v[r]; e++) E[n++] = r;
		for (E[n - 1] = r, i = 0, r = 0; r < 16; r++) for (O[r] = i, e = 0; e < 1 << y[r]; e++) T[i++] = r;
		for (i >>= 7; r < c; r++) for (O[r] = i << 7, e = 0; e < 1 << y[r] - 7; e++) T[256 + i++] = r;
		for (t = 0; t <= d; t++) u[t] = 0;
		for (e = 0; e <= 143;) C[e * 2 + 1] = 8, e++, u[8]++;
		for (; e <= 255;) C[e * 2 + 1] = 9, e++, u[9]++;
		for (; e <= 279;) C[e * 2 + 1] = 7, e++, u[7]++;
		for (; e <= 287;) C[e * 2 + 1] = 8, e++, u[8]++;
		for (I(C, s + 1, u), e = 0; e < c; e++) w[e * 2 + 1] = 5, w[e * 2] = F(e, 5);
		A = new k(C, v, o + 1, s, d), ee = new k(w, y, 0, c, d), j = new k([], b, 0, l, p);
	}, oe = (e) => {
		let t = 0;
		for (; t < s; t++) e.dyn_ltree[t * 2] = 0;
		for (t = 0; t < c; t++) e.dyn_dtree[t * 2] = 0;
		for (t = 0; t < l; t++) e.bl_tree[t * 2] = 0;
		e.dyn_ltree[m * 2] = 1, e.opt_len = e.static_len = 0, e.sym_next = e.matches = 0;
	}, se = (e) => {
		e.bi_valid > 8 ? ne(e, e.bi_buf) : e.bi_valid > 0 && (e.pending_buf[e.pending++] = e.bi_buf), e.bi_buf = 0, e.bi_valid = 0;
	}, ce = (e, t, n, r) => {
		let i = t * 2, a = n * 2;
		return e[i] < e[a] || e[i] === e[a] && r[t] <= r[n];
	}, le = (e, t, n) => {
		let r = e.heap[n], i = n << 1;
		for (; i <= e.heap_len && (i < e.heap_len && ce(t, e.heap[i + 1], e.heap[i], e.depth) && i++, !ce(t, r, e.heap[i], e.depth));) e.heap[n] = e.heap[i], n = i, i <<= 1;
		e.heap[n] = r;
	}, ue = (e, t, n) => {
		let r, i, a = 0, s, c;
		if (e.sym_next !== 0) do
			r = e.pending_buf[e.sym_buf + a++] & 255, r += (e.pending_buf[e.sym_buf + a++] & 255) << 8, i = e.pending_buf[e.sym_buf + a++], r === 0 ? P(e, i, t) : (s = E[i], P(e, s + o + 1, t), c = v[s], c !== 0 && (i -= D[s], N(e, i, c)), r--, s = te(r), P(e, s, n), c = y[s], c !== 0 && (r -= O[s], N(e, r, c)));
		while (a < e.sym_next);
		P(e, m, t);
	}, de = (e, t) => {
		let n = t.dyn_tree, r = t.stat_desc.static_tree, i = t.stat_desc.has_stree, a = t.stat_desc.elems, o, s, c = -1, l;
		for (e.heap_len = 0, e.heap_max = u, o = 0; o < a; o++) n[o * 2] === 0 ? n[o * 2 + 1] = 0 : (e.heap[++e.heap_len] = c = o, e.depth[o] = 0);
		for (; e.heap_len < 2;) l = e.heap[++e.heap_len] = c < 2 ? ++c : 0, n[l * 2] = 1, e.depth[l] = 0, e.opt_len--, i && (e.static_len -= r[l * 2 + 1]);
		for (t.max_code = c, o = e.heap_len >> 1; o >= 1; o--) le(e, n, o);
		l = a;
		do
			o = e.heap[1], e.heap[1] = e.heap[e.heap_len--], le(e, n, 1), s = e.heap[1], e.heap[--e.heap_max] = o, e.heap[--e.heap_max] = s, n[l * 2] = n[o * 2] + n[s * 2], e.depth[l] = (e.depth[o] >= e.depth[s] ? e.depth[o] : e.depth[s]) + 1, n[o * 2 + 1] = n[s * 2 + 1] = l, e.heap[1] = l++, le(e, n, 1);
		while (e.heap_len >= 2);
		e.heap[--e.heap_max] = e.heap[1], ie(e, t), I(n, c, e.bl_count);
	}, L = (e, t, n) => {
		let r, i = -1, a, o = t[1], s = 0, c = 7, l = 4;
		for (o === 0 && (c = 138, l = 3), t[(n + 1) * 2 + 1] = 65535, r = 0; r <= n; r++) a = o, o = t[(r + 1) * 2 + 1], !(++s < c && a === o) && (s < l ? e.bl_tree[a * 2] += s : a === 0 ? s <= 10 ? e.bl_tree[g * 2]++ : e.bl_tree[_ * 2]++ : (a !== i && e.bl_tree[a * 2]++, e.bl_tree[h * 2]++), s = 0, i = a, o === 0 ? (c = 138, l = 3) : a === o ? (c = 6, l = 3) : (c = 7, l = 4));
	}, fe = (e, t, n) => {
		let r, i = -1, a, o = t[1], s = 0, c = 7, l = 4;
		for (o === 0 && (c = 138, l = 3), r = 0; r <= n; r++) if (a = o, o = t[(r + 1) * 2 + 1], !(++s < c && a === o)) {
			if (s < l) do
				P(e, a, e.bl_tree);
			while (--s !== 0);
			else a === 0 ? s <= 10 ? (P(e, g, e.bl_tree), N(e, s - 3, 3)) : (P(e, _, e.bl_tree), N(e, s - 11, 7)) : (a !== i && (P(e, a, e.bl_tree), s--), P(e, h, e.bl_tree), N(e, s - 3, 2));
			s = 0, i = a, o === 0 ? (c = 138, l = 3) : a === o ? (c = 6, l = 3) : (c = 7, l = 4);
		}
	}, pe = (e) => {
		let t;
		for (L(e, e.dyn_ltree, e.l_desc.max_code), L(e, e.dyn_dtree, e.d_desc.max_code), de(e, e.bl_desc), t = l - 1; t >= 3 && e.bl_tree[x[t] * 2 + 1] === 0; t--);
		return e.opt_len += 3 * (t + 1) + 5 + 5 + 4, t;
	}, R = (e, t, n, r) => {
		let i;
		for (N(e, t - 257, 5), N(e, n - 1, 5), N(e, r - 4, 4), i = 0; i < r; i++) N(e, e.bl_tree[x[i] * 2 + 1], 3);
		fe(e, e.dyn_ltree, t - 1), fe(e, e.dyn_dtree, n - 1);
	}, z = (e) => {
		let t = 0xf3ffc07f, n = 0;
		for (; n <= 31; n++, t >>>= 1) if (t & 1 && e.dyn_ltree[n * 2] !== 0) return 0;
		if (e.dyn_ltree[18] !== 0 || e.dyn_ltree[20] !== 0 || e.dyn_ltree[26] !== 0) return 1;
		for (n = 32; n < o; n++) if (e.dyn_ltree[n * 2] !== 0) return 1;
		return 0;
	}, me = !1, he = (e) => {
		me ||= (ae(), !0), e.l_desc = new M(e.dyn_ltree, A), e.d_desc = new M(e.dyn_dtree, ee), e.bl_desc = new M(e.bl_tree, j), e.bi_buf = 0, e.bi_valid = 0, oe(e);
	}, B = (e, t, n, r) => {
		N(e, +!!r, 3), se(e), ne(e, n), ne(e, ~n), n && e.pending_buf.set(e.window.subarray(t, t + n), e.pending), e.pending += n;
	}, ge = (e) => {
		N(e, 2, 3), P(e, m, C), re(e);
	}, _e = (e, t, n, r) => {
		let i, a, o = 0;
		e.level > 0 ? (e.strm.data_type === 2 && (e.strm.data_type = z(e)), de(e, e.l_desc), de(e, e.d_desc), o = pe(e), i = e.opt_len + 3 + 7 >>> 3, a = e.static_len + 3 + 7 >>> 3, a <= i && (i = a)) : i = a = n + 5, n + 4 <= i && t !== -1 ? B(e, t, n, r) : e.strategy === 4 || a === i ? (N(e, 2 + +!!r, 3), ue(e, C, w)) : (N(e, 4 + +!!r, 3), R(e, e.l_desc.max_code + 1, e.d_desc.max_code + 1, o + 1), ue(e, e.dyn_ltree, e.dyn_dtree)), oe(e), r && se(e);
	}, V = (e, t, n) => (e.pending_buf[e.sym_buf + e.sym_next++] = t, e.pending_buf[e.sym_buf + e.sym_next++] = t >> 8, e.pending_buf[e.sym_buf + e.sym_next++] = n, t === 0 ? e.dyn_ltree[n * 2]++ : (e.matches++, t--, e.dyn_ltree[(E[n] + o + 1) * 2]++, e.dyn_dtree[te(t) * 2]++), e.sym_next === e.sym_end);
	t.exports._tr_init = he, t.exports._tr_stored_block = B, t.exports._tr_flush_block = _e, t.exports._tr_tally = V, t.exports._tr_align = ge;
}), Oe = X((e, t) => {
	t.exports = (e, t, n, r) => {
		let i = e & 65535, a = e >>> 16 & 65535, o = 0;
		for (; n !== 0;) {
			o = n > 2e3 ? 2e3 : n, n -= o;
			do
				i = i + t[r++] | 0, a = a + i | 0;
			while (--o);
			i %= 65521, a %= 65521;
		}
		return i | a << 16;
	};
}), ke = X((e, t) => {
	var n = new Uint32Array((() => {
		let e, t = [];
		for (var n = 0; n < 256; n++) {
			e = n;
			for (var r = 0; r < 8; r++) e = e & 1 ? 0xedb88320 ^ e >>> 1 : e >>> 1;
			t[n] = e;
		}
		return t;
	})());
	t.exports = (e, t, r, i) => {
		let a = n, o = i + r;
		e ^= -1;
		for (let n = i; n < o; n++) e = e >>> 8 ^ a[(e ^ t[n]) & 255];
		return e ^ -1;
	};
}), Ae = X((e, t) => {
	t.exports = {
		2: "need dictionary",
		1: "stream end",
		0: "",
		"-1": "file error",
		"-2": "stream error",
		"-3": "data error",
		"-4": "insufficient memory",
		"-5": "buffer error",
		"-6": "incompatible version"
	};
}), je = X((e, t) => {
	t.exports = {
		Z_NO_FLUSH: 0,
		Z_PARTIAL_FLUSH: 1,
		Z_SYNC_FLUSH: 2,
		Z_FULL_FLUSH: 3,
		Z_FINISH: 4,
		Z_BLOCK: 5,
		Z_TREES: 6,
		Z_OK: 0,
		Z_STREAM_END: 1,
		Z_NEED_DICT: 2,
		Z_ERRNO: -1,
		Z_STREAM_ERROR: -2,
		Z_DATA_ERROR: -3,
		Z_MEM_ERROR: -4,
		Z_BUF_ERROR: -5,
		Z_NO_COMPRESSION: 0,
		Z_BEST_SPEED: 1,
		Z_BEST_COMPRESSION: 9,
		Z_DEFAULT_COMPRESSION: -1,
		Z_FILTERED: 1,
		Z_HUFFMAN_ONLY: 2,
		Z_RLE: 3,
		Z_FIXED: 4,
		Z_DEFAULT_STRATEGY: 0,
		Z_BINARY: 0,
		Z_TEXT: 1,
		Z_UNKNOWN: 2,
		Z_DEFLATED: 8
	};
}), Me = X((e, t) => {
	var { _tr_init: n, _tr_stored_block: r, _tr_flush_block: i, _tr_tally: a, _tr_align: o } = De(), s = Oe(), c = ke(), l = Ae(), { Z_NO_FLUSH: u, Z_PARTIAL_FLUSH: d, Z_FULL_FLUSH: f, Z_FINISH: p, Z_BLOCK: m, Z_OK: h, Z_STREAM_END: g, Z_STREAM_ERROR: _, Z_DATA_ERROR: v, Z_BUF_ERROR: y, Z_DEFAULT_COMPRESSION: b, Z_FILTERED: x, Z_HUFFMAN_ONLY: S, Z_RLE: C, Z_FIXED: w, Z_DEFAULT_STRATEGY: T, Z_UNKNOWN: E, Z_DEFLATED: D } = je(), O = 9, k = 15, A = 8, ee = 286, j = 30, M = 19, te = 2 * ee + 1, ne = 15, N = 3, P = 258, F = P + N + 1, re = 32, ie = 42, I = 57, ae = 69, oe = 73, se = 91, ce = 103, le = 113, ue = 666, de = 1, L = 2, fe = 3, pe = 4, R = 3, z = (e, t) => (e.msg = l[t], t), me = (e) => e * 2 - (e > 4 ? 9 : 0), he = (e) => {
		let t = e.length;
		for (; --t >= 0;) e[t] = 0;
	}, B = (e) => {
		let t, n, r, i = e.w_size;
		t = e.hash_size, r = t;
		do
			n = e.head[--r], e.head[r] = n >= i ? n - i : 0;
		while (--t);
		t = i, r = t;
		do
			n = e.prev[--r], e.prev[r] = n >= i ? n - i : 0;
		while (--t);
	}, ge = (e, t, n) => (t << e.hash_shift ^ n) & e.hash_mask, _e = (e) => {
		let t = e.state, n = t.pending;
		n > e.avail_out && (n = e.avail_out), n !== 0 && (e.output.set(t.pending_buf.subarray(t.pending_out, t.pending_out + n), e.next_out), e.next_out += n, t.pending_out += n, e.total_out += n, e.avail_out -= n, t.pending -= n, t.pending === 0 && (t.pending_out = 0));
	}, V = (e, t) => {
		i(e, e.block_start >= 0 ? e.block_start : -1, e.strstart - e.block_start, t), e.block_start = e.strstart, _e(e.strm);
	}, H = (e, t) => {
		e.pending_buf[e.pending++] = t;
	}, U = (e, t) => {
		e.pending_buf[e.pending++] = t >>> 8 & 255, e.pending_buf[e.pending++] = t & 255;
	}, W = (e, t, n, r) => {
		let i = e.avail_in;
		return i > r && (i = r), i === 0 ? 0 : (e.avail_in -= i, t.set(e.input.subarray(e.next_in, e.next_in + i), n), e.state.wrap === 1 ? e.adler = s(e.adler, t, i, n) : e.state.wrap === 2 && (e.adler = c(e.adler, t, i, n)), e.next_in += i, e.total_in += i, i);
	}, ve = (e, t) => {
		let n = e.max_chain_length, r = e.strstart, i, a, o = e.prev_length, s = e.nice_match, c = e.strstart > e.w_size - F ? e.strstart - (e.w_size - F) : 0, l = e.window, u = e.w_mask, d = e.prev, f = e.strstart + P, p = l[r + o - 1], m = l[r + o];
		e.prev_length >= e.good_match && (n >>= 2), s > e.lookahead && (s = e.lookahead);
		do
			if (i = t, l[i + o] === m && l[i + o - 1] === p && l[i] === l[r] && l[++i] === l[r + 1]) {
				r += 2, i++;
				do;
				while (l[++r] === l[++i] && l[++r] === l[++i] && l[++r] === l[++i] && l[++r] === l[++i] && l[++r] === l[++i] && l[++r] === l[++i] && l[++r] === l[++i] && l[++r] === l[++i] && r < f);
				if (a = P - (f - r), r = f - P, a > o) {
					if (e.match_start = t, o = a, a >= s) break;
					p = l[r + o - 1], m = l[r + o];
				}
			}
		while ((t = d[t & u]) > c && --n !== 0);
		return o <= e.lookahead ? o : e.lookahead;
	}, G = (e) => {
		let t = e.w_size, n, r, i;
		do {
			if (r = e.window_size - e.lookahead - e.strstart, e.strstart >= t + (t - F) && (e.window.set(e.window.subarray(t, t + t - r), 0), e.match_start -= t, e.strstart -= t, e.block_start -= t, e.insert > e.strstart && (e.insert = e.strstart), B(e), r += t), e.strm.avail_in === 0) break;
			if (n = W(e.strm, e.window, e.strstart + e.lookahead, r), e.lookahead += n, e.lookahead + e.insert >= N) for (i = e.strstart - e.insert, e.ins_h = e.window[i], e.ins_h = ge(e, e.ins_h, e.window[i + 1]); e.insert && (e.ins_h = ge(e, e.ins_h, e.window[i + N - 1]), e.prev[i & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = i, i++, e.insert--, !(e.lookahead + e.insert < N)););
		} while (e.lookahead < F && e.strm.avail_in !== 0);
	}, K = (e, t) => {
		let n = e.pending_buf_size - 5 > e.w_size ? e.w_size : e.pending_buf_size - 5, i, a, o, s = 0, c = e.strm.avail_in;
		do {
			if (i = 65535, o = e.bi_valid + 42 >> 3, e.strm.avail_out < o || (o = e.strm.avail_out - o, a = e.strstart - e.block_start, i > a + e.strm.avail_in && (i = a + e.strm.avail_in), i > o && (i = o), i < n && (i === 0 && t !== p || t === u || i !== a + e.strm.avail_in))) break;
			s = +(t === p && i === a + e.strm.avail_in), r(e, 0, 0, s), e.pending_buf[e.pending - 4] = i, e.pending_buf[e.pending - 3] = i >> 8, e.pending_buf[e.pending - 2] = ~i, e.pending_buf[e.pending - 1] = ~i >> 8, _e(e.strm), a && (a > i && (a = i), e.strm.output.set(e.window.subarray(e.block_start, e.block_start + a), e.strm.next_out), e.strm.next_out += a, e.strm.avail_out -= a, e.strm.total_out += a, e.block_start += a, i -= a), i && (W(e.strm, e.strm.output, e.strm.next_out, i), e.strm.next_out += i, e.strm.avail_out -= i, e.strm.total_out += i);
		} while (s === 0);
		return c -= e.strm.avail_in, c && (c >= e.w_size ? (e.matches = 2, e.window.set(e.strm.input.subarray(e.strm.next_in - e.w_size, e.strm.next_in), 0), e.strstart = e.w_size, e.insert = e.strstart) : (e.window_size - e.strstart <= c && (e.strstart -= e.w_size, e.window.set(e.window.subarray(e.w_size, e.w_size + e.strstart), 0), e.matches < 2 && e.matches++, e.insert > e.strstart && (e.insert = e.strstart)), e.window.set(e.strm.input.subarray(e.strm.next_in - c, e.strm.next_in), e.strstart), e.strstart += c, e.insert += c > e.w_size - e.insert ? e.w_size - e.insert : c), e.block_start = e.strstart), e.high_water < e.strstart && (e.high_water = e.strstart), s ? pe : t !== u && t !== p && e.strm.avail_in === 0 && e.strstart === e.block_start ? L : (o = e.window_size - e.strstart, e.strm.avail_in > o && e.block_start >= e.w_size && (e.block_start -= e.w_size, e.strstart -= e.w_size, e.window.set(e.window.subarray(e.w_size, e.w_size + e.strstart), 0), e.matches < 2 && e.matches++, o += e.w_size, e.insert > e.strstart && (e.insert = e.strstart)), o > e.strm.avail_in && (o = e.strm.avail_in), o && (W(e.strm, e.window, e.strstart, o), e.strstart += o, e.insert += o > e.w_size - e.insert ? e.w_size - e.insert : o), e.high_water < e.strstart && (e.high_water = e.strstart), o = e.bi_valid + 42 >> 3, o = e.pending_buf_size - o > 65535 ? 65535 : e.pending_buf_size - o, n = o > e.w_size ? e.w_size : o, a = e.strstart - e.block_start, (a >= n || (a || t === p) && t !== u && e.strm.avail_in === 0 && a <= o) && (i = a > o ? o : a, s = +(t === p && e.strm.avail_in === 0 && i === a), r(e, e.block_start, i, s), e.block_start += i, _e(e.strm)), s ? fe : de);
	}, ye = (e, t) => {
		let n, r;
		for (;;) {
			if (e.lookahead < F) {
				if (G(e), e.lookahead < F && t === u) return de;
				if (e.lookahead === 0) break;
			}
			if (n = 0, e.lookahead >= N && (e.ins_h = ge(e, e.ins_h, e.window[e.strstart + N - 1]), n = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart), n !== 0 && e.strstart - n <= e.w_size - F && (e.match_length = ve(e, n)), e.match_length >= N) {
				if (r = a(e, e.strstart - e.match_start, e.match_length - N), e.lookahead -= e.match_length, e.match_length <= e.max_lazy_match && e.lookahead >= N) {
					e.match_length--;
					do
						e.strstart++, e.ins_h = ge(e, e.ins_h, e.window[e.strstart + N - 1]), n = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart;
					while (--e.match_length !== 0);
					e.strstart++;
				} else e.strstart += e.match_length, e.match_length = 0, e.ins_h = e.window[e.strstart], e.ins_h = ge(e, e.ins_h, e.window[e.strstart + 1]);
			} else r = a(e, 0, e.window[e.strstart]), e.lookahead--, e.strstart++;
			if (r && (V(e, !1), e.strm.avail_out === 0)) return de;
		}
		return e.insert = e.strstart < N - 1 ? e.strstart : N - 1, t === p ? (V(e, !0), e.strm.avail_out === 0 ? fe : pe) : e.sym_next && (V(e, !1), e.strm.avail_out === 0) ? de : L;
	}, be = (e, t) => {
		let n, r, i;
		for (;;) {
			if (e.lookahead < F) {
				if (G(e), e.lookahead < F && t === u) return de;
				if (e.lookahead === 0) break;
			}
			if (n = 0, e.lookahead >= N && (e.ins_h = ge(e, e.ins_h, e.window[e.strstart + N - 1]), n = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart), e.prev_length = e.match_length, e.prev_match = e.match_start, e.match_length = N - 1, n !== 0 && e.prev_length < e.max_lazy_match && e.strstart - n <= e.w_size - F && (e.match_length = ve(e, n), e.match_length <= 5 && (e.strategy === x || e.match_length === N && e.strstart - e.match_start > 4096) && (e.match_length = N - 1)), e.prev_length >= N && e.match_length <= e.prev_length) {
				i = e.strstart + e.lookahead - N, r = a(e, e.strstart - 1 - e.prev_match, e.prev_length - N), e.lookahead -= e.prev_length - 1, e.prev_length -= 2;
				do
					++e.strstart <= i && (e.ins_h = ge(e, e.ins_h, e.window[e.strstart + N - 1]), n = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h], e.head[e.ins_h] = e.strstart);
				while (--e.prev_length !== 0);
				if (e.match_available = 0, e.match_length = N - 1, e.strstart++, r && (V(e, !1), e.strm.avail_out === 0)) return de;
			} else if (e.match_available) {
				if (r = a(e, 0, e.window[e.strstart - 1]), r && V(e, !1), e.strstart++, e.lookahead--, e.strm.avail_out === 0) return de;
			} else e.match_available = 1, e.strstart++, e.lookahead--;
		}
		return e.match_available &&= (r = a(e, 0, e.window[e.strstart - 1]), 0), e.insert = e.strstart < N - 1 ? e.strstart : N - 1, t === p ? (V(e, !0), e.strm.avail_out === 0 ? fe : pe) : e.sym_next && (V(e, !1), e.strm.avail_out === 0) ? de : L;
	}, q = (e, t) => {
		let n, r, i, o, s = e.window;
		for (;;) {
			if (e.lookahead <= P) {
				if (G(e), e.lookahead <= P && t === u) return de;
				if (e.lookahead === 0) break;
			}
			if (e.match_length = 0, e.lookahead >= N && e.strstart > 0 && (i = e.strstart - 1, r = s[i], r === s[++i] && r === s[++i] && r === s[++i])) {
				o = e.strstart + P;
				do;
				while (r === s[++i] && r === s[++i] && r === s[++i] && r === s[++i] && r === s[++i] && r === s[++i] && r === s[++i] && r === s[++i] && i < o);
				e.match_length = P - (o - i), e.match_length > e.lookahead && (e.match_length = e.lookahead);
			}
			if (e.match_length >= N ? (n = a(e, 1, e.match_length - N), e.lookahead -= e.match_length, e.strstart += e.match_length, e.match_length = 0) : (n = a(e, 0, e.window[e.strstart]), e.lookahead--, e.strstart++), n && (V(e, !1), e.strm.avail_out === 0)) return de;
		}
		return e.insert = 0, t === p ? (V(e, !0), e.strm.avail_out === 0 ? fe : pe) : e.sym_next && (V(e, !1), e.strm.avail_out === 0) ? de : L;
	}, xe = (e, t) => {
		let n;
		for (;;) {
			if (e.lookahead === 0 && (G(e), e.lookahead === 0)) {
				if (t === u) return de;
				break;
			}
			if (e.match_length = 0, n = a(e, 0, e.window[e.strstart]), e.lookahead--, e.strstart++, n && (V(e, !1), e.strm.avail_out === 0)) return de;
		}
		return e.insert = 0, t === p ? (V(e, !0), e.strm.avail_out === 0 ? fe : pe) : e.sym_next && (V(e, !1), e.strm.avail_out === 0) ? de : L;
	};
	function J(e, t, n, r, i) {
		this.good_length = e, this.max_lazy = t, this.nice_length = n, this.max_chain = r, this.func = i;
	}
	var Y = [
		new J(0, 0, 0, 0, K),
		new J(4, 4, 8, 4, ye),
		new J(4, 5, 16, 8, ye),
		new J(4, 6, 32, 32, ye),
		new J(4, 4, 16, 16, be),
		new J(8, 16, 32, 32, be),
		new J(8, 16, 128, 128, be),
		new J(8, 32, 128, 256, be),
		new J(32, 128, 258, 1024, be),
		new J(32, 258, 258, 4096, be)
	], Se = (e) => {
		e.window_size = 2 * e.w_size, he(e.head), e.max_lazy_match = Y[e.level].max_lazy, e.good_match = Y[e.level].good_length, e.nice_match = Y[e.level].nice_length, e.max_chain_length = Y[e.level].max_chain, e.strstart = 0, e.block_start = 0, e.lookahead = 0, e.insert = 0, e.match_length = e.prev_length = N - 1, e.match_available = 0, e.ins_h = 0;
	};
	function Ce() {
		this.strm = null, this.status = 0, this.pending_buf = null, this.pending_buf_size = 0, this.pending_out = 0, this.pending = 0, this.wrap = 0, this.gzhead = null, this.gzindex = 0, this.method = D, this.last_flush = -1, this.w_size = 0, this.w_bits = 0, this.w_mask = 0, this.window = null, this.window_size = 0, this.prev = null, this.head = null, this.ins_h = 0, this.hash_size = 0, this.hash_bits = 0, this.hash_mask = 0, this.hash_shift = 0, this.block_start = 0, this.match_length = 0, this.prev_match = 0, this.match_available = 0, this.strstart = 0, this.match_start = 0, this.lookahead = 0, this.prev_length = 0, this.max_chain_length = 0, this.max_lazy_match = 0, this.level = 0, this.strategy = 0, this.good_match = 0, this.nice_match = 0, this.dyn_ltree = new Uint16Array(te * 2), this.dyn_dtree = new Uint16Array((2 * j + 1) * 2), this.bl_tree = new Uint16Array((2 * M + 1) * 2), he(this.dyn_ltree), he(this.dyn_dtree), he(this.bl_tree), this.l_desc = null, this.d_desc = null, this.bl_desc = null, this.bl_count = new Uint16Array(ne + 1), this.heap = new Uint16Array(2 * ee + 1), he(this.heap), this.heap_len = 0, this.heap_max = 0, this.depth = new Uint16Array(2 * ee + 1), he(this.depth), this.sym_buf = 0, this.lit_bufsize = 0, this.sym_next = 0, this.sym_end = 0, this.opt_len = 0, this.static_len = 0, this.matches = 0, this.insert = 0, this.bi_buf = 0, this.bi_valid = 0;
	}
	var we = (e) => {
		if (!e) return 1;
		let t = e.state;
		return +(!t || t.strm !== e || t.status !== ie && t.status !== I && t.status !== ae && t.status !== oe && t.status !== se && t.status !== ce && t.status !== le && t.status !== ue);
	}, X = (e) => {
		if (we(e)) return z(e, _);
		e.total_in = e.total_out = 0, e.data_type = E;
		let t = e.state;
		return t.pending = 0, t.pending_out = 0, t.wrap < 0 && (t.wrap = -t.wrap), t.status = t.wrap === 2 ? I : t.wrap ? ie : le, e.adler = t.wrap === 2 ? 0 : 1, t.last_flush = -2, n(t), h;
	}, Te = (e) => {
		let t = X(e);
		return t === h && Se(e.state), t;
	}, Ee = (e, t) => we(e) || e.state.wrap !== 2 ? _ : (e.state.gzhead = t, h), Me = (e, t, n, r, i, a) => {
		if (!e) return _;
		let o = 1;
		if (t === b && (t = 6), r < 0 ? (o = 0, r = -r) : r > 15 && (o = 2, r -= 16), i < 1 || i > O || n !== D || r < 8 || r > 15 || t < 0 || t > 9 || a < 0 || a > w || r === 8 && o !== 1) return z(e, _);
		r === 8 && (r = 9);
		let s = new Ce();
		return e.state = s, s.strm = e, s.status = ie, s.wrap = o, s.gzhead = null, s.w_bits = r, s.w_size = 1 << s.w_bits, s.w_mask = s.w_size - 1, s.hash_bits = i + 7, s.hash_size = 1 << s.hash_bits, s.hash_mask = s.hash_size - 1, s.hash_shift = ~~((s.hash_bits + N - 1) / N), s.window = new Uint8Array(s.w_size * 2), s.head = new Uint16Array(s.hash_size), s.prev = new Uint16Array(s.w_size), s.lit_bufsize = 1 << i + 6, s.pending_buf_size = s.lit_bufsize * 4, s.pending_buf = new Uint8Array(s.pending_buf_size), s.sym_buf = s.lit_bufsize, s.sym_end = (s.lit_bufsize - 1) * 3, s.level = t, s.strategy = a, s.method = n, Te(e);
	}, Ne = (e, t) => Me(e, t, D, k, A, T), Pe = (e, t) => {
		if (we(e) || t > m || t < 0) return e ? z(e, _) : _;
		let n = e.state;
		if (!e.output || e.avail_in !== 0 && !e.input || n.status === ue && t !== p) return z(e, e.avail_out === 0 ? y : _);
		let i = n.last_flush;
		if (n.last_flush = t, n.pending !== 0) {
			if (_e(e), e.avail_out === 0) return n.last_flush = -1, h;
		} else if (e.avail_in === 0 && me(t) <= me(i) && t !== p) return z(e, y);
		if (n.status === ue && e.avail_in !== 0) return z(e, y);
		if (n.status === ie && n.wrap === 0 && (n.status = le), n.status === ie) {
			let t = D + (n.w_bits - 8 << 4) << 8, r = -1;
			if (r = n.strategy >= S || n.level < 2 ? 0 : n.level < 6 ? 1 : n.level === 6 ? 2 : 3, t |= r << 6, n.strstart !== 0 && (t |= re), t += 31 - t % 31, U(n, t), n.strstart !== 0 && (U(n, e.adler >>> 16), U(n, e.adler & 65535)), e.adler = 1, n.status = le, _e(e), n.pending !== 0) return n.last_flush = -1, h;
		}
		if (n.status === I) {
			if (e.adler = 0, H(n, 31), H(n, 139), H(n, 8), n.gzhead) H(n, +!!n.gzhead.text + (n.gzhead.hcrc ? 2 : 0) + (n.gzhead.extra ? 4 : 0) + (n.gzhead.name ? 8 : 0) + (n.gzhead.comment ? 16 : 0)), H(n, n.gzhead.time & 255), H(n, n.gzhead.time >> 8 & 255), H(n, n.gzhead.time >> 16 & 255), H(n, n.gzhead.time >> 24 & 255), H(n, n.level === 9 ? 2 : n.strategy >= S || n.level < 2 ? 4 : 0), H(n, n.gzhead.os & 255), n.gzhead.extra && n.gzhead.extra.length && (H(n, n.gzhead.extra.length & 255), H(n, n.gzhead.extra.length >> 8 & 255)), n.gzhead.hcrc && (e.adler = c(e.adler, n.pending_buf, n.pending, 0)), n.gzindex = 0, n.status = ae;
			else if (H(n, 0), H(n, 0), H(n, 0), H(n, 0), H(n, 0), H(n, n.level === 9 ? 2 : n.strategy >= S || n.level < 2 ? 4 : 0), H(n, R), n.status = le, _e(e), n.pending !== 0) return n.last_flush = -1, h;
		}
		if (n.status === ae) {
			if (n.gzhead.extra) {
				let t = n.pending, r = (n.gzhead.extra.length & 65535) - n.gzindex;
				for (; n.pending + r > n.pending_buf_size;) {
					let i = n.pending_buf_size - n.pending;
					if (n.pending_buf.set(n.gzhead.extra.subarray(n.gzindex, n.gzindex + i), n.pending), n.pending = n.pending_buf_size, n.gzhead.hcrc && n.pending > t && (e.adler = c(e.adler, n.pending_buf, n.pending - t, t)), n.gzindex += i, _e(e), n.pending !== 0) return n.last_flush = -1, h;
					t = 0, r -= i;
				}
				let i = new Uint8Array(n.gzhead.extra);
				n.pending_buf.set(i.subarray(n.gzindex, n.gzindex + r), n.pending), n.pending += r, n.gzhead.hcrc && n.pending > t && (e.adler = c(e.adler, n.pending_buf, n.pending - t, t)), n.gzindex = 0;
			}
			n.status = oe;
		}
		if (n.status === oe) {
			if (n.gzhead.name) {
				let t = n.pending, r;
				do {
					if (n.pending === n.pending_buf_size) {
						if (n.gzhead.hcrc && n.pending > t && (e.adler = c(e.adler, n.pending_buf, n.pending - t, t)), _e(e), n.pending !== 0) return n.last_flush = -1, h;
						t = 0;
					}
					r = n.gzindex < n.gzhead.name.length ? n.gzhead.name.charCodeAt(n.gzindex++) & 255 : 0, H(n, r);
				} while (r !== 0);
				n.gzhead.hcrc && n.pending > t && (e.adler = c(e.adler, n.pending_buf, n.pending - t, t)), n.gzindex = 0;
			}
			n.status = se;
		}
		if (n.status === se) {
			if (n.gzhead.comment) {
				let t = n.pending, r;
				do {
					if (n.pending === n.pending_buf_size) {
						if (n.gzhead.hcrc && n.pending > t && (e.adler = c(e.adler, n.pending_buf, n.pending - t, t)), _e(e), n.pending !== 0) return n.last_flush = -1, h;
						t = 0;
					}
					r = n.gzindex < n.gzhead.comment.length ? n.gzhead.comment.charCodeAt(n.gzindex++) & 255 : 0, H(n, r);
				} while (r !== 0);
				n.gzhead.hcrc && n.pending > t && (e.adler = c(e.adler, n.pending_buf, n.pending - t, t));
			}
			n.status = ce;
		}
		if (n.status === ce) {
			if (n.gzhead.hcrc) {
				if (n.pending + 2 > n.pending_buf_size && (_e(e), n.pending !== 0)) return n.last_flush = -1, h;
				H(n, e.adler & 255), H(n, e.adler >> 8 & 255), e.adler = 0;
			}
			if (n.status = le, _e(e), n.pending !== 0) return n.last_flush = -1, h;
		}
		if (e.avail_in !== 0 || n.lookahead !== 0 || t !== u && n.status !== ue) {
			let i = n.level === 0 ? K(n, t) : n.strategy === S ? xe(n, t) : n.strategy === C ? q(n, t) : Y[n.level].func(n, t);
			if ((i === fe || i === pe) && (n.status = ue), i === de || i === fe) return e.avail_out === 0 && (n.last_flush = -1), h;
			if (i === L && (t === d ? o(n) : t !== m && (r(n, 0, 0, !1), t === f && (he(n.head), n.lookahead === 0 && (n.strstart = 0, n.block_start = 0, n.insert = 0))), _e(e), e.avail_out === 0)) return n.last_flush = -1, h;
		}
		return t === p ? n.wrap <= 0 ? g : (n.wrap === 2 ? (H(n, e.adler & 255), H(n, e.adler >> 8 & 255), H(n, e.adler >> 16 & 255), H(n, e.adler >> 24 & 255), H(n, e.total_in & 255), H(n, e.total_in >> 8 & 255), H(n, e.total_in >> 16 & 255), H(n, e.total_in >> 24 & 255)) : (U(n, e.adler >>> 16), U(n, e.adler & 65535)), _e(e), n.wrap > 0 && (n.wrap = -n.wrap), n.pending === 0 ? g : h) : h;
	}, Fe = (e) => {
		if (we(e)) return _;
		let t = e.state.status;
		return e.state = null, t === le ? z(e, v) : h;
	}, Ie = (e, t) => {
		let n = t.length;
		if (we(e)) return _;
		let r = e.state, i = r.wrap;
		if (i === 2 || i === 1 && r.status !== ie || r.lookahead) return _;
		if (i === 1 && (e.adler = s(e.adler, t, n, 0)), r.wrap = 0, n >= r.w_size) {
			i === 0 && (he(r.head), r.strstart = 0, r.block_start = 0, r.insert = 0);
			let e = new Uint8Array(r.w_size);
			e.set(t.subarray(n - r.w_size, n), 0), t = e, n = r.w_size;
		}
		let a = e.avail_in, o = e.next_in, c = e.input;
		for (e.avail_in = n, e.next_in = 0, e.input = t, G(r); r.lookahead >= N;) {
			let e = r.strstart, t = r.lookahead - (N - 1);
			do
				r.ins_h = ge(r, r.ins_h, r.window[e + N - 1]), r.prev[e & r.w_mask] = r.head[r.ins_h], r.head[r.ins_h] = e, e++;
			while (--t);
			r.strstart = e, r.lookahead = N - 1, G(r);
		}
		return r.strstart += r.lookahead, r.block_start = r.strstart, r.insert = r.lookahead, r.lookahead = 0, r.match_length = r.prev_length = N - 1, r.match_available = 0, e.next_in = o, e.input = c, e.avail_in = a, r.wrap = i, h;
	};
	t.exports.deflateInit = Ne, t.exports.deflateInit2 = Me, t.exports.deflateReset = Te, t.exports.deflateResetKeep = X, t.exports.deflateSetHeader = Ee, t.exports.deflate = Pe, t.exports.deflateEnd = Fe, t.exports.deflateSetDictionary = Ie, t.exports.deflateInfo = "pako deflate (from Nodeca project)";
}), Ne = X((e, t) => {
	var n = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
	t.exports.assign = function(e) {
		let t = Array.prototype.slice.call(arguments, 1);
		for (; t.length;) {
			let r = t.shift();
			if (r) {
				if (typeof r != "object") throw TypeError(r + "must be non-object");
				for (let t in r) n(r, t) && (e[t] = r[t]);
			}
		}
		return e;
	}, t.exports.flattenChunks = (e) => {
		let t = 0;
		for (let n = 0, r = e.length; n < r; n++) t += e[n].length;
		let n = new Uint8Array(t);
		for (let t = 0, r = 0, i = e.length; t < i; t++) {
			let i = e[t];
			n.set(i, r), r += i.length;
		}
		return n;
	};
}), Pe = X((e, t) => {
	var n = !0;
	try {
		String.fromCharCode.apply(null, /* @__PURE__ */ new Uint8Array(1));
	} catch {
		n = !1;
	}
	var r = /* @__PURE__ */ new Uint8Array(256);
	for (let e = 0; e < 256; e++) r[e] = e >= 252 ? 6 : e >= 248 ? 5 : e >= 240 ? 4 : e >= 224 ? 3 : e >= 192 ? 2 : 1;
	r[254] = r[254] = 1, t.exports.string2buf = (e) => {
		if (typeof TextEncoder == "function" && TextEncoder.prototype.encode) return new TextEncoder().encode(e);
		let t, n, r, i, a, o = e.length, s = 0;
		for (i = 0; i < o; i++) n = e.charCodeAt(i), (n & 64512) == 55296 && i + 1 < o && (r = e.charCodeAt(i + 1), (r & 64512) == 56320 && (n = 65536 + (n - 55296 << 10) + (r - 56320), i++)), s += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
		for (t = new Uint8Array(s), a = 0, i = 0; a < s; i++) n = e.charCodeAt(i), (n & 64512) == 55296 && i + 1 < o && (r = e.charCodeAt(i + 1), (r & 64512) == 56320 && (n = 65536 + (n - 55296 << 10) + (r - 56320), i++)), n < 128 ? t[a++] = n : n < 2048 ? (t[a++] = 192 | n >>> 6, t[a++] = 128 | n & 63) : n < 65536 ? (t[a++] = 224 | n >>> 12, t[a++] = 128 | n >>> 6 & 63, t[a++] = 128 | n & 63) : (t[a++] = 240 | n >>> 18, t[a++] = 128 | n >>> 12 & 63, t[a++] = 128 | n >>> 6 & 63, t[a++] = 128 | n & 63);
		return t;
	};
	var i = (e, t) => {
		if (t < 65534 && e.subarray && n) return String.fromCharCode.apply(null, e.length === t ? e : e.subarray(0, t));
		let r = "";
		for (let n = 0; n < t; n++) r += String.fromCharCode(e[n]);
		return r;
	};
	t.exports.buf2string = (e, t) => {
		let n = t || e.length;
		if (typeof TextDecoder == "function" && TextDecoder.prototype.decode) return new TextDecoder().decode(e.subarray(0, t));
		let a, o, s = Array(n * 2);
		for (o = 0, a = 0; a < n;) {
			let t = e[a++];
			if (t < 128) {
				s[o++] = t;
				continue;
			}
			let i = r[t];
			if (i > 4) s[o++] = 65533, a += i - 1;
			else {
				for (t &= i === 2 ? 31 : i === 3 ? 15 : 7; i > 1 && a < n;) t = t << 6 | e[a++] & 63, i--;
				i > 1 ? s[o++] = 65533 : t < 65536 ? s[o++] = t : (t -= 65536, s[o++] = 55296 | t >> 10 & 1023, s[o++] = 56320 | t & 1023);
			}
		}
		return i(s, o);
	}, t.exports.utf8border = (e, t) => {
		t ||= e.length, t > e.length && (t = e.length);
		let n = t - 1;
		for (; n >= 0 && (e[n] & 192) == 128;) n--;
		return n < 0 || n === 0 ? t : n + r[e[n]] > t ? n : t;
	};
}), Fe = X((e, t) => {
	t.exports = function() {
		this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0;
	};
}), Ie = X((e, t) => {
	var n = Me(), r = Ne(), i = Pe(), a = Ae(), o = Fe(), s = Object.prototype.toString, { Z_NO_FLUSH: c, Z_SYNC_FLUSH: l, Z_FULL_FLUSH: u, Z_FINISH: d, Z_OK: f, Z_STREAM_END: p, Z_DEFAULT_COMPRESSION: m, Z_DEFAULT_STRATEGY: h, Z_DEFLATED: g } = je();
	function _(e) {
		this.options = r.assign({
			level: m,
			method: g,
			chunkSize: 16384,
			windowBits: 15,
			memLevel: 8,
			strategy: h
		}, e || {});
		let t = this.options;
		t.raw && t.windowBits > 0 ? t.windowBits = -t.windowBits : t.gzip && t.windowBits > 0 && t.windowBits < 16 && (t.windowBits += 16), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new o(), this.strm.avail_out = 0;
		let c = n.deflateInit2(this.strm, t.level, t.method, t.windowBits, t.memLevel, t.strategy);
		if (c !== f) throw Error(a[c]);
		if (t.header && n.deflateSetHeader(this.strm, t.header), t.dictionary) {
			let e;
			if (e = typeof t.dictionary == "string" ? i.string2buf(t.dictionary) : s.call(t.dictionary) === "[object ArrayBuffer]" ? new Uint8Array(t.dictionary) : t.dictionary, c = n.deflateSetDictionary(this.strm, e), c !== f) throw Error(a[c]);
			this._dict_set = !0;
		}
	}
	_.prototype.push = function(e, t) {
		let r = this.strm, a = this.options.chunkSize, o, m;
		if (this.ended) return !1;
		for (m = t === ~~t ? t : t === !0 ? d : c, r.input = typeof e == "string" ? i.string2buf(e) : s.call(e) === "[object ArrayBuffer]" ? new Uint8Array(e) : e, r.next_in = 0, r.avail_in = r.input.length;;) if (r.avail_out === 0 && (r.output = new Uint8Array(a), r.next_out = 0, r.avail_out = a), (m === l || m === u) && r.avail_out <= 6) this.onData(r.output.subarray(0, r.next_out)), r.avail_out = 0;
		else {
			if (o = n.deflate(r, m), o === p) return r.next_out > 0 && this.onData(r.output.subarray(0, r.next_out)), o = n.deflateEnd(this.strm), this.onEnd(o), this.ended = !0, o === f;
			if (r.avail_out === 0) this.onData(r.output);
			else if (m > 0 && r.next_out > 0) this.onData(r.output.subarray(0, r.next_out)), r.avail_out = 0;
			else if (r.avail_in === 0) break;
		}
		return !0;
	}, _.prototype.onData = function(e) {
		this.chunks.push(e);
	}, _.prototype.onEnd = function(e) {
		e === f && (this.result = r.flattenChunks(this.chunks)), this.chunks = [], this.err = e, this.msg = this.strm.msg;
	};
	function v(e, t) {
		let n = new _(t);
		if (n.push(e, !0), n.err) throw n.msg || a[n.err];
		return n.result;
	}
	t.exports.Deflate = _, t.exports.deflate = v, t.exports.deflateRaw = function(e, t) {
		return t ||= {}, t.raw = !0, v(e, t);
	}, t.exports.gzip = function(e, t) {
		return t ||= {}, t.gzip = !0, v(e, t);
	}, t.exports.constants = je();
}), Le = X((e, t) => {
	t.exports = function(e, t) {
		let n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E = e.state;
		n = e.next_in, w = e.input, r = n + (e.avail_in - 5), i = e.next_out, T = e.output, a = i - (t - e.avail_out), o = i + (e.avail_out - 257), s = E.dmax, c = E.wsize, l = E.whave, u = E.wnext, d = E.window, f = E.hold, p = E.bits, m = E.lencode, h = E.distcode, g = (1 << E.lenbits) - 1, _ = (1 << E.distbits) - 1;
		e: do
			for (p < 15 && (f += w[n++] << p, p += 8, f += w[n++] << p, p += 8), v = m[f & g];;) {
				if (y = v >>> 24, f >>>= y, p -= y, y = v >>> 16 & 255, y === 0) T[i++] = v & 65535;
				else if (y & 16) for (b = v & 65535, y &= 15, y && (p < y && (f += w[n++] << p, p += 8), b += f & (1 << y) - 1, f >>>= y, p -= y), p < 15 && (f += w[n++] << p, p += 8, f += w[n++] << p, p += 8), v = h[f & _];;) {
					if (y = v >>> 24, f >>>= y, p -= y, y = v >>> 16 & 255, y & 16) {
						if (x = v & 65535, y &= 15, p < y && (f += w[n++] << p, p += 8, p < y && (f += w[n++] << p, p += 8)), x += f & (1 << y) - 1, x > s) {
							e.msg = "invalid distance too far back", E.mode = 16209;
							break e;
						}
						if (f >>>= y, p -= y, y = i - a, x > y) {
							if (y = x - y, y > l && E.sane) {
								e.msg = "invalid distance too far back", E.mode = 16209;
								break e;
							}
							if (S = 0, C = d, u === 0) {
								if (S += c - y, y < b) {
									b -= y;
									do
										T[i++] = d[S++];
									while (--y);
									S = i - x, C = T;
								}
							} else if (u < y) {
								if (S += c + u - y, y -= u, y < b) {
									b -= y;
									do
										T[i++] = d[S++];
									while (--y);
									if (S = 0, u < b) {
										y = u, b -= y;
										do
											T[i++] = d[S++];
										while (--y);
										S = i - x, C = T;
									}
								}
							} else if (S += u - y, y < b) {
								b -= y;
								do
									T[i++] = d[S++];
								while (--y);
								S = i - x, C = T;
							}
							for (; b > 2;) T[i++] = C[S++], T[i++] = C[S++], T[i++] = C[S++], b -= 3;
							b && (T[i++] = C[S++], b > 1 && (T[i++] = C[S++]));
						} else {
							S = i - x;
							do
								T[i++] = T[S++], T[i++] = T[S++], T[i++] = T[S++], b -= 3;
							while (b > 2);
							b && (T[i++] = T[S++], b > 1 && (T[i++] = T[S++]));
						}
					} else if (y & 64) {
						e.msg = "invalid distance code", E.mode = 16209;
						break e;
					} else {
						v = h[(v & 65535) + (f & (1 << y) - 1)];
						continue;
					}
					break;
				}
				else if (!(y & 64)) {
					v = m[(v & 65535) + (f & (1 << y) - 1)];
					continue;
				} else if (y & 32) {
					E.mode = 16191;
					break e;
				} else {
					e.msg = "invalid literal/length code", E.mode = 16209;
					break e;
				}
				break;
			}
		while (n < r && i < o);
		b = p >> 3, n -= b, p -= b << 3, f &= (1 << p) - 1, e.next_in = n, e.next_out = i, e.avail_in = n < r ? 5 + (r - n) : 5 - (n - r), e.avail_out = i < o ? 257 + (o - i) : 257 - (i - o), E.hold = f, E.bits = p;
	};
}), Re = X((e, t) => {
	var n = new Uint16Array([
		3,
		4,
		5,
		6,
		7,
		8,
		9,
		10,
		11,
		13,
		15,
		17,
		19,
		23,
		27,
		31,
		35,
		43,
		51,
		59,
		67,
		83,
		99,
		115,
		131,
		163,
		195,
		227,
		258,
		0,
		0
	]), r = new Uint8Array([
		16,
		16,
		16,
		16,
		16,
		16,
		16,
		16,
		17,
		17,
		17,
		17,
		18,
		18,
		18,
		18,
		19,
		19,
		19,
		19,
		20,
		20,
		20,
		20,
		21,
		21,
		21,
		21,
		16,
		72,
		78
	]), i = new Uint16Array([
		1,
		2,
		3,
		4,
		5,
		7,
		9,
		13,
		17,
		25,
		33,
		49,
		65,
		97,
		129,
		193,
		257,
		385,
		513,
		769,
		1025,
		1537,
		2049,
		3073,
		4097,
		6145,
		8193,
		12289,
		16385,
		24577,
		0,
		0
	]), a = new Uint8Array([
		16,
		16,
		16,
		16,
		17,
		17,
		18,
		18,
		19,
		19,
		20,
		20,
		21,
		21,
		22,
		22,
		23,
		23,
		24,
		24,
		25,
		25,
		26,
		26,
		27,
		27,
		28,
		28,
		29,
		29,
		64,
		64
	]);
	t.exports = (e, t, o, s, c, l, u, d) => {
		let f = d.bits, p = 0, m = 0, h = 0, g = 0, _ = 0, v = 0, y = 0, b = 0, x = 0, S = 0, C, w, T, E, D, O = null, k, A = /* @__PURE__ */ new Uint16Array(16), ee = /* @__PURE__ */ new Uint16Array(16), j = null, M, te, ne;
		for (p = 0; p <= 15; p++) A[p] = 0;
		for (m = 0; m < s; m++) A[t[o + m]]++;
		for (_ = f, g = 15; g >= 1 && A[g] === 0; g--);
		if (_ > g && (_ = g), g === 0) return c[l++] = 20971520, c[l++] = 20971520, d.bits = 1, 0;
		for (h = 1; h < g && A[h] === 0; h++);
		for (_ < h && (_ = h), b = 1, p = 1; p <= 15; p++) if (b <<= 1, b -= A[p], b < 0) return -1;
		if (b > 0 && (e === 0 || g !== 1)) return -1;
		for (ee[1] = 0, p = 1; p < 15; p++) ee[p + 1] = ee[p] + A[p];
		for (m = 0; m < s; m++) t[o + m] !== 0 && (u[ee[t[o + m]]++] = m);
		if (e === 0 ? (O = j = u, k = 20) : e === 1 ? (O = n, j = r, k = 257) : (O = i, j = a, k = 0), S = 0, m = 0, p = h, D = l, v = _, y = 0, T = -1, x = 1 << _, E = x - 1, e === 1 && x > 852 || e === 2 && x > 592) return 1;
		for (;;) {
			M = p - y, u[m] + 1 < k ? (te = 0, ne = u[m]) : u[m] >= k ? (te = j[u[m] - k], ne = O[u[m] - k]) : (te = 96, ne = 0), C = 1 << p - y, w = 1 << v, h = w;
			do
				w -= C, c[D + (S >> y) + w] = M << 24 | te << 16 | ne;
			while (w !== 0);
			for (C = 1 << p - 1; S & C;) C >>= 1;
			if (C === 0 ? S = 0 : (S &= C - 1, S += C), m++, --A[p] === 0) {
				if (p === g) break;
				p = t[o + u[m]];
			}
			if (p > _ && (S & E) !== T) {
				for (y === 0 && (y = _), D += h, v = p - y, b = 1 << v; v + y < g && (b -= A[v + y], !(b <= 0));) v++, b <<= 1;
				if (x += 1 << v, e === 1 && x > 852 || e === 2 && x > 592) return 1;
				T = S & E, c[T] = _ << 24 | v << 16 | D - l;
			}
		}
		return S !== 0 && (c[D + S] = p - y << 24 | 4194304), d.bits = _, 0;
	};
}), ze = X((e, t) => {
	var n = Oe(), r = ke(), i = Le(), a = Re(), o = 0, s = 1, c = 2, { Z_FINISH: l, Z_BLOCK: u, Z_TREES: d, Z_OK: f, Z_STREAM_END: p, Z_NEED_DICT: m, Z_STREAM_ERROR: h, Z_DATA_ERROR: g, Z_MEM_ERROR: _, Z_BUF_ERROR: v, Z_DEFLATED: y } = je(), b = 16180, x = 16181, S = 16182, C = 16183, w = 16184, T = 16185, E = 16186, D = 16187, O = 16188, k = 16189, A = 16190, ee = 16191, j = 16192, M = 16193, te = 16194, ne = 16195, N = 16196, P = 16197, F = 16198, re = 16199, ie = 16200, I = 16201, ae = 16202, oe = 16203, se = 16204, ce = 16205, le = 16206, ue = 16207, de = 16208, L = 16209, fe = 16210, pe = 16211, R = 852, z = 592, me = 15, he = (e) => (e >>> 24 & 255) + (e >>> 8 & 65280) + ((e & 65280) << 8) + ((e & 255) << 24);
	function B() {
		this.strm = null, this.mode = 0, this.last = !1, this.wrap = 0, this.havedict = !1, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = /* @__PURE__ */ new Uint16Array(320), this.work = /* @__PURE__ */ new Uint16Array(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0;
	}
	var ge = (e) => {
		if (!e) return 1;
		let t = e.state;
		return +(!t || t.strm !== e || t.mode < b || t.mode > pe);
	}, _e = (e) => {
		if (ge(e)) return h;
		let t = e.state;
		return e.total_in = e.total_out = t.total = 0, e.msg = "", t.wrap && (e.adler = t.wrap & 1), t.mode = b, t.last = 0, t.havedict = 0, t.flags = -1, t.dmax = 32768, t.head = null, t.hold = 0, t.bits = 0, t.lencode = t.lendyn = new Int32Array(R), t.distcode = t.distdyn = new Int32Array(z), t.sane = 1, t.back = -1, f;
	}, V = (e) => {
		if (ge(e)) return h;
		let t = e.state;
		return t.wsize = 0, t.whave = 0, t.wnext = 0, _e(e);
	}, H = (e, t) => {
		let n;
		if (ge(e)) return h;
		let r = e.state;
		return t < 0 ? (n = 0, t = -t) : (n = (t >> 4) + 5, t < 48 && (t &= 15)), t && (t < 8 || t > 15) ? h : (r.window !== null && r.wbits !== t && (r.window = null), r.wrap = n, r.wbits = t, V(e));
	}, U = (e, t) => {
		if (!e) return h;
		let n = new B();
		e.state = n, n.strm = e, n.window = null, n.mode = b;
		let r = H(e, t);
		return r !== f && (e.state = null), r;
	}, W = (e) => U(e, me), ve = !0, G, K, ye = (e) => {
		if (ve) {
			G = /* @__PURE__ */ new Int32Array(512), K = /* @__PURE__ */ new Int32Array(32);
			let t = 0;
			for (; t < 144;) e.lens[t++] = 8;
			for (; t < 256;) e.lens[t++] = 9;
			for (; t < 280;) e.lens[t++] = 7;
			for (; t < 288;) e.lens[t++] = 8;
			for (a(s, e.lens, 0, 288, G, 0, e.work, { bits: 9 }), t = 0; t < 32;) e.lens[t++] = 5;
			a(c, e.lens, 0, 32, K, 0, e.work, { bits: 5 }), ve = !1;
		}
		e.lencode = G, e.lenbits = 9, e.distcode = K, e.distbits = 5;
	}, be = (e, t, n, r) => {
		let i, a = e.state;
		return a.window === null && (a.wsize = 1 << a.wbits, a.wnext = 0, a.whave = 0, a.window = new Uint8Array(a.wsize)), r >= a.wsize ? (a.window.set(t.subarray(n - a.wsize, n), 0), a.wnext = 0, a.whave = a.wsize) : (i = a.wsize - a.wnext, i > r && (i = r), a.window.set(t.subarray(n - r, n - r + i), a.wnext), r -= i, r ? (a.window.set(t.subarray(n - r, n), 0), a.wnext = r, a.whave = a.wsize) : (a.wnext += i, a.wnext === a.wsize && (a.wnext = 0), a.whave < a.wsize && (a.whave += i))), 0;
	}, q = (e, t) => {
		let R, z, me, B, _e, V, H, U, W, ve, G, K, q, xe, J = 0, Y, Se, Ce, we, X, Te, Ee, De, Oe = /* @__PURE__ */ new Uint8Array(4), ke, Ae, je = new Uint8Array([
			16,
			17,
			18,
			0,
			8,
			7,
			9,
			6,
			10,
			5,
			11,
			4,
			12,
			3,
			13,
			2,
			14,
			1,
			15
		]);
		if (ge(e) || !e.output || !e.input && e.avail_in !== 0) return h;
		R = e.state, R.mode === ee && (R.mode = j), _e = e.next_out, me = e.output, H = e.avail_out, B = e.next_in, z = e.input, V = e.avail_in, U = R.hold, W = R.bits, ve = V, G = H, De = f;
		e: for (;;) switch (R.mode) {
			case b:
				if (R.wrap === 0) {
					R.mode = j;
					break;
				}
				for (; W < 16;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				if (R.wrap & 2 && U === 35615) {
					R.wbits === 0 && (R.wbits = 15), R.check = 0, Oe[0] = U & 255, Oe[1] = U >>> 8 & 255, R.check = r(R.check, Oe, 2, 0), U = 0, W = 0, R.mode = x;
					break;
				}
				if (R.head && (R.head.done = !1), !(R.wrap & 1) || (((U & 255) << 8) + (U >> 8)) % 31) {
					e.msg = "incorrect header check", R.mode = L;
					break;
				}
				if ((U & 15) !== y) {
					e.msg = "unknown compression method", R.mode = L;
					break;
				}
				if (U >>>= 4, W -= 4, Ee = (U & 15) + 8, R.wbits === 0 && (R.wbits = Ee), Ee > 15 || Ee > R.wbits) {
					e.msg = "invalid window size", R.mode = L;
					break;
				}
				R.dmax = 1 << R.wbits, R.flags = 0, e.adler = R.check = 1, R.mode = U & 512 ? k : ee, U = 0, W = 0;
				break;
			case x:
				for (; W < 16;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				if (R.flags = U, (R.flags & 255) !== y) {
					e.msg = "unknown compression method", R.mode = L;
					break;
				}
				if (R.flags & 57344) {
					e.msg = "unknown header flags set", R.mode = L;
					break;
				}
				R.head && (R.head.text = U >> 8 & 1), R.flags & 512 && R.wrap & 4 && (Oe[0] = U & 255, Oe[1] = U >>> 8 & 255, R.check = r(R.check, Oe, 2, 0)), U = 0, W = 0, R.mode = S;
			case S:
				for (; W < 32;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				R.head && (R.head.time = U), R.flags & 512 && R.wrap & 4 && (Oe[0] = U & 255, Oe[1] = U >>> 8 & 255, Oe[2] = U >>> 16 & 255, Oe[3] = U >>> 24 & 255, R.check = r(R.check, Oe, 4, 0)), U = 0, W = 0, R.mode = C;
			case C:
				for (; W < 16;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				R.head && (R.head.xflags = U & 255, R.head.os = U >> 8), R.flags & 512 && R.wrap & 4 && (Oe[0] = U & 255, Oe[1] = U >>> 8 & 255, R.check = r(R.check, Oe, 2, 0)), U = 0, W = 0, R.mode = w;
			case w:
				if (R.flags & 1024) {
					for (; W < 16;) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					R.length = U, R.head && (R.head.extra_len = U), R.flags & 512 && R.wrap & 4 && (Oe[0] = U & 255, Oe[1] = U >>> 8 & 255, R.check = r(R.check, Oe, 2, 0)), U = 0, W = 0;
				} else R.head && (R.head.extra = null);
				R.mode = T;
			case T:
				if (R.flags & 1024 && (K = R.length, K > V && (K = V), K && (R.head && (Ee = R.head.extra_len - R.length, R.head.extra || (R.head.extra = new Uint8Array(R.head.extra_len)), R.head.extra.set(z.subarray(B, B + K), Ee)), R.flags & 512 && R.wrap & 4 && (R.check = r(R.check, z, K, B)), V -= K, B += K, R.length -= K), R.length)) break e;
				R.length = 0, R.mode = E;
			case E:
				if (R.flags & 2048) {
					if (V === 0) break e;
					K = 0;
					do
						Ee = z[B + K++], R.head && Ee && R.length < 65536 && (R.head.name += String.fromCharCode(Ee));
					while (Ee && K < V);
					if (R.flags & 512 && R.wrap & 4 && (R.check = r(R.check, z, K, B)), V -= K, B += K, Ee) break e;
				} else R.head && (R.head.name = null);
				R.length = 0, R.mode = D;
			case D:
				if (R.flags & 4096) {
					if (V === 0) break e;
					K = 0;
					do
						Ee = z[B + K++], R.head && Ee && R.length < 65536 && (R.head.comment += String.fromCharCode(Ee));
					while (Ee && K < V);
					if (R.flags & 512 && R.wrap & 4 && (R.check = r(R.check, z, K, B)), V -= K, B += K, Ee) break e;
				} else R.head && (R.head.comment = null);
				R.mode = O;
			case O:
				if (R.flags & 512) {
					for (; W < 16;) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					if (R.wrap & 4 && U !== (R.check & 65535)) {
						e.msg = "header crc mismatch", R.mode = L;
						break;
					}
					U = 0, W = 0;
				}
				R.head && (R.head.hcrc = R.flags >> 9 & 1, R.head.done = !0), e.adler = R.check = 0, R.mode = ee;
				break;
			case k:
				for (; W < 32;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				e.adler = R.check = he(U), U = 0, W = 0, R.mode = A;
			case A:
				if (R.havedict === 0) return e.next_out = _e, e.avail_out = H, e.next_in = B, e.avail_in = V, R.hold = U, R.bits = W, m;
				e.adler = R.check = 1, R.mode = ee;
			case ee: if (t === u || t === d) break e;
			case j:
				if (R.last) {
					U >>>= W & 7, W -= W & 7, R.mode = le;
					break;
				}
				for (; W < 3;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				switch (R.last = U & 1, U >>>= 1, --W, U & 3) {
					case 0:
						R.mode = M;
						break;
					case 1:
						if (ye(R), R.mode = re, t === d) {
							U >>>= 2, W -= 2;
							break e;
						}
						break;
					case 2:
						R.mode = N;
						break;
					case 3: e.msg = "invalid block type", R.mode = L;
				}
				U >>>= 2, W -= 2;
				break;
			case M:
				for (U >>>= W & 7, W -= W & 7; W < 32;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				if ((U & 65535) != (U >>> 16 ^ 65535)) {
					e.msg = "invalid stored block lengths", R.mode = L;
					break;
				}
				if (R.length = U & 65535, U = 0, W = 0, R.mode = te, t === d) break e;
			case te: R.mode = ne;
			case ne:
				if (K = R.length, K) {
					if (K > V && (K = V), K > H && (K = H), K === 0) break e;
					me.set(z.subarray(B, B + K), _e), V -= K, B += K, H -= K, _e += K, R.length -= K;
					break;
				}
				R.mode = ee;
				break;
			case N:
				for (; W < 14;) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				if (R.nlen = (U & 31) + 257, U >>>= 5, W -= 5, R.ndist = (U & 31) + 1, U >>>= 5, W -= 5, R.ncode = (U & 15) + 4, U >>>= 4, W -= 4, R.nlen > 286 || R.ndist > 30) {
					e.msg = "too many length or distance symbols", R.mode = L;
					break;
				}
				R.have = 0, R.mode = P;
			case P:
				for (; R.have < R.ncode;) {
					for (; W < 3;) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					R.lens[je[R.have++]] = U & 7, U >>>= 3, W -= 3;
				}
				for (; R.have < 19;) R.lens[je[R.have++]] = 0;
				if (R.lencode = R.lendyn, R.lenbits = 7, ke = { bits: R.lenbits }, De = a(o, R.lens, 0, 19, R.lencode, 0, R.work, ke), R.lenbits = ke.bits, De) {
					e.msg = "invalid code lengths set", R.mode = L;
					break;
				}
				R.have = 0, R.mode = F;
			case F:
				for (; R.have < R.nlen + R.ndist;) {
					for (; J = R.lencode[U & (1 << R.lenbits) - 1], Y = J >>> 24, Se = J >>> 16 & 255, Ce = J & 65535, !(Y <= W);) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					if (Ce < 16) U >>>= Y, W -= Y, R.lens[R.have++] = Ce;
					else {
						if (Ce === 16) {
							for (Ae = Y + 2; W < Ae;) {
								if (V === 0) break e;
								V--, U += z[B++] << W, W += 8;
							}
							if (U >>>= Y, W -= Y, R.have === 0) {
								e.msg = "invalid bit length repeat", R.mode = L;
								break;
							}
							Ee = R.lens[R.have - 1], K = 3 + (U & 3), U >>>= 2, W -= 2;
						} else if (Ce === 17) {
							for (Ae = Y + 3; W < Ae;) {
								if (V === 0) break e;
								V--, U += z[B++] << W, W += 8;
							}
							U >>>= Y, W -= Y, Ee = 0, K = 3 + (U & 7), U >>>= 3, W -= 3;
						} else {
							for (Ae = Y + 7; W < Ae;) {
								if (V === 0) break e;
								V--, U += z[B++] << W, W += 8;
							}
							U >>>= Y, W -= Y, Ee = 0, K = 11 + (U & 127), U >>>= 7, W -= 7;
						}
						if (R.have + K > R.nlen + R.ndist) {
							e.msg = "invalid bit length repeat", R.mode = L;
							break;
						}
						for (; K--;) R.lens[R.have++] = Ee;
					}
				}
				if (R.mode === L) break;
				if (R.lens[256] === 0) {
					e.msg = "invalid code -- missing end-of-block", R.mode = L;
					break;
				}
				if (R.lenbits = 9, ke = { bits: R.lenbits }, De = a(s, R.lens, 0, R.nlen, R.lencode, 0, R.work, ke), R.lenbits = ke.bits, De) {
					e.msg = "invalid literal/lengths set", R.mode = L;
					break;
				}
				if (R.distbits = 6, R.distcode = R.distdyn, ke = { bits: R.distbits }, De = a(c, R.lens, R.nlen, R.ndist, R.distcode, 0, R.work, ke), R.distbits = ke.bits, De) {
					e.msg = "invalid distances set", R.mode = L;
					break;
				}
				if (R.mode = re, t === d) break e;
			case re: R.mode = ie;
			case ie:
				if (V >= 6 && H >= 258) {
					e.next_out = _e, e.avail_out = H, e.next_in = B, e.avail_in = V, R.hold = U, R.bits = W, i(e, G), _e = e.next_out, me = e.output, H = e.avail_out, B = e.next_in, z = e.input, V = e.avail_in, U = R.hold, W = R.bits, R.mode === ee && (R.back = -1);
					break;
				}
				for (R.back = 0; J = R.lencode[U & (1 << R.lenbits) - 1], Y = J >>> 24, Se = J >>> 16 & 255, Ce = J & 65535, !(Y <= W);) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				if (Se && !(Se & 240)) {
					for (we = Y, X = Se, Te = Ce; J = R.lencode[Te + ((U & (1 << we + X) - 1) >> we)], Y = J >>> 24, Se = J >>> 16 & 255, Ce = J & 65535, !(we + Y <= W);) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					U >>>= we, W -= we, R.back += we;
				}
				if (U >>>= Y, W -= Y, R.back += Y, R.length = Ce, Se === 0) {
					R.mode = ce;
					break;
				}
				if (Se & 32) {
					R.back = -1, R.mode = ee;
					break;
				}
				if (Se & 64) {
					e.msg = "invalid literal/length code", R.mode = L;
					break;
				}
				R.extra = Se & 15, R.mode = I;
			case I:
				if (R.extra) {
					for (Ae = R.extra; W < Ae;) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					R.length += U & (1 << R.extra) - 1, U >>>= R.extra, W -= R.extra, R.back += R.extra;
				}
				R.was = R.length, R.mode = ae;
			case ae:
				for (; J = R.distcode[U & (1 << R.distbits) - 1], Y = J >>> 24, Se = J >>> 16 & 255, Ce = J & 65535, !(Y <= W);) {
					if (V === 0) break e;
					V--, U += z[B++] << W, W += 8;
				}
				if (!(Se & 240)) {
					for (we = Y, X = Se, Te = Ce; J = R.distcode[Te + ((U & (1 << we + X) - 1) >> we)], Y = J >>> 24, Se = J >>> 16 & 255, Ce = J & 65535, !(we + Y <= W);) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					U >>>= we, W -= we, R.back += we;
				}
				if (U >>>= Y, W -= Y, R.back += Y, Se & 64) {
					e.msg = "invalid distance code", R.mode = L;
					break;
				}
				R.offset = Ce, R.extra = Se & 15, R.mode = oe;
			case oe:
				if (R.extra) {
					for (Ae = R.extra; W < Ae;) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					R.offset += U & (1 << R.extra) - 1, U >>>= R.extra, W -= R.extra, R.back += R.extra;
				}
				if (R.offset > R.dmax) {
					e.msg = "invalid distance too far back", R.mode = L;
					break;
				}
				R.mode = se;
			case se:
				if (H === 0) break e;
				if (K = G - H, R.offset > K) {
					if (K = R.offset - K, K > R.whave && R.sane) {
						e.msg = "invalid distance too far back", R.mode = L;
						break;
					}
					K > R.wnext ? (K -= R.wnext, q = R.wsize - K) : q = R.wnext - K, K > R.length && (K = R.length), xe = R.window;
				} else xe = me, q = _e - R.offset, K = R.length;
				K > H && (K = H), H -= K, R.length -= K;
				do
					me[_e++] = xe[q++];
				while (--K);
				R.length === 0 && (R.mode = ie);
				break;
			case ce:
				if (H === 0) break e;
				me[_e++] = R.length, H--, R.mode = ie;
				break;
			case le:
				if (R.wrap) {
					for (; W < 32;) {
						if (V === 0) break e;
						V--, U |= z[B++] << W, W += 8;
					}
					if (G -= H, e.total_out += G, R.total += G, R.wrap & 4 && G && (e.adler = R.check = R.flags ? r(R.check, me, G, _e - G) : n(R.check, me, G, _e - G)), G = H, R.wrap & 4 && (R.flags ? U : he(U)) !== R.check) {
						e.msg = "incorrect data check", R.mode = L;
						break;
					}
					U = 0, W = 0;
				}
				R.mode = ue;
			case ue:
				if (R.wrap && R.flags) {
					for (; W < 32;) {
						if (V === 0) break e;
						V--, U += z[B++] << W, W += 8;
					}
					if (R.wrap & 4 && U !== (R.total | 0)) {
						e.msg = "incorrect length check", R.mode = L;
						break;
					}
					U = 0, W = 0;
				}
				R.mode = de;
			case de:
				De = p;
				break e;
			case L:
				De = g;
				break e;
			case fe: return _;
			case pe:
			default: return h;
		}
		return e.next_out = _e, e.avail_out = H, e.next_in = B, e.avail_in = V, R.hold = U, R.bits = W, (R.wsize || G !== e.avail_out && R.mode < L && (R.mode < le || t !== l)) && be(e, e.output, e.next_out, G - e.avail_out) ? (R.mode = fe, _) : (ve -= e.avail_in, G -= e.avail_out, e.total_in += ve, e.total_out += G, R.total += G, R.wrap & 4 && G && (e.adler = R.check = R.flags ? r(R.check, me, G, e.next_out - G) : n(R.check, me, G, e.next_out - G)), e.data_type = R.bits + (R.last ? 64 : 0) + (R.mode === ee ? 128 : 0) + (R.mode === re || R.mode === te ? 256 : 0), (ve === 0 && G === 0 || t === l) && De === f && (De = v), De);
	}, xe = (e) => {
		if (ge(e)) return h;
		let t = e.state;
		return t.window &&= null, e.state = null, f;
	}, J = (e, t) => {
		if (ge(e)) return h;
		let n = e.state;
		return n.wrap & 2 ? (n.head = t, t.done = !1, f) : h;
	}, Y = (e, t) => {
		let r = t.length, i, a, o;
		return ge(e) || (i = e.state, i.wrap !== 0 && i.mode !== A) ? h : i.mode === A && (a = 1, a = n(a, t, r, 0), a !== i.check) ? g : (o = be(e, t, r, r), o ? (i.mode = fe, _) : (i.havedict = 1, f));
	};
	t.exports.inflateReset = V, t.exports.inflateReset2 = H, t.exports.inflateResetKeep = _e, t.exports.inflateInit = W, t.exports.inflateInit2 = U, t.exports.inflate = q, t.exports.inflateEnd = xe, t.exports.inflateGetHeader = J, t.exports.inflateSetDictionary = Y, t.exports.inflateInfo = "pako inflate (from Nodeca project)";
}), Be = X((e, t) => {
	t.exports = function() {
		this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = !1;
	};
}), Ve = X((e, t) => {
	var n = ze(), r = Ne(), i = Pe(), a = Ae(), o = Fe(), s = Be(), c = Object.prototype.toString, { Z_NO_FLUSH: l, Z_FINISH: u, Z_OK: d, Z_STREAM_END: f, Z_NEED_DICT: p, Z_STREAM_ERROR: m, Z_DATA_ERROR: h, Z_MEM_ERROR: g } = je();
	function _(e) {
		this.options = r.assign({
			chunkSize: 65536,
			windowBits: 15,
			to: ""
		}, e || {});
		let t = this.options;
		t.raw && t.windowBits >= 0 && t.windowBits < 16 && (t.windowBits = -t.windowBits, t.windowBits === 0 && (t.windowBits = -15)), t.windowBits >= 0 && t.windowBits < 16 && !(e && e.windowBits) && (t.windowBits += 32), t.windowBits > 15 && t.windowBits < 48 && !(t.windowBits & 15) && (t.windowBits |= 15), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new o(), this.strm.avail_out = 0;
		let l = n.inflateInit2(this.strm, t.windowBits);
		if (l !== d || (this.header = new s(), n.inflateGetHeader(this.strm, this.header), t.dictionary && (typeof t.dictionary == "string" ? t.dictionary = i.string2buf(t.dictionary) : c.call(t.dictionary) === "[object ArrayBuffer]" && (t.dictionary = new Uint8Array(t.dictionary)), t.raw && (l = n.inflateSetDictionary(this.strm, t.dictionary), l !== d)))) throw Error(a[l]);
	}
	_.prototype.push = function(e, t) {
		let r = this.strm, a = this.options.chunkSize, o = this.options.dictionary, s, _, v;
		if (this.ended) return !1;
		for (_ = t === ~~t ? t : t === !0 ? u : l, r.input = c.call(e) === "[object ArrayBuffer]" ? new Uint8Array(e) : e, r.next_in = 0, r.avail_in = r.input.length;;) {
			for (r.avail_out === 0 && (r.output = new Uint8Array(a), r.next_out = 0, r.avail_out = a), s = n.inflate(r, _), s === p && o && (s = n.inflateSetDictionary(r, o), s === d ? s = n.inflate(r, _) : s === h && (s = p)); r.avail_in > 0 && s === f && r.state.wrap > 0 && e[r.next_in] !== 0;) n.inflateReset(r), s = n.inflate(r, _);
			switch (s) {
				case m:
				case h:
				case p:
				case g: return this.onEnd(s), this.ended = !0, !1;
			}
			if (v = r.avail_out, r.next_out && (r.avail_out === 0 || s === f)) {
				if (this.options.to === "string") {
					let e = i.utf8border(r.output, r.next_out), t = r.next_out - e, n = i.buf2string(r.output, e);
					r.next_out = t, r.avail_out = a - t, t && r.output.set(r.output.subarray(e, e + t), 0), this.onData(n);
				} else this.onData(r.output.length === r.next_out ? r.output : r.output.subarray(0, r.next_out));
			}
			if (s !== d || v !== 0) {
				if (s === f) return s = n.inflateEnd(this.strm), this.onEnd(s), this.ended = !0, !0;
				if (r.avail_in === 0) break;
			}
		}
		return !0;
	}, _.prototype.onData = function(e) {
		this.chunks.push(e);
	}, _.prototype.onEnd = function(e) {
		e === d && (this.result = this.options.to === "string" ? this.chunks.join("") : r.flattenChunks(this.chunks)), this.chunks = [], this.err = e, this.msg = this.strm.msg;
	};
	function v(e, t) {
		let n = new _(t);
		if (n.push(e), n.err) throw n.msg || a[n.err];
		return n.result;
	}
	t.exports.Inflate = _, t.exports.inflate = v, t.exports.inflateRaw = function(e, t) {
		return t ||= {}, t.raw = !0, v(e, t);
	}, t.exports.ungzip = v, t.exports.constants = je();
}), He = X((e, t) => {
	var { Deflate: n, deflate: r, deflateRaw: i, gzip: a } = Ie(), { Inflate: o, inflate: s, inflateRaw: c, ungzip: l } = Ve(), u = je();
	t.exports.Deflate = n, t.exports.deflate = r, t.exports.deflateRaw = i, t.exports.gzip = a, t.exports.Inflate = o, t.exports.inflate = s, t.exports.inflateRaw = c, t.exports.ungzip = l, t.exports.constants = u;
}), Ue = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.decodeJpeg = x;
	var t = new Int32Array([
		0,
		1,
		8,
		16,
		9,
		2,
		3,
		10,
		17,
		24,
		32,
		25,
		18,
		11,
		4,
		5,
		12,
		19,
		26,
		33,
		40,
		48,
		41,
		34,
		27,
		20,
		13,
		6,
		7,
		14,
		21,
		28,
		35,
		42,
		49,
		56,
		57,
		50,
		43,
		36,
		29,
		22,
		15,
		23,
		30,
		37,
		44,
		51,
		58,
		59,
		52,
		45,
		38,
		31,
		39,
		46,
		53,
		60,
		61,
		54,
		47,
		55,
		62,
		63
	]), n = 4017, r = 799, i = 3406, a = 2276, o = 1567, s = 3784, c = 5793, l = 2896, u = 100, d = 67108864, f = 0, p = d;
	function m(e) {
		if (!isFinite(e) || e < 0) throw Error(`Invalid memory allocation size (${e})`);
		let t = f + e;
		if (t > p) {
			let e = Math.ceil((t - p) / 1024 / 1024);
			throw Error(`Max memory limit exceeded by at least ${e}MB`);
		}
		f = t;
	}
	function h(e, t) {
		let n = 16;
		for (; n > 0 && !e[n - 1];) n--;
		let r = [{
			children: [],
			index: 0
		}], i = 0, a = r[0];
		for (let o = 0; o < n; o++) {
			for (let n = 0; n < e[o]; n++) {
				for (a = r.pop(), a.children[a.index] = t[i]; a.index > 0;) {
					if (r.length === 0) throw Error("Could not recreate Huffman Table");
					a = r.pop();
				}
				for (a.index++, r.push(a); r.length <= o;) {
					let e = {
						children: [],
						index: 0
					};
					r.push(e), a.children[a.index] = e.children, a = e;
				}
				i++;
			}
			if (o + 1 < n) {
				let e = {
					children: [],
					index: 0
				};
				r.push(e), a.children[a.index] = e.children, a = e;
			}
		}
		return r[0].children;
	}
	function g(e, n, r, i, a, o, s, c, l) {
		let u = r.mcusPerLine, d = r.progressive, f = n, p = 0, m = 0;
		function h() {
			if (m > 0) return m--, p >> m & 1;
			if (p = e[n++], p == 255) {
				let t = e[n++];
				if (t) throw Error(`unexpected marker: ${(p << 8 | t).toString(16)}`);
			}
			return m = 7, p >>> 7;
		}
		function g(e) {
			if (!e) throw Error("Missing Huffman table");
			let t = e;
			for (;;) {
				if (t = t[h()], typeof t == "number") return t;
				if (t === void 0) throw Error("invalid huffman sequence");
			}
		}
		function _(e) {
			let t = 0;
			for (; e > 0;) t = t << 1 | h(), e--;
			return t;
		}
		function v(e) {
			let t = _(e);
			return t >= 1 << e - 1 ? t : t + (-1 << e) + 1;
		}
		function y(e, n) {
			let r = g(e.huffmanTableDC), i = r === 0 ? 0 : v(r);
			n[0] = e.pred += i;
			let a = 1;
			for (; a < 64;) {
				let r = g(e.huffmanTableAC), i = r & 15, o = r >> 4;
				if (i === 0) {
					if (o < 15) break;
					a += 16;
					continue;
				}
				a += o;
				let s = t[a];
				n[s] = v(i), a++;
			}
		}
		function b(e, t) {
			let n = g(e.huffmanTableDC), r = n === 0 ? 0 : v(n) << l;
			t[0] = e.pred += r;
		}
		function x(e, t) {
			t[0] |= h() << l;
		}
		let S = 0;
		function C(e, n) {
			if (S > 0) {
				S--;
				return;
			}
			let r = o, i = s;
			for (; r <= i;) {
				let i = g(e.huffmanTableAC), a = i & 15, o = i >> 4;
				if (a === 0) {
					if (o < 15) {
						S = _(o) + (1 << o) - 1;
						break;
					}
					r += 16;
					continue;
				}
				r += o;
				let s = t[r];
				n[s] = v(a) * (1 << l), r++;
			}
		}
		let w = 0, T = 0;
		function E(e, n) {
			let r = o, i = s, a = 0;
			for (; r <= i;) {
				let i = t[r], o = n[i] < 0 ? -1 : 1;
				switch (w) {
					case 0:
						let t = g(e.huffmanTableAC), r = t & 15;
						if (a = t >> 4, r === 0) a < 15 ? (S = _(a) + (1 << a), w = 4) : (a = 16, w = 1);
						else {
							if (r !== 1) throw Error("invalid ACn encoding");
							T = v(r), w = a ? 2 : 3;
						}
						continue;
					case 1:
					case 2:
						n[i] ? n[i] += (h() << l) * o : (a--, a === 0 && (w = w == 2 ? 3 : 0));
						break;
					case 3:
						n[i] ? n[i] += (h() << l) * o : (n[i] = T << l, w = 0);
						break;
					case 4: n[i] && (n[i] += (h() << l) * o);
				}
				r++;
			}
			w === 4 && (S--, S === 0 && (w = 0));
		}
		function D(e, t, n, r, i) {
			let a = n / u | 0, o = n % u, s = a * e.v + r, c = o * e.h + i;
			e.blocks[s] !== void 0 && t(e, e.blocks[s][c]);
		}
		function O(e, t, n) {
			let r = n / e.blocksPerLine | 0, i = n % e.blocksPerLine;
			e.blocks[r] !== void 0 && t(e, e.blocks[r][i]);
		}
		let k = i.length, A, ee;
		ee = d ? o === 0 ? c === 0 ? b : x : c === 0 ? C : E : y;
		let j = 0, M;
		if (M = k == 1 ? i[0].blocksPerLine * i[0].blocksPerColumn : u * r.mcusPerColumn, !isFinite(M) || M < 0) throw Error("Invalid number of MCUs");
		a ||= M;
		let te, ne, N;
		for (; j < M;) {
			for (let e = 0; e < k; e++) i[e].pred = 0;
			if (S = 0, k == 1) {
				A = i[0];
				for (let e = 0; e < a && (O(A, ee, j), j++, j !== M); e++);
			} else for (let e = 0; e < a; e++) {
				for (let e = 0; e < k; e++) {
					A = i[e], te = A.h, ne = A.v;
					for (let e = 0; e < ne; e++) for (let t = 0; t < te; t++) D(A, ee, j, e, t);
				}
				if (j++, j === M) break;
			}
			if (j === M) do {
				if (e[n] === 255 && e[n + 1] !== 0) break;
				n += 1;
			} while (n < e.length - 2);
			if (m = 0, N = e[n] << 8 | e[n + 1], N < 65280) throw Error("marker was not found");
			if (N >= 65488 && N <= 65495) n += 2;
			else break;
		}
		return n - f;
	}
	function _(e) {
		let t = [], u = e.blocksPerLine, d = e.blocksPerColumn, f = u << 3, p = /* @__PURE__ */ new Int32Array(64), h = /* @__PURE__ */ new Uint8Array(64);
		function g(t, u, d) {
			let f = e.quantizationTable;
			if (!f) throw Error("Missing quantization table");
			let p = d;
			for (let e = 0; e < 64; e++) p[e] = t[e] * f[e];
			for (let e = 0; e < 8; ++e) {
				let t = 8 * e;
				if (p[1 + t] == 0 && p[2 + t] == 0 && p[3 + t] == 0 && p[4 + t] == 0 && p[5 + t] == 0 && p[6 + t] == 0 && p[7 + t] == 0) {
					let e = c * p[0 + t] + 512 >> 10;
					p[0 + t] = e, p[1 + t] = e, p[2 + t] = e, p[3 + t] = e, p[4 + t] = e, p[5 + t] = e, p[6 + t] = e, p[7 + t] = e;
					continue;
				}
				let u = c * p[0 + t] + 128 >> 8, d = c * p[4 + t] + 128 >> 8, f = p[2 + t], m = p[6 + t], h = l * (p[1 + t] - p[7 + t]) + 128 >> 8, g = l * (p[1 + t] + p[7 + t]) + 128 >> 8, _ = p[3 + t] << 4, v = p[5 + t] << 4, y = u - d + 1 >> 1;
				u = u + d + 1 >> 1, d = y, y = f * s + m * o + 128 >> 8, f = f * o - m * s + 128 >> 8, m = y, y = h - v + 1 >> 1, h = h + v + 1 >> 1, v = y, y = g + _ + 1 >> 1, _ = g - _ + 1 >> 1, g = y, y = u - m + 1 >> 1, u = u + m + 1 >> 1, m = y, y = d - f + 1 >> 1, d = d + f + 1 >> 1, f = y, y = h * a + g * i + 2048 >> 12, h = h * i - g * a + 2048 >> 12, g = y, y = _ * r + v * n + 2048 >> 12, _ = _ * n - v * r + 2048 >> 12, v = y, p[0 + t] = u + g, p[7 + t] = u - g, p[1 + t] = d + v, p[6 + t] = d - v, p[2 + t] = f + _, p[5 + t] = f - _, p[3 + t] = m + h, p[4 + t] = m - h;
			}
			for (let e = 0; e < 8; ++e) {
				let t = e;
				if (p[8 + t] == 0 && p[16 + t] == 0 && p[24 + t] == 0 && p[32 + t] == 0 && p[40 + t] == 0 && p[48 + t] == 0 && p[56 + t] == 0) {
					let n = c * d[e + 0] + 8192 >> 14;
					p[0 + t] = n, p[8 + t] = n, p[16 + t] = n, p[24 + t] = n, p[32 + t] = n, p[40 + t] = n, p[48 + t] = n, p[56 + t] = n;
					continue;
				}
				let u = c * p[0 + t] + 2048 >> 12, f = c * p[32 + t] + 2048 >> 12, m = p[16 + t], h = p[48 + t], g = l * (p[8 + t] - p[56 + t]) + 2048 >> 12, _ = l * (p[8 + t] + p[56 + t]) + 2048 >> 12, v = p[24 + t], y = p[40 + t], b = u - f + 1 >> 1;
				u = u + f + 1 >> 1, f = b, b = m * s + h * o + 2048 >> 12, m = m * o - h * s + 2048 >> 12, h = b, b = g - y + 1 >> 1, g = g + y + 1 >> 1, y = b, b = _ + v + 1 >> 1, v = _ - v + 1 >> 1, _ = b, b = u - h + 1 >> 1, u = u + h + 1 >> 1, h = b, b = f - m + 1 >> 1, f = f + m + 1 >> 1, m = b, b = g * a + _ * i + 2048 >> 12, g = g * i - _ * a + 2048 >> 12, _ = b, b = v * r + y * n + 2048 >> 12, v = v * n - y * r + 2048 >> 12, y = b, p[0 + t] = u + _, p[56 + t] = u - _, p[8 + t] = f + y, p[48 + t] = f - y, p[16 + t] = m + v, p[40 + t] = m - v, p[24 + t] = h + g, p[32 + t] = h - g;
			}
			for (let e = 0; e < 64; ++e) {
				let t = 128 + (p[e] + 8 >> 4);
				u[e] = t < 0 ? 0 : t > 255 ? 255 : t;
			}
		}
		m(f * d * 8);
		for (let n = 0; n < d; n++) {
			let r = n << 3;
			for (let e = 0; e < 8; e++) t.push(new Uint8Array(f));
			for (let i = 0; i < u; i++) {
				g(e.blocks[n][i], h, p);
				let a = 0, o = i << 3;
				for (let e = 0; e < 8; e++) {
					let n = t[r + e];
					for (let e = 0; e < 8; e++) n[o + e] = h[a++];
				}
			}
		}
		return t;
	}
	function v(e) {
		return e < 0 ? 0 : e > 255 ? 255 : e;
	}
	function y(e) {
		let n = {
			width: 0,
			height: 0,
			adobe: void 0,
			components: [],
			exifBuffer: void 0,
			jfif: void 0
		}, r = u * 1e3 * 1e3, i = 0;
		function a() {
			let t = e[i] << 8 | e[i + 1];
			return i += 2, t;
		}
		function o() {
			let t = a(), n = e.subarray(i, i + t - 2);
			return i += n.length, n;
		}
		function s(e) {
			let t = 0, n = 0;
			for (let r in e.components) if (e.components.hasOwnProperty(r)) {
				let i = e.components[r];
				t < i.h && (t = i.h), n < i.v && (n = i.v);
			}
			let r = Math.ceil(e.samplesPerLine / 8 / t), i = Math.ceil(e.scanLines / 8 / n);
			for (let a in e.components) if (e.components.hasOwnProperty(a)) {
				let o = e.components[a], s = Math.ceil(Math.ceil(e.samplesPerLine / 8) * o.h / t), c = Math.ceil(Math.ceil(e.scanLines / 8) * o.v / n), l = r * o.h, u = i * o.v, d = u * l, f = [];
				m(d * 256);
				for (let e = 0; e < u; e++) {
					let e = [];
					for (let t = 0; t < l; t++) e.push(/* @__PURE__ */ new Int32Array(64));
					f.push(e);
				}
				o.blocksPerLine = s, o.blocksPerColumn = c, o.blocks = f;
			}
			e.maxH = t, e.maxV = n, e.mcusPerLine = r, e.mcusPerColumn = i;
		}
		let c = null, l = null, d, f = 0, p = [], v = [], y = [], b = [], x = a(), S = -1;
		if (x != 65496) throw Error("SOI not found");
		for (x = a(); x != 65497;) {
			switch (x) {
				case 65280: break;
				case 65504:
				case 65505:
				case 65506:
				case 65507:
				case 65508:
				case 65509:
				case 65510:
				case 65511:
				case 65512:
				case 65513:
				case 65514:
				case 65515:
				case 65516:
				case 65517:
				case 65518:
				case 65519:
				case 65534: {
					let e = o();
					x === 65504 && e[0] === 74 && e[1] === 70 && e[2] === 73 && e[3] === 70 && e[4] === 0 && (c = {
						version: {
							major: e[5],
							minor: e[6]
						},
						densityUnits: e[7],
						xDensity: e[8] << 8 | e[9],
						yDensity: e[10] << 8 | e[11],
						thumbWidth: e[12],
						thumbHeight: e[13],
						thumbData: e.subarray(14, 14 + 3 * e[12] * e[13])
					}), x === 65505 && e[0] === 69 && e[1] === 120 && e[2] === 105 && e[3] === 102 && e[4] === 0 && (n.exifBuffer = e.subarray(5, e.length)), x === 65518 && e[0] === 65 && e[1] === 100 && e[2] === 111 && e[3] === 98 && e[4] === 101 && e[5] === 0 && (l = {
						version: e[6],
						flags0: e[7] << 8 | e[8],
						flags1: e[9] << 8 | e[10],
						transformCode: e[11]
					});
					break;
				}
				case 65499: {
					let n = a() + i - 2;
					for (; i < n;) {
						let n = e[i++];
						m(256);
						let r = /* @__PURE__ */ new Int32Array(64);
						if (!(n >> 4)) for (let n = 0; n < 64; n++) {
							let a = t[n];
							r[a] = e[i++];
						}
						else if (n >> 4 == 1) for (let e = 0; e < 64; e++) {
							let n = t[e];
							r[n] = a();
						}
						else throw Error("DQT: invalid table spec");
						p[n & 15] = r;
					}
					break;
				}
				case 65472:
				case 65473:
				case 65474: {
					a(), d = {
						extended: x === 65473,
						progressive: x === 65474,
						precision: e[i++],
						scanLines: a(),
						samplesPerLine: a(),
						components: {},
						componentsOrder: [],
						maxH: 0,
						maxV: 0,
						mcusPerLine: 0,
						mcusPerColumn: 0
					};
					let t = d.scanLines * d.samplesPerLine;
					if (t > r) {
						let e = Math.ceil((t - r) / 1e6);
						throw Error(`maxResolutionInMP limit exceeded by ${e}MP`);
					}
					let n = e[i++];
					if (!n) throw Error("SOF: no components in frame");
					for (let t = 0; t < n; t++) {
						let t = e[i], n = e[i + 1] >> 4, r = e[i + 1] & 15;
						if (n < 1 || n > 4 || r < 1 || r > 4) throw Error(`SOF: invalid sampling factors (${n}x${r})`);
						let a = e[i + 2];
						d.componentsOrder.push(t), d.components[t] = {
							h: n,
							v: r,
							quantizationIdx: a,
							blocksPerColumn: 0,
							blocksPerLine: 0,
							blocks: [],
							pred: 0
						}, i += 3;
					}
					s(d), v.push(d);
					break;
				}
				case 65476: {
					let t = a();
					for (let n = 2; n < t;) {
						let t = e[i++], r = /* @__PURE__ */ new Uint8Array(16), a = 0;
						for (let t = 0; t < 16; t++, i++) a += r[t] = e[i];
						m(16 + a);
						let o = new Uint8Array(a);
						for (let t = 0; t < a; t++, i++) o[t] = e[i];
						n += 17 + a;
						let s = t & 15, c = t >> 4 ? y : b;
						c[s] = h(r, o);
					}
					break;
				}
				case 65501:
					a(), f = a();
					break;
				case 65500:
					a(), a();
					break;
				case 65498: {
					if (!d) throw Error("SOS: scan before frame header (SOF)");
					a();
					let t = e[i++], n = [];
					for (let r = 0; r < t; r++) {
						let t = e[i++], r = d.components[t];
						if (!r) throw Error(`SOS: component ${t} not found in frame`);
						let a = e[i++];
						r.huffmanTableDC = b[a >> 4], r.huffmanTableAC = y[a & 15], n.push(r);
					}
					let r = e[i++], o = e[i++], s = e[i++], c = g(e, i, d, n, f, r, o, s >> 4, s & 15);
					i += c;
					break;
				}
				case 65535:
					e[i] !== 255 && i--;
					break;
				default:
					if (e[i - 3] == 255 && e[i - 2] >= 192 && e[i - 2] <= 254) {
						i -= 3;
						break;
					}
					if (x === 224 || x == 225) {
						if (S !== -1) throw Error(`first unknown JPEG marker at offset ${S.toString(16)}, second unknown JPEG marker ${x.toString(16)} at offset ${(i - 1).toString(16)}`);
						S = i - 1;
						let t = a();
						if (e[i + t - 2] === 255) {
							i += t - 2;
							break;
						}
					}
					throw Error("unknown JPEG marker " + x.toString(16));
			}
			x = a();
		}
		if (v.length != 1) throw Error("only single frame JPEGs supported");
		for (let e = 0; e < v.length; e++) {
			let t = v[e].components;
			for (let e of Object.keys(t)) {
				let n = t[+e], r = p[n.quantizationIdx];
				if (!r) throw Error(`Missing quantization table ${n.quantizationIdx}`);
				n.quantizationTable = r;
			}
		}
		n.width = d.samplesPerLine, n.height = d.scanLines, n.jfif = c, n.adobe = l, n.components = [];
		for (let e = 0; e < d.componentsOrder.length; e++) {
			let t = d.components[d.componentsOrder[e]];
			n.components.push({
				lines: _(t),
				scaleX: t.h / d.maxH,
				scaleY: t.v / d.maxV
			});
		}
		return n;
	}
	function b(e) {
		let t = 0, n = !1, r = e.width, i = e.height, a = r * i * e.components.length;
		m(a);
		let o = new Uint8Array(a);
		switch (e.components.length) {
			case 1: {
				let n = e.components[0];
				for (let e = 0; e < i; e++) {
					let i = n.lines[0 | e * n.scaleY];
					for (let e = 0; e < r; e++) {
						let r = i[0 | e * n.scaleX];
						o[t++] = r;
					}
				}
				break;
			}
			case 2: {
				let n = e.components[0], a = e.components[1];
				for (let e = 0; e < i; e++) {
					let i = n.lines[0 | e * n.scaleY], s = a.lines[0 | e * a.scaleY];
					for (let e = 0; e < r; e++) {
						let r = i[0 | e * n.scaleX];
						o[t++] = r;
						let c = s[0 | e * a.scaleX];
						o[t++] = c;
					}
				}
				break;
			}
			case 3: {
				n = e.jfif ? !0 : !e.adobe || !!e.adobe.transformCode;
				let a = e.components[0], s = e.components[1], c = e.components[2];
				for (let e = 0; e < i; e++) {
					let i = a.lines[0 | e * a.scaleY], l = s.lines[0 | e * s.scaleY], u = c.lines[0 | e * c.scaleY];
					for (let e = 0; e < r; e++) {
						let r, d, f, p, m, h;
						n ? (r = i[0 | e * a.scaleX], d = l[0 | e * s.scaleX], f = u[0 | e * c.scaleX], p = v(r + 1.402 * (f - 128)), m = v(r - .3441363 * (d - 128) - .71413636 * (f - 128)), h = v(r + 1.772 * (d - 128))) : (p = i[0 | e * a.scaleX], m = l[0 | e * s.scaleX], h = u[0 | e * c.scaleX]), o[t++] = p, o[t++] = m, o[t++] = h;
					}
				}
				break;
			}
			case 4: {
				if (!e.adobe) throw Error("Unsupported color mode (4 components)");
				n = !1, e.adobe && e.adobe.transformCode && (n = !0);
				let a = e.components[0], s = e.components[1], c = e.components[2], l = e.components[3];
				for (let e = 0; e < i; e++) {
					let i = a.lines[0 | e * a.scaleY], u = s.lines[0 | e * s.scaleY], d = c.lines[0 | e * c.scaleY], f = l.lines[0 | e * l.scaleY];
					for (let e = 0; e < r; e++) {
						let r, p, m, h, g, _, y;
						n ? (r = i[0 | e * a.scaleX], p = u[0 | e * s.scaleX], m = d[0 | e * c.scaleX], h = f[0 | e * l.scaleX], g = 255 - v(r + 1.402 * (m - 128)), _ = 255 - v(r - .3441363 * (p - 128) - .71413636 * (m - 128)), y = 255 - v(r + 1.772 * (p - 128))) : (g = i[0 | e * a.scaleX], _ = u[0 | e * s.scaleX], y = d[0 | e * c.scaleX], h = f[0 | e * l.scaleX]), o[t++] = 255 - g, o[t++] = 255 - _, o[t++] = 255 - y, o[t++] = 255 - h;
					}
				}
				break;
			}
			default: throw Error("Unsupported color mode");
		}
		return o;
	}
	function x(e, t, n) {
		if (f = 0, p = n === void 0 ? d : Math.min(d, Math.max(0, n)), e.length === 0) throw Error("Empty jpeg buffer");
		let r = y(e);
		m(r.width * r.height * 4);
		let i = b(r), a = t(r.width, r.height), o = a.width, s = a.height, c = a.data, l = 0, u = 0;
		switch (r.components.length) {
			case 1:
				for (let e = 0; e < s; e++) for (let e = 0; e < o; e++) {
					let e = i[l++];
					c[u++] = e, c[u++] = e, c[u++] = e, c[u++] = 255;
				}
				break;
			case 2:
				for (let e = 0; e < s; e++) for (let e = 0; e < o; e++) {
					let e = i[l++], t = i[l++];
					c[u++] = e, c[u++] = e, c[u++] = e, c[u++] = t;
				}
				break;
			case 3:
				for (let e = 0; e < s; e++) for (let e = 0; e < o; e++) {
					let e = i[l++], t = i[l++], n = i[l++];
					c[u++] = e, c[u++] = t, c[u++] = n, c[u++] = 255;
				}
				break;
			case 4:
				for (let e = 0; e < s; e++) for (let e = 0; e < o; e++) {
					let e = i[l++], t = i[l++], n = i[l++], r = i[l++], a = 255 - v(e * (1 - r / 255) + r), o = 255 - v(t * (1 - r / 255) + r), s = 255 - v(n * (1 - r / 255) + r);
					c[u++] = a, c[u++] = o, c[u++] = s, c[u++] = 255;
				}
				break;
			default: throw Error("Unsupported color mode");
		}
		return a;
	}
}), We = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.createImageData = e.createCanvas = e.filterGalleryClassID = e.MaskParams = e.LayerMaskFlags = e.ColorSpace = e.largeAdditionalInfoKeys = e.largeAdditionalInfoKeysObserved = e.layerColors = e.toBlendMode = e.fromBlendMode = e.MOCK_HANDLERS = void 0, e.createEnum = r, e.offsetForChannel = s, e.normalizeLabAB = c, e.denormalizeLabAB = l, e.clamp = u, e.arrayItem = d, e.ownValue = f, e.hasAlpha = p, e.cmykToRgbValues = m, e.rgbToCmykValues = x, e.resetImageData = S, e.imageDataToCanvas = C, e.decodeBitmap = w, e.writeDataRaw = T, e.writeDataRLE = E, e.planarToBytes = D, e.writeDataRLEBytes = O, e.writeDataZipWithPrediction = k, e.writeDataZipWithoutPrediction = A, e.createCanvasFromData = ee, e.initializeCanvas = M;
	var t = He(), n = Ue();
	e.MOCK_HANDLERS = !1, e.fromBlendMode = {}, e.toBlendMode = {
		pass: "pass through",
		norm: "normal",
		diss: "dissolve",
		dark: "darken",
		"mul ": "multiply",
		idiv: "color burn",
		lbrn: "linear burn",
		dkCl: "darker color",
		lite: "lighten",
		scrn: "screen",
		"div ": "color dodge",
		lddg: "linear dodge",
		lgCl: "lighter color",
		over: "overlay",
		sLit: "soft light",
		hLit: "hard light",
		vLit: "vivid light",
		lLit: "linear light",
		pLit: "pin light",
		hMix: "hard mix",
		diff: "difference",
		smud: "exclusion",
		fsub: "subtract",
		fdiv: "divide",
		"hue ": "hue",
		"sat ": "saturation",
		colr: "color",
		"lum ": "luminosity"
	}, Object.keys(e.toBlendMode).forEach((t) => e.fromBlendMode[e.toBlendMode[t]] = t), e.layerColors = [
		"none",
		"red",
		"orange",
		"yellow",
		"green",
		"blue",
		"violet",
		"gray",
		"seafoam",
		"indigo",
		"magenta",
		"fuchsia"
	], e.largeAdditionalInfoKeysObserved = [
		"lnk3",
		"lnkE",
		"pths",
		"extd",
		"extn",
		"FELS",
		"artd"
	], e.largeAdditionalInfoKeys = [
		"LMsk",
		"Lr16",
		"Lr32",
		"Layr",
		"Mt16",
		"Mt32",
		"Mtrn",
		"Alph",
		"FMsk",
		"lnk2",
		"FEid",
		"FXid",
		"PxSD",
		"cinf",
		...e.largeAdditionalInfoKeysObserved
	];
	function r(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		for (let e of Object.keys(n)) r.set(n[e], e);
		return {
			decode: (e) => {
				let i = e.split(".")[1], a = i ? r.get(i) : void 0;
				if (i && !a) {
					if (Object.prototype.hasOwnProperty.call(n, i)) return i;
					let r = i.replace(/([A-Z])/g, " $1").toLowerCase();
					if (Object.prototype.hasOwnProperty.call(n, r)) return r;
					console.log(`[ag-psd] Unrecognized value for enum: '${e}', using '${t}' instead`);
				}
				return a || t;
			},
			encode: (r) => {
				if (r && !n[r]) throw Error(`Invalid value for enum: '${r}'`);
				return `${e}.${r ? n[r] : n[t]}`;
			}
		};
	}
	var i;
	(function(e) {
		e[e.RGB = 0] = "RGB", e[e.HSB = 1] = "HSB", e[e.CMYK = 2] = "CMYK", e[e.Lab = 7] = "Lab", e[e.Grayscale = 8] = "Grayscale";
	})(i || (e.ColorSpace = i = {}));
	var a;
	(function(e) {
		e[e.PositionRelativeToLayer = 1] = "PositionRelativeToLayer", e[e.LayerMaskDisabled = 2] = "LayerMaskDisabled", e[e.InvertLayerMaskWhenBlending = 4] = "InvertLayerMaskWhenBlending", e[e.LayerMaskFromRenderingOtherData = 8] = "LayerMaskFromRenderingOtherData", e[e.MaskHasParametersAppliedToIt = 16] = "MaskHasParametersAppliedToIt";
	})(a || (e.LayerMaskFlags = a = {}));
	var o;
	(function(e) {
		e[e.UserMaskDensity = 1] = "UserMaskDensity", e[e.UserMaskFeather = 2] = "UserMaskFeather", e[e.VectorMaskDensity = 4] = "VectorMaskDensity", e[e.VectorMaskFeather = 8] = "VectorMaskFeather";
	})(o || (e.MaskParams = o = {}));
	function s(e, t) {
		switch (e) {
			case 0: return 0;
			case 1: return 1;
			case 2: return 2;
			case 3: return t ? 3 : e + 1;
			case -1: return t ? 4 : 3;
			default: return e + 1;
		}
	}
	function c(e, t = 1) {
		return e < 0 ? e / (128 * t) : e / (127 * t);
	}
	function l(e, t = 1) {
		return e < 0 ? 128 * t * e : 127 * t * e;
	}
	function u(e, t, n) {
		return e < t ? t : e > n ? n : e;
	}
	function d(e, t) {
		return typeof t == "number" && Number.isInteger(t) && t >= 0 && t < e.length ? e[t] : void 0;
	}
	e.filterGalleryClassID = "GEfc";
	function f(e, t) {
		return Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
	}
	function p(e) {
		let t = e.width * e.height * 4, n = e.data instanceof Float32Array ? 1 : e.data instanceof Uint16Array ? 65535 : 255;
		for (let r = 3; r < t; r += 4) if (e.data[r] !== n) return !0;
		return !1;
	}
	function m(e, t, n, r, i) {
		i[0] = 255 + e * (-4.387332384609988 * e + 54.48615194189176 * t + 18.82290502165302 * n + 212.25662451639585 * r - 285.2331026137004) + t * (1.7149763477362134 * t - 5.6096736904047315 * n - 17.873870861415444 * r - 5.497006427196366) + n * (-2.5217340131683033 * n - 21.248923337353073 * r + 17.5119270841813) + r * (-21.86122147463605 * r - 189.48180835922747), i[1] = 255 + e * (8.841041422036149 * e + 60.118027045597366 * t + 6.871425592049007 * n + 31.159100130055922 * r - 79.2970844816548) + t * (-15.310361306967817 * t + 17.575251261109482 * n + 131.35250912493976 * r - 190.9453302588951) + n * (4.444339102852739 * n + 9.8632861493405 * r - 24.86741582555878) + r * (-20.737325471181034 * r - 187.80453709719578), i[2] = 255 + e * (.8842522430003296 * e + 8.078677503112928 * t + 30.89978309703729 * n - .23883238689178934 * r - 14.183576799673286) + t * (10.49593273432072 * t + 63.02378494754052 * n + 50.606957656360734 * r - 112.23884253719248) + n * (.03296041114873217 * n + 115.60384449646641 * r - 193.58209356861505) + r * (-22.33816807309886 * r - 180.12613974708367);
	}
	var h = (e) => e < 0 ? 0 : e > 1 ? 1 : e;
	function g(e, t, n, r, i) {
		let a = [
			0,
			0,
			0
		], o = [
			0,
			0,
			0
		], s = [
			0,
			0,
			0
		], c = [
			[
				0,
				0,
				0
			],
			[
				0,
				0,
				0
			],
			[
				0,
				0,
				0
			]
		], l = 1e-4;
		for (let u = 0; u < 20 && (m(i[0], i[1], i[2], r, a), s[0] = a[0] - e, s[1] = a[1] - t, s[2] = a[2] - n, !(s[0] * s[0] + s[1] * s[1] + s[2] * s[2] < 1e-6)); u++) {
			for (let e = 0; e < 3; e++) {
				let t = i[e];
				i[e] = t + l, m(i[0], i[1], i[2], r, o), i[e] = t;
				for (let t = 0; t < 3; t++) c[t][e] = (o[t] - a[t]) / l;
			}
			let [[e, t, n], [u, d, f], [p, g, _]] = c, v = e * (d * _ - f * g) - t * (u * _ - f * p) + n * (u * g - d * p);
			if (Math.abs(v) < 1e-12) break;
			let y = [
				[
					d * _ - f * g,
					n * g - t * _,
					t * f - n * d
				],
				[
					f * p - u * _,
					e * _ - n * p,
					n * u - e * f
				],
				[
					u * g - d * p,
					t * p - e * g,
					e * d - t * u
				]
			], b = 0;
			for (let e = 0; e < 3; e++) {
				let t = -(y[e][0] * s[0] + y[e][1] * s[1] + y[e][2] * s[2]) / v, n = h(i[e] + t);
				b += Math.abs(n - i[e]), i[e] = n;
			}
			if (b < 1e-9) break;
		}
		return m(i[0], i[1], i[2], r, a), (a[0] - e) * (a[0] - e) + (a[1] - t) * (a[1] - t) + (a[2] - n) * (a[2] - n);
	}
	function _(e, t, n, r) {
		let i = h((1 - Math.max(e, t, n) / 255 - .2) / .8) ** 1.3, a = [
			0,
			0,
			0
		], o = 1 / 0, s = 1 / 0, c = (c) => {
			a[0] = h(1 - e / 255 - c), a[1] = h(1 - t / 255 - c), a[2] = h(1 - n / 255 - c);
			let l = g(e, t, n, c, a), u = Math.max(l, .1) + Math.abs(c - i) * .01;
			u < o && (o = u, s = l, r[0] = a[0], r[1] = a[1], r[2] = a[2], r[3] = c);
		};
		if (c(i), s > .1) for (let e = 0; e <= 10; e++) c(e / 10);
		if (s > .1) {
			let e = r[3];
			for (let t = -5; t <= 5; t++) c(h(e + t / 100));
		}
	}
	var v = 33, y;
	function b() {
		if (!y) {
			let e = v, t = new Float32Array(e * e * e * 4), n = [
				0,
				0,
				0,
				0
			];
			for (let r = 0, i = 0; r < e; r++) for (let a = 0; a < e; a++) for (let o = 0; o < e; o++, i += 4) _(r * 255 / (e - 1), a * 255 / (e - 1), o * 255 / (e - 1), n), t[i] = n[0], t[i + 1] = n[1], t[i + 2] = n[2], t[i + 3] = n[3];
			y = t;
		}
		return y;
	}
	function x(e, t, n, r) {
		let i = b(), a = v - 1, o = h(e) * a, s = h(t) * a, c = h(n) * a, l = Math.min(a - 1, Math.floor(o)), u = Math.min(a - 1, Math.floor(s)), d = Math.min(a - 1, Math.floor(c)), f = o - l, p = s - u, m = c - d;
		r[0] = r[1] = r[2] = r[3] = 0;
		for (let e = 0; e < 8; e++) {
			let t = e >> 2, n = e >> 1 & 1, a = e & 1, o = (t ? f : 1 - f) * (n ? p : 1 - p) * (a ? m : 1 - m), s = (((l + t) * v + u + n) * v + d + a) * 4;
			r[0] += o * i[s], r[1] += o * i[s + 1], r[2] += o * i[s + 2], r[3] += o * i[s + 3];
		}
	}
	function S({ data: e }) {
		let t = e instanceof Float32Array ? 1 : e instanceof Uint16Array ? 65535 : 255;
		for (let n = 0, r = e.length | 0; n < r; n = n + 4 | 0) e[n + 0] = 0, e[n + 1] = 0, e[n + 2] = 0, e[n + 3] = t;
	}
	function C(t) {
		let n = (0, e.createCanvas)(t.width, t.height), r;
		if (t.data instanceof Uint8ClampedArray) r = t;
		else {
			r = (0, e.createImageData)(t.width, t.height);
			let n = t.data, i = r.data;
			if (n instanceof Float32Array) for (let e = 0, t = n.length; e < t; e += 4) i[e + 0] = Math.round(n[e + 0] ** (1 / 2.2) * 255), i[e + 1] = Math.round(n[e + 1] ** (1 / 2.2) * 255), i[e + 2] = Math.round(n[e + 2] ** (1 / 2.2) * 255), i[e + 3] = Math.round(n[e + 3] * 255);
			else {
				let e = n instanceof Uint16Array ? 8 : 0;
				for (let t = 0, r = n.length; t < r; t++) i[t] = n[t] >>> e;
			}
		}
		return n.getContext("2d").putImageData(r, 0, 0), n;
	}
	function w(e, t, n, r) {
		if (!(e instanceof Uint8Array || e instanceof Uint8ClampedArray)) throw Error("Invalid bit depth");
		for (let i = 0, a = 0, o = 0; i < r; i++) for (let r = 0; r < n;) {
			let i = e[o++];
			for (let e = 0; e < 8 && r < n; e++, r++, a += 4) {
				let e = i & 128 ? 0 : 255;
				i <<= 1, t[a + 0] = e, t[a + 1] = e, t[a + 2] = e, t[a + 3] = 255;
			}
		}
	}
	function T(e, t, n, r) {
		if (!n || !r) return;
		let i = new Uint8Array(n * r);
		for (let n = 0; n < i.length; n++) i[n] = e.data[n * 4 + t];
		return i;
	}
	function E(e, { data: t, width: n, height: r }, i, a) {
		if (!n || !r) return e.subarray(0, 0);
		let o = 4 * n | 0, s = 0, c = i.length * (a ? 4 : 2) * r | 0;
		for (let n of i) for (let i = 0, l = n | 0; i < r; i++) {
			let r = i * o | 0, u = r + o | 0, d = u + n - 4 | 0, f = d - 4 | 0, p = c;
			for (l = r + n | 0; l < u; l = l + 4 | 0) if (l < f) {
				let n = t[l];
				l = l + 4 | 0;
				let r = t[l];
				l = l + 4 | 0;
				let i = t[l];
				if (n === r && n === i) {
					let r = 3;
					for (; r < 128 && l < d && t[l + 4 | 0] === n;) r = r + 1 | 0, l = l + 4 | 0;
					e[c++] = 1 - r, e[c++] = n;
				} else {
					let a = c, o = !0, s = 1;
					for (e[c++] = 0, e[c++] = n; l < d && s < 128;) if (l = l + 4 | 0, n = r, r = i, i = t[l], n === r && n === i) {
						l = l - 12 | 0, o = !1;
						break;
					} else s++, e[c++] = n;
					o && (s < 127 ? (e[c++] = r, e[c++] = i, s += 2) : s < 128 ? (e[c++] = r, s++, l = l - 4 | 0) : l = l - 8 | 0), e[a] = s - 1;
				}
			} else l === d ? (e[c++] = 0, e[c++] = t[l]) : (e[c++] = 1, e[c++] = t[l], l = l + 4 | 0, e[c++] = t[l]);
			if (c > e.length) throw Error(`RLE buffer too small (${e.length})`);
			let m = c - p;
			a && (e[s++] = m >> 24 & 255, e[s++] = m >> 16 & 255), e[s++] = m >> 8 & 255, e[s++] = m & 255;
		}
		return e.subarray(0, c);
	}
	function D(e) {
		if (e instanceof Uint8Array) return e;
		let t = new Uint8Array(e.byteLength), n = new DataView(t.buffer);
		if (e instanceof Uint16Array) for (let t = 0; t < e.length; t++) n.setUint16(t * 2, e[t], !1);
		else for (let t = 0; t < e.length; t++) n.setFloat32(t * 4, e[t], !1);
		return t;
	}
	function O(e, t, n, r) {
		let i = r ? 4 : 2, a = new Uint8Array(n * (i + t + Math.ceil(t / 128))), o = i * n;
		for (let r = 0; r < n; r++) {
			let n = o, s = r * t, c = s + t, l = s;
			for (; l < c;) {
				let t = 1;
				for (; l + t < c && t < 128 && e[l + t] === e[l];) t++;
				if (t > 1) a[o++] = 257 - t, a[o++] = e[l], l += t;
				else {
					let t = o++, n = 0;
					for (; l < c && n < 128 && !(l + 2 < c && e[l] === e[l + 1] && e[l] === e[l + 2]);) a[o++] = e[l++], n++;
					a[t] = n - 1;
				}
			}
			let u = o - n;
			for (let e = 0; e < i; e++) a[r * i + e] = u >>> (i - e - 1) * 8 & 255;
		}
		return a.subarray(0, o);
	}
	function k(e, n, r) {
		let i;
		if (e instanceof Uint8Array) {
			i = new Uint8Array(n * r);
			for (let t = 0, a = 0; t < r; t++) for (let t = 0, r = 0; t < n; t++, a++) i[a] = e[a] - r, r = e[a];
		} else if (e instanceof Uint16Array) {
			i = new Uint8Array(n * r * 2);
			for (let t = 0, a = 0; t < r; t++) for (let t = 0, r = 0; t < n; t++, a++) {
				let t = e[a] - r & 65535;
				i[a * 2] = t >> 8, i[a * 2 + 1] = t & 255, r = e[a];
			}
		} else {
			let t = n * 4, a = D(e);
			i = new Uint8Array(t * r);
			for (let e = 0; e < r; e++) {
				let r = e * t;
				for (let e = 0; e < n; e++) for (let t = 0; t < 4; t++) i[r + t * n + e] = a[r + e * 4 + t];
				for (let e = t - 1; e > 0; e--) i[r + e] -= i[r + e - 1];
			}
		}
		return (0, t.deflate)(i);
	}
	function A({ data: e, width: n, height: r }, i) {
		let a = n * r, o = new Uint8Array(a), s = [], c = 0;
		for (let n of i) {
			for (let t = 0, r = n; t < a; t++, r += 4) o[t] = e[r];
			let r = (0, t.deflate)(o);
			s.push(r), c += r.byteLength;
		}
		if (s.length > 0) {
			let e = new Uint8Array(c), t = 0;
			for (let n of s) e.set(n, t), t += n.byteLength;
			return e;
		}
		return s[0];
	}
	function ee(t, r) {
		let i = (0, e.createCanvas)(100, 100);
		try {
			let e = i.getContext("2d"), a = (0, n.decodeJpeg)(t, (t, n) => e.createImageData(t, n), r.totalMemoryLimit);
			i.width = a.width, i.height = a.height, e.putImageData(a, 0, 0), r.totalMemoryLimit !== void 0 && (r.totalMemoryLimit -= a.width * a.height * 4);
		} catch (e) {
			r.log("JPEG decompression error", e.message);
		}
		return i;
	}
	e.createCanvas = () => {
		throw Error("Canvas not initialized, use initializeCanvas method to set up createCanvas method");
	};
	var j;
	e.createImageData = (t, n) => (j ||= (0, e.createCanvas)(1, 1), j.getContext("2d").createImageData(t, n)), typeof document < "u" && (e.createCanvas = (e, t) => {
		let n = document.createElement("canvas");
		return n.width = e, n.height = t, n;
	});
	function M(t, n) {
		e.createCanvas = t, e.createImageData = n || e.createImageData;
	}
}), Ge = X((e) => {
	e.byteLength = c, e.toByteArray = u, e.fromByteArray = p;
	var t = [], n = [], r = typeof Uint8Array < "u" ? Uint8Array : Array, i = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
	for (a = 0, o = i.length; a < o; ++a) t[a] = i[a], n[i.charCodeAt(a)] = a;
	var a, o;
	n[45] = 62, n[95] = 63;
	function s(e) {
		var t = e.length;
		if (t % 4 > 0) throw Error("Invalid string. Length must be a multiple of 4");
		var n = e.indexOf("=");
		n === -1 && (n = t);
		var r = n === t ? 0 : 4 - n % 4;
		return [n, r];
	}
	function c(e) {
		var t = s(e), n = t[0], r = t[1];
		return (n + r) * 3 / 4 - r;
	}
	function l(e, t, n) {
		return (t + n) * 3 / 4 - n;
	}
	function u(e) {
		for (var t, i = s(e), a = i[0], o = i[1], c = new r(l(e, a, o)), u = 0, d = o > 0 ? a - 4 : a, f = 0; f < d; f += 4) t = n[e.charCodeAt(f)] << 18 | n[e.charCodeAt(f + 1)] << 12 | n[e.charCodeAt(f + 2)] << 6 | n[e.charCodeAt(f + 3)], c[u++] = t >> 16 & 255, c[u++] = t >> 8 & 255, c[u++] = t & 255;
		return o === 2 && (t = n[e.charCodeAt(f)] << 2 | n[e.charCodeAt(f + 1)] >> 4, c[u++] = t & 255), o === 1 && (t = n[e.charCodeAt(f)] << 10 | n[e.charCodeAt(f + 1)] << 4 | n[e.charCodeAt(f + 2)] >> 2, c[u++] = t >> 8 & 255, c[u++] = t & 255), c;
	}
	function d(e) {
		return t[e >> 18 & 63] + t[e >> 12 & 63] + t[e >> 6 & 63] + t[e & 63];
	}
	function f(e, t, n) {
		for (var r, i = [], a = t; a < n; a += 3) r = (e[a] << 16 & 0xff0000) + (e[a + 1] << 8 & 65280) + (e[a + 2] & 255), i.push(d(r));
		return i.join("");
	}
	function p(e) {
		for (var n, r = e.length, i = r % 3, a = [], o = 16383, s = 0, c = r - i; s < c; s += o) a.push(f(e, s, s + o > c ? c : s + o));
		return i === 1 ? (n = e[r - 1], a.push(t[n >> 2] + t[n << 4 & 63] + "==")) : i === 2 && (n = (e[r - 2] << 8) + e[r - 1], a.push(t[n >> 10] + t[n >> 4 & 63] + t[n << 2 & 63] + "=")), a.join("");
	}
}), Ke = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.stringLengthInBytes = r, e.encodeStringTo = a, e.encodeString = o, e.decodeString = s;
	function t(e) {
		return e & 0xffffff80 ? e & 0xfffff800 ? e & 0xffff0000 ? 4 : 3 : 2 : 1;
	}
	function n(e, t) {
		let n = e.charCodeAt(t);
		if (n < 55296 || n > 57343) return n;
		if (n <= 56319 && t + 1 < e.length) {
			let r = e.charCodeAt(t + 1);
			if (r >= 56320 && r <= 57343) return ((n & 1023) << 10) + (r & 1023) + 65536;
		}
		return 65533;
	}
	function r(e) {
		let t = 0;
		for (let r = 0; r < e.length; r++) {
			let i = e.charCodeAt(r);
			i < 128 ? t += 1 : i < 2048 ? t += 2 : n(e, r) > 65535 ? (t += 4, r++) : t += 3;
		}
		return t;
	}
	function i(e, n, r) {
		let i = t(r);
		switch (i) {
			case 1:
				e[n] = r;
				break;
			case 2:
				e[n] = r >> 6 & 31 | 192, e[n + 1] = r & 63 | 128;
				break;
			case 3:
				e[n] = r >> 12 & 15 | 224, e[n + 1] = r >> 6 & 63 | 128, e[n + 2] = r & 63 | 128;
				break;
			default: e[n] = r >> 18 & 7 | 240, e[n + 1] = r >> 12 & 63 | 128, e[n + 2] = r >> 6 & 63 | 128, e[n + 3] = r & 63 | 128;
		}
		return i;
	}
	function a(e, t, r) {
		for (let a = 0; a < r.length; a++) {
			let o = r.charCodeAt(a);
			if (o < 128) e[t++] = o;
			else {
				let o = n(r, a);
				o > 65535 && a++, t += i(e, t, o);
			}
		}
		return t;
	}
	function o(e) {
		if (e.length > 1e3 && typeof TextEncoder < "u") return new TextEncoder().encode(e);
		let t = new Uint8Array(r(e));
		return a(t, 0, e), t;
	}
	function s(e) {
		let t = [];
		function n(e) {
			e > 65535 && (e -= 65536, t.push(String.fromCharCode(e >>> 10 & 1023 | 55296)), e = 56320 | e & 1023), t.push(String.fromCharCode(e));
		}
		let r = 0, i = 0, a = 0, o = 128, s = 191;
		for (let t = 0; t < e.length; t++) {
			let c = e[t];
			a === 0 ? c <= 127 ? n(c) : c >= 194 && c <= 223 ? (a = 1, r = c & 31) : c >= 224 && c <= 239 ? (c === 224 && (o = 160), c === 237 && (s = 159), a = 2, r = c & 15) : c >= 240 && c <= 244 ? (c === 240 && (o = 144), c === 244 && (s = 143), a = 3, r = c & 7) : n(65533) : c < o || c > s ? (r = 0, a = 0, i = 0, o = 128, s = 191, n(65533), t--) : (o = 128, s = 191, r = r << 6 | c & 63, i++, i === a && (n(r), r = 0, a = 0, i = 0));
		}
		return a !== 0 && n(65533), t.join("");
	}
}), qe = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.setProperty = i, e.parseEngineData = a, e.serializeEngineData = c;
	var t = Xe();
	function n(e) {
		return e === 32 || e === 10 || e === 13 || e === 9;
	}
	function r(e) {
		return e >= 48 && e <= 57 || e === 46 || e === 45;
	}
	function i(e, t, n) {
		t === "__proto__" ? Object.defineProperty(e, t, {
			value: n,
			enumerable: !0,
			configurable: !0,
			writable: !0
		}) : e[t] = n;
	}
	function a(e, a) {
		let o = 0;
		function s() {
			for (; o < e.length && n(e[o]);) o++;
		}
		function c() {
			let t = e[o];
			return o++, t === 92 && (t = e[o], o++), t;
		}
		function l() {
			let n = "";
			if (e[o] === 41) return o++, n;
			if (e[o] !== 254 || e[o + 1] !== 255) {
				for (; o < e.length && e[o] !== 41;) n += String.fromCharCode(c());
				return (0, t.consumeMemory)(a, n.length * 2), o++, n;
			}
			for (o += 2; o < e.length && e[o] !== 41;) {
				let e = c(), t = c(), r = e << 8 | t;
				n += String.fromCharCode(r);
			}
			return (0, t.consumeMemory)(a, n.length * 2), o++, n;
		}
		let u = null, d = [];
		function f(e) {
			d.length ? (p(e), d.push(e)) : (d.push(e), u = e);
		}
		function p(e) {
			if (!d.length) throw Error("Invalid data");
			(0, t.consumeMemory)(a, t.NODE_COST);
			let n = d[d.length - 1];
			if (typeof n == "string") i(d[d.length - 2], n, e), h();
			else if (Array.isArray(n)) n.push(e);
			else throw Error("Invalid data");
		}
		function m(e) {
			d.length || f({});
			let n = d[d.length - 1];
			if (typeof n == "string" || Array.isArray(n)) p(e === "nil" ? null : `/${e}`);
			else if (n && typeof n == "object") (0, t.consumeMemory)(a, t.NODE_COST + e.length * 2), d.push(e);
			else throw Error("Invalid data");
		}
		function h() {
			if (!d.length) throw Error("Invalid data");
			d.pop();
		}
		s();
		let g = e.length, _ = 0, v = "";
		for (; g > 0 && e[g - 1] === 0;) g--;
		for (; o < g;) {
			let t = o, i = e[t];
			if (i === 60 && e[t + 1] === 60) o += 2, f({});
			else if (i === 62 && e[t + 1] === 62) o += 2, h();
			else if (i === 47) {
				o += 1;
				let t = o;
				for (; o < e.length && !n(e[o]);) o++;
				let r = "";
				for (let n = t; n < o; n++) r += String.fromCharCode(e[n]);
				m(r);
			} else if (i === 40) o += 1, p(l());
			else if (i === 91) o += 1, f([]);
			else if (i === 93) o += 1, h();
			else if (i === 110 && e[t + 1] === 117 && e[t + 2] === 108 && e[t + 3] === 108) o += 4, p(null);
			else if (i === 116 && e[t + 1] === 114 && e[t + 2] === 117 && e[t + 3] === 101) o += 4, p(!0);
			else if (i === 102 && e[t + 1] === 97 && e[t + 2] === 108 && e[t + 3] === 115 && e[t + 4] === 101) o += 5, p(!1);
			else if (r(i)) {
				let t = "";
				for (; o < e.length && r(e[o]);) t += String.fromCharCode(e[o]), o++;
				p(parseFloat(t));
			} else o += 1, _ || (v = `'${String.fromCharCode(i)}' (${i}) at ${o}`), _++;
			s();
		}
		return _ && a.log(`Invalid tokens in engine data (${_} in total, first: ${v})`), u;
	}
	var o = /* @__PURE__ */ "Axis.XY.Zone.WordSpacing.FirstLineIndent.GlyphSpacing.StartIndent.EndIndent.SpaceBefore.SpaceAfter.LetterSpacing.Values.GridSize.GridLeading.PointBase.BoxBounds.TransformPoint0.TransformPoint1.TransformPoint2.FontSize.Leading.HorizontalScale.VerticalScale.BaselineShift.Tsume.OutlineWidth.AutoLeading".split("."), s = ["RunLengthArray"];
	function c(e, t = !1) {
		let n = /* @__PURE__ */ new Uint8Array(1024), r = 0, i = 0;
		function a(e) {
			if (r >= n.length) {
				let e = new Uint8Array(n.length * 2);
				e.set(n), n = e;
			}
			n[r] = e, r++;
		}
		function c(e) {
			for (let t = 0; t < e.length; t++) a(e.charCodeAt(t));
		}
		function l() {
			if (t) c(" ");
			else for (let e = 0; e < i; e++) c("	");
		}
		function u(e, n) {
			l(), c(`/${e}`), _(n, e, !0), t || c("\n");
		}
		function d(e) {
			return Number.isFinite(e) ? e : 0;
		}
		function f(e) {
			return d(e).toString();
		}
		function p(e) {
			return d(e).toFixed(5).replace(/(\d)0+$/g, "$1").replace(/^0+\.([1-9])/g, ".$1").replace(/^-0+\.0(\d)/g, "-.0$1");
		}
		function m(e, t) {
			return e = d(e), t && o.indexOf(t) !== -1 || (e | 0) !== e ? p(e) : f(e);
		}
		function h(e) {
			let t = Object.keys(e);
			return t.indexOf("98") !== -1 && t.unshift(...t.splice(t.indexOf("98"), 1)), t.indexOf("99") !== -1 && t.unshift(...t.splice(t.indexOf("99"), 1)), t;
		}
		function g(e) {
			(e === 40 || e === 41 || e === 92) && a(92), a(e);
		}
		function _(e, n, r = !1) {
			function o() {
				r ? c(" ") : l();
			}
			if (e == null) o(), c(t ? "/nil" : "null");
			else if (typeof e == "number") o(), c(m(e, n));
			else if (typeof e == "boolean") o(), c(e ? "true" : "false");
			else if (typeof e == "string") {
				if (o(), (n === "99" || n === "98") && e.charAt(0) === "/") c(e);
				else {
					c("("), a(254), a(255);
					for (let t = 0; t < e.length; t++) {
						let n = e.charCodeAt(t);
						g(n >> 8 & 255), g(n & 255);
					}
					c(")");
				}
			} else if (Array.isArray(e)) {
				if (o(), e.every((e) => typeof e == "number")) {
					c("[");
					let t = s.indexOf(n) !== -1;
					for (let n of e) c(" "), c(t ? m(n) : p(n));
					c(" ]");
				} else {
					c("["), t || c("\n");
					for (let r of e) _(r, n), t || c("\n");
					l(), c("]");
				}
			} else if (typeof e == "object") {
				r && !t && c("\n"), l(), c("<<"), t || c("\n"), i++;
				for (let t of h(e)) e[t] !== void 0 && u(t, e[t]);
				i--, l(), c(">>");
			}
		}
		if (t) {
			if (typeof e == "object") for (let t of h(e)) e[t] !== void 0 && u(t, e[t]);
		} else c("\n\n"), _(e);
		return n.slice(0, r);
	}
}), Je = X((e) => {
	var t = e && e.__rest || function(e, t) {
		var n = {};
		for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
		if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
		return n;
	};
	Object.defineProperty(e, "__esModule", { value: !0 }), e.FlCl = e.ExtR = e.ExtT = e.DfsM = e.blurType = e.Lns = e.MztT = e.Chnl = e.Dstr = e.ZZTy = e.Wvtp = e.SphM = e.RplS = e.Cnvr = e.UndA = e.DspM = e.SmBQ = e.SmBM = e.BlrQ = e.BlrM = e.strokeStyleLineAlignment = e.strokeStyleLineJoinType = e.strokeStyleLineCapType = e.ESliceBGColorType = e.ESliceOrigin = e.ESliceVertAlign = e.ESliceHorzAlign = e.ESliceType = e.FrFl = e.FStl = e.ClrS = e.Clry = e.gradientInterpolationMethodType = e.stdTrackID = e.animInterpStyleEnum = e.GrdT = e.IGSr = e.BETE = e.BESs = e.bvlT = e.BESl = e.BlnM = e.warpStyle = e.Annt = e.Ornt = e.textGridding = e.outputSettingsRoot = e.layerStateRoot = e.cameraRawFilterKeyTypes = e.cameraRawFilterClassID = void 0, e.patternColorHandling = e.presetKindType = e.prjM = e.FlMd = e.IntC = e.IntE = e.Drct = e.WndM = e.CntE = void 0, e.readAsciiStringOrClassId = S, e.writeAsciiStringOrClassId = C, e.readDescriptorStructure = w, e.writeDescriptorStructure = T, e.pathSelectionStateToReference = ne, e.writeClassStructure = F, e.readVersionAndDescriptor = re, e.writeVersionAndDescriptor = ie, e.horzVrtcToXY = I, e.xyToHorzVrtc = ae, e.descBoundsToBounds = oe, e.boundsToDescBounds = se, e.serializeEffects = ue, e.parseEffects = de, e.parseTrackList = pe, e.serializeTrackList = R, e.parseGradient = B, e.serializeGradient = ge, e.parseVectorContent = U, e.serializeVectorContent = G, e.parseColor = q, e.serializeColor = J, e.parseAngle = Se, e.parsePercent = Ce, e.parsePercentOrAngle = we, e.parseUnits = X, e.parseUnitsOrNumber = Te, e.parseUnitsToNumber = Ee, e.unitsAngle = De, e.unitsPercent = Oe, e.unitsPercentF = ke, e.unitsValue = Ae, e.frac = je, e.parseColorLookup = Ie, e.serializeColorLookup = Le;
	var n = We(), r = qe(), i = Xe(), a = nt(), o = /* @__PURE__ */ new Map([
		["#Ang", "Angle"],
		["#Rsl", "Density"],
		["#Rlt", "Distance"],
		["#Nne", "None"],
		["#Prc", "Percent"],
		["#Pxl", "Pixels"],
		["#Mlm", "Millimeters"],
		["#Pnt", "Points"],
		["RrPi", "Picas"],
		["RrIn", "Inches"],
		["RrCm", "Centimeters"]
	]), s = /* @__PURE__ */ new Map();
	o.forEach((e, t) => s.set(e, t));
	function c(e, t) {
		return {
			name: e,
			classID: t
		};
	}
	var l = c("", "null"), u = {
		strokeStyleContent: c("", "solidColorLayer"),
		printProofSetup: c("Proof Setup", "proofSetup"),
		Grad: c("Gradient", "Grdn"),
		Trnf: c("Transform", "Trnf"),
		patternFill: c("", "patternFill"),
		ebbl: c("", "ebbl"),
		SoFi: c("", "SoFi"),
		GrFl: c("", "GrFl"),
		sdwC: c("", "RGBC"),
		hglC: c("", "RGBC"),
		"Clr ": c("", "RGBC"),
		tintColor: c("", "RGBC"),
		Ofst: c("", "Pnt "),
		ChFX: c("", "ChFX"),
		MpgS: c("", "ShpC"),
		DrSh: c("", "DrSh"),
		IrSh: c("", "IrSh"),
		OrGl: c("", "OrGl"),
		IrGl: c("", "IrGl"),
		TrnS: c("", "ShpC"),
		Ptrn: c("", "Ptrn"),
		FrFX: c("", "FrFX"),
		phase: c("", "Pnt "),
		frameStep: l,
		duration: l,
		workInTime: l,
		workOutTime: l,
		audioClipGroupList: l,
		bounds: c("", "Rctn"),
		customEnvelopeWarp: c("", "customEnvelopeWarp"),
		warp: c("", "warp"),
		"Sz  ": c("", "Pnt "),
		origin: c("", "Pnt "),
		autoExpandOffset: c("", "Pnt "),
		keyOriginShapeBBox: c("", "unitRect"),
		Vrsn: l,
		psVersion: l,
		docDefaultNewArtboardBackgroundColor: c("", "RGBC"),
		artboardRect: c("", "classFloatRect"),
		framedGroupRect: c("", "classFloatRect"),
		keyOriginRRectRadii: c("", "radii"),
		keyOriginBoxCorners: l,
		rectangleCornerA: c("", "Pnt "),
		rectangleCornerB: c("", "Pnt "),
		rectangleCornerC: c("", "Pnt "),
		rectangleCornerD: c("", "Pnt "),
		keyOriginPolyPreviousTightBoxCorners: l,
		keyOriginPolyTrueRectCorners: l,
		keyOriginLineStart: c("", "Pnt "),
		keyOriginLineEnd: c("", "Pnt "),
		compInfo: l,
		quiltWarp: c("", "quiltWarp"),
		generatorSettings: l,
		crema: l,
		FrIn: l,
		blendOptions: l,
		FXRf: l,
		Lefx: l,
		time: l,
		animKey: l,
		timeScope: l,
		inTime: l,
		outTime: l,
		sheetStyle: l,
		translation: l,
		Skew: l,
		boundingBox: c("", "boundingBox"),
		"Lnk ": c("", "ExternalFileLink"),
		frameReader: c("", "FrameReader"),
		effectParams: c("", "motionTrackEffectParams"),
		Impr: c("None", "none"),
		Anch: c("", "Pnt "),
		"Fwd ": c("", "Pnt "),
		"Bwd ": c("", "Pnt "),
		FlrC: c("", "Pnt "),
		meshBoundaryPath: c("", "pathClass"),
		filterFX: c("", "filterFXStyle"),
		Fltr: c("", "rigidTransform"),
		FrgC: c("", "RGBC"),
		BckC: c("", "RGBC"),
		sdwM: c("Parameters", "adaptCorrectTones"),
		hglM: c("Parameters", "adaptCorrectTones"),
		customShape: c("", "customShape"),
		origFXRefPoint: l,
		FXRefPoint: l,
		vectorMask: l,
		layerSpecific: l,
		LSpc: l,
		textLayerSettings: c("", "warp"),
		placedLayerSettings: l,
		IMsk: l,
		VMsk: l,
		TxtC: l,
		ClMg: c("", "ClMg"),
		interpretation: c("", "footageInterpretation"),
		bgColor: c("", "NativeQuad")
	}, d = {
		"Crv ": c("", "CrPt"),
		Clrs: c("", "Clrt"),
		Trns: c("", "TrnS"),
		keyDescriptorList: l,
		keyRootDescriptorList: l,
		solidFillMulti: c("", "SoFi"),
		gradientFillMulti: c("", "GrFl"),
		dropShadowMulti: c("", "DrSh"),
		innerShadowMulti: c("", "IrSh"),
		frameFXMulti: c("", "FrFX"),
		FrIn: l,
		FSts: l,
		LaSt: l,
		sheetTimelineOptions: l,
		trackList: c("", "animationTrack"),
		globalTrackList: c("", "animationTrack"),
		keyList: l,
		audioClipGroupList: l,
		audioClipList: l,
		countObjectList: c("", "countObject"),
		countGroupList: c("", "countGroup"),
		slices: c("", "slice"),
		"Pts ": c("", "Pthp"),
		SbpL: c("", "SbpL"),
		pathComponents: c("", "PaCm"),
		filterFXList: c("", "filterFX"),
		puppetShapeList: c("", "puppetShape"),
		channelDenoise: c("", "channelDenoiseParams"),
		ShrP: c("", "Pnt "),
		layerSettings: l,
		list: l,
		Adjs: c("", "CrvA"),
		vertices: c("", "Pnt "),
		warpedVertices: c("", "Pnt "),
		quads: c("", "quadIndices")
	}, f = {
		TEXT: /* @__PURE__ */ "Txt .printerName.Nm  .Idnt.blackAndWhitePresetFileName.LUT3DFileName.exportOption.scaleSettings.BackgroundImagePath.ImageSubfolderName.SavedIteratedName.presetFileName.curvesPresetFileName.mixerPresetFileName.placed.description.reason.artboardPresetName.json.clipID.relPath.fullPath.mediaDescriptor.Msge.altTag.url.cellText.preset.KnNm.FPth.comment.originalPath.Bk  .pathUnicodeName".split("."),
		tdta: [
			"EngineData",
			"LUT3DFileData",
			"indexArray",
			"originalVertexArray",
			"deformedVertexArray",
			"LqMe",
			"bookKey"
		],
		long: /* @__PURE__ */ "TextIndex.RndS.Mdpn.Smth.Lctn.strokeStyleVersion.LaID.Vrsn.Cnt .bookID.cropRectBottom.cropRectLeft.cropRectRight.cropRectTop.Version.BackgroundColorBlue.BackgroundColorGreen.BackgroundColorRed.BackgroundColorState.AttributeCase.Encoding.DuplicateFileNameBehavior.ImageMapLocation.ImageMapType.Indent.LineEndings.SpacersEmptyCells.SpacersHorizontal.SpacersVertical.StylesFormat.TDWidthHeight.TagCase.ColorPolicy.MetadataPolicy.Brgh.Cntr.means.vibrance.Strt.bwPresetKind.comp.compID.originalCompID.curvesPresetKind.mixerPresetKind.uOrder.vOrder.PgNm.totalPages.Crop.numerator.denominator.frameCount.Annt.keyOriginType.unitValueQuadVersion.keyOriginIndex.major.minor.fix.docDefaultNewArtboardBackgroundType.artboardBackgroundType.numModifyingFX.deformNumRows.deformNumCols.FrID.FrDl.FsID.LCnt.AFrm.AFSt.numBefore.numAfter.Spcn.minOpacity.maxOpacity.BlnM.sheetID.gblA.globalAltitude.descVersion.frameReaderType.LyrI.zoomOrigin.fontSize.Rds .sliceID.topOutset.leftOutset.bottomOutset.rightOutset.filterID.meshQuality.meshExpansion.meshRigidity.VrsM.VrsN.NmbG.WLMn.WLMx.AmMn.AmMx.SclH.SclV.Lvl .TlNm.TlOf.FlRs.Thsh.ShrS.ShrE.FlRs.Vrnc.Strg.ExtS.ExtD.HrzS.VrtS.NmbR.EdgF.Ang1.Ang2.Ang3.Ang4.lastAppliedComp.capturedInfo.pixelSourceType.framedGroupType.keyOriginPolySides.keyOriginLineArrConc.noisePreSeed.associatedLayer.placedLayerCompID.VAlign".split("."),
		enum: /* @__PURE__ */ "textGridding.Ornt.warpStyle.warpRotate.Inte.Bltn.ClrS.BlrQ.bvlT.bvlS.bvlD.Md  .glwS.GrdF.GlwT.RplS.BlrM.SmBM.strokeStyleLineCapType.strokeStyleLineJoinType.strokeStyleLineAlignment.strokeStyleBlendMode.PntT.Styl.lookupType.LUTFormat.dataOrder.tableOrder.enableCompCore.enableCompCoreGPU.compCoreSupport.compCoreGPUSupport.Engn.enableCompCoreThreads.gs99.FrDs.trackID.animInterpStyle.horzAlign.vertAlign.bgColorType.shapeOperation.UndA.Wvtp.Drct.WndM.Edg .FlCl.IntE.IntC.Cnvr.Fl  .Dstr.MztT.Lns .ExtT.DspM.ExtR.ZZTy.SphM.SmBQ.placedLayerOCIOConversion.gradientsInterpolationMethod.pathSymmetryMode.interpretAlpha.knockout.TxPT.TxPR".split("."),
		bool: /* @__PURE__ */ "PstS.printSixteenBit.masterFXSwitch.enab.uglg.antialiasGloss.useShape.useTexture.uglg.antialiasGloss.useShape.Vsbl.useTexture.Algn.Rvrs.Dthr.Invr.VctC.ShTr.layerConceals.strokeEnabled.fillEnabled.strokeStyleScaleLock.strokeStyleStrokeAdjust.hardProof.MpBl.paperWhite.useLegacy.Auto.Lab .useTint.keyShapeInvalidated.autoExpandEnabled.autoNestEnabled.autoPositionEnabled.shrinkwrapOnSaveEnabled.present.showInDialog.overprint.sheetDisclosed.lightsDisclosed.meshesDisclosed.materialsDisclosed.hasMotion.muted.Effc.selected.autoScope.fillCanvas.cellTextIsHTML.Smoo.Clsp.validAtPosition.rigidType.hasoptions.filterMaskEnable.filterMaskLinked.filterMaskExtendWithWhite.removeJPEGArtifact.Mnch.ExtF.ExtM.moreAccurate.GpuY.LIWy.Cnty.Lnkd.showAlteredVideo.lightingOn.LockPPI.keyOriginLineArrowSt.keyOriginLineArrowEnd.Expn.substitutesUsed.blendClipped.blendInterior.TxMP".split("."),
		doub: /* @__PURE__ */ "warpValue.warpPerspective.warpPerspectiveOther.Intr.Wdth.Hght.Gmm .strokeStyleMiterLimit.strokeStyleResolution.layerTime.keyOriginResolution.xx.xy.yx.yy.tx.ty.FrGA.frameRate.audioLevel.rotation.X   .Y   .redFloat.greenFloat.blueFloat.imageResolution.PuX0.PuX1.PuX2.PuX3.PuY0.PuY1.PuY2.PuY3.stylization.cleanliness.brushScale.microBrush.specularity.PreferredResolution.FrGL.keyOriginLineWeight.keyOriginLineArrWdth.keyOriginLineArrLngth.keyOriginPolyPixelHSF.keyOriginPolyCornerRadius.gradientAspectRatio".split("."),
		UntF: /* @__PURE__ */ "sdwO.hglO.lagl.Lald.srgR.blur.Sftn.Opct.Dstn.Angl.Ckmt.Nose.Inpr.ShdN.strokeStyleLineWidth.strokeStyleLineDashOffset.strokeStyleOpacity.H   .Top .Left.Btom.Rght.Rslt.topRight.topLeft.bottomLeft.bottomRight.ClNs.Shrp.fillOpacity.keyOriginPolyStarRatio".split("."),
		VlLs: /* @__PURE__ */ "Crv .Clrs.Mnm .Mxm .Trns.pathList.keyRootDescriptorList.strokeStyleLineDashSet.FrLs.slices.LaSt.Trnf.nonAffineTransform.keyDescriptorList.guideIndeces.gradientFillMulti.solidFillMulti.frameFXMulti.innerShadowMulti.dropShadowMulti.FrIn.FSts.FsFr.sheetTimelineOptions.audioClipList.trackList.globalTrackList.keyList.audioClipList.warpValues.selectedPin.Pts .SbpL.pathComponents.pinOffsets.posFinalPins.pinVertexIndices.PinP.PnRt.PnOv.PnDp.filterFXList.puppetShapeList.ShrP.channelDenoise.Mtrx.layerSettings.list.compList.Adjs.vertices.warpedVertices.quads.indices.Mpng.textLayerSettingsWarpRect".split("."),
		ObAr: [
			"meshPoints",
			"quiltSliceX",
			"quiltSliceY"
		],
		"obj ": ["null", "Chnl"],
		"Pth ": ["DspF"],
		alis: ["alis"]
	}, p = [
		"Rd  ",
		"Grn ",
		"Bl  ",
		"Yllw",
		"Ylw ",
		"Cyn ",
		"Mgnt",
		"Blck",
		"Gry ",
		"Lmnc",
		"A   ",
		"B   "
	], m = [
		"Grsc",
		"LbCl",
		"GRYC",
		"LABC"
	];
	e.cameraRawFilterClassID = "Adobe Camera Raw Filter", e.cameraRawFilterKeyTypes = {
		CrVe: "TEXT",
		PrVN: "long",
		PrVe: "long",
		WBal: "enum",
		Ex12: "doub",
		ShpR: "doub",
		"Crv ": "VlLs",
		CrvR: "VlLs",
		CrvG: "VlLs",
		CrvB: "VlLs"
	};
	var h = {
		HStr: { Clrz: "bool" },
		Hst2: {
			LclR: "long",
			BgnR: "long",
			BgnS: "long",
			EndS: "long",
			EndR: "long",
			"H   ": "long",
			Strt: "long",
			Lght: "long"
		},
		Exps: {
			Exps: "doub",
			Ofst: "doub",
			gammaCorrection: "doub"
		},
		ClrB: {
			ShdL: "VlLs",
			MdtL: "VlLs",
			HghL: "VlLs",
			PrsL: "bool"
		},
		photoFilter: {
			Dnst: "long",
			PrsL: "bool"
		},
		ChnM: {
			"Rd  ": "Objc",
			"Grn ": "Objc",
			"Bl  ": "Objc",
			"Gry ": "Objc"
		},
		ChMx: {
			"Rd  ": "UntF",
			"Grn ": "UntF",
			"Bl  ": "UntF",
			Cnst: "UntF"
		},
		SlcC: {
			Mthd: "enum",
			ClrC: "VlLs"
		},
		ClrC: {
			Clrs: "enum",
			"Cyn ": "UntF",
			Mgnt: "UntF",
			"Ylw ": "UntF",
			Blck: "UntF"
		},
		Pstr: { Lvls: "long" },
		adaptCorrect: {
			BlcC: "doub",
			WhtC: "doub",
			Cntr: "long",
			ClrC: "long"
		},
		LnCr: {
			LnAg: "bool",
			LnAc: "bool",
			LnAv: "bool",
			LnAs: "bool",
			LnIp: "bool",
			LnFo: "doub",
			LnPr: "TEXT",
			LnPp: "TEXT",
			LnIa: "doub",
			LnI0: "doub",
			LnI1: "doub",
			LnI2: "doub",
			LnI3: "doub",
			LnRa: "doub",
			LnVp: "doub",
			LnHp: "doub",
			LnSi: "doub",
			LnFt: "long",
			LnSb: "doub",
			LnSt: "long",
			LnRc: "doub",
			LnGm: "doub",
			LnBy: "doub",
			LnNa: "long",
			LnIh: "long",
			LnIv: "long",
			LnIs: "Objc",
			LnNm: "bool"
		},
		Vrtn: {
			RdGm: "doub",
			GrnG: "doub",
			BlGm: "doub",
			RdWh: "long",
			GrnW: "long",
			BlWh: "long",
			RdBl: "long",
			GrnB: "long",
			BlBl: "long",
			Strt: "long"
		}
	};
	function g(e, t, r) {
		if (e === n.filterGalleryClassID) return t === "GEfs" ? "VlLs" : typeof r == "number" ? "long" : typeof r == "boolean" ? "bool" : typeof r == "string" ? "enum" : "sig" in r ? "Pth " : "Objc";
		let i = (0, n.ownValue)(h, e);
		return i && (0, n.ownValue)(i, t);
	}
	function _(e) {
		if (typeof e == "boolean") return "bool";
		if (typeof e == "number" && !Number.isInteger(e)) return "doub";
		if (Array.isArray(e)) return "VlLs";
		if (e && typeof e == "object") {
			if (typeof e._classID == "string") return "Objc";
			if (typeof e.classID == "string") return "type";
			if (typeof e.low == "number" && typeof e.high == "number") return "comp";
			if (typeof e.units == "string" && typeof e.value == "number") return "UntF";
		}
	}
	var v = {
		null: "obj ",
		"Mnm ": "long",
		"Mxm ": "long",
		HtmlFileNameComponents: "long",
		SavingFileNameComponents: "long",
		SliceFileNameComponents: "long",
		Inpt: "long",
		Otpt: "long",
		ShdL: "long",
		MdtL: "long",
		HghL: "long",
		ClrC: "Objc",
		GEfs: "Objc",
		FrLs: "long",
		strokeStyleLineDashSet: "UntF",
		Trnf: "doub",
		nonAffineTransform: "doub",
		keyDescriptorList: "Objc",
		keyRootDescriptorList: "Objc",
		pathList: "Objc",
		gradientFillMulti: "Objc",
		solidFillMulti: "Objc",
		frameFXMulti: "Objc",
		innerShadowMulti: "Objc",
		dropShadowMulti: "Objc",
		LaSt: "Objc",
		FrIn: "Objc",
		FSts: "Objc",
		FsFr: "long",
		blendOptions: "Objc",
		sheetTimelineOptions: "Objc",
		keyList: "Objc",
		warpValues: "doub",
		selectedPin: "long",
		"Pts ": "Objc",
		SbpL: "Objc",
		pathComponents: "Objc",
		pinOffsets: "doub",
		posFinalPins: "doub",
		pinVertexIndices: "long",
		PinP: "doub",
		PnRt: "long",
		PnOv: "bool",
		PnDp: "doub",
		filterFXList: "Objc",
		puppetShapeList: "Objc",
		ShrP: "Objc",
		channelDenoise: "Objc",
		Mtrx: "long",
		compList: "long",
		textLayerSettingsWarpRect: "doub",
		Chnl: "enum",
		indices: "long",
		Mpng: "long"
	}, y = {};
	for (let e of Object.keys(f)) for (let t of f[e]) y[t] = e;
	for (let e of Object.keys(u)) y[e] || (y[e] = "Objc");
	for (let e of Object.keys(d)) v[e] = "Objc";
	var b = "PixelSource.origin";
	e.layerStateRoot = "layerState";
	function x(e, t, r, i) {
		return e === "presetKind" ? typeof t == "string" ? "enum" : "long" : e === "null" && r === "slices" ? "TEXT" : e === "groupID" ? r === "slices" ? "long" : "TEXT" : e === "Sz  " ? "Wdth" in t ? "Objc" : "units" in t ? "UntF" : "doub" : e === "Type" ? typeof t == "string" ? "enum" : "long" : e === "AntA" ? typeof t == "string" ? "enum" : "bool" : (e === "Hrzn" || e === "Vrtc") && (i.Type === "keyType.Pstn" || i._classID === "Ofst" || r === b) ? "long" : e === "Hrzn" || e === "Vrtc" || e === "Top " || e === "Left" || e === "Btom" || e === "Rght" ? r === "slices" ? "long" : typeof t == "number" ? "doub" : "UntF" : e === "Vrsn" ? typeof t == "number" ? "long" : "Objc" : e === "Rd  " || e === "Grn " || e === "Bl  " ? r === "artd" ? "long" : "doub" : e === "Trnf" ? Array.isArray(t) ? "VlLs" : "Objc" : e === "alpha" && r === "slices" ? "long" : (e === "Inpt" || e === "Otpt") && i._classID === "HsbP" ? "enum" : (e === "Inpt" || e === "Otpt") && i._classID === "LvlA" ? "VlLs" : e === "Intr" && typeof t == "boolean" ? "bool" : e === "PgPs" ? "enum" : e === "LghD" && i._classID === "oilPaint" ? "long" : (0, n.ownValue)(y, e);
	}
	function S(e) {
		let t = (0, i.readInt32)(e);
		return (0, i.readAsciiString)(e, t || 4);
	}
	function C(e, t) {
		if (t.length === 4 && t !== "warp" && t !== "time" && t !== "hold" && t !== "list" && t !== "json") (0, a.writeInt32)(e, 0), (0, a.writeSignature)(e, t);
		else {
			(0, a.writeInt32)(e, t.length);
			for (let n = 0; n < t.length; n++) (0, a.writeUint8)(e, t.charCodeAt(n));
		}
	}
	function w(e, t, n = 0) {
		let a = P(e);
		(0, i.consumeMemory)(e, i.NODE_COST);
		let o = t ? {
			_name: a.name,
			_classID: a.classID
		} : {}, s = (0, i.readUint32)(e);
		for (let a = 0; a < s; a++) {
			let a = S(e);
			(0, i.consumeMemory)(e, a.length);
			let s = D(e, (0, i.readSignature)(e), t, n + 1);
			(0, r.setProperty)(o, a, s);
		}
		return o;
	}
	e.outputSettingsRoot = "outputSettings";
	function T(t, r, i, o, s) {
		t.logMissingFeatures && !i && t.log("Missing classId for: ", r, i, o), (0, a.writeUnicodeStringWithPadding)(t, r), s === e.outputSettingsRoot && i === "null" ? ((0, a.writeInt32)(t, 4), (0, a.writeSignature)(t, i)) : C(t, i);
		let d = Object.keys(o).filter((e) => e !== "_name" && e !== "_classID" && o[e] !== void 0);
		(0, a.writeUint32)(t, d.length);
		for (let r of d) {
			let f = g(i, r, o[r]), h = f ?? x(r, o[r], s, o), v = s, y = (0, n.ownValue)(u, r);
			i === e.cameraRawFilterClassID && (h = (0, n.ownValue)(e.cameraRawFilterKeyTypes, r) ?? "long", v = e.cameraRawFilterClassID), r === "bounds" && s === "text" ? y = c("", "bounds") : r === "origin" ? (h = s === "slices" ? "enum" : "Objc", i === "PixelSource" && (y = l, v = b)) : r === "Ofst" && s === e.layerStateRoot && typeof o[r].Hrzn == "number" ? (y = l, v = b) : (r === "Cyn " || r === "Mgnt" || r === "Ylw " || r === "Blck") && o._classID === "CMYC" ? h = "doub" : /^PN[a-z][a-z]$/.test(r) ? h = "TEXT" : /^PT[a-z][a-z]$/.test(r) ? h = "long" : /^PF[a-z][a-z]$/.test(r) || (r === "Rds " || r === "Thsh") && typeof o[r] == "number" && o._classID === "SmrB" ? h = "doub" : r === "ClSz" || r === "Rds " || r === "Amnt" ? h = typeof o[r] == "number" ? "long" : "UntF" : (r === "sdwM" || r === "hglM") && typeof o[r] == "string" || r === "blur" && typeof o[r] == "string" ? h = "enum" : r === "Hght" && typeof o[r] == "number" && o._classID === "Embs" || r === "Angl" && typeof o[r] == "number" && (o._classID === "Embs" || o._classID === "smartSharpen" || o._classID === "Twrl" || o._classID === "MtnB") ? h = "long" : r === "Angl" && typeof o[r] == "number" ? h = "doub" : r === "bounds" && s === "slices" ? (h = "Objc", y = c("", "Rct1")) : r === "Scl " ? typeof o[r] == "object" && "Hrzn" in o[r] ? (h = "Objc", y = l) : h = typeof o[r] == "number" ? "long" : "UntF" : r === "audioClipGroupList" && d.length === 1 || r === "null" && j(o[r]) ? h = "VlLs" : (r === "Strt" || r === "Brgh") && "H   " in o ? h = "doub" : r === "Wdth" && typeof o[r] == "object" ? h = "UntF" : r === "Ofst" && typeof o[r] == "number" ? h = "long" : r === "Strt" && typeof o[r] == "object" ? (h = "Objc", y = l) : p.indexOf(r) === -1 ? r === "profile" ? h = i === "printOutput" || i === "proofSetup" ? "TEXT" : "tdta" : r === "alis" && typeof o[r] == "string" ? h = /[^\x00-\xff]/.test(o[r]) ? "TEXT" : "alis" : r === "strokeStyleContent" ? o[r]["Clr "] ? y = c("", "solidColorLayer") : o[r].Grad ? y = c("", "gradientLayer") : o[r].Ptrn ? y = c("", "patternLayer") : t.logMissingFeatures && t.log("Invalid strokeStyleContent value", o[r]) : r === "bounds" && s === "quiltWarp" && (y = c("", "classFloatRect")) : h = i === "RGBC" && s !== "artd" || m.indexOf(i) !== -1 ? "doub" : "long", f && (h = f), y && y.classID === "RGBC" && ("H   " in o[r] ? y = {
				classID: "HSBC",
				name: ""
			} : "Cyn " in o[r] ? y = {
				classID: "CMYC",
				name: ""
			} : "Lmnc" in o[r] ? y = {
				classID: "LbCl",
				name: ""
			} : "Gry " in o[r] && (y = {
				classID: "Grsc",
				name: ""
			})), h ||= _(o[r]), C(t, r), (0, a.writeSignature)(t, h || "long"), k(t, h || "long", o[r], r, y, v), t.logMissingFeatures && !h && t.log(`Missing descriptor field type for: '${r}' in`, o);
		}
	}
	var E = 1e3;
	function D(e, t, n, r) {
		if (r > E) throw Error("Descriptor is nested too deeply");
		switch ((0, i.consumeMemory)(e, i.NODE_COST), t) {
			case "obj ": return M(e);
			case "Objc":
			case "GlbO": return w(e, n, r + 1);
			case "VlLs": {
				let t = (0, i.readInt32)(e), a = [];
				for (let o = 0; o < t; o++) {
					let t = (0, i.readSignature)(e);
					a.push(D(e, t, n, r + 1));
				}
				return a;
			}
			case "doub": return (0, i.readFloat64)(e);
			case "UntF": {
				let t = (0, i.readSignature)(e), n = (0, i.readFloat64)(e), r = o.get(t);
				if (!r) throw Error(`Invalid units: ${t}`);
				return {
					units: r,
					value: n
				};
			}
			case "UnFl": {
				let t = (0, i.readSignature)(e), n = (0, i.readFloat32)(e), r = o.get(t);
				if (!r) throw Error(`Invalid units: ${t}`);
				return {
					units: r,
					value: n
				};
			}
			case "TEXT": {
				let t = (0, i.readUnicodeString)(e);
				return (0, i.consumeMemory)(e, t.length * 2), t;
			}
			case "enum": {
				let t = S(e), n = S(e);
				return (0, i.consumeMemory)(e, t.length + n.length), `${t}.${n}`;
			}
			case "long": return (0, i.readInt32)(e);
			case "comp": {
				let t = (0, i.readUint32)(e);
				return {
					low: (0, i.readUint32)(e),
					high: t
				};
			}
			case "bool": return !!(0, i.readUint8)(e);
			case "type":
			case "GlbC": return P(e);
			case "alis": {
				let t = (0, i.readInt32)(e), n = (0, i.readAsciiString)(e, t);
				return (0, i.consumeMemory)(e, n.length), n;
			}
			case "tdta": {
				let t = (0, i.readInt32)(e);
				if (t > e.view.byteLength - e.offset) throw Error(`Invalid tdta length: ${t}`);
				return (0, i.readBytes)(e, t);
			}
			case "ObAr": {
				(0, i.readInt32)(e), (0, i.readUnicodeString)(e), S(e);
				let t = (0, i.readInt32)(e), n = [];
				for (let r = 0; r < t; r++) {
					let t = S(e);
					(0, i.readSignature)(e), (0, i.readSignature)(e);
					let r = (0, i.readInt32)(e);
					(0, i.consumeMemory)(e, i.NODE_COST + t.length + Math.max(0, r) * 8);
					let a = [];
					for (let t = 0; t < r; t++) a.push((0, i.readFloat64)(e));
					n.push({
						type: t,
						values: a
					});
				}
				return n;
			}
			case "Pth ": {
				(0, i.readInt32)(e);
				let t = (0, i.readSignature)(e);
				(0, i.readInt32LE)(e);
				let n = (0, i.readInt32LE)(e), r = (0, i.readUnicodeStringWithLengthLE)(e, n);
				return (0, i.consumeMemory)(e, r.length * 2), {
					sig: t,
					path: r
				};
			}
			default: throw Error(`Invalid TySh descriptor OSType: ${t} at ${e.offset.toString(16)}`);
		}
	}
	var O = {
		meshPoints: "rationalPoint",
		quiltSliceX: "UntF",
		quiltSliceY: "UntF"
	};
	function k(t, r, i, o, c, l) {
		switch (r) {
			case "obj ":
				N(t, o, i);
				break;
			case "Objc":
			case "GlbO":
				if (typeof i != "object") throw Error(`Invalid struct value: ${JSON.stringify(i)}, key: ${o}`);
				if (!c && !i._classID) throw Error(`Missing ext type for: '${o}' (${JSON.stringify(i)})`);
				T(t, i._name || c?.name || "", i._classID || c.classID, i, l);
				break;
			case "VlLs":
				if (!Array.isArray(i)) throw Error(`Invalid list value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeInt32)(t, i.length);
				for (let r = 0; r < i.length; r++) {
					let s = l === e.cameraRawFilterClassID ? "long" : (0, n.ownValue)(v, o) ?? _(i[r]);
					(0, a.writeSignature)(t, s || "long"), k(t, s || "long", i[r], `${o}[]`, (0, n.ownValue)(d, o), l), t.logMissingFeatures && !s && t.log(`Missing descriptor array type for: '${o}' in`, i);
				}
				break;
			case "doub":
				if (typeof i != "number") throw Error(`Invalid number value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeFloat64)(t, i);
				break;
			case "UntF": {
				let e = s.get(i.units);
				if (!e) throw Error(`Invalid units: ${i.units} in ${o}`);
				if (typeof i.value != "number") throw Error(`Invalid number value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeSignature)(t, e), (0, a.writeFloat64)(t, i.value);
				break;
			}
			case "UnFl": {
				let e = s.get(i.units);
				if (!e) throw Error(`Invalid units: ${i.units} in ${o}`);
				if (typeof i.value != "number") throw Error(`Invalid number value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeSignature)(t, e), (0, a.writeFloat32)(t, i.value);
				break;
			}
			case "TEXT":
				(0, a.writeUnicodeStringWithPadding)(t, i);
				break;
			case "enum": {
				if (typeof i != "string") throw Error(`Invalid enum value: ${JSON.stringify(i)}, key: ${o}`);
				let [e, n] = i.split(".");
				C(t, e), C(t, n);
				break;
			}
			case "long":
				if (typeof i != "number") throw Error(`Invalid integer value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeInt32)(t, Math.round(i));
				break;
			case "comp":
				if (!i || typeof i != "object") throw Error(`Invalid large integer value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeUint32)(t, i.high >>> 0), (0, a.writeUint32)(t, i.low >>> 0);
				break;
			case "bool":
				if (typeof i != "boolean") throw Error(`Invalid boolean value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeUint8)(t, +!!i);
				break;
			case "type":
			case "GlbC":
				if (!i || typeof i != "object") throw Error(`Invalid class value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeUnicodeStringWithPadding)(t, i.name || ""), C(t, i.classID);
				break;
			case "alis":
				if (typeof i != "string") throw Error(`Invalid alias value: ${JSON.stringify(i)}, key: ${o}`);
				(0, a.writeInt32)(t, i.length);
				for (let e = 0; e < i.length; e++) (0, a.writeUint8)(t, i.charCodeAt(e) & 255);
				break;
			case "tdta":
				(0, a.writeInt32)(t, i.byteLength), (0, a.writeBytes)(t, i);
				break;
			case "ObAr": {
				(0, a.writeInt32)(t, 16), (0, a.writeUnicodeStringWithPadding)(t, "");
				let e = (0, n.ownValue)(O, o);
				if (!e) throw Error(`Not implemented ObArType for: ${o}`);
				C(t, e), (0, a.writeInt32)(t, i.length);
				for (let e = 0; e < i.length; e++) {
					C(t, i[e].type), (0, a.writeSignature)(t, "UnFl"), (0, a.writeSignature)(t, "#Pxl"), (0, a.writeInt32)(t, i[e].values.length);
					for (let n = 0; n < i[e].values.length; n++) {
						if (typeof i[e].values[n] != "number") throw Error(`Invalid number value: ${JSON.stringify(i[e])}, key: ${o}`);
						(0, a.writeFloat64)(t, i[e].values[n]);
					}
				}
				break;
			}
			case "Pth ": {
				let e = i.path + "\0", n = 12 + e.length * 2;
				(0, a.writeInt32)(t, n), (0, a.writeSignature)(t, i.sig), (0, a.writeInt32LE)(t, n), (0, a.writeInt32LE)(t, e.length), (0, a.writeUnicodeStringWithoutLengthLE)(t, e);
				break;
			}
			default: throw Error(`Not implemented descriptor OSType: ${r}`);
		}
	}
	var A = [
		"prop",
		"Clss",
		"Enmr",
		"rele",
		"Idnt",
		"indx",
		"name"
	];
	function ee(e) {
		return !!e && typeof e == "object" && A.indexOf(e.type) !== -1;
	}
	function j(e) {
		return Array.isArray(e) && e.length > 0 && e.every((e) => Array.isArray(e));
	}
	function M(e) {
		let t = (0, i.readInt32)(e), n = [];
		for (let r = 0; r < t; r++) {
			let t = (0, i.readSignature)(e);
			switch ((0, i.consumeMemory)(e, i.NODE_COST), t) {
				case "prop": {
					P(e);
					let t = S(e);
					(0, i.consumeMemory)(e, t.length), n.push(t);
					break;
				}
				case "Clss":
					n.push(P(e));
					break;
				case "Enmr": {
					P(e);
					let t = S(e), r = S(e);
					(0, i.consumeMemory)(e, t.length + r.length), n.push(`${t}.${r}`);
					break;
				}
				case "rele":
					P(e), n.push((0, i.readUint32)(e));
					break;
				case "Idnt":
				case "indx":
					n.push((0, i.readInt32)(e));
					break;
				case "name": {
					P(e);
					let t = (0, i.readUnicodeString)(e);
					(0, i.consumeMemory)(e, t.length * 2), n.push(t);
					break;
				}
				default: throw Error(`Invalid descriptor reference type: ${t}`);
			}
		}
		return n;
	}
	function te(e) {
		if (typeof e == "string") {
			let t = /^([a-z ]{4}|[a-z]{5,})\.([a-z ]+)$/i.exec(e);
			return t ? {
				type: "Enmr",
				_name: "",
				_classID: t[1],
				typeID: t[1],
				enumValue: t[2]
			} : {
				type: "name",
				_name: "",
				_classID: "Lyr ",
				value: e
			};
		}
		if (typeof e == "number") return {
			type: "Idnt",
			value: e
		};
		if (e && typeof e == "object" && typeof e.classID == "string") return {
			type: "Clss",
			_name: e.name || "",
			_classID: e.classID
		};
		throw Error(`Invalid descriptor reference value: ${JSON.stringify(e)}`);
	}
	function ne(e) {
		return j(e) ? e.map((e) => ne(e)) : e.map((e, t) => {
			let n = te(e);
			return n.type === "Enmr" && (n._classID = t > 0 && n.typeID === "Ordn" ? "Lyr " : "Path"), n;
		});
	}
	function N(e, t, n) {
		if (!Array.isArray(n)) throw Error(`Invalid reference value: ${JSON.stringify(n)}, key: ${t}`);
		(0, a.writeInt32)(e, n.length);
		for (let t of n) {
			let n = ee(t) ? t : te(t);
			switch ((0, a.writeSignature)(e, n.type), n.type) {
				case "prop":
					F(e, n._name || "", n._classID), C(e, n.keyID);
					break;
				case "Clss":
					F(e, n._name || "", n._classID);
					break;
				case "Enmr":
					F(e, n._name || "", n._classID), C(e, n.typeID), C(e, n.enumValue);
					break;
				case "rele":
					F(e, n._name || "", n._classID), (0, a.writeUint32)(e, n.value);
					break;
				case "Idnt":
				case "indx":
					(0, a.writeInt32)(e, n.value);
					break;
				case "name":
					F(e, n._name || "", n._classID), (0, a.writeUnicodeStringWithPadding)(e, `${n.value}`);
					break;
				default: throw Error(`Invalid descriptor reference type: ${n.type}`);
			}
		}
		return n;
	}
	function P(e) {
		let t = (0, i.readUnicodeString)(e), n = S(e);
		return (0, i.consumeMemory)(e, t.length * 2 + n.length), {
			name: t,
			classID: n
		};
	}
	function F(e, t, n) {
		(0, a.writeUnicodeStringWithPadding)(e, t), C(e, n);
	}
	function re(e, t = !1) {
		let n = (0, i.readUint32)(e);
		if (n !== 16) throw Error(`Invalid descriptor version: ${n}`);
		return (0, i.readWithinSection)(e, () => w(e, t));
	}
	function ie(e, t, n, r, i = "") {
		(0, a.writeUint32)(e, 16), T(e, t, n, r, i);
	}
	function I(e) {
		return {
			x: e.Hrzn,
			y: e.Vrtc
		};
	}
	function ae(e) {
		return {
			Hrzn: e.x,
			Vrtc: e.y
		};
	}
	function oe(e) {
		return {
			top: X(e["Top "]),
			left: X(e.Left),
			right: X(e.Rght),
			bottom: X(e.Btom)
		};
	}
	function se(e) {
		return {
			Left: Ae(e.left, "bounds.left"),
			"Top ": Ae(e.top, "bounds.top"),
			Rght: Ae(e.right, "bounds.right"),
			Btom: Ae(e.bottom, "bounds.bottom")
		};
	}
	function ce(t) {
		let n = {
			enabled: !!t.enab,
			position: e.FStl.decode(t.Styl),
			fillType: e.FrFl.decode(t.PntT),
			blendMode: e.BlnM.decode(t["Md  "]),
			opacity: Ce(t.Opct),
			size: Te(t["Sz  "])
		};
		return t.present !== void 0 && (n.present = t.present), t.showInDialog !== void 0 && (n.showInDialog = t.showInDialog), t.overprint !== void 0 && (n.overprint = t.overprint), t["Clr "] && (n.color = q(t["Clr "])), t.Grad && (n.gradient = _e(t)), t.Ptrn && (n.pattern = H(t)), n;
	}
	function le(t) {
		let n = {};
		return n.enab = !!t.enabled, t.present !== void 0 && (n.present = !!t.present), t.showInDialog !== void 0 && (n.showInDialog = !!t.showInDialog), n.Styl = e.FStl.encode(t.position), n.PntT = e.FrFl.encode(t.fillType), n["Md  "] = e.BlnM.encode(t.blendMode), n.Opct = Oe(t.opacity ?? 1), n["Sz  "] = Ae(t.size ?? {
			units: "Pixels",
			value: 3
		}, "size"), t.color && (n["Clr "] = J(t.color)), t.gradient && (n = Object.assign(Object.assign({}, n), W(t.gradient))), t.pattern && (n = Object.assign(Object.assign({}, n), ve(t.pattern))), t.overprint !== void 0 && (n.overprint = !!t.overprint), n;
	}
	function ue(e, t, n) {
		let r = n ? {
			"Scl ": ke(e.scale ?? 1),
			masterFXSwitch: !e.disabled
		} : {
			masterFXSwitch: !e.disabled,
			"Scl ": ke(e.scale ?? 1)
		};
		for (let t of [
			"dropShadow",
			"innerShadow",
			"solidFill",
			"gradientOverlay",
			"stroke"
		]) if (e[t] && !Array.isArray(e[t])) throw Error(`${t} should be an array`);
		let i = (e) => !!e && e.length > 1 && n, a = (e) => !!e && e.length >= 1 && (!n || e.length === 1);
		if (a(e.dropShadow) && (r.DrSh = me(e.dropShadow[0], "dropShadow", t)), i(e.dropShadow) && (r.dropShadowMulti = e.dropShadow.map((e) => me(e, "dropShadow", t))), a(e.innerShadow) && (r.IrSh = me(e.innerShadow[0], "innerShadow", t)), i(e.innerShadow) && (r.innerShadowMulti = e.innerShadow.map((e) => me(e, "innerShadow", t))), e.outerGlow && (r.OrGl = me(e.outerGlow, "outerGlow", t)), i(e.solidFill) && (r.solidFillMulti = e.solidFill.map((e) => me(e, "solidFill", t))), i(e.gradientOverlay) && (r.gradientFillMulti = e.gradientOverlay.map((e) => me(e, "gradientOverlay", t))), i(e.stroke) && (r.frameFXMulti = e.stroke.map((e) => le(e))), e.innerGlow && (r.IrGl = me(e.innerGlow, "innerGlow", t)), e.bevel && (r.ebbl = me(e.bevel, "bevel", t)), a(e.solidFill) && (r.SoFi = me(e.solidFill[0], "solidFill", t)), e.patternOverlay && (r.patternFill = me(e.patternOverlay, "patternOverlay", t)), a(e.gradientOverlay) && (r.GrFl = me(e.gradientOverlay[0], "gradientOverlay", t)), e.satin && (r.ChFX = me(e.satin, "satin", t)), a(e.stroke) && (r.FrFX = le(e.stroke?.[0])), n) {
			r.numModifyingFX = 0;
			for (let t of Object.keys(e)) {
				let n = e[t];
				if (typeof n == "object" && n) {
					if (Array.isArray(n)) for (let e of n) e?.enabled && r.numModifyingFX++;
					else n.enabled && r.numModifyingFX++;
				}
			}
		}
		return r;
	}
	function de(e, n) {
		let r = {}, i = e, { _name: a, _classID: o, "Scl ": s, masterFXSwitch: c, DrSh: l, dropShadowMulti: u, IrSh: d, innerShadowMulti: f, OrGl: p, IrGl: m, ebbl: h, SoFi: g, solidFillMulti: _, patternFill: v, GrFl: y, gradientFillMulti: b, ChFX: x, FrFX: S, frameFXMulti: C, numModifyingFX: w } = i, T = t(i, [
			"_name",
			"_classID",
			"Scl ",
			"masterFXSwitch",
			"DrSh",
			"dropShadowMulti",
			"IrSh",
			"innerShadowMulti",
			"OrGl",
			"IrGl",
			"ebbl",
			"SoFi",
			"solidFillMulti",
			"patternFill",
			"GrFl",
			"gradientFillMulti",
			"ChFX",
			"FrFX",
			"frameFXMulti",
			"numModifyingFX"
		]);
		return c || (r.disabled = !0), s && (r.scale = Ce(s)), l && (r.dropShadow = [z(l, n)]), u && (r.dropShadow = u.map((e) => z(e, n))), d && (r.innerShadow = [z(d, n)]), f && (r.innerShadow = f.map((e) => z(e, n))), p && (r.outerGlow = z(p, n)), m && (r.innerGlow = z(m, n)), h && (r.bevel = z(h, n, "bevel")), g && (r.solidFill = [z(g, n)]), _ && (r.solidFill = _.map((e) => z(e, n))), v && (r.patternOverlay = z(v, n)), y && (r.gradientOverlay = [z(y, n)]), b && (r.gradientOverlay = b.map((e) => z(e, n))), x && (r.satin = z(x, n)), S && (r.stroke = [ce(S)]), C && (r.stroke = C.map((e) => ce(e))), n.logMissingFeatures && Object.keys(T).length && n.log("Unhandled effect keys:", T), r;
	}
	function L(t, n) {
		let r = [];
		for (let i = 0; i < t.length; i++) {
			let a = t[i], { time: { denominator: o, numerator: s }, selected: c, animKey: l } = a, u = {
				numerator: s,
				denominator: o
			}, d = e.animInterpStyleEnum.decode(a.animInterpStyle);
			switch (l.Type) {
				case "keyType.Opct":
					r.push({
						interpolation: d,
						time: u,
						selected: c,
						type: "opacity",
						value: Ce(l.Opct)
					});
					break;
				case "keyType.Pstn":
					r.push({
						interpolation: d,
						time: u,
						selected: c,
						type: "position",
						x: l.Hrzn,
						y: l.Vrtc
					});
					break;
				case "keyType.Trnf":
					r.push({
						interpolation: d,
						time: u,
						selected: c,
						type: "transform",
						scale: I(l["Scl "]),
						skew: I(l.Skew),
						rotation: l.rotation,
						translation: I(l.translation)
					});
					break;
				case "keyType.sheetStyle": {
					let e = {
						interpolation: d,
						time: u,
						selected: c,
						type: "style"
					};
					l.sheetStyle.Lefx && (e.style = de(l.sheetStyle.Lefx, n)), r.push(e);
					break;
				}
				case "keyType.globalLighting":
					r.push({
						interpolation: d,
						time: u,
						selected: c,
						type: "globalLighting",
						globalAngle: l.gblA,
						globalAltitude: l.globalAltitude
					});
					break;
				default: throw Error("Unsupported keyType value");
			}
		}
		return r;
	}
	function fe(t, n) {
		let r = [];
		for (let i = 0; i < t.length; i++) {
			let a = t[i], { time: o, selected: s = !1, interpolation: c } = a, l = e.animInterpStyleEnum.encode(c), u;
			switch (a.type) {
				case "opacity":
					u = {
						Type: "keyType.Opct",
						Opct: Oe(a.value)
					};
					break;
				case "position":
					u = {
						Type: "keyType.Pstn",
						Hrzn: a.x,
						Vrtc: a.y
					};
					break;
				case "transform":
					u = {
						Type: "keyType.Trnf",
						"Scl ": ae(a.scale),
						Skew: ae(a.skew),
						rotation: a.rotation,
						translation: ae(a.translation)
					};
					break;
				case "style":
					u = {
						Type: "keyType.sheetStyle",
						sheetStyle: {
							Vrsn: 1,
							blendOptions: {}
						}
					}, a.style && (u.sheetStyle = {
						Vrsn: 1,
						Lefx: ue(a.style, n, !1),
						blendOptions: {}
					});
					break;
				case "globalLighting":
					u = {
						Type: "keyType.globalLighting",
						gblA: a.globalAngle,
						globalAltitude: a.globalAltitude
					};
					break;
				default: throw Error("Unsupported keyType value");
			}
			r.push({
				Vrsn: 1,
				animInterpStyle: l,
				time: o,
				animKey: u,
				selected: s
			});
		}
		return r;
	}
	function pe(t, n) {
		let r = [];
		for (let i = 0; i < t.length; i++) {
			let a = t[i], o = {
				type: e.stdTrackID.decode(a.trackID),
				enabled: a.enab,
				keys: L(a.keyList, n)
			};
			a.effectParams && (o.effectParams = {
				fillCanvas: a.effectParams.fillCanvas,
				zoomOrigin: a.effectParams.zoomOrigin,
				keys: L(a.effectParams.keyList, n)
			}), r.push(o);
		}
		return r;
	}
	function R(t, n) {
		let r = [];
		for (let i = 0; i < t.length; i++) {
			let a = t[i];
			r.push(Object.assign(Object.assign({
				trackID: e.stdTrackID.encode(a.type),
				Vrsn: 1,
				enab: !!a.enabled,
				Effc: !!a.effectParams
			}, a.effectParams ? { effectParams: {
				keyList: fe(a.effectParams.keys, n),
				fillCanvas: a.effectParams.fillCanvas,
				zoomOrigin: a.effectParams.zoomOrigin
			} } : {}), { keyList: fe(a.keys, n) }));
		}
		return r;
	}
	function z(t, n, r) {
		let i = {};
		for (let a of Object.keys(t)) {
			let o = t[a];
			switch (a) {
				case "enab":
					i.enabled = !!o;
					break;
				case "uglg":
					i.useGlobalLight = !!o;
					break;
				case "AntA":
					i.antialiased = !!o;
					break;
				case "Algn":
					i.align = !!o;
					break;
				case "Dthr":
					i.dither = !!o;
					break;
				case "Invr":
					i.invert = !!o;
					break;
				case "Rvrs":
					i.reverse = !!o;
					break;
				case "Clr ":
					i.color = q(o);
					break;
				case "hglC":
					i.highlightColor = q(o);
					break;
				case "sdwC":
					i.shadowColor = q(o);
					break;
				case "Styl":
					i.position = e.FStl.decode(o);
					break;
				case "Md  ":
					i.blendMode = e.BlnM.decode(o);
					break;
				case "hglM":
					i.highlightBlendMode = e.BlnM.decode(o);
					break;
				case "sdwM":
					i.shadowBlendMode = e.BlnM.decode(o);
					break;
				case "bvlS":
					i.style = e.BESl.decode(o);
					break;
				case "bvlD":
					i.direction = e.BESs.decode(o);
					break;
				case "bvlT":
					i.technique = e.bvlT.decode(o);
					break;
				case "GlwT":
					i.technique = e.BETE.decode(o);
					break;
				case "glwS":
					i.source = e.IGSr.decode(o);
					break;
				case "Type":
					i.type = e.GrdT.decode(o);
					break;
				case "gs99":
				case "gradientsInterpolationMethod":
					i.interpolationMethod = e.gradientInterpolationMethodType.decode(o);
					break;
				case "Opct":
					i.opacity = Ce(o);
					break;
				case "hglO":
					i.highlightOpacity = Ce(o);
					break;
				case "sdwO":
					i.shadowOpacity = Ce(o);
					break;
				case "lagl":
				case "Angl":
					i.angle = Se(o);
					break;
				case "Lald":
					i.altitude = Se(o);
					break;
				case "Sftn":
					i.soften = X(o);
					break;
				case "srgR":
					i.strength = Ce(o);
					break;
				case "blur":
					i.size = X(o);
					break;
				case "Nose":
					i.noise = Ce(o);
					break;
				case "Inpr":
					i.range = Ce(o);
					break;
				case "Ckmt":
					i.choke = X(o);
					break;
				case "ShdN":
					i.jitter = Ce(o);
					break;
				case "Dstn":
					i.distance = X(o);
					break;
				case "Scl ":
					i.scale = Ce(o);
					break;
				case "Ptrn":
					i.pattern = {
						name: o["Nm  "],
						id: o.Idnt
					};
					break;
				case "phase":
					i.phase = V(o);
					break;
				case "Ofst":
					i.offset = {
						x: Ce(o.Hrzn),
						y: Ce(o.Vrtc)
					};
					break;
				case "MpgS":
				case "TrnS": {
					let e = {
						name: o["Nm  "],
						curve: o["Crv "].map((e) => e.Cnty === void 0 ? {
							x: e.Hrzn,
							y: e.Vrtc
						} : {
							x: e.Hrzn,
							y: e.Vrtc,
							curved: e.Cnty
						})
					};
					r === "bevel" && a === "MpgS" ? i.shapeContour = e : i.contour = e;
					break;
				}
				case "Grad":
					i.gradient = B(o);
					break;
				case "useTexture":
				case "useShape":
				case "layerConceals":
				case "present":
				case "showInDialog":
				case "antialiasGloss":
					i[a] = o;
					break;
				case "_name":
				case "_classID": break;
				default: n.logMissingFeatures && n.log(`Invalid effect key: '${a}', value:`, o);
			}
		}
		return i;
	}
	function me(t, n, r) {
		let i = { enab: !1 };
		n === "dropShadow" && (i.TrnS = {
			"Nm  ": "",
			"Crv ": []
		});
		for (let a of Object.keys(t)) {
			let o = a, s = t[o];
			if (s !== void 0) switch (o) {
				case "enabled":
					i.enab = !!s;
					break;
				case "useGlobalLight":
					i.uglg = !!s;
					break;
				case "antialiased":
					i.AntA = !!s;
					break;
				case "align":
					i.Algn = !!s;
					break;
				case "dither":
					i.Dthr = !!s;
					break;
				case "invert":
					i.Invr = !!s;
					break;
				case "reverse":
					i.Rvrs = !!s;
					break;
				case "color":
					i["Clr "] = J(s);
					break;
				case "highlightColor":
					i.hglC = J(s);
					break;
				case "shadowColor":
					i.sdwC = J(s);
					break;
				case "position":
					i.Styl = e.FStl.encode(s);
					break;
				case "blendMode":
					i["Md  "] = e.BlnM.encode(s);
					break;
				case "highlightBlendMode":
					i.hglM = e.BlnM.encode(s);
					break;
				case "shadowBlendMode":
					i.sdwM = e.BlnM.encode(s);
					break;
				case "style":
					i.bvlS = e.BESl.encode(s);
					break;
				case "direction":
					i.bvlD = e.BESs.encode(s);
					break;
				case "technique":
					n === "bevel" ? i.bvlT = e.bvlT.encode(s) : i.GlwT = e.BETE.encode(s);
					break;
				case "source":
					i.glwS = e.IGSr.encode(s);
					break;
				case "type":
					i.Type = e.GrdT.encode(s);
					break;
				case "interpolationMethod":
					i[n === "outerGlow" || n === "innerGlow" ? "gradientsInterpolationMethod" : "gs99"] = e.gradientInterpolationMethodType.encode(s);
					break;
				case "opacity":
					i.Opct = Oe(s);
					break;
				case "highlightOpacity":
					i.hglO = Oe(s);
					break;
				case "shadowOpacity":
					i.sdwO = Oe(s);
					break;
				case "angle":
					n === "gradientOverlay" || n === "patternOverlay" ? i.Angl = De(s) : i.lagl = De(s);
					break;
				case "altitude":
					i.Lald = De(s);
					break;
				case "soften":
					i.Sftn = Ae(s, o);
					break;
				case "strength":
					i.srgR = Oe(s);
					break;
				case "size":
					i.blur = Ae(s, o);
					break;
				case "noise":
					i.Nose = Oe(s);
					break;
				case "range":
					i.Inpr = Oe(s);
					break;
				case "choke":
					i.Ckmt = Ae(s, o);
					break;
				case "jitter":
					i.ShdN = Oe(s);
					break;
				case "distance":
					i.Dstn = Ae(s, o);
					break;
				case "scale":
					i["Scl "] = Oe(s);
					break;
				case "pattern":
					i.Ptrn = {
						"Nm  ": s.name,
						Idnt: s.id
					};
					break;
				case "phase":
					i.phase = {
						Hrzn: s.x,
						Vrtc: s.y
					};
					break;
				case "offset":
					i.Ofst = {
						Hrzn: ke(s.x),
						Vrtc: ke(s.y)
					};
					break;
				case "contour":
					i[n === "satin" ? "MpgS" : "TrnS"] = he(s);
					break;
				case "shapeContour":
					i.MpgS = he(s);
					break;
				case "gradient":
					i.Grad = ge(s);
					break;
				case "useTexture":
				case "useShape":
				case "layerConceals":
				case "present":
				case "showInDialog":
				case "antialiasGloss":
					i[o] = s;
					break;
				default: r.logMissingFeatures && r.log(`Invalid effect key: '${o}', value:`, s);
			}
		}
		return i;
	}
	function he(e) {
		return {
			"Nm  ": e.name,
			"Crv ": e.curve.map((e) => e.curved === void 0 ? {
				Hrzn: e.x,
				Vrtc: e.y
			} : {
				Hrzn: e.x,
				Vrtc: e.y,
				Cnty: !!e.curved
			})
		};
	}
	function B(t) {
		return t.GrdF === "GrdF.CstS" ? {
			type: "solid",
			name: t["Nm  "],
			smoothness: t.Intr / 4096,
			colorStops: t.Clrs.map((t) => {
				let n = {
					color: t["Clr "] ? q(t["Clr "]) : {
						r: 0,
						g: 0,
						b: 0
					},
					location: t.Lctn / 4096,
					midpoint: t.Mdpn / 100
				};
				if (t.Type) try {
					let r = e.Clry.decode(t.Type);
					r !== "user" && (n.type = r);
				} catch {}
				return n;
			}),
			opacityStops: t.Trns.map((e) => ({
				opacity: Ce(e.Opct),
				location: e.Lctn / 4096,
				midpoint: e.Mdpn / 100
			}))
		} : {
			type: "noise",
			name: t["Nm  "],
			roughness: t.Smth / 4096,
			colorModel: e.ClrS.decode(t.ClrS),
			randomSeed: t.RndS,
			restrictColors: !!t.VctC,
			addTransparency: !!t.ShTr,
			min: t["Mnm "].map((e) => e / 100),
			max: t["Mxm "].map((e) => e / 100)
		};
	}
	function ge(t) {
		return t.type === "solid" ? {
			"Nm  ": t.name || "",
			GrdF: "GrdF.CstS",
			Intr: Math.round((t.smoothness ?? 1) * 4096),
			Clrs: t.colorStops.map((t) => ({
				"Clr ": J(t.color),
				Type: e.Clry.encode(t.type ?? "user"),
				Lctn: Math.round(t.location * 4096),
				Mdpn: Math.round((t.midpoint ?? .5) * 100)
			})),
			Trns: t.opacityStops.map((e) => ({
				Opct: ke(e.opacity),
				Lctn: Math.round(e.location * 4096),
				Mdpn: Math.round((e.midpoint ?? .5) * 100)
			}))
		} : {
			GrdF: "GrdF.ClNs",
			"Nm  ": t.name || "",
			ShTr: !!t.addTransparency,
			VctC: !!t.restrictColors,
			ClrS: e.ClrS.encode(t.colorModel),
			RndS: t.randomSeed || 0,
			Smth: Math.round((t.roughness ?? 1) * 4096),
			"Mnm ": (t.min || [
				0,
				0,
				0,
				0
			]).map((e) => Math.round(e * 100)),
			"Mxm ": (t.max || [
				1,
				1,
				1,
				1
			]).map((e) => Math.round(e * 100))
		};
	}
	function _e(t) {
		let n = B(t.Grad);
		return n.style = e.GrdT.decode(t.Type), t.Dthr !== void 0 && (n.dither = t.Dthr), t.gradientsInterpolationMethod !== void 0 && (n.interpolationMethod = e.gradientInterpolationMethodType.decode(t.gradientsInterpolationMethod)), t.Rvrs !== void 0 && (n.reverse = t.Rvrs), t.Angl !== void 0 && (n.angle = Se(t.Angl)), t["Scl "] !== void 0 && (n.scale = Ce(t["Scl "])), t.Algn !== void 0 && (n.align = t.Algn), t.Ofst !== void 0 && (n.offset = {
			x: Ce(t.Ofst.Hrzn),
			y: Ce(t.Ofst.Vrtc)
		}), t.gradientAspectRatio !== void 0 && (n.aspectRatio = t.gradientAspectRatio), t.noisePreSeed !== void 0 && (n.noisePreSeed = t.noisePreSeed), n;
	}
	function V({ Hrzn: e, Vrtc: t }) {
		return {
			x: typeof e == "number" ? e : e.value,
			y: typeof t == "number" ? t : t.value
		};
	}
	function H(e) {
		let t = {
			name: e.Ptrn["Nm  "],
			id: e.Ptrn.Idnt
		};
		return e.Algn !== void 0 && (t.align = e.Algn), e.Lnkd !== void 0 && (t.linked = e.Lnkd), e.phase !== void 0 && (t.phase = V(e.phase)), e["Scl "] !== void 0 && (t.scale = Ce(e["Scl "])), e.Angl !== void 0 && (t.angle = Se(e.Angl)), t;
	}
	function U(e) {
		if ("Grad" in e) return _e(e);
		if ("Ptrn" in e) return Object.assign({ type: "pattern" }, H(e));
		if ("Clr " in e) return {
			type: "color",
			color: q(e["Clr "])
		};
		throw Error("Invalid vector content");
	}
	function W(t) {
		let n = {};
		return t.dither !== void 0 && (n.Dthr = t.dither), t.interpolationMethod !== void 0 && (n.gradientsInterpolationMethod = e.gradientInterpolationMethodType.encode(t.interpolationMethod)), t.reverse !== void 0 && (n.Rvrs = t.reverse), t.aspectRatio !== void 0 && (n.gradientAspectRatio = t.aspectRatio), t.angle !== void 0 && (n.Angl = De(t.angle)), n.Type = e.GrdT.encode(t.style), t.align !== void 0 && (n.Algn = t.align), t.scale !== void 0 && (n["Scl "] = ke(t.scale)), t.offset && (n.Ofst = {
			Hrzn: ke(t.offset.x),
			Vrtc: ke(t.offset.y)
		}), t.noisePreSeed !== void 0 && (n.noisePreSeed = t.noisePreSeed), n.Grad = ge(t), n;
	}
	function ve(e) {
		let t = { Ptrn: {
			"Nm  ": e.name || "",
			Idnt: e.id || ""
		} };
		return e.align !== void 0 && (t.Algn = !!e.align), e.linked !== void 0 && (t.Lnkd = !!e.linked), e.phase !== void 0 && (t.phase = {
			Hrzn: e.phase.x,
			Vrtc: e.phase.y
		}), e.scale !== void 0 && (t["Scl "] = ke(e.scale)), e.angle !== void 0 && (t.Angl = De(e.angle)), t;
	}
	function G(e) {
		return e.type === "color" ? {
			key: "SoCo",
			descriptor: { "Clr ": J(e.color) }
		} : e.type === "pattern" ? {
			key: "PtFl",
			descriptor: ve(e)
		} : {
			key: "GdFl",
			descriptor: W(e)
		};
	}
	var K = {
		"H   ": [(e) => e / 360, (e) => e * 360],
		Strt: [(e) => e / 100, (e) => e * 100],
		Brgh: [(e) => e / 100, (e) => e * 100],
		"Cyn ": [(e) => e * 255 / 100, (e) => e * 100 / 255],
		Mgnt: [(e) => e * 255 / 100, (e) => e * 100 / 255],
		"Ylw ": [(e) => e * 255 / 100, (e) => e * 100 / 255],
		Blck: [(e) => e * 255 / 100, (e) => e * 100 / 255],
		"Gry ": [(e) => e * 255 / 100, (e) => e * 100 / 255],
		Lmnc: [(e) => e / 100, (e) => e * 100],
		"A   ": [n.normalizeLabAB, n.denormalizeLabAB],
		"B   ": [n.normalizeLabAB, n.denormalizeLabAB]
	};
	function ye(e, t) {
		let n = K[e];
		if (!n) return t;
		let [r, i] = n, a = i(t);
		if (!isFinite(a)) return a;
		for (let e = 1; e < 17; e++) {
			let n = +a.toPrecision(e);
			if (r(n) === t) return n;
		}
		return a;
	}
	function be(e) {
		return e._classID === "BkCl" || "Bk  " in e || "bookID" in e;
	}
	function q(e) {
		let t = xe(e);
		if (be(e)) {
			let n = e, r = n.bookKey;
			t.book = {
				book: n["Bk  "] ?? "",
				name: n["Nm  "] ?? "",
				bookID: n.bookID ?? 0,
				bookKey: typeof r == "string" ? r : r ? String.fromCharCode(...Array.from(r)) : ""
			};
		}
		return t;
	}
	function xe(e) {
		if ("H   " in e) return {
			h: we(e["H   "]),
			s: e.Strt / 100,
			b: e.Brgh / 100
		};
		if ("Rd  " in e) return {
			r: e["Rd  "],
			g: e["Grn "],
			b: e["Bl  "]
		};
		if ("Cyn " in e) return {
			c: e["Cyn "] * 255 / 100,
			m: e.Mgnt * 255 / 100,
			y: e["Ylw "] * 255 / 100,
			k: e.Blck * 255 / 100
		};
		if ("Gry " in e) return { k: e["Gry "] * 255 / 100 };
		if ("Lmnc" in e) return {
			l: e.Lmnc / 100,
			a: (0, n.normalizeLabAB)(e["A   "]),
			b: (0, n.normalizeLabAB)(e["B   "])
		};
		if ("redFloat" in e) return {
			fr: e.redFloat,
			fg: e.greenFloat,
			fb: e.blueFloat
		};
		if (be(e)) return {
			r: 0,
			g: 0,
			b: 0
		};
		throw Error("Unsupported color descriptor");
	}
	function J(e) {
		let t = Y(e);
		if (e?.book) {
			let { book: n, name: r, bookID: i, bookKey: a } = e.book, o = new Uint8Array(a.length);
			for (let e = 0; e < o.length; e++) o[e] = a.charCodeAt(e) & 255;
			Object.assign(t, {
				"Bk  ": n,
				"Nm  ": r,
				bookID: i,
				bookKey: o
			});
		}
		return t;
	}
	function Y(e) {
		if (e) {
			if ("r" in e) return {
				_name: "",
				_classID: "RGBC",
				"Rd  ": e.r || 0,
				"Grn ": e.g || 0,
				"Bl  ": e.b || 0
			};
			if ("fr" in e) return {
				_name: "",
				_classID: "RGBC",
				redFloat: e.fr,
				greenFloat: e.fg,
				blueFloat: e.fb
			};
			if ("h" in e) return {
				_name: "",
				_classID: "HSBC",
				"H   ": De(ye("H   ", e.h || 0)),
				Strt: ye("Strt", e.s || 0),
				Brgh: ye("Brgh", e.b || 0)
			};
			if ("c" in e) return {
				_name: "",
				_classID: "CMYC",
				"Cyn ": ye("Cyn ", e.c || 0),
				Mgnt: ye("Mgnt", e.m || 0),
				"Ylw ": ye("Ylw ", e.y || 0),
				Blck: ye("Blck", e.k || 0)
			};
			if ("l" in e) return {
				_name: "",
				_classID: "LbCl",
				Lmnc: ye("Lmnc", e.l || 0),
				"A   ": ye("A   ", e.a || 0),
				"B   ": ye("B   ", e.b || 0)
			};
			if ("k" in e) return {
				_name: "",
				_classID: "Grsc",
				"Gry ": ye("Gry ", e.k || 0)
			};
			throw Error("Invalid color value");
		}
		return {
			_name: "",
			_classID: "RGBC",
			"Rd  ": 0,
			"Grn ": 0,
			"Bl  ": 0
		};
	}
	function Se(e) {
		if (e === void 0) return 0;
		if (e.units !== "Angle") throw Error(`Invalid units: ${e.units}`);
		return e.value;
	}
	function Ce(e) {
		if (e === void 0) return 1;
		if (e.units !== "Percent") throw Error(`Invalid units: ${e.units}`);
		return e.value / 100;
	}
	function we(e) {
		if (e === void 0) return 1;
		if (e.units === "Percent") return e.value / 100;
		if (e.units === "Angle") return e.value / 360;
		throw Error(`Invalid units: ${e.units}`);
	}
	function X({ units: e, value: t }) {
		if (e !== "Pixels" && e !== "Millimeters" && e !== "Points" && e !== "None" && e !== "Picas" && e !== "Inches" && e !== "Centimeters" && e !== "Density" && e !== "Distance") throw Error(`Invalid units: ${JSON.stringify({
			units: e,
			value: t
		})}`);
		return {
			value: t,
			units: e
		};
	}
	function Te(e, t = "Pixels") {
		return typeof e == "number" ? {
			value: e,
			units: t
		} : X(e);
	}
	function Ee({ units: e, value: t }, n) {
		if (e !== n) throw Error(`Invalid units: ${JSON.stringify({
			units: e,
			value: t
		})}`);
		return t;
	}
	function De(e) {
		return {
			units: "Angle",
			value: e || 0
		};
	}
	function Oe(e) {
		return {
			units: "Percent",
			value: Math.round((e || 0) * 100)
		};
	}
	function ke(e) {
		return {
			units: "Percent",
			value: (e || 0) * 100
		};
	}
	function Ae(e, t) {
		if (e == null) return {
			units: "Pixels",
			value: 0
		};
		if (typeof e != "object") throw Error(`Invalid value: ${JSON.stringify(e)} (key: ${t}) (should have value and units)`);
		let { units: n, value: r } = e;
		if (typeof r != "number") throw Error(`Invalid value in ${JSON.stringify(e)} (key: ${t})`);
		if (n !== "Pixels" && n !== "Millimeters" && n !== "Points" && n !== "None" && n !== "Picas" && n !== "Inches" && n !== "Centimeters" && n !== "Density" && n !== "Distance") throw Error(`Invalid units in ${JSON.stringify(e)} (key: ${t})`);
		return {
			units: n,
			value: r
		};
	}
	function je({ numerator: e, denominator: t }) {
		return {
			numerator: e,
			denominator: t
		};
	}
	e.textGridding = (0, n.createEnum)("textGridding", "none", {
		none: "None",
		round: "Rnd "
	}), e.Ornt = (0, n.createEnum)("Ornt", "horizontal", {
		horizontal: "Hrzn",
		vertical: "Vrtc"
	}), e.Annt = (0, n.createEnum)("Annt", "sharp", {
		none: "Anno",
		sharp: "antiAliasSharp",
		crisp: "AnCr",
		strong: "AnSt",
		smooth: "AnSm",
		platform: "antiAliasPlatformGray",
		platformLCD: "antiAliasPlatformLCD"
	}), e.warpStyle = (0, n.createEnum)("warpStyle", "none", {
		none: "warpNone",
		arc: "warpArc",
		arcLower: "warpArcLower",
		arcUpper: "warpArcUpper",
		arch: "warpArch",
		bulge: "warpBulge",
		shellLower: "warpShellLower",
		shellUpper: "warpShellUpper",
		flag: "warpFlag",
		wave: "warpWave",
		fish: "warpFish",
		rise: "warpRise",
		fisheye: "warpFisheye",
		inflate: "warpInflate",
		squeeze: "warpSqueeze",
		twist: "warpTwist",
		cylinder: "warpCylinder",
		custom: "warpCustom"
	});
	var Me = (0, n.createEnum)("BlnM", "normal", {
		normal: "Nrml",
		dissolve: "Dslv",
		darken: "Drkn",
		multiply: "Mltp",
		"color burn": "CBrn",
		"linear burn": "linearBurn",
		"darker color": "darkerColor",
		lighten: "Lghn",
		screen: "Scrn",
		"color dodge": "CDdg",
		"linear dodge": "linearDodge",
		"lighter color": "lighterColor",
		overlay: "Ovrl",
		"soft light": "SftL",
		"hard light": "HrdL",
		"vivid light": "vividLight",
		"linear light": "linearLight",
		"pin light": "pinLight",
		"hard mix": "hardMix",
		difference: "Dfrn",
		exclusion: "Xclu",
		subtract: "blendSubtraction",
		divide: "blendDivide",
		hue: "H   ",
		saturation: "Strt",
		color: "Clr ",
		luminosity: "Lmns",
		"linear height": "linearHeight",
		height: "Hght",
		subtraction: "Sbtr",
		"pass through": "passThrough"
	});
	e.BlnM = {
		decode: (e) => (0, n.ownValue)(n.toBlendMode, e.split(".")[1] ?? "") ?? Me.decode(e),
		encode: Me.encode
	}, e.BESl = (0, n.createEnum)("BESl", "inner bevel", {
		"inner bevel": "InrB",
		"outer bevel": "OtrB",
		emboss: "Embs",
		"pillow emboss": "PlEb",
		"stroke emboss": "strokeEmboss"
	}), e.bvlT = (0, n.createEnum)("bvlT", "smooth", {
		smooth: "SfBL",
		"chisel hard": "PrBL",
		"chisel soft": "Slmt"
	}), e.BESs = (0, n.createEnum)("BESs", "up", {
		up: "In  ",
		down: "Out "
	}), e.BETE = (0, n.createEnum)("BETE", "softer", {
		softer: "SfBL",
		precise: "PrBL"
	}), e.IGSr = (0, n.createEnum)("IGSr", "edge", {
		edge: "SrcE",
		center: "SrcC"
	}), e.GrdT = (0, n.createEnum)("GrdT", "linear", {
		linear: "Lnr ",
		radial: "Rdl ",
		angle: "Angl",
		reflected: "Rflc",
		diamond: "Dmnd",
		"shape burst": "shapeburst"
	}), e.animInterpStyleEnum = (0, n.createEnum)("animInterpStyle", "linear", {
		linear: "Lnr ",
		hold: "hold"
	}), e.stdTrackID = (0, n.createEnum)("stdTrackID", "opacity", {
		opacity: "opacityTrack",
		style: "styleTrack",
		sheetTransform: "sheetTransformTrack",
		sheetPosition: "sheetPositionTrack",
		globalLighting: "globalLightingTrack"
	}), e.gradientInterpolationMethodType = (0, n.createEnum)("gradientInterpolationMethodType", "perceptual", {
		perceptual: "Perc",
		linear: "Lnr ",
		classic: "Gcls",
		smooth: "Smoo"
	}), e.Clry = (0, n.createEnum)("Clry", "user", {
		user: "UsrS",
		foreground: "FrgC",
		background: "BckC"
	}), e.ClrS = (0, n.createEnum)("ClrS", "rgb", {
		rgb: "RGBC",
		hsb: "HSBl",
		lab: "LbCl",
		hsl: "HSLC"
	}), e.FStl = (0, n.createEnum)("FStl", "outside", {
		outside: "OutF",
		center: "CtrF",
		inside: "InsF"
	}), e.FrFl = (0, n.createEnum)("FrFl", "color", {
		color: "SClr",
		gradient: "GrFl",
		pattern: "Ptrn"
	}), e.ESliceType = (0, n.createEnum)("ESliceType", "image", {
		image: "Img ",
		noImage: "noImage"
	}), e.ESliceHorzAlign = (0, n.createEnum)("ESliceHorzAlign", "default", { default: "default" }), e.ESliceVertAlign = (0, n.createEnum)("ESliceVertAlign", "default", { default: "default" }), e.ESliceOrigin = (0, n.createEnum)("ESliceOrigin", "userGenerated", {
		userGenerated: "userGenerated",
		autoGenerated: "autoGenerated",
		layer: "layer"
	}), e.ESliceBGColorType = (0, n.createEnum)("ESliceBGColorType", "none", {
		none: "None",
		matte: "matte",
		color: "Clr "
	}), e.strokeStyleLineCapType = (0, n.createEnum)("strokeStyleLineCapType", "butt", {
		butt: "strokeStyleButtCap",
		round: "strokeStyleRoundCap",
		square: "strokeStyleSquareCap"
	}), e.strokeStyleLineJoinType = (0, n.createEnum)("strokeStyleLineJoinType", "miter", {
		miter: "strokeStyleMiterJoin",
		round: "strokeStyleRoundJoin",
		bevel: "strokeStyleBevelJoin"
	}), e.strokeStyleLineAlignment = (0, n.createEnum)("strokeStyleLineAlignment", "inside", {
		inside: "strokeStyleAlignInside",
		center: "strokeStyleAlignCenter",
		outside: "strokeStyleAlignOutside"
	}), e.BlrM = (0, n.createEnum)("BlrM", "spin", {
		spin: "Spn ",
		zoom: "Zm  "
	}), e.BlrQ = (0, n.createEnum)("BlrQ", "good", {
		draft: "Drft",
		good: "Gd  ",
		best: "Bst "
	}), e.SmBM = (0, n.createEnum)("SmBM", "normal", {
		normal: "SBMN",
		"edge only": "SBME",
		"overlay edge": "SBMO"
	}), e.SmBQ = (0, n.createEnum)("SmBQ", "medium", {
		low: "SBQL",
		medium: "SBQM",
		high: "SBQH"
	}), e.DspM = (0, n.createEnum)("DspM", "stretch to fit", {
		"stretch to fit": "StrF",
		tile: "Tile"
	}), e.UndA = (0, n.createEnum)("UndA", "repeat edge pixels", {
		"wrap around": "WrpA",
		"repeat edge pixels": "RptE"
	}), e.Cnvr = (0, n.createEnum)("Cnvr", "rectangular to polar", {
		"rectangular to polar": "RctP",
		"polar to rectangular": "PlrR"
	}), e.RplS = (0, n.createEnum)("RplS", "medium", {
		small: "Sml ",
		medium: "Mdm ",
		large: "Lrg "
	}), e.SphM = (0, n.createEnum)("SphM", "normal", {
		normal: "Nrml",
		"horizontal only": "HrzO",
		"vertical only": "VrtO"
	}), e.Wvtp = (0, n.createEnum)("Wvtp", "sine", {
		sine: "WvSn",
		triangle: "WvTr",
		square: "WvSq"
	}), e.ZZTy = (0, n.createEnum)("ZZTy", "pond ripples", {
		"around center": "ArnC",
		"out from center": "OtFr",
		"pond ripples": "PndR"
	}), e.Dstr = (0, n.createEnum)("Dstr", "uniform", {
		uniform: "Unfr",
		gaussian: "Gsn "
	}), e.Chnl = (0, n.createEnum)("Chnl", "composite", {
		red: "Rd  ",
		green: "Grn ",
		blue: "Bl  ",
		composite: "Cmps"
	}), e.MztT = (0, n.createEnum)("MztT", "fine dots", {
		"fine dots": "FnDt",
		"medium dots": "MdmD",
		"grainy dots": "GrnD",
		"coarse dots": "CrsD",
		"short lines": "ShrL",
		"medium lines": "MdmL",
		"long lines": "LngL",
		"short strokes": "ShSt",
		"medium strokes": "MdmS",
		"long strokes": "LngS"
	}), e.Lns = (0, n.createEnum)("Lns ", "50-300mm zoom", {
		"50-300mm zoom": "Zm  ",
		"32mm prime": "Nkn ",
		"105mm prime": "Nkn1",
		"movie prime": "PnVs"
	}), e.blurType = (0, n.createEnum)("blurType", "gaussian blur", {
		"gaussian blur": "GsnB",
		"lens blur": "lensBlur",
		"motion blur": "MtnB"
	}), e.DfsM = (0, n.createEnum)("DfsM", "normal", {
		normal: "Nrml",
		"darken only": "DrkO",
		"lighten only": "LghO",
		anisotropic: "anisotropic"
	}), e.ExtT = (0, n.createEnum)("ExtT", "blocks", {
		blocks: "Blks",
		pyramids: "Pyrm"
	}), e.ExtR = (0, n.createEnum)("ExtR", "random", {
		random: "Rndm",
		"level-based": "LvlB"
	}), e.FlCl = (0, n.createEnum)("FlCl", "background color", {
		"background color": "FlBc",
		"foreground color": "FlFr",
		"inverse image": "FlIn",
		"unaltered image": "FlSm"
	}), e.CntE = (0, n.createEnum)("CntE", "upper", {
		lower: "Lwr ",
		upper: "Upr "
	}), e.WndM = (0, n.createEnum)("WndM", "wind", {
		wind: "Wnd ",
		blast: "Blst",
		stagger: "Stgr"
	}), e.Drct = (0, n.createEnum)("Drct", "right", {
		left: "Left",
		right: "Rght"
	}), e.IntE = (0, n.createEnum)("IntE", "odd lines", {
		"odd lines": "ElmO",
		"even lines": "ElmE"
	}), e.IntC = (0, n.createEnum)("IntC", "interpolation", {
		duplication: "CrtD",
		interpolation: "CrtI"
	}), e.FlMd = (0, n.createEnum)("FlMd", "wrap around", {
		"set to transparent": "Bckg",
		"repeat edge pixels": "Rpt ",
		"wrap around": "Wrp "
	}), e.prjM = (0, n.createEnum)("prjM", "fisheye", {
		fisheye: "fisP",
		perspective: "perP",
		auto: "auto",
		"full spherical": "fusP"
	}), e.presetKindType = (0, n.createEnum)("presetKindType", "custom", {
		custom: "presetKindCustom",
		default: "presetKindDefault"
	}), e.patternColorHandling = (0, n.createEnum)("", "convert", {
		convert: "conv",
		"avoid conversion": "avod",
		"luminance only": "lumi"
	});
	var Ne = (0, n.createEnum)("colorLookupType", "3dlut", {
		"3dlut": "3DLUT",
		abstractProfile: "abstractProfile",
		deviceLinkProfile: "deviceLinkProfile"
	}), Pe = (0, n.createEnum)("LUTFormatType", "look", {
		look: "LUTFormatLOOK",
		cube: "LUTFormatCUBE",
		"3dl": "LUTFormat3DL"
	}), Fe = (0, n.createEnum)("colorLookupOrder", "rgb", {
		rgb: "rgbOrder",
		bgr: "bgrOrder"
	});
	function Ie(e) {
		let t = {};
		return e.lookupType !== void 0 && (t.lookupType = Ne.decode(e.lookupType)), e["Nm  "] !== void 0 && (t.name = e["Nm  "]), e.Dthr !== void 0 && (t.dither = e.Dthr), e.profile !== void 0 && (t.profile = e.profile), e.LUTFormat !== void 0 && (t.lutFormat = Pe.decode(e.LUTFormat)), e.dataOrder !== void 0 && (t.dataOrder = Fe.decode(e.dataOrder)), e.tableOrder !== void 0 && (t.tableOrder = Fe.decode(e.tableOrder)), e.LUT3DFileData !== void 0 && (t.lut3DFileData = e.LUT3DFileData), e.LUT3DFileName !== void 0 && (t.lut3DFileName = e.LUT3DFileName), t;
	}
	function Le(e) {
		let t = {};
		return e.lookupType !== void 0 && (t.lookupType = Ne.encode(e.lookupType)), e.name !== void 0 && (t["Nm  "] = e.name), e.dither !== void 0 && (t.Dthr = e.dither), e.profile !== void 0 && (t.profile = e.profile), e.lutFormat !== void 0 && (t.LUTFormat = Pe.encode(e.lutFormat)), e.dataOrder !== void 0 && (t.dataOrder = Fe.encode(e.dataOrder)), e.tableOrder !== void 0 && (t.tableOrder = Fe.encode(e.tableOrder)), e.lut3DFileData !== void 0 && (t.LUT3DFileData = e.lut3DFileData), e.lut3DFileName !== void 0 && (t.LUT3DFileName = e.lut3DFileName), t;
	}
}), Ye = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.resourceHandlersMap = e.resourceHandlers = void 0, e.shouldReadResource = d;
	var t = Ge(), n = tt(), r = Xe(), i = nt(), a = We(), o = Ke(), s = Je();
	e.resourceHandlers = [], e.resourceHandlersMap = {};
	function c(e) {
		let t = [], n = new Proxy({}, { get(e, n) {
			typeof n == "string" && !t.includes(n) && t.push(n);
		} });
		try {
			e(n);
		} catch {}
		return t;
	}
	var l = /* @__PURE__ */ new Set([
		"layersGroup",
		"layerGroupsEnabledId",
		"alphaChannelNames",
		"transparencyIndex"
	]);
	function u(t, n, r, i, a = {}) {
		let o = a.fields ?? c(n), s = o.some((e) => l.has(e)), u = {
			key: t,
			keyCount: a.keyCount ?? 1,
			has: n,
			read: r,
			write: i,
			name: a.name,
			fields: o,
			required: s
		};
		e.resourceHandlers.push(u);
		for (let t = 0; t < u.keyCount; t++) e.resourceHandlersMap[u.key + t] = u;
	}
	function d(e, t) {
		return !t || e.required || t.size > 0 && e.fields.some((e) => t.has(e));
	}
	var f = [
		void 0,
		"PPI",
		"PPCM"
	], p = [
		void 0,
		"Inches",
		"Centimeters",
		"Points",
		"Picas",
		"Columns"
	], m = "0123456789abcdef";
	function h(e) {
		return e <= 57 ? e - 48 : e >= 97 ? e - 87 : e - 55;
	}
	function g(e, t) {
		return h(e.charCodeAt(t)) << 4 | h(e.charCodeAt(t + 1));
	}
	function _(e, t) {
		let n = (0, r.readBytes)(e, t);
		return (0, r.decodeUtf8)(e, n);
	}
	function v(e, t) {
		let n = (0, o.encodeString)(t);
		(0, i.writeBytes)(e, n);
	}
	function y(e) {
		let t = (0, r.readUint8)(e);
		return b(e, (0, r.readBytes)(e, t));
	}
	function b(e, t) {
		let n = !1;
		for (let e = 0; e < t.byteLength; e++) if (t[e] & 128) {
			n = !0;
			break;
		}
		if (n) {
			for (let n of [(0, r.getGbkStrictDecoder)(e), (0, r.getUtf8StrictDecoder)(e)]) if (n) try {
				return n.decode(t);
			} catch {}
		}
		return (0, r.decodeUtf8)(e, t);
	}
	function x(e) {
		let t = "";
		for (let n = 0; n < e.length;) {
			let r = e.codePointAt(n);
			t += r > 127 ? "?" : String.fromCharCode(r), n += r > 65535 ? 2 : 1;
		}
		return t.length > 255 ? t.substring(0, 255) : t;
	}
	function S(e, t) {
		let n = (0, o.encodeString)(x(t));
		(0, i.writeUint8)(e, n.byteLength), (0, i.writeBytes)(e, n);
	}
	u(1028, (e) => e.iptcData !== void 0, (e, t, n) => {
		t.iptcData = (0, r.readBytes)(e, n());
	}, (e, t) => {
		(0, i.writeBytes)(e, t.iptcData);
	}), u(1061, (e) => e.captionDigest !== void 0, (e, t) => {
		let n = "";
		for (let t = 0; t < 16; t++) {
			let t = (0, r.readUint8)(e);
			n += m[t >> 4], n += m[t & 15];
		}
		t.captionDigest = n;
	}, (e, t) => {
		for (let n = 0; n < 16; n++) (0, i.writeUint8)(e, g(t.captionDigest, n * 2));
	}), u(1060, (e) => e.xmpMetadata !== void 0, (e, t, n) => {
		t.xmpMetadata = _(e, n());
	}, (e, t) => {
		v(e, t.xmpMetadata);
	});
	var C = (0, a.createEnum)("Inte", "perceptual", {
		perceptual: "Img ",
		saturation: "Grp ",
		"relative colorimetric": "Clrm",
		"absolute colorimetric": "AClr"
	});
	u(1085, (e) => e.windowsDevMode !== void 0, (e, t, n) => {
		t.windowsDevMode = (0, r.readBytes)(e, n());
	}, (e, t) => {
		(0, i.writeBytes)(e, t.windowsDevMode);
	}), u(1082, (e) => e.printInformation !== void 0, (e, t) => {
		let n = (0, s.readVersionAndDescriptor)(e);
		t.printInformation = {
			printerName: n.printerName || "",
			renderingIntent: C.decode(n.Inte ?? "Inte.Img ")
		};
		let r = t.printInformation;
		n.PstS !== void 0 && (r.printerManagesColors = n.PstS), n.ClrS === "ClrS.Grys" && (r.printerProfileColorSpace = "grayscale"), n["Nm  "] !== void 0 && (r.printerProfile = n["Nm  "]), n.MpBl !== void 0 && (r.blackPointCompensation = n.MpBl), n.printSixteenBit !== void 0 && (r.printSixteenBit = n.printSixteenBit), n.hardProof !== void 0 && (r.hardProof = n.hardProof), n.printProofSetup && (r.proofSetup = "Bltn" in n.printProofSetup ? { builtin: n.printProofSetup.Bltn.split(".")[1] } : {
			profile: n.printProofSetup.profile,
			renderingIntent: C.decode(n.printProofSetup.Inte ?? "Inte.Img "),
			blackPointCompensation: !!n.printProofSetup.MpBl,
			paperWhite: !!n.printProofSetup.paperWhite
		});
	}, (e, t) => {
		let n = t.printInformation, r = {};
		n.printerManagesColors ? r.PstS = !0 : (n.hardProof !== void 0 && (r.hardProof = !!n.hardProof), r.ClrS = n.printerProfileColorSpace === "grayscale" ? "ClrS.Grys" : "ClrS.RGBC", n.printerProfile !== void 0 && (r["Nm  "] = n.printerProfile)), r.Inte = C.encode(n.renderingIntent), !n.printerManagesColors && n.blackPointCompensation !== void 0 && (r.MpBl = !!n.blackPointCompensation), r.printSixteenBit = !!n.printSixteenBit, r.printerName = n.printerName || "", n.proofSetup && "profile" in n.proofSetup ? r.printProofSetup = {
			profile: n.proofSetup.profile || "",
			Inte: C.encode(n.proofSetup.renderingIntent),
			MpBl: !!n.proofSetup.blackPointCompensation,
			paperWhite: !!n.proofSetup.paperWhite
		} : n.proofSetup && (r.printProofSetup = { Bltn: `builtinProof.${n.proofSetup.builtin || "proofCMYK"}` }), (0, s.writeVersionAndDescriptor)(e, "", "printOutput", r);
	}), u(1083, (e) => e.printStyle !== void 0, (e, t) => {
		let n = (0, s.readVersionAndDescriptor)(e);
		t.printStyle = {
			caption: n.Cptn,
			calibrationBars: n.Clbr,
			registrationMarks: n.RgsM,
			cornerCropMarks: n.CrnC,
			centerCropMarks: n.CntC,
			labels: n.Lbls,
			negative: n.Ngtv,
			emulsionDown: n.EmlD,
			interpolate: n.Intr,
			backgroundColor: (0, s.parseColor)(n.Bckg),
			border: (0, s.parseUnits)(n.BrdT),
			bleed: (0, s.parseUnits)(n["Bld "]),
			resolution: (0, s.parseUnits)(n.Rslt),
			vectorData: n.vectorData,
			pagePosition: n.PgPs === "PgPs.PgPC" ? "centered" : n.PgPs,
			left: (0, s.parseUnits)(n.Left),
			top: (0, s.parseUnits)(n["Top "]),
			scale: (0, s.parsePercent)(n["Scl "])
		}, n.cropWhenPrinting !== void 0 && (t.printStyle.cropWhenPrinting = n.cropWhenPrinting, t.printStyle.cropRect = {
			top: n.cropRectTop || 0,
			left: n.cropRectLeft || 0,
			bottom: n.cropRectBottom || 0,
			right: n.cropRectRight || 0
		});
	}, (e, t) => {
		let n = t.printStyle, r = {
			Cptn: !!n.caption,
			Clbr: !!n.calibrationBars,
			RgsM: !!n.registrationMarks,
			CrnC: !!n.cornerCropMarks,
			CntC: !!n.centerCropMarks,
			Lbls: !!n.labels,
			Ngtv: !!n.negative,
			EmlD: !!n.emulsionDown,
			Intr: !!n.interpolate,
			Bckg: (0, s.serializeColor)(n.backgroundColor || {
				r: 255,
				g: 255,
				b: 255
			}),
			BrdT: (0, s.unitsValue)(n.border || {
				units: "Distance",
				value: 0
			}, "border"),
			"Bld ": (0, s.unitsValue)(n.bleed || {
				units: "Distance",
				value: 0
			}, "bleed"),
			Rslt: (0, s.unitsValue)(n.resolution || {
				units: "Pixels",
				value: 72
			}, "resolution"),
			vectorData: n.vectorData ?? !0,
			PgPs: !n.pagePosition || n.pagePosition === "centered" ? "PgPs.PgPC" : n.pagePosition,
			Left: (0, s.unitsValue)(n.left || {
				units: "Distance",
				value: 0
			}, "left"),
			"Top ": (0, s.unitsValue)(n.top || {
				units: "Distance",
				value: 0
			}, "top"),
			"Scl ": (0, s.unitsPercentF)(n.scale ?? 1)
		};
		(n.cropWhenPrinting !== void 0 || n.cropRect) && (r.cropWhenPrinting = !!n.cropWhenPrinting, r.cropRectBottom = n.cropRect?.bottom ?? 0, r.cropRectLeft = n.cropRect?.left ?? 0, r.cropRectRight = n.cropRect?.right ?? 0, r.cropRectTop = n.cropRect?.top ?? 0), (0, s.writeVersionAndDescriptor)(e, "", "printOutputOptions", r);
	}), u(1005, (e) => e.resolutionInfo !== void 0, (e, t) => {
		let n = (0, r.readFixedPoint32)(e), i = (0, r.readUint16)(e), a = (0, r.readUint16)(e), o = (0, r.readFixedPoint32)(e), s = (0, r.readUint16)(e), c = (0, r.readUint16)(e);
		t.resolutionInfo = {
			horizontalResolution: n,
			horizontalResolutionUnit: f[i] || "PPI",
			widthUnit: p[a] || "Inches",
			verticalResolution: o,
			verticalResolutionUnit: f[s] || "PPI",
			heightUnit: p[c] || "Inches"
		};
	}, (e, t) => {
		let n = t.resolutionInfo;
		(0, i.writeFixedPoint32)(e, n.horizontalResolution || 0), (0, i.writeUint16)(e, Math.max(1, f.indexOf(n.horizontalResolutionUnit))), (0, i.writeUint16)(e, Math.max(1, p.indexOf(n.widthUnit))), (0, i.writeFixedPoint32)(e, n.verticalResolution || 0), (0, i.writeUint16)(e, Math.max(1, f.indexOf(n.verticalResolutionUnit))), (0, i.writeUint16)(e, Math.max(1, p.indexOf(n.heightUnit)));
	});
	var w = [
		"centered",
		"size to fit",
		"user defined"
	];
	u(1062, (e) => e.printScale !== void 0, (e, t) => {
		t.printScale = {
			style: w[(0, r.readInt16)(e)],
			x: (0, r.readFloat32)(e),
			y: (0, r.readFloat32)(e),
			scale: (0, r.readFloat32)(e)
		};
	}, (e, t) => {
		let { style: n, x: r, y: a, scale: o } = t.printScale;
		(0, i.writeInt16)(e, Math.max(0, w.indexOf(n))), (0, i.writeFloat32)(e, r || 0), (0, i.writeFloat32)(e, a || 0), (0, i.writeFloat32)(e, o ?? 1);
	}), u(1006, (e) => e.alphaChannelNames !== void 0, (e, t, n) => {
		if (t.alphaChannelNames) (0, r.skipBytes)(e, n());
		else for (t.alphaChannelNames = []; n() > 0;) {
			let n = y(e);
			(0, r.consumeMemory)(e, r.NODE_COST), t.alphaChannelNames.push(n);
		}
	}, (e, t) => {
		for (let n of t.alphaChannelNames) S(e, n);
	}), u(1045, (e) => e.alphaChannelNames !== void 0, (e, t, n) => {
		for (t.alphaChannelNames = []; n() > 0;) (0, r.consumeMemory)(e, r.NODE_COST), t.alphaChannelNames.push((0, r.readUnicodeString)(e));
	}, (e, t) => {
		for (let n of t.alphaChannelNames) (0, i.writeUnicodeStringWithPadding)(e, n);
	});
	var T = [
		"selected",
		"protected",
		"spot"
	], E = [
		0,
		1,
		2,
		7,
		8
	];
	function D(e) {
		let t = {
			opacity: 0,
			kind: "selected"
		}, n = e.view.getUint16(e.offset);
		E.indexOf(n) === -1 ? ((0, r.skipBytes)(e, 2), t.rawColor = {
			colorSpace: n,
			values: [
				(0, r.readUint16)(e),
				(0, r.readUint16)(e),
				(0, r.readUint16)(e),
				(0, r.readUint16)(e)
			]
		}) : t.color = (0, r.readColor)(e), t.opacity = (0, r.readUint16)(e) / 100;
		let i = T[(0, r.readUint8)(e)];
		if (!i) throw Error("Invalid display info kind");
		return t.kind = i, t;
	}
	u(1007, () => !1, (e, t, n) => {
		let i = [];
		for (; n() >= 14;) (0, r.consumeMemory)(e, 2 * r.NODE_COST), i.push(D(e)), (0, r.skipBytes)(e, 1);
		t.alphaChannelDisplayInfo ||= i;
	}, () => {}, { fields: ["alphaChannelDisplayInfo"] }), u(1077, (e) => e.alphaChannelDisplayInfo !== void 0, (e, t, n) => {
		let i = (0, r.readUint32)(e);
		if (i !== 1) throw Error(`Invalid display info version: ${i}`);
		for (t.alphaChannelDisplayInfo = []; n() >= 13;) (0, r.consumeMemory)(e, 2 * r.NODE_COST), t.alphaChannelDisplayInfo.push(D(e));
	}, (e, t) => {
		(0, i.writeUint32)(e, 1);
		for (let n of t.alphaChannelDisplayInfo) {
			if (!n.color && n.rawColor) {
				(0, i.writeUint16)(e, n.rawColor.colorSpace);
				for (let t = 0; t < 4; t++) (0, i.writeUint16)(e, n.rawColor.values[t] | 0);
			} else (0, i.writeColor)(e, n.color || {
				r: 255,
				g: 0,
				b: 0
			});
			(0, i.writeUint16)(e, Math.round((0, a.clamp)(n.opacity, 0, 1) * 100)), (0, i.writeUint8)(e, Math.max(0, T.indexOf(n.kind)));
		}
	}), u(1053, (e) => e.alphaIdentifiers !== void 0, (e, t, n) => {
		for (t.alphaIdentifiers = []; n() >= 4;) (0, r.consumeMemory)(e, 8), t.alphaIdentifiers.push((0, r.readUint32)(e));
	}, (e, t) => {
		for (let n of t.alphaIdentifiers) (0, i.writeUint32)(e, n);
	}), u(1010, (e) => e.backgroundColor !== void 0, (e, t) => t.backgroundColor = (0, r.readColor)(e), (e, t) => (0, i.writeColor)(e, t.backgroundColor)), u(1037, (e) => e.globalAngle !== void 0, (e, t) => t.globalAngle = (0, r.readInt32)(e), (e, t) => (0, i.writeInt32)(e, t.globalAngle)), u(1049, (e) => e.globalAltitude !== void 0, (e, t) => t.globalAltitude = (0, r.readUint32)(e), (e, t) => (0, i.writeUint32)(e, t.globalAltitude)), u(1011, (e) => e.printFlags !== void 0, (e, t, n) => {
		let i = () => n() > 0 && !!(0, r.readUint8)(e);
		t.printFlags = {
			labels: i(),
			cropMarks: i(),
			colorBars: i(),
			registrationMarks: i(),
			negative: i(),
			flip: i(),
			interpolate: i(),
			caption: i(),
			printFlags: i()
		};
	}, (e, t) => {
		let n = t.printFlags;
		(0, i.writeUint8)(e, +!!n.labels), (0, i.writeUint8)(e, +!!n.cropMarks), (0, i.writeUint8)(e, +!!n.colorBars), (0, i.writeUint8)(e, +!!n.registrationMarks), (0, i.writeUint8)(e, +!!n.negative), (0, i.writeUint8)(e, +!!n.flip), (0, i.writeUint8)(e, +!!n.interpolate), (0, i.writeUint8)(e, +!!n.caption), (0, i.writeUint8)(e, +!!n.printFlags);
	}), u(1034, (e) => e.copyrighted !== void 0, (e, t) => {
		t.copyrighted = !!(0, r.readUint8)(e);
	}, (e, t) => {
		(0, i.writeUint8)(e, +!!t.copyrighted);
	}), u(1035, (e) => e.url !== void 0, (e, t, n) => {
		t.url = (0, r.readAsciiString)(e, n());
	}, (e, t) => {
		(0, i.writeAsciiString)(e, t.url);
	}), u(1e4, (e) => e.printFlagsInfo !== void 0, (e, t) => {
		let n = (0, r.readUint16)(e);
		if (n !== 1) throw Error(`Invalid print flags information version: ${n}`);
		let i = !!(0, r.readUint8)(e);
		(0, r.skipBytes)(e, 1), t.printFlagsInfo = {
			centerCropMarks: i,
			bleedWidth: (0, r.readUint32)(e),
			bleedWidthScale: (0, r.readUint16)(e)
		};
	}, (e, t) => {
		let n = t.printFlagsInfo;
		(0, i.writeUint16)(e, 1), (0, i.writeUint8)(e, +!!n.centerCropMarks), (0, i.writeUint8)(e, 0), (0, i.writeUint32)(e, n.bleedWidth | 0), (0, i.writeUint16)(e, n.bleedWidthScale | 0);
	}), u(1046, (e) => e.indexedColorCount !== void 0, (e, t) => {
		t.indexedColorCount = (0, r.readUint16)(e);
	}, (e, t) => {
		(0, i.writeUint16)(e, t.indexedColorCount);
	}), u(1047, (e) => e.transparencyIndex !== void 0, (e, t) => {
		t.transparencyIndex = (0, r.readUint16)(e);
	}, (e, t) => {
		(0, i.writeUint16)(e, t.transparencyIndex);
	});
	var O = ["lines/inch", "lines/cm"], k = [
		"round",
		"ellipse",
		"line",
		"square",
		"cross",
		void 0,
		"diamond"
	];
	function A(e, t) {
		let n = [];
		for (; t() >= 18;) {
			(0, r.consumeMemory)(e, r.NODE_COST);
			let t = (0, r.readFixedPoint32)(e), i = O[(0, r.readUint16)(e) - 1];
			if (!i) throw Error("Invalid halftone screen frequency units");
			let a = (0, r.readFixedPoint32)(e), o = k[(0, r.readInt16)(e)];
			if (!o) throw Error("Invalid halftone screen shape");
			(0, r.skipBytes)(e, 4);
			let s = !!(0, r.readUint8)(e), c = !!(0, r.readUint8)(e);
			n.push({
				frequency: t,
				frequencyUnits: i,
				angle: a,
				shape: o,
				accurateScreens: s,
				printerDefaultScreens: c
			});
		}
		return n;
	}
	function ee(e, t) {
		for (let n of t) (0, i.writeFixedPoint32)(e, n.frequency), (0, i.writeUint16)(e, Math.max(0, O.indexOf(n.frequencyUnits)) + 1), (0, i.writeFixedPoint32)(e, n.angle), (0, i.writeInt16)(e, Math.max(0, k.indexOf(n.shape))), (0, i.writeZeros)(e, 4), (0, i.writeUint8)(e, +!!n.accurateScreens), (0, i.writeUint8)(e, +!!n.printerDefaultScreens);
	}
	u(1012, (e) => e.grayscaleHalftoneScreens !== void 0, (e, t, n) => t.grayscaleHalftoneScreens = A(e, n), (e, t) => ee(e, t.grayscaleHalftoneScreens)), u(1013, (e) => e.colorHalftoneScreens !== void 0, (e, t, n) => t.colorHalftoneScreens = A(e, n), (e, t) => ee(e, t.colorHalftoneScreens));
	function j(e, t) {
		let n = [];
		for (; t() >= 28;) {
			(0, r.consumeMemory)(e, 2 * r.NODE_COST);
			let t = [];
			for (let n = 0; n < 13; n++) t.push((0, r.readInt16)(e));
			let i = !!(0, r.readUint16)(e);
			n.push({
				curve: t,
				override: i
			});
		}
		return n;
	}
	function M(e, t) {
		for (let n of t) {
			for (let t = 0; t < 13; t++) (0, i.writeInt16)(e, n.curve[t] ?? -1);
			(0, i.writeUint16)(e, +!!n.override);
		}
	}
	u(1014, (e) => e.duotoneHalftoneScreens !== void 0, (e, t, n) => t.duotoneHalftoneScreens = A(e, n), (e, t) => ee(e, t.duotoneHalftoneScreens)), u(1017, (e) => e.duotoneTransferFunctions !== void 0, (e, t, n) => t.duotoneTransferFunctions = j(e, n), (e, t) => M(e, t.duotoneTransferFunctions)), u(1018, (e) => e.duotoneImageInformation !== void 0, (e, t, n) => t.duotoneImageInformation = (0, r.readBytes)(e, n()), (e, t) => (0, i.writeBytes)(e, t.duotoneImageInformation)), u(1066, (e) => e.alternateDuotoneColors !== void 0, (e, t, n) => {
		if ((0, r.readUint16)(e) !== 1) throw Error("Invalid alternate duotone colors version");
		let i = [], a = (0, r.readUint16)(e);
		for (let t = 0; t < a && n() >= 10; t++) (0, r.consumeMemory)(e, r.NODE_COST), i.push((0, r.readColor)(e));
		let o = (0, r.readUint16)(e);
		if (o * 3 > n()) throw Error("Invalid alternate duotone colors Lab table size");
		t.alternateDuotoneColors = {
			colors: i,
			labColors: (0, r.readBytes)(e, o * 3)
		};
	}, (e, t) => {
		let { colors: n, labColors: r } = t.alternateDuotoneColors;
		(0, i.writeUint16)(e, 1), (0, i.writeUint16)(e, n.length);
		for (let t of n) (0, i.writeColor)(e, t);
		(0, i.writeUint16)(e, Math.floor(r.byteLength / 3)), (0, i.writeBytes)(e, r.subarray(0, Math.floor(r.byteLength / 3) * 3));
	}), u(1015, (e) => e.grayscaleTransferFunctions !== void 0, (e, t, n) => t.grayscaleTransferFunctions = j(e, n), (e, t) => M(e, t.grayscaleTransferFunctions)), u(1016, (e) => e.colorTransferFunctions !== void 0, (e, t, n) => t.colorTransferFunctions = j(e, n), (e, t) => M(e, t.colorTransferFunctions)), u(1080, (e) => e.countInformation !== void 0, (e, t) => {
		t.countInformation = (0, s.readVersionAndDescriptor)(e).countGroupList.map((e) => ({
			color: {
				r: e["Rd  "],
				g: e["Grn "],
				b: e["Bl  "]
			},
			name: e["Nm  "],
			size: e["Rds "],
			fontSize: e.fontSize,
			visible: e.Vsbl,
			points: e.countObjectList.map((e) => ({
				x: e["X   "],
				y: e["Y   "]
			}))
		}));
	}, (e, t) => {
		let n = {
			Vrsn: 1,
			countGroupList: t.countInformation.map((e) => ({
				"Rd  ": e.color.r,
				"Grn ": e.color.g,
				"Bl  ": e.color.b,
				"Nm  ": e.name,
				"Rds ": e.size,
				fontSize: e.fontSize,
				Vsbl: e.visible,
				countObjectList: e.points.map((e) => ({
					"X   ": e.x,
					"Y   ": e.y
				}))
			}))
		};
		(0, s.writeVersionAndDescriptor)(e, "", "Cnt ", n);
	}), u(1024, (e) => e.layerState !== void 0, (e, t) => t.layerState = (0, r.readUint16)(e), (e, t) => (0, i.writeUint16)(e, t.layerState)), u(1026, (e) => e.layersGroup !== void 0, (e, t, n) => {
		for (t.layersGroup = []; n() > 0;) (0, r.consumeMemory)(e, 8), t.layersGroup.push((0, r.readUint16)(e));
	}, (e, t) => {
		for (let n of t.layersGroup) (0, i.writeUint16)(e, n);
	}), u(1072, (e) => e.layerGroupsEnabledId !== void 0, (e, t, n) => {
		for (t.layerGroupsEnabledId = []; n() > 0;) (0, r.consumeMemory)(e, 8), t.layerGroupsEnabledId.push((0, r.readUint8)(e));
	}, (e, t) => {
		for (let n of t.layerGroupsEnabledId) (0, i.writeUint8)(e, n);
	}), u(1069, (e) => e.layerSelectionIds !== void 0, (e, t, n) => {
		let i = (0, r.readUint16)(e);
		for (t.layerSelectionIds = []; i-- && n() >= 4;) (0, r.consumeMemory)(e, 8), t.layerSelectionIds.push((0, r.readUint32)(e));
	}, (e, t) => {
		(0, i.writeUint16)(e, t.layerSelectionIds.length);
		for (let n of t.layerSelectionIds) (0, i.writeUint32)(e, n);
	}), u(1032, (e) => e.gridAndGuidesInformation !== void 0, (e, t, n) => {
		let i = (0, r.readUint32)(e), a = (0, r.readUint32)(e), o = (0, r.readUint32)(e), s = (0, r.readUint32)(e);
		if (i !== 1) throw Error(`Invalid 1032 resource version: ${i}`);
		let c = t.gridAndGuidesInformation?.guides, l = [];
		for (let t = 0; t < s && n() >= 5; t++) {
			(0, r.consumeMemory)(e, r.NODE_COST);
			let n = {
				location: (0, r.readInt32)(e) / 32,
				direction: (0, r.readUint8)(e) ? "horizontal" : "vertical"
			};
			c?.length === s && c[t].color && (n.color = c[t].color), c?.length === s && c[t].id && (n.id = c[t].id), l.push(n);
		}
		t.gridAndGuidesInformation = {
			grid: {
				horizontal: a,
				vertical: o
			},
			guides: l
		};
	}, (e, t) => {
		let n = t.gridAndGuidesInformation, r = n.grid || {
			horizontal: 576,
			vertical: 576
		}, a = n.guides || [];
		(0, i.writeUint32)(e, 1), (0, i.writeUint32)(e, Math.round(r.horizontal)), (0, i.writeUint32)(e, Math.round(r.vertical)), (0, i.writeUint32)(e, a.length);
		for (let t of a) (0, i.writeInt32)(e, Math.round(t.location * 32)), (0, i.writeUint8)(e, +(t.direction === "horizontal"));
	});
	var te = {
		r: 74,
		g: 255,
		b: 255
	};
	u(1092, (e) => e.gridAndGuidesInformation !== void 0, (e, t, n) => {
		let i = (0, r.readUint32)(e);
		if (i !== 2) throw Error(`Invalid 1092 resource version: ${i}`);
		let a = (0, r.readUint32)(e), o = (0, r.readUint32)(e), s = (0, r.readUint32)(e), c = [];
		for (let t = 0; t < s && n() >= 9; t++) {
			(0, r.consumeMemory)(e, 2 * r.NODE_COST);
			let t = (0, r.readInt32)(e) / 32, n = (0, r.readUint8)(e) ? "horizontal" : "vertical";
			(0, r.skipBytes)(e, 1);
			let i = {
				r: (0, r.readUint8)(e),
				g: (0, r.readUint8)(e),
				b: (0, r.readUint8)(e)
			};
			c.push({
				location: t,
				direction: n,
				color: i
			});
		}
		let l = t.gridAndGuidesInformation?.guides;
		l && l.length === c.length ? l.forEach((e, t) => e.color = c[t].color) : t.gridAndGuidesInformation = {
			grid: {
				horizontal: a,
				vertical: o
			},
			guides: c
		};
	}, (e, t) => {
		let n = t.gridAndGuidesInformation, r = n.grid || {
			horizontal: 576,
			vertical: 576
		}, a = n.guides || [];
		(0, i.writeUint32)(e, 2), (0, i.writeUint32)(e, Math.round(r.horizontal)), (0, i.writeUint32)(e, Math.round(r.vertical)), (0, i.writeUint32)(e, a.length);
		for (let t of a) {
			let n = t.color || te;
			(0, i.writeInt32)(e, Math.round(t.location * 32)), (0, i.writeUint8)(e, +(t.direction === "horizontal")), (0, i.writeUint8)(e, 0), (0, i.writeUint8)(e, Math.round(n.r)), (0, i.writeUint8)(e, Math.round(n.g)), (0, i.writeUint8)(e, Math.round(n.b));
		}
	});
	var ne = "00000000-0000-0000-0000-000000000000";
	u(1097, (e) => !!e.gridAndGuidesInformation && (e.gridAndGuidesInformation.guides || []).every((e) => e.id), (e, t, n) => {
		let i = (0, r.readUint32)(e), a = [];
		for (let t = 0; t < i && n() >= 12; t++) (0, r.consumeMemory)(e, r.NODE_COST), a.push((0, r.readAsciiString)(e, (0, r.readUint32)(e))), (0, r.readUint32)(e), (0, r.readAsciiString)(e, (0, r.readUint32)(e));
		let o = t.gridAndGuidesInformation?.guides;
		o && o.length === a.length && o.forEach((e, t) => e.id = a[t]);
	}, (e, t) => {
		let n = t.gridAndGuidesInformation.guides || [];
		(0, i.writeUint32)(e, n.length);
		for (let t of n) (0, i.writeUint32)(e, t.id.length), (0, i.writeAsciiString)(e, t.id), (0, i.writeUint32)(e, 0), (0, i.writeUint32)(e, ne.length), (0, i.writeAsciiString)(e, ne);
	}), u(1065, (e) => e.layerComps !== void 0, (e, t) => {
		let n = (0, s.readVersionAndDescriptor)(e, !0);
		t.layerComps = { list: [] };
		for (let e of n.list) t.layerComps.list.push({
			id: e.compID,
			name: e["Nm  "],
			capturedInfo: e.capturedInfo
		}), e.comment !== void 0 && (t.layerComps.list[t.layerComps.list.length - 1].comment = e.comment), e.Expn !== void 0 && (t.layerComps.list[t.layerComps.list.length - 1].expanded = e.Expn);
		n.lastAppliedComp !== void 0 && (t.layerComps.lastApplied = n.lastAppliedComp);
	}, (e, t) => {
		let n = t.layerComps, r = { list: [] };
		for (let e of n.list) {
			let t = {};
			t._classID = "Comp", t["Nm  "] = e.name, e.comment !== void 0 && (t.comment = e.comment), t.compID = e.id, t.capturedInfo = e.capturedInfo, e.expanded !== void 0 && (t.Expn = !!e.expanded), r.list.push(t);
		}
		n.lastApplied !== void 0 && (r.lastAppliedComp = n.lastApplied), (0, s.writeVersionAndDescriptor)(e, "", "CompList", r);
	}), a.MOCK_HANDLERS && u(1092, (e) => e._ir1092 !== void 0, (e, t, n) => {
		t._ir1092 = (0, r.readBytes)(e, n());
	}, (e, t) => {
		(0, i.writeBytes)(e, t._ir1092);
	});
	var N = [
		"normal",
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		"multiply",
		"screen",
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		void 0,
		"difference"
	];
	u(1078, (e) => e.onionSkins !== void 0, (e, t) => {
		let n = (0, s.readVersionAndDescriptor)(e);
		t.onionSkins = {
			enabled: n.enab,
			framesBefore: n.numBefore,
			framesAfter: n.numAfter,
			frameSpacing: n.Spcn,
			minOpacity: n.minOpacity / 100,
			maxOpacity: n.maxOpacity / 100,
			blendMode: (0, a.arrayItem)(N, n.BlnM) || "normal"
		};
	}, (e, t) => {
		let n = t.onionSkins, r = {
			Vrsn: 1,
			enab: n.enabled,
			numBefore: n.framesBefore,
			numAfter: n.framesAfter,
			Spcn: n.frameSpacing,
			minOpacity: Math.round(n.minOpacity * 100),
			maxOpacity: Math.round(n.maxOpacity * 100),
			BlnM: Math.max(0, N.indexOf(n.blendMode))
		};
		(0, s.writeVersionAndDescriptor)(e, "", "null", r);
	}), u(1075, (e) => e.timelineInformation !== void 0, (e, t) => {
		var n;
		let r = (0, s.readVersionAndDescriptor)(e);
		t.timelineInformation = {
			enabled: r.enab,
			frameStep: (0, s.frac)(r.frameStep),
			frameRate: r.frameRate,
			time: (0, s.frac)(r.time),
			duration: (0, s.frac)(r.duration),
			workInTime: (0, s.frac)(r.workInTime),
			workOutTime: (0, s.frac)(r.workOutTime),
			repeats: r.LCnt,
			hasMotion: r.hasMotion,
			globalTracks: (0, s.parseTrackList)(r.globalTrackList, e)
		}, (n = r.audioClipGroupList?.audioClipGroupList) != null && n.length && (t.timelineInformation.audioClipGroups = r.audioClipGroupList.audioClipGroupList.map((e) => ({
			id: e.groupID,
			muted: e.muted,
			audioClips: e.audioClipList.map(({ clipID: e, timeScope: t, muted: n, audioLevel: r, frameReader: i }) => ({
				id: e,
				start: (0, s.frac)(t.Strt),
				duration: (0, s.frac)(t.duration),
				inTime: (0, s.frac)(t.inTime),
				outTime: (0, s.frac)(t.outTime),
				muted: n,
				audioLevel: r,
				frameReader: {
					type: i.frameReaderType,
					mediaDescriptor: i.mediaDescriptor,
					link: {
						name: i["Lnk "]["Nm  "],
						fullPath: i["Lnk "].fullPath,
						relativePath: i["Lnk "].relPath
					}
				}
			}))
		})));
	}, (e, t) => {
		let n = t.timelineInformation, r = {
			Vrsn: 1,
			enab: n.enabled,
			frameStep: n.frameStep,
			frameRate: n.frameRate,
			time: n.time,
			duration: n.duration,
			workInTime: n.workInTime,
			workOutTime: n.workOutTime,
			LCnt: n.repeats,
			globalTrackList: (0, s.serializeTrackList)(n.globalTracks, e),
			audioClipGroupList: { audioClipGroupList: (n.audioClipGroups ?? []).map((e) => ({
				groupID: e.id,
				muted: e.muted,
				audioClipList: e.audioClips.map((e) => ({
					clipID: e.id,
					timeScope: {
						Vrsn: 1,
						Strt: e.start,
						duration: e.duration,
						inTime: e.inTime,
						outTime: e.outTime
					},
					frameReader: {
						frameReaderType: e.frameReader.type,
						descVersion: 1,
						"Lnk ": {
							descVersion: 1,
							"Nm  ": e.frameReader.link.name,
							fullPath: e.frameReader.link.fullPath,
							relPath: e.frameReader.link.relativePath
						},
						mediaDescriptor: e.frameReader.mediaDescriptor
					},
					muted: e.muted,
					audioLevel: e.audioLevel
				}))
			})) },
			hasMotion: n.hasMotion
		};
		(0, s.writeVersionAndDescriptor)(e, "", "null", r, "anim");
	}), u(1076, (e) => e.sheetDisclosure !== void 0, (e, t) => {
		let n = (0, s.readVersionAndDescriptor)(e);
		t.sheetDisclosure = {}, n.sheetTimelineOptions && (t.sheetDisclosure.sheetTimelineOptions = n.sheetTimelineOptions.map((e) => ({
			sheetID: e.sheetID,
			sheetDisclosed: e.sheetDisclosed,
			lightsDisclosed: e.lightsDisclosed,
			meshesDisclosed: e.meshesDisclosed,
			materialsDisclosed: e.materialsDisclosed
		})));
	}, (e, t) => {
		let n = t.sheetDisclosure, r = { Vrsn: 1 };
		n.sheetTimelineOptions && (r.sheetTimelineOptions = n.sheetTimelineOptions.map((e) => ({
			Vrsn: 2,
			sheetID: e.sheetID,
			sheetDisclosed: e.sheetDisclosed,
			lightsDisclosed: e.lightsDisclosed,
			meshesDisclosed: e.meshesDisclosed,
			materialsDisclosed: e.materialsDisclosed
		}))), (0, s.writeVersionAndDescriptor)(e, "", "null", r);
	}), u(1054, (e) => e.urlsList !== void 0, (e, t, n) => {
		let i = (0, r.readUint32)(e);
		t.urlsList = [];
		for (let a = 0; a < i && n() >= 12; a++) {
			if ((0, r.consumeMemory)(e, r.NODE_COST), (0, r.readSignature)(e) !== "slic" && e.throwForMissingFeatures) throw Error("Unknown long");
			let n = (0, r.readUint32)(e), i = (0, r.readUnicodeString)(e);
			t.urlsList.push({
				id: n,
				url: i,
				ref: "slice"
			});
		}
	}, (e, t) => {
		let n = t.urlsList;
		(0, i.writeUint32)(e, n.length);
		for (let t = 0; t < n.length; t++) (0, i.writeSignature)(e, "slic"), (0, i.writeUint32)(e, n[t].id), (0, i.writeUnicodeString)(e, n[t].url);
	});
	function P(e) {
		return {
			"Top ": e.top,
			Left: e.left,
			Btom: e.bottom,
			Rght: e.right
		};
	}
	function F(e) {
		return {
			top: e["Top "],
			left: e.Left,
			bottom: e.Btom,
			right: e.Rght
		};
	}
	function re(e, t) {
		return e[Math.max(0, Math.min(e.length - 1, t))];
	}
	var ie = [
		"autoGenerated",
		"layer",
		"userGenerated"
	], I = ["noImage", "image"], ae = ["default"];
	u(1050, (e) => e.slices ? e.slices.length : 0, (e, t, n) => {
		let i = (0, r.readUint32)(e);
		if (i === 6) {
			t.slices ||= [];
			let i = (0, r.readInt32)(e), a = (0, r.readInt32)(e), o = (0, r.readInt32)(e), c = (0, r.readInt32)(e), l = (0, r.readUnicodeString)(e), u = (0, r.readUint32)(e);
			t.slices.push({
				bounds: {
					top: i,
					left: a,
					bottom: o,
					right: c
				},
				groupName: l,
				slices: []
			});
			let d = t.slices[t.slices.length - 1].slices;
			for (let t = 0; t < u && n() >= 69; t++) {
				(0, r.consumeMemory)(e, 3 * r.NODE_COST);
				let t = (0, r.readUint32)(e), n = (0, r.readUint32)(e), i = re(ie, (0, r.readUint32)(e)), a = i == "layer" ? (0, r.readUint32)(e) : 0, o = (0, r.readUnicodeString)(e), s = re(I, (0, r.readUint32)(e)), c = (0, r.readInt32)(e), l = (0, r.readInt32)(e), u = (0, r.readInt32)(e), f = (0, r.readInt32)(e), p = (0, r.readUnicodeString)(e), m = (0, r.readUnicodeString)(e), h = (0, r.readUnicodeString)(e), g = (0, r.readUnicodeString)(e), _ = !!(0, r.readUint8)(e), v = (0, r.readUnicodeString)(e), y = re(ae, (0, r.readUint32)(e)), b = re(ae, (0, r.readUint32)(e)), x = (0, r.readUint8)(e), S = (0, r.readUint8)(e), C = (0, r.readUint8)(e), w = (0, r.readUint8)(e), T = x + S + C + w === 0 ? "none" : x === 0 ? "matte" : "color";
				d.push({
					id: t,
					groupId: n,
					origin: i,
					associatedLayerId: a,
					name: o,
					target: m,
					message: h,
					altTag: g,
					cellTextIsHTML: _,
					cellText: v,
					horizontalAlignment: y,
					verticalAlignment: b,
					type: s,
					url: p,
					bounds: {
						top: l,
						left: c,
						bottom: f,
						right: u
					},
					backgroundColorType: T,
					backgroundColor: {
						r: S,
						g: C,
						b: w,
						a: x
					}
				});
			}
			if (n()) {
				let t = (0, s.readVersionAndDescriptor)(e), n = /* @__PURE__ */ new Map();
				for (let e of d) n.has(e.id) || n.set(e.id, e);
				t.slices.forEach((e) => {
					let t = n.get(e.sliceID);
					t && (t.topOutset = e.topOutset, t.leftOutset = e.leftOutset, t.bottomOutset = e.bottomOutset, t.rightOutset = e.rightOutset);
				});
			}
		} else if (i === 7 || i === 8) {
			let n = (0, s.readVersionAndDescriptor)(e);
			t.slices ||= [], t.slices.push({
				groupName: n.baseName ?? "",
				bounds: F(n.bounds),
				slices: n.slices.map((e) => Object.assign(Object.assign({}, e["Nm  "] ? { name: e["Nm  "] } : {}), {
					id: e.sliceID,
					groupId: e.groupID,
					associatedLayerId: e.associatedLayer ?? 0,
					origin: s.ESliceOrigin.decode(e.origin),
					type: s.ESliceType.decode(e.Type),
					bounds: F(e.bounds),
					url: e.url,
					target: e.null,
					message: e.Msge,
					altTag: e.altTag,
					cellTextIsHTML: e.cellTextIsHTML,
					cellText: e.cellText,
					horizontalAlignment: s.ESliceHorzAlign.decode(e.horzAlign),
					verticalAlignment: s.ESliceVertAlign.decode(e.vertAlign),
					backgroundColorType: s.ESliceBGColorType.decode(e.bgColorType),
					backgroundColor: e.bgColor ? {
						r: e.bgColor["Rd  "],
						g: e.bgColor["Grn "],
						b: e.bgColor["Bl  "],
						a: e.bgColor.alpha
					} : {
						r: 0,
						g: 0,
						b: 0,
						a: 0
					},
					topOutset: e.topOutset || 0,
					leftOutset: e.leftOutset || 0,
					bottomOutset: e.bottomOutset || 0,
					rightOutset: e.rightOutset || 0
				}))
			});
		} else throw Error(`Invalid slices version (${i})`);
	}, (e, t, n) => {
		let { bounds: r, groupName: a, slices: o } = t.slices[n];
		(0, i.writeUint32)(e, 6), (0, i.writeInt32)(e, r.top), (0, i.writeInt32)(e, r.left), (0, i.writeInt32)(e, r.bottom), (0, i.writeInt32)(e, r.right), (0, i.writeUnicodeString)(e, a), (0, i.writeUint32)(e, o.length);
		for (let t = 0; t < o.length; t++) {
			let n = o[t], { a: r, r: a, g: s, b: c } = n.backgroundColor;
			n.backgroundColorType === "none" ? r = a = s = c = 0 : n.backgroundColorType === "matte" && (r = 0, a = s = c = 255), (0, i.writeUint32)(e, n.id), (0, i.writeUint32)(e, n.groupId), (0, i.writeUint32)(e, ie.indexOf(n.origin)), n.origin === "layer" && (0, i.writeUint32)(e, n.associatedLayerId), (0, i.writeUnicodeString)(e, n.name || ""), (0, i.writeUint32)(e, I.indexOf(n.type)), (0, i.writeInt32)(e, n.bounds.left), (0, i.writeInt32)(e, n.bounds.top), (0, i.writeInt32)(e, n.bounds.right), (0, i.writeInt32)(e, n.bounds.bottom), (0, i.writeUnicodeString)(e, n.url), (0, i.writeUnicodeString)(e, n.target), (0, i.writeUnicodeString)(e, n.message), (0, i.writeUnicodeString)(e, n.altTag), (0, i.writeUint8)(e, +!!n.cellTextIsHTML), (0, i.writeUnicodeString)(e, n.cellText), (0, i.writeUint32)(e, ae.indexOf(n.horizontalAlignment)), (0, i.writeUint32)(e, ae.indexOf(n.verticalAlignment)), (0, i.writeUint8)(e, r), (0, i.writeUint8)(e, a), (0, i.writeUint8)(e, s), (0, i.writeUint8)(e, c);
		}
		let c = {
			bounds: P(r),
			slices: []
		};
		o.forEach((e) => {
			let t = Object.assign(Object.assign({
				sliceID: e.id,
				groupID: e.groupId,
				origin: s.ESliceOrigin.encode(e.origin),
				Type: s.ESliceType.encode(e.type),
				bounds: P(e.bounds)
			}, e.name ? { "Nm  ": e.name } : {}), {
				url: e.url,
				null: e.target,
				Msge: e.message,
				altTag: e.altTag,
				cellTextIsHTML: e.cellTextIsHTML,
				cellText: e.cellText,
				horzAlign: s.ESliceHorzAlign.encode(e.horizontalAlignment),
				vertAlign: s.ESliceVertAlign.encode(e.verticalAlignment),
				bgColorType: s.ESliceBGColorType.encode(e.backgroundColorType)
			});
			if (e.backgroundColorType === "color") {
				let { r: n, g: r, b: i, a } = e.backgroundColor;
				t.bgColor = {
					"Rd  ": n,
					"Grn ": r,
					"Bl  ": i,
					alpha: a
				};
			}
			t.topOutset = e.topOutset || 0, t.leftOutset = e.leftOutset || 0, t.bottomOutset = e.bottomOutset || 0, t.rightOutset = e.rightOutset || 0, c.slices.push(t);
		}), (0, s.writeVersionAndDescriptor)(e, "", "null", c, "slices");
	}), u(1064, (e) => e.pixelAspectRatio !== void 0, (e, t) => {
		if ((0, r.readUint32)(e) > 2) throw Error("Invalid pixelAspectRatio version");
		t.pixelAspectRatio = { aspect: (0, r.readFloat64)(e) };
	}, (e, t) => {
		(0, i.writeUint32)(e, 2), (0, i.writeFloat64)(e, t.pixelAspectRatio.aspect ?? 1);
	}), u(1041, (e) => e.iccUntaggedProfile !== void 0, (e, t) => {
		t.iccUntaggedProfile = !!(0, r.readUint8)(e);
	}, (e, t) => {
		(0, i.writeUint8)(e, +!!t.iccUntaggedProfile);
	}), u(1039, (e) => e.iccProfile !== void 0, (e, t, n) => {
		t.iccProfile = (0, r.readBytes)(e, n());
	}, (e, t) => {
		(0, i.writeBytes)(e, t.iccProfile);
	}), u(1044, (e) => e.idsSeedNumber !== void 0, (e, t) => t.idsSeedNumber = (0, r.readUint32)(e), (e, t) => (0, i.writeUint32)(e, t.idsSeedNumber)), u(1038, (e) => e.colorSamplers !== void 0 && !e.colorSamplers.some((e) => e.depth !== void 0), (e, t, n) => {
		var i;
		let a = (0, r.readUint32)(e);
		if (a !== 1) throw Error(`Invalid color samplers version: ${a}`);
		if ((i = t.colorSamplers) != null && i.some((e) => e.depth !== void 0)) return (0, r.skipBytes)(e, n());
		let o = (0, r.readUint32)(e);
		t.colorSamplers = [];
		for (let i = 0; i < o && n() >= 10; i++) {
			(0, r.consumeMemory)(e, r.NODE_COST);
			let n = (0, r.readInt32)(e) / 16, i = (0, r.readInt32)(e) / 16, a = (0, r.readInt16)(e);
			t.colorSamplers.push({
				x: i,
				y: n,
				colorSpace: a
			});
		}
	}, (e, t) => {
		(0, i.writeUint32)(e, 1), (0, i.writeUint32)(e, t.colorSamplers.length);
		for (let n of t.colorSamplers) (0, i.writeInt32)(e, Math.round(n.y * 16)), (0, i.writeInt32)(e, Math.round(n.x * 16)), (0, i.writeInt16)(e, n.colorSpace);
	}), u(1073, (e) => e.colorSamplers !== void 0 && e.colorSamplers.some((e) => e.depth !== void 0), (e, t, n) => {
		let i = (0, r.readUint32)(e);
		if (i < 1 || i > 3) throw Error(`Invalid color samplers version: ${i}`);
		let a = (0, r.readUint32)(e);
		t.colorSamplers = [];
		for (let o = 0; o < a && n() >= 10; o++) {
			(0, r.consumeMemory)(e, r.NODE_COST);
			let n = i === 3 ? (0, r.readUint32)(e) : i, a = n === 1 ? (0, r.readInt32)(e) / 16 : (0, r.readFloat32)(e), o = n === 1 ? (0, r.readInt32)(e) / 16 : (0, r.readFloat32)(e), s = (0, r.readInt16)(e), c = i >= 2 ? (0, r.readInt16)(e) : 1;
			t.colorSamplers.push({
				x: o,
				y: a,
				colorSpace: s,
				depth: c
			});
		}
	}, (e, t) => {
		(0, i.writeUint32)(e, 3), (0, i.writeUint32)(e, t.colorSamplers.length);
		for (let n of t.colorSamplers) (0, i.writeUint32)(e, 1), (0, i.writeInt32)(e, Math.round(n.y * 16)), (0, i.writeInt32)(e, Math.round(n.x * 16)), (0, i.writeInt16)(e, n.colorSpace), (0, i.writeInt16)(e, n.depth ?? 1);
	}), u(1022, (e) => e.quickMaskInfo !== void 0, (e, t) => {
		t.quickMaskInfo = {
			channelId: (0, r.readUint16)(e),
			initiallyEmpty: !!(0, r.readUint8)(e)
		};
	}, (e, t) => {
		(0, i.writeUint16)(e, t.quickMaskInfo.channelId), (0, i.writeUint8)(e, +!!t.quickMaskInfo.initiallyEmpty);
	}), u(1074, (e) => e.measurementScale !== void 0, (e, t, n) => {
		t.measurementScale = (0, r.readBytes)(e, n());
	}, (e, t) => {
		(0, i.writeBytes)(e, t.measurementScale);
	}), u(1042, (e) => e.effectsVisible !== void 0, (e, t) => {
		t.effectsVisible = !!(0, r.readUint8)(e);
	}, (e, t) => {
		(0, i.writeUint8)(e, +!!t.effectsVisible);
	}), u(1036, (e) => e.thumbnail !== void 0 || e.thumbnailRaw !== void 0, (e, t, n) => {
		let i = (0, r.readUint32)(e), o = (0, r.readUint32)(e), s = (0, r.readUint32)(e), c = (0, r.readUint32)(e);
		(0, r.readUint32)(e), (0, r.readUint32)(e);
		let l = (0, r.readUint16)(e);
		if ((0, r.readUint16)(e), i === 0 && l === 24 && c >= o * 3 && c * s <= n()) {
			if (e.useRawThumbnail) {
				e.logMissingFeatures && e.log("Raw thumbnail data is not supported with useRawThumbnail option"), (0, r.skipBytes)(e, n());
				return;
			}
			let i = (0, r.readBytes)(e, c * s), l = (0, a.createImageData)(o, s);
			for (let e = 0, t = 0; e < s; e++) for (let n = 0, r = e * c; n < o; n++, r += 3, t += 4) l.data[t + 0] = i[r + 0], l.data[t + 1] = i[r + 1], l.data[t + 2] = i[r + 2], l.data[t + 3] = 255;
			t.thumbnail = (0, a.imageDataToCanvas)(l), (0, r.skipBytes)(e, n());
			return;
		}
		if (i !== 1 || l !== 24) {
			e.logMissingFeatures && e.log(`Invalid thumbnail data (format: ${i}, bitsPerPixel: ${l})`), (0, r.skipBytes)(e, n());
			return;
		}
		let u = n(), d = (0, r.readBytes)(e, u);
		e.useRawThumbnail ? t.thumbnailRaw = {
			width: o,
			height: s,
			data: d
		} : d.byteLength && (t.thumbnail = (0, a.createCanvasFromData)(d, e));
	}, (e, n) => {
		let r = 0, a = 0, o = /* @__PURE__ */ new Uint8Array();
		if (n.thumbnailRaw) r = n.thumbnailRaw.width, a = n.thumbnailRaw.height, o = n.thumbnailRaw.data;
		else try {
			let e = n.thumbnail.toDataURL("image/jpeg", 1)?.substring(23);
			e && (o = (0, t.toByteArray)(e), r = n.thumbnail.width, a = n.thumbnail.height);
		} catch {}
		let s = Math.floor((r * 24 + 31) / 32) * 4, c = s * a * 1, l = o.length;
		(0, i.writeUint32)(e, 1), (0, i.writeUint32)(e, r), (0, i.writeUint32)(e, a), (0, i.writeUint32)(e, s), (0, i.writeUint32)(e, c), (0, i.writeUint32)(e, l), (0, i.writeUint16)(e, 24), (0, i.writeUint16)(e, 1), (0, i.writeBytes)(e, o);
	}), u(1057, (e) => e.versionInfo !== void 0, (e, t, n) => {
		if ((0, r.readUint32)(e) !== 1) throw Error("Invalid versionInfo version");
		t.versionInfo = {
			hasRealMergedData: !!(0, r.readUint8)(e),
			writerName: (0, r.readUnicodeString)(e),
			readerName: (0, r.readUnicodeString)(e),
			fileVersion: (0, r.readUint32)(e)
		}, (0, r.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.versionInfo;
		(0, i.writeUint32)(e, 1), (0, i.writeUint8)(e, +!!n.hasRealMergedData), (0, i.writeUnicodeString)(e, n.writerName), (0, i.writeUnicodeString)(e, n.readerName), (0, i.writeUint32)(e, n.fileVersion);
	}), u(1058, (e) => e.exifData !== void 0, (e, t, n) => {
		t.exifData = (0, r.readBytes)(e, n());
	}, (e, t) => {
		(0, i.writeBytes)(e, t.exifData);
	}), u(7e3, (e) => e.imageReadyVariables !== void 0, (e, t, n) => {
		t.imageReadyVariables = _(e, n());
	}, (e, t) => {
		v(e, t.imageReadyVariables);
	}), u(7001, (e) => e.imageReadyDataSets !== void 0, (e, t, n) => {
		t.imageReadyDataSets = _(e, n());
	}, (e, t) => {
		v(e, t.imageReadyDataSets);
	}), u(1088, (e) => e.pathSelectionState !== void 0, (e, t, n) => {
		t.pathSelectionState = (0, s.readVersionAndDescriptor)(e).null;
	}, (e, t) => {
		let n = { null: (0, s.pathSelectionStateToReference)(t.pathSelectionState) };
		(0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), u(1025, (e) => e.workPath !== void 0, (e, t, i, { width: a, height: o }) => {
		t.workPath = { paths: [] }, (0, n.readVectorMask)(e, t.workPath, a, o, i()), (0, r.skipBytes)(e, i());
	}, (e, t, r, { width: i, height: a }) => {
		(0, n.writeVectorMask)(e, t.workPath, i, a);
	});
	var oe = 999;
	u(2e3, (e) => e.savedPaths ? Math.min(e.savedPaths.length, oe) : 0, (e, t, i, { signature: a, id: o, name: s, width: c, height: l }) => {
		if (a !== "8BIM") {
			e.logMissingFeatures && e.log(`Unhandled image resource: ${a} ${o}`), (0, r.skipBytes)(e, i());
			return;
		}
		let u = t.savedPaths ??= [], d = {
			name: b(e, s),
			paths: []
		};
		(0, n.readVectorMask)(e, d, c, l, i()), (0, r.skipBytes)(e, i());
		let f = t.savedPathsOrigination?.[u.length];
		f && (d.vectorOrigination = { keyDescriptorList: f }), u.push(d);
	}, (e, t, r, { width: i, height: a }) => {
		(0, n.writeVectorMask)(e, t.savedPaths[r], i, a);
	}, {
		keyCount: oe,
		name: (e, t) => x(e.savedPaths[t].name)
	}), u(3e3, (e) => {
		var t;
		return !!((t = e.savedPaths) != null && t.some((e) => e.vectorOrigination));
	}, (e, t, i) => {
		(0, s.readVersionAndDescriptor)(e).keyRootDescriptorList.forEach((e, r) => {
			let i = (0, n.parseKeyDescriptorList)(e);
			if (!i.length) return;
			let a = t.savedPaths?.[r];
			a ? a.vectorOrigination = { keyDescriptorList: i } : (t.savedPathsOrigination ??= [])[r] = i;
		}), (0, r.skipBytes)(e, i());
	}, (e, t) => {
		let r = { keyRootDescriptorList: t.savedPaths.slice(0, oe).map((e) => (0, n.serializeKeyDescriptorList)(e.vectorOrigination?.keyDescriptorList ?? [])) };
		(0, s.writeVersionAndDescriptor)(e, "", "null", r);
	}, { name: () => "OriginDataIRB" }), u(2999, (e) => e.clippingPath !== void 0, (e, t, n) => {
		let i = y(e), a = (0, r.readFixedPoint32)(e);
		(0, r.skipBytes)(e, n()), t.clippingPath = {
			name: i,
			flatness: a
		};
	}, (e, t) => {
		S(e, t.clippingPath.name), (0, i.writeFixedPoint32)(e, t.clippingPath.flatness), (0, i.writeUint16)(e, 1);
	});
	var se = (0, a.createEnum)("FrmD", "auto", {
		auto: "Auto",
		none: "None",
		dispose: "Disp"
	});
	function ce(e) {
		let t = [];
		return e.outputSettings !== void 0 && t.push("mset"), e.animations !== void 0 && t.push("mani", "mfri"), t;
	}
	u(4e3, (e) => ce(e).length, (e, t, n) => {
		let i = (0, r.readSignature)(e);
		if (i === "mset") t.outputSettings = (0, s.readVersionAndDescriptor)(e, !0), (0, r.skipBytes)(e, n());
		else if (i === "mfri") (0, r.skipBytes)(e, n());
		else if (i === "mani") (0, r.checkSignature)(e, "IRFR"), (0, r.readSection)(e, 1, (n) => {
			for (; n() > 0;) {
				(0, r.checkSignature)(e, "8BIM");
				let n = (0, r.readSignature)(e);
				(0, r.readSection)(e, 1, (i) => {
					if (n === "AnDs") {
						let n = (0, s.readVersionAndDescriptor)(e);
						t.animations = {
							frames: n.FrIn.map((e) => {
								let t = {
									id: e.FrID,
									delay: (e.FrDl || 0) / 100,
									dispose: e.FrDs ? se.decode(e.FrDs) : "auto"
								};
								return e.FrGA !== void 0 && (t.globalAngle = e.FrGA), e.FrGL !== void 0 && (t.globalAltitude = e.FrGL), t;
							}),
							animations: n.FSts.map((e) => ({
								id: e.FsID,
								frames: e.FsFr,
								repeats: e.LCnt,
								activeFrame: e.AFrm || 0
							}))
						}, n.AFSt !== void 0 && (t.animations.activeAnimation = n.AFSt), (0, r.skipBytes)(e, i());
					} else if (n === "Roll") {
						let t = (0, r.readBytes)(e, i());
						e.logDevFeatures && e.log("#4000 Roll", t);
					} else e.logMissingFeatures && e.log("Unhandled subsection in #4000", n), (0, r.skipBytes)(e, i());
				});
			}
		}), (0, r.skipBytes)(e, n());
		else if (i === "mopt") {
			let t = (0, r.readBytes)(e, n());
			e.logDevFeatures && e.log("#4000 mopt", t);
		} else e.logMissingFeatures && e.log(`Unhandled plug-in resource key: ${i}`), (0, r.skipBytes)(e, n());
	}, (e, t, n) => {
		let r = ce(t)[n];
		if (r === "mset") (0, i.writeSignature)(e, "mset"), (0, s.writeVersionAndDescriptor)(e, "", "null", t.outputSettings, s.outputSettingsRoot);
		else if (r === "mfri") {
			let n = t.animations;
			(0, i.writeSignature)(e, "mfri"), (0, i.writeUint32)(e, 2), (0, i.writeUint32)(e, 16), (0, i.writeUint32)(e, n.frames.length), (0, i.writeUint32)(e, n.animations[0]?.activeFrame ?? 0), (0, i.writeUint32)(e, n.animations.length), (0, i.writeUint32)(e, 0);
		} else r === "mani" && ((0, i.writeSignature)(e, "mani"), (0, i.writeSignature)(e, "IRFR"), (0, i.writeSection)(e, 1, () => {
			(0, i.writeSignature)(e, "8BIM"), (0, i.writeSignature)(e, "AnDs"), (0, i.writeSection)(e, 1, () => {
				let n = Object.assign(Object.assign({}, t.animations.activeAnimation === void 0 ? {} : { AFSt: t.animations.activeAnimation }), {
					FrIn: [],
					FSts: []
				});
				for (let e = 0; e < t.animations.frames.length; e++) {
					let r = t.animations.frames[e], i = { FrID: r.id };
					r.delay && (i.FrDl = Math.round(r.delay * 100)), i.FrDs = se.encode(r.dispose), r.globalAngle !== void 0 && (i.FrGA = r.globalAngle), r.globalAltitude !== void 0 && (i.FrGL = r.globalAltitude), n.FrIn.push(i);
				}
				for (let e = 0; e < t.animations.animations.length; e++) {
					let r = t.animations.animations[e], i = {
						FsID: r.id,
						AFrm: r.activeFrame | 0,
						FsFr: r.frames,
						LCnt: r.repeats | 0
					};
					n.FSts.push(i);
				}
				(0, s.writeVersionAndDescriptor)(e, "", "null", n);
			}), (0, i.writeSignature)(e, "8BIM"), (0, i.writeSignature)(e, "Roll"), (0, i.writeSection)(e, 1, () => {
				(0, i.writeZeros)(e, 8);
			});
		}));
	}, { keyCount: 1e3 });
}), Xe = X((e) => {
	var t = e && e.__rest || function(e, t) {
		var n = {};
		for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
		if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
		return n;
	};
	Object.defineProperty(e, "__esModule", { value: !0 }), e.NODE_COST = e.supportedColorModes = void 0, e.getUtf8Decoder = u, e.getUtf8StrictDecoder = d, e.getGbkStrictDecoder = f, e.decodeUtf8 = p, e.createReader = m, e.warnOrThrow = h, e.readUint8 = g, e.peekUint8 = _, e.readInt16 = v, e.readUint16 = y, e.readUint16LE = b, e.readInt32 = x, e.readInt32LE = S, e.readUint32 = C, e.readFloat32 = w, e.readFloat64 = T, e.readFixedPoint32 = E, e.readFixedPointPath32 = D, e.readBytes = O, e.readSignature = k, e.validSignatureAt = A, e.readPascalString = ee, e.readUnicodeString = j, e.readUnicodeStringWithLength = F, e.readUnicodeStringWithLengthLE = re, e.readAsciiString = ie, e.skipBytes = I, e.checkSignature = ae, e.readPsd = ce, e.readLayerInfo = le, e.getCompositeImageData = _e, e.getCompositeCanvas = V, e.getLayerImageData = H, e.getLayerMaskImageData = U, e.getLayerRealMaskImageData = W, e.getLayerCanvas = ve, e.getLayerMaskCanvas = G, e.getLayerRealMaskCanvas = K, e.getFilterEffectsMaskImageData = ye, e.getFilterEffectsMaskExtraImageData = be, e.getFilterEffectsMaskCanvas = q, e.getFilterEffectsMaskExtraCanvas = xe, e.decodeLayerPixels = Ce, e.readGlobalLayerMaskInfo = De, e.readAdditionalLayerInfo = je, e.readDataZip = $e, e.readDataRLE = ot, e.readSection = st, e.readWithinSection = ct, e.readColor = lt, e.readPatternSafe = dt, e.readPattern = ft, e.consumeMemory = ht;
	var n = He(), r = We(), i = tt(), a = Ke(), o = Ye();
	e.supportedColorModes = [
		0,
		1,
		3,
		2,
		4
	];
	var s = [
		"bitmap",
		"grayscale",
		"indexed",
		"RGB",
		"CMYK",
		"",
		"",
		"multichannel",
		"duotone",
		"lab"
	];
	function c(e) {
		let t = e.width * e.height * 4;
		for (let n = 0; n < t; n += 4) {
			let t = e.data[n];
			e.data[n + 1] = t, e.data[n + 2] = t;
		}
	}
	function l(e, t) {
		try {
			return typeof TextDecoder < "u" ? new TextDecoder(e, t) : null;
		} catch {
			return null;
		}
	}
	function u(e) {
		return e.utf8Decoder === void 0 && (e.utf8Decoder = l("utf-8", { ignoreBOM: !0 })), e.utf8Decoder;
	}
	function d(e) {
		return e.utf8StrictDecoder === void 0 && (e.utf8StrictDecoder = l("utf-8", {
			ignoreBOM: !0,
			fatal: !0
		})), e.utf8StrictDecoder;
	}
	function f(e) {
		return e.gbkDecoder === void 0 && (e.gbkDecoder = l("gbk", { fatal: !0 })), e.gbkDecoder;
	}
	function p(e, t) {
		let n = t.byteLength > 1e3 ? u(e) : null;
		return n ? n.decode(t) : (0, a.decodeString)(t);
	}
	function m(e, t, n) {
		return {
			view: new DataView(e, t, n),
			offset: 0,
			strict: !1,
			debug: !1,
			large: !1,
			globalAlpha: !1,
			log: console.log
		};
	}
	function h(e, t) {
		if (e.strict) throw Error(t);
		e.debug && e.log(t);
	}
	function g(e) {
		return e.offset += 1, e.view.getUint8(e.offset - 1);
	}
	function _(e) {
		return e.view.getUint8(e.offset);
	}
	function v(e) {
		return e.offset += 2, e.view.getInt16(e.offset - 2, !1);
	}
	function y(e) {
		return e.offset += 2, e.view.getUint16(e.offset - 2, !1);
	}
	function b(e) {
		return e.offset += 2, e.view.getUint16(e.offset - 2, !0);
	}
	function x(e) {
		return e.offset += 4, e.view.getInt32(e.offset - 4, !1);
	}
	function S(e) {
		return e.offset += 4, e.view.getInt32(e.offset - 4, !0);
	}
	function C(e) {
		return e.offset += 4, e.view.getUint32(e.offset - 4, !1);
	}
	function w(e) {
		return e.offset += 4, e.view.getFloat32(e.offset - 4, !1);
	}
	function T(e) {
		return e.offset += 8, e.view.getFloat64(e.offset - 8, !1);
	}
	function E(e) {
		return x(e) / 65536;
	}
	function D(e) {
		return x(e) / (1 << 24);
	}
	function O(e, t) {
		if (!(t >= 0)) throw Error(`Invalid length: ${t}`);
		let n = e.offset, r = e.view.byteLength;
		if (e.offset += t, n + t > r) {
			if (h(e, "Reading bytes exceeding buffer length"), t > 0x6400000) throw Error("Reading past end of file");
			ht(e, t);
			let i = new Uint8Array(t), a = Math.min(t, r - n);
			return a > 0 && i.set(new Uint8Array(e.view.buffer, e.view.byteOffset + n, a)), i;
		}
		return new Uint8Array(e.view.buffer, e.view.byteOffset + n, t);
	}
	function k(e) {
		return oe(e, 4);
	}
	function A(e, t) {
		let n = String.fromCharCode(e.view.getUint8(t)) + String.fromCharCode(e.view.getUint8(t + 1)) + String.fromCharCode(e.view.getUint8(t + 2)) + String.fromCharCode(e.view.getUint8(t + 3));
		return n == "8BIM" || n == "8B64";
	}
	function ee(e, t) {
		let n = g(e), r = n ? oe(e, n) : "";
		for (; ++n % t;) e.offset++;
		return r;
	}
	function j(e) {
		return F(e, C(e));
	}
	var M = 8192, te = 64;
	function ne(e, t) {
		if (e.offset < 0 || e.offset + t > e.view.byteLength) throw RangeError("Offset is outside the bounds of the DataView");
	}
	function N(e, t, n) {
		if (!(t > 0)) return "";
		ne(e, t * 2);
		let r = e.view, i = e.offset, a = "";
		if (t <= te) {
			for (let e = 0; e < t; e++, i += 2) a += String.fromCharCode(r.getUint16(i, n));
			return e.offset = i, a.charCodeAt(a.length - 1) === 0 && (a = a.substring(0, a.length - 1)), a;
		}
		let o = new Uint16Array(Math.min(t, M));
		for (let e = 0; e < t; e += M) {
			let s = Math.min(M, t - e);
			for (let e = 0; e < s; e++, i += 2) o[e] = r.getUint16(i, n);
			a += String.fromCharCode.apply(null, s === o.length ? o : o.subarray(0, s));
		}
		return e.offset = i, a.charCodeAt(a.length - 1) === 0 && (a = a.substring(0, a.length - 1)), a;
	}
	function P(e) {
		let t = "";
		for (let n = 0; n < e.length; n += M) t += String.fromCharCode.apply(null, e.subarray(n, n + M));
		return t;
	}
	function F(e, t) {
		return N(e, t, !1);
	}
	function re(e, t) {
		return N(e, t, !0);
	}
	function ie(e, t) {
		if (!(t > 0)) return "";
		if (ne(e, t), t <= te) {
			let n = e.view, r = "";
			for (let i = 0, a = e.offset; i < t; i++, a++) r += String.fromCharCode(n.getUint8(a));
			return e.offset += t, r;
		}
		let n = P(new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, t));
		return e.offset += t, n;
	}
	function I(e, t) {
		e.offset += t;
	}
	function ae(e, t, n) {
		let r = e.offset, i = k(e);
		if (i !== t && i !== n) throw Error(`Invalid signature: '${i}' at 0x${r.toString(16)}`);
	}
	function oe(e, t) {
		let n = O(e, t);
		if (t > te) return P(n);
		let r = "";
		for (let e = 0; e < n.length; e++) r += String.fromCharCode(n[e]);
		return r;
	}
	function se(e) {
		return e === "8BIM" || e === "MeSa" || e === "AgHg" || e === "PHUT" || e === "DCSR";
	}
	function ce(n, i = {}) {
		ae(n, "8BPS");
		let a = y(n);
		if (a !== 1 && a !== 2) throw Error(`Invalid PSD file version: ${a}`);
		I(n, 6);
		let c = y(n), l = C(n), u = C(n), d = y(n), f = y(n), p = a === 1 ? 3e4 : 3e5;
		if (u > p || l > p) throw Error(`Invalid size: ${u}x${l}`);
		if (c < 1 || c > 57) throw Error(`Invalid channel count: ${c}`);
		if (![
			1,
			8,
			16,
			32
		].includes(d)) throw Error(`Invalid bitsPerChannel: ${d}`);
		if (e.supportedColorModes.indexOf(f) === -1) throw Error(`Color mode not supported: ${s[f] ?? f}`);
		let m = {
			width: u,
			height: l,
			channels: c,
			bitsPerChannel: d,
			colorMode: f
		};
		Object.assign(n, i), n.large = a === 2, n.globalAlpha = !1, n.layersInGlobalInfo = !1;
		let h = n.imageResourcesWhitelist;
		n.imageResourcesWhitelistSet = h ? h instanceof Set ? h : new Set(h) : void 0, "totalMemoryLimit" in n || (n.totalMemoryLimit = 0x80000000), st(n, 1, (e) => {
			if (e()) {
				if (f === 2) {
					if (e() != 768) throw Error("Invalid color palette size");
					m.palette = [];
					for (let e = 0; e < 256; e++) m.palette.push({
						r: g(n),
						g: 0,
						b: 0
					});
					for (let e = 0; e < 256; e++) m.palette[e].g = g(n);
					for (let e = 0; e < 256; e++) m.palette[e].b = g(n);
				}
				I(n, e());
			}
		});
		let v = {}, b = 0;
		st(n, 1, (e) => {
			for (; e() >= 12;) {
				let e = ke(n, se), t = y(n), r = g(n), i = O(n, r);
				I(n, (r + 1) % 2), st(n, 2, (r) => {
					let a = o.resourceHandlersMap[t];
					if (a) {
						if (t === 1036 && n.skipThumbnail || !(0, o.shouldReadResource)(a, n.imageResourcesWhitelistSet)) I(n, r());
						else try {
							ct(n, () => a.read(n, v, r, {
								signature: e,
								id: t,
								name: i,
								width: u,
								height: l
							}));
						} catch (e) {
							if (n.throwForMissingFeatures) throw e;
							I(n, r());
						}
					} else n.logMissingFeatures && n.log(`Unhandled image resource: ${t} (${r()})`), I(n, r());
				});
			}
			b = e(), I(n, e());
		}), b && !de(n, n.offset) && de(n, n.offset - b) && (n.offset -= b);
		let { layersGroup: x, layerGroupsEnabledId: S, savedPathsOrigination: w } = v, T = t(v, [
			"layersGroup",
			"layerGroupsEnabledId",
			"savedPathsOrigination"
		]);
		Object.keys(T).length && (m.imageResources = T), st(n, 1, (e) => {
			if (st(n, 2, (e) => {
				le(n, m, v), I(n, e());
			}, void 0, n.large), e() > 0) {
				let e = De(n);
				e && (m.globalLayerMaskInfo = e);
			} else I(n, e());
			for (; e() > 0;) {
				for (; e() && _(n) === 0;) I(n, 1);
				e() >= 12 ? je(n, m, m, v) : I(n, e());
			}
		}, void 0, n.large);
		let E = m.children && m.children.length;
		if (!(n.skipCompositeImageData && (n.skipLayerImageData || E))) {
			if (n.useRawData) {
				let e = Math.min(n.offset, n.view.byteLength);
				m.rawCompositeData = new Uint8Array(n.view.buffer, n.view.byteOffset + e, n.view.byteLength - e), m.rawCompositeDataInfo = {
					large: n.large,
					globalAlpha: n.globalAlpha
				}, n.layersInGlobalInfo && (m.rawCompositeDataInfo.layersInGlobalInfo = !0);
			} else {
				let e = Ne(n, m);
				n.useImageData ? m.imageData = e : m.canvas = (0, r.imageDataToCanvas)(e);
			}
		}
		return m;
	}
	function le(e, t, n) {
		var i;
		let { layersGroup: a = [], layerGroupsEnabledId: o = [] } = n, s = v(e);
		s < 0 && (e.globalAlpha = !0, s = -s);
		let c = [], l = [];
		for (let r = 0; r < s; r++) {
			let { layer: i, channels: s } = ue(e, t, n);
			a[r] !== void 0 && (i.linkGroup = a[r]), o[r] !== void 0 && (i.linkGroupEnabled = !!o[r]), c.push(i), l.push(s);
		}
		for (let n = 0; n < s; n++) B(e, t, c[n], l[n]);
		t.children ||= [];
		let u = [t];
		for (let e = c.length - 1; e >= 0; e--) {
			let t = c[e], n = t.sectionDivider ? t.sectionDivider.type : 0;
			n === 1 || n === 2 ? (t.opened = n === 1, t.children = [], delete t.canvas, delete t.imageData, (i = t.sectionDivider) != null && i.key && (t.blendMode = r.toBlendMode[t.sectionDivider.key] ?? t.blendMode), u[u.length - 1].children.unshift(t), u.push(t)) : n === 3 ? u.length > 1 && u.pop() : u[u.length - 1].children.unshift(t);
		}
	}
	function ue(e, t, n) {
		let i = {};
		if (i.top = x(e), i.left = x(e), i.bottom = x(e), i.right = x(e), !L(i, e)) throw Error("Invalid layer size");
		let a = y(e), o = [];
		for (let t = 0; t < a; t++) {
			let t = v(e), n = C(e);
			if (e.large) {
				if (n !== 0) throw Error("Sizes larger than 4GB are not supported");
				n = C(e);
			}
			o.push({
				id: t,
				length: n
			});
		}
		ae(e, "8BIM");
		let s = k(e);
		if (!r.toBlendMode[s]) {
			if (e.throwForMissingFeatures) throw Error(`Invalid blend mode: '${s}'`);
			e.logMissingFeatures && e.log(`Unknown blend mode: '${s}', using normal blend mode`);
		}
		i.blendMode = r.toBlendMode[s] || "normal", i.opacity = g(e) / 255, i.clipping = g(e) === 1;
		let c = g(e);
		return i.transparencyProtected = !!(c & 1), i.hidden = !!(c & 2), c & 32 && (i.effectsOpen = !0), I(e, 1), st(e, 1, (r) => {
			fe(e, i);
			let a = he(e);
			for (a && (i.blendingRanges = a), i.name = ee(e, 1); r() > 4 && !A(e, e.offset);) e.offset++;
			for (; r() >= 12;) je(e, i, t, n);
			I(e, r());
		}), {
			layer: i,
			channels: o
		};
	}
	function de(e, t) {
		let n = e.large ? 8 : 4;
		if (t < 0 || t + n > e.view.byteLength) return !1;
		let r = e.large ? e.view.getUint32(t) * 4294967296 + e.view.getUint32(t + 4) : e.view.getUint32(t);
		return t + n + r <= e.view.byteLength;
	}
	function L(e, t) {
		let n = (e.right || 0) - (e.left || 0), r = (e.bottom || 0) - (e.top || 0), i = t.large ? 3e5 : 3e4;
		return n <= i && r <= i;
	}
	function fe(e, t) {
		return st(e, 1, (n) => {
			if (!n()) return;
			let r = {};
			if (t.mask = r, r.top = x(e), r.left = x(e), r.bottom = x(e), r.right = x(e), !L(r, e)) throw Error("Invalid mask size");
			r.defaultColor = g(e);
			let i = g(e);
			if (r.positionRelativeToLayer = !!(i & 1), r.disabled = !!(i & 2), r.fromVectorData = !!(i & 8), z(e, i, n())) {
				let n = {};
				t.realMask = n;
				let r = g(e);
				if (n.positionRelativeToLayer = !!(r & 1), n.disabled = !!(r & 2), n.fromVectorData = !!(r & 8), n.defaultColor = g(e), n.top = x(e), n.left = x(e), n.bottom = x(e), n.right = x(e), !L(n, e)) throw Error("Invalid realMask size");
			}
			if (i & 16) {
				let t = g(e);
				t & 1 && (r.userMaskDensity = g(e) / 255), t & 2 && (r.userMaskFeather = T(e)), t & 4 && (r.vectorMaskDensity = g(e) / 255), t & 8 && (r.vectorMaskFeather = T(e));
			}
			I(e, n());
		});
	}
	function pe(e) {
		return 1 + (e & 1 ? 1 : 0) + (e & 2 ? 8 : 0) + (e & 4 ? 1 : 0) + (e & 8 ? 8 : 0);
	}
	function R(e, t, n) {
		if (n < 1) return !1;
		let r = e.getUint8(t);
		if (r === 0 || r & -16) return !1;
		let i = pe(r);
		if (n < i || n - i > 3) return !1;
		for (let r = i; r < n; r++) if (e.getUint8(t + r) !== 0) return !1;
		return !0;
	}
	function z(e, t, n) {
		if (n < 18) return !1;
		if (!(t & 16)) return !0;
		let { view: r, offset: i } = e;
		return R(r, i, n) ? !1 : R(r, i + 18, n - 18) ? !0 : n === 18 || n - 18 >= pe(r.getUint8(i + 18));
	}
	function me(e) {
		return [
			g(e),
			g(e),
			g(e),
			g(e)
		];
	}
	function he(e) {
		return st(e, 1, (t) => {
			let n = me(e), r = me(e), i = [];
			for (; t() > 0;) {
				let t = me(e), n = me(e);
				i.push({
					sourceRange: t,
					destRange: n
				});
			}
			return {
				compositeGrayBlendSource: n,
				compositeGraphBlendDestinationRange: r,
				ranges: i
			};
		});
	}
	function B(e, t, n, r) {
		if (e.skipLayerImageData) return;
		let { colorMode: i = 3, bitsPerChannel: a = 8 } = t;
		n.rawData = {
			colorMode: i,
			bitsPerChannel: a,
			channels: [],
			large: e.large
		};
		for (let t of r) {
			let r = e.offset, i = 0, a;
			if (t.length >= 2) {
				if (i = y(e), i > 3 && (--e.offset, i = y(e)), i > 3 && (e.offset -= 4, i = y(e)), i > 3) throw Error(`Invalid compression: ${i}`);
				t.length > 2 && (a = O(e, t.length - 2));
			}
			e.offset = r + t.length, n.rawData.channels.push({
				id: t.id,
				compression: i,
				data: a
			});
		}
		if (!e.useRawData) try {
			we(n, e);
		} catch (t) {
			if (e.throwForMissingFeatures || t.message === "Exceeded memory limit") throw t;
			e.logMissingFeatures && e.log(`Failed to decode layer image data: ${t.message}`), delete n.rawData;
		}
	}
	function ge({ data: e }, t) {
		let n = e instanceof Float32Array ? 1 : e instanceof Uint16Array ? 65535 : 255, r = (t ? 4 : 3) | 0, i = e.length | 0, a = (t ? 5 : 4) | 0;
		for (let t = r; t < i; t = t + a | 0) e[t] = n;
	}
	function _e(e) {
		let t = e.rawCompositeData;
		if (!t) return;
		let n = m(t.buffer, t.byteOffset, t.byteLength), r = e.rawCompositeDataInfo;
		return r && (n.large = r.large, n.globalAlpha = r.globalAlpha, n.layersInGlobalInfo = !!r.layersInGlobalInfo), Ne(n, e);
	}
	function V(e) {
		return Y(_e(e));
	}
	function H(e) {
		return Te(e, X.Layer, !1, void 0);
	}
	function U(e) {
		return Te(e, X.Mask, !1, void 0);
	}
	function W(e) {
		return Te(e, X.RealMask, !1, void 0);
	}
	function ve(e) {
		return Y(H(e));
	}
	function G(e) {
		return Y(U(e));
	}
	function K(e) {
		return Y(W(e));
	}
	function ye(e) {
		let { depth: t, channels: n, colorMode: r = 3 } = e, i = Math.max(0, e.right - e.left), a = Math.max(0, e.bottom - e.top);
		if (!i || !a) return;
		let o = r === 4;
		if (o && t !== 8 && t !== 16) throw Error("bitsPerChannel not supported");
		let s = o ? 5 : 4, l = n.length - 1, u = Math.min(o ? 4 : r === 1 ? 1 : 3, n.length - 2), d = Me(i, a, t, s, void 0);
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			r && (e < u ? J(r, d, i, a, t, e, s) : e === l && J(r, d, i, a, t, s - 1, s));
		}
		if (r === 1 && c(d), n[l] || ge(d, o), o) {
			let e = d;
			d = Me(e.width, e.height, t, 4, void 0), Be(e, d, !1);
		}
		return d;
	}
	function be(e) {
		let { extra: t, depth: n } = e;
		if (!t) return;
		let r = Math.max(0, t.right - t.left), i = Math.max(0, t.bottom - t.top);
		if (!r || !i) return;
		let a = Me(r, i, n, 4, void 0);
		return J(t, a, r, i, n, 0, 4), c(a), ge(a, !1), a;
	}
	function q(e) {
		return Y(ye(e));
	}
	function xe(e) {
		return Y(be(e));
	}
	function J({ compressionMode: e, data: t }, n, r, i, a, o, s) {
		Ee(m(t.buffer, t.byteOffset, t.byteLength), t.byteLength, n, e, r, i, a, o, !0, s);
	}
	function Y(e) {
		return e && (0, r.imageDataToCanvas)(e);
	}
	function Se(e, t, n) {
		t && (n ? e.imageData = t : e.canvas = (0, r.imageDataToCanvas)(t));
	}
	function Ce(e, t) {
		we(e, { useImageData: t });
	}
	function we(e, t) {
		let { throwForMissingFeatures: n, useImageData: r } = t, i = Te(e, X.Layer, n, t.totalMemoryLimit, t);
		if (Se(e, i, r), t.totalMemoryLimit !== void 0 && (t.totalMemoryLimit -= i?.data.byteLength ?? 0), e.mask) {
			let i = Te(e, X.Mask, n, t.totalMemoryLimit, t);
			Se(e.mask, i, r), t.totalMemoryLimit !== void 0 && (t.totalMemoryLimit -= i?.data.byteLength ?? 0);
		}
		if (e.realMask) {
			let i = Te(e, X.RealMask, n, t.totalMemoryLimit, t);
			Se(e.realMask, i, r), t.totalMemoryLimit !== void 0 && (t.totalMemoryLimit -= i?.data.byteLength ?? 0);
		}
		delete e.rawData;
	}
	var X;
	(function(e) {
		e[e.Layer = 0] = "Layer", e[e.Mask = 1] = "Mask", e[e.RealMask = 2] = "RealMask";
	})(X ||= {});
	function Te(e, t, n, i, a) {
		if (!e.rawData) return;
		let { colorMode: o, bitsPerChannel: s, channels: l, large: u } = e.rawData, d = Math.max(0, (e.right || 0) - (e.left || 0)), f = Math.max(0, (e.bottom || 0) - (e.top || 0)), p = o === 4, h, g, _ = !1;
		if (d && f && t === X.Layer) {
			if (p) {
				if (s !== 8 && s !== 16) throw Error("bitsPerChannel not supported");
				h = Me(d, f, s, 5, i);
			} else h = Me(d, f, s, 4, i);
		}
		for (let { id: o, compression: v, data: y } of l) {
			if (!y) continue;
			let l = m(y.buffer, y.byteOffset, y.byteLength);
			if (l.debug = !!a?.debug, a?.log && (l.log = a.log), i !== void 0 && (l.totalMemoryLimit = Math.max(0, i - (h?.data.byteLength ?? 0))), o === -2 || o === -3) {
				if (o === -2 && t !== X.Mask || o === -3 && t !== X.RealMask) continue;
				let n = o === -2 ? e.mask : e.realMask;
				if (!n) throw Error(`Missing layer ${o === -2 ? "mask" : "real mask"} data`);
				let r = Math.max(0, (n.right || 0) - (n.left || 0)), a = Math.max(0, (n.bottom || 0) - (n.top || 0));
				r && a && (g = Me(r, a, s, 4, i), i !== void 0 && (l.totalMemoryLimit = Math.max(0, l.totalMemoryLimit - g.data.byteLength)), Ee(l, y.byteLength, g, v, r, a, s, 0, u, 4), c(g), ge(g, !1));
			} else {
				if (t !== X.Layer) continue;
				let e = (0, r.offsetForChannel)(o, p), i = h;
				if (e < 0 && (i = void 0, n)) throw Error(`Channel not supported: ${o}`);
				Ee(l, y.byteLength, i, v, d, f, s, e, u, p ? 5 : 4);
			}
			o === -1 && (_ = !0);
		}
		if (h && (o === 1 && c(h), _ || ge(h, p), p)) {
			let e = h, t = i === void 0 ? void 0 : Math.max(0, i - e.data.byteLength);
			h = Me(e.width, e.height, s, 4, t), Be(e, h, !1);
		}
		return t === X.Layer ? h : g;
	}
	function Ee(e, t, n, r, i, a, o, s, c, l) {
		if (t) {
			if (r === 0) t !== i * a * Math.floor(o / 8) && h(e, `Invalid length (${t}, ${i * a * Math.floor(o / 8)})`), qe(O(e, t), n, o, l, s);
			else if (r === 1) ot(e, n, i, a, o, l, [s], c);
			else if (r === 2) $e(O(e, t), n, i, a, o, l, s, !1, e);
			else if (r === 3) $e(O(e, t), n, i, a, o, l, s, !0, e);
			else throw Error(`Invalid Compression type: ${r}`);
		}
	}
	function De(e) {
		return st(e, 1, (t) => {
			if (!t()) return;
			let n = y(e), r = y(e), i = y(e), a = y(e), o = y(e), s = Math.min(y(e), 100) / 100, c = g(e);
			return I(e, t()), {
				overlayColorSpace: n,
				colorSpace1: r,
				colorSpace2: i,
				colorSpace3: a,
				colorSpace4: o,
				opacity: s,
				kind: c
			};
		});
	}
	var Oe = [
		0,
		1,
		-1,
		2,
		-2,
		3,
		-3,
		4,
		-4
	];
	function ke(e, t) {
		let n = e.offset, r = "";
		for (let i of Oe) {
			try {
				e.offset = n + i, r = k(e);
			} catch {}
			if (t(r)) break;
		}
		if (!t(r)) throw Error(`Invalid signature: '${r}' at 0x${n.toString(16)}`);
		return r;
	}
	function Ae(e) {
		return e === "8BIM" || e === "8B64";
	}
	function je(e, t, n, a) {
		let o = ke(e, Ae), s = k(e), c = o === "8B64" || e.large && r.largeAdditionalInfoKeys.indexOf(s) !== -1;
		if (e.large && o === "8BIM" && r.largeAdditionalInfoKeysObserved.indexOf(s) !== -1) {
			let t = e.offset + 8 <= e.view.byteLength ? e.view.getUint32(e.offset + 4) : 0, n = t === 943868237 || t === 943863348;
			c = e.view.getUint32(e.offset) === 0 && !n;
		}
		st(e, 2, (r) => {
			let o = i.infoHandlersMap[s];
			o ? ct(e, () => o.read(e, t, r, n, a)) : (e.logMissingFeatures && s !== "GenI" && s !== "OCIO" && s !== "CAI " && e.log(`Unhandled additional info: ${s}`), I(e, r())), r() && (e.logMissingFeatures && e.log(`Unread ${r()} bytes left for additional info: ${s}`), I(e, r()));
		}, !1, c);
	}
	function Me(e, t, n, i, a) {
		let o = e * t * i * Math.max(1, n / 8);
		if (a !== void 0 && o > a) throw Error("Exceeded memory limit");
		if (n === 1 || n === 8) return i === 4 ? (0, r.createImageData)(e, t) : {
			width: e,
			height: t,
			data: new Uint8ClampedArray(e * t * i)
		};
		if (n === 16) return {
			width: e,
			height: t,
			data: new Uint16Array(e * t * i)
		};
		if (n === 32) return {
			width: e,
			height: t,
			data: new Float32Array(e * t * i)
		};
		throw Error(`Invalid bitDepth (${n})`);
	}
	function Ne(t, n) {
		let i = y(t), a = n.bitsPerChannel ?? 8, { width: o, height: s } = n;
		if (e.supportedColorModes.indexOf(n.colorMode) === -1) throw Error(`Color mode not supported: ${n.colorMode}`);
		if (i !== 0 && i !== 1 && i !== 2 && i !== 3) throw Error(`Compression type not supported: ${i}`);
		let l = Me(o, s, a, 4, t.totalMemoryLimit);
		switch (t.totalMemoryLimit !== void 0 && (t.totalMemoryLimit -= l.data.byteLength), (0, r.resetImageData)(l), n.colorMode) {
			case 0: {
				if (a !== 1) throw Error("Invalid bitsPerChannel for bitmap color mode");
				let e = Math.ceil(o / 8), n;
				i === 0 ? n = O(t, e * s) : (n = new Uint8Array(e * s), Fe(t, i, {
					data: n,
					width: e,
					height: s
				}, 8, 1, [0])), (0, r.decodeBitmap)(n, l.data, o, s);
				break;
			}
			case 3:
			case 1:
				Fe(t, i, l, a, 4, Pe(t, n, n.colorMode === 1 ? 1 : 3, 3)), n.colorMode === 1 && c(l);
				break;
			case 2: {
				if (a !== 8) throw Error("bitsPerChannel not supported");
				if (!n.palette) throw Error("Missing color palette");
				let e = Pe(t, n, 1, -1), r = {
					width: o,
					height: s,
					data: new Uint8Array(o * s)
				};
				Fe(t, i, r, 8, 1, e), Ve(r, l, n.palette, n.imageResources?.transparencyIndex ?? -1);
				break;
			}
			case 4: {
				if (a !== 8 && a !== 16) throw Error("bitsPerChannel not supported");
				let e = Pe(t, n, 4, 4), r = Me(o, s, a, 5, t.totalMemoryLimit);
				ge(r, !0), Fe(t, i, r, a, 5, e), Be(r, l, !!t.globalAlpha);
				break;
			}
			default: throw Error(`Color mode not supported: ${n.colorMode}`);
		}
		return t.globalAlpha && n.colorMode !== 4 && Re(l), l;
	}
	function Pe(e, t, n, r) {
		let i = t.channels ?? n + +!!e.globalAlpha;
		if (i < n) throw Error(`Invalid channel count: ${i}`);
		let a = t.imageResources?.alphaChannelNames ?? [], o = a.length, s = !!e.layersInGlobalInfo && a[0] === "Transparency" && o === i - n, c = e.globalAlpha || s || i - n > o, l = [];
		for (let e = 0; e < i; e++) e < n ? l.push(e) : e === n && c && r >= 0 ? l.push(r) : l.push(-1);
		return l;
	}
	function Fe(e, t, n, r, i, a) {
		if (t === 0) {
			let t = n.width * n.height * Ue(r);
			for (let o of a) o < 0 ? I(e, t) : qe(O(e, t), n, r, i, o);
		} else if (t === 1) ot(e, n, n.width, n.height, r, i, a, e.large);
		else if (t === 2 || t === 3) Ie(e, n, r, i, a, t === 3);
		else throw Error(`Compression not supported: ${t}`);
	}
	function Ie(e, t, n, r, i, a) {
		let { width: o, height: s } = t, c = Ue(n), l = o * s * c;
		Ge(t.data, c);
		let u = O(e, Math.max(0, e.view.byteLength - e.offset));
		ht(e, l);
		try {
			let n = new Uint8Array(l);
			for (let l = 0, d = 0; l < i.length && d < u.length; l++) {
				l && n.fill(0);
				let f = Qe(u.subarray(d), n);
				if (l === 0 && f.overflow) {
					Le(e, u, t, c, r, i, a);
					return;
				}
				f.overflow ? h(e, Xe.message) : f.complete || h(e, "Invalid zip data: unexpected end of data"), i[l] >= 0 && et(n, t, o, s, c, r, i[l], a), d += f.length;
			}
		} finally {
			gt(e, l);
		}
	}
	function Le(e, t, n, r, i, a, o) {
		let { width: s, height: c } = n, l = s * c * r, u = l * a.length;
		ht(e, u);
		try {
			let d = new Uint8Array(u), f = Qe(t, d);
			f.overflow ? h(e, Xe.message) : f.complete || h(e, "Invalid zip data: unexpected end of data");
			for (let e = 0; e < a.length; e++) a[e] < 0 || et(d.subarray(e * l, (e + 1) * l), n, s, c, r, i, a[e], o);
		} finally {
			gt(e, u);
		}
	}
	function Re({ data: e, width: t, height: n }) {
		let r = t * n * 4;
		if (e instanceof Float32Array) for (let t = 0; t < r; t += 4) {
			let n = e[t + 3];
			if (n > 0 && n < 1) {
				let r = 1 / n, i = 1 - r;
				for (let n = 0; n < 3; n++) {
					let a = e[t + n] * r + i;
					e[t + n] = a < 0 ? 0 : a;
				}
			}
		}
		else if (e instanceof Uint16Array) for (let t = 0; t < r; t += 4) {
			let n = e[t + 3];
			if (n !== 0 && n !== 65535) {
				let r = 65535 / n, i = 65535 * (1 - r);
				for (let n = 0; n < 3; n++) {
					let a = Math.round(e[t + n] * r + i);
					e[t + n] = a < 0 ? 0 : a > 65535 ? 65535 : a;
				}
			}
		}
		else for (let t = 0; t < r; t += 4) {
			let n = e[t + 3];
			if (n != 0 && n != 255) {
				let r = 1 / (n / 255), i = 255 * (1 - r);
				e[t + 0] = e[t + 0] * r + i, e[t + 1] = e[t + 1] * r + i, e[t + 2] = e[t + 2] * r + i;
			}
		}
	}
	function ze(e, t) {
		return e = Math.round(t / 255 * e), e <= 0 ? 0 : e >= t ? t : e;
	}
	function Be(e, t, n) {
		let i = t.width * t.height * 4, a = e.data, o = t.data, s = a instanceof Uint16Array ? 65535 : 255, c = o instanceof Uint16Array ? 65535 : 255, l = [
			0,
			0,
			0
		];
		for (let e = 0, t = 0; t < i; e += 5, t += 4) {
			let i = a[e + 4], u = 1 - a[e] / s, d = 1 - a[e + 1] / s, f = 1 - a[e + 2] / s, p = 1 - a[e + 3] / s;
			if (n && i > 0 && i < s) {
				let e = s / i;
				u = Math.min(1, u * e), d = Math.min(1, d * e), f = Math.min(1, f * e), p = Math.min(1, p * e);
			}
			(0, r.cmykToRgbValues)(u, d, f, p, l), o[t] = ze(l[0], c), o[t + 1] = ze(l[1], c), o[t + 2] = ze(l[2], c), o[t + 3] = s === c ? i : Math.round(i * c / s);
		}
	}
	function Ve(e, t, n, r) {
		let i = e.width * e.height, a = e.data, o = t.data;
		for (let e = 0, t = 0; e < i; e++, t += 4) {
			let i = a[e], s = n[i];
			o[t + 0] = s.r, o[t + 1] = s.g, o[t + 2] = s.b, o[t + 3] = i === r ? 0 : 255;
		}
	}
	function Ue(e) {
		switch (e) {
			case 1:
			case 8: return 1;
			case 16: return 2;
			case 32: return 4;
			default: throw Error(`Invalid bitDepth (${e})`);
		}
	}
	function Ge(e, t) {
		if (e.BYTES_PER_ELEMENT !== t) throw Error("Invalid array types");
	}
	function qe(e, t, n, r, i) {
		let a = Ue(n);
		if (!t || i < 0 || i >= r) return;
		let o = t.data;
		Ge(o, a);
		let s = Math.min(t.width * t.height, Math.floor(e.byteLength / a)) | 0;
		if (a === 1) for (let t = 0, n = i | 0; t < s; t++, n = n + r | 0) o[n] = e[t];
		else if (a === 2) for (let t = 0, n = 0, a = i | 0; t < s; t++, n += 2, a = a + r | 0) o[a] = e[n] << 8 | e[n + 1];
		else {
			let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
			for (let e = 0, n = 0, a = i | 0; e < s; e++, n += 4, a = a + r | 0) o[a] = t.getFloat32(n, !1);
		}
	}
	function Je(e, t, n) {
		for (let r = 0; r < n; r++) {
			let n = r * t;
			for (let r = 1, i = n + 1; r < t; r++, i++) e[i] = e[i - 1] + e[i];
		}
	}
	var Xe = /* @__PURE__ */ Error("Decompressed data exceeds expected size");
	function Ze(e, t, r, i = !1) {
		let a = new Uint8Array(t), o = 0, s = !1, c = new n.Inflate({
			chunkSize: Math.max(1024, Math.min(t, 65536)),
			raw: i
		});
		c.onData = (e) => {
			let n = e, r = Math.min(n.length, t - o);
			if (r > 0 && a.set(r === n.length ? n : n.subarray(0, r), o), o += r, r < n.length) throw s = !0, Xe;
		}, c.onEnd = (e) => {
			c.err = e, c.msg = c.strm?.msg || "";
		};
		try {
			c.push(e, !0);
		} catch (e) {
			if (e !== Xe) throw e;
		}
		if (s) r && h(r, Xe.message);
		else {
			if (c.err && c.msg === "incorrect data check" && !i) return r && h(r, `Invalid zip data: ${c.msg}`), Ze(e.subarray(2), t, r, !0);
			if (c.err) throw Error(`Invalid zip data: ${c.msg}`);
		}
		return a;
	}
	function Qe(e, t) {
		let r = e[0], i = e[1];
		if (e.length < 2 || (r & 15) != 8 || (r << 8 | i) % 31 != 0 || i & 32) throw Error("Invalid zip data: incorrect header check");
		let a = 0, o = !1, s = !1, c = 0, l = new n.Inflate({
			chunkSize: Math.max(1024, Math.min(t.length, 65536)),
			raw: !0
		});
		l.onData = (e) => {
			let n = e, r = Math.min(n.length, t.length - a);
			if (r > 0 && t.set(r === n.length ? n : n.subarray(0, r), a), a += r, r < n.length) throw o = !0, Xe;
		}, l.onEnd = (e) => {
			l.err = e, l.msg = l.strm?.msg || "", s = !0, c = l.strm?.next_in ?? 0;
		};
		try {
			l.push(e.subarray(2), !0);
		} catch (e) {
			if (e !== Xe) throw e;
		}
		if (o) return {
			length: e.length,
			complete: !1,
			overflow: o
		};
		if (l.err) throw Error(`Invalid zip data: ${l.msg}`);
		return s ? {
			length: Math.min(e.length, 2 + c + 4),
			complete: !0,
			overflow: o
		} : {
			length: e.length,
			complete: !1,
			overflow: o
		};
	}
	function $e(e, t, n, r, i, a, o, s, c) {
		let l = Ue(i);
		if (!t || o < 0 || o >= a) return;
		Ge(t.data, l);
		let u = n * r * l;
		c && ht(c, u);
		try {
			et(Ze(e, u, c), t, n, r, l, a, o, s);
		} finally {
			c && gt(c, u);
		}
	}
	function et(e, t, n, r, i, a, o, s) {
		let c = t.data;
		if (i === 1) for (let t = 0, i = 0; t < r; t++) {
			let r = 0;
			for (let l = 0, u = o + t * n * a; l < n; l++, i++, u += a) {
				let t = e[i];
				s && (t = r = r + t & 255), c[u] = t;
			}
		}
		else if (i === 2) for (let t = 0, i = 0; t < r; t++) {
			let r = 0;
			for (let l = 0, u = o + t * n * a; l < n; l++, i += 2, u += a) {
				let t = e[i] << 8 | e[i + 1];
				s && (t = r = r + t & 65535), c[u] = t;
			}
		}
		else {
			let t = new Uint32Array(c.buffer, c.byteOffset, c.length);
			if (s) {
				Je(e, n * 4, r);
				for (let i = 0, s = o; i < r; i++) {
					let r = n * 4 * i;
					for (let i = 0; i < n; i++, r++, s += a) {
						let i = r + n, a = i + n, o = a + n;
						t[s] = (e[r] << 24 | e[i] << 16 | e[a] << 8 | e[o]) >>> 0;
					}
				}
			} else {
				let i = new DataView(e.buffer, e.byteOffset, e.byteLength);
				for (let e = 0, s = 0, c = o, l = n * r; e < l; e++, s += 4, c += a) t[c] = i.getUint32(s, !1);
			}
		}
	}
	function nt(e, t, n, r, i) {
		let a = 0;
		for (; t < n && a < i;) {
			let o = e[t++];
			if (o > 128) {
				if (t >= n) break;
				let s = e[t++], c = 257 - o;
				c > i - a && (c = i - a), r.fill(s, a, a + c), a += c;
			} else if (o < 128) {
				let s = o + 1;
				for (s > i - a && (s = i - a), s > n - t && (s = n - t); s > 0; s--) r[a++] = e[t++];
			}
		}
		return a;
	}
	function rt(e, t, n, r, i, a, o, s, c) {
		let l = e.length | 0;
		for (let u = 0; u < a; u++, n++) {
			let a = (r < l ? r : l) | 0;
			r += t[n];
			let d = (r < l ? r : l) | 0, f = s + u * i * c | 0, p = 0;
			for (; a < d && p < i;) {
				let t = e[a++] | 0;
				if (t > 128) {
					if (a >= d) break;
					let n = e[a++] | 0, r = 257 - t | 0;
					r > i - p && (r = i - p | 0), p = p + r | 0;
					for (let e = f + r * c | 0; f < e; f = f + c | 0) o[f] = n;
				} else if (t < 128) {
					let n = t + 1 | 0;
					n > i - p && (n = i - p | 0), n > d - a && (n = d - a | 0), p = p + n | 0;
					for (let t = a + n | 0; a < t; a = a + 1 | 0, f = f + c | 0) o[f] = e[a];
				}
			}
		}
	}
	function it(e, t, n, r, i, a) {
		if (n === 2) for (let n = 0, o = 0; n < t; n++, o += 2, i += a) r[i] = e[o] << 8 | e[o + 1];
		else {
			let n = new DataView(e.buffer, e.byteOffset, e.byteLength);
			for (let e = 0, o = 0; e < t; e++, o += 4, i += a) r[i] = n.getFloat32(o, !1);
		}
	}
	function at(e, t, n, r, i, a, o, s, c, l, u) {
		let d = e.length, f = i * l;
		for (let p = 0; p < a; p++, n++) {
			let a = r < d ? r : d;
			r += t[n];
			let m = r < d ? r : d;
			if (a >= m) continue;
			let h = nt(e, a, m, u, f);
			it(u, Math.floor(h / l), l, o, s + p * i * c, c);
		}
	}
	function ot(e, t, n, r, i, a, o, s) {
		let c = t && t.data, l = o.length * r, u = l * (s ? 4 : 2), d = e.view.byteLength, f = Ue(i), p;
		ht(e, u);
		try {
			if (e.offset + u > d) throw Error("RLE row lengths exceed buffer length");
			p = s ? new Uint32Array(l) : new Uint16Array(l);
			let t = 0;
			if (s) for (let n = 0; n < l; n++) t += p[n] = C(e);
			else for (let n = 0; n < l; n++) t += p[n] = y(e);
			t > d - e.offset && h(e, "RLE data exceeds buffer length"), c && Ge(c, f);
		} catch (t) {
			throw gt(e, u), t;
		}
		let m = new Uint8Array(e.view.buffer, e.view.byteOffset, d), g = c && f > 1 ? new Uint8Array(n * f) : void 0, _ = e.offset;
		for (let e = 0, t = 0; e < o.length; e++, t += r) {
			let i = o[e] | 0, s = _;
			for (let e = 0; e < r; e++) _ += p[t + e];
			c && i >= 0 && i < a && (f === 1 ? rt(m, p, t, s, n, r, c, i, a) : at(m, p, t, s, n, r, c, i, a, f, g));
		}
		e.offset = _, gt(e, u);
	}
	function st(e, t, n, r = !0, i = !1) {
		let a = C(e);
		if (i) {
			if (a !== 0) throw Error("Sizes larger than 4GB are not supported");
			a = C(e);
		}
		if (a <= 0 && r) return;
		let o = e.offset + a;
		if (o > e.view.byteLength) throw Error("Section exceeds file size");
		let s = e.sectionEnd;
		e.sectionEnd = o;
		let c;
		try {
			c = n(() => o - e.offset);
		} finally {
			e.sectionEnd = s;
		}
		for (e.offset !== o && (e.offset > o ? h(e, "Exceeded section limits") : h(e, "Unread section data")); a % t;) a++, o++;
		return e.offset = o, c;
	}
	function ct(e, t, n = e.sectionEnd) {
		let r = e.view;
		if (n === void 0 || n >= r.byteLength) return t();
		let i = e.sectionEnd;
		e.view = new DataView(r.buffer, r.byteOffset, n), e.sectionEnd = n;
		try {
			return t();
		} finally {
			e.view = r, e.sectionEnd = i;
		}
	}
	function lt(e) {
		switch (y(e)) {
			case 0: {
				let t = y(e) / 257, n = y(e) / 257, r = y(e) / 257;
				return I(e, 2), {
					r: t,
					g: n,
					b: r
				};
			}
			case 1: {
				let t = y(e) / 65535, n = y(e) / 65535, r = y(e) / 65535;
				return I(e, 2), {
					h: t,
					s: n,
					b: r
				};
			}
			case 2: return {
				c: (65535 - y(e)) / 257,
				m: (65535 - y(e)) / 257,
				y: (65535 - y(e)) / 257,
				k: (65535 - y(e)) / 257
			};
			case 7: {
				let t = v(e) / 1e4, n = v(e), i = v(e), a = (0, r.normalizeLabAB)(n, 100), o = (0, r.normalizeLabAB)(i, 100);
				return I(e, 2), {
					l: t,
					a,
					b: o
				};
			}
			case 8: {
				let t = y(e) * 255 / 1e4;
				return I(e, 6), { k: t };
			}
			default: throw Error("Invalid color space");
		}
	}
	var ut = 3e4;
	function dt(e) {
		let t = e.view.getUint32(e.offset);
		for (; t % 4;) t++;
		let n = e.offset + 4 + t;
		try {
			return ft(e);
		} catch (t) {
			if (e.throwForMissingFeatures) throw t;
			e.logMissingFeatures && e.log(`Skipped pattern: ${t.message}`), e.offset = n;
			return;
		}
	}
	function ft(e) {
		let t = C(e);
		for (; t % 4;) t++;
		let n = e.offset + t;
		return ct(e, () => {
			let t = C(e);
			if (t !== 1) throw Error(`Invalid pattern version: ${t}`);
			let r = C(e), i = v(e), a = v(e);
			if (r !== 3 && r !== 1 && r !== 2 && r !== 4) throw Error(`Unsupported pattern color mode: ${r}`);
			let o = j(e), s = ee(e, 1), c = [];
			if (r === 2) {
				for (let t = 0; t < 256; t++) c.push({
					r: g(e),
					g: g(e),
					b: g(e)
				});
				e.view.getUint32(e.offset) !== 3 && I(e, 4);
			}
			let l = C(e);
			if (l !== 3) throw Error(`Invalid pattern VMAL version: ${l}`);
			C(e);
			let u = C(e), d = C(e), f = C(e), p = C(e), h = C(e), _ = p - d, b = f - u;
			if (_ < 0 || b < 0) throw Error("Invalid pattern bounds");
			if (_ > ut || b > ut) throw Error(`Pattern too large (${_}x${b})`);
			if (h > 64) throw Error(`Invalid pattern channel count: ${h}`);
			if (_ * b > (e.view.byteLength - e.offset) * 64) throw Error("Pattern data out of bounds");
			let x = r === 3 ? 3 : r === 4 ? 4 : 1, S = r === 4, w = S ? 4 : 3, T = [], E = 0;
			for (let t = 0, n = 0; t < h + 2 && e.offset + 4 <= e.view.byteLength; t++) {
				if (!C(e)) continue;
				let t = C(e);
				if (!t) continue;
				if (t < 23) throw Error("Invalid pattern channel length");
				let r = C(e), i = C(e), a = C(e), o = C(e), s = C(e), c = y(e), l = g(e);
				if (t - 23 > e.view.byteLength - e.offset) throw Error("Pattern channel data out of bounds");
				let m = O(e, t - 23), h = c === 8 || c === 16 || c === 32 ? c : r;
				if (h !== 8 && h !== 16 && h !== 32) throw Error(`Unsupported pattern pixel depth: ${h}`);
				if (i < u || a < d || o > f || s > p || o < i || s < a) throw Error("Pattern channel bounds outside of pattern bounds");
				let _ = n < x ? n : n === x ? w : -1;
				if (n++, _ === -1) continue;
				let v = s - a, b = o - i, S = h / 8 * v, D = S * b;
				if (l === 0) {
					if (m.byteLength < D) throw Error("Pattern channel data out of bounds");
				} else if (l === 1) {
					if (D > m.byteLength * 64) throw Error("Pattern channel data out of bounds");
					E = Math.max(E, D);
				} else throw Error("Invalid pattern compression mode");
				T.push({
					target: _,
					depth: h,
					compressionMode: l,
					cdata: m,
					ctop: i,
					cleft: a,
					w: v,
					h: b,
					rowBytes: S,
					channelSize: D
				});
			}
			let D = o.length * 2 + s.length, k = _ * b * 4, A = S ? _ * b * 5 : 0;
			ht(e, D + k + A + E), gt(e, D + k + A + E);
			let M = new Uint8Array(k);
			for (let e = 3; e < M.byteLength; e += 4) M[e] = 255;
			let te = S ? new Uint8Array(A).fill(255) : void 0;
			for (let { target: e, depth: t, compressionMode: n, cdata: i, ctop: a, cleft: o, w: s, h: l, rowBytes: f, channelSize: p } of T) {
				let h = i;
				n === 1 && (h = new Uint8Array(p), ot(m(i.buffer, i.byteOffset, i.byteLength), {
					data: h,
					width: f,
					height: l
				}, f, l, 8, 1, [0], !1)), t !== 8 && (h = pt(h, s * l, t));
				let g = o - d, v = a - u;
				if (te) mt(h, te, s, l, (g + v * _) * 5 + e, _ * 5, 5);
				else if (e === 3 || r === 3) mt(h, M, s, l, (g + v * _) * 4 + e, _ * 4, 4);
				else if (r === 2) {
					let e = /* @__PURE__ */ new Uint8Array(768);
					for (let t = 0; t < 256; t++) e[t * 3 + 0] = c[t].r, e[t * 3 + 1] = c[t].g, e[t * 3 + 2] = c[t].b;
					for (let t = 0; t < l; t++) for (let n = 0, r = t * s, i = (g + (t + v) * _) * 4; n < s; n++, r++, i += 4) {
						let t = h[r] * 3;
						M[i + 0] = e[t + 0], M[i + 1] = e[t + 1], M[i + 2] = e[t + 2];
					}
				} else for (let e = 0; e < l; e++) for (let t = 0, n = e * s, r = (g + (e + v) * _) * 4; t < s; t++, n++, r += 4) {
					let e = h[n];
					M[r + 0] = e, M[r + 1] = e, M[r + 2] = e;
				}
			}
			return te && Be({
				width: _,
				height: b,
				data: te
			}, {
				width: _,
				height: b,
				data: M
			}, !1), ht(e, D + k), e.offset = n, {
				id: s,
				name: o,
				x: i,
				y: a,
				bounds: {
					x: d,
					y: u,
					w: _,
					h: b
				},
				data: M
			};
		}, n);
	}
	function pt(e, t, n) {
		let r = new Uint8Array(t);
		if (n === 16) for (let n = 0; n < t; n++) r[n] = Math.round((e[n * 2] << 8 | e[n * 2 + 1]) / 257);
		else {
			let n = new DataView(e.buffer, e.byteOffset, e.byteLength);
			for (let e = 0; e < t; e++) {
				let t = n.getFloat32(e * 4, !1);
				r[e] = t > 0 ? t < 1 ? Math.round(t * 255) : 255 : 0;
			}
		}
		return r;
	}
	function mt(e, t, n, r, i, a, o) {
		for (let s = 0, c = 0; s < r; s++) for (let r = 0, l = i + s * a; r < n; r++, c++, l += o) t[l] = e[c];
	}
	e.NODE_COST = 64;
	function ht(e, t) {
		if (!(t >= 0)) throw Error("Invalid size");
		if (e.totalMemoryLimit !== void 0) {
			if (e.totalMemoryLimit < t) throw Error("Exceeded memory limit");
			e.totalMemoryLimit -= t;
		}
	}
	function gt(e, t) {
		e.totalMemoryLimit !== void 0 && (e.totalMemoryLimit += t);
	}
}), Ze = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.readEffects = l, e.writeEffects = d;
	var t = We(), n = Xe(), r = nt(), i = [
		void 0,
		"outer bevel",
		"inner bevel",
		"emboss",
		"pillow emboss",
		"stroke emboss"
	];
	function a(e) {
		return (0, n.checkSignature)(e, "8BIM"), t.toBlendMode[(0, n.readSignature)(e)] || "normal";
	}
	function o(e, n) {
		(0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, t.fromBlendMode[n] || "norm");
	}
	function s(e) {
		return (0, n.readUint8)(e) / 255;
	}
	function c(e, t) {
		(0, r.writeUint8)(e, Math.round(t * 255) | 0);
	}
	function l(e) {
		let t = (0, n.readUint16)(e);
		if (t !== 0) throw Error(`Invalid effects layer version: ${t}`);
		let r = (0, n.readUint16)(e), o = {};
		for (let t = 0; t < r; t++) {
			(0, n.checkSignature)(e, "8BIM");
			let t = (0, n.readSignature)(e);
			switch (t) {
				case "cmnS": {
					let t = (0, n.readUint32)(e), r = (0, n.readUint32)(e);
					if ((0, n.readUint8)(e), (0, n.skipBytes)(e, 2), t !== 7 || r !== 0) throw Error("Invalid effects common state");
					break;
				}
				case "dsdw":
				case "isdw": {
					let r = (0, n.readUint32)(e), i = (0, n.readUint32)(e);
					if (r !== 41 && r !== 51) throw Error(`Invalid shadow size: ${r}`);
					if (i !== 0 && i !== 2) throw Error(`Invalid shadow version: ${i}`);
					let c = (0, n.readFixedPoint32)(e);
					(0, n.readFixedPoint32)(e);
					let l = (0, n.readFixedPoint32)(e), u = (0, n.readFixedPoint32)(e), d = (0, n.readColor)(e), f = a(e), p = !!(0, n.readUint8)(e), m = !!(0, n.readUint8)(e), h = s(e);
					r >= 51 && (0, n.readColor)(e);
					let g = {
						size: {
							units: "Pixels",
							value: c
						},
						distance: {
							units: "Pixels",
							value: u
						},
						angle: l,
						color: d,
						blendMode: f,
						enabled: p,
						useGlobalLight: m,
						opacity: h
					};
					t === "dsdw" ? o.dropShadow = [g] : o.innerShadow = [g];
					break;
				}
				case "oglw": {
					let t = (0, n.readUint32)(e), r = (0, n.readUint32)(e);
					if (t !== 32 && t !== 42) throw Error(`Invalid outer glow size: ${t}`);
					if (r !== 0 && r !== 2) throw Error(`Invalid outer glow version: ${r}`);
					let i = (0, n.readFixedPoint32)(e);
					(0, n.readFixedPoint32)(e);
					let c = (0, n.readColor)(e), l = a(e), u = !!(0, n.readUint8)(e), d = s(e);
					t >= 42 && (0, n.readColor)(e), o.outerGlow = {
						size: {
							units: "Pixels",
							value: i
						},
						color: c,
						blendMode: l,
						enabled: u,
						opacity: d
					};
					break;
				}
				case "iglw": {
					let t = (0, n.readUint32)(e), r = (0, n.readUint32)(e);
					if (t !== 32 && t !== 43) throw Error(`Invalid inner glow size: ${t}`);
					if (r !== 0 && r !== 2) throw Error(`Invalid inner glow version: ${r}`);
					let i = (0, n.readFixedPoint32)(e);
					(0, n.readFixedPoint32)(e);
					let c = (0, n.readColor)(e), l = a(e), u = !!(0, n.readUint8)(e), d = s(e);
					t >= 43 && ((0, n.readUint8)(e), (0, n.readColor)(e)), o.innerGlow = {
						size: {
							units: "Pixels",
							value: i
						},
						color: c,
						blendMode: l,
						enabled: u,
						opacity: d
					};
					break;
				}
				case "bevl": {
					let t = (0, n.readUint32)(e), r = (0, n.readUint32)(e);
					if (t !== 58 && t !== 78) throw Error(`Invalid bevel size: ${t}`);
					if (r !== 0 && r !== 2) throw Error(`Invalid bevel version: ${r}`);
					let c = (0, n.readFixedPoint32)(e), l = (0, n.readFixedPoint32)(e), u = (0, n.readFixedPoint32)(e), d = a(e), f = a(e), p = (0, n.readColor)(e), m = (0, n.readColor)(e), h = i[(0, n.readUint8)(e)] || "inner bevel", g = s(e), _ = s(e), v = !!(0, n.readUint8)(e), y = !!(0, n.readUint8)(e), b = (0, n.readUint8)(e) ? "down" : "up";
					t >= 78 && ((0, n.readColor)(e), (0, n.readColor)(e)), o.bevel = {
						size: {
							units: "Pixels",
							value: u
						},
						angle: c,
						strength: l,
						highlightBlendMode: d,
						shadowBlendMode: f,
						highlightColor: p,
						shadowColor: m,
						style: h,
						highlightOpacity: g,
						shadowOpacity: _,
						enabled: v,
						useGlobalLight: y,
						direction: b
					};
					break;
				}
				case "sofi": {
					let t = (0, n.readUint32)(e), r = (0, n.readUint32)(e);
					if (t !== 34) throw Error(`Invalid effects solid fill info size: ${t}`);
					if (r !== 2) throw Error(`Invalid effects solid fill info version: ${r}`);
					let i = a(e), c = (0, n.readColor)(e), l = s(e), u = !!(0, n.readUint8)(e);
					(0, n.readColor)(e), o.solidFill = [{
						blendMode: i,
						color: c,
						opacity: l,
						enabled: u
					}];
					break;
				}
				default: throw Error(`Invalid effect type: '${t}'`);
			}
		}
		return o;
	}
	function u(e, t) {
		(0, r.writeUint32)(e, 51), (0, r.writeUint32)(e, 2), (0, r.writeFixedPoint32)(e, t.size && t.size.value || 0), (0, r.writeFixedPoint32)(e, 0), (0, r.writeFixedPoint32)(e, t.angle || 0), (0, r.writeFixedPoint32)(e, t.distance && t.distance.value || 0), (0, r.writeColor)(e, t.color), o(e, t.blendMode), (0, r.writeUint8)(e, +!!t.enabled), (0, r.writeUint8)(e, +!!t.useGlobalLight), c(e, t.opacity ?? 1), (0, r.writeColor)(e, t.color);
	}
	function d(e, t) {
		let n = t.dropShadow?.[0], a = t.innerShadow?.[0], s = t.outerGlow, l = t.innerGlow, d = t.bevel, f = t.solidFill?.[0], p = 1;
		if (n && p++, a && p++, s && p++, l && p++, d && p++, f && p++, (0, r.writeUint16)(e, 0), (0, r.writeUint16)(e, p), (0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "cmnS"), (0, r.writeUint32)(e, 7), (0, r.writeUint32)(e, 0), (0, r.writeUint8)(e, 1), (0, r.writeZeros)(e, 2), n && ((0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "dsdw"), u(e, n)), a && ((0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "isdw"), u(e, a)), s && ((0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "oglw"), (0, r.writeUint32)(e, 42), (0, r.writeUint32)(e, 2), (0, r.writeFixedPoint32)(e, s.size?.value || 0), (0, r.writeFixedPoint32)(e, 0), (0, r.writeColor)(e, s.color), o(e, s.blendMode), (0, r.writeUint8)(e, +!!s.enabled), c(e, s.opacity ?? 1), (0, r.writeColor)(e, s.color)), l && ((0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "iglw"), (0, r.writeUint32)(e, 43), (0, r.writeUint32)(e, 2), (0, r.writeFixedPoint32)(e, l.size?.value || 0), (0, r.writeFixedPoint32)(e, 0), (0, r.writeColor)(e, l.color), o(e, l.blendMode), (0, r.writeUint8)(e, +!!l.enabled), c(e, l.opacity ?? 1), (0, r.writeUint8)(e, 0), (0, r.writeColor)(e, l.color)), d) {
			(0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "bevl"), (0, r.writeUint32)(e, 78), (0, r.writeUint32)(e, 2), (0, r.writeFixedPoint32)(e, d.angle || 0), (0, r.writeFixedPoint32)(e, d.strength || 0), (0, r.writeFixedPoint32)(e, d.size?.value || 0), o(e, d.highlightBlendMode), o(e, d.shadowBlendMode), (0, r.writeColor)(e, d.highlightColor), (0, r.writeColor)(e, d.shadowColor);
			let t = i.indexOf(d.style);
			(0, r.writeUint8)(e, t <= 0 ? i.indexOf("inner bevel") : t), c(e, d.highlightOpacity ?? 1), c(e, d.shadowOpacity ?? 1), (0, r.writeUint8)(e, +!!d.enabled), (0, r.writeUint8)(e, +!!d.useGlobalLight), (0, r.writeUint8)(e, +(d.direction === "down")), (0, r.writeColor)(e, d.highlightColor), (0, r.writeColor)(e, d.shadowColor);
		}
		f && ((0, r.writeSignature)(e, "8BIM"), (0, r.writeSignature)(e, "sofi"), (0, r.writeUint32)(e, 34), (0, r.writeUint32)(e, 2), o(e, f.blendMode), (0, r.writeColor)(e, f.color), c(e, f.opacity ?? 1), (0, r.writeUint8)(e, +!!f.enabled), (0, r.writeColor)(e, f.color));
	}
}), Qe = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.decodeEngineData = D, e.decodeLegacyTextData = k, e.encodeEngineData = ee;
	var t = We(), n = {
		name: "MyriadPro-Regular",
		script: 0,
		type: 0,
		synthetic: 0
	}, r = {
		justification: "left",
		firstLineIndent: 0,
		startIndent: 0,
		endIndent: 0,
		spaceBefore: 0,
		spaceAfter: 0,
		autoHyphenate: !0,
		hyphenatedWordSize: 6,
		preHyphen: 2,
		postHyphen: 2,
		consecutiveHyphens: 8,
		zone: 36,
		wordSpacing: [
			.8,
			1,
			1.33
		],
		letterSpacing: [
			0,
			0,
			0
		],
		glyphSpacing: [
			1,
			1,
			1
		],
		autoLeading: 1.2,
		leadingType: 0,
		hanging: !1,
		burasagari: !1,
		kinsokuOrder: 0,
		everyLineComposer: !1
	}, i = {
		font: n,
		fontSize: 12,
		fauxBold: !1,
		fauxItalic: !1,
		autoLeading: !0,
		leading: 0,
		horizontalScale: 1,
		verticalScale: 1,
		tracking: 0,
		autoKerning: !0,
		kerning: 0,
		baselineShift: 0,
		fontCaps: 0,
		fontBaseline: 0,
		underline: !1,
		strikethrough: !1,
		ligatures: !0,
		dLigatures: !1,
		baselineDirection: 2,
		tsume: 0,
		styleRunAlignment: 2,
		language: 0,
		noBreak: !1,
		fillColor: {
			r: 0,
			g: 0,
			b: 0
		},
		strokeColor: {
			r: 0,
			g: 0,
			b: 0
		},
		fillFlag: !0,
		strokeFlag: !1,
		fillFirst: !0,
		yUnderline: 1,
		outlineWidth: 1,
		characterDirection: 0,
		hindiNumbers: !1,
		kashida: 1,
		diacriticPos: 2
	}, a = {
		isOn: !1,
		show: !1,
		size: 18,
		leading: 22,
		color: {
			r: 0,
			g: 0,
			b: 255
		},
		leadingFillColor: {
			r: 0,
			g: 0,
			b: 255
		},
		alignLineHeightToGridFlags: !1
	}, o = [
		"justification",
		"firstLineIndent",
		"startIndent",
		"endIndent",
		"spaceBefore",
		"spaceAfter",
		"autoHyphenate",
		"hyphenatedWordSize",
		"preHyphen",
		"postHyphen",
		"consecutiveHyphens",
		"zone",
		"wordSpacing",
		"letterSpacing",
		"glyphSpacing",
		"autoLeading",
		"leadingType",
		"hanging",
		"burasagari",
		"kinsokuOrder",
		"everyLineComposer"
	], s = /* @__PURE__ */ "font.fontSize.fauxBold.fauxItalic.autoLeading.leading.horizontalScale.verticalScale.tracking.autoKerning.kerning.baselineShift.fontCaps.fontBaseline.underline.strikethrough.ligatures.dLigatures.baselineDirection.tsume.styleRunAlignment.language.noBreak.fillColor.strokeColor.fillFlag.strokeFlag.fillFirst.yUnderline.outlineWidth.characterDirection.hindiNumbers.kashida.diacriticPos".split("."), c = [
		"none",
		"crisp",
		"strong",
		"smooth",
		"sharp",
		void 0,
		"platformLCD",
		"platform"
	], l = [
		"left",
		"right",
		"center",
		"justify-left",
		"justify-right",
		"justify-center",
		"justify-all"
	];
	function u(e) {
		return e.substring(0, 1).toUpperCase() + e.substring(1);
	}
	function d(e) {
		let t = e.Values;
		switch (e.Type) {
			case 0: return { k: t[1] * 255 };
			case 1: return t[0] === 1 ? {
				r: t[1] * 255,
				g: t[2] * 255,
				b: t[3] * 255
			} : {
				r: t[1] * 255,
				g: t[2] * 255,
				b: t[3] * 255,
				a: t[0] * 255
			};
			case 2: return {
				c: t[1] * 255,
				m: t[2] * 255,
				y: t[3] * 255,
				k: t[4] * 255
			};
			default: throw Error("Unknown color type in text layer");
		}
	}
	function f(e, n, r) {
		e = (0, t.clamp)(e || 0, 0, 1), n = (0, t.clamp)(n || 0, 0, 1), r = (0, t.clamp)(r || 0, 0, 1);
		let i = e * 6 % 6, a = Math.floor(i), o = i - a, s = r * (1 - n), c = r * (1 - n * o), l = r * (1 - n * (1 - o));
		switch (a) {
			case 0: return [
				r,
				l,
				s
			];
			case 1: return [
				c,
				r,
				s
			];
			case 2: return [
				s,
				r,
				l
			];
			case 3: return [
				s,
				c,
				r
			];
			case 4: return [
				l,
				s,
				r
			];
			default: return [
				r,
				s,
				c
			];
		}
	}
	function p(e) {
		if (e) {
			if ("r" in e) return {
				Type: 1,
				Values: [
					"a" in e ? e.a / 255 : 1,
					e.r / 255,
					e.g / 255,
					e.b / 255
				]
			};
			if ("fr" in e) return {
				Type: 1,
				Values: [
					1,
					(0, t.clamp)(e.fr || 0, 0, 1),
					(0, t.clamp)(e.fg || 0, 0, 1),
					(0, t.clamp)(e.fb || 0, 0, 1)
				]
			};
			if ("h" in e) {
				let [t, n, r] = f(e.h, e.s, e.b);
				return {
					Type: 1,
					Values: [
						1,
						t,
						n,
						r
					]
				};
			}
			if ("c" in e) return {
				Type: 2,
				Values: [
					1,
					e.c / 255,
					e.m / 255,
					e.y / 255,
					e.k / 255
				]
			};
			if ("l" in e) throw Error("LAB colors are not supported in text layers, use RGB, CMYK or grayscale color instead");
			if ("k" in e) return {
				Type: 0,
				Values: [1, e.k / 255]
			};
			throw Error("Invalid color type in text layer");
		}
		return {
			Type: 1,
			Values: [
				0,
				0,
				0,
				0
			]
		};
	}
	function m(e, t) {
		if (!e || !t || e.length !== t.length) return !1;
		for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
		return !0;
	}
	function h(e, t) {
		if (!e || !t) return !1;
		for (let n of Object.keys(e)) if (e[n] !== t[n]) return !1;
		for (let n of Object.keys(t)) if (e[n] !== t[n]) return !1;
		return !0;
	}
	function g(e, t) {
		for (let n = 0; n < e.length; n++) if (e[n].name === t.name && (e[n].synthetic || 0) === (t.synthetic || 0)) return n;
		return e.push(t), e.length - 1;
	}
	function _(e, t, n) {
		let r = {};
		for (let i of t) {
			let t = u(i);
			if (e[t] !== void 0) {
				if (i === "justification") r[i] = l[e[t] | 0] ?? "left";
				else if (i === "font") {
					let a = n[e[t] | 0];
					a && (r[i] = a);
				} else r[i] = i === "fillColor" || i === "strokeColor" ? d(e[t]) : e[t];
			}
		}
		return r;
	}
	function v(e, t, n) {
		let r = {};
		for (let i of t) {
			let t = u(i);
			e[i] !== void 0 && (r[t] = i === "justification" ? Math.max(0, l.indexOf(e[i] ?? "left")) : i === "font" ? g(n, e[i]) : i === "fillColor" || i === "strokeColor" ? p(e[i]) : e[i]);
		}
		return r;
	}
	function y(e, t) {
		return _(e, o, t);
	}
	function b(e, t) {
		return _(e, s, t);
	}
	function x(e, t) {
		return v(e, o, t);
	}
	function S(e, t) {
		return v(e, s, t);
	}
	function C(e, t, n) {
		if (t.length) {
			for (let r of n) {
				let n = t[0].style[r];
				if (n !== void 0) {
					let i = !1;
					i = Array.isArray(n) ? t.every((e) => m(e.style[r], n)) : typeof n == "object" ? t.every((e) => h(e.style[r], n)) : t.every((e) => e.style[r] === n), i && (e[r] = n);
				}
				if (e[r] !== void 0) for (let e of t) {
					let t = !1;
					t = Array.isArray(n) ? m(e.style[r], n) : typeof n == "object" ? h(e.style[r], n) : e.style[r] === n, t && delete e.style[r];
				}
			}
			t.every((e) => Object.keys(e.style).length === 0) && (t.length = 0);
		}
	}
	function w(e) {
		return !!e && "r" in e && e.r === 0 && e.g === 0 && e.b === 255;
	}
	function T(e, t) {
		try {
			return e ? d(e) : t;
		} catch {
			return t;
		}
	}
	function E(e) {
		if (!e || typeof e != "object") return;
		let t = {
			isOn: !!e.GridIsOn,
			show: !!e.ShowGrid,
			size: e.GridSize ?? a.size,
			leading: e.GridLeading ?? a.leading,
			color: T(e.GridColor, a.color),
			leadingFillColor: T(e.GridLeadingFillColor, a.leadingFillColor),
			alignLineHeightToGridFlags: !!e.AlignLineHeightToGridFlags
		};
		return !t.isOn && !t.show && t.size === a.size && t.leading === a.leading && !t.alignLineHeightToGridFlags && w(t.color) && w(t.leadingFillColor) ? void 0 : t;
	}
	function D(e) {
		let n = e.EngineDict, r = e.ResourceDict, i = r.FontSet.map((e) => ({
			name: e.Name,
			script: e.Script,
			type: e.FontType,
			synthetic: e.Synthetic
		})), a = n.Editor.Text.replace(/\r/g, "\n"), l = 0;
		/\n$/.test(a) && (a = a.substring(0, a.length - 1), a.length && (l = 1));
		let u = {
			text: a,
			antiAlias: (0, t.arrayItem)(c, n.AntiAlias) ?? "smooth",
			useFractionalGlyphWidths: !!n.UseFractionalGlyphWidths,
			superscriptSize: r.SuperscriptSize,
			superscriptPosition: r.SuperscriptPosition,
			subscriptSize: r.SubscriptSize,
			subscriptPosition: r.SubscriptPosition,
			smallCapSize: r.SmallCapSize
		}, d = n.Rendered?.Shapes?.Children?.[0]?.Cookie?.Photoshop;
		d && (u.shapeType = d.ShapeType === 1 ? "box" : "point", d.PointBase && (u.pointBase = d.PointBase), d.BoxBounds && (u.boxBounds = d.BoxBounds));
		let f = E(n.GridInfo);
		f && (u.gridInfo = f);
		let p = n.ParagraphRun;
		u.paragraphStyle = {}, u.paragraphStyleRuns = [];
		for (let e = 0; e < p.RunArray.length; e++) {
			let t = p.RunArray[e], n = p.RunLengthArray[e], r = y(t.ParagraphSheet.Properties, i);
			u.paragraphStyleRuns.push({
				length: n,
				style: r
			});
		}
		for (let e = l; u.paragraphStyleRuns.length && e > 0; e--) --u.paragraphStyleRuns[u.paragraphStyleRuns.length - 1].length === 0 && u.paragraphStyleRuns.length === 1 && u.paragraphStyleRuns.pop();
		C(u.paragraphStyle, u.paragraphStyleRuns, o), u.paragraphStyleRuns.length || delete u.paragraphStyleRuns;
		let m = n.StyleRun, h = Array.isArray(r.StyleSheetSet) ? r.StyleSheetSet : [], g = (0, t.arrayItem)(h, r.TheNormalStyleSheet ?? 0)?.StyleSheetData, _ = (0, t.arrayItem)(i, g?.Font) ?? i[0];
		u.style = {}, u.styleRuns = [];
		for (let e = 0; e < m.RunArray.length; e++) {
			let t = m.RunLengthArray[e], n = b(m.RunArray[e].StyleSheet.StyleSheetData, i);
			!n.font && _ && (n.font = _), u.styleRuns.push({
				length: t,
				style: n
			});
		}
		for (let e = l; u.styleRuns.length && e > 0; e--) --u.styleRuns[u.styleRuns.length - 1].length === 0 && u.styleRuns.pop();
		return C(u.style, u.styleRuns, s), u.styleRuns.length || delete u.styleRuns, u;
	}
	var O = (e) => e / 65536;
	function k(e) {
		let t = [], n = "";
		for (let r of e.lines) for (let { code: e, style: i } of r.chars) {
			n += String.fromCharCode(e);
			let r = t[t.length - 1];
			r && r.mark === i ? r.length++ : t.push({
				length: 1,
				mark: i
			});
		}
		n.endsWith("\r") && (n = n.slice(0, -1), --t[t.length - 1].length === 0 && t.pop());
		let r = t.map(({ length: t, mark: n }) => {
			let r = e.styles.find((e) => e.mark === n) ?? e.styles[0], i = r && (e.faces.find((e) => e.mark === r.faceMark) ?? e.faces[0]), a = {};
			return i && (a.font = {
				name: i.name,
				script: i.script
			}), r && (a.fontSize = O(r.size), a.autoLeading = r.leading === 0, r.leading && (a.leading = O(r.leading)), a.tracking = Math.round(O(r.tracking) * 1e3), a.autoKerning = r.autoKerning, a.kerning = Math.round(O(r.kerning) * 1e3), a.baselineShift = O(r.baselineShift)), a.fillColor = e.color, {
				length: t,
				style: a
			};
		}), i = {
			text: n.replace(/\r/g, "\n"),
			transform: e.transform,
			antiAlias: e.antiAlias ? "smooth" : "none",
			orientation: e.lines[0]?.orientation === 1 ? "vertical" : "horizontal",
			paragraphStyle: { justification: l[(e.lines[0]?.alignment ?? 0) | 0] ?? "left" },
			style: {},
			styleRuns: r
		};
		return C(i.style, i.styleRuns, s), i.styleRuns.length || delete i.styleRuns, i;
	}
	function A(e, t) {
		if (!e || !t.length) return e;
		let n = 0, r = 0;
		return e.map((e) => {
			let i = Math.max(0, e.length || 0), a = n + i, o = 0;
			for (; r < t.length && t[r] < a;) t[r] >= n && o++, r++;
			return n = a, Object.assign(Object.assign({}, e), { length: i - o });
		});
	}
	function ee(e) {
		var t;
		let o = e.text || "", s = [];
		for (let e = 0; e < o.length - 1; e++) o.charCodeAt(e) === 13 && o.charCodeAt(e + 1) === 10 && s.push(e);
		let l = `${o.replace(/\r?\n/g, "\r")}\r`, u = [{
			name: "AdobeInvisFont",
			script: 0,
			type: 0,
			synthetic: 0
		}], d = e.style?.font || (e.styleRuns?.find((e) => e.style.font))?.style.font || n, f = [], m = [], h = A(e.paragraphStyleRuns, s);
		if (h && h.length) {
			let t = l.length;
			for (let n of h) {
				let i = Math.min(n.length, t);
				t -= i, t === 1 && n === h[h.length - 1] && (i++, t--), i && (m.push(i), f.push({
					ParagraphSheet: {
						DefaultStyleSheet: 0,
						Properties: x(Object.assign(Object.assign(Object.assign({}, r), e.paragraphStyle), n.style), u)
					},
					Adjustments: {
						Axis: [
							1,
							0,
							1
						],
						XY: [0, 0]
					}
				}));
			}
			t && (m.push(t), f.push({
				ParagraphSheet: {
					DefaultStyleSheet: 0,
					Properties: x(Object.assign(Object.assign({}, r), e.paragraphStyle), u)
				},
				Adjustments: {
					Axis: [
						1,
						0,
						1
					],
					XY: [0, 0]
				}
			}));
		} else for (let t = 0, n = 0; t < l.length; t++) {
			let i = l.charCodeAt(t);
			(i === 13 || i === 3) && (m.push(t - n + 1), f.push({
				ParagraphSheet: {
					DefaultStyleSheet: 0,
					Properties: x(Object.assign(Object.assign({}, r), e.paragraphStyle), u)
				},
				Adjustments: {
					Axis: [
						1,
						0,
						1
					],
					XY: [0, 0]
				}
			}), n = t + 1);
		}
		let g = S(Object.assign(Object.assign({}, i), { font: d }), u), _ = (t = e.styleRuns) != null && t.length ? A(e.styleRuns, s) : [{
			length: l.length,
			style: e.style || {}
		}], v = [], y = [], b = l.length;
		for (let t of _) {
			let n = Math.min(t.length, b);
			b -= n, n && (b === 1 && t === _[_.length - 1] && (n++, b--), y.push(n), v.push({ StyleSheet: { StyleSheetData: S(Object.assign(Object.assign({
				kerning: 0,
				autoKerning: !0,
				fillColor: {
					r: 0,
					g: 0,
					b: 0
				}
			}, e.style), t.style), u) } }));
		}
		b && (y.push(b), v.push({ StyleSheet: { StyleSheetData: S(Object.assign({
			kerning: 0,
			autoKerning: !0,
			fillColor: {
				r: 0,
				g: 0,
				b: 0
			}
		}, e.style), u) } }));
		let C = Object.assign(Object.assign({}, a), e.gridInfo), w = c.indexOf(e.antiAlias ?? "sharp"), T = e.orientation === "vertical" ? 2 : 0, E = +(e.orientation === "vertical"), D = +(e.shapeType === "box"), O = { ShapeType: D };
		D === 0 ? O.PointBase = e.pointBase || [0, 0] : O.BoxBounds = e.boxBounds || [
			0,
			0,
			0,
			0
		], O.Base = {
			ShapeType: D,
			TransformPoint0: [1, 0],
			TransformPoint1: [0, 1],
			TransformPoint2: [0, 0]
		};
		let k = {
			KinsokuSet: [{
				Name: "PhotoshopKinsokuHard",
				NoStart: "、。，．・：；？！ー―’”）〕］｝〉》」』】ヽヾゝゞ々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ゛゜?!)]},.:;℃℉¢％‰",
				NoEnd: "‘“（〔［｛〈《「『【([{￥＄£＠§〒＃",
				Keep: "―‥",
				Hanging: "、。.,"
			}, {
				Name: "PhotoshopKinsokuSoft",
				NoStart: "、。，．・：；？！’”）〕］｝〉》」』】ヽヾゝゞ々",
				NoEnd: "‘“（〔［｛〈《「『【",
				Keep: "―‥",
				Hanging: "、。.,"
			}],
			MojiKumiSet: [
				{ InternalName: "Photoshop6MojiKumiSet1" },
				{ InternalName: "Photoshop6MojiKumiSet2" },
				{ InternalName: "Photoshop6MojiKumiSet3" },
				{ InternalName: "Photoshop6MojiKumiSet4" }
			],
			TheNormalStyleSheet: 0,
			TheNormalParagraphSheet: 0,
			ParagraphSheetSet: [{
				Name: "Normal RGB",
				DefaultStyleSheet: 0,
				Properties: x(Object.assign(Object.assign({}, r), e.paragraphStyle), u)
			}],
			StyleSheetSet: [{
				Name: "Normal RGB",
				StyleSheetData: g
			}],
			FontSet: u.map((e) => ({
				Name: e.name,
				Script: e.script || 0,
				FontType: e.type || 0,
				Synthetic: e.synthetic || 0
			})),
			SuperscriptSize: e.superscriptSize ?? .583,
			SuperscriptPosition: e.superscriptPosition ?? .333,
			SubscriptSize: e.subscriptSize ?? .583,
			SubscriptPosition: e.subscriptPosition ?? .333,
			SmallCapSize: e.smallCapSize ?? .7
		};
		return {
			EngineDict: {
				Editor: { Text: l },
				ParagraphRun: {
					DefaultRunData: {
						ParagraphSheet: {
							DefaultStyleSheet: 0,
							Properties: {}
						},
						Adjustments: {
							Axis: [
								1,
								0,
								1
							],
							XY: [0, 0]
						}
					},
					RunArray: f,
					RunLengthArray: m,
					IsJoinable: 1
				},
				StyleRun: {
					DefaultRunData: { StyleSheet: { StyleSheetData: {} } },
					RunArray: v,
					RunLengthArray: y,
					IsJoinable: 2
				},
				GridInfo: {
					GridIsOn: !!C.isOn,
					ShowGrid: !!C.show,
					GridSize: C.size ?? 18,
					GridLeading: C.leading ?? 22,
					GridColor: p(C.color),
					GridLeadingFillColor: p(C.leadingFillColor),
					AlignLineHeightToGridFlags: !!C.alignLineHeightToGridFlags
				},
				AntiAlias: w === -1 ? c.indexOf("sharp") : w,
				UseFractionalGlyphWidths: e.useFractionalGlyphWidths ?? !0,
				Rendered: {
					Version: 1,
					Shapes: {
						WritingDirection: T,
						Children: [{
							ShapeType: D,
							Procession: E,
							Lines: {
								WritingDirection: T,
								Children: []
							},
							Cookie: { Photoshop: O }
						}]
					}
				}
			},
			ResourceDict: Object.assign({}, k),
			DocumentResources: Object.assign({}, k)
		};
	}
}), $e = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.decodeEngineData2 = d;
	var t = qe(), n = { 0: {
		uproot: !0,
		children: {
			0: { name: "Type" },
			1: { name: "Values" }
		}
	} }, r = {
		0: { name: "Font" },
		1: { name: "FontSize" },
		2: { name: "FauxBold" },
		3: { name: "FauxItalic" },
		4: { name: "AutoLeading" },
		5: { name: "Leading" },
		6: { name: "HorizontalScale" },
		7: { name: "VerticalScale" },
		8: { name: "Tracking" },
		9: { name: "BaselineShift" },
		11: { name: "Kerning?" },
		12: { name: "FontCaps" },
		13: { name: "FontBaseline" },
		15: { name: "Strikethrough?" },
		16: { name: "Underline?" },
		18: { name: "Ligatures" },
		19: { name: "DLigatures" },
		23: { name: "Fractions" },
		24: { name: "Ordinals" },
		28: { name: "StylisticAlternates" },
		30: { name: "OldStyle?" },
		35: { name: "BaselineDirection" },
		38: { name: "Language" },
		52: { name: "NoBreak" },
		53: {
			name: "FillColor",
			children: n
		},
		54: {
			name: "StrokeColor",
			children: n
		},
		55: { children: { 99: { uproot: !0 } } },
		79: { children: n }
	}, i = {
		0: { name: "Justification" },
		1: { name: "FirstLineIndent" },
		2: { name: "StartIndent" },
		3: { name: "EndIndent" },
		4: { name: "SpaceBefore" },
		5: { name: "SpaceAfter" },
		7: { name: "AutoLeading" },
		9: { name: "AutoHyphenate" },
		10: { name: "HyphenatedWordSize" },
		11: { name: "PreHyphen" },
		12: { name: "PostHyphen" },
		13: { name: "ConsecutiveHyphens?" },
		14: { name: "Zone" },
		15: { name: "HypenateCapitalizedWords" },
		17: { name: "WordSpacing" },
		18: { name: "LetterSpacing" },
		19: { name: "GlyphSpacing" },
		32: {
			name: "StyleSheet",
			children: r
		}
	}, a = {
		name: "StyleSheetData",
		children: r
	}, o = {
		0: {
			name: "ResourceDict",
			children: {
				1: {
					name: "FontSet",
					children: { 0: {
						uproot: !0,
						children: { 0: {
							uproot: !0,
							children: { 0: {
								uproot: !0,
								children: {
									0: { name: "Name" },
									2: { name: "FontType" }
								}
							} }
						} }
					} }
				},
				2: {
					name: "2",
					children: {}
				},
				3: {
					name: "MojiKumiSet",
					children: { 0: {
						uproot: !0,
						children: { 0: {
							uproot: !0,
							children: { 0: { name: "InternalName" } }
						} }
					} }
				},
				4: {
					name: "KinsokuSet",
					children: { 0: {
						uproot: !0,
						children: { 0: {
							uproot: !0,
							children: {
								0: { name: "Name" },
								5: {
									uproot: !0,
									children: {
										0: { name: "NoStart" },
										1: { name: "NoEnd" },
										2: { name: "Keep" },
										3: { name: "Hanging" },
										4: { name: "Name" }
									}
								}
							}
						} }
					} }
				},
				5: {
					name: "StyleSheetSet",
					children: { 0: {
						uproot: !0,
						children: { 0: {
							uproot: !0,
							children: {
								0: { name: "Name" },
								6: a
							}
						} }
					} }
				},
				6: {
					name: "ParagraphSheetSet",
					children: { 0: {
						uproot: !0,
						children: { 0: {
							uproot: !0,
							children: {
								0: { name: "Name" },
								5: {
									name: "Properties",
									children: i
								},
								6: { name: "DefaultStyleSheet" }
							}
						} }
					} }
				},
				8: {
					name: "TextFrameSet",
					children: { 0: {
						uproot: !0,
						children: { 0: {
							name: "path",
							children: {
								0: { name: "name" },
								1: {
									name: "bezierCurve",
									children: { 0: { name: "controlPoints" } }
								},
								2: {
									name: "data",
									children: {
										0: { name: "type" },
										1: { name: "orientation" },
										2: { name: "frameMatrix" },
										4: { name: "4" },
										6: { name: "textRange" },
										7: { name: "rowGutter" },
										8: { name: "columnGutter" },
										9: { name: "9" },
										10: {
											name: "baselineAlignment",
											children: {
												0: { name: "flag" },
												1: { name: "min" }
											}
										},
										11: {
											name: "pathData",
											children: {
												1: { name: "1" },
												0: { name: "reversed" },
												2: { name: "2" },
												3: { name: "3" },
												4: { name: "spacing" },
												5: { name: "5" },
												6: { name: "6" },
												7: { name: "7" },
												18: { name: "18" }
											}
										},
										12: { name: "12" },
										13: { name: "13" }
									}
								},
								3: { name: "3" },
								97: { name: "uuid" }
							}
						} }
					} }
				},
				9: {
					name: "Predefined",
					children: {
						0: { children: { 0: { uproot: !0 } } },
						1: { children: { 0: { uproot: !0 } } }
					}
				}
			}
		},
		1: {
			name: "EngineDict",
			children: {
				0: {
					name: "0",
					children: {
						3: { name: "SuperscriptSize" },
						4: { name: "SuperscriptPosition" },
						5: { name: "SubscriptSize" },
						6: { name: "SubscriptPosition" },
						7: { name: "SmallCapSize" },
						8: { name: "UseFractionalGlyphWidths" },
						15: { children: { 0: { uproot: !0 } } }
					}
				},
				1: {
					name: "Editors?",
					children: {
						0: {
							name: "Editor",
							children: {
								0: { name: "Text" },
								5: {
									name: "ParagraphRun",
									children: { 0: {
										name: "RunArray",
										children: {
											0: {
												name: "ParagraphSheet",
												children: { 0: {
													uproot: !0,
													children: {
														0: { name: "0" },
														5: {
															name: "5",
															children: i
														},
														6: { name: "6" }
													}
												} }
											},
											1: { name: "RunLength" }
										}
									} }
								},
								6: {
									name: "StyleRun",
									children: { 0: {
										name: "RunArray",
										children: {
											0: {
												name: "StyleSheet",
												children: { 0: {
													uproot: !0,
													children: { 6: a }
												} }
											},
											1: { name: "RunLength" }
										}
									} }
								}
							}
						},
						1: { name: "FontVectorData ???" }
					}
				},
				2: {
					name: "StyleSheet",
					children: r
				},
				3: {
					name: "ParagraphSheet",
					children: i
				}
			}
		}
	}, s = 256;
	function c(e, t) {
		return Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
	}
	function l(e, n, r) {
		if (r > s) throw Error(`Engine data is nested too deeply (more than ${s} levels)`);
		if (e == null) return e;
		if (Array.isArray(e)) return e.map((e) => l(e, n, r + 1));
		if (typeof e != "object") return e;
		let i = Object.keys(e), a = i.find((e) => e !== "99" && c(n, e)?.uproot), o;
		if (a !== void 0) {
			if (o = l(e[a], c(n, a).children ?? {}, r + 1), typeof o != "object" || !o || (e[99] && (o._type = e[99]), Array.isArray(o))) return o;
		} else o = {};
		for (let s of i) {
			if (s === a) continue;
			let i = c(n, s);
			if (s === "99") a === void 0 && (o._type = e[s]);
			else {
				let n = i?.name || s;
				a !== void 0 && n in o || (0, t.setProperty)(o, n, l(e[s], i?.children ?? {}, r + 1));
			}
		}
		return o;
	}
	function u() {
		return {
			FontSet: [],
			StyleSheetSet: [],
			ParagraphSheetSet: []
		};
	}
	function d(e) {
		let t = l(e, o, 0);
		return !t || typeof t != "object" || Array.isArray(t) ? {
			ResourceDict: u(),
			EngineDict: {}
		} : (t.ResourceDict && typeof t.ResourceDict == "object" || (t.ResourceDict = u()), t);
	}
}), et = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.parseSmartFilter = ae, e.serializeSmartFilter = oe;
	var t = We(), n = Je();
	function r(e) {
		return e.charCodeAt(0) << 24 | e.charCodeAt(1) << 16 | e.charCodeAt(2) << 8 | e.charCodeAt(3);
	}
	function i(e) {
		return e > 0xffffff;
	}
	function a(e, t) {
		let n = {};
		for (let [r, i, a] of t) e[r] !== void 0 && (n[i] = a ? a.parse(e[r]) : e[r]);
		return n;
	}
	function o(e, t) {
		let n = {};
		for (let [r, i, a] of t) e[i] !== void 0 && (n[r] = a ? a.serialize(e[i]) : e[i]);
		return n;
	}
	function s(e, t, n) {
		return {
			parse: (e) => a(e, n),
			serialize: (r) => Object.assign({
				_name: e,
				_classID: t
			}, o(r, n))
		};
	}
	function c(e) {
		let t = () => typeof e == "function" ? e() : e;
		return {
			parse: (e) => t().decode(e),
			serialize: (e) => t().encode(e)
		};
	}
	function l(e) {
		return {
			units: "Percent",
			value: e
		};
	}
	var u = {
		parse: (e) => (0, n.parseColor)(e),
		serialize: (e) => (0, n.serializeColor)(e)
	}, d = {
		parse: (e) => (0, n.parseGradient)(e),
		serialize: (e) => Object.assign({
			_name: "Gradient",
			_classID: "Grdn"
		}, (0, n.serializeGradient)(e))
	}, f = {
		parse: (e) => e.value / 100,
		serialize: (e) => l(+(e * 100).toPrecision(15))
	}, p = [
		"presetKind",
		"presetKind",
		c(() => n.presetKindType)
	];
	function m(e, t, n, r, i) {
		return {
			type: e,
			filterID: t,
			name: n,
			classID: r,
			parse: (e) => a(e, i),
			serialize: (e) => o(e, i)
		};
	}
	var h = [
		"reds",
		"yellows",
		"greens",
		"cyans",
		"blues",
		"magentas"
	];
	function g(e) {
		let t = a(e, [p, ["Clrz", "colorize"]]);
		for (let n of e.Adjs || []) {
			let r = {
				hue: n["H   "] ?? 0,
				saturation: n.Strt ?? 0,
				lightness: n.Lght ?? 0
			};
			n.LclR === void 0 ? t[e.Clrz ? "colorization" : "master"] = r : n.LclR >= 1 && n.LclR <= h.length && (t[h[n.LclR - 1]] = Object.assign({
				a: n.BgnR ?? 0,
				b: n.BgnS ?? 0,
				c: n.EndS ?? 0,
				d: n.EndR ?? 0
			}, r));
		}
		return t;
	}
	function _(e) {
		let t = [];
		function n(e, n) {
			e && t.push(Object.assign(Object.assign({
				_name: "",
				_classID: "Hst2"
			}, n), {
				"H   ": e.hue ?? 0,
				Strt: e.saturation ?? 0,
				Lght: e.lightness ?? 0
			}));
		}
		return n(e.colorize ? e.colorization : e.master, {}), h.forEach((t, r) => {
			let i = e[t];
			i && n(i, {
				LclR: r + 1,
				BgnR: i.a ?? 0,
				BgnS: i.b ?? 0,
				EndS: i.c ?? 0,
				EndR: i.d ?? 0
			});
		}), Object.assign(Object.assign({}, o(e, [p, ["Clrz", "colorize"]])), t.length ? { Adjs: t } : {});
	}
	var v = {
		parse: (e) => ({
			cyanRed: e[0] ?? 0,
			magentaGreen: e[1] ?? 0,
			yellowBlue: e[2] ?? 0
		}),
		serialize: (e) => [
			e.cyanRed ?? 0,
			e.magentaGreen ?? 0,
			e.yellowBlue ?? 0
		]
	};
	function y(e, t) {
		let n = {};
		for (let [r, i] of t) n[i] = e[r]?.value ?? 0;
		return n;
	}
	function b(e, t) {
		let n = {};
		for (let [r, i] of t) e[i] && (n[r] = l(e[i]));
		return n;
	}
	var x = [
		["Rd  ", "red"],
		["Grn ", "green"],
		["Bl  ", "blue"],
		["Cnst", "constant"]
	], S = {
		parse: (e) => y(e, x),
		serialize: (e) => Object.assign({
			_name: "",
			_classID: "ChMx"
		}, b(e, x))
	}, C = (0, t.createEnum)("CrcM", "relative", {
		relative: "Rltv",
		absolute: "Absl"
	}), w = [p, [
		"Mthd",
		"mode",
		c(() => C)
	]], T = [
		["Cyn ", "c"],
		["Mgnt", "m"],
		["Ylw ", "y"],
		["Blck", "k"]
	], E = {
		"Clrs.Rds ": "reds",
		"Clrs.Ylws": "yellows",
		"Clrs.Grns": "greens",
		"Clrs.Cyns": "cyans",
		"Clrs.Bls ": "blues",
		"Clrs.Mgnt": "magentas",
		"Clrs.Whts": "whites",
		"Clrs.Ntrl": "neutrals",
		"Clrs.Blks": "blacks"
	};
	function D(e) {
		let n = a(e, w);
		for (let r of e.ClrC || []) {
			let e = (0, t.ownValue)(E, r.Clrs);
			e && (n[e] = y(r, T));
		}
		return n;
	}
	function O(e) {
		let t = Object.keys(E).filter((t) => e[E[t]]).map((t) => Object.assign({
			_name: "",
			_classID: "ClrC",
			Clrs: t
		}, b(e[E[t]], T)));
		return Object.assign(Object.assign({}, o(e, w)), t.length ? { ClrC: t } : {});
	}
	var k = s("Parameters", "adaptCorrectTones", [
		[
			"Amnt",
			"amount",
			f
		],
		[
			"Wdth",
			"tonalWidth",
			f
		],
		["Rds ", "radius"]
	]), A = [
		"bottom",
		"bottom left",
		"left",
		"top left",
		"top",
		"top right",
		"right",
		"bottom right"
	], ee = [
		"Bt",
		"BL",
		"Lf",
		"TL",
		"Tp",
		"TR",
		"Rg",
		"BR"
	];
	function j(e, n, r) {
		let i = {};
		return A.forEach((e, t) => i[e] = n + ee[t]), c((0, t.createEnum)(e, r, i));
	}
	var M = [
		["BckL", "backgroundLevel"],
		["Blnc", "balance"],
		["BlcI", "blackIntensity"],
		["BlcL", "foregroundLevel"],
		["BrdT", "borderThickness"],
		["Brgh", "brightness"],
		["BrsD", "brushDetail"],
		["BrsS", "brushSize"],
		[
			"BrsT",
			"brushType",
			c((0, t.createEnum)("BrsT", "simple", {
				simple: "BrSm",
				"light rough": "BrsL",
				"dark rough": "BrDR",
				"wide sharp": "BrsW",
				"wide blurry": "BrbW",
				sparkle: "BrSp"
			}))
		],
		["ClSz", "cellSize"],
		["ChlA", "chalkArea"],
		["ChAm", "charcoalThickness"],
		["ChrA", "charcoalArea"],
		["ClrA", "clearAmount"],
		[
			"Clr ",
			"color",
			u
		],
		["Cntr", "contrast"],
		["CrcB", "crackBrightness"],
		["CrcD", "crackDepth"],
		["CrcS", "crackSpacing"],
		["DrkI", "darkIntensity"],
		["Drkn", "darkness"],
		["Dfnt", "definition"],
		["Dnst", "density"],
		["Dtl ", "detail"],
		["DrcB", "directionBalance"],
		["Dstr", "distortion"],
		["EdgB", "edgeBrightness"],
		["EdgF", "edgeFidelity"],
		["EdgI", "edgeIntensity"],
		["EdgS", "edgeSimplicity"],
		["EdgT", "edgeThickness"],
		["EdgW", "edgeWidth"],
		["FbrL", "fiberLength"],
		["FrgL", "foregroundLevel"],
		["GlwA", "glowAmount"],
		["Grn ", "grain"],
		["Grns", "graininess"],
		[
			"Grnt",
			"grainType",
			c((0, t.createEnum)("Grnt", "regular", {
				regular: "GrnR",
				soft: "GrSf",
				sprinkles: "GrSr",
				clumped: "GrnC",
				contrasty: "GrCn",
				enlarged: "GrnE",
				stippled: "GrSt",
				horizontal: "GrnH",
				vertical: "GrnV",
				speckle: "GrSp"
			}))
		],
		["GrtW", "groutWidth"],
		["HlSz", "size"],
		["HghA", "highlightArea"],
		["HghS", "highlightStrength"],
		["ImgB", "imageBalance"],
		["Intn", "intensity"],
		["InvT", "invertTexture"],
		["LgDr", "lightDarkBalance"],
		[
			"LghD",
			"lightDirection",
			j("LghD", "LD", "bottom")
		],
		[
			"LghP",
			"lightDirection",
			j("LghP", "LP", "top")
		],
		["LghG", "lightenGrout"],
		["LghI", "lightIntensity"],
		["NmbL", "levels"],
		["PprB", "paperBrightness"],
		["Pncl", "pencilWidth"],
		["Pstr", "posterization"],
		["Rlf ", "relief"],
		["RplM", "rippleMagnitude"],
		["RplS", "rippleSize"],
		["Scln", "scaling"],
		[
			"ScrT",
			"patternType",
			c((0, t.createEnum)("ScrT", "dot", {
				circle: "ScrC",
				dot: "ScrD",
				line: "ScrL"
			}))
		],
		["ShdI", "shadowIntensity"],
		["Shrp", "sharpness"],
		["Sz  ", "size"],
		["Smth", "smoothness"],
		["Sftn", "softness"],
		["SprR", "sprayRadius"],
		["SqrS", "squareSize"],
		["Strg", "strength"],
		["StDt", "strokeDetail"],
		[
			"SDir",
			"strokeDirection",
			c((0, t.createEnum)("StrD", "right diagonal", {
				"right diagonal": "SDRD",
				horizontal: "SDHz",
				"left diagonal": "SDLD",
				vertical: "SDVt"
			}))
		],
		["StrL", "strokeLength"],
		["StrP", "strokePressure"],
		["StrS", "strokeSize"],
		["StrW", "strokeWidth"],
		["Txtr", "texture"],
		["TxtC", "textureCoverage"],
		["TlSz", "tileSize"],
		["WhtI", "whiteIntensity"],
		["WhtL", "backgroundLevel"]
	], te = (0, t.createEnum)("TxtT", "canvas", {
		brick: "TxBr",
		burlap: "TxBu",
		canvas: "TxCa",
		sandstone: "TxSt",
		blocks: "TxBl",
		frosted: "TxFr",
		"tiny lens": "TxTL"
	}), ne = {};
	for (let e of M) ne[e[0]] = e;
	var N = {
		AccE: [
			"accented edges",
			"EdgW",
			"EdgB",
			"Smth"
		],
		AngS: [
			"angled strokes",
			"DrcB",
			"StrL",
			"Shrp"
		],
		BsRl: [
			"bas relief",
			"Dtl ",
			"Smth",
			"LghD"
		],
		ChlC: [
			"chalk & charcoal",
			"ChrA",
			"ChlA",
			"StrP"
		],
		Chrc: [
			"charcoal",
			"ChAm",
			"Dtl ",
			"LgDr"
		],
		Chrm: [
			"chrome",
			"Dtl ",
			"Smth"
		],
		ClrP: [
			"colored pencil",
			"Pncl",
			"StrP",
			"PprB"
		],
		CntC: [
			"conte crayon",
			"FrgL",
			"BckL",
			"TxtT",
			"Scln",
			"Rlf ",
			"LghD",
			"InvT"
		],
		Crql: [
			"craquelure",
			"CrcS",
			"CrcD",
			"CrcB"
		],
		Crsh: [
			"crosshatch",
			"StrL",
			"Shrp",
			"Strg"
		],
		"Ct  ": [
			"cutout",
			"NmbL",
			"EdgS",
			"EdgF"
		],
		DrkS: [
			"dark strokes",
			"Blnc",
			"BlcI",
			"WhtI"
		],
		DfsG: [
			"diffuse glow",
			"Grns",
			"GlwA",
			"ClrA"
		],
		DryB: [
			"dry brush",
			"BrsS",
			"BrsD",
			"Txtr"
		],
		FlmG: [
			"film grain",
			"Grn ",
			"HghA",
			"Intn"
		],
		Frsc: [
			"fresco",
			"BrsS",
			"BrsD",
			"Txtr"
		],
		"Gls ": [
			"glass",
			"Dstr",
			"Smth",
			"TxtT",
			"Scln",
			"InvT"
		],
		GlwE: [
			"glowing edges",
			"EdgW",
			"EdgB",
			"Smth"
		],
		"Grn ": [
			"grain",
			"Intn",
			"Cntr",
			"Grnt"
		],
		GraP: [
			"graphic pen",
			"StrL",
			"LgDr",
			"SDir"
		],
		HlfS: [
			"halftone pattern",
			"HlSz",
			"Cntr",
			"ScrT"
		],
		InkO: [
			"ink outlines",
			"StrL",
			"DrkI",
			"LghI"
		],
		MscT: [
			"mosaic tiles",
			"TlSz",
			"GrtW",
			"LghG"
		],
		NGlw: [
			"neon glow",
			"Sz  ",
			"Brgh",
			"Clr "
		],
		NtPr: [
			"note paper",
			"ImgB",
			"Grns",
			"Rlf "
		],
		OcnR: [
			"ocean ripple",
			"RplS",
			"RplM"
		],
		PntD: [
			"paint daubs",
			"Sz  ",
			"Shrp",
			"BrsT"
		],
		PltK: [
			"palette knife",
			"StrS",
			"StDt",
			"Sftn"
		],
		Ptch: [
			"patchwork",
			"SqrS",
			"Rlf "
		],
		Phtc: [
			"photocopy",
			"Dtl ",
			"Drkn"
		],
		Plst: [
			"plaster",
			"ImgB",
			"Smth",
			"LghP"
		],
		PlsW: [
			"plastic wrap",
			"HghS",
			"Dtl ",
			"Smth"
		],
		PstE: [
			"poster edges",
			"EdgT",
			"EdgI",
			"Pstr"
		],
		Rtcl: [
			"reticulation",
			"Dnst",
			"BlcL",
			"WhtL"
		],
		RghP: [
			"rough pastels",
			"StrL",
			"StDt",
			"TxtT",
			"Scln",
			"Rlf ",
			"LghD",
			"InvT"
		],
		SmdS: [
			"smudge stick",
			"StrL",
			"HghA",
			"Intn"
		],
		"Spt ": [
			"spatter",
			"SprR",
			"Smth"
		],
		Spng: [
			"sponge",
			"BrsS",
			"Dfnt",
			"Smth"
		],
		SprS: [
			"sprayed strokes",
			"StrL",
			"SprR",
			"SDir"
		],
		StnG: [
			"stained glass",
			"ClSz",
			"BrdT",
			"LghI"
		],
		Stmp: [
			"stamp",
			"LgDr",
			"Smth"
		],
		Smie: [
			"sumi-e",
			"StrW",
			"StrP",
			"Cntr"
		],
		Txtz: [
			"texturizer",
			"TxtT",
			"Scln",
			"Rlf ",
			"LghD",
			"InvT"
		],
		TrnE: [
			"torn edges",
			"ImgB",
			"Smth",
			"Cntr"
		],
		Undr: [
			"underpainting",
			"BrsS",
			"TxtC",
			"TxtT",
			"Scln",
			"Rlf ",
			"LghD",
			"InvT"
		],
		Wtrc: [
			"watercolor",
			"BrsD",
			"ShdI",
			"Txtr"
		],
		WtrP: [
			"water paper",
			"FbrL",
			"Brgh",
			"Cntr"
		]
	};
	function P(e) {
		let n = typeof e.GEfk == "string" ? (0, t.ownValue)(N, e.GEfk.split(".")[1]) : void 0;
		if (!n) return;
		let [r, ...i] = n, a = { type: r };
		for (let t of i) {
			let n = e[t];
			if (n !== void 0) {
				if (t === "TxtT") typeof n == "string" ? a.textureType = te.decode(n) : a.textureFile = {
					signature: n.sig,
					path: n.path
				};
				else {
					let [, e, r] = ne[t];
					a[e] = r ? r.parse(n) : n;
				}
			}
		}
		return e.FlRs !== void 0 && (a.randomSeed = e.FlRs), e.GELv !== void 0 && (a.visible = e.GELv), a;
	}
	function F(e) {
		let t = Object.keys(N).find((t) => N[t][0] === e.type);
		if (!t) throw Error(`Unknown filter gallery effect: ${e.type}`);
		let [, ...n] = N[t], r = { GEfk: `GEft.${t}` };
		for (let t of n) if (t === "TxtT") e.textureFile ? r.TxtT = {
			sig: e.textureFile.signature,
			path: e.textureFile.path
		} : e.textureType !== void 0 && (r.TxtT = te.encode(e.textureType));
		else {
			let [, n, i] = ne[t], a = e[n];
			a !== void 0 && (r[t] = i ? i.serialize(a) : a);
		}
		return e.randomSeed !== void 0 && (r.FlRs = e.randomSeed), e.visible !== void 0 && (r.GELv = e.visible), r;
	}
	function re(e) {
		let t = (e.GEfs || (e.GEfk === void 0 ? [] : [e])).map(P);
		return t.every((e) => !!e) ? { effects: t } : void 0;
	}
	function ie(e) {
		let n = (e.effects || []).map(F);
		return n.length ? n.length === 1 ? n[0] : { GEfs: n.map((e) => Object.assign({
			_name: "Filter Gallery",
			_classID: t.filterGalleryClassID
		}, e)) } : {};
	}
	var I = [
		{
			type: "hue/saturation",
			filterID: r("HStr"),
			name: "Hue/Saturation",
			classID: "HStr",
			parse: g,
			serialize: _
		},
		m("exposure", r("Exps"), "Exposure", "Exps", [
			p,
			["Exps", "exposure"],
			["Ofst", "offset"],
			["gammaCorrection", "gamma"]
		]),
		m("vibrance", 153, "Vibrance", "vibrance", [["vibrance", "vibrance"], ["Strt", "saturation"]]),
		m("color balance", r("ClrB"), "Color Balance", "ClrB", [
			[
				"ShdL",
				"shadows",
				v
			],
			[
				"MdtL",
				"midtones",
				v
			],
			[
				"HghL",
				"highlights",
				v
			],
			["PrsL", "preserveLuminosity"]
		]),
		m("black & white", r("BanW"), "Black & White", "BanW", [
			p,
			["Rd  ", "reds"],
			["Yllw", "yellows"],
			["Grn ", "greens"],
			["Cyn ", "cyans"],
			["Bl  ", "blues"],
			["Mgnt", "magentas"],
			["useTint", "useTint"],
			[
				"tintColor",
				"tintColor",
				u
			]
		]),
		m("photo filter", 152, "Photo Filter", "photoFilter", [
			[
				"Clr ",
				"color",
				u
			],
			["Dnst", "density"],
			["PrsL", "preserveLuminosity"]
		]),
		Object.assign(Object.assign({}, m("gradient map", r("GrMp"), "Gradient Map", "GrMp", [
			[
				"Grad",
				"gradient",
				d
			],
			["Dthr", "dither"],
			["Rvrs", "reverse"],
			[
				"gradientsInterpolationMethod",
				"interpolationMethod",
				c(() => n.gradientInterpolationMethodType)
			]
		])), { altClassID: "GdMp" }),
		{
			type: "selective color",
			filterID: r("SlcC"),
			name: "Selective Color",
			classID: "SlcC",
			parse: D,
			serialize: O
		},
		m("threshold", r("Thrs"), "Threshold", "Thrs", [["Lvl ", "level"]]),
		m("channel mixer", r("ChnM"), "Channel Mixer", "ChnM", [
			p,
			["Mnch", "monochrome"],
			[
				"Rd  ",
				"red",
				S
			],
			[
				"Grn ",
				"green",
				S
			],
			[
				"Bl  ",
				"blue",
				S
			],
			[
				"Gry ",
				"gray",
				S
			]
		]),
		{
			type: "color lookup",
			filterID: 154,
			name: "Color Lookup",
			classID: "colorLookup",
			parse: (e) => (0, n.parseColorLookup)(e),
			serialize: (e) => (0, n.serializeColorLookup)(e)
		},
		m("posterize", r("Pstr"), "Posterize", "Pstr", [["Lvls", "levels"]]),
		m("shadows/highlights", 655, "Shadow/Highlight", "adaptCorrect", [
			[
				"sdwM",
				"shadows",
				k
			],
			[
				"hglM",
				"highlights",
				k
			],
			["BlcC", "blackClip"],
			["WhtC", "whiteClip"],
			["Cntr", "midtoneContrast"],
			["ClrC", "colorCorrection"]
		]),
		m("variations", r("Vrtn"), "Variations", "Vrtn", [
			["RdGm", "redGamma"],
			["GrnG", "greenGamma"],
			["BlGm", "blueGamma"],
			["RdWh", "redWhite"],
			["GrnW", "greenWhite"],
			["BlWh", "blueWhite"],
			["RdBl", "redBlack"],
			["GrnB", "greenBlack"],
			["BlBl", "blueBlack"],
			["Strt", "saturation"]
		]),
		m("lens correction", r("LnCr"), "Lens Correction", "LnCr", [
			["LnAg", "autoGeometricDistortion"],
			["LnAc", "autoChromaticAberration"],
			["LnAv", "autoVignette"],
			["LnAs", "autoScale"],
			["LnIp", "profileInterpolation"],
			["LnFo", "focusDistance"],
			["LnPr", "profile"],
			["LnPp", "profilePath"],
			["LnIa", "distortion"],
			["LnI0", "distortionCoefficient0"],
			["LnI1", "distortionCoefficient1"],
			["LnI2", "distortionCoefficient2"],
			["LnI3", "distortionCoefficient3"],
			["LnRa", "rotation"],
			["LnVp", "verticalPerspective"],
			["LnHp", "horizontalPerspective"],
			["LnSi", "scale"],
			["LnFt", "edgeFill"],
			["LnSb", "vignetteAmount"],
			["LnSt", "vignetteMidpoint"],
			["LnRc", "redCyanFringe"],
			["LnGm", "greenMagentaFringe"],
			["LnBy", "blueYellowFringe"],
			["LnNa", "gridSize"],
			["LnIh", "gridOffsetX"],
			["LnIv", "gridOffsetY"],
			[
				"LnIs",
				"gridColor",
				u
			],
			["LnNm", "showGrid"]
		]),
		{
			type: "filter gallery",
			filterID: r("GEfc"),
			name: "Filter Gallery",
			classID: t.filterGalleryClassID,
			parse: re,
			serialize: ie
		}
	];
	function ae(e, t) {
		let n = I.find((n) => t ? n.classID === t._classID || n.altClassID === t._classID : i(e) && n.filterID === e), r = n?.parse(t || {});
		return r && {
			type: n.type,
			filter: r
		};
	}
	function oe(e) {
		let t = I.find((t) => t.type === e.type);
		if (!t) return;
		let { name: n, classID: r, filterID: a } = t, o = t.serialize("filter" in e && e.filter || {});
		return !Object.keys(o).length && i(a) ? { filterID: a } : {
			Fltr: Object.assign({
				_name: n,
				_classID: r
			}, o),
			filterID: a
		};
	}
}), tt = X((e) => {
	var t = e && e.__rest || function(e, t) {
		var n = {};
		for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
		if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
		return n;
	};
	Object.defineProperty(e, "__esModule", { value: !0 }), e.booleanOperations = e.infoHandlersMap = e.infoHandlers = void 0, e.readBezierKnot = _, e.readVectorMask = y, e.writeVectorMask = b, e.parseKeyDescriptorList = C, e.serializeKeyDescriptorList = w, e.hasMultiEffects = it;
	var n = Ge(), r = Ze(), i = We(), a = Xe(), o = nt(), s = Je(), c = qe(), l = Qe(), u = $e(), d = et(), f = "abcdefghijklmnopqrstuvwxyz";
	e.infoHandlers = [], e.infoHandlersMap = {};
	function p(t, n, r, i) {
		let a = {
			key: t,
			has: n,
			read: r,
			write: i
		};
		e.infoHandlers.push(a), e.infoHandlersMap[a.key] = a;
	}
	function m(t, n) {
		e.infoHandlersMap[t] = e.infoHandlersMap[n];
	}
	function h(e) {
		return (t) => t[e] !== void 0;
	}
	function g(e) {
		if ((0, a.readUint32)(e)) throw Error(`Resource size above 4 GB limit at ${e.offset.toString(16)}`);
		return (0, a.readUint32)(e);
	}
	p("TySh", h("text"), (e, t, n) => {
		if ((0, a.readInt16)(e) !== 1) throw Error("Invalid TySh version");
		let r = [];
		for (let t = 0; t < 6; t++) r.push((0, a.readFloat64)(e));
		if ((0, a.readInt16)(e) !== 50) throw Error("Invalid TySh text version");
		let i = (0, s.readVersionAndDescriptor)(e);
		if ((0, a.readInt16)(e) !== 1) throw Error("Invalid TySh warp version");
		let o = (0, s.readVersionAndDescriptor)(e);
		if (t.text = {
			transform: r,
			left: (0, a.readFloat32)(e),
			top: (0, a.readFloat32)(e),
			right: (0, a.readFloat32)(e),
			bottom: (0, a.readFloat32)(e),
			text: i["Txt "].replace(/\r/g, "\n"),
			index: i.TextIndex || 0,
			gridding: s.textGridding.decode(i.textGridding),
			antiAlias: s.Annt.decode(i.AntA),
			orientation: s.Ornt.decode(i.Ornt),
			warp: {
				style: s.warpStyle.decode(o.warpStyle),
				value: o.warpValue || 0,
				perspective: o.warpPerspective || 0,
				perspectiveOther: o.warpPerspectiveOther || 0,
				rotate: s.Ornt.decode(o.warpRotate)
			}
		}, i.bounds && (t.text.bounds = (0, s.descBoundsToBounds)(i.bounds)), i.boundingBox && (t.text.boundingBox = (0, s.descBoundsToBounds)(i.boundingBox)), i.substitutesUsed !== void 0 && (t.text.substitutesUsed = i.substitutesUsed), i.TxtC && (t.text.clickPoint = (0, s.horzVrtcToXY)(i.TxtC)), (i.TxPT !== void 0 || i.TxPR !== void 0 || i.TxMP !== void 0) && (t.text.textOnPath = {}, i.TxPT !== void 0 && (t.text.textOnPath.type = i.TxPT.split(".")[1]), i.TxPR !== void 0 && (t.text.textOnPath.direction = i.TxPR.split(".")[1]), i.TxMP !== void 0 && (t.text.textOnPath.mirror = i.TxMP)), i.VAlign !== void 0 && (t.text.verticalAlignment = i.VAlign), i.EngineData) {
			let n = (0, c.parseEngineData)(i.EngineData, e), r = (0, l.decodeEngineData)(n);
			t.text = Object.assign(Object.assign(Object.assign({}, t.text), r), { antiAlias: t.text.antiAlias ?? r.antiAlias });
		}
		(0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.text, r = n.warp || {}, i = n.transform || [
			1,
			0,
			0,
			1,
			0,
			0
		];
		if (i.length !== 6) throw Error("Text transform must have 6 values");
		let a = Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({ "Txt ": (n.text || "").replace(/\r?\n/g, "\r") }, n.clickPoint ? { TxtC: (0, s.xyToHorzVrtc)(n.clickPoint) } : {}), n.substitutesUsed === void 0 ? {} : { substitutesUsed: !!n.substitutesUsed }), {
			textGridding: s.textGridding.encode(n.gridding),
			Ornt: s.Ornt.encode(n.orientation),
			AntA: s.Annt.encode(n.antiAlias)
		}), n.textOnPath?.type === void 0 ? {} : { TxPT: `TxPT.${n.textOnPath.type}` }), n.textOnPath?.direction === void 0 ? {} : { TxPR: `TxPR.${n.textOnPath.direction}` }), n.textOnPath?.mirror === void 0 ? {} : { TxMP: !!n.textOnPath.mirror }), n.bounds ? { bounds: (0, s.boundsToDescBounds)(n.bounds) } : {}), n.boundingBox ? { boundingBox: (0, s.boundsToDescBounds)(n.boundingBox) } : {}), { TextIndex: n.index || 0 }), n.verticalAlignment === void 0 ? {} : { VAlign: n.verticalAlignment }), { EngineData: (0, c.serializeEngineData)((0, l.encodeEngineData)(n)) });
		(0, o.writeInt16)(e, 1);
		for (let t = 0; t < 6; t++) (0, o.writeFloat64)(e, i[t]);
		(0, o.writeInt16)(e, 50), (0, s.writeVersionAndDescriptor)(e, "", "TxLr", a, "text"), (0, o.writeInt16)(e, 1), (0, s.writeVersionAndDescriptor)(e, "", "warp", ie(r, 0)), (0, o.writeFloat32)(e, n.left ?? 0), (0, o.writeFloat32)(e, n.top ?? 0), (0, o.writeFloat32)(e, n.right ?? 0), (0, o.writeFloat32)(e, n.bottom ?? 0);
	}), p("tySh", () => !1, (e, t, n) => {
		if ((0, a.readInt16)(e) !== 1) throw Error("Invalid tySh version");
		let r = [];
		for (let t = 0; t < 6; t++) r.push((0, a.readFloat64)(e));
		if ((0, a.readInt16)(e) !== 6) throw Error("Invalid tySh font version");
		let i = {
			transform: r,
			faces: [],
			styles: [],
			lines: [],
			color: {
				r: 0,
				g: 0,
				b: 0
			},
			antiAlias: !1
		}, o = (0, a.readInt16)(e);
		for (let t = 0; t < o && n() >= 15; t++) {
			(0, a.consumeMemory)(e, a.NODE_COST);
			let t = (0, a.readInt16)(e);
			(0, a.readInt32)(e);
			let r = (0, a.readPascalString)(e, 1), o = (0, a.readPascalString)(e, 1), s = (0, a.readPascalString)(e, 1), c = (0, a.readInt16)(e), l = (0, a.readInt32)(e);
			if (l < 0 || l * 4 > n()) throw Error("Invalid tySh design axes count");
			(0, a.skipBytes)(e, l * 4), i.faces.push({
				mark: t,
				name: r,
				familyName: o,
				styleName: s,
				script: c
			});
		}
		let s = (0, a.readInt16)(e);
		for (let t = 0; t < s && n() >= 26; t++) {
			(0, a.consumeMemory)(e, a.NODE_COST);
			let t = (0, a.readInt16)(e), n = (0, a.readInt16)(e), r = (0, a.readInt32)(e), o = (0, a.readInt32)(e), s = (0, a.readInt32)(e), c = (0, a.readInt32)(e), l = (0, a.readInt32)(e), u = !!(0, a.readUint8)(e);
			(0, a.readUint8)(e), i.styles.push({
				mark: t,
				faceMark: n,
				size: r,
				tracking: o,
				kerning: s,
				leading: c,
				baselineShift: l,
				autoKerning: u
			});
		}
		(0, a.readInt16)(e), (0, a.readInt32)(e), (0, a.readInt32)(e), (0, a.readInt32)(e), (0, a.readInt32)(e), (0, a.readInt32)(e), (0, a.readInt32)(e);
		let c = (0, a.readInt16)(e);
		for (let t = 0; t < c && n() >= 8; t++) {
			let t = (0, a.readInt32)(e), r = (0, a.readInt16)(e), o = (0, a.readInt16)(e);
			if (t < 0 || t * 4 > n()) throw Error("Invalid tySh character count");
			(0, a.consumeMemory)(e, (2 + t) * a.NODE_COST);
			let s = [];
			for (let n = 0; n < t; n++) {
				let t = (0, a.readUint16)(e), n = (0, a.readInt16)(e);
				s.push({
					code: t,
					style: n
				});
			}
			i.lines.push({
				orientation: r,
				alignment: o,
				chars: s
			});
		}
		i.color = (0, a.readColor)(e), i.antiAlias = !!(0, a.readUint8)(e), t.text ||= (0, l.decodeLegacyTextData)(i), (0, a.skipBytes)(e, n());
	}, () => {}), p("SoCo", (e) => e.vectorFill !== void 0 && e.vectorStroke === void 0 && e.vectorFill.type === "color", (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		t.vectorFill = (0, s.parseVectorContent)(r), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let { descriptor: n } = (0, s.serializeVectorContent)(t.vectorFill);
		(0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), p("GdFl", (e) => e.vectorFill !== void 0 && e.vectorStroke === void 0 && (e.vectorFill.type === "solid" || e.vectorFill.type === "noise"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		t.vectorFill = (0, s.parseVectorContent)(r), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let { descriptor: n } = (0, s.serializeVectorContent)(t.vectorFill);
		(0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), p("PtFl", (e) => e.vectorFill !== void 0 && e.vectorStroke === void 0 && e.vectorFill.type === "pattern", (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		t.vectorFill = (0, s.parseVectorContent)(r), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let { descriptor: n } = (0, s.serializeVectorContent)(t.vectorFill);
		(0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), p("vscg", (e) => e.vectorFill !== void 0 && e.vectorStroke !== void 0, (e, t, n) => {
		(0, a.readSignature)(e);
		let r = (0, s.readVersionAndDescriptor)(e);
		t.vectorFill = (0, s.parseVectorContent)(r), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let { descriptor: n, key: r } = (0, s.serializeVectorContent)(t.vectorFill);
		(0, o.writeSignature)(e, r), (0, s.writeVersionAndDescriptor)(e, "", "null", n);
	});
	function _(e, t, n) {
		let r = (0, a.readFixedPointPath32)(e) * n, i = (0, a.readFixedPointPath32)(e) * t, o = (0, a.readFixedPointPath32)(e) * n, s = (0, a.readFixedPointPath32)(e) * t, c = (0, a.readFixedPointPath32)(e) * n;
		return [
			i,
			r,
			s,
			o,
			(0, a.readFixedPointPath32)(e) * t,
			c
		];
	}
	function v(e, t, n, r) {
		(0, o.writeFixedPointPath32)(e, t[1] / r), (0, o.writeFixedPointPath32)(e, t[0] / n), (0, o.writeFixedPointPath32)(e, t[3] / r), (0, o.writeFixedPointPath32)(e, t[2] / n), (0, o.writeFixedPointPath32)(e, t[5] / r), (0, o.writeFixedPointPath32)(e, t[4] / n);
	}
	e.booleanOperations = [
		"exclude",
		"combine",
		"subtract",
		"intersect"
	];
	function y(t, n, r, i, o) {
		let s = t.offset + o, c = n.paths, l;
		for (; s - t.offset >= 26;) {
			(0, a.consumeMemory)(t, a.NODE_COST);
			let o = (0, a.readUint16)(t);
			switch (o) {
				case 0:
				case 3: {
					(0, a.readUint16)(t);
					let n = (0, a.readInt16)(t), r = (0, a.readUint16)(t);
					(0, a.skipBytes)(t, 18), l = {
						open: o === 3,
						knots: [],
						fillRule: r === 2 ? "non-zero" : "even-odd"
					}, n !== -1 && (l.operation = e.booleanOperations[n]), c.push(l);
					break;
				}
				case 1:
				case 2:
				case 4:
				case 5:
					if (!l) throw Error("Bezier knot record without subpath length record");
					l.knots.push({
						linked: o === 1 || o === 4,
						points: _(t, r, i)
					});
					break;
				case 6:
					(0, a.skipBytes)(t, 24);
					break;
				case 7: {
					let e = (0, a.readFixedPointPath32)(t), r = (0, a.readFixedPointPath32)(t), i = (0, a.readFixedPointPath32)(t), o = (0, a.readFixedPointPath32)(t), s = (0, a.readFixedPointPath32)(t);
					(0, a.skipBytes)(t, 4), n.clipboard = {
						top: e,
						left: r,
						bottom: i,
						right: o,
						resolution: s
					};
					break;
				}
				case 8:
					n.fillStartsWithAllPixels = !!(0, a.readUint16)(t), (0, a.skipBytes)(t, 22);
					break;
				default: throw Error("Invalid vmsk section");
			}
		}
		return c;
	}
	function b(t, n, r, i, a = !1) {
		(0, o.writeUint16)(t, 6), (0, o.writeZeros)(t, 24);
		let s = n.clipboard;
		s && ((0, o.writeUint16)(t, 7), (0, o.writeFixedPointPath32)(t, s.top), (0, o.writeFixedPointPath32)(t, s.left), (0, o.writeFixedPointPath32)(t, s.bottom), (0, o.writeFixedPointPath32)(t, s.right), (0, o.writeFixedPointPath32)(t, s.resolution), (0, o.writeZeros)(t, 4)), (0, o.writeUint16)(t, 8), (0, o.writeUint16)(t, +!!n.fillStartsWithAllPixels), (0, o.writeZeros)(t, 22);
		let c = -1;
		for (let s of n.paths) {
			(s.operation || c < 0) && c++, (0, o.writeUint16)(t, s.open ? 3 : 0), (0, o.writeUint16)(t, s.knots.length), (0, o.writeUint16)(t, s.operation ? e.booleanOperations.indexOf(s.operation) : -1), (0, o.writeUint16)(t, s.fillRule === "non-zero" ? 2 : 1), (0, o.writeZeros)(t, 4), (0, o.writeUint32)(t, a ? c : 0), (0, o.writeZeros)(t, 10);
			let n = s.open ? 4 : 1, l = s.open ? 5 : 2;
			for (let { linked: e, points: a } of s.knots) (0, o.writeUint16)(t, e ? n : l), v(t, a, r, i);
		}
	}
	p("vmsk", h("vectorMask"), (e, t, n, { width: r, height: i }) => {
		if ((0, a.readUint32)(e) !== 3) throw Error("Invalid vmsk version");
		t.vectorMask = { paths: [] };
		let o = t.vectorMask, s = (0, a.readUint32)(e);
		o.invert = !!(s & 1), o.notLink = !!(s & 2), o.disable = !!(s & 4), y(e, o, r, i, n()), (0, a.skipBytes)(e, n());
	}, (e, t, { width: n, height: r }) => {
		let i = t.vectorMask, a = +!!i.invert | (i.notLink ? 2 : 0) | (i.disable ? 4 : 0);
		(0, o.writeUint32)(e, 3), (0, o.writeUint32)(e, a), b(e, i, n, r, !0);
	}), m("vsms", "vmsk"), p("vowv", h("vowv"), (e, t) => {
		t.vowv = (0, a.readUint32)(e);
	}, (e, t) => {
		(0, o.writeUint32)(e, t.vowv);
	});
	function x(e) {
		return [
			(0, s.horzVrtcToXY)(e.rectangleCornerA),
			(0, s.horzVrtcToXY)(e.rectangleCornerB),
			(0, s.horzVrtcToXY)(e.rectangleCornerC),
			(0, s.horzVrtcToXY)(e.rectangleCornerD)
		];
	}
	function S(e) {
		return {
			rectangleCornerA: (0, s.xyToHorzVrtc)(e[0]),
			rectangleCornerB: (0, s.xyToHorzVrtc)(e[1]),
			rectangleCornerC: (0, s.xyToHorzVrtc)(e[2]),
			rectangleCornerD: (0, s.xyToHorzVrtc)(e[3])
		};
	}
	function C(e) {
		let t = [];
		for (let n of e.keyDescriptorList) {
			let e = {};
			n.keyShapeInvalidated != null && (e.keyShapeInvalidated = n.keyShapeInvalidated), n.keyOriginType != null && (e.keyOriginType = n.keyOriginType), n.keyOriginResolution != null && (e.keyOriginResolution = n.keyOriginResolution), n.keyOriginShapeBBox && (e.keyOriginShapeBoundingBox = {
				top: (0, s.parseUnitsOrNumber)(n.keyOriginShapeBBox["Top "]),
				left: (0, s.parseUnitsOrNumber)(n.keyOriginShapeBBox.Left),
				bottom: (0, s.parseUnitsOrNumber)(n.keyOriginShapeBBox.Btom),
				right: (0, s.parseUnitsOrNumber)(n.keyOriginShapeBBox.Rght)
			});
			let r = n.keyOriginRRectRadii;
			r && (e.keyOriginRRectRadii = {
				topRight: (0, s.parseUnits)(r.topRight),
				topLeft: (0, s.parseUnits)(r.topLeft),
				bottomLeft: (0, s.parseUnits)(r.bottomLeft),
				bottomRight: (0, s.parseUnits)(r.bottomRight)
			}), n.keyOriginBoxCorners && (e.keyOriginBoxCorners = x(n.keyOriginBoxCorners)), n.keyOriginPolySides != null && (e.keyOriginPolySides = n.keyOriginPolySides), n.keyOriginPolyCornerRadius != null && (e.keyOriginPolyCornerRadius = n.keyOriginPolyCornerRadius), n.keyOriginPolyStarRatio && (e.keyOriginPolyStarRatio = (0, s.parsePercent)(n.keyOriginPolyStarRatio)), n.keyOriginPolyPreviousTightBoxCorners && (e.keyOriginPolyPreviousTightBoxCorners = x(n.keyOriginPolyPreviousTightBoxCorners)), n.keyOriginPolyTrueRectCorners && (e.keyOriginPolyTrueRectCorners = x(n.keyOriginPolyTrueRectCorners)), n.keyOriginPolyPixelHSF != null && (e.keyOriginPolyPixelHSF = n.keyOriginPolyPixelHSF), n.keyOriginLineStart && (e.keyOriginLineStart = (0, s.horzVrtcToXY)(n.keyOriginLineStart)), n.keyOriginLineEnd && (e.keyOriginLineEnd = (0, s.horzVrtcToXY)(n.keyOriginLineEnd)), n.keyOriginLineWeight != null && (e.keyOriginLineWeight = n.keyOriginLineWeight), n.keyOriginLineArrowSt != null && (e.keyOriginLineArrowStart = n.keyOriginLineArrowSt), n.keyOriginLineArrowEnd != null && (e.keyOriginLineArrowEnd = n.keyOriginLineArrowEnd), n.keyOriginLineArrWdth != null && (e.keyOriginLineArrowWidth = n.keyOriginLineArrWdth), n.keyOriginLineArrLngth != null && (e.keyOriginLineArrowLength = n.keyOriginLineArrLngth), n.keyOriginLineArrConc != null && (e.keyOriginLineArrowConcavity = n.keyOriginLineArrConc);
			let i = n.Trnf;
			i && (e.transform = [
				i.xx,
				i.xy,
				i.yx,
				i.yy,
				i.tx,
				i.ty
			]), t.push(e);
		}
		return t;
	}
	function w(e) {
		let t = { keyDescriptorList: [] };
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			t.keyDescriptorList.push({});
			let i = t.keyDescriptorList[t.keyDescriptorList.length - 1];
			r.keyOriginType != null && (i.keyOriginType = r.keyOriginType), r.keyOriginResolution != null && (i.keyOriginResolution = r.keyOriginResolution);
			let a = r.keyOriginRRectRadii;
			a && (i.keyOriginRRectRadii = {
				unitValueQuadVersion: 1,
				topRight: (0, s.unitsValue)(a.topRight, "topRight"),
				topLeft: (0, s.unitsValue)(a.topLeft, "topLeft"),
				bottomLeft: (0, s.unitsValue)(a.bottomLeft, "bottomLeft"),
				bottomRight: (0, s.unitsValue)(a.bottomRight, "bottomRight")
			});
			let o = r.keyOriginShapeBoundingBox;
			o && (i.keyOriginShapeBBox = {
				unitValueQuadVersion: 1,
				"Top ": (0, s.unitsValue)(o.top, "top"),
				Left: (0, s.unitsValue)(o.left, "left"),
				Btom: (0, s.unitsValue)(o.bottom, "bottom"),
				Rght: (0, s.unitsValue)(o.right, "right")
			});
			let c = r.keyOriginBoxCorners;
			c && c.length === 4 && (i.keyOriginBoxCorners = S(c)), r.keyOriginPolySides != null && (i.keyOriginPolySides = r.keyOriginPolySides), r.keyOriginPolyCornerRadius != null && (i.keyOriginPolyCornerRadius = r.keyOriginPolyCornerRadius), r.keyOriginPolyStarRatio != null && (i.keyOriginPolyStarRatio = (0, s.unitsPercentF)(r.keyOriginPolyStarRatio));
			let l = r.keyOriginPolyPreviousTightBoxCorners;
			l && l.length === 4 && (i.keyOriginPolyPreviousTightBoxCorners = S(l));
			let u = r.keyOriginPolyTrueRectCorners;
			u && u.length === 4 && (i.keyOriginPolyTrueRectCorners = S(u)), r.keyOriginPolyPixelHSF != null && (i.keyOriginPolyPixelHSF = r.keyOriginPolyPixelHSF), r.keyOriginLineEnd && (i.keyOriginLineEnd = (0, s.xyToHorzVrtc)(r.keyOriginLineEnd)), r.keyOriginLineStart && (i.keyOriginLineStart = (0, s.xyToHorzVrtc)(r.keyOriginLineStart)), r.keyOriginLineWeight != null && (i.keyOriginLineWeight = r.keyOriginLineWeight), r.keyOriginLineArrowStart != null && (i.keyOriginLineArrowSt = !!r.keyOriginLineArrowStart), r.keyOriginLineArrowEnd != null && (i.keyOriginLineArrowEnd = !!r.keyOriginLineArrowEnd), r.keyOriginLineArrowWidth != null && (i.keyOriginLineArrWdth = r.keyOriginLineArrowWidth), r.keyOriginLineArrowLength != null && (i.keyOriginLineArrLngth = r.keyOriginLineArrowLength), r.keyOriginLineArrowConcavity != null && (i.keyOriginLineArrConc = r.keyOriginLineArrowConcavity);
			let d = r.transform;
			d && d.length === 6 && (i.Trnf = {
				xx: d[0],
				xy: d[1],
				yx: d[2],
				yy: d[3],
				tx: d[4],
				ty: d[5]
			}), r.keyShapeInvalidated != null && (i.keyShapeInvalidated = r.keyShapeInvalidated), i.keyOriginIndex = n;
		}
		return t;
	}
	p("vogk", h("vectorOrigination"), (e, t, n) => {
		if ((0, a.readInt32)(e) !== 1) throw Error("Invalid vogk version");
		t.vectorOrigination = { keyDescriptorList: C((0, s.readVersionAndDescriptor)(e)) }, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = w(t.vectorOrigination.keyDescriptorList);
		(0, o.writeInt32)(e, 1), (0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), p("lmfx", (e) => e.effects !== void 0 && !rt(e) && it(e.effects), (e, t, n) => {
		if ((0, a.readUint32)(e) !== 0) throw Error("Invalid lmfx version");
		let r = (0, s.readVersionAndDescriptor)(e);
		t.effects = (0, s.parseEffects)(r, e), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = (0, s.serializeEffects)(t.effects, e, !0);
		(0, o.writeUint32)(e, 0), (0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), p("lrFX", h("effects"), (e, t, n) => {
		t.effects ||= (0, r.readEffects)(e), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		(0, r.writeEffects)(e, t.effects);
	}), p("luni", h("name"), (e, t, n) => {
		if (n() > 4) {
			let r = (0, a.readUint32)(e);
			n() >= r * 2 ? t.name = (0, a.readUnicodeStringWithLength)(e, r) : e.logDevFeatures && e.log("name in luni section is too long");
		} else e.logDevFeatures && e.log("empty luni section");
		(0, a.skipBytes)(e, n());
	}, (e, t) => {
		(0, o.writeUnicodeString)(e, t.name);
	}), p("lnsr", h("nameSource"), (e, t) => t.nameSource = (0, a.readSignature)(e), (e, t) => (0, o.writeSignature)(e, t.nameSource));
	function T(e) {
		return !!(e.animationFrames || e.timeline || e.comps);
	}
	function E(e, t) {
		if (!t.explicitLayerIds) {
			let n = /* @__PURE__ */ new Set(), r = (e) => {
				for (let t of e ?? []) t.id !== void 0 && n.add(t.id), r(t.children);
			};
			r(e.children), t.explicitLayerIds = n;
		}
		return t.explicitLayerIds;
	}
	function D(e, t) {
		let n = t.layerToId.get(e) ?? e.id;
		if (n === void 0) throw Error("Missing layer id");
		return n;
	}
	p("lyid", (e) => e.id !== void 0 || T(e), (e, t) => {
		t.id = (0, a.readUint32)(e);
	}, (e, t, n, r) => {
		let i;
		if (t.id !== void 0) {
			if (i = t.id, r.layerIds.has(i)) {
				let e = E(n, r);
				for (; r.layerIds.has(i) || e.has(i);) i += 100;
			}
		} else {
			let e = E(n, r);
			for (i = r.nextGeneratedLayerId ?? 1; r.layerIds.has(i) || e.has(i);) i++;
			r.nextGeneratedLayerId = i + 1;
		}
		(0, o.writeUint32)(e, i), r.layerIds.add(i), r.layerToId.set(t, i);
	}), p("lsct", h("sectionDivider"), (e, t, n) => {
		t.sectionDivider = { type: (0, a.readUint32)(e) }, n() && ((0, a.checkSignature)(e, "8BIM"), t.sectionDivider.key = (0, a.readSignature)(e)), n() && (t.sectionDivider.subType = (0, a.readUint32)(e));
	}, (e, t) => {
		(0, o.writeUint32)(e, t.sectionDivider.type), t.sectionDivider.key && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, t.sectionDivider.key), t.sectionDivider.subType !== void 0 && (0, o.writeUint32)(e, t.sectionDivider.subType));
	}), m("lsdk", "lsct"), p("clbl", h("blendClippendElements"), (e, t) => {
		t.blendClippendElements = !!(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, +!!t.blendClippendElements), (0, o.writeZeros)(e, 3);
	}), p("infx", h("blendInteriorElements"), (e, t) => {
		t.blendInteriorElements = !!(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, +!!t.blendInteriorElements), (0, o.writeZeros)(e, 3);
	}), p("knko", h("knockout"), (e, t) => {
		t.knockout = !!(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, +!!t.knockout), (0, o.writeZeros)(e, 3);
	}), p("lmgm", h("layerMaskAsGlobalMask"), (e, t) => {
		t.layerMaskAsGlobalMask = !!(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, +!!t.layerMaskAsGlobalMask), (0, o.writeZeros)(e, 3);
	}), p("vmgm", h("vectorMaskAsGlobalMask"), (e, t) => {
		t.vectorMaskAsGlobalMask = !!(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, +!!t.vectorMaskAsGlobalMask), (0, o.writeZeros)(e, 3);
	}), p("ffxi", h("foreignEffectId"), (e, t) => {
		t.foreignEffectId = (0, a.readInt32)(e);
	}, (e, t) => {
		(0, o.writeInt32)(e, t.foreignEffectId);
	}), p("shpa", h("patternData"), (e, t, n) => {
		if ((0, a.readInt32)(e) !== 0) throw Error("Invalid shpa version");
		let r = (0, a.readInt32)(e);
		t.patternData = [];
		for (let i = 0; i < r && n() > 0; i++) {
			(0, a.consumeMemory)(e, 2 * a.NODE_COST);
			let r = (0, a.readSignature)(e), i = (0, a.readSignature)(e), o = (0, a.readInt32)(e), c = !!(0, a.readUint8)(e);
			(0, a.skipBytes)(e, 3);
			let l = [];
			for (let t = 0; t < o && n() > 0; t++) {
				(0, a.consumeMemory)(e, a.NODE_COST);
				let t = s.patternColorHandling.decode("." + (0, a.readSignature)(e));
				(0, a.readPascalString)(e, 1);
				let n = (0, a.readUnicodeString)(e), r = (0, a.readPascalString)(e, 1);
				l.push({
					colorHandling: t,
					name: n,
					id: r
				});
			}
			t.patternData.push({
				signature: r,
				key: i,
				copyOnSheetDuplication: c,
				patterns: l
			});
		}
		(0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.patternData;
		(0, o.writeInt32)(e, 0), (0, o.writeInt32)(e, n.length);
		for (let t of n) {
			(0, o.writeSignature)(e, t.signature), (0, o.writeSignature)(e, t.key), (0, o.writeInt32)(e, t.patterns.length), (0, o.writeUint8)(e, +!!t.copyOnSheetDuplication), (0, o.writeZeros)(e, 3);
			for (let n of t.patterns) (0, o.writeSignature)(e, s.patternColorHandling.encode(n.colorHandling).split(".")[1]), (0, o.writePascalString)(e, n.name.replace(/[^\x20-\x7e]/g, "?"), 1), (0, o.writeUnicodeString)(e, n.name), (0, o.writePascalString)(e, n.id, 1);
		}
	}), p("lspf", h("protected"), (e, t) => {
		let n = (0, a.readUint32)(e);
		t.protected = {
			transparency: !!(n & 1),
			composite: !!(n & 2),
			position: !!(n & 4)
		}, n & 8 && (t.protected.artboards = !0), n & 0x80000000 && (t.protected.all = !0);
	}, (e, t) => {
		let n = +!!t.protected.transparency | (t.protected.composite ? 2 : 0) | (t.protected.position ? 4 : 0) | (t.protected.artboards ? 8 : 0) | (t.protected.all ? 0x80000000 : 0);
		(0, o.writeUint32)(e, n >>> 0);
	}), p("lclr", h("layerColor"), (e, t) => {
		let n = (0, a.readUint16)(e);
		(0, a.skipBytes)(e, 6), t.layerColor = i.layerColors[n];
	}, (e, t) => {
		let n = i.layerColors.indexOf(t.layerColor);
		(0, o.writeUint16)(e, n === -1 ? 0 : n), (0, o.writeZeros)(e, 6);
	});
	function O(e) {
		let t = {};
		return e.exportAs && (t.exportAs = {}, e.exportAs.exportOption !== void 0 && (t.exportAs.exportOption = e.exportAs.exportOption), e.exportAs.scaleSettings !== void 0 && (t.exportAs.scaleSettings = e.exportAs.scaleSettings)), e.generator_45_assets && (t.assets = e.generator_45_assets.json), e.layerTime !== void 0 && (t.layerTime = e.layerTime), e.crema && (t.crema = e.crema.json), t;
	}
	function k(e) {
		let t = {
			_name: "",
			_classID: e.assets === void 0 ? "null" : "generatorSettings"
		};
		return e.exportAs && (t.exportAs = {
			_name: "",
			_classID: "null"
		}, e.exportAs.exportOption !== void 0 && (t.exportAs.exportOption = e.exportAs.exportOption), e.exportAs.scaleSettings !== void 0 && (t.exportAs.scaleSettings = e.exportAs.scaleSettings)), e.assets !== void 0 && (t.generator_45_assets = {
			_name: "",
			_classID: "generatorSettings",
			json: e.assets
		}), e.layerTime !== void 0 && (t.layerTime = e.layerTime), e.crema !== void 0 && (t.crema = {
			_name: "",
			_classID: "null",
			json: e.crema
		}), { generatorSettings: t };
	}
	function A(e) {
		return e.width !== void 0;
	}
	var ee = (0, i.createEnum)("knockout", "none", {
		none: "none",
		shallow: "shallow",
		deep: "deep"
	});
	function j(e, t) {
		e["Md  "] !== void 0 && (t.blendMode = s.BlnM.decode(e["Md  "])), e.Opct !== void 0 && (t.opacity = (0, s.parsePercent)(e.Opct)), e.fillOpacity !== void 0 && (t.fillOpacity = (0, s.parsePercent)(e.fillOpacity)), e.blendInterior !== void 0 && (t.blendInteriorElements = e.blendInterior), e.blendClipped !== void 0 && (t.blendClippedElements = e.blendClipped), e.knockout !== void 0 && (t.knockout = ee.decode(e.knockout));
	}
	function M(e) {
		let t = {};
		return e.blendMode !== void 0 && (t["Md  "] = s.BlnM.encode(e.blendMode)), e.opacity !== void 0 && (t.Opct = (0, s.unitsPercentF)(e.opacity)), e.fillOpacity !== void 0 && (t.fillOpacity = (0, s.unitsPercentF)(e.fillOpacity)), e.blendInteriorElements !== void 0 && (t.blendInterior = !!e.blendInteriorElements), e.blendClippedElements !== void 0 && (t.blendClipped = !!e.blendClippedElements), e.knockout !== void 0 && (t.knockout = ee.encode(e.knockout)), Object.keys(t).length ? t : void 0;
	}
	function te(e, t) {
		let n = e.textLayerSettings;
		n && (t.text = {
			warp: {
				style: s.warpStyle.decode(n.warpStyle),
				value: n.warpValue || 0,
				perspective: n.warpPerspective || 0,
				perspectiveOther: n.warpPerspectiveOther || 0,
				rotate: s.Ornt.decode(n.warpRotate)
			},
			warpRect: n.textLayerSettingsWarpRect || [
				0,
				0,
				0,
				0
			]
		}), e.placedLayerSettings && (t.placedLayerCompId = e.placedLayerSettings.placedLayerCompID);
	}
	function ne(e) {
		let t = {}, n = e.text;
		return n && (t.textLayerSettings = {
			warpStyle: s.warpStyle.encode(n.warp.style),
			warpValue: n.warp.value || 0,
			warpPerspective: n.warp.perspective || 0,
			warpPerspectiveOther: n.warp.perspectiveOther || 0,
			warpRotate: s.Ornt.encode(n.warp.rotate),
			textLayerSettingsWarpRect: n.warpRect || [
				0,
				0,
				0,
				0
			]
		}), e.placedLayerCompId !== void 0 && (t.placedLayerSettings = { placedLayerCompID: e.placedLayerCompId }), Object.keys(t).length ? t : void 0;
	}
	p("shmd", (e) => e.timestamp !== void 0 || e.animationFrames !== void 0 || e.animationFrameFlags !== void 0 || e.timeline !== void 0 || e.comps !== void 0 || e.generatorSettings !== void 0 && !A(e), (e, t, n) => {
		let r = (0, a.readUint32)(e);
		for (let i = 0; i < r && n() >= 16; i++) {
			let n = (0, a.readSignature)(e);
			if (n !== "8BIM" && n !== "8ELE") throw Error(`Invalid shmd signature: '${n}'`);
			let r = (0, a.readSignature)(e);
			(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
			let i = e.offset + 4 + e.view.getUint32(e.offset);
			try {
				(0, a.readSection)(e, 1, (n) => {
					var i, o, c;
					if (r === "cust") {
						let n = (0, s.readVersionAndDescriptor)(e);
						n.layerTime !== void 0 && (t.timestamp = n.layerTime);
					} else if (r === "mlst") {
						let n = (0, s.readVersionAndDescriptor)(e);
						t.animationFrames = [];
						for (let r = 0; r < n.LaSt.length; r++) {
							let a = n.LaSt[r], c = { frames: a.FrLs };
							a.enab !== void 0 && (c.enable = a.enab), a.Ofst && (c.offset = (0, s.horzVrtcToXY)(a.Ofst)), (i = a.IMsk) != null && i.Ofst && (c.maskOffset = (0, s.horzVrtcToXY)(a.IMsk.Ofst)), (o = a.VMsk) != null && o.Ofst && (c.vectorMaskOffset = (0, s.horzVrtcToXY)(a.VMsk.Ofst)), a.FXRf && (c.referencePoint = (0, s.horzVrtcToXY)(a.FXRf)), a.Lefx && (c.effects = (0, s.parseEffects)(a.Lefx, e)), a.blendOptions && j(a.blendOptions, c), a.LSpc && te(a.LSpc, c), t.animationFrames.push(c);
						}
					} else if (r === "mdyn") {
						(0, a.readUint16)(e);
						let n = (0, a.readUint8)(e), r = (0, a.readUint8)(e);
						t.animationFrameFlags = {
							propagateFrameOne: !n,
							unifyLayerPosition: !!(r & 1),
							unifyLayerStyle: !!(r & 2),
							unifyLayerVisibility: !!(r & 4)
						};
					} else if (r === "tmln") {
						let n = (0, s.readVersionAndDescriptor)(e), r = n.timeScope, i = {
							start: (0, s.frac)(r.Strt),
							duration: (0, s.frac)(r.duration),
							inTime: (0, s.frac)(r.inTime),
							outTime: (0, s.frac)(r.outTime),
							autoScope: n.autoScope,
							audioLevel: n.audioLevel
						};
						n.trackList && (i.tracks = (0, s.parseTrackList)(n.trackList, e)), t.timeline = i;
					} else if (r === "cmls") {
						let n = (0, s.readVersionAndDescriptor)(e);
						t.comps = { settings: [] }, n.origFXRefPoint && (t.comps.originalEffectsReferencePoint = {
							x: n.origFXRefPoint.Hrzn,
							y: n.origFXRefPoint.Vrtc
						});
						for (let r of n.layerSettings) {
							t.comps.settings.push({ compList: r.compList });
							let n = t.comps.settings[t.comps.settings.length - 1];
							"enab" in r && (n.enabled = r.enab), r.Ofst && (n.offset = {
								x: r.Ofst.Hrzn,
								y: r.Ofst.Vrtc
							}), (c = r.vectorMask) != null && c.Ofst && (n.vectorMaskOffset = (0, s.horzVrtcToXY)(r.vectorMask.Ofst)), r.Lefx && (n.effects = (0, s.parseEffects)(r.Lefx, e)), r.blendOptions && j(r.blendOptions, n), r.FXRefPoint && (n.effectsReferencePoint = {
								x: r.FXRefPoint.Hrzn,
								y: r.FXRefPoint.Vrtc
							}), r.layerSpecific && te(r.layerSpecific, n);
						}
					} else if (r === "extn") {
						let n = (0, s.readVersionAndDescriptor)(e);
						n.generatorSettings && (t.generatorSettings = O(n.generatorSettings));
					} else e.logMissingFeatures && e.log("Unhandled \"shmd\" section key", r);
					(0, a.skipBytes)(e, n());
				});
			} catch (t) {
				if (e.throwForMissingFeatures) throw t;
				e.logMissingFeatures && e.log(`Failed to read "shmd" section key ${r}: ${t.message}`), e.offset = i;
			}
		}
		(0, a.skipBytes)(e, n());
	}, (e, n, r, i) => {
		let { animationFrames: a, animationFrameFlags: c, timestamp: l, timeline: u, comps: d } = n, f = A(n) ? void 0 : n.generatorSettings, p = 0;
		a && p++, c && p++, u && p++, l !== void 0 && p++, d && p++, f && p++, (0, o.writeUint32)(e, p), a && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, "mlst"), (0, o.writeUint8)(e, 0), (0, o.writeZeros)(e, 3), (0, o.writeSection)(e, 2, () => {
			let t = {
				LaID: D(n, i),
				LaSt: []
			};
			for (let n = 0; n < a.length; n++) {
				let r = a[n], i = {};
				r.enable !== void 0 && (i.enab = r.enable), i.FrLs = r.frames, r.offset && (i.Ofst = (0, s.xyToHorzVrtc)(r.offset)), r.maskOffset && (i.IMsk = { Ofst: (0, s.xyToHorzVrtc)(r.maskOffset) }), r.vectorMaskOffset && (i.VMsk = { Ofst: (0, s.xyToHorzVrtc)(r.vectorMaskOffset) }), r.referencePoint && (i.FXRf = (0, s.xyToHorzVrtc)(r.referencePoint));
				let o = ne(r);
				o && (i.LSpc = o), r.effects && (i.Lefx = (0, s.serializeEffects)(r.effects, e, it(r.effects)));
				let c = M(r);
				c && (i.blendOptions = c), t.LaSt.push(i);
			}
			(0, s.writeVersionAndDescriptor)(e, "", "null", t, s.layerStateRoot);
		}, !0)), c && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, "mdyn"), (0, o.writeUint8)(e, 0), (0, o.writeZeros)(e, 3), (0, o.writeSection)(e, 2, () => {
			(0, o.writeUint16)(e, 0), (0, o.writeUint8)(e, c.propagateFrameOne ? 0 : 15), (0, o.writeUint8)(e, +!!c.unifyLayerPosition | (c.unifyLayerStyle ? 2 : 0) | (c.unifyLayerVisibility ? 4 : 0));
		})), u && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, "tmln"), (0, o.writeUint8)(e, 0), (0, o.writeZeros)(e, 3), (0, o.writeSection)(e, 2, () => {
			let t = {
				Vrsn: 1,
				timeScope: {
					Vrsn: 1,
					Strt: u.start,
					duration: u.duration,
					inTime: u.inTime,
					outTime: u.outTime
				},
				autoScope: u.autoScope,
				audioLevel: u.audioLevel
			};
			u.tracks && (t.trackList = (0, s.serializeTrackList)(u.tracks, e)), t.LyrI = D(n, i), (0, s.writeVersionAndDescriptor)(e, "", "null", t, "anim");
		}, !0)), l !== void 0 && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, "cust"), (0, o.writeUint8)(e, 0), (0, o.writeZeros)(e, 3), (0, o.writeSection)(e, 2, () => {
			let t = { layerTime: l };
			(0, s.writeVersionAndDescriptor)(e, "", "metadata", t);
		}, !0)), d && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, "cmls"), (0, o.writeUint8)(e, 0), (0, o.writeZeros)(e, 3), (0, o.writeSection)(e, 2, () => {
			let r = {};
			d.originalEffectsReferencePoint && (r.origFXRefPoint = {
				Hrzn: d.originalEffectsReferencePoint.x,
				Vrtc: d.originalEffectsReferencePoint.y
			}), r.LyrI = D(n, i), r.layerSettings = [];
			for (let n of d.settings) {
				let i = {};
				if (n.enabled !== void 0 && (i.enab = n.enabled), n.offset && (i.Ofst = (0, s.xyToHorzVrtc)(n.offset)), n.vectorMaskOffset && (i.vectorMask = { Ofst: (0, s.xyToHorzVrtc)(n.vectorMaskOffset) }), n.effects) {
					let r = (0, s.serializeEffects)(n.effects, e, !0), { numModifyingFX: a } = r;
					i.Lefx = t(r, ["numModifyingFX"]);
				}
				let a = M(n);
				a && (i.blendOptions = a), n.effectsReferencePoint && (i.FXRefPoint = {
					Hrzn: n.effectsReferencePoint.x,
					Vrtc: n.effectsReferencePoint.y
				});
				let o = ne(n);
				o && (i.layerSpecific = o), i.compList = n.compList, r.layerSettings.push(i);
			}
			(0, s.writeVersionAndDescriptor)(e, "", "null", r, s.layerStateRoot);
		}, !0)), f && ((0, o.writeSignature)(e, "8BIM"), (0, o.writeSignature)(e, "extn"), (0, o.writeUint8)(e, 0), (0, o.writeZeros)(e, 3), (0, o.writeSection)(e, 2, () => {
			(0, s.writeVersionAndDescriptor)(e, "", "null", k(f));
		}, !0));
	}), p("PxSc", h("pixelSource"), (e, t) => {
		let n = (0, s.readVersionAndDescriptor)(e, !0);
		n.pixelSourceType === 0x76645053 ? t.pixelSource = {
			type: "vdPS",
			origin: {
				x: n.origin.Hrzn,
				y: n.origin.Vrtc
			},
			interpretation: {
				interpretAlpha: n.interpretation.interpretAlpha.split(".")[1],
				profile: n.interpretation.profile
			},
			frameReader: {
				type: "QTFR",
				link: {
					name: n.frameReader["Lnk "]["Nm  "],
					fullPath: n.frameReader["Lnk "].fullPath,
					originalPath: n.frameReader["Lnk "].originalPath,
					relativePath: n.frameReader["Lnk "].relPath,
					alias: n.frameReader["Lnk "].alis
				},
				mediaDescriptor: n.frameReader.mediaDescriptor
			},
			showAlteredVideo: n.showAlteredVideo
		} : e.log("Unknown pixelSourceType");
	}, (e, t) => {
		let n = t.pixelSource, r = {
			_name: "",
			_classID: "PixelSource",
			pixelSourceType: 0x76645053,
			descVersion: 1,
			origin: {
				Hrzn: n.origin.x,
				Vrtc: n.origin.y
			},
			interpretation: {
				_name: "",
				_classID: "footageInterpretation",
				Vrsn: 1,
				interpretAlpha: `alphaInterpretation.${n.interpretation.interpretAlpha}`,
				profile: n.interpretation.profile
			},
			frameReader: {
				_name: "",
				_classID: "FrameReader",
				frameReaderType: 0x51544652,
				descVersion: 1,
				"Lnk ": {
					_name: "",
					_classID: "ExternalFileLink",
					descVersion: 2,
					"Nm  ": n.frameReader.link.name,
					fullPath: n.frameReader.link.fullPath,
					originalPath: n.frameReader.link.originalPath,
					alis: n.frameReader.link.alias,
					relPath: n.frameReader.link.relativePath
				},
				mediaDescriptor: n.frameReader.mediaDescriptor
			},
			showAlteredVideo: n.showAlteredVideo
		};
		(0, s.writeVersionAndDescriptor)(e, "", "PixelSource", r);
	}), p("vstk", h("vectorStroke"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		t.vectorStroke = {
			strokeEnabled: r.strokeEnabled,
			fillEnabled: r.fillEnabled,
			lineWidth: (0, s.parseUnits)(r.strokeStyleLineWidth),
			lineDashOffset: (0, s.parseUnits)(r.strokeStyleLineDashOffset),
			miterLimit: r.strokeStyleMiterLimit,
			lineCapType: s.strokeStyleLineCapType.decode(r.strokeStyleLineCapType),
			lineJoinType: s.strokeStyleLineJoinType.decode(r.strokeStyleLineJoinType),
			lineAlignment: s.strokeStyleLineAlignment.decode(r.strokeStyleLineAlignment),
			scaleLock: r.strokeStyleScaleLock,
			strokeAdjust: r.strokeStyleStrokeAdjust,
			lineDashSet: (r.strokeStyleLineDashSet || []).map(s.parseUnits),
			blendMode: s.BlnM.decode(r.strokeStyleBlendMode),
			opacity: (0, s.parsePercent)(r.strokeStyleOpacity),
			content: (0, s.parseVectorContent)(r.strokeStyleContent),
			resolution: r.strokeStyleResolution
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.vectorStroke, r = {
			strokeStyleVersion: 2,
			strokeEnabled: !!n.strokeEnabled,
			fillEnabled: !!n.fillEnabled,
			strokeStyleLineWidth: n.lineWidth || {
				value: 3,
				units: "Points"
			},
			strokeStyleLineDashOffset: n.lineDashOffset || {
				value: 0,
				units: "Points"
			},
			strokeStyleMiterLimit: n.miterLimit ?? 100,
			strokeStyleLineCapType: s.strokeStyleLineCapType.encode(n.lineCapType),
			strokeStyleLineJoinType: s.strokeStyleLineJoinType.encode(n.lineJoinType),
			strokeStyleLineAlignment: s.strokeStyleLineAlignment.encode(n.lineAlignment),
			strokeStyleScaleLock: !!n.scaleLock,
			strokeStyleStrokeAdjust: !!n.strokeAdjust,
			strokeStyleLineDashSet: n.lineDashSet || [],
			strokeStyleBlendMode: s.BlnM.encode(n.blendMode),
			strokeStyleOpacity: (0, s.unitsPercent)(n.opacity ?? 1),
			strokeStyleContent: (0, s.serializeVectorContent)(n.content || {
				type: "color",
				color: {
					r: 0,
					g: 0,
					b: 0
				}
			}).descriptor,
			strokeStyleResolution: n.resolution ?? 72
		};
		(0, s.writeVersionAndDescriptor)(e, "", "strokeStyle", r);
	});
	function N(e) {
		return e === 2 ? {
			r: 0,
			g: 0,
			b: 0
		} : {
			r: 255,
			g: 255,
			b: 255
		};
	}
	p("artb", h("artboard"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e), i = r.artboardRect;
		t.artboard = {
			rect: {
				top: i["Top "],
				left: i.Left,
				bottom: i.Btom,
				right: i.Rght
			},
			guideIndices: r.guideIndeces,
			presetName: r.artboardPresetName
		}, r["Clr "] && (t.artboard.color = (0, s.parseColor)(r["Clr "])), r.artboardBackgroundType !== void 0 && (t.artboard.backgroundType = r.artboardBackgroundType), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.artboard, r = n.rect, i = {
			artboardRect: {
				"Top ": r.top,
				Left: r.left,
				Btom: r.bottom,
				Rght: r.right
			},
			guideIndeces: n.guideIndices || [],
			artboardPresetName: n.presetName || "",
			"Clr ": (0, s.serializeColor)(n.color ?? N(n.backgroundType)),
			artboardBackgroundType: n.backgroundType ?? 1
		};
		(0, s.writeVersionAndDescriptor)(e, "", "artboard", i);
	}), p("sn2P", h("usingAlignedRendering"), (e, t) => t.usingAlignedRendering = !!(0, a.readUint32)(e), (e, t) => (0, o.writeUint32)(e, +!!t.usingAlignedRendering));
	var P = [
		"unknown",
		"vector",
		"raster",
		"image stack"
	];
	function F(e) {
		let t = Object.assign(Object.assign({ style: s.warpStyle.decode(e.warpStyle) }, e.warpValues ? { values: e.warpValues } : { value: e.warpValue || 0 }), {
			perspective: e.warpPerspective || 0,
			perspectiveOther: e.warpPerspectiveOther || 0,
			rotate: s.Ornt.decode(e.warpRotate),
			bounds: e.bounds && {
				top: (0, s.parseUnitsOrNumber)(e.bounds["Top "]),
				left: (0, s.parseUnitsOrNumber)(e.bounds.Left),
				bottom: (0, s.parseUnitsOrNumber)(e.bounds.Btom),
				right: (0, s.parseUnitsOrNumber)(e.bounds.Rght)
			},
			uOrder: e.uOrder,
			vOrder: e.vOrder
		});
		(e.deformNumRows != null || e.deformNumCols != null) && (t.deformNumRows = e.deformNumRows, t.deformNumCols = e.deformNumCols);
		let n = e.customEnvelopeWarp;
		if (n) {
			t.customEnvelopeWarp = { meshPoints: [] };
			let e = n.meshPoints.find((e) => e.type === "Hrzn")?.values || [], r = n.meshPoints.find((e) => e.type === "Vrtc")?.values || [];
			for (let n = 0; n < e.length; n++) t.customEnvelopeWarp.meshPoints.push({
				x: e[n],
				y: r[n]
			});
			(n.quiltSliceX || n.quiltSliceY) && (t.customEnvelopeWarp.quiltSliceX = n.quiltSliceX?.[0]?.values || [], t.customEnvelopeWarp.quiltSliceY = n.quiltSliceY?.[0]?.values || []);
		}
		return t;
	}
	function re(e) {
		return e.deformNumCols != null || e.deformNumRows != null || e.customEnvelopeWarp?.quiltSliceX || e.customEnvelopeWarp?.quiltSliceY;
	}
	function ie(e, t) {
		let n = e.bounds, r = Object.assign(Object.assign({ warpStyle: s.warpStyle.encode(e.style) }, e.values ? { warpValues: e.values } : { warpValue: e.value || 0 }), {
			warpPerspective: e.perspective || 0,
			warpPerspectiveOther: e.perspectiveOther || 0,
			warpRotate: s.Ornt.encode(e.rotate),
			bounds: {
				"Top ": (0, s.unitsValue)(n && n.top || {
					units: "Pixels",
					value: 0
				}, "bounds.top"),
				Left: (0, s.unitsValue)(n && n.left || {
					units: "Pixels",
					value: 0
				}, "bounds.left"),
				Btom: (0, s.unitsValue)(n && n.bottom || {
					units: "Pixels",
					value: 0
				}, "bounds.bottom"),
				Rght: (0, s.unitsValue)(n && n.right || {
					units: "Pixels",
					value: 0
				}, "bounds.right")
			},
			uOrder: e.uOrder ?? t,
			vOrder: e.vOrder ?? t
		}), i = re(e);
		if (i) {
			let t = r;
			t.deformNumRows = e.deformNumRows || 0, t.deformNumCols = e.deformNumCols || 0;
		}
		let a = e.customEnvelopeWarp;
		if (a) {
			let e = a.meshPoints || [];
			if (i) {
				let t = r;
				t.customEnvelopeWarp = {
					_name: "",
					_classID: "customEnvelopeWarp",
					quiltSliceX: [{
						type: "quiltSliceX",
						values: a.quiltSliceX || []
					}],
					quiltSliceY: [{
						type: "quiltSliceY",
						values: a.quiltSliceY || []
					}],
					meshPoints: [{
						type: "Hrzn",
						values: e.map((e) => e.x)
					}, {
						type: "Vrtc",
						values: e.map((e) => e.y)
					}]
				};
			} else r.customEnvelopeWarp = {
				_name: "",
				_classID: "customEnvelopeWarp",
				meshPoints: [{
					type: "Hrzn",
					values: e.map((e) => e.x)
				}, {
					type: "Vrtc",
					values: e.map((e) => e.y)
				}]
			};
		}
		return r;
	}
	p("PlLd", (e) => !!e.placedLayer && !e.placedLayer.external, (e, t, n) => {
		if ((0, a.readSignature)(e) !== "plcL") throw Error("Invalid PlLd signature");
		if ((0, a.readInt32)(e) !== 3) throw Error("Invalid PlLd version");
		let r = (0, a.readPascalString)(e, 1), i = (0, a.readInt32)(e), o = (0, a.readInt32)(e);
		(0, a.readInt32)(e);
		let c = (0, a.readInt32)(e);
		if (!P[c]) throw Error("Invalid PlLd type");
		let l = [];
		for (let t = 0; t < 8; t++) l.push((0, a.readFloat64)(e));
		let u = (0, a.readInt32)(e);
		if (u !== 0) throw Error(`Invalid Warp version ${u}`);
		let d = (0, s.readVersionAndDescriptor)(e);
		t.placedLayer = t.placedLayer || {
			id: r,
			type: P[c],
			pageNumber: i,
			totalPages: o,
			transform: l,
			warp: F(d)
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.placedLayer;
		if ((0, o.writeSignature)(e, "plcL"), (0, o.writeInt32)(e, 3), !n.id || typeof n.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(n.id)) throw Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
		if ((0, o.writePascalString)(e, n.id, 1), (0, o.writeInt32)(e, n.pageNumber || 1), (0, o.writeInt32)(e, n.totalPages || 1), (0, o.writeInt32)(e, 16), P.indexOf(n.type) === -1) throw Error("Invalid placedLayer type");
		if ((0, o.writeInt32)(e, P.indexOf(n.type)), n.transform?.length !== 8) throw Error("Placed layer transform must have 8 values");
		for (let t = 0; t < 8; t++) (0, o.writeFloat64)(e, n.transform[t]);
		(0, o.writeInt32)(e, 0);
		let r = U(n), i = re(r) ? "quiltWarp" : "warp";
		(0, s.writeVersionAndDescriptor)(e, "", i, ie(r, 4), i);
	});
	var I = [
		"_name",
		"_classID",
		"presetKind",
		"Adjs"
	], ae = [
		"_name",
		"_classID",
		"Chnl",
		"Inpt",
		"Otpt",
		"Gmm "
	];
	function oe(e) {
		let t = Math.floor(e.byteLength / 4);
		return new Float32Array(e.buffer.slice(e.byteOffset, e.byteOffset + t * 4), 0, t);
	}
	function se(e) {
		let t = Math.floor(e.byteLength / 4);
		return new Uint32Array(e.buffer.slice(e.byteOffset, e.byteOffset + t * 4), 0, t);
	}
	function ce(e) {
		return new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
	}
	function le(e) {
		let t = [];
		for (let n = 0; n < e.length; n += 2) t.push({
			x: e[n],
			y: e[n + 1]
		});
		return t;
	}
	function ue(e) {
		let t = [];
		for (let n = 0; n < e.length; n++) t.push(e[n].x, e[n].y);
		return t;
	}
	function de(e) {
		return le(oe(e));
	}
	function L(e) {
		return {
			x: (0, s.parseUnits)(e.Hrzn),
			y: (0, s.parseUnits)(e.Vrtc)
		};
	}
	function fe(e) {
		return {
			_name: "",
			_classID: "Pnt ",
			Hrzn: (0, s.unitsValue)(e.x, "x"),
			Vrtc: (0, s.unitsValue)(e.y, "y")
		};
	}
	var pe = [
		["red", "R"],
		["orange", "O"],
		["yellow", "Y"],
		["green", "G"],
		["aqua", "A"],
		["blue", "B"],
		["purple", "P"],
		["magenta", "M"]
	], R = [
		["version", "CrVe"],
		["processVersion", "PrVN"],
		["processVersionCode", "PrVe"],
		["whiteBalance", "WBal"],
		["temperature", "Temp"],
		["tint", "Tint"],
		["exposure", "Ex12"],
		["contrast", "Cr12"],
		["highlights", "Hi12"],
		["shadows", "Sh12"],
		["whites", "Wh12"],
		["blacks", "Bk12"],
		["texture", "CrTx"],
		["clarity", "Cl12"],
		["dehaze", "Dhze"],
		["vibrance", "Vibr"],
		["saturation", "Strt"],
		["parametricCurve.shadows", "PC_S"],
		["parametricCurve.darks", "PC_D"],
		["parametricCurve.lights", "PC_L"],
		["parametricCurve.highlights", "PC_H"],
		["parametricCurve.shadowSplit", "PC_1"],
		["parametricCurve.midtoneSplit", "PC_2"],
		["parametricCurve.highlightSplit", "PC_3"],
		["pointCurve.composite", "Crv "],
		["pointCurve.red", "CrvR"],
		["pointCurve.green", "CrvG"],
		["pointCurve.blue", "CrvB"],
		...pe.map(([e, t]) => [`hsl.hue.${e}`, `HA_${t}`]),
		...pe.map(([e, t]) => [`hsl.saturation.${e}`, `SA_${t}`]),
		...pe.map(([e, t]) => [`hsl.luminance.${e}`, `LA_${t}`]),
		["colorGrading.shadows.hue", "STSH"],
		["colorGrading.shadows.saturation", "STSS"],
		["colorGrading.shadows.luminance", "CgSL"],
		["colorGrading.midtones.hue", "CgMH"],
		["colorGrading.midtones.saturation", "CgMS"],
		["colorGrading.midtones.luminance", "CgML"],
		["colorGrading.highlights.hue", "STHH"],
		["colorGrading.highlights.saturation", "STHS"],
		["colorGrading.highlights.luminance", "CgHL"],
		["colorGrading.global.hue", "CgGH"],
		["colorGrading.global.saturation", "CgGS"],
		["colorGrading.global.luminance", "CgGL"],
		["colorGrading.blending", "CgBl"],
		["colorGrading.balance", "STB "],
		["sharpening.amount", "Shrp"],
		["sharpening.radius", "ShpR"],
		["sharpening.detail", "ShpD"],
		["sharpening.masking", "ShpM"],
		["noiseReduction.luminance", "LNR "],
		["noiseReduction.luminanceDetail", "LNRD"],
		["noiseReduction.luminanceContrast", "LNRC"],
		["noiseReduction.color", "CNR "],
		["noiseReduction.colorDetail", "CNRD"],
		["noiseReduction.colorSmoothness", "CNRS"],
		["grain.amount", "GRNA"],
		["grain.size", "GRNS"],
		["grain.roughness", "GRNF"],
		["postCropVignette.amount", "PCVA"],
		["postCropVignette.midpoint", "PCVM"],
		["postCropVignette.feather", "PCVF"],
		["postCropVignette.roundness", "PCVR"]
	], z = [
		"Crv ",
		"CrvR",
		"CrvG",
		"CrvB"
	], me = 2783;
	function he(e, t) {
		let n = {};
		for (let [t, r] of R) {
			let i = e[r];
			if (i === void 0) continue;
			if (r === "WBal") i = i.split(".")[1];
			else if (z.includes(r)) {
				let e = i;
				i = [];
				for (let t = 0; t + 1 < e.length; t += 2) i.push({
					input: e[t],
					output: e[t + 1]
				});
			}
			let a = t.split("."), o = n;
			for (let e = 0; e < a.length - 1; e++) o = o[a[e]] = o[a[e]] ?? {};
			o[a[a.length - 1]] = i;
		}
		for (let n of Object.keys(e)) n !== "_name" && n !== "_classID" && !R.some((e) => e[1] === n) && t.logMissingFeatures && t.log(`Unhandled Camera Raw Filter setting: ${n}`);
		return n;
	}
	function B(e) {
		let t = {
			_name: "",
			_classID: s.cameraRawFilterClassID
		};
		for (let [n, r] of R) {
			let i = e;
			for (let e of n.split(".")) i = i?.[e];
			i !== void 0 && (r === "WBal" ? i = `WBal.${i}` : z.includes(r) ? i = i.flatMap((e) => [Math.round(e.input), Math.round(e.output)]) : typeof i == "number" && r !== "Ex12" && r !== "ShpR" && (i = Math.round(i)), t[r] = i);
		}
		return t;
	}
	function ge(e, t) {
		let n = {
			name: e["Nm  "],
			opacity: (0, s.parsePercent)(e.blendOptions.Opct),
			blendMode: s.BlnM.decode(e.blendOptions["Md  "]),
			enabled: e.enab,
			hasOptions: e.hasoptions,
			foregroundColor: (0, s.parseColor)(e.FrgC),
			backgroundColor: (0, s.parseColor)(e.BckC)
		};
		if ("Fltr" in e && e.Fltr._classID === s.cameraRawFilterClassID) return Object.assign(Object.assign({}, n), {
			type: "camera raw",
			filter: he(e.Fltr, t)
		});
		let r = (0, d.parseSmartFilter)(e.filterID, "Fltr" in e ? e.Fltr : void 0);
		if (r) return Object.assign(Object.assign({}, n), r);
		if ("Fltr" in e) switch (e.Fltr._classID) {
			case "boxblur": return Object.assign(Object.assign({}, n), {
				type: "box blur",
				filter: { radius: (0, s.parseUnits)(e.Fltr["Rds "]) }
			});
			case "GsnB": return Object.assign(Object.assign({}, n), {
				type: "gaussian blur",
				filter: { radius: (0, s.parseUnits)(e.Fltr["Rds "]) }
			});
			case "MtnB": return Object.assign(Object.assign({}, n), {
				type: "motion blur",
				filter: {
					angle: e.Fltr.Angl,
					distance: (0, s.parseUnits)(e.Fltr.Dstn)
				}
			});
			case "RdlB": return Object.assign(Object.assign({}, n), {
				type: "radial blur",
				filter: {
					amount: e.Fltr.Amnt,
					method: s.BlrM.decode(e.Fltr.BlrM),
					quality: s.BlrQ.decode(e.Fltr.BlrQ)
				}
			});
			case "shapeBlur": return Object.assign(Object.assign({}, n), {
				type: "shape blur",
				filter: {
					radius: (0, s.parseUnits)(e.Fltr["Rds "]),
					customShape: {
						name: e.Fltr.customShape["Nm  "],
						id: e.Fltr.customShape.Idnt
					}
				}
			});
			case "SmrB": return Object.assign(Object.assign({}, n), {
				type: "smart blur",
				filter: {
					radius: e.Fltr["Rds "],
					threshold: e.Fltr.Thsh,
					quality: s.SmBQ.decode(e.Fltr.SmBQ),
					mode: s.SmBM.decode(e.Fltr.SmBM)
				}
			});
			case "surfaceBlur": return Object.assign(Object.assign({}, n), {
				type: "surface blur",
				filter: {
					radius: (0, s.parseUnits)(e.Fltr["Rds "]),
					threshold: e.Fltr.Thsh
				}
			});
			case "Dspl": return Object.assign(Object.assign({}, n), {
				type: "displace",
				filter: {
					horizontalScale: e.Fltr.HrzS,
					verticalScale: e.Fltr.VrtS,
					displacementMap: s.DspM.decode(e.Fltr.DspM),
					undefinedAreas: s.UndA.decode(e.Fltr.UndA),
					displacementFile: {
						signature: e.Fltr.DspF.sig,
						path: e.Fltr.DspF.path
					}
				}
			});
			case "Pnch": return Object.assign(Object.assign({}, n), {
				type: "pinch",
				filter: { amount: e.Fltr.Amnt }
			});
			case "Plr ": return Object.assign(Object.assign({}, n), {
				type: "polar coordinates",
				filter: { conversion: s.Cnvr.decode(e.Fltr.Cnvr) }
			});
			case "Rple": return Object.assign(Object.assign({}, n), {
				type: "ripple",
				filter: {
					amount: e.Fltr.Amnt,
					size: s.RplS.decode(e.Fltr.RplS)
				}
			});
			case "Shr ": return Object.assign(Object.assign({}, n), {
				type: "shear",
				filter: {
					shearPoints: e.Fltr.ShrP.map((e) => ({
						x: e.Hrzn,
						y: e.Vrtc
					})),
					shearStart: e.Fltr.ShrS,
					shearEnd: e.Fltr.ShrE,
					undefinedAreas: s.UndA.decode(e.Fltr.UndA)
				}
			});
			case "Sphr": return Object.assign(Object.assign({}, n), {
				type: "spherize",
				filter: {
					amount: e.Fltr.Amnt,
					mode: s.SphM.decode(e.Fltr.SphM)
				}
			});
			case "Twrl": return Object.assign(Object.assign({}, n), {
				type: "twirl",
				filter: { angle: e.Fltr.Angl }
			});
			case "Wave": return Object.assign(Object.assign({}, n), {
				type: "wave",
				filter: {
					numberOfGenerators: e.Fltr.NmbG,
					type: s.Wvtp.decode(e.Fltr.Wvtp),
					wavelength: {
						min: e.Fltr.WLMn,
						max: e.Fltr.WLMx
					},
					amplitude: {
						min: e.Fltr.AmMn,
						max: e.Fltr.AmMx
					},
					scale: {
						x: e.Fltr.SclH,
						y: e.Fltr.SclV
					},
					randomSeed: e.Fltr.RndS,
					undefinedAreas: s.UndA.decode(e.Fltr.UndA)
				}
			});
			case "ZgZg": return Object.assign(Object.assign({}, n), {
				type: "zigzag",
				filter: {
					amount: e.Fltr.Amnt,
					ridges: e.Fltr.NmbR,
					style: s.ZZTy.decode(e.Fltr.ZZTy)
				}
			});
			case "AdNs": return Object.assign(Object.assign({}, n), {
				type: "add noise",
				filter: {
					amount: (0, s.parsePercent)(e.Fltr.Nose),
					distribution: s.Dstr.decode(e.Fltr.Dstr),
					monochromatic: e.Fltr.Mnch,
					randomSeed: e.Fltr.FlRs
				}
			});
			case "DstS": return Object.assign(Object.assign({}, n), {
				type: "dust and scratches",
				filter: {
					radius: e.Fltr["Rds "],
					threshold: e.Fltr.Thsh
				}
			});
			case "Mdn ": return Object.assign(Object.assign({}, n), {
				type: "median",
				filter: { radius: (0, s.parseUnits)(e.Fltr["Rds "]) }
			});
			case "denoise": return Object.assign(Object.assign({}, n), {
				type: "reduce noise",
				filter: {
					preset: e.Fltr.preset,
					removeJpegArtifact: e.Fltr.removeJPEGArtifact,
					reduceColorNoise: (0, s.parsePercent)(e.Fltr.ClNs),
					sharpenDetails: (0, s.parsePercent)(e.Fltr.Shrp),
					channelDenoise: e.Fltr.channelDenoise.map((e) => Object.assign({
						channels: e.Chnl.map(s.Chnl.decode),
						amount: e.Amnt
					}, e.EdgF ? { preserveDetails: e.EdgF } : {}))
				}
			});
			case "ClrH": return Object.assign(Object.assign({}, n), {
				type: "color halftone",
				filter: {
					radius: e.Fltr["Rds "],
					angle1: e.Fltr.Ang1,
					angle2: e.Fltr.Ang2,
					angle3: e.Fltr.Ang3,
					angle4: e.Fltr.Ang4
				}
			});
			case "Crst": return Object.assign(Object.assign({}, n), {
				type: "crystallize",
				filter: {
					cellSize: e.Fltr.ClSz,
					randomSeed: e.Fltr.FlRs
				}
			});
			case "Mztn": return Object.assign(Object.assign({}, n), {
				type: "mezzotint",
				filter: {
					type: s.MztT.decode(e.Fltr.MztT),
					randomSeed: e.Fltr.FlRs
				}
			});
			case "Msc ": return Object.assign(Object.assign({}, n), {
				type: "mosaic",
				filter: { cellSize: (0, s.parseUnits)(e.Fltr.ClSz) }
			});
			case "Pntl": return Object.assign(Object.assign({}, n), {
				type: "pointillize",
				filter: {
					cellSize: e.Fltr.ClSz,
					randomSeed: e.Fltr.FlRs
				}
			});
			case "Clds": return Object.assign(Object.assign({}, n), {
				type: "clouds",
				filter: { randomSeed: e.Fltr.FlRs }
			});
			case "DfrC": return Object.assign(Object.assign({}, n), {
				type: "difference clouds",
				filter: { randomSeed: e.Fltr.FlRs }
			});
			case "Fbrs": return Object.assign(Object.assign({}, n), {
				type: "fibers",
				filter: {
					variance: e.Fltr.Vrnc,
					strength: e.Fltr.Strg,
					randomSeed: e.Fltr.RndS
				}
			});
			case "LnsF": return Object.assign(Object.assign({}, n), {
				type: "lens flare",
				filter: {
					brightness: e.Fltr.Brgh,
					position: {
						x: e.Fltr.FlrC.Hrzn,
						y: e.Fltr.FlrC.Vrtc
					},
					lensType: s.Lns.decode(e.Fltr["Lns "])
				}
			});
			case "smartSharpen": return Object.assign(Object.assign({}, n), {
				type: "smart sharpen",
				filter: {
					amount: (0, s.parsePercent)(e.Fltr.Amnt),
					radius: (0, s.parseUnits)(e.Fltr["Rds "]),
					threshold: e.Fltr.Thsh,
					angle: e.Fltr.Angl,
					moreAccurate: e.Fltr.moreAccurate,
					blur: s.blurType.decode(e.Fltr.blur),
					preset: e.Fltr.preset,
					shadow: {
						fadeAmount: (0, s.parsePercent)(e.Fltr.sdwM.Amnt),
						tonalWidth: (0, s.parsePercent)(e.Fltr.sdwM.Wdth),
						radius: e.Fltr.sdwM["Rds "]
					},
					highlight: {
						fadeAmount: (0, s.parsePercent)(e.Fltr.hglM.Amnt),
						tonalWidth: (0, s.parsePercent)(e.Fltr.hglM.Wdth),
						radius: e.Fltr.hglM["Rds "]
					}
				}
			});
			case "UnsM": return Object.assign(Object.assign({}, n), {
				type: "unsharp mask",
				filter: {
					amount: (0, s.parsePercent)(e.Fltr.Amnt),
					radius: (0, s.parseUnits)(e.Fltr["Rds "]),
					threshold: e.Fltr.Thsh
				}
			});
			case "Dfs ": return Object.assign(Object.assign({}, n), {
				type: "diffuse",
				filter: {
					mode: s.DfsM.decode(e.Fltr["Md  "]),
					randomSeed: e.Fltr.FlRs
				}
			});
			case "Embs": return Object.assign(Object.assign({}, n), {
				type: "emboss",
				filter: {
					angle: e.Fltr.Angl,
					height: e.Fltr.Hght,
					amount: e.Fltr.Amnt
				}
			});
			case "Extr": return Object.assign(Object.assign({}, n), {
				type: "extrude",
				filter: {
					type: s.ExtT.decode(e.Fltr.ExtT),
					size: e.Fltr.ExtS,
					depth: e.Fltr.ExtD,
					depthMode: s.ExtR.decode(e.Fltr.ExtR),
					randomSeed: e.Fltr.FlRs,
					solidFrontFaces: e.Fltr.ExtF,
					maskIncompleteBlocks: e.Fltr.ExtM
				}
			});
			case "Tls ": return Object.assign(Object.assign({}, n), {
				type: "tiles",
				filter: {
					numberOfTiles: e.Fltr.TlNm,
					maximumOffset: e.Fltr.TlOf,
					fillEmptyAreaWith: s.FlCl.decode(e.Fltr.FlCl),
					randomSeed: e.Fltr.FlRs
				}
			});
			case "TrcC": return Object.assign(Object.assign({}, n), {
				type: "trace contour",
				filter: {
					level: e.Fltr["Lvl "],
					edge: s.CntE.decode(e.Fltr["Edg "])
				}
			});
			case "Wnd ": return Object.assign(Object.assign({}, n), {
				type: "wind",
				filter: {
					method: s.WndM.decode(e.Fltr.WndM),
					direction: s.Drct.decode(e.Fltr.Drct)
				}
			});
			case "Dntr": return Object.assign(Object.assign({}, n), {
				type: "de-interlace",
				filter: {
					eliminate: s.IntE.decode(e.Fltr.IntE),
					newFieldsBy: s.IntC.decode(e.Fltr.IntC)
				}
			});
			case "Cstm": return Object.assign(Object.assign({}, n), {
				type: "custom",
				filter: {
					scale: e.Fltr["Scl "],
					offset: e.Fltr.Ofst,
					matrix: e.Fltr.Mtrx
				}
			});
			case "HghP": return Object.assign(Object.assign({}, n), {
				type: "high pass",
				filter: { radius: (0, s.parseUnits)(e.Fltr["Rds "]) }
			});
			case "Mxm ": return Object.assign(Object.assign({}, n), {
				type: "maximum",
				filter: { radius: (0, s.parseUnits)(e.Fltr["Rds "]) }
			});
			case "Mnm ": return Object.assign(Object.assign({}, n), {
				type: "minimum",
				filter: { radius: (0, s.parseUnits)(e.Fltr["Rds "]) }
			});
			case "Ofst": return Object.assign(Object.assign({}, n), {
				type: "offset",
				filter: {
					horizontal: e.Fltr.Hrzn,
					vertical: e.Fltr.Vrtc,
					undefinedAreas: s.FlMd.decode(e.Fltr["Fl  "])
				}
			});
			case "rigidTransform": return Object.assign(Object.assign({}, n), {
				type: "puppet",
				filter: {
					rigidType: e.Fltr.rigidType,
					bounds: [
						{
							x: e.Fltr.PuX0,
							y: e.Fltr.PuY0
						},
						{
							x: e.Fltr.PuX1,
							y: e.Fltr.PuY1
						},
						{
							x: e.Fltr.PuX2,
							y: e.Fltr.PuY2
						},
						{
							x: e.Fltr.PuX3,
							y: e.Fltr.PuY3
						}
					],
					puppetShapeList: (e.Fltr.puppetShapeList || []).map((e) => ({
						rigidType: e.rigidType,
						originalVertexArray: de(e.originalVertexArray),
						deformedVertexArray: de(e.deformedVertexArray),
						indexArray: Array.from(se(e.indexArray)),
						pinOffsets: le(e.pinOffsets),
						posFinalPins: le(e.posFinalPins),
						pinVertexIndices: e.pinVertexIndices,
						selectedPin: e.selectedPin,
						pinPosition: le(e.PinP),
						pinRotation: e.PnRt,
						pinOverlay: e.PnOv,
						pinDepth: e.PnDp,
						meshQuality: e.meshQuality,
						meshExpansion: e.meshExpansion,
						meshRigidity: e.meshRigidity,
						imageResolution: e.imageResolution,
						meshBoundaryPath: { pathComponents: e.meshBoundaryPath.pathComponents.map((e) => ({
							shapeOperation: e.shapeOperation.split(".")[1],
							paths: e.SbpL.map((e) => ({
								closed: e.Clsp,
								points: e["Pts "].map((e) => ({
									anchor: L(e.Anch),
									forward: L(e["Fwd "]),
									backward: L(e["Bwd "]),
									smooth: e.Smoo
								}))
							}))
						})) }
					}))
				}
			});
			case "PbPl": {
				let t = [], r = e.Fltr;
				for (let e = 0; e < f.length && r[`PN${f[e]}a`]; e++) for (let n = 0; n < f.length && r[`PN${f[e]}${f[n]}`]; n++) t.push({
					name: r[`PN${f[e]}${f[n]}`],
					value: r[`PF${f[e]}${f[n]}`]
				});
				return Object.assign(Object.assign({}, n), {
					type: "oil paint plugin",
					filter: {
						name: e.Fltr.KnNm,
						gpu: e.Fltr.GpuY,
						lighting: e.Fltr.LIWy,
						parameters: t
					}
				});
			}
			case "HsbP": return Object.assign(Object.assign({}, n), {
				type: "hsb/hsl",
				filter: {
					inputMode: s.ClrS.decode(e.Fltr.Inpt),
					rowOrder: s.ClrS.decode(e.Fltr.Otpt)
				}
			});
			case "oilPaint": return Object.assign(Object.assign({}, n), {
				type: "oil paint",
				filter: {
					lightingOn: e.Fltr.lightingOn,
					stylization: e.Fltr.stylization,
					cleanliness: e.Fltr.cleanliness,
					brushScale: e.Fltr.brushScale,
					microBrush: e.Fltr.microBrush,
					lightDirection: e.Fltr.LghD,
					specularity: e.Fltr.specularity
				}
			});
			case "LqFy": return Object.assign(Object.assign({}, n), {
				type: "liquify",
				filter: { liquifyMesh: e.Fltr.LqMe }
			});
			case "perspectiveWarpTransform": return Object.assign(Object.assign({}, n), {
				type: "perspective warp",
				filter: {
					vertices: e.Fltr.vertices.map(L),
					warpedVertices: e.Fltr.warpedVertices.map(L),
					quads: e.Fltr.quads.map((e) => e.indices)
				}
			});
			case "Crvs": return Object.assign(Object.assign({}, n), {
				type: "curves",
				filter: Object.assign(Object.assign({}, e.Fltr.presetKind === void 0 ? {} : { presetKind: s.presetKindType.decode(e.Fltr.presetKind) }), e.Fltr.Adjs ? { adjustments: e.Fltr.Adjs.map((e) => {
					let t = e.Chnl.map(s.Chnl.decode);
					if (e["Crv "]) return {
						channels: t,
						curve: e["Crv "].map((e) => {
							let t = {
								x: e.Hrzn,
								y: e.Vrtc
							};
							return e.Cnty && (t.curved = !0), t;
						})
					};
					if (e.Mpng) return {
						channels: t,
						values: e.Mpng
					};
					throw Error("Unknown curve adjustment");
				}) } : {})
			});
			case "Lvls": {
				let r = e.Fltr.Adjs, i = (e, t) => Object.keys(e).every((e) => t.indexOf(e) !== -1);
				if (!i(e.Fltr, I) || r && !r.every((e) => i(e, ae))) {
					if (t.throwForMissingFeatures) throw Error("Unknown levels filter settings");
					t.logMissingFeatures && t.log("Skipped levels smart filter with unknown settings");
					return;
				}
				return Object.assign(Object.assign({}, n), {
					type: "levels",
					filter: Object.assign(Object.assign({}, e.Fltr.presetKind === void 0 ? {} : { presetKind: s.presetKindType.decode(e.Fltr.presetKind) }), r ? { adjustments: r.map((e) => {
						let t = { channels: e.Chnl.map(s.Chnl.decode) };
						return e.Inpt && (t.shadowInput = e.Inpt[0], t.highlightInput = e.Inpt[1]), e.Otpt && (t.shadowOutput = e.Otpt[0], t.highlightOutput = e.Otpt[1]), e["Gmm "] !== void 0 && (t.midtoneInput = e["Gmm "]), t;
					}) } : {})
				});
			}
			case "BrgC": return Object.assign(Object.assign({}, n), {
				type: "brightness/contrast",
				filter: {
					brightness: e.Fltr.Brgh,
					contrast: e.Fltr.Cntr,
					useLegacy: !!e.Fltr.useLegacy
				}
			});
			default:
				if (t.throwForMissingFeatures) throw Error(`Unknown filter classId: ${e.Fltr._classID}`);
				t.logMissingFeatures && t.log(`Unhandled smart filter: ${e.Fltr._classID} (${e["Nm  "]})`);
				return;
		}
		else switch (e.filterID) {
			case 0x41767267: return Object.assign(Object.assign({}, n), { type: "average" });
			case 0x426c7220: return Object.assign(Object.assign({}, n), { type: "blur" });
			case 0x426c724d: return Object.assign(Object.assign({}, n), { type: "blur more" });
			case 0x44737063: return Object.assign(Object.assign({}, n), { type: "despeckle" });
			case 0x46637420: return Object.assign(Object.assign({}, n), { type: "facet" });
			case 0x4672676d: return Object.assign(Object.assign({}, n), { type: "fragment" });
			case 0x53687270: return Object.assign(Object.assign({}, n), { type: "sharpen" });
			case 0x53687245: return Object.assign(Object.assign({}, n), { type: "sharpen edges" });
			case 0x5368724d: return Object.assign(Object.assign({}, n), { type: "sharpen more" });
			case 0x466e6445: return Object.assign(Object.assign({}, n), { type: "find edges" });
			case 0x536c727a: return Object.assign(Object.assign({}, n), { type: "solarize" });
			case 0x4e545343: return Object.assign(Object.assign({}, n), { type: "ntsc colors" });
			case 0x496e7672: return Object.assign(Object.assign({}, n), { type: "invert" });
			default:
				if (t.throwForMissingFeatures) throw Error(`Unknown filterID: ${e.filterID}`);
				t.logMissingFeatures && t.log(`Unhandled smart filter: ${e.filterID} (${e["Nm  "]})`);
				return;
		}
	}
	function _e(e, t) {
		return {
			enabled: e.enab,
			validAtPosition: e.validAtPosition,
			maskEnabled: e.filterMaskEnable,
			maskLinked: e.filterMaskLinked,
			maskExtendWithWhite: e.filterMaskExtendWithWhite,
			list: e.filterFXList.map((e) => ge(e, t)).filter((e) => !!e)
		};
	}
	function V(e) {
		return (0, s.unitsValue)(e.radius, "radius");
	}
	function H(e) {
		let t = {
			_name: "",
			_classID: "filterFX",
			"Nm  ": e.name,
			blendOptions: {
				_name: "",
				_classID: "blendOptions",
				Opct: (0, s.unitsPercentF)(e.opacity),
				"Md  ": s.BlnM.encode(e.blendMode)
			},
			enab: e.enabled,
			hasoptions: e.hasOptions,
			FrgC: (0, s.serializeColor)(e.foregroundColor),
			BckC: (0, s.serializeColor)(e.backgroundColor)
		};
		switch (e.type) {
			case "average": return Object.assign(Object.assign({}, t), { filterID: 0x41767267 });
			case "blur": return Object.assign(Object.assign({}, t), { filterID: 0x426c7220 });
			case "blur more": return Object.assign(Object.assign({}, t), { filterID: 0x426c724d });
			case "box blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Box Blur",
					_classID: "boxblur",
					"Rds ": V(e.filter)
				},
				filterID: 697
			});
			case "gaussian blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Gaussian Blur",
					_classID: "GsnB",
					"Rds ": V(e.filter)
				},
				filterID: 0x47736e42
			});
			case "motion blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Motion Blur",
					_classID: "MtnB",
					Angl: e.filter.angle,
					Dstn: (0, s.unitsValue)(e.filter.distance, "distance")
				},
				filterID: 0x4d746e42
			});
			case "radial blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Radial Blur",
					_classID: "RdlB",
					Amnt: e.filter.amount,
					BlrM: s.BlrM.encode(e.filter.method),
					BlrQ: s.BlrQ.encode(e.filter.quality)
				},
				filterID: 0x52646c42
			});
			case "shape blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Shape Blur",
					_classID: "shapeBlur",
					"Rds ": V(e.filter),
					customShape: {
						_name: "",
						_classID: "customShape",
						"Nm  ": e.filter.customShape.name,
						Idnt: e.filter.customShape.id
					}
				},
				filterID: 702
			});
			case "smart blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Smart Blur",
					_classID: "SmrB",
					"Rds ": e.filter.radius,
					Thsh: e.filter.threshold,
					SmBQ: s.SmBQ.encode(e.filter.quality),
					SmBM: s.SmBM.encode(e.filter.mode)
				},
				filterID: 0x536d7242
			});
			case "surface blur": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Surface Blur",
					_classID: "surfaceBlur",
					"Rds ": V(e.filter),
					Thsh: e.filter.threshold
				},
				filterID: 701
			});
			case "displace": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Displace",
					_classID: "Dspl",
					HrzS: e.filter.horizontalScale,
					VrtS: e.filter.verticalScale,
					DspM: s.DspM.encode(e.filter.displacementMap),
					UndA: s.UndA.encode(e.filter.undefinedAreas),
					DspF: {
						sig: e.filter.displacementFile.signature,
						path: e.filter.displacementFile.path
					}
				},
				filterID: 0x4473706c
			});
			case "pinch": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Pinch",
					_classID: "Pnch",
					Amnt: e.filter.amount
				},
				filterID: 0x506e6368
			});
			case "polar coordinates": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Polar Coordinates",
					_classID: "Plr ",
					Cnvr: s.Cnvr.encode(e.filter.conversion)
				},
				filterID: 0x506c7220
			});
			case "ripple": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Ripple",
					_classID: "Rple",
					Amnt: e.filter.amount,
					RplS: s.RplS.encode(e.filter.size)
				},
				filterID: 0x52706c65
			});
			case "shear": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Shear",
					_classID: "Shr ",
					ShrP: e.filter.shearPoints.map((e) => ({
						_name: "",
						_classID: "Pnt ",
						Hrzn: e.x,
						Vrtc: e.y
					})),
					UndA: s.UndA.encode(e.filter.undefinedAreas),
					ShrS: e.filter.shearStart,
					ShrE: e.filter.shearEnd
				},
				filterID: 0x53687220
			});
			case "spherize": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Spherize",
					_classID: "Sphr",
					Amnt: e.filter.amount,
					SphM: s.SphM.encode(e.filter.mode)
				},
				filterID: 0x53706872
			});
			case "twirl": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Twirl",
					_classID: "Twrl",
					Angl: e.filter.angle
				},
				filterID: 0x5477726c
			});
			case "wave": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Wave",
					_classID: "Wave",
					Wvtp: s.Wvtp.encode(e.filter.type),
					NmbG: e.filter.numberOfGenerators,
					WLMn: e.filter.wavelength.min,
					WLMx: e.filter.wavelength.max,
					AmMn: e.filter.amplitude.min,
					AmMx: e.filter.amplitude.max,
					SclH: e.filter.scale.x,
					SclV: e.filter.scale.y,
					UndA: s.UndA.encode(e.filter.undefinedAreas),
					RndS: e.filter.randomSeed
				},
				filterID: 0x57617665
			});
			case "zigzag": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "ZigZag",
					_classID: "ZgZg",
					Amnt: e.filter.amount,
					NmbR: e.filter.ridges,
					ZZTy: s.ZZTy.encode(e.filter.style)
				},
				filterID: 0x5a675a67
			});
			case "add noise": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Add Noise",
					_classID: "AdNs",
					Dstr: s.Dstr.encode(e.filter.distribution),
					Nose: (0, s.unitsPercentF)(e.filter.amount),
					Mnch: e.filter.monochromatic,
					FlRs: e.filter.randomSeed
				},
				filterID: 0x41644e73
			});
			case "despeckle": return Object.assign(Object.assign({}, t), { filterID: 0x44737063 });
			case "dust and scratches": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Dust & Scratches",
					_classID: "DstS",
					"Rds ": e.filter.radius,
					Thsh: e.filter.threshold
				},
				filterID: 0x44737453
			});
			case "median": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Median",
					_classID: "Mdn ",
					"Rds ": V(e.filter)
				},
				filterID: 0x4d646e20
			});
			case "reduce noise": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Reduce Noise",
					_classID: "denoise",
					ClNs: (0, s.unitsPercentF)(e.filter.reduceColorNoise),
					Shrp: (0, s.unitsPercentF)(e.filter.sharpenDetails),
					removeJPEGArtifact: e.filter.removeJpegArtifact,
					channelDenoise: e.filter.channelDenoise.map((e) => Object.assign({
						_name: "",
						_classID: "channelDenoiseParams",
						Chnl: e.channels.map((e) => s.Chnl.encode(e)),
						Amnt: e.amount
					}, e.preserveDetails ? { EdgF: e.preserveDetails } : {})),
					preset: e.filter.preset
				},
				filterID: 633
			});
			case "color halftone": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Color Halftone",
					_classID: "ClrH",
					"Rds ": e.filter.radius,
					Ang1: e.filter.angle1,
					Ang2: e.filter.angle2,
					Ang3: e.filter.angle3,
					Ang4: e.filter.angle4
				},
				filterID: 0x436c7248
			});
			case "crystallize": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Crystallize",
					_classID: "Crst",
					ClSz: e.filter.cellSize,
					FlRs: e.filter.randomSeed
				},
				filterID: 0x43727374
			});
			case "facet": return Object.assign(Object.assign({}, t), { filterID: 0x46637420 });
			case "fragment": return Object.assign(Object.assign({}, t), { filterID: 0x4672676d });
			case "mezzotint": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Mezzotint",
					_classID: "Mztn",
					MztT: s.MztT.encode(e.filter.type),
					FlRs: e.filter.randomSeed
				},
				filterID: 0x4d7a746e
			});
			case "mosaic": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Mosaic",
					_classID: "Msc ",
					ClSz: (0, s.unitsValue)(e.filter.cellSize, "cellSize")
				},
				filterID: 0x4d736320
			});
			case "pointillize": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Pointillize",
					_classID: "Pntl",
					ClSz: e.filter.cellSize,
					FlRs: e.filter.randomSeed
				},
				filterID: 0x506e746c
			});
			case "clouds": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Clouds",
					_classID: "Clds",
					FlRs: e.filter.randomSeed
				},
				filterID: 0x436c6473
			});
			case "difference clouds": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Difference Clouds",
					_classID: "DfrC",
					FlRs: e.filter.randomSeed
				},
				filterID: 0x44667243
			});
			case "fibers": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Fibers",
					_classID: "Fbrs",
					Vrnc: e.filter.variance,
					Strg: e.filter.strength,
					RndS: e.filter.randomSeed
				},
				filterID: 0x46627273
			});
			case "lens flare": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Lens Flare",
					_classID: "LnsF",
					Brgh: e.filter.brightness,
					FlrC: {
						_name: "",
						_classID: "Pnt ",
						Hrzn: e.filter.position.x,
						Vrtc: e.filter.position.y
					},
					"Lns ": s.Lns.encode(e.filter.lensType)
				},
				filterID: 0x4c6e7346
			});
			case "sharpen": return Object.assign(Object.assign({}, t), { filterID: 0x53687270 });
			case "sharpen edges": return Object.assign(Object.assign({}, t), { filterID: 0x53687245 });
			case "sharpen more": return Object.assign(Object.assign({}, t), { filterID: 0x5368724d });
			case "smart sharpen": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Smart Sharpen",
					_classID: "smartSharpen",
					Amnt: (0, s.unitsPercentF)(e.filter.amount),
					"Rds ": V(e.filter),
					Thsh: e.filter.threshold,
					Angl: e.filter.angle,
					moreAccurate: e.filter.moreAccurate,
					blur: s.blurType.encode(e.filter.blur),
					preset: e.filter.preset,
					sdwM: {
						_name: "Parameters",
						_classID: "adaptCorrectTones",
						Amnt: (0, s.unitsPercentF)(e.filter.shadow.fadeAmount),
						Wdth: (0, s.unitsPercentF)(e.filter.shadow.tonalWidth),
						"Rds ": e.filter.shadow.radius
					},
					hglM: {
						_name: "Parameters",
						_classID: "adaptCorrectTones",
						Amnt: (0, s.unitsPercentF)(e.filter.highlight.fadeAmount),
						Wdth: (0, s.unitsPercentF)(e.filter.highlight.tonalWidth),
						"Rds ": e.filter.highlight.radius
					}
				},
				filterID: 698
			});
			case "unsharp mask": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Unsharp Mask",
					_classID: "UnsM",
					Amnt: (0, s.unitsPercentF)(e.filter.amount),
					"Rds ": V(e.filter),
					Thsh: e.filter.threshold
				},
				filterID: 0x556e734d
			});
			case "diffuse": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Diffuse",
					_classID: "Dfs ",
					"Md  ": s.DfsM.encode(e.filter.mode),
					FlRs: e.filter.randomSeed
				},
				filterID: 0x44667320
			});
			case "emboss": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Emboss",
					_classID: "Embs",
					Angl: e.filter.angle,
					Hght: e.filter.height,
					Amnt: e.filter.amount
				},
				filterID: 0x456d6273
			});
			case "extrude": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Extrude",
					_classID: "Extr",
					ExtS: e.filter.size,
					ExtD: e.filter.depth,
					ExtF: e.filter.solidFrontFaces,
					ExtM: e.filter.maskIncompleteBlocks,
					ExtT: s.ExtT.encode(e.filter.type),
					ExtR: s.ExtR.encode(e.filter.depthMode),
					FlRs: e.filter.randomSeed
				},
				filterID: 0x45787472
			});
			case "find edges": return Object.assign(Object.assign({}, t), { filterID: 0x466e6445 });
			case "solarize": return Object.assign(Object.assign({}, t), { filterID: 0x536c727a });
			case "tiles": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Tiles",
					_classID: "Tls ",
					TlNm: e.filter.numberOfTiles,
					TlOf: e.filter.maximumOffset,
					FlCl: s.FlCl.encode(e.filter.fillEmptyAreaWith),
					FlRs: e.filter.randomSeed
				},
				filterID: 0x546c7320
			});
			case "trace contour": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Trace Contour",
					_classID: "TrcC",
					"Lvl ": e.filter.level,
					"Edg ": s.CntE.encode(e.filter.edge)
				},
				filterID: 0x54726343
			});
			case "wind": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Wind",
					_classID: "Wnd ",
					WndM: s.WndM.encode(e.filter.method),
					Drct: s.Drct.encode(e.filter.direction)
				},
				filterID: 0x576e6420
			});
			case "de-interlace": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "De-Interlace",
					_classID: "Dntr",
					IntE: s.IntE.encode(e.filter.eliminate),
					IntC: s.IntC.encode(e.filter.newFieldsBy)
				},
				filterID: 0x446e7472
			});
			case "ntsc colors": return Object.assign(Object.assign({}, t), { filterID: 0x4e545343 });
			case "invert": return Object.assign(Object.assign({}, t), { filterID: 0x496e7672 });
			case "custom": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Custom",
					_classID: "Cstm",
					"Scl ": e.filter.scale,
					Ofst: e.filter.offset,
					Mtrx: e.filter.matrix
				},
				filterID: 0x4373746d
			});
			case "high pass": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "High Pass",
					_classID: "HghP",
					"Rds ": V(e.filter)
				},
				filterID: 0x48676850
			});
			case "maximum": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Maximum",
					_classID: "Mxm ",
					"Rds ": V(e.filter)
				},
				filterID: 0x4d786d20
			});
			case "minimum": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Minimum",
					_classID: "Mnm ",
					"Rds ": V(e.filter)
				},
				filterID: 0x4d6e6d20
			});
			case "offset": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Offset",
					_classID: "Ofst",
					Hrzn: e.filter.horizontal,
					Vrtc: e.filter.vertical,
					"Fl  ": s.FlMd.encode(e.filter.undefinedAreas)
				},
				filterID: 0x4f667374
			});
			case "puppet": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Rigid Transform",
					_classID: "rigidTransform",
					null: ["Ordn.Trgt"],
					rigidType: e.filter.rigidType,
					puppetShapeList: (e.filter.puppetShapeList || []).map((e) => ({
						_name: "",
						_classID: "puppetShape",
						rigidType: e.rigidType,
						VrsM: 1,
						VrsN: 0,
						originalVertexArray: ce(new Float32Array(ue(e.originalVertexArray))),
						deformedVertexArray: ce(new Float32Array(ue(e.deformedVertexArray))),
						indexArray: ce(new Uint32Array(e.indexArray)),
						pinOffsets: ue(e.pinOffsets),
						posFinalPins: ue(e.posFinalPins),
						pinVertexIndices: e.pinVertexIndices,
						PinP: ue(e.pinPosition),
						PnRt: e.pinRotation,
						PnOv: e.pinOverlay,
						PnDp: e.pinDepth,
						meshQuality: e.meshQuality,
						meshExpansion: e.meshExpansion,
						meshRigidity: e.meshRigidity,
						imageResolution: e.imageResolution,
						meshBoundaryPath: {
							_name: "",
							_classID: "pathClass",
							pathComponents: e.meshBoundaryPath.pathComponents.map((e) => ({
								_name: "",
								_classID: "PaCm",
								shapeOperation: `shapeOperation.${e.shapeOperation}`,
								SbpL: e.paths.map((e) => ({
									_name: "",
									_classID: "Sbpl",
									Clsp: e.closed,
									"Pts ": e.points.map((e) => ({
										_name: "",
										_classID: "Pthp",
										Anch: fe(e.anchor),
										"Fwd ": fe(e.forward),
										"Bwd ": fe(e.backward),
										Smoo: e.smooth
									}))
								}))
							}))
						},
						selectedPin: e.selectedPin
					})),
					PuX0: e.filter.bounds[0].x,
					PuX1: e.filter.bounds[1].x,
					PuX2: e.filter.bounds[2].x,
					PuX3: e.filter.bounds[3].x,
					PuY0: e.filter.bounds[0].y,
					PuY1: e.filter.bounds[1].y,
					PuY2: e.filter.bounds[2].y,
					PuY3: e.filter.bounds[3].y
				},
				filterID: 991
			});
			case "oil paint plugin": {
				let n = {};
				for (let t = 0; t < e.filter.parameters.length; t++) {
					let { name: r, value: i } = e.filter.parameters[t], a = `${f[Math.floor(t / f.length)]}${f[t % f.length]}`;
					n[`PN${a}`] = r, n[`PT${a}`] = 0, n[`PF${a}`] = i;
				}
				return Object.assign(Object.assign({}, t), {
					Fltr: Object.assign({
						_name: "Oil Paint Plugin",
						_classID: "PbPl",
						KnNm: e.filter.name,
						GpuY: e.filter.gpu,
						LIWy: e.filter.lighting,
						FPth: "1"
					}, n),
					filterID: 0x5062506c
				});
			}
			case "oil paint": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Oil Paint",
					_classID: "oilPaint",
					lightingOn: e.filter.lightingOn,
					stylization: e.filter.stylization,
					cleanliness: e.filter.cleanliness,
					brushScale: e.filter.brushScale,
					microBrush: e.filter.microBrush,
					LghD: e.filter.lightDirection,
					specularity: e.filter.specularity
				},
				filterID: 1122
			});
			case "liquify": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Liquify",
					_classID: "LqFy",
					LqMe: e.filter.liquifyMesh
				},
				filterID: 0x4c714679
			});
			case "perspective warp": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Perspective Warp",
					_classID: "perspectiveWarpTransform",
					vertices: e.filter.vertices.map(fe),
					warpedVertices: e.filter.warpedVertices.map(fe),
					quads: e.filter.quads.map((e) => ({
						_name: "",
						_classID: "quadIndices",
						indices: e
					}))
				},
				filterID: 442
			});
			case "curves": return Object.assign(Object.assign({}, t), {
				Fltr: Object.assign(Object.assign({
					_name: "Curves",
					_classID: "Crvs"
				}, e.filter.presetKind === void 0 ? {} : { presetKind: s.presetKindType.encode(e.filter.presetKind) }), e.filter.adjustments ? { Adjs: e.filter.adjustments.map((e) => "curve" in e ? {
					_name: "",
					_classID: "CrvA",
					Chnl: e.channels.map(s.Chnl.encode),
					"Crv ": e.curve.map((e) => Object.assign({
						_name: "",
						_classID: "Pnt ",
						Hrzn: e.x,
						Vrtc: e.y
					}, e.curved ? { Cnty: !0 } : {}))
				} : {
					_name: "",
					_classID: "CrvA",
					Chnl: e.channels.map(s.Chnl.encode),
					Mpng: e.values
				}) } : {}),
				filterID: 0x43727673
			});
			case "levels": return Object.assign(Object.assign({}, t), {
				Fltr: Object.assign(Object.assign({
					_name: "Levels",
					_classID: "Lvls"
				}, e.filter.presetKind === void 0 ? {} : { presetKind: s.presetKindType.encode(e.filter.presetKind) }), e.filter.adjustments ? { Adjs: e.filter.adjustments.map((e) => {
					let t = {
						_name: "",
						_classID: "LvlA",
						Chnl: e.channels.map(s.Chnl.encode)
					};
					return (e.shadowInput !== void 0 || e.highlightInput !== void 0) && (t.Inpt = [Math.round(e.shadowInput ?? 0), Math.round(e.highlightInput ?? 255)]), (e.shadowOutput !== void 0 || e.highlightOutput !== void 0) && (t.Otpt = [Math.round(e.shadowOutput ?? 0), Math.round(e.highlightOutput ?? 255)]), e.midtoneInput !== void 0 && (t["Gmm "] = e.midtoneInput), t;
				}) } : {}),
				filterID: 0x4c766c73
			});
			case "camera raw": return Object.assign(Object.assign({}, t), {
				Fltr: B(e.filter),
				filterID: me
			});
			case "brightness/contrast": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "Brightness/Contrast",
					_classID: "BrgC",
					Brgh: e.filter.brightness,
					Cntr: e.filter.contrast,
					useLegacy: !!e.filter.useLegacy
				},
				filterID: 0x42726743
			});
			case "hsb/hsl": return Object.assign(Object.assign({}, t), {
				Fltr: {
					_name: "HSB/HSL",
					_classID: "HsbP",
					Inpt: s.ClrS.encode(e.filter.inputMode),
					Otpt: s.ClrS.encode(e.filter.rowOrder)
				},
				filterID: 0x48736250
			});
			default: {
				let n = (0, d.serializeSmartFilter)(e);
				if (!n) throw Error(`Unknown filter type: ${e.type}`);
				return Object.assign(Object.assign({}, t), n);
			}
		}
	}
	function U(e) {
		if (e.warp) return e.warp;
		if (!e.width || !e.height) throw Error("You must provide width and height of the linked image in placedLayer");
		let t = e.width, n = e.height, r = t / 3, i = t * 2 / 3, a = t, o = n / 3, s = n * 2 / 3, c = n;
		return {
			style: "custom",
			value: 0,
			perspective: 0,
			perspectiveOther: 0,
			rotate: "horizontal",
			bounds: {
				top: {
					value: 0,
					units: "Pixels"
				},
				left: {
					value: 0,
					units: "Pixels"
				},
				bottom: {
					value: n,
					units: "Pixels"
				},
				right: {
					value: t,
					units: "Pixels"
				}
			},
			uOrder: 4,
			vOrder: 4,
			customEnvelopeWarp: { meshPoints: [
				{
					x: 0,
					y: 0
				},
				{
					x: r,
					y: 0
				},
				{
					x: i,
					y: 0
				},
				{
					x: a,
					y: 0
				},
				{
					x: 0,
					y: o
				},
				{
					x: r,
					y: o
				},
				{
					x: i,
					y: o
				},
				{
					x: a,
					y: o
				},
				{
					x: 0,
					y: s
				},
				{
					x: r,
					y: s
				},
				{
					x: i,
					y: s
				},
				{
					x: a,
					y: s
				},
				{
					x: 0,
					y: c
				},
				{
					x: r,
					y: c
				},
				{
					x: i,
					y: c
				},
				{
					x: a,
					y: c
				}
			] }
		};
	}
	p("SoLd", (e) => !!e.placedLayer && !e.placedLayer.external, (e, t, n) => {
		if ((0, a.readSignature)(e) !== "soLD") throw Error("Invalid SoLd type");
		let r = (0, a.readInt32)(e);
		if (r !== 4 && r !== 5) throw Error("Invalid SoLd version");
		let o = (0, s.readVersionAndDescriptor)(e, !0);
		t.placedLayer = {
			id: o.Idnt,
			placed: o.placed,
			type: (0, i.arrayItem)(P, o.Type),
			pageNumber: o.PgNm,
			totalPages: o.totalPages,
			frameStep: (0, s.frac)(o.frameStep),
			duration: (0, s.frac)(o.duration),
			frameCount: o.frameCount,
			transform: o.Trnf,
			width: o["Sz  "].Wdth,
			height: o["Sz  "].Hght,
			resolution: (0, s.parseUnits)(o.Rslt),
			warp: F(o.quiltWarp || o.warp)
		}, o.nonAffineTransform && o.nonAffineTransform.some((e, t) => e !== o.Trnf[t]) && (t.placedLayer.nonAffineTransform = o.nonAffineTransform), o.Crop && (t.placedLayer.crop = o.Crop), o.comp && (t.placedLayer.comp = o.comp), o.compInfo && (t.placedLayer.compInfo = {
			compID: o.compInfo.compID,
			originalCompID: o.compInfo.originalCompID
		}), o.filterFX && (t.placedLayer.filter = _e(o.filterFX, e)), o.Impr && (t.placedLayer.imported = !0), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		(0, o.writeSignature)(e, "soLD"), (0, o.writeInt32)(e, 4);
		let n = t.placedLayer;
		if (!n.id || typeof n.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(n.id)) throw Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
		let r = P.indexOf(n.type);
		if (r === -1) throw Error("Invalid placedLayer type");
		let i = U(n), a = i.bounds, c = n.width || (a ? a.right.value - a.left.value : 0), l = n.height || (a ? a.bottom.value - a.top.value : 0), u = Object.assign(Object.assign({
			Idnt: n.id,
			placed: n.placed ?? n.id,
			PgNm: n.pageNumber || 1,
			totalPages: n.totalPages || 1
		}, n.crop ? { Crop: n.crop } : {}), {
			frameStep: n.frameStep || {
				numerator: 0,
				denominator: 600
			},
			duration: n.duration || {
				numerator: 0,
				denominator: 600
			},
			frameCount: n.frameCount || 0,
			Annt: 16,
			Type: r,
			Trnf: n.transform,
			nonAffineTransform: n.nonAffineTransform ?? n.transform,
			warp: ie(i, 4),
			"Sz  ": {
				_name: "",
				_classID: "Pnt ",
				Wdth: c,
				Hght: l
			},
			Rslt: n.resolution ? (0, s.unitsValue)(n.resolution, "resolution") : {
				units: "Density",
				value: 72
			}
		});
		if (n.filter && (u.filterFX = {
			_name: "",
			_classID: "filterFXStyle",
			enab: n.filter.enabled,
			validAtPosition: n.filter.validAtPosition,
			filterMaskEnable: n.filter.maskEnabled,
			filterMaskLinked: n.filter.maskLinked,
			filterMaskExtendWithWhite: n.filter.maskExtendWithWhite,
			filterFXList: n.filter.list.map((e) => H(e))
		}), n.warp && re(n.warp)) {
			let e = ie(n.warp, 4);
			u.quiltWarp = e, u.warp = {
				warpStyle: "warpStyle.warpNone",
				warpValue: e.warpValue,
				warpPerspective: e.warpPerspective,
				warpPerspectiveOther: e.warpPerspectiveOther,
				warpRotate: e.warpRotate,
				bounds: e.bounds,
				uOrder: e.uOrder,
				vOrder: e.vOrder
			};
		} else delete u.quiltWarp;
		n.comp && (u.comp = n.comp), n.compInfo && (u.compInfo = n.compInfo), n.imported && (u.Impr = {}), (0, s.writeVersionAndDescriptor)(e, "", "null", u, u.quiltWarp ? "quiltWarp" : "warp");
	});
	var W = e.infoHandlersMap.SoLd;
	p("SoLE", (e) => {
		var t;
		return !!((t = e.placedLayer) != null && t.external);
	}, (e, t, n, r, i) => {
		W.read(e, t, n, r, i), t.placedLayer.external = !0;
	}, W.write), p("fxrp", h("referencePoint"), (e, t) => {
		t.referencePoint = {
			x: (0, a.readFloat64)(e),
			y: (0, a.readFloat64)(e)
		};
	}, (e, t) => {
		(0, o.writeFloat64)(e, t.referencePoint.x ?? 0), (0, o.writeFloat64)(e, t.referencePoint.y ?? 0);
	});
	function ve(e, t) {
		p(e, () => !1, (e, n, r, i, o) => {
			var s;
			if (!e.layersInGlobalInfo && (i.bitsPerChannel === t || !((s = i.children) != null && s.length))) {
				let t = i.children;
				i.children = [];
				try {
					(0, a.readLayerInfo)(e, i, o);
				} catch (e) {
					throw i.children = t, e;
				}
				e.layersInGlobalInfo = !0;
			}
			(0, a.skipBytes)(e, r());
		}, () => {});
	}
	ve("Lr16", 16), ve("Lr32", 32), ve("Layr", void 0);
	for (let e of [
		"Mtrn",
		"Mt16",
		"Mt32"
	]) p(e, () => !1, (e, t, n) => {
		e.globalAlpha = !0, (0, a.skipBytes)(e, n());
	}, () => {});
	p("LMsk", h("userMask"), (e, t) => {
		if (t.userMask = {
			colorSpace: (0, a.readColor)(e),
			opacity: (0, a.readUint16)(e) / 100
		}, (0, a.readUint8)(e) !== 128) throw Error("Invalid flag value");
		(0, a.skipBytes)(e, 1);
	}, (e, t) => {
		let n = t.userMask;
		(0, o.writeColor)(e, n.colorSpace), (0, o.writeUint16)(e, Math.round((0, i.clamp)(n.opacity, 0, 1) * 100)), (0, o.writeUint8)(e, 128), (0, o.writeZeros)(e, 1);
	}), p("Patt", (e) => !!(e.patterns && e.patterns.length > 0), (e, t, n) => {
		for (; n() >= 4;) {
			let n = (0, a.readPatternSafe)(e);
			n && (t.patterns === void 0 && (t.patterns = []), t.patterns.push(n));
		}
	}, (e, t, n, r) => {
		let i = t.patterns || [];
		for (let t of i) (0, o.writePattern)(e, t);
	}), m("Pat2", "Patt"), m("Pat3", "Patt"), i.MOCK_HANDLERS && p("CAI ", (e) => e._CAI_ !== void 0, (e, t, n) => {
		t._CAI_ = (0, a.readBytes)(e, n());
	}, (e, t) => {
		(0, o.writeBytes)(e, t._CAI_);
	}), i.MOCK_HANDLERS && p("OCIO", (e) => e._OCIO !== void 0, (e, t, n) => {
		t._OCIO = (0, a.readBytes)(e, n());
	}, (e, t) => {
		(0, o.writeBytes)(e, t._OCIO);
	}), i.MOCK_HANDLERS && p("GenI", (e) => e._GenI !== void 0, (e, t, n) => {
		t._GenI = (0, a.readBytes)(e, n());
	}, (e, t) => {
		(0, o.writeBytes)(e, t._GenI);
	});
	function G(e) {
		return {
			top: (0, a.readInt32)(e),
			left: (0, a.readInt32)(e),
			bottom: (0, a.readInt32)(e),
			right: (0, a.readInt32)(e)
		};
	}
	function K(e, t) {
		(0, o.writeInt32)(e, t.top), (0, o.writeInt32)(e, t.left), (0, o.writeInt32)(e, t.bottom), (0, o.writeInt32)(e, t.right);
	}
	p("Anno", (e) => e.annotations !== void 0, (e, t, n) => {
		let r = (0, a.readUint16)(e), i = (0, a.readUint16)(e);
		if (r !== 2 || i !== 1) throw Error("Invalid Anno version");
		let o = (0, a.readUint32)(e), s = [];
		for (let t = 0; t < o && n() > 0; t++) {
			(0, a.consumeMemory)(e, 4 * a.NODE_COST);
			let t = e.offset, n = (0, a.readUint32)(e), r = (0, a.readSignature)(e), i = !!(0, a.readUint8)(e);
			(0, a.readUint8)(e), (0, a.readUint16)(e);
			let o = G(e), c = G(e), l = (0, a.readColor)(e), u = (0, a.readPascalString)(e, 2), d = (0, a.readPascalString)(e, 2), f = (0, a.readPascalString)(e, 2);
			(0, a.readUint32)(e), (0, a.readSignature)(e);
			let p = (0, a.readUint32)(e), m;
			if (r === "txtA") {
				let t = e.offset;
				p >= 2 && (0, a.readUint16)(e) === 65279 ? m = (0, a.readUnicodeStringWithLength)(e, Math.floor((p - 2) / 2)) : (e.offset = t, m = (0, a.readAsciiString)(e, p)), m = m.replace(/\r/g, "\n");
			} else if (r === "sndA") m = (0, a.readBytes)(e, p);
			else throw Error("Unknown annotation type");
			s.push({
				type: r === "txtA" ? "text" : "sound",
				open: i,
				iconLocation: o,
				popupLocation: c,
				color: l,
				author: u,
				name: d,
				date: f,
				data: m
			}), n >= e.offset - t && (e.offset = t + n);
		}
		t.annotations = s, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.annotations;
		(0, o.writeUint16)(e, 2), (0, o.writeUint16)(e, 1), (0, o.writeUint32)(e, n.length);
		for (let t of n) {
			let n = t.type === "sound";
			if (n && !(t.data instanceof Uint8Array)) throw Error("Sound annotation data should be Uint8Array");
			if (!n && typeof t.data != "string") throw Error("Text annotation data should be string");
			let r = e.offset;
			(0, o.writeUint32)(e, 0), (0, o.writeSignature)(e, n ? "sndA" : "txtA"), (0, o.writeUint8)(e, +!!t.open), (0, o.writeUint8)(e, 28), (0, o.writeUint16)(e, 1), K(e, t.iconLocation), K(e, t.popupLocation), (0, o.writeColor)(e, t.color), (0, o.writePascalString)(e, t.author || "", 2), (0, o.writePascalString)(e, t.name || "", 2), (0, o.writePascalString)(e, t.date || "", 2);
			let i = e.offset;
			(0, o.writeUint32)(e, 0), (0, o.writeSignature)(e, n ? "sndM" : "txtC"), (0, o.writeUint32)(e, 0);
			let a = e.offset;
			if (n) (0, o.writeBytes)(e, t.data);
			else {
				(0, o.writeUint16)(e, 65279);
				let n = t.data.replace(/\n/g, "\r");
				for (let t = 0; t < n.length; t++) (0, o.writeUint16)(e, n.charCodeAt(t));
			}
			e.view.setUint32(r, e.offset - r, !1), e.view.setUint32(i, e.offset - i, !1), e.view.setUint32(a - 4, e.offset - a, !1);
		}
	});
	function ye(e) {
		let t = (0, a.readSignature)(e);
		return /^[\0 ]*$/.test(t) ? "" : t.trim();
	}
	function be(e) {
		p(e, (t) => {
			let n = t;
			return !(!n.linkedFiles || !n.linkedFiles.length || e === "lnkE" && !n.linkedFiles.some((e) => e.linkedFile));
		}, (t, n, r, i) => {
			let o = n;
			for (o.linkedFiles = o.linkedFiles || []; r() > 8;) {
				let n = g(t), r = t.offset, i = r + n;
				for ((0, a.readWithinSection)(t, () => {
					let n = () => t.view.byteLength - t.offset, r = (0, a.readSignature)(t), i = (0, a.readInt32)(t), c = (0, a.readPascalString)(t, 1), l = (0, a.readUnicodeString)(t);
					(0, a.consumeMemory)(t, a.NODE_COST + c.length + l.length * 2);
					let u = ye(t), d = ye(t), f = g(t), p = (0, a.readUint8)(t) ? (0, s.readVersionAndDescriptor)(t) : void 0, m = r === "liFE" ? (0, s.readVersionAndDescriptor)(t) : void 0, h = {
						id: c,
						name: l
					};
					if (u && (h.type = u), d && (h.creator = d), p && (h.descriptor = { compInfo: {
						compID: p.compInfo.compID,
						originalCompID: p.compInfo.originalCompID
					} }), r === "liFE" && i > 3) {
						let e = (0, a.readInt32)(t), n = (0, a.readUint8)(t), r = (0, a.readUint8)(t), i = (0, a.readUint8)(t), o = (0, a.readUint8)(t), s = (0, a.readFloat64)(t), c = Math.floor(s), l = (s - c) * 1e3;
						try {
							h.time = new Date(Date.UTC(e, n, r, i, o, c, l)).toISOString();
						} catch {
							h.time = (/* @__PURE__ */ new Date(0)).toISOString();
						}
					}
					let _ = r === "liFE" ? g(t) : 0;
					if (r === "liFD" && f > n()) throw Error("Invalid linked file data size");
					if (r === "liFA" && (0, a.skipBytes)(t, 8), r === "liFD" && (h.data = (0, a.readBytes)(t, f)), i >= 5 && (h.childDocumentID = (0, a.readUnicodeString)(t), (0, a.consumeMemory)(t, h.childDocumentID.length * 2)), i >= 6 && (h.assetModTime = (0, a.readFloat64)(t)), i >= 7 && (h.assetLockedState = (0, a.readUint8)(t)), r === "liFE" && i === 2) {
						if (_ > n()) throw Error("Invalid linked file size");
						h.data = (0, a.readBytes)(t, _);
					}
					t.skipLinkedFilesData && (h.data = void 0), e === "lnkE" && (h.linkedFile = {
						fileSize: _,
						name: m?.["Nm  "] || "",
						fullPath: m?.fullPath || "",
						originalPath: m?.originalPath || "",
						relativePath: m?.relPath || ""
					}, m?.alis !== void 0 && (h.linkedFile.alias = m.alis)), o.linkedFiles.push(h);
				}, i); n % 4;) n++;
				t.offset = r + n;
			}
			(0, a.skipBytes)(t, r());
		}, (t, n) => {
			let r = n;
			for (let n of r.linkedFiles) {
				if (e === "lnkE" != !!n.linkedFile) continue;
				let r = e === "lnkE", i = 2;
				n.assetLockedState == null ? n.assetModTime == null ? n.childDocumentID == null ? r && !n.data && (i = 4) : i = 5 : i = 6 : i = 7, (0, o.writeUint64)(t, 0);
				let a = t.offset;
				if ((0, o.writeSignature)(t, r ? "liFE" : n.data ? "liFD" : "liFA"), (0, o.writeInt32)(t, i), !n.id || typeof n.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(n.id)) throw Error("Linked file ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
				if ((0, o.writePascalString)(t, n.id, 1), (0, o.writeUnicodeStringWithPadding)(t, n.name || ""), (0, o.writeSignature)(t, n.type ? `${n.type}    `.substring(0, 4) : "    "), (0, o.writeSignature)(t, n.creator ? `${n.creator}    `.substring(0, 4) : "\0\0\0\0"), (0, o.writeUint64)(t, !r && n.data ? n.data.byteLength : 0), n.descriptor && n.descriptor.compInfo) {
					let e = { compInfo: {
						compID: n.descriptor.compInfo.compID,
						originalCompID: n.descriptor.compInfo.originalCompID
					} };
					(0, o.writeUint8)(t, 1), (0, s.writeVersionAndDescriptor)(t, "", "null", e);
				} else (0, o.writeUint8)(t, 0);
				if (r) {
					let e = Object.assign(Object.assign({
						descVersion: 2,
						"Nm  ": n.linkedFile?.name ?? "",
						fullPath: n.linkedFile?.fullPath ?? ""
					}, n.linkedFile?.alias === void 0 ? {} : { alis: n.linkedFile.alias }), {
						originalPath: n.linkedFile?.originalPath ?? "",
						relPath: n.linkedFile?.relativePath ?? ""
					});
					(0, s.writeVersionAndDescriptor)(t, "", "ExternalFileLink", e);
				}
				if (r && i > 3) {
					let e = n.time ? new Date(n.time) : /* @__PURE__ */ new Date();
					(0, o.writeInt32)(t, e.getUTCFullYear()), (0, o.writeUint8)(t, e.getUTCMonth()), (0, o.writeUint8)(t, e.getUTCDate()), (0, o.writeUint8)(t, e.getUTCHours()), (0, o.writeUint8)(t, e.getUTCMinutes()), (0, o.writeFloat64)(t, e.getUTCSeconds() + e.getUTCMilliseconds() / 1e3);
				}
				r ? (0, o.writeUint64)(t, (i === 2 ? n.data?.byteLength : n.linkedFile?.fileSize) || 0) : n.data ? (0, o.writeBytes)(t, n.data) : (0, o.writeZeros)(t, 8), i >= 5 && (0, o.writeUnicodeStringWithPadding)(t, n.childDocumentID || ""), i >= 6 && (0, o.writeFloat64)(t, n.assetModTime || 0), i >= 7 && (0, o.writeUint8)(t, n.assetLockedState || 0), r && i === 2 && n.data && (0, o.writeBytes)(t, n.data);
				let c = t.offset - a;
				for (t.view.setUint32(a - 4, c, !1); c % 4;) c++, (0, o.writeUint8)(t, 0);
			}
		});
	}
	be("lnk2"), be("lnkE"), m("lnkD", "lnk2"), m("lnk3", "lnk2"), p("pths", (e) => e.imageResources?.savedPaths !== void 0, (e, t, n, r) => {
		if (!n()) return;
		if (e.imageResourcesWhitelistSet && !e.imageResourcesWhitelistSet.has("savedPaths")) {
			(0, a.skipBytes)(e, n());
			return;
		}
		let i = (0, s.readVersionAndDescriptor)(e, !0), o = r.imageResources ??= {}, c = o.savedPaths ??= [];
		for (let e = 0; e < i.pathList.length && e < c.length; e++) {
			let { pathUnicodeName: t, pathSymmetryClass: n } = i.pathList[e], r = c[e];
			o.clippingPath && o.clippingPath.name === r.name && (o.clippingPath.name = t), r.name = t, n && (r.symmetryMode = n.pathSymmetryMode.split(".")[1]);
		}
		(0, a.skipBytes)(e, n());
	}, (e, t, n) => {
		let r = { pathList: n.imageResources.savedPaths.map((e) => Object.assign({
			_name: "",
			_classID: "pathInfoClass",
			pathUnicodeName: e.name
		}, e.symmetryMode ? { pathSymmetryClass: {
			_name: "",
			_classID: "pathSymmetryClass",
			pathSymmetryMode: `pathSymmetryModeEnum.${e.symmetryMode}`
		} } : {})) };
		(0, s.writeVersionAndDescriptor)(e, "", "pathsDataClass", r);
	}), p("lyvr", h("version"), (e, t) => t.version = (0, a.readUint32)(e), (e, t) => (0, o.writeUint32)(e, t.version)), p("lfxs", (e) => e.effects !== void 0 && rt(e), (e, t, n) => {
		if ((0, a.readUint32)(e) !== 0) throw Error("Invalid lfxs version");
		let r = (0, s.readVersionAndDescriptor)(e);
		t.effects = (0, s.parseEffects)(r, e), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = (0, s.serializeEffects)(t.effects, e, !0);
		(0, o.writeUint32)(e, 0), (0, s.writeVersionAndDescriptor)(e, "", "null", n);
	});
	function q(e) {
		return (t) => !!t.adjustment && t.adjustment.type === e;
	}
	p("brit", q("brightness/contrast"), (e, t, n) => {
		t.adjustment ||= {
			type: "brightness/contrast",
			brightness: (0, a.readInt16)(e),
			contrast: (0, a.readInt16)(e),
			meanValue: (0, a.readInt16)(e),
			labColorOnly: !!(0, a.readUint8)(e),
			useLegacy: !0
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeInt16)(e, n.brightness || 0), (0, o.writeInt16)(e, n.contrast || 0), (0, o.writeInt16)(e, n.meanValue ?? 127), (0, o.writeUint8)(e, +!!n.labColorOnly), (0, o.writeZeros)(e, 1);
	});
	function xe(e) {
		return {
			shadowInput: (0, a.readInt16)(e),
			highlightInput: (0, a.readInt16)(e),
			shadowOutput: (0, a.readInt16)(e),
			highlightOutput: (0, a.readInt16)(e),
			midtoneInput: (0, a.readInt16)(e) / 100
		};
	}
	var J = {
		shadowInput: 0,
		highlightInput: 255,
		shadowOutput: 0,
		highlightOutput: 255,
		midtoneInput: 1
	};
	function Y(e) {
		return e.shadowInput === 0 && e.highlightInput === 255 && e.shadowOutput === 0 && e.highlightOutput === 255 && e.midtoneInput === 1;
	}
	function Se(e, t) {
		(0, o.writeInt16)(e, t.shadowInput ?? J.shadowInput), (0, o.writeInt16)(e, t.highlightInput ?? J.highlightInput), (0, o.writeInt16)(e, t.shadowOutput ?? J.shadowOutput), (0, o.writeInt16)(e, t.highlightOutput ?? J.highlightOutput), (0, o.writeInt16)(e, Math.round((t.midtoneInput ?? J.midtoneInput) * 100));
	}
	p("levl", q("levels"), (e, t, n) => {
		if ((0, a.readUint16)(e) !== 2) throw Error("Invalid levl version");
		let r = [];
		for (let t = 0; t < 29 && n() >= 10; t++) r.push(xe(e));
		if (n() >= 8) {
			let t = (0, a.readSignature)(e), i;
			if (t === "ls\0") i = (0, a.readUint16)(e);
			else {
				if (t !== "Lvls") throw Error("Invalid levl signature");
				if ((0, a.readUint16)(e) !== 3) throw Error("Invalid levl version");
				i = (0, a.readUint16)(e);
			}
			for (; r.length < i && n() >= 10;) (0, a.consumeMemory)(e, a.NODE_COST), r.push(xe(e));
		}
		for (; r.length && Y(r[r.length - 1]);) r.pop();
		t.adjustment = Object.assign(Object.assign({}, t.adjustment), {
			type: "levels",
			channels: r
		}), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment.channels || [];
		(0, o.writeUint16)(e, 2);
		for (let t = 0; t < 29; t++) Se(e, n[t] || J);
		(0, o.writeSignature)(e, "Lvls"), (0, o.writeUint16)(e, 3), (0, o.writeUint16)(e, 62);
		for (let t = 29; t < 62; t++) Se(e, n[t] || J);
	});
	function Ce(e) {
		let t = (0, a.readUint16)(e);
		(0, a.consumeMemory)(e, (1 + t) * a.NODE_COST);
		let n = [];
		for (let r = 0; r < t; r++) {
			let t = (0, a.readInt16)(e), r = (0, a.readInt16)(e);
			n.push({
				input: r,
				output: t
			});
		}
		return n;
	}
	function we(e, t) {
		(0, o.writeUint16)(e, t.length);
		for (let n of t) (0, o.writeUint16)(e, n.output), (0, o.writeUint16)(e, n.input);
	}
	p("curv", q("curves"), (e, t, n) => {
		let r = !!(0, a.readUint8)(e), i = (0, a.readUint16)(e);
		if (i !== 1 && i !== 4) throw Error("Invalid curv version");
		let o = (0, a.readUint32)(e), s = [], c = () => r ? Array.from((0, a.readBytes)(e, 256)) : Ce(e);
		if (i === 1) {
			for (let e = 0; e < 32; e++) if (o & 1 << e) {
				for (; s.length < e;) s.push([]);
				s.push(c());
			}
		} else {
			if (o > 64) throw Error("Invalid curv channel count");
			for (let e = 0; e < o; e++) s.push(c());
		}
		if (i === 1 && n() >= 10 && (0, a.readSignature)(e) === "Crv ") {
			(0, a.readUint16)(e);
			let t = (0, a.readUint32)(e);
			for (let r = 0; r < t && n() >= 2; r++) {
				let t = (0, a.readUint16)(e), n = c();
				for (; s.length < t;) s.push([]);
				s[t] = n;
			}
		}
		t.adjustment = Object.assign(Object.assign(Object.assign({}, t.adjustment), { type: "curves" }), r ? { values: s } : { channels: s }), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		var n;
		let r = t.adjustment, a = !!r.values, s = (a ? r.values : r.channels) || [], c = [], l = 0;
		for (let e = 0; e < s.length; e++) (n = s[e]) != null && n.length && (e < 32 && (l |= 1 << e), c.push(e));
		let u = (t) => {
			if (a) for (let n = 0; n < 256; n++) (0, o.writeUint8)(e, (0, i.clamp)(Math.round(t[n] ?? n), 0, 255));
			else we(e, t);
		};
		(0, o.writeUint8)(e, +!!a), (0, o.writeUint16)(e, 1), (0, o.writeUint32)(e, l >>> 0);
		for (let e of c) e < 32 && u(s[e]);
		(0, o.writeSignature)(e, "Crv "), (0, o.writeUint16)(e, 4), (0, o.writeUint32)(e, c.length);
		for (let t of c) (0, o.writeUint16)(e, t), u(s[t]);
	}), p("expA", q("exposure"), (e, t, n) => {
		if ((0, a.readUint16)(e) !== 1) throw Error("Invalid expA version");
		t.adjustment = Object.assign(Object.assign({}, t.adjustment), {
			type: "exposure",
			exposure: (0, a.readFloat32)(e),
			offset: (0, a.readFloat32)(e),
			gamma: (0, a.readFloat32)(e)
		}), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, 1), (0, o.writeFloat32)(e, n.exposure ?? 0), (0, o.writeFloat32)(e, n.offset ?? 0), (0, o.writeFloat32)(e, n.gamma ?? 1), (0, o.writeZeros)(e, 2);
	}), p("vibA", q("vibrance"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		t.adjustment = { type: "vibrance" }, r.vibrance !== void 0 && (t.adjustment.vibrance = r.vibrance), r.Strt !== void 0 && (t.adjustment.saturation = r.Strt), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment, r = {};
		n.vibrance !== void 0 && (r.vibrance = n.vibrance), n.saturation !== void 0 && (r.Strt = n.saturation), (0, s.writeVersionAndDescriptor)(e, "", "null", r);
	});
	function X(e) {
		return {
			a: (0, a.readInt16)(e),
			b: (0, a.readInt16)(e),
			c: (0, a.readInt16)(e),
			d: (0, a.readInt16)(e),
			hue: (0, a.readInt16)(e),
			saturation: (0, a.readInt16)(e),
			lightness: (0, a.readInt16)(e)
		};
	}
	var Te = [
		315,
		345,
		15,
		45
	], Ee = [
		15,
		45,
		75,
		105
	], De = [
		75,
		105,
		135,
		165
	], Oe = [
		135,
		165,
		195,
		225
	], ke = [
		195,
		225,
		255,
		285
	], Ae = [
		255,
		285,
		315,
		345
	];
	function je(e, t, n) {
		let r = t || {};
		(0, o.writeInt16)(e, r.a ?? n[0]), (0, o.writeInt16)(e, r.b ?? n[1]), (0, o.writeInt16)(e, r.c ?? n[2]), (0, o.writeInt16)(e, r.d ?? n[3]), (0, o.writeInt16)(e, r.hue || 0), (0, o.writeInt16)(e, r.saturation || 0), (0, o.writeInt16)(e, r.lightness || 0);
	}
	p("hue2", q("hue/saturation"), (e, t, n) => {
		if ((0, a.readUint16)(e) !== 2) throw Error("Invalid hue2 version");
		let r = !!(0, a.readUint8)(e);
		(0, a.skipBytes)(e, 1);
		let i = (0, a.readInt16)(e), o = (0, a.readInt16)(e), s = (0, a.readInt16)(e);
		t.adjustment = Object.assign(Object.assign({}, t.adjustment), {
			type: "hue/saturation",
			colorize: r,
			colorization: {
				hue: i < 0 ? i + 360 : i,
				saturation: o,
				lightness: s
			},
			master: {
				hue: (0, a.readInt16)(e),
				saturation: (0, a.readInt16)(e),
				lightness: (0, a.readInt16)(e)
			},
			reds: X(e),
			yellows: X(e),
			greens: X(e),
			cyans: X(e),
			blues: X(e),
			magentas: X(e)
		}), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, 2), (0, o.writeUint8)(e, +!!n.colorize), (0, o.writeUint8)(e, 0);
		let r = Math.round(n.colorization?.hue ?? 0);
		(0, o.writeInt16)(e, r > 180 ? r - 360 : r), (0, o.writeInt16)(e, Math.round(n.colorization?.saturation ?? 25)), (0, o.writeInt16)(e, Math.round(n.colorization?.lightness ?? 0)), (0, o.writeInt16)(e, Math.round(n.master?.hue ?? 0)), (0, o.writeInt16)(e, Math.round(n.master?.saturation ?? 0)), (0, o.writeInt16)(e, Math.round(n.master?.lightness ?? 0)), je(e, n.reds, Te), je(e, n.yellows, Ee), je(e, n.greens, De), je(e, n.cyans, Oe), je(e, n.blues, ke), je(e, n.magentas, Ae);
	});
	function Me(e) {
		return {
			cyanRed: (0, a.readInt16)(e),
			magentaGreen: (0, a.readInt16)(e),
			yellowBlue: (0, a.readInt16)(e)
		};
	}
	function Ne(e, t) {
		(0, o.writeInt16)(e, t.cyanRed || 0), (0, o.writeInt16)(e, t.magentaGreen || 0), (0, o.writeInt16)(e, t.yellowBlue || 0);
	}
	p("blnc", q("color balance"), (e, t, n) => {
		t.adjustment = {
			type: "color balance",
			shadows: Me(e),
			midtones: Me(e),
			highlights: Me(e),
			preserveLuminosity: !!(0, a.readUint8)(e)
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		Ne(e, n.shadows || {}), Ne(e, n.midtones || {}), Ne(e, n.highlights || {}), (0, o.writeUint8)(e, +!!n.preserveLuminosity), (0, o.writeZeros)(e, 1);
	}), p("blwh", q("black & white"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		t.adjustment = {
			type: "black & white",
			reds: r["Rd  "],
			yellows: r.Yllw,
			greens: r["Grn "],
			cyans: r["Cyn "],
			blues: r["Bl  "],
			magentas: r.Mgnt,
			useTint: !!r.useTint,
			presetKind: r.bwPresetKind,
			presetFileName: r.blackAndWhitePresetFileName
		}, r.tintColor !== void 0 && (t.adjustment.tintColor = (0, s.parseColor)(r.tintColor)), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment, r = {
			"Rd  ": n.reds ?? 40,
			Yllw: n.yellows ?? 60,
			"Grn ": n.greens ?? 40,
			"Cyn ": n.cyans ?? 60,
			"Bl  ": n.blues ?? 20,
			Mgnt: n.magentas ?? 80,
			useTint: !!n.useTint,
			tintColor: (0, s.serializeColor)(n.tintColor ?? {
				r: 225,
				g: 211,
				b: 179
			}),
			bwPresetKind: n.presetKind || 0,
			blackAndWhitePresetFileName: n.presetFileName || ""
		};
		(0, s.writeVersionAndDescriptor)(e, "", "null", r);
	}), p("phfl", q("photo filter"), (e, t, n) => {
		let r = (0, a.readUint16)(e);
		if (r !== 2 && r !== 3) throw Error("Invalid phfl version");
		let o;
		if (r === 2) o = (0, a.readColor)(e);
		else {
			let t = (0, a.readInt32)(e) / 32768, n = (0, a.readInt32)(e) / 32768, r = (0, a.readInt32)(e) / 32768;
			if (!(t >= 0 && n >= 0 && r >= 0 && t <= 2 && n <= 2 && r <= 2)) throw Error("Invalid phfl XYZ color");
			let s = (e) => e > 216 / 24389 ? Math.cbrt(e) : (24389 / 27 * e + 16) / 116;
			o = {
				l: Math.max(0, 116 * s(n) - 16) / 100,
				a: (0, i.normalizeLabAB)(500 * (s(t) - s(n))),
				b: (0, i.normalizeLabAB)(200 * (s(n) - s(r)))
			};
		}
		t.adjustment = {
			type: "photo filter",
			color: o,
			density: (0, a.readUint32)(e) / 100,
			preserveLuminosity: !!(0, a.readUint8)(e)
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, 2), (0, o.writeColor)(e, n.color || {
			l: .6706,
			a: 32 / 127,
			b: 120 / 127
		}), (0, o.writeUint32)(e, Math.round(Math.max(0, n.density ?? .25) * 100)), (0, o.writeUint8)(e, +!!n.preserveLuminosity), (0, o.writeZeros)(e, 3);
	});
	function Pe(e) {
		let t = (0, a.readInt16)(e), n = (0, a.readInt16)(e), r = (0, a.readInt16)(e), i = (0, a.readInt16)(e), o = (0, a.readInt16)(e);
		return Object.assign(Object.assign({
			red: t,
			green: n,
			blue: r
		}, i ? { black: i } : {}), { constant: o });
	}
	var Fe = [
		100,
		0,
		0,
		0
	], Ie = [
		0,
		100,
		0,
		0
	], Le = [
		0,
		0,
		100,
		0
	], Re = [
		0,
		0,
		0,
		100
	], ze = [
		40,
		40,
		20,
		0
	];
	function Be(e, t, n) {
		let r = t ? [
			t.red ?? 0,
			t.green ?? 0,
			t.blue ?? 0,
			t.black ?? 0
		] : n;
		for (let t of r) (0, o.writeInt16)(e, t);
		(0, o.writeInt16)(e, t?.constant ?? 0);
	}
	p("mixr", q("channel mixer"), (e, t, n) => {
		if ((0, a.readUint16)(e) !== 1) throw Error("Invalid mixr version");
		let r = t.adjustment = Object.assign(Object.assign({}, t.adjustment), {
			type: "channel mixer",
			monochrome: !!(0, a.readUint16)(e)
		});
		r.monochrome || (r.red = Pe(e), r.green = Pe(e), r.blue = Pe(e)), r.gray = Pe(e), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, 1), (0, o.writeUint16)(e, +!!n.monochrome), n.monochrome ? (Be(e, n.gray, ze), (0, o.writeZeros)(e, 30)) : (Be(e, n.red, Fe), Be(e, n.green, Ie), Be(e, n.blue, Le), Be(e, n.gray, Re));
	}), p("clrL", q("color lookup"), (e, t, n) => {
		if ((0, a.readUint16)(e) !== 1) throw Error("Invalid clrL version");
		t.adjustment = Object.assign({ type: "color lookup" }, (0, s.parseColorLookup)((0, s.readVersionAndDescriptor)(e))), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		(0, o.writeUint16)(e, 1), (0, s.writeVersionAndDescriptor)(e, "", "null", (0, s.serializeColorLookup)(t.adjustment));
	}), p("nvrt", q("invert"), (e, t, n) => {
		t.adjustment = { type: "invert" }, (0, a.skipBytes)(e, n());
	}, () => {}), p("post", q("posterize"), (e, t, n) => {
		t.adjustment = {
			type: "posterize",
			levels: (0, a.readUint16)(e)
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, n.levels ?? 4), (0, o.writeZeros)(e, 2);
	}), p("thrs", q("threshold"), (e, t, n) => {
		t.adjustment = {
			type: "threshold",
			level: (0, a.readUint16)(e)
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, n.level ?? 128), (0, o.writeZeros)(e, 2);
	});
	var Ve = [
		"",
		"",
		"",
		"rgb",
		"hsb",
		"",
		"lab"
	], He = [{
		color: {
			r: 0,
			g: 0,
			b: 0
		},
		location: 0,
		midpoint: .5
	}, {
		color: {
			r: 255,
			g: 255,
			b: 255
		},
		location: 1,
		midpoint: .5
	}], Ue = [{
		opacity: 1,
		location: 0,
		midpoint: .5
	}, {
		opacity: 1,
		location: 1,
		midpoint: .5
	}];
	p("grdm", q("gradient map"), (e, t, n) => {
		let r = (0, a.readUint16)(e);
		if (r !== 1 && r !== 3) throw Error("Invalid grdm version");
		let i = {
			type: "gradient map",
			gradientType: "solid"
		};
		i.reverse = !!(0, a.readUint8)(e), i.dither = !!(0, a.readUint8)(e);
		let o = !!(0, a.readUint8)(e);
		if (e.offset--, o) {
			let t = (0, a.readSignature)(e);
			i.method = s.gradientInterpolationMethodType.decode(`gradientInterpolationMethodType.${t}`);
		}
		i.name = (0, a.readUnicodeString)(e), i.colorStops = [], i.opacityStops = [];
		let c = (0, a.readUint16)(e);
		for (let t = 0; t < c && n() >= 20; t++) (0, a.consumeMemory)(e, 2 * a.NODE_COST), i.colorStops.push({
			location: (0, a.readUint32)(e),
			midpoint: (0, a.readUint32)(e) / 100,
			color: (0, a.readColor)(e)
		}), (0, a.skipBytes)(e, 2);
		let l = (0, a.readUint16)(e);
		for (let t = 0; t < l && n() >= 10; t++) (0, a.consumeMemory)(e, a.NODE_COST), i.opacityStops.push({
			location: (0, a.readUint32)(e),
			midpoint: (0, a.readUint32)(e) / 100,
			opacity: (0, a.readUint16)(e) / 255
		});
		if ((0, a.readUint16)(e) !== 2) throw Error("Invalid grdm expansion count");
		if (i.smoothness = (0, a.readUint16)(e) / 4096, (0, a.readUint16)(e) !== 32) throw Error("Invalid grdm length");
		i.gradientType = (0, a.readUint16)(e) ? "noise" : "solid", i.randomSeed = (0, a.readUint32)(e), i.addTransparency = !!(0, a.readUint16)(e), i.restrictColors = !!(0, a.readUint16)(e), i.roughness = (0, a.readUint32)(e) / 4096, i.colorModel = Ve[(0, a.readUint16)(e)] || "rgb", i.min = [
			(0, a.readUint16)(e) / 32768,
			(0, a.readUint16)(e) / 32768,
			(0, a.readUint16)(e) / 32768,
			(0, a.readUint16)(e) / 32768
		], i.max = [
			(0, a.readUint16)(e) / 32768,
			(0, a.readUint16)(e) / 32768,
			(0, a.readUint16)(e) / 32768,
			(0, a.readUint16)(e) / 32768
		], (0, a.skipBytes)(e, n());
		for (let e of i.colorStops) e.location /= 4096;
		for (let e of i.opacityStops) e.location /= 4096;
		t.adjustment = i;
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, n.method === void 0 ? 1 : 3), (0, o.writeUint8)(e, +!!n.reverse), (0, o.writeUint8)(e, +!!n.dither), n.method !== void 0 && (0, o.writeSignature)(e, s.gradientInterpolationMethodType.encode(n.method).split(".")[1]), (0, o.writeUnicodeStringWithPadding)(e, n.name || "");
		let r = n.gradientType !== "noise", a = n.colorStops ?? (r ? He : []), c = n.opacityStops ?? (r ? Ue : []);
		(0, o.writeUint16)(e, a.length);
		let l = Math.round((0, i.clamp)(n.smoothness ?? 1, 0, 1) * 4096);
		for (let t of a) (0, o.writeUint32)(e, Math.round((0, i.clamp)(t.location, 0, 1) * 4096)), (0, o.writeUint32)(e, Math.round((t.midpoint ?? .5) * 100)), (0, o.writeColor)(e, t.color), (0, o.writeZeros)(e, 2);
		(0, o.writeUint16)(e, c.length);
		for (let t of c) (0, o.writeUint32)(e, Math.round((0, i.clamp)(t.location, 0, 1) * 4096)), (0, o.writeUint32)(e, Math.round((t.midpoint ?? .5) * 100)), (0, o.writeUint16)(e, Math.round((0, i.clamp)(t.opacity, 0, 1) * 255));
		(0, o.writeUint16)(e, 2), (0, o.writeUint16)(e, l), (0, o.writeUint16)(e, 32), (0, o.writeUint16)(e, +(n.gradientType === "noise")), (0, o.writeUint32)(e, n.randomSeed || 0), (0, o.writeUint16)(e, +!!n.addTransparency), (0, o.writeUint16)(e, +!!n.restrictColors), (0, o.writeUint32)(e, Math.round((n.roughness ?? 1) * 4096));
		let u = Ve.indexOf(n.colorModel ?? "rgb");
		(0, o.writeUint16)(e, u === -1 ? 3 : u);
		for (let t = 0; t < 4; t++) (0, o.writeUint16)(e, Math.round((n.min && n.min[t] || 0) * 32768));
		for (let t = 0; t < 4; t++) (0, o.writeUint16)(e, Math.round((n.max?.[t] ?? 1) * 32768));
		(0, o.writeZeros)(e, 4);
	});
	function Ke(e) {
		return {
			c: (0, a.readInt16)(e),
			m: (0, a.readInt16)(e),
			y: (0, a.readInt16)(e),
			k: (0, a.readInt16)(e)
		};
	}
	function Ye(e, t) {
		let n = t || {};
		(0, o.writeInt16)(e, n.c), (0, o.writeInt16)(e, n.m), (0, o.writeInt16)(e, n.y), (0, o.writeInt16)(e, n.k);
	}
	p("selc", q("selective color"), (e, t) => {
		if ((0, a.readUint16)(e) !== 1) throw Error("Invalid selc version");
		let n = (0, a.readUint16)(e) ? "absolute" : "relative";
		(0, a.skipBytes)(e, 8), t.adjustment = {
			type: "selective color",
			mode: n,
			reds: Ke(e),
			yellows: Ke(e),
			greens: Ke(e),
			cyans: Ke(e),
			blues: Ke(e),
			magentas: Ke(e),
			whites: Ke(e),
			neutrals: Ke(e),
			blacks: Ke(e)
		};
	}, (e, t) => {
		let n = t.adjustment;
		(0, o.writeUint16)(e, 1), (0, o.writeUint16)(e, +(n.mode === "absolute")), (0, o.writeZeros)(e, 8), Ye(e, n.reds), Ye(e, n.yellows), Ye(e, n.greens), Ye(e, n.cyans), Ye(e, n.blues), Ye(e, n.magentas), Ye(e, n.whites), Ye(e, n.neutrals), Ye(e, n.blacks);
	}), p("CgEd", (e) => {
		let t = e.adjustment;
		return t ? t.type === "brightness/contrast" && !t.useLegacy || (t.type === "levels" || t.type === "curves" || t.type === "exposure" || t.type === "channel mixer" || t.type === "hue/saturation") && t.presetFileName !== void 0 : !1;
	}, (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		if (r.Vrsn !== 1) throw Error("Invalid CgEd version");
		t.adjustment = "presetFileName" in r ? Object.assign(Object.assign({}, t.adjustment), {
			presetKind: r.presetKind,
			presetFileName: r.presetFileName
		}) : "curvesPresetFileName" in r ? Object.assign(Object.assign({}, t.adjustment), {
			presetKind: r.curvesPresetKind,
			presetFileName: r.curvesPresetFileName
		}) : "mixerPresetFileName" in r ? Object.assign(Object.assign({}, t.adjustment), {
			presetKind: r.mixerPresetKind,
			presetFileName: r.mixerPresetFileName
		}) : {
			type: "brightness/contrast",
			brightness: r.Brgh,
			contrast: r.Cntr,
			meanValue: r.means,
			useLegacy: !!r.useLegacy,
			labColorOnly: !!r["Lab "],
			auto: !!r.Auto
		}, (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.adjustment;
		if (n.type === "levels" || n.type === "exposure" || n.type === "hue/saturation") {
			let t = {
				Vrsn: 1,
				presetKind: n.presetKind ?? 1,
				presetFileName: n.presetFileName || ""
			};
			(0, s.writeVersionAndDescriptor)(e, "", "null", t);
		} else if (n.type === "curves") {
			let t = {
				Vrsn: 1,
				curvesPresetKind: n.presetKind ?? 1,
				curvesPresetFileName: n.presetFileName || ""
			};
			(0, s.writeVersionAndDescriptor)(e, "", "null", t);
		} else if (n.type === "channel mixer") {
			let t = {
				Vrsn: 1,
				mixerPresetKind: n.presetKind ?? 1,
				mixerPresetFileName: n.presetFileName || ""
			};
			(0, s.writeVersionAndDescriptor)(e, "", "null", t);
		} else if (n.type === "brightness/contrast") {
			let t = {
				Vrsn: 1,
				Brgh: n.brightness || 0,
				Cntr: n.contrast || 0,
				means: n.meanValue ?? 127,
				"Lab ": !!n.labColorOnly,
				useLegacy: !!n.useLegacy,
				Auto: !!n.auto
			};
			(0, s.writeVersionAndDescriptor)(e, "", "null", t);
		} else throw Error("Unhandled CgEd case");
	});
	function tt(e) {
		let t = [];
		function n(e) {
			if (e.children) for (let r of e.children) r.text?.index !== void 0 && (t[r.text.index] = r), n(r);
		}
		return n(e), t;
	}
	p("Txt2", h("engineData"), (e, t, r, i) => {
		let o = (0, a.readBytes)(e, r());
		t.engineData = (0, n.fromByteArray)(o);
		let s = tt(i), l = (0, c.parseEngineData)(o, e), d = (0, u.decodeEngineData2)(l).ResourceDict.TextFrameSet;
		if (d) for (let e = 0; e < d.length; e++) {
			let t = s[e];
			d[e].path && t?.text && (t.text.textPath = d[e].path);
		}
	}, (e, t) => {
		let r = (0, n.toByteArray)(t.engineData);
		(0, o.writeBytes)(e, r);
	}), p("FEid", h("filterEffectsMasks"), (e, t, n, r) => {
		let i = (0, a.readInt32)(e);
		if (i < 1 || i > 3) throw Error(`Invalid filterEffects version ${i}`);
		for (t.filterEffectsMasks = []; n() > 8;) {
			if ((0, a.readUint32)(e)) throw Error("filterEffects: 64 bit length is not supported");
			let n = (0, a.readUint32)(e), i = e.offset + n;
			(0, a.readWithinSection)(e, () => {
				let n = () => e.view.byteLength - e.offset, i = (0, a.readPascalString)(e, 1), o = (0, a.readInt32)(e);
				if (o !== 1) throw Error(`Invalid filterEffect version ${o}`);
				if ((0, a.readUint32)(e)) throw Error("filterEffect: 64 bit length is not supported");
				(0, a.readUint32)(e);
				let s = (0, a.readInt32)(e), c = (0, a.readInt32)(e), l = (0, a.readInt32)(e), u = (0, a.readInt32)(e), d = (0, a.readInt32)(e), f = (0, a.readInt32)(e);
				(0, a.consumeMemory)(e, a.NODE_COST + i.length);
				let p = [];
				for (let t = 0; t < f + 2; t++) if ((0, a.readInt32)(e)) {
					if ((0, a.readUint32)(e)) throw Error("filterEffect: 64 bit length is not supported");
					let t = (0, a.readUint32)(e);
					if (!t) throw Error("filterEffect: Empty channel");
					if (t < 2) throw Error("filterEffect: Invalid channel length");
					let r = (0, a.readUint16)(e);
					if (t - 2 > n()) throw Error("filterEffect: Invalid channel length");
					(0, a.consumeMemory)(e, a.NODE_COST);
					let i = (0, a.readBytes)(e, t - 2);
					p.push({
						compressionMode: r,
						data: i
					});
				} else (0, a.consumeMemory)(e, 8), p.push(void 0);
				if (t.filterEffectsMasks.push({
					id: i,
					top: s,
					left: c,
					bottom: l,
					right: u,
					depth: d,
					colorMode: r.colorMode,
					channels: p
				}), n() > 0 && (0, a.readUint8)(e)) {
					let r = (0, a.readInt32)(e), i = (0, a.readInt32)(e), o = (0, a.readInt32)(e), s = (0, a.readInt32)(e);
					if ((0, a.readUint32)(e)) throw Error("filterEffect: 64 bit length is not supported");
					let c = (0, a.readUint32)(e);
					if (c < 2) throw Error("filterEffect: Invalid extra channel length");
					let l = (0, a.readUint16)(e);
					if (c - 2 > n()) throw Error("filterEffect: Invalid extra channel length");
					(0, a.consumeMemory)(e, a.NODE_COST);
					let u = (0, a.readBytes)(e, c - 2);
					t.filterEffectsMasks[t.filterEffectsMasks.length - 1].extra = {
						top: r,
						left: i,
						bottom: o,
						right: s,
						compressionMode: l,
						data: u
					};
				}
			}, i), e.offset = i;
			let o = n;
			for (; o % 4;) e.offset++, o++;
		}
	}, (e, t) => {
		(0, o.writeInt32)(e, 3);
		for (let n of t.filterEffectsMasks) {
			(0, o.writeUint32)(e, 0), (0, o.writeUint32)(e, 0);
			let t = e.offset;
			(0, o.writePascalString)(e, n.id, 1), (0, o.writeInt32)(e, 1), (0, o.writeUint32)(e, 0), (0, o.writeUint32)(e, 0);
			let r = e.offset;
			(0, o.writeInt32)(e, n.top), (0, o.writeInt32)(e, n.left), (0, o.writeInt32)(e, n.bottom), (0, o.writeInt32)(e, n.right), (0, o.writeInt32)(e, n.depth);
			let i = Math.max(0, n.channels.length - 2);
			(0, o.writeInt32)(e, i);
			for (let t = 0; t < i + 2; t++) {
				let r = n.channels[t];
				(0, o.writeInt32)(e, +!!r), r && ((0, o.writeUint32)(e, 0), (0, o.writeUint32)(e, r.data.length + 2), (0, o.writeUint16)(e, r.compressionMode), (0, o.writeBytes)(e, r.data));
			}
			e.view.setUint32(r - 4, e.offset - r, !1);
			let a = n.extra;
			a && ((0, o.writeUint8)(e, 1), (0, o.writeInt32)(e, a.top), (0, o.writeInt32)(e, a.left), (0, o.writeInt32)(e, a.bottom), (0, o.writeInt32)(e, a.right), (0, o.writeUint32)(e, 0), (0, o.writeUint32)(e, a.data.byteLength + 2), (0, o.writeUint16)(e, a.compressionMode), (0, o.writeBytes)(e, a.data));
			let s = e.offset - t;
			for (e.view.setUint32(t - 4, s, !1); s % 4;) (0, o.writeZeros)(e, 1), s++;
		}
	}), m("FXid", "FEid"), m("FELS", "FEid"), m("hue ", "hue2"), m("plLd", "PlLd"), m("abdd", "artb"), p("FMsk", h("filterMask"), (e, t) => {
		t.filterMask = {
			colorSpace: (0, a.readColor)(e),
			opacity: (0, a.readUint16)(e) / 100
		};
	}, (e, t) => {
		(0, o.writeColor)(e, t.filterMask.colorSpace), (0, o.writeUint16)(e, Math.round((0, i.clamp)(t.filterMask.opacity ?? 1, 0, 1) * 100));
	}), p("artd", (e) => e.artboards !== void 0, (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e), i = t.artboards = { count: r["Cnt "] };
		r.autoExpandOffset && (i.autoExpandOffset = {
			horizontal: r.autoExpandOffset.Hrzn,
			vertical: r.autoExpandOffset.Vrtc
		}), r.origin && (i.origin = {
			horizontal: r.origin.Hrzn,
			vertical: r.origin.Vrtc
		}), r.autoExpandEnabled !== void 0 && (i.autoExpandEnabled = r.autoExpandEnabled), r.autoNestEnabled !== void 0 && (i.autoNestEnabled = r.autoNestEnabled), r.autoPositionEnabled !== void 0 && (i.autoPositionEnabled = r.autoPositionEnabled), i.shrinkwrapOnSaveEnabled = !!r.shrinkwrapOnSaveEnabled, r.docDefaultNewArtboardBackgroundColor && (i.docDefaultNewArtboardBackgroundColor = (0, s.parseColor)(r.docDefaultNewArtboardBackgroundColor)), r.docDefaultNewArtboardBackgroundType !== void 0 && (i.docDefaultNewArtboardBackgroundType = r.docDefaultNewArtboardBackgroundType), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.artboards, r = {
			"Cnt ": n.count,
			autoExpandOffset: n.autoExpandOffset ? {
				Hrzn: n.autoExpandOffset.horizontal,
				Vrtc: n.autoExpandOffset.vertical
			} : {
				Hrzn: 0,
				Vrtc: 0
			},
			origin: n.origin ? {
				Hrzn: n.origin.horizontal,
				Vrtc: n.origin.vertical
			} : {
				Hrzn: 0,
				Vrtc: 0
			},
			autoExpandEnabled: n.autoExpandEnabled ?? !0,
			autoNestEnabled: n.autoNestEnabled ?? !0,
			autoPositionEnabled: n.autoPositionEnabled ?? !0,
			shrinkwrapOnSaveEnabled: n.shrinkwrapOnSaveEnabled ?? !0,
			docDefaultNewArtboardBackgroundColor: (0, s.serializeColor)(n.docDefaultNewArtboardBackgroundColor ?? N(n.docDefaultNewArtboardBackgroundType)),
			docDefaultNewArtboardBackgroundType: n.docDefaultNewArtboardBackgroundType ?? 1
		};
		(0, s.writeVersionAndDescriptor)(e, "", "null", r, "artd");
	});
	function rt(e) {
		return !!e.children;
	}
	function it(e) {
		return Object.keys(e).map((t) => e[t]).some((e) => Array.isArray(e) && e.length > 1);
	}
	p("lfx2", (e) => e.effects !== void 0 && !rt(e) && !it(e.effects), (e, t, n) => {
		if ((0, a.readUint32)(e) !== 0) throw Error("Invalid lfx2 version");
		let r = (0, s.readVersionAndDescriptor)(e);
		t.effects = (0, s.parseEffects)(r, e), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = (0, s.serializeEffects)(t.effects, e, !0);
		(0, o.writeUint32)(e, 0), (0, s.writeVersionAndDescriptor)(e, "", "null", n);
	}), p("cinf", h("compositorUsed"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		function i(e) {
			return e.split(".")[1];
		}
		t.compositorUsed = {
			description: r.description,
			reason: r.reason,
			engine: i(r.Engn)
		}, r.Vrsn && (t.compositorUsed.version = r.Vrsn), r.psVersion && (t.compositorUsed.photoshopVersion = r.psVersion), r.enableCompCore && (t.compositorUsed.enableCompCore = i(r.enableCompCore)), r.enableCompCoreGPU && (t.compositorUsed.enableCompCoreGPU = i(r.enableCompCoreGPU)), r.enableCompCoreThreads && (t.compositorUsed.enableCompCoreThreads = i(r.enableCompCoreThreads)), r.compCoreSupport && (t.compositorUsed.compCoreSupport = i(r.compCoreSupport)), r.compCoreGPUSupport && (t.compositorUsed.compCoreGPUSupport = i(r.compCoreGPUSupport)), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.compositorUsed, r = { Vrsn: n.version || {
			major: 1,
			minor: 0,
			fix: 0
		} };
		n.photoshopVersion && (r.psVersion = n.photoshopVersion), r.description = n.description, r.reason = n.reason, r.Engn = `Engn.${n.engine}`, n.enableCompCore && (r.enableCompCore = `enable.${n.enableCompCore}`), n.enableCompCoreGPU && (r.enableCompCoreGPU = `enable.${n.enableCompCoreGPU}`), n.enableCompCoreThreads && (r.enableCompCoreThreads = `enable.${n.enableCompCoreThreads}`), n.compCoreSupport && (r.compCoreSupport = `reason.${n.compCoreSupport}`), n.compCoreGPUSupport && (r.compCoreGPUSupport = `reason.${n.compCoreGPUSupport}`), (0, s.writeVersionAndDescriptor)(e, "", "null", r);
	}), p("extn", (e) => e.generatorSettings !== void 0 && A(e), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		r.generatorSettings && (t.generatorSettings = O(r.generatorSettings)), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		(0, s.writeVersionAndDescriptor)(e, "", "null", k(t.generatorSettings));
	}), p("extd", () => !1, (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e);
		r.generatorSettings && t.generatorSettings === void 0 && (t.generatorSettings = O(r.generatorSettings)), (0, a.skipBytes)(e, n());
	}, () => {}), p("frgb", h("framedGroup"), (e, t, n) => {
		let r = (0, s.readVersionAndDescriptor)(e), i = r.framedGroupRect;
		t.framedGroup = {
			rect: {
				top: i["Top "],
				left: i.Left,
				bottom: i.Btom,
				right: i.Rght
			},
			type: r.framedGroupType
		}, r.LockPPI !== void 0 && (t.framedGroup.lockPPI = r.LockPPI), r.PreferredResolution !== void 0 && (t.framedGroup.preferredResolution = r.PreferredResolution), r.SavedIteratedName !== void 0 && (t.framedGroup.savedIteratedName = r.SavedIteratedName), (0, a.skipBytes)(e, n());
	}, (e, t) => {
		let n = t.framedGroup, r = n.rect, i = {
			framedGroupRect: {
				_name: "",
				_classID: "classFloatRect",
				"Top ": r.top,
				Left: r.left,
				Btom: r.bottom,
				Rght: r.right
			},
			framedGroupType: n.type
		};
		n.lockPPI !== void 0 && (i.LockPPI = n.lockPPI), n.preferredResolution !== void 0 && (i.PreferredResolution = n.preferredResolution), n.savedIteratedName !== void 0 && (i.SavedIteratedName = n.savedIteratedName), (0, s.writeVersionAndDescriptor)(e, "", "framedGroup", i);
	}), p("anFX", h("animationEffects"), (e, t, n) => {
		t.animationEffects = (0, a.readBytes)(e, n());
	}, (e, t) => {
		(0, o.writeBytes)(e, t.animationEffects);
	}), p("PxSD", h("pixelSourceData"), (e, t, n) => {
		for (t.pixelSourceData = []; n() >= 8;) {
			let r = g(e);
			if (r > n()) throw Error("Invalid PxSD data length");
			(0, a.consumeMemory)(e, a.NODE_COST), t.pixelSourceData.push((0, a.readBytes)(e, r));
		}
		(0, a.skipBytes)(e, n());
	}, (e, t) => {
		for (let n of t.pixelSourceData) (0, o.writeUint32)(e, 0), (0, o.writeUint32)(e, n.byteLength), (0, o.writeBytes)(e, n);
	}), p("iOpa", h("fillOpacity"), (e, t) => {
		t.fillOpacity = (0, a.readUint8)(e) / 255, (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, Math.round((0, i.clamp)(t.fillOpacity, 0, 1) * 255)), (0, o.writeZeros)(e, 3);
	}), p("brst", h("channelBlendingRestrictions"), (e, t, n) => {
		for (t.channelBlendingRestrictions = []; n() >= 4;) (0, a.consumeMemory)(e, 8), t.channelBlendingRestrictions.push((0, a.readInt32)(e));
	}, (e, t) => {
		for (let n of t.channelBlendingRestrictions) (0, o.writeInt32)(e, n);
	}), p("tsly", h("transparencyShapesLayer"), (e, t) => {
		t.transparencyShapesLayer = !!(0, a.readUint8)(e), (0, a.skipBytes)(e, 3);
	}, (e, t) => {
		(0, o.writeUint8)(e, +!!t.transparencyShapesLayer), (0, o.writeZeros)(e, 3);
	});
}), nt = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.createWriter = o, e.getWriterBuffer = s, e.getWriterBufferNoCopy = c, e.writeUint8 = l, e.writeInt16 = u, e.writeUint16 = d, e.writeUint16LE = f, e.writeInt32 = p, e.writeInt32LE = m, e.writeUint32 = h, e.writeFloat32 = g, e.writeFloat64 = _, e.writeFixedPoint32 = v, e.writeFixedPointPath32 = y, e.writeBytes = b, e.writeZeros = x, e.writeSignature = S, e.writeAsciiString = C, e.writePascalString = w, e.writeUnicodeStringWithoutLength = T, e.writeUnicodeStringWithoutLengthLE = E, e.writeUnicodeString = D, e.writeUnicodeStringWithPadding = O, e.getRLEChannelBound = k, e.writeUint64 = ee, e.writeSection = j, e.writePsd = re, e.writeColor = J, e.writePattern = Y;
	var t = We(), n = He(), r = tt(), i = Ye(), a = Xe();
	function o(e = 4096) {
		let t = new ArrayBuffer(e);
		return {
			buffer: t,
			view: new DataView(t),
			offset: 0,
			tempBuffer: void 0,
			log: console.log
		};
	}
	function s(e) {
		return e.buffer.slice(0, e.offset);
	}
	function c(e) {
		return new Uint8Array(e.buffer, 0, e.offset);
	}
	function l(e, t) {
		let n = V(e, 1);
		e.view.setUint8(n, t);
	}
	function u(e, t) {
		let n = V(e, 2);
		e.view.setInt16(n, t, !1);
	}
	function d(e, t) {
		let n = V(e, 2);
		e.view.setUint16(n, t, !1);
	}
	function f(e, t) {
		let n = V(e, 2);
		e.view.setUint16(n, t, !0);
	}
	function p(e, t) {
		let n = V(e, 4);
		e.view.setInt32(n, t, !1);
	}
	function m(e, t) {
		let n = V(e, 4);
		e.view.setInt32(n, t, !0);
	}
	function h(e, t) {
		let n = V(e, 4);
		e.view.setUint32(n, t, !1);
	}
	function g(e, t) {
		let n = V(e, 4);
		e.view.setFloat32(n, t, !1);
	}
	function _(e, t) {
		let n = V(e, 8);
		e.view.setFloat64(n, t, !1);
	}
	function v(e, t) {
		p(e, t * 65536);
	}
	function y(e, t) {
		p(e, t * (1 << 24));
	}
	function b(e, t) {
		t && (_e(e, e.offset + t.length), new Uint8Array(e.buffer).set(t, e.offset), e.offset += t.length);
	}
	function x(e, t) {
		for (let n = 0; n < t; n++) l(e, 0);
	}
	function S(e, t) {
		if (t.length !== 4) throw Error(`Invalid signature: '${t}'`);
		for (let n = 0; n < 4; n++) l(e, t.charCodeAt(n));
	}
	function C(e, t) {
		for (let n = 0; n < t.length; n++) l(e, t.charCodeAt(n));
	}
	function w(e, t, n) {
		let r = t.length;
		if (r > 255) throw Error("String too long");
		l(e, r);
		for (let n = 0; n < r; n++) {
			let r = t.charCodeAt(n);
			l(e, r < 128 ? r : 63);
		}
		for (; ++r % n;) l(e, 0);
	}
	function T(e, t) {
		for (let n = 0; n < t.length; n++) d(e, t.charCodeAt(n));
	}
	function E(e, t) {
		for (let n = 0; n < t.length; n++) f(e, t.charCodeAt(n));
	}
	function D(e, t) {
		h(e, t.length), T(e, t);
	}
	function O(e, t) {
		h(e, t.length + 1);
		for (let n = 0; n < t.length; n++) d(e, t.charCodeAt(n));
		d(e, 0);
	}
	function k(e, t, n) {
		return t * ((n ? 4 : 2) + e + Math.ceil(e / 128));
	}
	function A(e = [], t) {
		let n = 0;
		for (let r of e) {
			for (let e of [
				r,
				r.mask,
				r.realMask
			]) if (e) {
				let { width: r, height: i } = G(e);
				n = Math.max(n, k(r, i, t));
			}
			r.children && (n = Math.max(n, A(r.children, t)));
		}
		return n;
	}
	function ee(e, t) {
		h(e, Math.floor(t / 4294967296)), h(e, t >>> 0);
	}
	function j(e, t, n, r = !1, i = !1) {
		let a = e.offset;
		i && h(e, 0), h(e, 0);
		let o = e.offset;
		n();
		let s = e.offset - o, c = s;
		for (; c % t;) l(e, 0), c++;
		if (r && (s = c), i) e.view.setUint32(a, Math.floor(s / 4294967296), !1), e.view.setUint32(a + 4, s >>> 0, !1);
		else {
			if (s > 0xffffffff) throw Error("Section too large, use PSB format instead");
			e.view.setUint32(a, s, !1);
		}
	}
	function M(e, t) {
		let n = e && e.data.BYTES_PER_ELEMENT;
		if (n !== void 0 && n !== 1 && n !== 2 && !(e.data instanceof Float32Array)) throw Error(`${t} has incorrect bitDepth (only Uint8Array, Uint8ClampedArray, Uint16Array and Float32Array data is supported for writing)`);
	}
	var te = {
		0: [1],
		1: [
			8,
			16,
			32
		],
		2: [8],
		3: [
			8,
			16,
			32
		],
		4: [8, 16]
	}, ne = {
		0: "Bitmap",
		1: "Grayscale",
		2: "Indexed",
		3: "RGB",
		4: "CMYK",
		7: "Multichannel",
		8: "Duotone",
		9: "Lab"
	};
	function N(e) {
		return e === 3 ? 3 : e === 4 ? 4 : 1;
	}
	var P = [
		104,
		100,
		114,
		116,
		0,
		0,
		0,
		3,
		62,
		107,
		133,
		31,
		0,
		0,
		0,
		2,
		0,
		0,
		0,
		7,
		0,
		76,
		0,
		105,
		0,
		110,
		0,
		101,
		0,
		97,
		0,
		114,
		0,
		0,
		0,
		2,
		0,
		2,
		0,
		0,
		0,
		0,
		0,
		255,
		0,
		255,
		1,
		1,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		65,
		128,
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
		63,
		128,
		0,
		0,
		104,
		100,
		114,
		97,
		0,
		0,
		0,
		6,
		0,
		0,
		0,
		0,
		65,
		160,
		0,
		0,
		65,
		240,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		63,
		128,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	];
	function F(e) {
		var t;
		(t = e.children) == null || t.forEach(F), M(e.imageData, "imageData"), "mask" in e && M(e.mask?.imageData, "mask imageData"), "realMask" in e && M(e.realMask?.imageData, "realMask imageData");
	}
	function re(e, n, r = {}) {
		var o;
		if (!(+n.width > 0 && +n.height > 0)) throw Error("Invalid document size");
		if ((n.width > 3e4 || n.height > 3e4) && !r.psb) throw Error("Document size is too large (max is 30000x30000, use PSB format instead)");
		let s = n.colorMode ?? 3, c = n.bitsPerChannel ?? (s === 0 ? 1 : 8), u = te[s];
		if (!u) throw Error(`${ne[s] ?? s} color mode is not supported for writing`);
		if (u.indexOf(c) === -1) throw Error(`bitsPerChannel ${c} is not supported for writing in ${ne[s]} color mode`);
		let f = s !== 0 && s !== 2;
		if (!f && (o = n.children) != null && o.length) throw Error(`Layers are not supported in ${ne[s]} color mode`);
		if (s === 2 && !n.palette) throw Error("Missing color palette for Indexed color mode");
		r.log && (e.log = r.log), r.logMissingFeatures && (e.logMissingFeatures = !0);
		let p = [];
		B(p, n.children), !p.length && f && p.push({}), F(n);
		let m = Object.assign({}, n.imageResources), g = Object.assign(Object.assign({}, r), {
			layerIds: /* @__PURE__ */ new Set(),
			layerToId: /* @__PURE__ */ new Map(),
			colorMode: s,
			bitsPerChannel: c
		}), _ = c === 16 || c === 32;
		g.generateThumbnail && (m.thumbnail = H(n));
		let v = n.imageData;
		if (!v && n.canvas && (v = n.canvas.getContext("2d").getImageData(0, 0, n.canvas.width, n.canvas.height)), !v && n.rawCompositeData && (v = (0, a.getCompositeImageData)(n)), v && (n.width !== v.width || n.height !== v.height)) throw Error("Document canvas must have the same size as document");
		let y = !!v && f && (0, t.hasAlpha)(v);
		if (e.tempBuffer = new Uint8Array(A(n.children, !!r.psb)), S(e, "8BPS"), d(e, r.psb ? 2 : 1), x(e, 6), d(e, N(s) + +!!y), h(e, n.height), h(e, n.width), d(e, c), d(e, s), j(e, 1, () => {
			if (s === 2) {
				let t = n.palette;
				for (let n = 0; n < 256; n++) l(e, t[n]?.r ?? 0);
				for (let n = 0; n < 256; n++) l(e, t[n]?.g ?? 0);
				for (let n = 0; n < 256; n++) l(e, t[n]?.b ?? 0);
			} else c === 32 && b(e, new Uint8Array(P));
		}), m.layersGroup = p.map((e) => e.linkGroup || 0), m.layerGroupsEnabledId = p.map((e) => e.linkGroupEnabled == 0 ? 0 : 1), j(e, 1, () => {
			for (let t of i.resourceHandlers) {
				let r = t.has(m), i = r === !1 ? 0 : r === !0 ? 1 : r;
				for (let r = 0; r < i; r++) {
					let i = t.keyCount > 1 ? t.key + r : t.key, a = t.name ? t.name(m, r) : "";
					S(e, "8BIM"), d(e, i), w(e, a, 2), j(e, 2, () => t.write(e, m, r, n));
				}
			}
		}), j(e, 2, () => {
			_ || !f ? j(e, 4, () => {}, !0, g.psb) : de(e, p, n, y, g), me(e, n.globalLayerMaskInfo), _ && (y && ie(e, c === 16 ? "Mt16" : "Mt32", !!g.psb, () => {}), ie(e, c === 16 ? "Lr16" : "Lr32", !!g.psb, () => {
				L(e, p, n, y, g);
			})), he(e, n, n, g);
		}, void 0, !!g.psb), e.tempBuffer = void 0, s === 3 && c === 8 && (!v || I(v))) {
			d(e, 1);
			let i = y ? [
				0,
				1,
				2,
				3
			] : [
				0,
				1,
				2
			], a = ue(v, n.width, n.height, y), o = i.length * k(a.width, a.height, !!r.psb);
			_e(e, e.offset + o);
			let s = new Uint8Array(e.buffer, e.offset, o);
			e.offset += (0, t.writeDataRLE)(s, a, i, !!r.psb).length;
		} else se(e, n, v, s, c, y, !!r.psb);
	}
	function ie(e, t, n, r) {
		S(e, n ? "8B64" : "8BIM"), S(e, t), j(e, 4, r, !1, n);
	}
	function I(e) {
		return e.data.BYTES_PER_ELEMENT === 1;
	}
	function ae(e, n, r, i) {
		let { data: a, width: o, height: s } = e, c = o * s, l = a instanceof Float32Array, u = l ? 1 : a instanceof Uint16Array ? 65535 : 255, d = r === 32, f = d ? 1 : r === 16 ? 65535 : 255, p = N(n), m = () => d ? new Float32Array(c) : r === 16 ? new Uint16Array(c) : new Uint8Array(c), h = [];
		for (let e = 0; e < p; e++) h.push(m());
		let g = m(), _ = (e) => l ? (0, t.clamp)(e, 0, 1) ** (1 / 2.2) : e / u, v = (e) => d ? e ** 2.2 : Math.round((0, t.clamp)(e, 0, 1) * f), y = l === d && u === f, b = (e) => y ? d ? e : Math.round(e) : v(_(e)), x = (e) => y ? e : d ? e / u : Math.round((0, t.clamp)(e / u, 0, 1) * f), S = [
			0,
			0,
			0,
			0
		];
		for (let e = 0, r = 0; e < c; e++, r += 4) {
			let o = a[r + 3], s = x(o);
			g[e] = s;
			let c = i && o !== u && o > 0 ? (0, t.clamp)(o / u, 0, 1) : 1;
			if (n === 4) {
				(0, t.rgbToCmykValues)(_(a[r]), _(a[r + 1]), _(a[r + 2]), S);
				for (let n = 0; n < 4; n++) h[n][e] = Math.round((1 - (0, t.clamp)(S[n] * c, 0, 1)) * f);
			} else for (let t = 0; t < p; t++) {
				let i;
				if (n === 3) i = b(a[r + t]);
				else {
					let e = a[r], t = a[r + 1], n = a[r + 2];
					i = b(e === t && t === n ? e : .299 * e + .587 * t + .114 * n);
				}
				c !== 1 && (i = d ? i * c + 1 - c : Math.round(i * c + f * (1 - c))), h[t][e] = i;
			}
		}
		return {
			colors: h,
			alpha: g
		};
	}
	function oe(e, r, i, a) {
		return e instanceof Uint8Array ? a.compress ? {
			data: (0, n.deflate)(e),
			compression: 2
		} : {
			data: (0, t.writeDataRLEBytes)(e, r, i, !!a.psb),
			compression: 1
		} : {
			data: (0, t.writeDataZipWithPrediction)(e, r, i),
			compression: 3
		};
	}
	function se(e, n, r, i, a, o, s) {
		let { width: c, height: l } = n, u = r ?? {
			data: new Uint8Array(c * l * 4),
			width: c,
			height: l
		}, f = [];
		if (i === 0 || i === 2) {
			let r = i === 0 ? ce(u) : le(u, n.palette, n.imageResources?.transparencyIndex), a = i === 0 ? Math.ceil(c / 8) : c;
			i === 0 ? (d(e, 0), f.push(r)) : (d(e, 1), f.push((0, t.writeDataRLEBytes)(r, a, l, s)));
		} else {
			let { colors: n, alpha: r } = ae(u, i, a, o), p = o ? [...n, r] : n;
			if (a === 8) {
				let n = p.map((e) => (0, t.writeDataRLEBytes)(e, c, l, s)), r = l * (s ? 4 : 2);
				d(e, 1);
				for (let e of n) f.push(e.subarray(0, r));
				for (let e of n) f.push(e.subarray(r));
			} else {
				d(e, 0);
				for (let e of p) f.push((0, t.planarToBytes)(e));
			}
		}
		for (let t of f) b(e, t);
	}
	function ce({ data: e, width: t, height: n }) {
		let r = Math.ceil(t / 8), i = new Uint8Array(r * n), a = e instanceof Float32Array ? 1 : e instanceof Uint16Array ? 65535 : 255;
		for (let o = 0, s = 0; o < n; o++) for (let n = 0; n < t; n++, s += 4) {
			let t = e[s + 3] / a;
			(.299 * e[s] + .587 * e[s + 1] + .114 * e[s + 2]) / a * t + (1 - t) < .5 && (i[o * r + (n >> 3)] |= 128 >> (n & 7));
		}
		return i;
	}
	function le({ data: e, width: n, height: r }, i, a) {
		let o = n * r, s = new Uint8Array(o), c = e instanceof Uint16Array ? 8 : 0, l = /* @__PURE__ */ new Map();
		for (let e = 0; e < i.length && e < 256; e++) {
			let t = i[e].r << 16 | i[e].g << 8 | i[e].b;
			e !== a && !l.has(t) && l.set(t, e);
		}
		for (let n = 0, r = 0; n < o; n++, r += 4) {
			let o = (n) => e instanceof Float32Array ? Math.round((0, t.clamp)(n, 0, 1) ** .45454545454545453 * 255) : n >>> c, u = e instanceof Float32Array ? e[r + 3] * 255 : e[r + 3] >>> c;
			if (a !== void 0 && a >= 0 && u < 128) {
				s[n] = a;
				continue;
			}
			let d = o(e[r]), f = o(e[r + 1]), p = o(e[r + 2]), m = d << 16 | f << 8 | p, h = l.get(m);
			if (h === void 0) {
				let e = 1 / 0;
				h = 0;
				for (let t = 0; t < i.length && t < 256; t++) {
					if (t === a) continue;
					let n = i[t].r - d, r = i[t].g - f, o = i[t].b - p, s = n * n + r * r + o * o;
					s < e && (e = s, h = t);
				}
				l.set(m, h);
			}
			s[n] = h;
		}
		return s;
	}
	function ue(e, t, n, r) {
		if (!e) return {
			data: new Uint8Array(t * n * 4),
			width: t,
			height: n
		};
		let i = t * n * 4, a = e.data, o;
		if (r) for (let e = 0; e < i; e += 4) {
			let t = a[e + 3];
			if (t != 0 && t != 255) {
				o ||= new Uint8ClampedArray(a.buffer, a.byteOffset, i).slice();
				let n = t / 255, r = 255 * (1 - n);
				o[e + 0] = a[e + 0] * n + r, o[e + 1] = a[e + 1] * n + r, o[e + 2] = a[e + 2] * n + r;
			}
		}
		return o ? {
			data: o,
			width: t,
			height: n
		} : e;
	}
	function de(e, t, n, r, i) {
		j(e, 4, () => L(e, t, n, r, i), !0, i.psb);
	}
	function L(e, n, r, i, a) {
		u(e, i ? -n.length : n.length);
		let o = n.map((t, n) => ve(e, t, n === 0, a));
		for (let n of o) {
			let { layer: i, top: o, left: s, bottom: c, right: f, channels: m } = n;
			p(e, o), p(e, s), p(e, c), p(e, f), d(e, m.length);
			for (let t of m) u(e, t.id), a.psb ? ee(e, t.length) : h(e, t.length);
			S(e, "8BIM"), S(e, t.fromBlendMode[i.blendMode] || "norm"), l(e, Math.round((0, t.clamp)(i.opacity ?? 1, 0, 1) * 255)), l(e, +!!i.clipping);
			let g = 8;
			i.transparencyProtected && (g |= 1), i.hidden && (g |= 2), (i.vectorMask || i.sectionDivider && i.sectionDivider.type !== 0 || i.adjustment) && (g |= 16), i.effectsOpen && (g |= 32), l(e, g), l(e, 0), j(e, 1, () => {
				pe(e, i, n), z(e, i), w(e, (i.name || "").substring(0, 255), 4), he(e, i, r, a);
			});
		}
		for (let t of o) for (let n of t.channels) d(e, n.compression), n.data && b(e, n.data);
	}
	function fe(e) {
		return e.mask ? {
			mask: e.mask,
			realMask: e.realMask
		} : {
			mask: e.realMask,
			realMask: void 0
		};
	}
	function pe(e, t, n) {
		let { mask: r, realMask: i } = fe(t);
		j(e, 4, () => {
			if (!r && !i) return;
			let t = 0, a = 0, o = 0;
			r && (r.userMaskDensity !== void 0 && (t |= 1), r.userMaskFeather !== void 0 && (t |= 2), r.vectorMaskDensity !== void 0 && (t |= 4), r.vectorMaskFeather !== void 0 && (t |= 8), r.disabled && (a |= 2), r.positionRelativeToLayer && (a |= 1), r.fromVectorData && (a |= 8), t && (a |= 16));
			let s = n.mask || {};
			if (p(e, s.top || 0), p(e, s.left || 0), p(e, s.bottom || 0), p(e, s.right || 0), l(e, r && r.defaultColor || 0), l(e, a), i) {
				i.disabled && (o |= 2), i.positionRelativeToLayer && (o |= 1), i.fromVectorData && (o |= 8);
				let t = n.realMask || {};
				l(e, o), l(e, i.defaultColor || 0), p(e, t.top || 0), p(e, t.left || 0), p(e, t.bottom || 0), p(e, t.right || 0);
			}
			t && r && (l(e, t), r.userMaskDensity !== void 0 && l(e, Math.round(r.userMaskDensity * 255)), r.userMaskFeather !== void 0 && _(e, r.userMaskFeather), r.vectorMaskDensity !== void 0 && l(e, Math.round(r.vectorMaskDensity * 255)), r.vectorMaskFeather !== void 0 && _(e, r.vectorMaskFeather));
		}, !0);
	}
	function R(e, t) {
		l(e, t[0]), l(e, t[1]), l(e, t[2]), l(e, t[3]);
	}
	function z(e, t) {
		j(e, 1, () => {
			let n = t.blendingRanges;
			if (n) {
				R(e, n.compositeGrayBlendSource), R(e, n.compositeGraphBlendDestinationRange);
				for (let t of n.ranges) R(e, t.sourceRange), R(e, t.destRange);
			}
		});
	}
	function me(e, n) {
		j(e, 1, () => {
			n && (d(e, n.overlayColorSpace), d(e, n.colorSpace1), d(e, n.colorSpace2), d(e, n.colorSpace3), d(e, n.colorSpace4), d(e, Math.round((0, t.clamp)(n.opacity, 0, 1) * 100)), l(e, n.kind), x(e, 3));
		});
	}
	function he(e, n, i, a) {
		for (let o of r.infoHandlers) {
			let s = o.key;
			if (!(s === "Txt2" && a.invalidateTextLayers) && (s === "vmsk" && r.infoHandlersMap.vscg.has(n) && (s = "vsms"), o.has(n))) {
				let r = a.psb && t.largeAdditionalInfoKeys.indexOf(s) !== -1, c = s !== "Txt2" && s !== "cinf" && s !== "extn" && s !== "CAI " && s !== "OCIO", l = s === "levl" || s === "Txt2" || s === "luni" || s === "vmsk" || s === "artb" || s === "artd" || s === "vogk" || s === "SoLd" || s === "SoLE" || s === "lnk2" || s === "vscg" || s === "vsms" || s === "GdFl" || s === "lmfx" || s === "lrFX" || s === "cinf" || s === "PlLd" || s === "Anno" || s === "CAI " || s === "OCIO" || s === "GenI" || s === "FEid" || s === "curv" || s === "CgEd" || s === "vibA" || s === "blwh" || s === "grdm";
				S(e, r ? "8B64" : "8BIM"), S(e, s), j(e, l ? 4 : 2, () => {
					o.write(e, n, i, a);
				}, c, r);
			}
		}
	}
	function B(e, n) {
		if (n) for (let r of n) {
			if (r.children && r.canvas) throw Error("Invalid layer, cannot have both 'canvas' and 'children' properties");
			if (r.children && r.imageData) throw Error("Invalid layer, cannot have both 'imageData' and 'children' properties");
			r.children ? (e.push({
				name: "</Layer group>",
				sectionDivider: { type: 3 }
			}), B(e, r.children), e.push(Object.assign(Object.assign({}, r), {
				blendMode: r.blendMode === "pass through" ? "normal" : r.blendMode,
				sectionDivider: {
					type: r.opened === !1 ? 2 : 1,
					key: t.fromBlendMode[r.blendMode] || "pass",
					subType: 0
				}
			}))) : e.push(Object.assign({}, r));
		}
	}
	function ge(e, t) {
		let n = Math.max(e.buffer.byteLength * 2, t), r = new ArrayBuffer(n), i = new Uint8Array(r), a = new Uint8Array(e.buffer);
		i.set(a), e.buffer = r, e.view = new DataView(e.buffer);
	}
	function _e(e, t) {
		t > e.buffer.byteLength && ge(e, t);
	}
	function V(e, t) {
		let n = e.offset;
		return _e(e, e.offset += t), n;
	}
	function H(e) {
		let n = (0, t.createCanvas)(10, 10), r = 1;
		e.width > e.height ? (n.width = 160, n.height = Math.max(1, Math.floor(e.height * (n.width / e.width))), r = n.width / e.width) : (n.height = 160, n.width = Math.max(1, Math.floor(e.width * (n.height / e.height))), r = n.height / e.height);
		let i = n.getContext("2d");
		return i.scale(r, r), e.imageData ? i.drawImage((0, t.imageDataToCanvas)(e.imageData), 0, 0) : e.canvas && i.drawImage(e.canvas, 0, 0), n;
	}
	function U(e, n, r, i, a) {
		let o = r.top | 0, s = r.left | 0, c = r.right | 0, l = r.bottom | 0, { width: u, height: d } = G(r), f = r.imageData;
		if (!f && r.canvas && u && d && (f = r.canvas.getContext("2d").getImageData(0, 0, u, d)), f && (f.width !== u || f.height !== d)) throw Error("Invalid imageData dimentions");
		c = s + u, l = o + d;
		let p, m, h = i.bitsPerChannel ?? 8;
		if (!f) p = /* @__PURE__ */ new Uint8Array(), m = 1;
		else if (h !== 8 || !I(f)) {
			let { colors: e } = ae(f, 3, h, !1);
			({data: p, compression: m} = oe(e[0], u, d, i));
		} else i.compress ? (p = (0, t.writeDataZipWithoutPrediction)(f, [0]), m = 2) : (p = (0, t.writeDataRLE)(e, f, [0], !!i.psb).slice(), m = 1);
		n.channels.push({
			id: a ? -3 : -2,
			compression: m,
			data: p,
			length: 2 + p.length
		}), n[a ? "realMask" : "mask"] = {
			top: o,
			left: s,
			right: c,
			bottom: l
		};
	}
	function W(e) {
		return e ? {
			top: e.top || 0,
			left: e.left || 0,
			right: e.right || 0,
			bottom: e.bottom || 0
		} : void 0;
	}
	function ve(e, t, n, r) {
		let i = t;
		if (t.rawData) {
			let { colorMode: n, bitsPerChannel: o, large: s } = t.rawData, c = r;
			if (s === !!r.psb && n === (c.colorMode ?? 3) && o === (c.bitsPerChannel ?? 8)) {
				let { mask: e, realMask: n } = fe(t);
				return Object.assign(Object.assign({
					layer: t,
					channels: t.rawData.channels.map((e) => Object.assign(Object.assign({}, e), { length: 2 + (e.data?.byteLength ?? 0) }))
				}, W(t)), {
					mask: W(e),
					realMask: W(n)
				});
			}
			i = Object.assign(Object.assign({}, t), {
				rawData: void 0,
				canvas: void 0,
				imageData: (0, a.getLayerImageData)(t),
				mask: t.mask && Object.assign(Object.assign({}, t.mask), {
					canvas: void 0,
					imageData: (0, a.getLayerMaskImageData)(t)
				}),
				realMask: t.realMask && Object.assign(Object.assign({}, t.realMask), {
					canvas: void 0,
					imageData: (0, a.getLayerRealMaskImageData)(t)
				})
			});
			let l = A([Object.assign(Object.assign({}, i), { children: void 0 })], !!r.psb);
			e.tempBuffer.byteLength < l && (e.tempBuffer = new Uint8Array(l));
		}
		let o = e.tempBuffer, { mask: s, realMask: c } = fe(i), l = ye(o, i, n, r);
		return s && U(o, l, s, r, !1), c && U(o, l, c, r, !0), l.layer = t, l;
	}
	function G({ canvas: e, imageData: t }) {
		return {
			width: t?.width ?? e?.width ?? 0,
			height: t?.height ?? e?.height ?? 0
		};
	}
	function K(e, n, r, i, a) {
		let o = I(e) ? (0, t.createImageData)(i, a) : {
			width: i,
			height: a,
			data: new e.data.constructor(i * a * 4)
		}, s = e.data, c = o.data;
		for (let t = 0; t < a; t++) for (let a = 0; a < i; a++) {
			let o = (a + n + (t + r) * e.width) * 4, l = (a + t * i) * 4;
			c[l] = s[o], c[l + 1] = s[o + 1], c[l + 2] = s[o + 2], c[l + 3] = s[o + 3];
		}
		return o;
	}
	function ye(e, n, r, i) {
		let a = n.top | 0, o = n.left | 0, s = n.right | 0, c = n.bottom | 0, l = [
			{
				id: -1,
				compression: 0,
				data: void 0,
				length: 2
			},
			{
				id: 0,
				compression: 0,
				data: void 0,
				length: 2
			},
			{
				id: 1,
				compression: 0,
				data: void 0,
				length: 2
			},
			{
				id: 2,
				compression: 0,
				data: void 0,
				length: 2
			}
		], { width: u, height: d } = G(n);
		if (!(n.canvas || n.imageData) || !u || !d) return (n.right === void 0 || s > o) && (s = o), (n.bottom === void 0 || c > a) && (c = a), {
			layer: n,
			top: a,
			left: o,
			right: s,
			bottom: c,
			channels: l
		};
		s = o + u, c = a + d;
		let f = n.imageData || n.canvas.getContext("2d").getImageData(0, 0, u, d);
		if (i.trimImageData) {
			let e = xe(f);
			if (e.left !== 0 || e.top !== 0 || e.right !== f.width || e.bottom !== f.height) {
				if (o += e.left, a += e.top, s -= f.width - e.right, c -= f.height - e.bottom, u = s - o, d = c - a, !u || !d) return {
					layer: n,
					top: a,
					left: o,
					right: s,
					bottom: c,
					channels: l
				};
				f = K(f, e.left, e.top, u, d);
			}
		}
		let p = [
			0,
			1,
			2
		];
		(!r || i.noBackground || n.mask || (0, t.hasAlpha)(f)) && p.unshift(-1);
		let m = i.colorMode ?? 3, h = i.bitsPerChannel ?? 8;
		if (m !== 3 || h !== 8 || !I(f)) {
			let { colors: e, alpha: t } = ae(f, m, h, !1), r = p[0] === -1 ? [-1] : [];
			for (let t = 0; t < e.length; t++) r.push(t);
			return l = r.map((n) => {
				let { data: r, compression: a } = oe(n === -1 ? t : e[n], u, d, i);
				return {
					id: n,
					compression: a,
					data: r,
					length: 2 + r.length
				};
			}), {
				layer: n,
				top: a,
				left: o,
				right: s,
				bottom: c,
				channels: l
			};
		}
		return l = p.map((n) => {
			let r = (0, t.offsetForChannel)(n, !1), a, o;
			return i.compress ? (a = (0, t.writeDataZipWithoutPrediction)(f, [r]), o = 2) : (a = (0, t.writeDataRLE)(e, f, [r], !!i.psb).slice(), o = 1), {
				id: n,
				compression: o,
				data: a,
				length: 2 + a.length
			};
		}), {
			layer: n,
			top: a,
			left: o,
			right: s,
			bottom: c,
			channels: l
		};
	}
	function be({ data: e, width: t }, n, r, i) {
		let a = (n * t + r) * 4 + 3 | 0, o = a + (i - r) * 4 | 0;
		for (let t = a; t < o; t = t + 4 | 0) if (e[t] !== 0) return !1;
		return !0;
	}
	function q({ data: e, width: t }, n, r, i) {
		let a = t * 4 | 0, o = r * a + n * 4 + 3 | 0;
		for (let t = r, n = o; t < i; t++, n = n + a | 0) if (e[n] !== 0) return !1;
		return !0;
	}
	function xe(e) {
		let t = 0, n = 0, r = e.width, i = e.height;
		for (; t < i && be(e, t, n, r);) t++;
		for (; i > t && be(e, i - 1, n, r);) i--;
		for (; n < r && q(e, n, t, i);) n++;
		for (; r > n && q(e, r - 1, t, i);) r--;
		return {
			top: t,
			left: n,
			right: r,
			bottom: i
		};
	}
	function J(e, n) {
		n ? "r" in n ? (d(e, 0), d(e, Math.round(n.r * 257)), d(e, Math.round(n.g * 257)), d(e, Math.round(n.b * 257)), d(e, 0)) : "fr" in n ? (d(e, 0), d(e, Math.round(n.fr * 255 * 257)), d(e, Math.round(n.fg * 255 * 257)), d(e, Math.round(n.fb * 255 * 257)), d(e, 0)) : "l" in n ? (d(e, 7), u(e, Math.round(n.l * 1e4)), u(e, Math.round((0, t.denormalizeLabAB)(n.a, 100))), u(e, Math.round((0, t.denormalizeLabAB)(n.b, 100))), d(e, 0)) : "h" in n ? (d(e, 1), d(e, Math.round(n.h * 65535)), d(e, Math.round(n.s * 65535)), d(e, Math.round(n.b * 65535)), d(e, 0)) : "c" in n ? (d(e, 2), d(e, 65535 - Math.round((0, t.clamp)(n.c, 0, 255) * 257)), d(e, 65535 - Math.round((0, t.clamp)(n.m, 0, 255) * 257)), d(e, 65535 - Math.round((0, t.clamp)(n.y, 0, 255) * 257)), d(e, 65535 - Math.round((0, t.clamp)(n.k, 0, 255) * 257))) : (d(e, 8), d(e, Math.round(n.k * 1e4 / 255)), x(e, 6)) : (d(e, 0), x(e, 8));
	}
	function Y(e, n) {
		let r = n.bounds.w, i = n.bounds.h, a = {
			width: r,
			height: i,
			data: n.data
		};
		h(e, 0);
		let o = e.offset;
		h(e, 1), h(e, 3), u(e, n.x), u(e, n.y), D(e, n.name + "\0"), w(e, n.id, 1), h(e, 3), h(e, 0);
		let s = e.offset, c = n.bounds.y, f = n.bounds.x, p = c + i, m = f + r;
		h(e, c), h(e, f), h(e, p), h(e, m), h(e, 24);
		let g = new Uint8Array(k(r, i, !1));
		for (let n = 0; n < 26; n++) {
			let r = n < 3 ? n : n === 25 ? 3 : -1;
			if (r < 0) {
				h(e, 0);
				continue;
			}
			let i = (0, t.writeDataRLE)(g, a, [r], !1);
			h(e, 1), h(e, i.length + 4 + 16 + 2 + 1), h(e, 8), h(e, c), h(e, f), h(e, p), h(e, m), d(e, 8), l(e, 1), b(e, i);
		}
		let _ = e.offset - s, v = e.offset - o;
		for (; v % 4;) x(e, 1), v++;
		e.view.setUint32(s - 4, _, !1), e.view.setUint32(o - 4, v, !1);
	}
}), rt = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.readAbr = m;
	var t = Je(), n = We(), r = Xe(), i = [
		"off",
		"fade",
		"pen pressure",
		"pen tilt",
		"stylus wheel",
		"initial direction",
		"direction",
		"initial rotation",
		"rotation"
	], a = [
		"round point",
		"round blunt",
		"round curve",
		"round angle",
		"round fan",
		"flat point",
		"flat blunt",
		"flat curve",
		"flat angle",
		"flat fan"
	], o = [
		"erodible point",
		"erodible flat",
		"erodible round",
		"erodible square",
		"erodible triangle",
		"custom"
	], s = 1e4, c = /* @__PURE__ */ new Map([
		["_", "brush"],
		["MixB", "mixer brush"],
		["SmTl", "smudge brush"]
	]);
	function l(e, n) {
		return e === void 0 ? n : (0, t.parsePercent)(e);
	}
	function u(e) {
		return {
			control: (0, n.arrayItem)(i, e?.bVTy) ?? "off",
			steps: e?.fStp ?? 25,
			jitter: l(e?.jitter, 0),
			minimum: l(e?.["Mnm "], 0)
		};
	}
	function d(e) {
		switch (e._classID) {
			case "computedBrush": return {
				type: "computed",
				size: (0, t.parseUnitsToNumber)(e.Dmtr, "Pixels"),
				angle: (0, t.parseAngle)(e.Angl),
				roundness: (0, t.parsePercent)(e.Rndn),
				spacingOn: e.Intr,
				spacing: (0, t.parsePercent)(e.Spcn),
				flipX: e.flipX,
				flipY: e.flipY,
				hardness: (0, t.parsePercent)(e.Hrdn)
			};
			case "sampledBrush": return {
				type: "sampled",
				size: (0, t.parseUnitsToNumber)(e.Dmtr, "Pixels"),
				angle: (0, t.parseAngle)(e.Angl),
				roundness: (0, t.parsePercent)(e.Rndn),
				spacingOn: !!e.Intr,
				spacing: (0, t.parsePercent)(e.Spcn),
				flipX: !!e.flipX,
				flipY: !!e.flipY,
				name: e["Nm  "] ?? "",
				sampledData: e.sampledData
			};
			case "dBrush": return {
				type: "dynamic",
				shape: (0, n.arrayItem)(a, e["Shp "]),
				angle: (0, t.parseAngle)(e.Angl),
				size: (0, t.parseUnitsToNumber)(e.Dmtr, "Pixels"),
				density: (0, t.parsePercent)(e.Dnst),
				length: (0, t.parsePercent)(e.Lngt),
				clumping: (0, t.parsePercent)(e.clumping),
				thickness: (0, t.parsePercent)(e.thickness),
				stiffness: (0, t.parsePercent)(e.stiffness),
				physics: e.physics,
				spacing: (0, t.parsePercent)(e.Spcn),
				spacingOn: e.Intr,
				flipX: e.flipX,
				flipY: e.flipY
			};
			case "dTips": return Object.assign(Object.assign({
				type: "tips",
				angle: (0, t.parseAngle)(e.Angl),
				size: (0, t.parseUnitsToNumber)(e.Dmtr, "Pixels"),
				shape: (0, n.arrayItem)(a, e["Shp "]),
				physics: e.physics,
				spacing: (0, t.parsePercent)(e.Spcn),
				spacingOn: e.Intr,
				flipX: e.flipX,
				flipY: e.flipY,
				tipsType: (0, n.arrayItem)(o, e.dtipsType),
				tipsLengthRatio: (0, t.parsePercent)(e.dtipsLengthRatio),
				tipsHardness: (0, t.parsePercent)(e.dtipsHardness)
			}, e.dtipsGridSize && e.dtipsErodibleTipHeightMap ? {
				tipsGridSize: e.dtipsGridSize,
				tipsErodibleTipHeightMap: f(e.dtipsErodibleTipHeightMap)
			} : {}), {
				tipsAirbrushCutoffAngle: e.dtipsAirbrushCutoffAngle,
				tipsAirbrushGranularity: (0, t.parsePercent)(e.dtipsAirbrushGranularity),
				tipsAirbrushStreakiness: (0, t.parsePercent)(e.dtipsAirbrushStreakiness),
				tipsAirbrushSplatSize: (0, t.parsePercent)(e.dtipsAirbrushSplatSize),
				tipsAirbrushSplatCount: e.dtipsAirbrushSplatCount
			});
			default: throw Error(`Unknown brush classId: ${e._classID}`);
		}
	}
	function f(e) {
		let t = [];
		for (let n = 0; n < e.byteLength; n++) t.push(e[n]);
		return t;
	}
	function p(e, n) {
		let i = (0, r.createReader)(e.view.buffer, e.view.byteOffset + e.offset, n - e.offset);
		i.totalMemoryLimit = e.totalMemoryLimit;
		try {
			return (0, t.readVersionAndDescriptor)(i, !0);
		} finally {
			e.totalMemoryLimit = i.totalMemoryLimit;
		}
	}
	function m(e, t = {}) {
		let n = (0, r.createReader)(e.buffer, e.byteOffset, e.byteLength);
		n.logMissingFeatures = t.logMissingFeatures, n.throwForMissingFeatures = t.throwForMissingFeatures, n.totalMemoryLimit = "totalMemoryLimit" in t ? t.totalMemoryLimit : 0x80000000;
		let i = (e, r) => {
			if (t.throwForMissingFeatures) throw e;
			t.logMissingFeatures && n.log(`Skipped ${r}: ${e.message}`);
		};
		if (n.view.byteLength < 4) throw Error("Invalid ABR file");
		let a = (0, r.readInt16)(n), o = [], s = [], c = [], l = [], u;
		if (a === 1 || a === 2) _(n, a, o, s, i);
		else if (a === 6 || a === 7 || a === 9 || a === 10) {
			let e = (0, r.readInt16)(n);
			if (e !== 1 && e !== 2) throw Error("Unsupported ABR minor version");
			for (; n.offset + 12 <= n.view.byteLength;) {
				(0, r.checkSignature)(n, "8BIM");
				let a = (0, r.readSignature)(n), d = (0, r.readUint32)(n), f = Math.min(n.offset + d, n.view.byteLength);
				try {
					switch (a) {
						case "samp":
							for (; n.offset + 4 <= f;) {
								let t = (0, r.readUint32)(n);
								for (; t & 3;) t++;
								let a = Math.min(n.offset + t, f);
								try {
									let t = (0, r.readWithinSection)(n, () => h(n, a, e), a);
									o.push(t);
								} catch (e) {
									i(e, "brush sample");
								}
								n.offset = a;
							}
							break;
						case "desc": {
							let e = p(n, f);
							for (let [t, n] of (e.Brsh || []).entries()) try {
								let e = y(n);
								s.push(e), l[t] = e;
							} catch (e) {
								i(e, `brush "${n["Nm  "]}"`);
							}
							break;
						}
						case "patt":
							(0, r.readWithinSection)(n, () => {
								for (; n.offset + 4 <= f;) {
									let e = (0, r.readPatternSafe)(n);
									e && c.push(e);
								}
							}, f);
							break;
						case "phry":
							u = p(n, f).hierarchy;
							break;
						default: t.logMissingFeatures && n.log(`Unhandled brush section: ${a}`);
					}
				} catch (e) {
					i(e, `brush section ${a}`);
				}
				for (n.offset = f; n.offset % 4;) n.offset++;
			}
		} else throw Error(`Unsupported ABR version (${a})`);
		if (u) {
			let e = [], t = 0;
			for (let n of u) if (n._classID === "Grup") e.push(n["Nm  "]);
			else if (n._classID === "groupEnd") e.pop();
			else if (n._classID === "preset") {
				let n = l[t];
				n && e.length && (n.group = e.slice()), t++;
			}
		}
		return {
			samples: o,
			patterns: c,
			brushes: s
		};
	}
	function h(e, t, n) {
		let i = (0, r.readPascalString)(e, 1);
		return (0, r.skipBytes)(e, n === 1 ? 10 : 264), g(e, t, i);
	}
	function g(e, t, n) {
		let i = (0, r.readInt32)(e), a = (0, r.readInt32)(e), o = (0, r.readInt32)(e) - i, c = (0, r.readInt32)(e) - a;
		if (c <= 0 || o <= 0) throw Error("Invalid bounds");
		if (c > s || o > s) throw Error(`Brush sample too large (${c}x${o})`);
		let l = (0, r.readInt16)(e), u = (0, r.readUint8)(e);
		if (l !== 8 && l !== 16) throw Error("Invalid depth");
		if (u !== 0 && u !== 1) throw Error("Invalid compression");
		let d = c * (l === 16 ? 2 : 1);
		if ((u === 0 ? o * d : o * (2 + Math.ceil(d / 128) * 2)) > t - e.offset) throw Error("Brush sample data out of bounds");
		(0, r.consumeMemory)(e, c * o * (l === 16 ? 3 : 1));
		let f = new Uint8Array(c * o);
		if (l === 8) {
			if (u === 0) f.set((0, r.readBytes)(e, f.byteLength));
			else if (u === 1) (0, r.readDataRLE)(e, {
				width: c,
				height: o,
				data: f
			}, c, o, l, 1, [0], !1);
			else throw Error("Invalid compression");
		} else if (l === 16) {
			let t = new Uint16Array(c * o);
			if (u === 0) for (let n = 0; n < t.length; n++) t[n] = (0, r.readUint16)(e);
			else if (u === 1) (0, r.readDataRLE)(e, {
				width: c,
				height: o,
				data: t
			}, c, o, l, 1, [0], !1);
			else throw Error("Invalid compression");
			let n = 0;
			for (let e = 0; e < t.length; e++) n = Math.max(n, t[e]);
			let i = n > 32768 ? 255 / 65535 : 255 / 32768;
			for (let e = 0; e < f.byteLength; e++) f[e] = Math.round(t[e] * i);
		} else throw Error("Invalid depth");
		return {
			id: n,
			bounds: {
				x: a,
				y: i,
				w: c,
				h: o
			},
			alpha: f
		};
	}
	function _(e, t, n, i, a) {
		let o = (0, r.readUint16)(e);
		for (let s = 0; s < o; s++) {
			let o = (0, r.readUint16)(e), c = (0, r.readUint32)(e), l = e.offset + c;
			if (l > e.view.byteLength) {
				a(/* @__PURE__ */ Error("Brush data out of bounds"), `brush ${s + 1}`);
				break;
			}
			try {
				(0, r.readWithinSection)(e, () => {
					if (o === 1) {
						(0, r.skipBytes)(e, 4);
						let t = (0, r.readUint16)(e), n = (0, r.readUint16)(e), a = (0, r.readUint16)(e), o = (0, r.readInt16)(e), s = (0, r.readUint16)(e);
						if (e.offset > l) throw Error("Brush data out of bounds");
						i.push(v("", {
							type: "computed",
							size: n,
							angle: o,
							roundness: a / 100,
							spacingOn: t !== 0,
							spacing: t / 100,
							flipX: !1,
							flipY: !1,
							hardness: s / 100
						}));
					} else if (o === 2) {
						(0, r.skipBytes)(e, 4);
						let a = (0, r.readUint16)(e), o = t === 2 ? (0, r.readUnicodeString)(e) : "";
						(0, r.skipBytes)(e, 9);
						let c = g(e, l, `brush-${s + 1}`);
						n.push(c), i.push(v(o, {
							type: "sampled",
							size: Math.max(c.bounds.w, c.bounds.h),
							angle: 0,
							roundness: 1,
							spacingOn: a !== 0,
							spacing: a / 100,
							flipX: !1,
							flipY: !1,
							name: o,
							sampledData: c.id
						}));
					} else throw Error(`Unknown brush type: ${o}`);
				}, l);
			} catch (e) {
				a(e, `brush ${s + 1}`);
			}
			e.offset = l;
		}
	}
	function v(e, t) {
		return {
			name: e,
			shape: t,
			spacing: 1,
			wetEdges: !1,
			noise: !1,
			buildUp: !1,
			useBrushSize: !0
		};
	}
	function y(e) {
		let n = {
			name: e["Nm  "] ?? "",
			shape: d(e.Brsh),
			spacing: (0, t.parsePercent)(e.Spcn),
			wetEdges: !!e.Wtdg,
			noise: !!e.Nose,
			buildUp: !!e["Rpt "],
			useBrushSize: e.useBrushSize ?? !0
		};
		e.interpretation != null && (n.interpretation = e.interpretation), e.protectTexture != null && (n.protectTexture = e.protectTexture), e.useTipDynamics && (n.shapeDynamics = {
			tiltScale: l(e.tiltScale, 2),
			sizeDynamics: u(e.szVr),
			angleDynamics: u(e.angleDynamics),
			roundnessDynamics: u(e.roundnessDynamics),
			flipX: !!e.flipX,
			flipY: !!e.flipY,
			brushProjection: !!e.brushProjection,
			minimumDiameter: l(e.minimumDiameter, 0),
			minimumRoundness: l(e.minimumRoundness, .25)
		}), e.useScatter && (n.scatter = {
			count: e["Cnt "] ?? 1,
			bothAxes: !!e.bothAxes,
			countDynamics: u(e.countDynamics),
			scatterDynamics: u(e.scatterDynamics)
		}), e.useTexture && e.Txtr && (n.texture = {
			id: e.Txtr.Idnt,
			name: e.Txtr["Nm  "],
			blendMode: t.BlnM.decode(e.textureBlendMode || "BlnM.Nrml"),
			depth: (0, t.parsePercent)(e.textureDepth),
			depthMinimum: l(e.minimumDepth, 0),
			depthDynamics: u(e.textureDepthDynamics),
			scale: (0, t.parsePercent)(e.textureScale),
			invert: !!e.InvT,
			brightness: e.textureBrightness ?? 0,
			contrast: e.textureContrast ?? 0,
			textureEachTip: !!e.TxtC
		});
		let r = e.dualBrush;
		r && r.useDualBrush && (n.dualBrush = {
			flip: !!r.Flip,
			shape: d(r.Brsh),
			blendMode: t.BlnM.decode(r.BlnM || "BlnM.Nrml"),
			useScatter: !!r.useScatter,
			spacing: (0, t.parsePercent)(r.Spcn),
			count: r["Cnt "] ?? 1,
			bothAxes: !!r.bothAxes,
			countDynamics: u(r.countDynamics),
			scatterDynamics: u(r.scatterDynamics)
		}), e.useColorDynamics && (n.colorDynamics = {
			foregroundBackground: u(e.clVr),
			hue: l(e["H   "], 0),
			saturation: l(e.Strt, 0),
			brightness: l(e.Brgh, 0),
			purity: l(e.purity, 0),
			perTip: !!e.colorDynamicsPerTip
		}), e.usePaintDynamics && (n.transfer = {
			flowDynamics: u(e.prVr),
			opacityDynamics: u(e.opVr)
		}, e.wtVr && (n.transfer.wetnessDynamics = u(e.wtVr)), e.mxVr && (n.transfer.mixDynamics = u(e.mxVr))), e.useBrushPose && (n.brushPose = {
			overrideAngle: !!e.overridePoseAngle,
			overrideTiltX: !!e.overridePoseTiltX,
			overrideTiltY: !!e.overridePoseTiltY,
			overridePressure: !!e.overridePosePressure,
			pressure: (0, t.parsePercent)(e.brushPosePressure),
			tiltX: e.brushPoseTiltX ?? 0,
			tiltY: e.brushPoseTiltY ?? 0,
			angle: e.brushPoseAngle ?? 0
		});
		let i = e.toolOptions;
		return i && (n.toolOptions = {
			type: c.get(i._classID) || "brush",
			brushPreset: !!i.brushPreset,
			flow: i.flow ?? 100,
			smooth: i.Smoo ?? 0,
			mode: t.BlnM.decode(i["Md  "] || "BlnM.Nrml"),
			opacity: i.Opct ?? 100,
			smoothing: !!i.smoothing,
			smoothingValue: i.smoothingValue || 0,
			smoothingRadiusMode: !!i.smoothingRadiusMode,
			smoothingCatchup: !!i.smoothingCatchup,
			smoothingCatchupAtEnd: !!i.smoothingCatchupAtEnd,
			smoothingZoomCompensation: !!i.smoothingZoomCompensation,
			pressureSmoothing: !!i.pressureSmoothing,
			usePressureOverridesSize: !!i.usePressureOverridesSize,
			usePressureOverridesOpacity: !!i.usePressureOverridesOpacity,
			useLegacy: !!i.useLegacy
		}, i.prVr && (n.toolOptions.flowDynamics = u(i.prVr)), i.opVr && (n.toolOptions.opacityDynamics = u(i.opVr)), i.szVr && (n.toolOptions.sizeDynamics = u(i.szVr)), "wetness" in i && (n.toolOptions.wetness = i.wetness), "dryness" in i && (n.toolOptions.dryness = i.dryness), "mix" in i && (n.toolOptions.mix = i.mix), "autoFill" in i && (n.toolOptions.autoFill = i.autoFill), "autoClean" in i && (n.toolOptions.autoClean = i.autoClean), "loadSolidColorOnly" in i && (n.toolOptions.loadSolidColorOnly = i.loadSolidColorOnly), "sampleAllLayers" in i && (n.toolOptions.sampleAllLayers = i.sampleAllLayers), "SmdF" in i && (n.toolOptions.smudgeFingerPainting = i.SmdF), "SmdS" in i && (n.toolOptions.smudgeSampleAllLayers = i.SmdS), "Prs " in i && (n.toolOptions.strength = i["Prs "])), n;
	}
}), it = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.readCsh = r;
	var t = tt(), n = Xe();
	function r(e, r = {}) {
		let i = (0, n.createReader)(e.buffer, e.byteOffset, e.byteLength);
		i.totalMemoryLimit = "totalMemoryLimit" in r ? r.totalMemoryLimit : 0x80000000;
		let a = { shapes: [] };
		if ((0, n.checkSignature)(i, "cush"), (0, n.readUint32)(i) !== 2) throw Error("Invalid version");
		let o = (0, n.readUint32)(i);
		for (let e = 0; e < o; e++) {
			let e = (0, n.readUnicodeString)(i);
			for (; i.offset % 4;) i.offset++;
			if ((0, n.readUint32)(i) !== 1) throw Error("Invalid shape version");
			let r = (0, n.readUint32)(i), o = i.offset + r;
			(0, n.readWithinSection)(i, () => {
				let r = (0, n.readPascalString)(i, 1);
				(0, n.consumeMemory)(i, n.NODE_COST + e.length * 2 + r.length);
				let s = (0, n.readUint32)(i), c = (0, n.readUint32)(i), l = (0, n.readUint32)(i), u = (0, n.readUint32)(i) - c, d = l - s, f = { paths: [] };
				(0, t.readVectorMask)(i, f, u, d, o - i.offset), a.shapes.push(Object.assign({
					name: e,
					id: r,
					width: u,
					height: d
				}, f));
			}, o), i.offset = o;
		}
		return a;
	}
}), at = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.readAse = n;
	var t = Xe();
	function n(e, n = {}) {
		let i = (0, t.createReader)(e.buffer, e.byteOffset, e.byteLength);
		if (i.totalMemoryLimit = "totalMemoryLimit" in n ? n.totalMemoryLimit : 0x80000000, (0, t.readSignature)(i) !== "ASEF") throw Error("Invalid signature");
		let a = (0, t.readUint16)(i);
		if ((0, t.readUint16)(i), a !== 1) throw Error("Invalid version");
		let o = (0, t.readUint32)(i), s = { colors: [] }, c = s;
		for (let e = 0; e < o && i.offset + 6 <= i.view.byteLength; e++) {
			let e = (0, t.readUint16)(i), a = (0, t.readUint32)(i), o = Math.min(i.offset + a, i.view.byteLength), l = (0, t.createReader)(i.view.buffer, i.view.byteOffset + i.offset, o - i.offset);
			l.totalMemoryLimit = i.totalMemoryLimit;
			try {
				switch (e) {
					case 1: {
						let e = r(l);
						if (e) c.colors.push(e);
						else {
							if (n.throwForMissingFeatures) throw Error("Unsupported color mode");
							n.logMissingFeatures && i.log("Skipped color with unsupported color mode");
						}
						break;
					}
					case 49153: {
						let e = (0, t.readUint16)(l), n = (0, t.readUnicodeStringWithLength)(l, e);
						s.colors.push(c = {
							name: n,
							colors: []
						});
						break;
					}
					case 49154:
						c = s;
						break;
					default:
						if (n.throwForMissingFeatures) throw Error(`Invalid block type: ${e}`);
						n.logMissingFeatures && i.log(`Skipped unknown block type: ${e}`);
				}
			} catch (e) {
				if (n.throwForMissingFeatures) throw e;
				n.logMissingFeatures && i.log(`Skipped invalid block: ${e.message}`);
			}
			i.totalMemoryLimit = l.totalMemoryLimit, i.offset = o;
		}
		return s;
	}
	function r(e) {
		let n = (0, t.readUint16)(e), r = (0, t.readUnicodeStringWithLength)(e, n), a = (0, t.readSignature)(e), o = () => {
			let n = (0, t.readFloat32)(e);
			return isFinite(n) ? n : 0;
		}, s = () => i[e.offset + 2 <= e.view.byteLength ? (0, t.readUint16)(e) : 2] || "normal";
		switch (a) {
			case "RGB ": return {
				name: r,
				color: {
					r: o(),
					g: o(),
					b: o(),
					type: s()
				}
			};
			case "CMYK": return {
				name: r,
				color: {
					c: o(),
					m: o(),
					y: o(),
					k: o(),
					type: s()
				}
			};
			case "Gray": return {
				name: r,
				color: {
					k: o(),
					type: s()
				}
			};
			case "LAB ": return {
				name: r,
				color: {
					l: o(),
					a: o(),
					b: o(),
					type: s()
				}
			};
			default: return;
		}
	}
	var i = [
		"global",
		"spot",
		"normal"
	];
}), ot = X((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.Compression = e.ChannelID = e.LayerCompCapturedInfo = e.SectionDividerType = e.ColorMode = void 0;
	var t;
	(function(e) {
		e[e.Bitmap = 0] = "Bitmap", e[e.Grayscale = 1] = "Grayscale", e[e.Indexed = 2] = "Indexed", e[e.RGB = 3] = "RGB", e[e.CMYK = 4] = "CMYK", e[e.Multichannel = 7] = "Multichannel", e[e.Duotone = 8] = "Duotone", e[e.Lab = 9] = "Lab";
	})(t || (e.ColorMode = t = {}));
	var n;
	(function(e) {
		e[e.Other = 0] = "Other", e[e.OpenFolder = 1] = "OpenFolder", e[e.ClosedFolder = 2] = "ClosedFolder", e[e.BoundingSectionDivider = 3] = "BoundingSectionDivider";
	})(n || (e.SectionDividerType = n = {}));
	var r;
	(function(e) {
		e[e.None = 0] = "None", e[e.Visibility = 1] = "Visibility", e[e.Position = 2] = "Position", e[e.Appearance = 4] = "Appearance";
	})(r || (e.LayerCompCapturedInfo = r = {}));
	var i;
	(function(e) {
		e[e.Color0 = 0] = "Color0", e[e.Color1 = 1] = "Color1", e[e.Color2 = 2] = "Color2", e[e.Color3 = 3] = "Color3", e[e.Transparency = -1] = "Transparency", e[e.UserMask = -2] = "UserMask", e[e.RealUserMask = -3] = "RealUserMask";
	})(i || (e.ChannelID = i = {}));
	var a;
	(function(e) {
		e[e.RawData = 0] = "RawData", e[e.RleCompressed = 1] = "RleCompressed", e[e.ZipWithoutPrediction = 2] = "ZipWithoutPrediction", e[e.ZipWithPrediction = 3] = "ZipWithPrediction";
	})(a || (e.Compression = a = {}));
}), st = Ee(X((e) => {
	var t = e && e.__createBinding || (Object.create ? (function(e, t, n, r) {
		r === void 0 && (r = n);
		var i = Object.getOwnPropertyDescriptor(t, n);
		(!i || ("get" in i ? !t.__esModule : i.writable || i.configurable)) && (i = {
			enumerable: !0,
			get: function() {
				return t[n];
			}
		}), Object.defineProperty(e, r, i);
	}) : (function(e, t, n, r) {
		r === void 0 && (r = n), e[r] = t[n];
	})), n = e && e.__exportStar || function(e, n) {
		for (var r in e) r !== "default" && !Object.prototype.hasOwnProperty.call(n, r) && t(n, e, r);
	};
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getFilterEffectsMaskExtraCanvas = e.getFilterEffectsMaskCanvas = e.getFilterEffectsMaskExtraImageData = e.getFilterEffectsMaskImageData = e.getCompositeCanvas = e.getCompositeImageData = e.getLayerRealMaskCanvas = e.getLayerMaskCanvas = e.getLayerCanvas = e.getLayerRealMaskImageData = e.getLayerMaskImageData = e.getLayerImageData = e.decodeLayerPixels = e.byteArrayToBase64 = e.initializeCanvas = void 0, e.readPsd = s, e.writePsd = c, e.writePsdUint8Array = l, e.writePsdBuffer = u;
	var r = nt(), i = Xe();
	Object.defineProperty(e, "decodeLayerPixels", {
		enumerable: !0,
		get: function() {
			return i.decodeLayerPixels;
		}
	}), Object.defineProperty(e, "getLayerImageData", {
		enumerable: !0,
		get: function() {
			return i.getLayerImageData;
		}
	}), Object.defineProperty(e, "getLayerMaskImageData", {
		enumerable: !0,
		get: function() {
			return i.getLayerMaskImageData;
		}
	}), Object.defineProperty(e, "getLayerRealMaskImageData", {
		enumerable: !0,
		get: function() {
			return i.getLayerRealMaskImageData;
		}
	}), Object.defineProperty(e, "getLayerCanvas", {
		enumerable: !0,
		get: function() {
			return i.getLayerCanvas;
		}
	}), Object.defineProperty(e, "getLayerMaskCanvas", {
		enumerable: !0,
		get: function() {
			return i.getLayerMaskCanvas;
		}
	}), Object.defineProperty(e, "getLayerRealMaskCanvas", {
		enumerable: !0,
		get: function() {
			return i.getLayerRealMaskCanvas;
		}
	}), Object.defineProperty(e, "getCompositeImageData", {
		enumerable: !0,
		get: function() {
			return i.getCompositeImageData;
		}
	}), Object.defineProperty(e, "getCompositeCanvas", {
		enumerable: !0,
		get: function() {
			return i.getCompositeCanvas;
		}
	}), Object.defineProperty(e, "getFilterEffectsMaskImageData", {
		enumerable: !0,
		get: function() {
			return i.getFilterEffectsMaskImageData;
		}
	}), Object.defineProperty(e, "getFilterEffectsMaskExtraImageData", {
		enumerable: !0,
		get: function() {
			return i.getFilterEffectsMaskExtraImageData;
		}
	}), Object.defineProperty(e, "getFilterEffectsMaskCanvas", {
		enumerable: !0,
		get: function() {
			return i.getFilterEffectsMaskCanvas;
		}
	}), Object.defineProperty(e, "getFilterEffectsMaskExtraCanvas", {
		enumerable: !0,
		get: function() {
			return i.getFilterEffectsMaskExtraCanvas;
		}
	});
	var a = Ge();
	n(rt(), e), n(it(), e), n(at(), e);
	var o = We();
	Object.defineProperty(e, "initializeCanvas", {
		enumerable: !0,
		get: function() {
			return o.initializeCanvas;
		}
	}), n(ot(), e), e.byteArrayToBase64 = a.fromByteArray;
	function s(e, t) {
		let n = "buffer" in e ? (0, i.createReader)(e.buffer, e.byteOffset, e.byteLength) : (0, i.createReader)(e);
		return (0, i.readPsd)(n, t);
	}
	function c(e, t) {
		let n = (0, r.createWriter)();
		return (0, r.writePsd)(n, e, t), (0, r.getWriterBuffer)(n);
	}
	function l(e, t) {
		let n = (0, r.createWriter)();
		return (0, r.writePsd)(n, e, t), (0, r.getWriterBufferNoCopy)(n);
	}
	function u(e, t) {
		if (typeof Buffer > "u") throw Error("Buffer not supported on this platform");
		return Buffer.from(l(e, t));
	}
})(), 1), ct = st.readPsd, lt = st.writePsdBuffer, ut = {
	normal: "normal",
	darken: "darken",
	multiply: "multiply",
	"color burn": "color-burn",
	"linear burn": "linear-burn",
	lighten: "lighten",
	screen: "screen",
	"color dodge": "color-dodge",
	"linear dodge": "linear-dodge",
	overlay: "overlay",
	"soft light": "soft-light",
	"hard light": "hard-light",
	"vivid light": "vivid-light",
	"linear light": "linear-light",
	"pin light": "pin-light",
	difference: "difference",
	exclusion: "exclusion",
	subtract: "subtract",
	divide: "divide",
	hue: "hue",
	saturation: "saturation",
	color: "color",
	luminosity: "luminosity"
}, dt = {
	normal: "normal",
	darken: "darken",
	multiply: "multiply",
	"color-burn": "color burn",
	"linear-burn": "linear burn",
	lighten: "lighten",
	screen: "screen",
	"color-dodge": "color dodge",
	"linear-dodge": "linear dodge",
	overlay: "overlay",
	"soft-light": "soft light",
	"hard-light": "hard light",
	"vivid-light": "vivid light",
	"linear-light": "linear light",
	"pin-light": "pin light",
	difference: "difference",
	exclusion: "exclusion",
	subtract: "subtract",
	divide: "divide",
	hue: "hue",
	saturation: "saturation",
	color: "color",
	luminosity: "luminosity"
};
function ft(e, t, n, r, i) {
	for (let a of e) {
		let e = f("lyr"), o = ut[a.blendMode ?? "normal"] ?? "normal", s = typeof a.opacity == "number" ? a.opacity : 1, c = !a.hidden;
		if (a.children && a.children.length > 0) {
			i.push({
				id: e,
				name: a.name || "Group",
				kind: "group",
				parentId: t,
				visible: c,
				locked: !1,
				opacity: s,
				blendMode: "normal",
				clippingMask: !!a.clipping,
				transform: {
					x: 0,
					y: 0,
					width: n,
					height: r,
					rotation: 0,
					flipX: !1,
					flipY: !1
				},
				collapsed: !a.opened
			}), ft(a.children, e, n, r, i);
			continue;
		}
		let l = a.left ?? 0, u = a.top ?? 0, d = Math.max(1, (a.right ?? n) - l), p = Math.max(1, (a.bottom ?? r) - u);
		if (a.text?.text) {
			i.push({
				id: e,
				name: a.name || a.text.text.slice(0, 24),
				kind: "text",
				parentId: t,
				visible: c,
				locked: !1,
				opacity: s,
				blendMode: o,
				clippingMask: !!a.clipping,
				transform: {
					x: l,
					y: u,
					width: d,
					height: p,
					rotation: 0,
					flipX: !1,
					flipY: !1
				},
				text: {
					text: a.text.text,
					fontFamily: a.text.style?.font?.name || "Inter, system-ui, sans-serif",
					fontSize: a.text.style?.fontSize ?? 36,
					fontWeight: 600,
					fontStyle: "normal",
					color: "#ffffff",
					align: "left",
					lineHeight: 1.2,
					letterSpacing: 0
				}
			});
			continue;
		}
		let m = a.canvas, h = m ? m.toDataURL("image/png") : void 0, g = a.mask?.canvas, _ = g ? g.toDataURL("image/png") : void 0;
		i.push({
			id: e,
			name: a.name || "Layer",
			kind: "raster",
			parentId: t,
			visible: c,
			locked: !1,
			opacity: s,
			blendMode: o,
			clippingMask: !!a.clipping,
			transform: {
				x: l,
				y: u,
				width: d,
				height: p,
				rotation: 0,
				flipX: !1,
				flipY: !1
			},
			...h ? { imageDataUrl: h } : {},
			..._ ? { mask: {
				enabled: !a.mask?.disabled,
				inverted: !1,
				linked: !0,
				feather: 0,
				imageDataUrl: _
			} } : {}
		});
	}
}
function pt(e, t) {
	let n = ct(e), r = Math.max(16, n.width || 1200), i = Math.max(16, n.height || 800), a = [];
	return n.children && n.children.length > 0 ? ft(n.children, null, r, i, a) : n.canvas && a.push({
		id: f("lyr"),
		name: "Composite",
		kind: "raster",
		parentId: null,
		visible: !0,
		locked: !1,
		opacity: 1,
		blendMode: "normal",
		clippingMask: !1,
		transform: {
			x: 0,
			y: 0,
			width: r,
			height: i,
			rotation: 0,
			flipX: !1,
			flipY: !1
		},
		imageDataUrl: n.canvas.toDataURL("image/png")
	}), {
		id: f("comp"),
		format: "com.compositor.project",
		formatVersion: 28,
		title: t.replace(/\.psd$/i, "") || "Imported PSD",
		width: r,
		height: i,
		resolution: 72,
		backgroundColor: "transparent",
		activeLayerId: a[a.length - 1]?.id ?? null,
		selectedLayerIds: a.length > 0 ? [a[a.length - 1].id] : [],
		layers: a,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
async function mt(e) {
	let t = await me(e, { scale: 1 }), n = [];
	for (let t of e.layers) {
		if (t.kind === "group" || t.kind === "adjustment" || t.kind === "filter") continue;
		let r = await me({
			...e,
			backgroundColor: "transparent",
			layers: [{
				...t,
				visible: !0,
				opacity: 1,
				blendMode: "normal"
			}]
		}, { scale: 1 });
		n.push({
			name: t.name,
			hidden: !t.visible,
			opacity: t.opacity,
			blendMode: dt[t.blendMode] ?? "normal",
			clipping: t.clippingMask,
			left: 0,
			top: 0,
			right: e.width,
			bottom: e.height,
			canvas: r
		});
	}
	let r = lt({
		width: e.width,
		height: e.height,
		canvas: t,
		children: n
	});
	return new Blob([new Uint8Array(r)], { type: "image/vnd.adobe.photoshop" });
}
// \0sandbox-host-external:react/jsx-runtime
var ht = () => globalThis.__SANDBOX_EXTENSION_RUNTIME__.jsxRuntime, gt = ht().Fragment, Z = (...e) => ht().jsx(...e), Q = (...e) => ht().jsxs(...e);
// src/ui/CanvasViewport.tsx
function _t(e) {
	let t = i(null), n = i(null), o = i(null), [s, c] = a(0), [l, u] = a("WebGL2"), [d, f] = a(null), [p, h] = a(null), [g, _] = a([]), [v, y] = a(null), [b, x] = a(null), [S, C] = a(!1), w = i(null), [T, E] = a(null);
	r(() => {
		let e = (e) => {
			e.code === "Space" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) && C(!0);
		}, t = (e) => {
			e.code === "Space" && C(!1);
		};
		return window.addEventListener("keydown", e), window.addEventListener("keyup", t), () => {
			window.removeEventListener("keydown", e), window.removeEventListener("keyup", t);
		};
	}, []), r(() => {
		let e = n.current;
		if (!e) return;
		let t = new z(e, { onImageLoaded: () => c((e) => e + 1) });
		return o.current = t, u(t.backend === "webgl2" ? "WebGL2" : "Canvas2D"), () => {
			t.dispose(), o.current = null;
		};
	}, []), r(() => {
		let t = o.current;
		if (!t) return;
		let n = requestAnimationFrame(() => {
			t.render(e.doc, {
				showCheckerboard: !0,
				maxDimension: 2048
			});
		});
		return () => cancelAnimationFrame(n);
	}, [e.doc, s]);
	let D = (t, r) => {
		let i = n.current;
		if (!i) return {
			x: 0,
			y: 0
		};
		let a = i.getBoundingClientRect();
		return {
			x: (t - a.left) / Math.max(1, a.width) * e.doc.width,
			y: (r - a.top) / Math.max(1, a.height) * e.doc.height
		};
	}, O = (t, n) => {
		for (let r = e.doc.layers.length - 1; r >= 0; r--) {
			let i = e.doc.layers[r];
			if (!i.visible || i.locked || i.kind === "group" || i.kind === "adjustment" || i.kind === "filter") continue;
			let a = i.transform;
			if (t >= a.x && t <= a.x + a.width && n >= a.y && n <= a.y + a.height) return i.id;
		}
		return null;
	}, k = (t) => {
		if (t.ctrlKey || t.metaKey) {
			t.preventDefault();
			let n = t.deltaY < 0 ? 1.12 : 1 / 1.12;
			e.onZoomChange(Math.max(.1, Math.min(8, e.zoom * n)));
		} else e.onPanChange({
			x: e.pan.x - t.deltaX,
			y: e.pan.y - t.deltaY
		});
	}, ee = async (t) => {
		if (v) return;
		if (t.button === 1 || e.activeTool === "hand" || S) {
			t.currentTarget.setPointerCapture(t.pointerId), w.current = {
				kind: "pan",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: 0,
				startCanvasY: 0,
				startPanX: e.pan.x,
				startPanY: e.pan.y
			};
			return;
		}
		let n = D(t.clientX, t.clientY);
		if (e.activeTool === "zoom") {
			e.onZoomChange(Math.max(.1, Math.min(8, t.altKey ? e.zoom / 1.35 : e.zoom * 1.35)));
			return;
		}
		if (e.activeTool === "eyedropper") {
			let t = o.current?.samplePixelHex(e.doc, n.x, n.y);
			t && e.onPickColor(t);
			return;
		}
		if (e.activeTool === "text") {
			e.onCreateTextAt(Math.round(n.x), Math.round(n.y));
			return;
		}
		if (e.activeTool === "magic-wand") {
			let t = e.onEnsurePaintableLayer(), r = ve(await he(t.dataUrl, t.width, t.height), n.x - t.offsetX, n.y - t.offsetY, e.wandTolerance);
			r && e.onSelectionChange({
				...r,
				bounds: {
					x: r.bounds.x + t.offsetX,
					y: r.bounds.y + t.offsetY,
					width: r.bounds.width,
					height: r.bounds.height
				}
			});
			return;
		}
		if (e.activeTool === "clone-stamp" && t.altKey) {
			x({
				x: n.x,
				y: n.y
			});
			return;
		}
		if (e.activeTool === "brush" || e.activeTool === "eraser" || e.activeTool === "blur" || e.activeTool === "spot-heal" || e.activeTool === "clone-stamp") {
			t.currentTarget.setPointerCapture(t.pointerId);
			let r = e.onEnsurePaintableLayer(), i = await he(r.dataUrl, r.width, r.height), a = n.x - r.offsetX, o = n.y - r.offsetY, s = b ? b.x - n.x : -e.brush.size, c = b ? b.y - n.y : 0;
			if (e.activeTool === "spot-heal") U(i, a, o, e.brush.size / 2);
			else if (e.activeTool === "clone-stamp") H(i, a, o, s, c, e.brush);
			else {
				let n = e.activeTool === "eraser" ? "erase" : e.activeTool === "blur" ? "blur" : "paint";
				V(i, a, o, a, o, e.brush, n, t.pressure || 1, e.selection);
			}
			e.onCommitRasterData(r.layerId, i.canvas.toDataURL("image/png"), r.isMask), w.current = {
				kind: "paint",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y,
				surface: i,
				paintLayerId: r.layerId,
				paintOffsetX: r.offsetX,
				paintOffsetY: r.offsetY,
				paintIsMask: r.isMask,
				lastLocalX: a,
				lastLocalY: o,
				cloneOffsetX: s,
				cloneOffsetY: c
			};
			return;
		}
		if (e.activeTool === "gradient") {
			t.currentTarget.setPointerCapture(t.pointerId);
			let r = e.onEnsurePaintableLayer(), i = await he(r.dataUrl, r.width, r.height);
			w.current = {
				kind: "gradient",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y,
				surface: i,
				paintLayerId: r.layerId,
				paintOffsetX: r.offsetX,
				paintOffsetY: r.offsetY,
				paintIsMask: r.isMask
			};
			return;
		}
		if (e.activeTool === "marquee-rect" || e.activeTool === "marquee-ellipse") {
			t.currentTarget.setPointerCapture(t.pointerId), w.current = {
				kind: "marquee",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y
			};
			return;
		}
		if (e.activeTool === "lasso") {
			t.currentTarget.setPointerCapture(t.pointerId), w.current = {
				kind: "lasso",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y,
				lassoPoints: [[n.x, n.y]]
			};
			return;
		}
		if (e.activeTool === "shape") {
			t.currentTarget.setPointerCapture(t.pointerId), w.current = {
				kind: "shape",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y
			};
			return;
		}
		if (e.activeTool === "crop") {
			t.currentTarget.setPointerCapture(t.pointerId), w.current = {
				kind: "crop",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y
			};
			return;
		}
		let r = O(n.x, n.y);
		if (r) {
			e.onSelectLayer(r);
			let i = e.doc.layers.find((e) => e.id === r);
			i && !i.locked && (t.currentTarget.setPointerCapture(t.pointerId), w.current = {
				kind: "move",
				startClientX: t.clientX,
				startClientY: t.clientY,
				startCanvasX: n.x,
				startCanvasY: n.y,
				startPanX: e.pan.x,
				startPanY: e.pan.y,
				layerId: r,
				origTransform: { ...i.transform },
				docBefore: e.doc
			});
		}
	}, j = (n, r) => {
		n.stopPropagation();
		let i = m(e.doc);
		if (!i || i.locked) return;
		t.current?.setPointerCapture(n.pointerId);
		let a = D(n.clientX, n.clientY);
		w.current = {
			kind: "resize",
			handle: r,
			startClientX: n.clientX,
			startClientY: n.clientY,
			startCanvasX: a.x,
			startCanvasY: a.y,
			startPanX: e.pan.x,
			startPanY: e.pan.y,
			layerId: i.id,
			origTransform: { ...i.transform },
			docBefore: e.doc
		};
	}, M = (n) => {
		let r = D(n.clientX, n.clientY);
		f({
			x: Math.round(r.x),
			y: Math.round(r.y)
		});
		let i = t.current?.getBoundingClientRect();
		i && h({
			x: n.clientX - i.left,
			y: n.clientY - i.top
		});
		let a = w.current;
		if (a) {
			if (a.kind === "pan") e.onPanChange({
				x: a.startPanX + (n.clientX - a.startClientX),
				y: a.startPanY + (n.clientY - a.startClientY)
			});
			else if (a.kind === "move" && a.layerId && a.origTransform) {
				let t = r.x - a.startCanvasX, i = r.y - a.startCanvasY, o = A(e.doc, a.layerId, a.origTransform.x + t, a.origTransform.y + i, a.origTransform.width, a.origTransform.height, n.altKey ? 0 : 7);
				_(o.guides), e.onTransformLayerLive(a.layerId, {
					x: o.x,
					y: o.y
				});
			} else if (a.kind === "resize" && a.layerId && a.origTransform && a.handle) {
				let t = a.origTransform;
				if (a.handle === "rot") {
					let i = t.x + t.width / 2, o = t.y + t.height / 2, s = Math.atan2(r.y - o, r.x - i) * 180 / Math.PI + 90, c = n.shiftKey ? Math.round(s / 15) * 15 : Math.round(s);
					e.onTransformLayerLive(a.layerId, { rotation: c });
					return;
				}
				let i = r.x - a.startCanvasX, o = r.y - a.startCanvasY, s = t.x, c = t.y, l = t.width, u = t.height;
				if (a.handle.includes("e") && (l = Math.max(8, t.width + i)), a.handle.includes("s") && (u = Math.max(8, t.height + o)), a.handle.includes("w") && (l = Math.max(8, t.width - i), s = t.x + (t.width - l)), a.handle.includes("n") && (u = Math.max(8, t.height - o), c = t.y + (t.height - u)), n.shiftKey && a.handle.length === 2) {
					let e = t.width / Math.max(1, t.height);
					u = Math.max(8, l / e);
				}
				e.onTransformLayerLive(a.layerId, {
					x: Math.round(s),
					y: Math.round(c),
					width: Math.round(l),
					height: Math.round(u)
				});
			} else if (a.kind === "paint" && a.surface && a.paintLayerId) {
				let t = r.x - (a.paintOffsetX ?? 0), i = r.y - (a.paintOffsetY ?? 0);
				if (e.activeTool === "spot-heal") U(a.surface, t, i, e.brush.size / 2);
				else if (e.activeTool === "clone-stamp") H(a.surface, t, i, a.cloneOffsetX ?? -e.brush.size, a.cloneOffsetY ?? 0, e.brush);
				else {
					let r = e.activeTool === "eraser" ? "erase" : e.activeTool === "blur" ? "blur" : "paint";
					V(a.surface, a.lastLocalX ?? t, a.lastLocalY ?? i, t, i, e.brush, r, n.pressure || 1, e.selection);
				}
				a.lastLocalX = t, a.lastLocalY = i, e.onCommitRasterData(a.paintLayerId, a.surface.canvas.toDataURL("image/png"), !!a.paintIsMask);
			} else if (a.kind === "marquee" || a.kind === "shape" || a.kind === "crop") {
				let t = {
					x: Math.min(a.startCanvasX, r.x),
					y: Math.min(a.startCanvasY, r.y),
					width: Math.abs(r.x - a.startCanvasX),
					height: Math.abs(r.y - a.startCanvasY)
				};
				a.draftRect = t, E(t), a.kind === "crop" && e.onCropRectChange(t);
			} else if (a.kind === "lasso" && a.lassoPoints) {
				a.lassoPoints.push([r.x, r.y]);
				let e = 1e400, t = -1e400, n = 1e400, i = -1e400;
				for (let [r, o] of a.lassoPoints) r < e && (e = r), r > t && (t = r), o < n && (n = o), o > i && (i = o);
				let o = {
					x: e,
					y: n,
					width: Math.max(1, t - e),
					height: Math.max(1, i - n)
				};
				a.draftRect = o, E(o);
			}
		}
	}, te = (t) => {
		let n = w.current;
		if (n) {
			if (w.current = null, _([]), E(null), n.kind === "move" || n.kind === "resize") e.onCommitDocument(e.doc);
			else if (n.kind === "gradient" && n.surface && n.paintLayerId) {
				let r = D(t.clientX, t.clientY);
				G(n.surface, n.startCanvasX - (n.paintOffsetX ?? 0), n.startCanvasY - (n.paintOffsetY ?? 0), r.x - (n.paintOffsetX ?? 0), r.y - (n.paintOffsetY ?? 0), e.brush.color, e.brush.secondaryColor, e.brush.opacity), e.onCommitRasterData(n.paintLayerId, n.surface.canvas.toDataURL("image/png"), !!n.paintIsMask);
			} else if (n.kind === "marquee" && n.draftRect && n.draftRect.width > 2 && n.draftRect.height > 2) e.onSelectionChange({
				kind: e.activeTool === "marquee-ellipse" ? "ellipse" : "rect",
				bounds: n.draftRect,
				feather: 0
			});
			else if (n.kind === "lasso" && n.draftRect && n.lassoPoints && n.lassoPoints.length > 2) e.onSelectionChange({
				kind: "lasso",
				bounds: n.draftRect,
				points: n.lassoPoints,
				feather: 0
			});
			else if (n.kind === "shape") {
				let t = n.draftRect && n.draftRect.width > 8 && n.draftRect.height > 8 ? n.draftRect : {
					x: n.startCanvasX - 100,
					y: n.startCanvasY - 100,
					width: 200,
					height: 200
				};
				e.onCreateShapeAt({
					x: Math.round(t.x),
					y: Math.round(t.y),
					width: Math.round(t.width),
					height: Math.round(t.height)
				});
			}
		}
	}, ne = (t) => {
		let n = D(t.clientX, t.clientY), r = O(n.x, n.y);
		if (!r) return;
		let i = e.doc.layers.find((e) => e.id === r);
		i?.kind === "text" && (e.onSelectLayer(i.id), y(i.id));
	}, N = (e) => {
		e.preventDefault();
	}, P = (t) => {
		t.preventDefault(), t.dataTransfer.files.length > 0 && e.onDropFiles(t.dataTransfer.files);
	}, F = m(e.doc), re = e.activeTool === "move" && F && F.visible && (F.kind === "raster" || F.kind === "shape" || F.kind === "text"), ie = e.doc.width * e.zoom, I = e.doc.height * e.zoom;
	return /* @__PURE__ */ Q("div", {
		ref: t,
		className: `sd-viewport ${S || e.activeTool === "hand" ? "cursor-grab" : e.activeTool === "zoom" ? "cursor-zoom-in" : e.activeTool === "move" ? "cursor-default" : "cursor-crosshair"}`,
		onWheel: k,
		onPointerDown: (e) => void ee(e),
		onPointerMove: M,
		onPointerLeave: () => h(null),
		onPointerUp: te,
		onDoubleClick: ne,
		onDragOver: N,
		onDrop: P,
		children: [
			/* @__PURE__ */ Q("div", {
				className: "sd-stage-wrap",
				style: {
					width: ie,
					height: I,
					transform: `translate(${e.pan.x}px, ${e.pan.y}px)`
				},
				children: [
					/* @__PURE__ */ Z("canvas", {
						ref: n,
						className: "sd-canvas",
						style: {
							width: ie,
							height: I
						}
					}),
					g.map((t, n) => t.axis === "x" ? /* @__PURE__ */ Z("div", {
						className: "sd-guide-v",
						style: { left: t.position * e.zoom }
					}, `gx-${n}`) : /* @__PURE__ */ Z("div", {
						className: "sd-guide-h",
						style: { top: t.position * e.zoom }
					}, `gy-${n}`)),
					e.selection ? /* @__PURE__ */ Z("div", {
						className: `sd-selection-box ${e.selection.kind === "ellipse" ? "is-ellipse" : ""}`,
						style: {
							left: e.selection.bounds.x * e.zoom,
							top: e.selection.bounds.y * e.zoom,
							width: e.selection.bounds.width * e.zoom,
							height: e.selection.bounds.height * e.zoom
						}
					}) : null,
					T ? /* @__PURE__ */ Z("div", {
						className: "sd-draft-box",
						style: {
							left: T.x * e.zoom,
							top: T.y * e.zoom,
							width: T.width * e.zoom,
							height: T.height * e.zoom
						}
					}) : null,
					e.activeTool === "crop" && e.cropRect ? /* @__PURE__ */ Z("div", {
						className: "sd-crop-box",
						style: {
							left: e.cropRect.x * e.zoom,
							top: e.cropRect.y * e.zoom,
							width: e.cropRect.width * e.zoom,
							height: e.cropRect.height * e.zoom
						}
					}) : null,
					re ? /* @__PURE__ */ Q("div", {
						className: "sd-transform-box",
						style: {
							left: F.transform.x * e.zoom,
							top: F.transform.y * e.zoom,
							width: F.transform.width * e.zoom,
							height: F.transform.height * e.zoom,
							transform: `rotate(${F.transform.rotation}deg)`
						},
						children: [[
							"nw",
							"n",
							"ne",
							"e",
							"se",
							"s",
							"sw",
							"w"
						].map((e) => /* @__PURE__ */ Z("button", {
							type: "button",
							"aria-label": `Resize ${e}`,
							className: `sd-handle sd-handle-${e}`,
							onPointerDown: (t) => j(t, e)
						}, e)), /* @__PURE__ */ Z("button", {
							type: "button",
							"aria-label": "Rotate layer",
							className: "sd-handle-rot",
							onPointerDown: (e) => j(e, "rot"),
							title: "Drag to rotate (Shift for 15° steps)"
						})]
					}) : null,
					e.activeTool === "clone-stamp" && b ? /* @__PURE__ */ Z("div", {
						className: "sd-clone-crosshair",
						style: {
							left: b.x * e.zoom,
							top: b.y * e.zoom
						}
					}) : null,
					v && F?.id === v && F.text ? /* @__PURE__ */ Z("textarea", {
						autoFocus: !0,
						className: "sd-inline-text-editor",
						value: F.text.text,
						onChange: (t) => e.onUpdateText(F.id, t.target.value),
						onBlur: () => y(null),
						onKeyDown: (e) => {
							e.key === "Escape" && y(null);
						},
						style: {
							left: F.transform.x * e.zoom,
							top: F.transform.y * e.zoom,
							width: F.transform.width * e.zoom,
							height: F.transform.height * e.zoom,
							fontFamily: F.text.fontFamily,
							fontSize: F.text.fontSize * e.zoom,
							fontWeight: F.text.fontWeight,
							color: F.text.color,
							textAlign: F.text.align
						}
					}) : null
				]
			}),
			p && (e.activeTool === "brush" || e.activeTool === "eraser" || e.activeTool === "spot-heal" || e.activeTool === "clone-stamp" || e.activeTool === "blur") ? /* @__PURE__ */ Z("div", {
				className: "sd-brush-ring",
				style: {
					left: p.x,
					top: p.y,
					width: Math.max(6, e.brush.size * e.zoom),
					height: Math.max(6, e.brush.size * e.zoom)
				}
			}) : null,
			e.zoom > 1.3 ? /* @__PURE__ */ Q("button", {
				type: "button",
				className: "sd-navigator",
				title: "Click to recenter canvas",
				onClick: () => e.onPanChange({
					x: 0,
					y: 0
				}),
				children: [/* @__PURE__ */ Q("span", {
					className: "sd-navigator-label",
					children: [
						"Navigator · ",
						Math.round(e.zoom * 100),
						"%"
					]
				}), /* @__PURE__ */ Z("div", {
					className: "sd-navigator-frame",
					children: /* @__PURE__ */ Z("div", {
						className: "sd-navigator-view",
						style: {
							width: `${Math.min(100, Math.round(100 / e.zoom))}%`,
							height: `${Math.min(100, Math.round(100 / e.zoom))}%`
						}
					})
				})]
			}) : null,
			/* @__PURE__ */ Q("div", {
				className: "sd-statusbar",
				children: [
					/* @__PURE__ */ Q("span", { children: [
						e.doc.width,
						" × ",
						e.doc.height,
						" px · ",
						e.doc.resolution,
						" PPI"
					] }),
					e.editingMaskLayerId ? /* @__PURE__ */ Z("span", {
						className: "sd-mask-badge",
						children: "Editing Layer Mask (Paint White=Show / Black=Hide)"
					}) : null,
					d ? /* @__PURE__ */ Q("span", { children: [
						"X ",
						d.x,
						", Y ",
						d.y
					] }) : null,
					/* @__PURE__ */ Z("span", {
						className: "sd-gpu-badge",
						children: l
					})
				]
			})
		]
	});
}
// src/ui/ExportDialog.tsx
function vt(e) {
	let [t, n] = a("png"), [i, o] = a(.92), [s, c] = a(1), [l, u] = a(null), [d, f] = a(!1), [p, m] = a(!1);
	if (r(() => {
		if (!e.open || t === "psd") {
			u(null);
			return;
		}
		let n = !1;
		return ye(e.doc, {
			format: t,
			quality: i,
			scale: s
		}).then((e) => {
			n || u(Math.max(1, Math.round(e.blob.size / 1024)));
		}).catch(() => {
			n || u(null);
		}), () => {
			n = !0;
		};
	}, [
		e.open,
		e.doc,
		t,
		i,
		s
	]), !e.open) return null;
	let h = e.doc.title.trim().replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase() || "canvas", g = async () => {
		f(!0);
		try {
			if (t === "psd") be(await mt(e.doc), `${h}.psd`);
			else {
				let { blob: n } = await ye(e.doc, {
					format: t,
					quality: i,
					scale: s
				}), r = t === "jpeg" ? "jpg" : t;
				be(n, `${h}${s === 1 ? "" : `@${s}x`}.${r}`);
			}
			e.onClose();
		} finally {
			f(!1);
		}
	}, _ = async () => {
		f(!0);
		try {
			await q(e.doc) && (m(!0), window.setTimeout(() => m(!1), 2e3));
		} finally {
			f(!1);
		}
	};
	return /* @__PURE__ */ Z("div", {
		className: "sd-modal-backdrop",
		onClick: e.onClose,
		children: /* @__PURE__ */ Q("div", {
			className: "sd-modal sd-modal-sm",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ Q("div", {
					className: "sd-modal-head",
					children: [/* @__PURE__ */ Z("h3", { children: "Export As" }), /* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						onClick: e.onClose,
						children: "✕"
					})]
				}),
				/* @__PURE__ */ Q("div", {
					className: "sd-modal-body",
					children: [/* @__PURE__ */ Q("div", {
						className: "sd-form-grid",
						children: [/* @__PURE__ */ Q("label", {
							className: "sd-field sd-col-span-2",
							children: [/* @__PURE__ */ Z("span", { children: "Format" }), /* @__PURE__ */ Z("div", {
								className: "sd-row-gap",
								children: [
									"png",
									"jpeg",
									"webp",
									"psd"
								].map((e) => /* @__PURE__ */ Z("button", {
									type: "button",
									className: `sd-btn ${t === e ? "is-primary" : ""}`,
									onClick: () => n(e),
									children: e.toUpperCase()
								}, e))
							})]
						}), t === "psd" ? /* @__PURE__ */ Z("p", {
							className: "sd-hint sd-col-span-2",
							children: "Exports an editable Photoshop (.PSD) file with all layers, folders, opacity, and blend modes preserved."
						}) : /* @__PURE__ */ Q(gt, { children: [/* @__PURE__ */ Q("label", {
							className: "sd-field",
							children: [/* @__PURE__ */ Z("span", { children: "Scale" }), /* @__PURE__ */ Q("select", {
								className: "sd-select",
								value: s,
								onChange: (e) => c(Number(e.target.value)),
								children: [
									/* @__PURE__ */ Q("option", {
										value: .5,
										children: [
											"0.5× (",
											Math.round(e.doc.width * .5),
											"×",
											Math.round(e.doc.height * .5),
											")"
										]
									}),
									/* @__PURE__ */ Q("option", {
										value: 1,
										children: [
											"1× (",
											e.doc.width,
											"×",
											e.doc.height,
											")"
										]
									}),
									/* @__PURE__ */ Q("option", {
										value: 2,
										children: [
											"2× (",
											e.doc.width * 2,
											"×",
											e.doc.height * 2,
											")"
										]
									})
								]
							})]
						}), t === "png" ? null : /* @__PURE__ */ Q("label", {
							className: "sd-field",
							children: [/* @__PURE__ */ Q("span", { children: [
								"Quality (",
								Math.round(i * 100),
								"%)"
							] }), /* @__PURE__ */ Z("input", {
								type: "range",
								min: 10,
								max: 100,
								value: Math.round(i * 100),
								onChange: (e) => o(Number(e.target.value) / 100)
							})]
						})] })]
					}), /* @__PURE__ */ Q("div", {
						className: "sd-export-meta",
						children: [/* @__PURE__ */ Q("span", { children: [
							"Output: ",
							Math.round(e.doc.width * (t === "psd" ? 1 : s)),
							" ×",
							" ",
							Math.round(e.doc.height * (t === "psd" ? 1 : s)),
							" px"
						] }), l === null ? null : /* @__PURE__ */ Q("span", { children: [
							"~",
							l.toLocaleString(),
							" KB"
						] })]
					})]
				}),
				/* @__PURE__ */ Q("div", {
					className: "sd-modal-foot",
					children: [/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-btn",
						disabled: d,
						onClick: () => void _(),
						children: p ? "Copied!" : "Copy Merged"
					}), /* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-btn is-primary",
						disabled: d,
						onClick: () => void g(),
						children: d ? "Exporting…" : `Download ${t.toUpperCase()}`
					})]
				})
			]
		})
	});
}
// src/ui/hostKit.ts
var yt = null, bt = null, xt = null, St = /* @__PURE__ */ new Set(), Ct = /* @__PURE__ */ new Set(), wt = /* @__PURE__ */ new Set(), Tt = /* @__PURE__ */ new Map();
function Et(e) {
	yt = e;
}
function Dt() {
	return yt;
}
function Ot(e) {
	bt = e;
	for (let t of St) t(e);
}
function kt() {
	let e = bt;
	return bt = null, e;
}
function At(e) {
	return St.add(e), () => St.delete(e);
}
function jt() {
	for (let e of Ct) e();
}
function Mt(e) {
	return Ct.add(e), () => Ct.delete(e);
}
function Nt(e) {
	xt = e;
	for (let t of wt) t(e);
}
function Pt() {
	let e = xt;
	return xt = null, e;
}
function Ft(e) {
	return wt.add(e), () => wt.delete(e);
}
function It(e, t) {
	return Tt.set(e, t), () => {
		Tt.get(e) === t && Tt.delete(e);
	};
}
async function Lt(e, t) {
	let n = Tt.get(e);
	return n ? await n(t) : {
		ok: !1,
		error: `Designer canvas is not mounted (action "${e}").`
	};
}
// src/types/document.ts
var Rt = [
	{
		label: "Normal",
		modes: [{
			id: "normal",
			label: "Normal"
		}]
	},
	{
		label: "Darken",
		modes: [
			{
				id: "darken",
				label: "Darken"
			},
			{
				id: "multiply",
				label: "Multiply"
			},
			{
				id: "color-burn",
				label: "Color Burn"
			},
			{
				id: "linear-burn",
				label: "Linear Burn"
			}
		]
	},
	{
		label: "Lighten",
		modes: [
			{
				id: "lighten",
				label: "Lighten"
			},
			{
				id: "screen",
				label: "Screen"
			},
			{
				id: "color-dodge",
				label: "Color Dodge"
			},
			{
				id: "linear-dodge",
				label: "Linear Dodge (Add)"
			}
		]
	},
	{
		label: "Contrast",
		modes: [
			{
				id: "overlay",
				label: "Overlay"
			},
			{
				id: "soft-light",
				label: "Soft Light"
			},
			{
				id: "hard-light",
				label: "Hard Light"
			},
			{
				id: "vivid-light",
				label: "Vivid Light"
			},
			{
				id: "linear-light",
				label: "Linear Light"
			},
			{
				id: "pin-light",
				label: "Pin Light"
			}
		]
	},
	{
		label: "Inversion",
		modes: [
			{
				id: "difference",
				label: "Difference"
			},
			{
				id: "exclusion",
				label: "Exclusion"
			},
			{
				id: "subtract",
				label: "Subtract"
			},
			{
				id: "divide",
				label: "Divide"
			}
		]
	},
	{
		label: "Component",
		modes: [
			{
				id: "hue",
				label: "Hue"
			},
			{
				id: "saturation",
				label: "Saturation"
			},
			{
				id: "color",
				label: "Color"
			},
			{
				id: "luminosity",
				label: "Luminosity"
			}
		]
	}
], zt = [
	{
		id: "square",
		name: "Instagram Square",
		category: "Social",
		width: 1080,
		height: 1080,
		background: "#ffffff"
	},
	{
		id: "portrait",
		name: "Portrait 4:5",
		category: "Social",
		width: 1080,
		height: 1350,
		background: "#ffffff"
	},
	{
		id: "story",
		name: "Story / Reel 9:16",
		category: "Social",
		width: 1080,
		height: 1920,
		background: "#0f1115"
	},
	{
		id: "youtube",
		name: "YouTube Thumbnail",
		category: "Social",
		width: 1280,
		height: 720,
		background: "#111318"
	},
	{
		id: "og",
		name: "Open Graph Card",
		category: "Web",
		width: 1200,
		height: 630,
		background: "#0b0d12"
	},
	{
		id: "hero",
		name: "Desktop Hero 16:9",
		category: "Web",
		width: 1920,
		height: 1080,
		background: "#0b0d12"
	},
	{
		id: "poster",
		name: "Poster 3:4",
		category: "Print",
		width: 1500,
		height: 2e3,
		background: "#faf8f5"
	},
	{
		id: "photo-hd",
		name: "Photo Canvas 2400×1600",
		category: "Photo",
		width: 2400,
		height: 1600,
		background: "transparent"
	}
];
// src/ui/NewProjectDialog.tsx
function Bt(e) {
	let [t, n] = a("Untitled Canvas"), [r, i] = a(1200), [o, s] = a(800), [c, l] = a("#14161b");
	return e.open ? /* @__PURE__ */ Z("div", {
		className: "sd-modal-backdrop",
		onClick: e.onClose,
		children: /* @__PURE__ */ Q("div", {
			className: "sd-modal",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ Q("div", {
					className: "sd-modal-head",
					children: [/* @__PURE__ */ Z("h3", { children: "New Canvas" }), /* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						onClick: e.onClose,
						children: "✕"
					})]
				}),
				/* @__PURE__ */ Q("div", {
					className: "sd-modal-body",
					children: [/* @__PURE__ */ Z("div", {
						className: "sd-preset-grid",
						children: zt.map((e) => /* @__PURE__ */ Q("button", {
							type: "button",
							className: `sd-preset-card ${r === e.width && o === e.height ? "is-active" : ""}`,
							onClick: () => {
								n(e.name), i(e.width), s(e.height), l(e.background);
							},
							children: [
								/* @__PURE__ */ Z("span", {
									className: "sd-preset-cat",
									children: e.category
								}),
								/* @__PURE__ */ Z("span", {
									className: "sd-preset-name",
									children: e.name
								}),
								/* @__PURE__ */ Q("span", {
									className: "sd-preset-dim",
									children: [
										e.width,
										" × ",
										e.height
									]
								})
							]
						}, e.id))
					}), /* @__PURE__ */ Q("div", {
						className: "sd-form-grid",
						children: [
							/* @__PURE__ */ Q("label", {
								className: "sd-field sd-col-span-2",
								children: [/* @__PURE__ */ Z("span", { children: "Title" }), /* @__PURE__ */ Z("input", {
									type: "text",
									value: t,
									onChange: (e) => n(e.target.value),
									className: "sd-input"
								})]
							}),
							/* @__PURE__ */ Q("label", {
								className: "sd-field",
								children: [/* @__PURE__ */ Z("span", { children: "Width (px)" }), /* @__PURE__ */ Z("input", {
									type: "number",
									min: 16,
									max: 8192,
									value: r,
									onChange: (e) => i(Number(e.target.value)),
									className: "sd-input"
								})]
							}),
							/* @__PURE__ */ Q("label", {
								className: "sd-field",
								children: [/* @__PURE__ */ Z("span", { children: "Height (px)" }), /* @__PURE__ */ Z("input", {
									type: "number",
									min: 16,
									max: 8192,
									value: o,
									onChange: (e) => s(Number(e.target.value)),
									className: "sd-input"
								})]
							}),
							/* @__PURE__ */ Q("label", {
								className: "sd-field sd-col-span-2",
								children: [/* @__PURE__ */ Z("span", { children: "Background" }), /* @__PURE__ */ Q("div", {
									className: "sd-row-gap",
									children: [
										/* @__PURE__ */ Z("button", {
											type: "button",
											className: `sd-btn ${c === "transparent" ? "is-primary" : ""}`,
											onClick: () => l("transparent"),
											children: "Transparent"
										}),
										/* @__PURE__ */ Z("button", {
											type: "button",
											className: `sd-btn ${c === "#14161b" ? "is-primary" : ""}`,
											onClick: () => l("#14161b"),
											children: "Dark"
										}),
										/* @__PURE__ */ Z("button", {
											type: "button",
											className: `sd-btn ${c === "#ffffff" ? "is-primary" : ""}`,
											onClick: () => l("#ffffff"),
											children: "White"
										}),
										/* @__PURE__ */ Z("input", {
											type: "color",
											value: c === "transparent" ? "#14161b" : c,
											onChange: (e) => l(e.target.value)
										})
									]
								})]
							})
						]
					})]
				}),
				/* @__PURE__ */ Q("div", {
					className: "sd-modal-foot",
					children: [/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-btn",
						onClick: e.onClose,
						children: "Cancel"
					}), /* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-btn is-primary",
						onClick: () => {
							e.onCreate({
								title: t,
								width: r,
								height: o,
								backgroundColor: c
							}), e.onClose();
						},
						children: "Create Canvas"
					})]
				})
			]
		})
	}) : null;
}
// node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.production.js
var Vt = /* @__PURE__ */ e(((e) => {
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
})), Ht = /* @__PURE__ */ e(((e, t) => {
	t.exports = Vt();
})), Ut = (...e) => e.filter((e, t, n) => !!e && e.trim() !== "" && n.indexOf(e) === t).join(" ").trim(), Wt = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Gt = (e) => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) => n ? n.toUpperCase() : t.toLowerCase()), Kt = (e) => {
	let t = Gt(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, qt = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
}, Jt = (e) => {
	for (let t in e) if (t.startsWith("aria-") || t === "role" || t === "title") return !0;
	return !1;
}, Yt = Ht(), Xt = (0, Yt.forwardRef)(({ color: e = "currentColor", size: t = 24, strokeWidth: n = 2, absoluteStrokeWidth: r, className: i = "", children: a, iconNode: o, ...s }, c) => (0, Yt.createElement)("svg", {
	ref: c,
	...qt,
	width: t,
	height: t,
	stroke: e,
	strokeWidth: r ? Number(n) * 24 / Number(t) : n,
	className: Ut("lucide", i),
	...!a && !Jt(s) && { "aria-hidden": "true" },
	...s
}, [...o.map(([e, t]) => (0, Yt.createElement)(e, t)), ...Array.isArray(a) ? a : [a]])), $ = (e, t) => {
	let n = (0, Yt.forwardRef)(({ className: n, ...r }, i) => (0, Yt.createElement)(Xt, {
		ref: i,
		iconNode: t,
		className: Ut(`lucide-${Wt(Kt(e))}`, `lucide-${e}`, n),
		...r
	}));
	return n.displayName = Kt(e), n;
}, Zt = $("align-center-vertical", [
	["path", {
		d: "M12 2v20",
		key: "t6zp3m"
	}],
	["path", {
		d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4",
		key: "14d6g8"
	}],
	["path", {
		d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4",
		key: "1e2lrw"
	}],
	["path", {
		d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1",
		key: "1fkdwx"
	}],
	["path", {
		d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1",
		key: "1euafb"
	}]
]), Qt = $("align-center-horizontal", [
	["path", {
		d: "M2 12h20",
		key: "9i4pu4"
	}],
	["path", {
		d: "M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4",
		key: "11f1s0"
	}],
	["path", {
		d: "M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4",
		key: "t14dx9"
	}],
	["path", {
		d: "M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1",
		key: "1w07xs"
	}],
	["path", {
		d: "M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1",
		key: "1apec2"
	}]
]), $t = $("align-end-horizontal", [
	["rect", {
		width: "6",
		height: "16",
		x: "4",
		y: "2",
		rx: "2",
		key: "z5wdxg"
	}],
	["rect", {
		width: "6",
		height: "9",
		x: "14",
		y: "9",
		rx: "2",
		key: "um7a8w"
	}],
	["path", {
		d: "M22 22H2",
		key: "19qnx5"
	}]
]), en = $("align-end-vertical", [
	["rect", {
		width: "16",
		height: "6",
		x: "2",
		y: "4",
		rx: "2",
		key: "10wcwx"
	}],
	["rect", {
		width: "9",
		height: "6",
		x: "9",
		y: "14",
		rx: "2",
		key: "4p5bwg"
	}],
	["path", {
		d: "M22 22V2",
		key: "12ipfv"
	}]
]), tn = $("align-start-horizontal", [
	["rect", {
		width: "6",
		height: "16",
		x: "4",
		y: "6",
		rx: "2",
		key: "1n4dg1"
	}],
	["rect", {
		width: "6",
		height: "9",
		x: "14",
		y: "6",
		rx: "2",
		key: "17khns"
	}],
	["path", {
		d: "M22 2H2",
		key: "fhrpnj"
	}]
]), nn = $("align-start-vertical", [
	["rect", {
		width: "9",
		height: "6",
		x: "6",
		y: "14",
		rx: "2",
		key: "lpm2y7"
	}],
	["rect", {
		width: "16",
		height: "6",
		x: "6",
		y: "4",
		rx: "2",
		key: "rdj6ps"
	}],
	["path", {
		d: "M2 2v20",
		key: "1ivd8o"
	}]
]), rn = $("brush", [
	["path", {
		d: "m11 10 3 3",
		key: "fzmg1i"
	}],
	["path", {
		d: "M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z",
		key: "p4q2r7"
	}],
	["path", {
		d: "M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031",
		key: "wy6l02"
	}]
]), an = $("copy", [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2",
	key: "17jyea"
}], ["path", {
	d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
	key: "zix9uf"
}]]), on = $("crop", [["path", {
	d: "M6 2v14a2 2 0 0 0 2 2h14",
	key: "ron5a4"
}], ["path", {
	d: "M18 22V8a2 2 0 0 0-2-2H2",
	key: "7s9ehn"
}]]), sn = $("download", [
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
]), cn = $("droplet", [["path", {
	d: "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z",
	key: "c7niix"
}]]), ln = $("eraser", [["path", {
	d: "M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21",
	key: "g5wo59"
}], ["path", {
	d: "m5.082 11.09 8.828 8.828",
	key: "1wx5vj"
}]]), un = $("eye-off", [
	["path", {
		d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
		key: "ct8e1f"
	}],
	["path", {
		d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
		key: "151rxh"
	}],
	["path", {
		d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
		key: "13bj9a"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]), dn = $("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]), fn = $("file-plus-corner", [
	["path", {
		d: "M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35",
		key: "17jvcc"
	}],
	["path", {
		d: "M14 2v5a1 1 0 0 0 1 1h5",
		key: "wfsgrz"
	}],
	["path", {
		d: "M14 19h6",
		key: "bvotb8"
	}],
	["path", {
		d: "M17 16v6",
		key: "18yu1i"
	}]
]), pn = $("flip-horizontal-2", [
	["path", {
		d: "m3 7 5 5-5 5V7",
		key: "couhi7"
	}],
	["path", {
		d: "m21 7-5 5 5 5V7",
		key: "6ouia7"
	}],
	["path", {
		d: "M12 20v2",
		key: "1lh1kg"
	}],
	["path", {
		d: "M12 14v2",
		key: "8jcxud"
	}],
	["path", {
		d: "M12 8v2",
		key: "1woqiv"
	}],
	["path", {
		d: "M12 2v2",
		key: "tus03m"
	}]
]), mn = $("flip-vertical-2", [
	["path", {
		d: "m17 3-5 5-5-5h10",
		key: "1ftt6x"
	}],
	["path", {
		d: "m17 21-5-5-5 5h10",
		key: "1m0wmu"
	}],
	["path", {
		d: "M4 12H2",
		key: "rhcxmi"
	}],
	["path", {
		d: "M10 12H8",
		key: "s88cx1"
	}],
	["path", {
		d: "M16 12h-2",
		key: "10asgb"
	}],
	["path", {
		d: "M22 12h-2",
		key: "14jgyd"
	}]
]), hn = $("folder-open", [["path", {
	d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
	key: "usdka0"
}]]), gn = $("folder", [["path", {
	d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
	key: "1kt360"
}]]), _n = $("hand", [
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
]), vn = $("image-plus", [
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
]), yn = $("image", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		ry: "2",
		key: "1m3agn"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2",
		key: "af1f0g"
	}],
	["path", {
		d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
		key: "1xmnt7"
	}]
]), bn = $("lasso", [
	["path", {
		d: "M3.704 14.467a10 8 0 1 1 3.115 2.375",
		key: "wxgc5m"
	}],
	["path", {
		d: "M7 22a5 5 0 0 1-2-3.994",
		key: "1xp6a4"
	}],
	["circle", {
		cx: "5",
		cy: "16",
		r: "2",
		key: "18csp3"
	}]
]), xn = $("layers", [
	["path", {
		d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
		key: "zw3jo"
	}],
	["path", {
		d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
		key: "1wduqc"
	}],
	["path", {
		d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
		key: "kqbvx6"
	}]
]), Sn = $("lock-open", [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2",
	key: "1w4ew1"
}], ["path", {
	d: "M7 11V7a5 5 0 0 1 9.9-1",
	key: "1mm8w8"
}]]), Cn = $("lock", [["rect", {
	width: "18",
	height: "11",
	x: "3",
	y: "11",
	rx: "2",
	ry: "2",
	key: "1w4ew1"
}], ["path", {
	d: "M7 11V7a5 5 0 0 1 10 0v4",
	key: "fwvmzm"
}]]), wn = $("maximize-2", [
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
]), Tn = $("minimize-2", [
	["path", {
		d: "m14 10 7-7",
		key: "oa77jy"
	}],
	["path", {
		d: "M20 10h-6V4",
		key: "mjg0md"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M4 14h6v6",
		key: "rmj7iw"
	}]
]), En = $("mouse-pointer-2", [["path", {
	d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
	key: "edeuup"
}]]), Dn = $("paint-bucket", [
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
]), On = $("pipette", [
	["path", {
		d: "m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12",
		key: "1y3wsu"
	}],
	["path", {
		d: "m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z",
		key: "110lr1"
	}],
	["path", {
		d: "m2 22 .414-.414",
		key: "jhxm08"
	}]
]), kn = $("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]), An = $("redo-2", [["path", {
	d: "m15 14 5-5-5-5",
	key: "12vg1m"
}], ["path", {
	d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
	key: "6uklza"
}]]), jn = $("scissors", [
	["circle", {
		cx: "6",
		cy: "6",
		r: "3",
		key: "1lh9wr"
	}],
	["path", {
		d: "M8.12 8.12 12 12",
		key: "1alkpv"
	}],
	["path", {
		d: "M20 4 8.12 15.88",
		key: "xgtan2"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3",
		key: "fqmcym"
	}],
	["path", {
		d: "M14.8 14.8 20 20",
		key: "ptml3r"
	}]
]), Mn = $("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]), Nn = $("sliders-horizontal", [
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
]), Pn = $("sparkles", [
	["path", {
		d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
		key: "1s2grr"
	}],
	["path", {
		d: "M20 2v4",
		key: "1rf3ol"
	}],
	["path", {
		d: "M22 4h-4",
		key: "gwowj6"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2",
		key: "6kqj1y"
	}]
]), Fn = $("square-dashed", [
	["path", {
		d: "M5 3a2 2 0 0 0-2 2",
		key: "y57alp"
	}],
	["path", {
		d: "M19 3a2 2 0 0 1 2 2",
		key: "18rm91"
	}],
	["path", {
		d: "M21 19a2 2 0 0 1-2 2",
		key: "1j7049"
	}],
	["path", {
		d: "M5 21a2 2 0 0 1-2-2",
		key: "sbafld"
	}],
	["path", {
		d: "M9 3h1",
		key: "1yesri"
	}],
	["path", {
		d: "M9 21h1",
		key: "15o7lz"
	}],
	["path", {
		d: "M14 3h1",
		key: "1ec4yj"
	}],
	["path", {
		d: "M14 21h1",
		key: "v9vybs"
	}],
	["path", {
		d: "M3 9v1",
		key: "1r0deq"
	}],
	["path", {
		d: "M21 9v1",
		key: "mxsmne"
	}],
	["path", {
		d: "M3 14v1",
		key: "vnatye"
	}],
	["path", {
		d: "M21 14v1",
		key: "169vum"
	}]
]), In = $("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]), Ln = $("stamp", [
	["path", {
		d: "M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13",
		key: "i9gjdv"
	}],
	["path", {
		d: "M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z",
		key: "1vzg3v"
	}],
	["path", {
		d: "M5 22h14",
		key: "ehvnwv"
	}]
]), Rn = $("trash-2", [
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
]), zn = $("type", [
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
]), Bn = $("undo-2", [["path", {
	d: "M9 14 4 9l5-5",
	key: "102s5s"
}], ["path", {
	d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
	key: "f3b9sd"
}]]), Vn = $("wand-sparkles", [
	["path", {
		d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",
		key: "ul74o6"
	}],
	["path", {
		d: "m14 7 3 3",
		key: "1r5n42"
	}],
	["path", {
		d: "M5 6v4",
		key: "ilb8ba"
	}],
	["path", {
		d: "M19 14v4",
		key: "blhpug"
	}],
	["path", {
		d: "M10 2v2",
		key: "7u0qdc"
	}],
	["path", {
		d: "M7 8H3",
		key: "zfb6yr"
	}],
	["path", {
		d: "M21 16h-4",
		key: "1cnmox"
	}],
	["path", {
		d: "M11 3H9",
		key: "1obp7u"
	}]
]), Hn = $("zoom-in", [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65",
		key: "13gj7c"
	}],
	["line", {
		x1: "11",
		x2: "11",
		y1: "8",
		y2: "14",
		key: "1vmskp"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11",
		key: "durymu"
	}]
]), Un = $("zoom-out", [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65",
		key: "13gj7c"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11",
		key: "durymu"
	}]
]);
// src/ui/RightInspector.tsx
function Wn(e) {
	let [t, n] = a("layers"), [r, i] = a("none"), [o, s] = a(null), c = m(e.doc), l = [...e.doc.layers].reverse(), u = (e) => {
		switch (e) {
			case "group": return /* @__PURE__ */ Z(gn, { className: "sd-icon-xs" });
			case "text": return /* @__PURE__ */ Z(zn, { className: "sd-icon-xs" });
			case "shape": return /* @__PURE__ */ Z(In, { className: "sd-icon-xs" });
			case "adjustment": return /* @__PURE__ */ Z(Nn, { className: "sd-icon-xs" });
			case "filter": return /* @__PURE__ */ Z(Vn, { className: "sd-icon-xs" });
			default: return /* @__PURE__ */ Z(yn, { className: "sd-icon-xs" });
		}
	}, d = (t) => {
		c && e.onUpdateLayer(c.id, (e) => ({
			...e,
			effects: {
				...e.effects ?? {},
				...t
			}
		}));
	};
	return /* @__PURE__ */ Q("aside", {
		className: "sd-inspector",
		"aria-label": "Studio inspector",
		children: [
			/* @__PURE__ */ Q("div", {
				className: "sd-inspector-tabs",
				children: [
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: `sd-tab-btn ${t === "layers" ? "is-active" : ""}`,
						onClick: () => n("layers"),
						children: [/* @__PURE__ */ Z(xn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: "Layers" })]
					}),
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: `sd-tab-btn ${t === "properties" ? "is-active" : ""}`,
						onClick: () => n("properties"),
						children: [/* @__PURE__ */ Z(Nn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: "Inspect" })]
					}),
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: `sd-tab-btn ${t === "effects" ? "is-active" : ""}`,
						onClick: () => n("effects"),
						children: [/* @__PURE__ */ Z(Pn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: "FX" })]
					})
				]
			}),
			t === "layers" ? /* @__PURE__ */ Q("div", {
				className: "sd-inspector-body",
				children: [
					c ? /* @__PURE__ */ Q("div", {
						className: "sd-layer-controls",
						children: [
							/* @__PURE__ */ Q("div", {
								className: "sd-row-gap",
								children: [/* @__PURE__ */ Z("select", {
									"aria-label": "Blend mode",
									className: "sd-select sd-flex-1",
									value: c.blendMode,
									onChange: (t) => e.onChangeBlendMode(c.id, t.target.value),
									children: Rt.map((e) => /* @__PURE__ */ Z("optgroup", {
										label: e.label,
										children: e.modes.map((e) => /* @__PURE__ */ Z("option", {
											value: e.id,
											children: e.label
										}, e.id))
									}, e.label))
								}), /* @__PURE__ */ Q("span", {
									className: "sd-num",
									children: [Math.round(c.opacity * 100), "%"]
								})]
							}),
							/* @__PURE__ */ Z("input", {
								type: "range",
								"aria-label": "Layer opacity",
								min: 0,
								max: 100,
								value: Math.round(c.opacity * 100),
								onChange: (t) => e.onChangeOpacity(c.id, Number(t.target.value) / 100),
								className: "sd-range-full"
							}),
							/* @__PURE__ */ Q("div", {
								className: "sd-row-gap sd-row-wrap",
								children: [
									/* @__PURE__ */ Z("button", {
										type: "button",
										className: `sd-chip-btn ${c.mask?.enabled ? "is-active" : ""}`,
										onClick: () => e.onAddOrToggleMask(c.id),
										children: c.mask ? c.mask.enabled ? "Mask On" : "Mask Off" : "+ Mask"
									}),
									c.mask ? /* @__PURE__ */ Q(gt, { children: [/* @__PURE__ */ Z("button", {
										type: "button",
										className: `sd-chip-btn ${e.editingMaskLayerId === c.id ? "is-primary" : ""}`,
										onClick: () => e.onToggleEditMask(e.editingMaskLayerId === c.id ? null : c.id),
										children: e.editingMaskLayerId === c.id ? "Done Mask" : "Paint Mask"
									}), /* @__PURE__ */ Z("button", {
										type: "button",
										className: "sd-chip-btn",
										onClick: () => e.onInvertMask(c.id),
										children: "Invert"
									})] }) : null,
									/* @__PURE__ */ Z("button", {
										type: "button",
										className: `sd-chip-btn ${c.clippingMask ? "is-active" : ""}`,
										onClick: () => e.onToggleClippingMask(c.id),
										title: "Clip to layer below",
										children: "Clip"
									})
								]
							})
						]
					}) : null,
					/* @__PURE__ */ Q("div", {
						className: "sd-layer-toolbar",
						children: [
							/* @__PURE__ */ Z("button", {
								type: "button",
								className: "sd-icon-btn",
								onClick: () => e.onAddLayer("raster"),
								title: "New Pixel Layer",
								children: /* @__PURE__ */ Z(kn, { className: "sd-icon-xs" })
							}),
							/* @__PURE__ */ Z("button", {
								type: "button",
								className: "sd-icon-btn",
								onClick: () => e.onAddLayer("group"),
								title: "New Folder",
								children: /* @__PURE__ */ Z(gn, { className: "sd-icon-xs" })
							}),
							/* @__PURE__ */ Z("button", {
								type: "button",
								className: "sd-icon-btn",
								onClick: () => e.onAddLayer("text"),
								title: "New Text Layer",
								children: /* @__PURE__ */ Z(zn, { className: "sd-icon-xs" })
							}),
							/* @__PURE__ */ Z("button", {
								type: "button",
								className: "sd-icon-btn",
								onClick: () => e.onAddLayer("shape"),
								title: "New Shape Layer",
								children: /* @__PURE__ */ Z(In, { className: "sd-icon-xs" })
							}),
							/* @__PURE__ */ Z("button", {
								type: "button",
								className: `sd-chip-btn ${r === "adjustment" ? "is-primary" : ""}`,
								onClick: () => i(r === "adjustment" ? "none" : "adjustment"),
								children: "+ Adj"
							}),
							/* @__PURE__ */ Z("button", {
								type: "button",
								className: `sd-chip-btn ${r === "filter" ? "is-primary" : ""}`,
								onClick: () => i(r === "filter" ? "none" : "filter"),
								children: "+ Filter"
							})
						]
					}),
					r === "adjustment" ? /* @__PURE__ */ Z("div", {
						className: "sd-add-popover",
						children: [
							["exposure", "Exposure / Contrast"],
							["hue-saturation", "Hue / Saturation"],
							["levels", "Levels"],
							["curves", "Curves"],
							["color-balance", "Color Balance"],
							["black-white", "Black & White"],
							["gradient-map", "Gradient Map"],
							["invert", "Invert"]
						].map(([t, r]) => /* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-menu-row",
							onClick: () => {
								e.onAddAdjustment(t), i("none"), n("properties");
							},
							children: r
						}, t))
					}) : null,
					r === "filter" ? /* @__PURE__ */ Z("div", {
						className: "sd-add-popover",
						children: [
							["gaussian-blur", "Gaussian Blur"],
							["motion-blur", "Motion Blur"],
							["sharpen", "Sharpen"],
							["grain", "Film Grain"],
							["vignette", "Vignette"],
							["bloom", "Bloom / Glow"],
							["rgb-split", "RGB Split"]
						].map(([t, r]) => /* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-menu-row",
							onClick: () => {
								e.onAddFilter(t), i("none"), n("properties");
							},
							children: r
						}, t))
					}) : null,
					/* @__PURE__ */ Z("div", {
						className: "sd-layer-list",
						children: l.map((t) => /* @__PURE__ */ Q("div", {
							draggable: !0,
							onDragStart: () => s(t.id),
							onDragOver: (e) => e.preventDefault(),
							onDrop: () => {
								o && o !== t.id && e.onReorderLayer(o, t.id, "above"), s(null);
							},
							onClick: () => e.onSelectLayer(t.id),
							className: `sd-layer-row ${t.id === e.doc.activeLayerId ? "is-active" : ""} ${t.clippingMask ? "is-clipped" : ""}`,
							children: [
								/* @__PURE__ */ Z("button", {
									type: "button",
									className: "sd-row-eye",
									onClick: (n) => {
										n.stopPropagation(), e.onToggleVisible(t.id);
									},
									title: t.visible ? "Hide layer" : "Show layer",
									children: t.visible ? /* @__PURE__ */ Z(dn, { className: "sd-icon-xs" }) : /* @__PURE__ */ Z(un, { className: "sd-icon-xs sd-muted" })
								}),
								/* @__PURE__ */ Z("span", {
									className: "sd-layer-thumb",
									children: u(t.kind)
								}),
								/* @__PURE__ */ Q("div", {
									className: "sd-layer-meta",
									children: [/* @__PURE__ */ Z("span", {
										className: "sd-layer-name",
										children: t.name
									}), /* @__PURE__ */ Q("span", {
										className: "sd-layer-sub",
										children: [
											t.blendMode === "normal" ? "" : `${t.blendMode} · `,
											Math.round(t.opacity * 100),
											"%",
											t.mask?.enabled ? " · Mask" : ""
										]
									})]
								}),
								/* @__PURE__ */ Q("div", {
									className: "sd-layer-actions",
									children: [
										/* @__PURE__ */ Z("button", {
											type: "button",
											className: "sd-row-eye",
											onClick: (n) => {
												n.stopPropagation(), e.onToggleLock(t.id);
											},
											title: t.locked ? "Unlock" : "Lock",
											children: t.locked ? /* @__PURE__ */ Z(Cn, { className: "sd-icon-xs" }) : /* @__PURE__ */ Z(Sn, { className: "sd-icon-xs sd-muted" })
										}),
										/* @__PURE__ */ Z("button", {
											type: "button",
											className: "sd-row-eye",
											onClick: (n) => {
												n.stopPropagation(), e.onDuplicateLayer(t.id);
											},
											title: "Duplicate layer",
											children: /* @__PURE__ */ Z(an, { className: "sd-icon-xs" })
										}),
										/* @__PURE__ */ Z("button", {
											type: "button",
											className: "sd-row-eye sd-danger",
											onClick: (n) => {
												n.stopPropagation(), e.onDeleteLayer(t.id);
											},
											title: "Delete layer",
											children: /* @__PURE__ */ Z(Rn, { className: "sd-icon-xs" })
										})
									]
								})
							]
						}, t.id))
					})
				]
			}) : null,
			t === "properties" && c ? /* @__PURE__ */ Q("div", {
				className: "sd-inspector-body sd-inspector-scroll",
				children: [
					/* @__PURE__ */ Z("div", {
						className: "sd-section",
						children: /* @__PURE__ */ Q("label", {
							className: "sd-field",
							children: [/* @__PURE__ */ Z("span", { children: "Layer Name" }), /* @__PURE__ */ Z("input", {
								type: "text",
								className: "sd-input",
								value: c.name,
								onChange: (t) => e.onRenameLayer(c.id, t.target.value)
							})]
						})
					}),
					c.kind === "raster" || c.kind === "shape" || c.kind === "text" ? /* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [/* @__PURE__ */ Z("div", {
							className: "sd-section-title",
							children: "Transform"
						}), /* @__PURE__ */ Z("div", {
							className: "sd-form-grid",
							children: [
								["X", "x"],
								["Y", "y"],
								["W", "width"],
								["H", "height"],
								["Rot°", "rotation"]
							].map(([t, n]) => /* @__PURE__ */ Q("label", {
								className: "sd-field",
								children: [/* @__PURE__ */ Z("span", { children: t }), /* @__PURE__ */ Z("input", {
									type: "number",
									className: "sd-input",
									value: Math.round(c.transform[n]),
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										transform: {
											...e.transform,
											[n]: Number(t.target.value)
										}
									}))
								})]
							}, n))
						})]
					}) : null,
					c.kind === "text" && c.text ? /* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [
							/* @__PURE__ */ Z("div", {
								className: "sd-section-title",
								children: "Typography"
							}),
							/* @__PURE__ */ Q("label", {
								className: "sd-field",
								children: [/* @__PURE__ */ Z("span", { children: "Text" }), /* @__PURE__ */ Z("textarea", {
									rows: 3,
									className: "sd-input",
									value: c.text.text,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										text: e.text ? {
											...e.text,
											text: t.target.value
										} : e.text
									}))
								})]
							}),
							/* @__PURE__ */ Q("div", {
								className: "sd-form-grid",
								children: [
									/* @__PURE__ */ Q("label", {
										className: "sd-field",
										children: [/* @__PURE__ */ Z("span", { children: "Size" }), /* @__PURE__ */ Z("input", {
											type: "number",
											min: 8,
											max: 400,
											className: "sd-input",
											value: c.text.fontSize,
											onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
												...e,
												text: e.text ? {
													...e.text,
													fontSize: Number(t.target.value)
												} : e.text
											}))
										})]
									}),
									/* @__PURE__ */ Q("label", {
										className: "sd-field",
										children: [/* @__PURE__ */ Z("span", { children: "Color" }), /* @__PURE__ */ Z("input", {
											type: "color",
											value: c.text.color,
											onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
												...e,
												text: e.text ? {
													...e.text,
													color: t.target.value
												} : e.text
											}))
										})]
									}),
									/* @__PURE__ */ Q("label", {
										className: "sd-field sd-col-span-2",
										children: [/* @__PURE__ */ Z("span", { children: "Font" }), /* @__PURE__ */ Q("select", {
											className: "sd-select",
											value: c.text.fontFamily,
											onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
												...e,
												text: e.text ? {
													...e.text,
													fontFamily: t.target.value
												} : e.text
											})),
											children: [
												/* @__PURE__ */ Z("option", {
													value: "Inter, system-ui, sans-serif",
													children: "Inter / Sans"
												}),
												/* @__PURE__ */ Z("option", {
													value: "Georgia, 'Times New Roman', serif",
													children: "Georgia / Serif"
												}),
												/* @__PURE__ */ Z("option", {
													value: "'JetBrains Mono', ui-monospace, monospace",
													children: "Mono"
												}),
												/* @__PURE__ */ Z("option", {
													value: "Impact, Haettenschweiler, sans-serif",
													children: "Impact / Display"
												})
											]
										})]
									})
								]
							})
						]
					}) : null,
					c.kind === "shape" && c.shape ? /* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [/* @__PURE__ */ Z("div", {
							className: "sd-section-title",
							children: "Shape Style"
						}), /* @__PURE__ */ Q("div", {
							className: "sd-form-grid",
							children: [
								/* @__PURE__ */ Q("label", {
									className: "sd-field",
									children: [/* @__PURE__ */ Z("span", { children: "Fill" }), /* @__PURE__ */ Z("input", {
										type: "color",
										value: c.shape.fill === "transparent" ? "#6366f1" : c.shape.fill,
										onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
											...e,
											shape: e.shape ? {
												...e.shape,
												fill: t.target.value,
												fillOpacity: 1
											} : e.shape
										}))
									})]
								}),
								/* @__PURE__ */ Q("label", {
									className: "sd-field",
									children: [/* @__PURE__ */ Z("span", { children: "Stroke" }), /* @__PURE__ */ Z("input", {
										type: "color",
										value: c.shape.stroke === "transparent" ? "#ffffff" : c.shape.stroke,
										onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
											...e,
											shape: e.shape ? {
												...e.shape,
												stroke: t.target.value,
												strokeWidth: Math.max(2, e.shape.strokeWidth)
											} : e.shape
										}))
									})]
								}),
								/* @__PURE__ */ Q("label", {
									className: "sd-field",
									children: [/* @__PURE__ */ Z("span", { children: "Stroke W" }), /* @__PURE__ */ Z("input", {
										type: "number",
										min: 0,
										max: 60,
										className: "sd-input",
										value: c.shape.strokeWidth,
										onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
											...e,
											shape: e.shape ? {
												...e.shape,
												strokeWidth: Number(t.target.value)
											} : e.shape
										}))
									})]
								}),
								/* @__PURE__ */ Q("label", {
									className: "sd-field",
									children: [/* @__PURE__ */ Z("span", { children: "Radius" }), /* @__PURE__ */ Z("input", {
										type: "number",
										min: 0,
										max: 250,
										className: "sd-input",
										value: c.shape.cornerRadius,
										onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
											...e,
											shape: e.shape ? {
												...e.shape,
												cornerRadius: Number(t.target.value)
											} : e.shape
										}))
									})]
								})
							]
						})]
					}) : null,
					c.kind === "adjustment" && c.adjustment ? /* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [
							/* @__PURE__ */ Q("div", {
								className: "sd-section-title",
								children: ["Adjustment · ", c.adjustment.kind]
							}),
							c.adjustment.kind === "exposure" ? /* @__PURE__ */ Q(gt, { children: [
								/* @__PURE__ */ Z(Gn, {
									label: "Exposure",
									min: -3,
									max: 3,
									step: .05,
									value: c.adjustment.exposure ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											exposure: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Contrast",
									min: -1,
									max: 1,
									step: .02,
									value: c.adjustment.contrast ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											contrast: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Gamma",
									min: .2,
									max: 3,
									step: .05,
									value: c.adjustment.gamma ?? 1,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											gamma: t
										} : e.adjustment
									}))
								})
							] }) : null,
							c.adjustment.kind === "hue-saturation" ? /* @__PURE__ */ Q(gt, { children: [
								/* @__PURE__ */ Z(Gn, {
									label: "Hue",
									min: -180,
									max: 180,
									step: 1,
									value: c.adjustment.hue ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											hue: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Saturation",
									min: -1,
									max: 1.5,
									step: .02,
									value: c.adjustment.saturation ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											saturation: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Lightness",
									min: -1,
									max: 1,
									step: .02,
									value: c.adjustment.lightness ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											lightness: t
										} : e.adjustment
									}))
								})
							] }) : null,
							c.adjustment.kind === "levels" ? /* @__PURE__ */ Q(gt, { children: [
								/* @__PURE__ */ Z(Gn, {
									label: "Black Point",
									min: 0,
									max: .95,
									step: .01,
									value: c.adjustment.blackPoint ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											blackPoint: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Midtones",
									min: .2,
									max: 3,
									step: .05,
									value: c.adjustment.midtone ?? 1,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											midtone: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "White Point",
									min: .05,
									max: 1,
									step: .01,
									value: c.adjustment.whitePoint ?? 1,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											whitePoint: t
										} : e.adjustment
									}))
								})
							] }) : null,
							c.adjustment.kind === "color-balance" ? /* @__PURE__ */ Q(gt, { children: [
								/* @__PURE__ */ Z(Gn, {
									label: "Cyan ↔ Red",
									min: -1,
									max: 1,
									step: .02,
									value: c.adjustment.cyanRed ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											cyanRed: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Magenta ↔ Green",
									min: -1,
									max: 1,
									step: .02,
									value: c.adjustment.magentaGreen ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											magentaGreen: t
										} : e.adjustment
									}))
								}),
								/* @__PURE__ */ Z(Gn, {
									label: "Yellow ↔ Blue",
									min: -1,
									max: 1,
									step: .02,
									value: c.adjustment.yellowBlue ?? 0,
									onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
										...e,
										adjustment: e.adjustment ? {
											...e.adjustment,
											yellowBlue: t
										} : e.adjustment
									}))
								})
							] }) : null,
							c.adjustment.kind === "gradient-map" ? /* @__PURE__ */ Q("div", {
								className: "sd-form-grid",
								children: [/* @__PURE__ */ Q("label", {
									className: "sd-field",
									children: [/* @__PURE__ */ Z("span", { children: "Shadows" }), /* @__PURE__ */ Z("input", {
										type: "color",
										value: c.adjustment.shadowColor ?? "#1b1464",
										onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
											...e,
											adjustment: e.adjustment ? {
												...e.adjustment,
												shadowColor: t.target.value
											} : e.adjustment
										}))
									})]
								}), /* @__PURE__ */ Q("label", {
									className: "sd-field",
									children: [/* @__PURE__ */ Z("span", { children: "Highlights" }), /* @__PURE__ */ Z("input", {
										type: "color",
										value: c.adjustment.highlightColor ?? "#ffd32a",
										onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
											...e,
											adjustment: e.adjustment ? {
												...e.adjustment,
												highlightColor: t.target.value
											} : e.adjustment
										}))
									})]
								})]
							}) : null,
							c.adjustment.kind === "curves" ? /* @__PURE__ */ Z("div", {
								className: "sd-curves-sliders",
								children: [
									"Blacks",
									"Shadows",
									"Midtones",
									"Highlights",
									"Whites"
								].map((t, n) => {
									let r = c.adjustment?.curvePoints ?? [
										[0, 0],
										[.25, .25],
										[.5, .5],
										[.75, .75],
										[1, 1]
									];
									return /* @__PURE__ */ Z(Gn, {
										label: t,
										min: 0,
										max: 1,
										step: .01,
										value: r[n]?.[1] ?? n * .25,
										onChange: (t) => e.onUpdateLayer(c.id, (e) => {
											let i = r.map((e, r) => r === n ? [e[0], t] : e);
											return {
												...e,
												adjustment: e.adjustment ? {
													...e.adjustment,
													curvePoints: i
												} : e.adjustment
											};
										})
									}, t);
								})
							}) : null
						]
					}) : null,
					c.kind === "filter" && c.filter ? /* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [
							/* @__PURE__ */ Q("div", {
								className: "sd-section-title",
								children: ["Filter · ", c.filter.kind]
							}),
							c.filter.radius === void 0 ? null : /* @__PURE__ */ Z(Gn, {
								label: "Radius",
								min: 0,
								max: 60,
								step: .5,
								value: c.filter.radius,
								onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
									...e,
									filter: e.filter ? {
										...e.filter,
										radius: t
									} : e.filter
								}))
							}),
							c.filter.angle === void 0 ? null : /* @__PURE__ */ Z(Gn, {
								label: "Angle",
								min: -180,
								max: 180,
								step: 1,
								value: c.filter.angle,
								onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
									...e,
									filter: e.filter ? {
										...e.filter,
										angle: t
									} : e.filter
								}))
							}),
							c.filter.amount === void 0 ? null : /* @__PURE__ */ Z(Gn, {
								label: "Amount",
								min: 0,
								max: 2,
								step: .02,
								value: c.filter.amount,
								onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
									...e,
									filter: e.filter ? {
										...e.filter,
										amount: t
									} : e.filter
								}))
							}),
							c.filter.threshold === void 0 ? null : /* @__PURE__ */ Z(Gn, {
								label: "Threshold",
								min: 0,
								max: 1,
								step: .02,
								value: c.filter.threshold,
								onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
									...e,
									filter: e.filter ? {
										...e.filter,
										threshold: t
									} : e.filter
								}))
							}),
							c.filter.softness === void 0 ? null : /* @__PURE__ */ Z(Gn, {
								label: "Softness",
								min: .1,
								max: 1,
								step: .02,
								value: c.filter.softness,
								onChange: (t) => e.onUpdateLayer(c.id, (e) => ({
									...e,
									filter: e.filter ? {
										...e.filter,
										softness: t
									} : e.filter
								}))
							})
						]
					}) : null
				]
			}) : null,
			t === "effects" && c ? /* @__PURE__ */ Q("div", {
				className: "sd-inspector-body sd-inspector-scroll",
				children: [
					/* @__PURE__ */ Z("div", {
						className: "sd-section",
						children: /* @__PURE__ */ Z(Gn, {
							label: "Fill Opacity",
							min: 0,
							max: 1,
							step: .01,
							value: c.effects?.fillOpacity ?? 1,
							onChange: (e) => d({ fillOpacity: e })
						})
					}),
					/* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [/* @__PURE__ */ Q("label", {
							className: "sd-check-head",
							children: [/* @__PURE__ */ Z("input", {
								type: "checkbox",
								checked: !!c.effects?.dropShadow?.enabled,
								onChange: (e) => d({ dropShadow: {
									enabled: e.target.checked,
									color: c.effects?.dropShadow?.color ?? "#000000",
									opacity: c.effects?.dropShadow?.opacity ?? .55,
									offsetX: c.effects?.dropShadow?.offsetX ?? 0,
									offsetY: c.effects?.dropShadow?.offsetY ?? 12,
									blur: c.effects?.dropShadow?.blur ?? 24
								} })
							}), /* @__PURE__ */ Z("span", { children: "Drop Shadow" })]
						}), c.effects?.dropShadow?.enabled ? /* @__PURE__ */ Q(gt, { children: [
							/* @__PURE__ */ Z(Gn, {
								label: "Blur",
								min: 0,
								max: 80,
								step: 1,
								value: c.effects.dropShadow.blur,
								onChange: (e) => d({ dropShadow: {
									...c.effects.dropShadow,
									blur: e
								} })
							}),
							/* @__PURE__ */ Z(Gn, {
								label: "Offset Y",
								min: -60,
								max: 60,
								step: 1,
								value: c.effects.dropShadow.offsetY,
								onChange: (e) => d({ dropShadow: {
									...c.effects.dropShadow,
									offsetY: e
								} })
							}),
							/* @__PURE__ */ Z(Gn, {
								label: "Opacity",
								min: 0,
								max: 1,
								step: .02,
								value: c.effects.dropShadow.opacity,
								onChange: (e) => d({ dropShadow: {
									...c.effects.dropShadow,
									opacity: e
								} })
							})
						] }) : null]
					}),
					/* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [/* @__PURE__ */ Q("label", {
							className: "sd-check-head",
							children: [/* @__PURE__ */ Z("input", {
								type: "checkbox",
								checked: !!c.effects?.outerGlow?.enabled,
								onChange: (e) => d({ outerGlow: {
									enabled: e.target.checked,
									color: c.effects?.outerGlow?.color ?? "#6366f1",
									opacity: c.effects?.outerGlow?.opacity ?? .75,
									blur: c.effects?.outerGlow?.blur ?? 20
								} })
							}), /* @__PURE__ */ Z("span", { children: "Outer Glow" })]
						}), c.effects?.outerGlow?.enabled ? /* @__PURE__ */ Q(gt, { children: [/* @__PURE__ */ Z("input", {
							type: "color",
							value: c.effects.outerGlow.color,
							onChange: (e) => d({ outerGlow: {
								...c.effects.outerGlow,
								color: e.target.value
							} })
						}), /* @__PURE__ */ Z(Gn, {
							label: "Blur",
							min: 0,
							max: 80,
							step: 1,
							value: c.effects.outerGlow.blur,
							onChange: (e) => d({ outerGlow: {
								...c.effects.outerGlow,
								blur: e
							} })
						})] }) : null]
					}),
					/* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [/* @__PURE__ */ Q("label", {
							className: "sd-check-head",
							children: [/* @__PURE__ */ Z("input", {
								type: "checkbox",
								checked: !!c.effects?.stroke?.enabled,
								onChange: (e) => d({ stroke: {
									enabled: e.target.checked,
									color: c.effects?.stroke?.color ?? "#ffffff",
									width: c.effects?.stroke?.width ?? 4,
									opacity: c.effects?.stroke?.opacity ?? 1,
									position: "outside"
								} })
							}), /* @__PURE__ */ Z("span", { children: "Stroke" })]
						}), c.effects?.stroke?.enabled ? /* @__PURE__ */ Q(gt, { children: [/* @__PURE__ */ Z("input", {
							type: "color",
							value: c.effects.stroke.color,
							onChange: (e) => d({ stroke: {
								...c.effects.stroke,
								color: e.target.value
							} })
						}), /* @__PURE__ */ Z(Gn, {
							label: "Width",
							min: 1,
							max: 40,
							step: 1,
							value: c.effects.stroke.width,
							onChange: (e) => d({ stroke: {
								...c.effects.stroke,
								width: e
							} })
						})] }) : null]
					}),
					/* @__PURE__ */ Q("div", {
						className: "sd-section",
						children: [/* @__PURE__ */ Q("label", {
							className: "sd-check-head",
							children: [/* @__PURE__ */ Z("input", {
								type: "checkbox",
								checked: !!c.effects?.colorOverlay?.enabled,
								onChange: (e) => d({ colorOverlay: {
									enabled: e.target.checked,
									color: c.effects?.colorOverlay?.color ?? "#ec4899",
									opacity: c.effects?.colorOverlay?.opacity ?? .5
								} })
							}), /* @__PURE__ */ Z("span", { children: "Color Overlay" })]
						}), c.effects?.colorOverlay?.enabled ? /* @__PURE__ */ Q(gt, { children: [/* @__PURE__ */ Z("input", {
							type: "color",
							value: c.effects.colorOverlay.color,
							onChange: (e) => d({ colorOverlay: {
								...c.effects.colorOverlay,
								color: e.target.value
							} })
						}), /* @__PURE__ */ Z(Gn, {
							label: "Opacity",
							min: 0,
							max: 1,
							step: .02,
							value: c.effects.colorOverlay.opacity,
							onChange: (e) => d({ colorOverlay: {
								...c.effects.colorOverlay,
								opacity: e
							} })
						})] }) : null]
					})
				]
			}) : null
		]
	});
}
function Gn(e) {
	return /* @__PURE__ */ Q("label", {
		className: "sd-slider-field",
		children: [/* @__PURE__ */ Q("div", {
			className: "sd-slider-head",
			children: [/* @__PURE__ */ Z("span", { children: e.label }), /* @__PURE__ */ Z("span", {
				className: "sd-num",
				children: Number(e.value.toFixed(2))
			})]
		}), /* @__PURE__ */ Z("input", {
			type: "range",
			min: e.min,
			max: e.max,
			step: e.step,
			value: e.value,
			onChange: (t) => e.onChange(Number(t.target.value))
		})]
	});
}
// src/ui/ToolRail.tsx
var Kn = [
	{
		id: "move",
		label: "Move & Transform",
		shortcut: "V",
		icon: En,
		group: 0
	},
	{
		id: "marquee-rect",
		label: "Rectangular Marquee",
		shortcut: "M",
		icon: Fn,
		group: 1
	},
	{
		id: "lasso",
		label: "Freehand Lasso",
		shortcut: "L",
		icon: bn,
		group: 1
	},
	{
		id: "magic-wand",
		label: "Magic Wand Selection",
		shortcut: "W",
		icon: Vn,
		group: 1
	},
	{
		id: "crop",
		label: "Crop Canvas",
		shortcut: "C",
		icon: on,
		group: 2
	},
	{
		id: "brush",
		label: "Brush",
		shortcut: "B",
		icon: rn,
		group: 3
	},
	{
		id: "eraser",
		label: "Eraser",
		shortcut: "E",
		icon: ln,
		group: 3
	},
	{
		id: "spot-heal",
		label: "Spot Healing Brush",
		shortcut: "J",
		icon: Pn,
		group: 3
	},
	{
		id: "clone-stamp",
		label: "Clone Stamp",
		shortcut: "S",
		icon: Ln,
		group: 3
	},
	{
		id: "blur",
		label: "Blur Brush",
		shortcut: "R",
		icon: cn,
		group: 3
	},
	{
		id: "gradient",
		label: "Gradient Fill",
		shortcut: "G",
		icon: Dn,
		group: 4
	},
	{
		id: "shape",
		label: "Shape Tool",
		shortcut: "U",
		icon: In,
		group: 4
	},
	{
		id: "text",
		label: "Type Tool",
		shortcut: "T",
		icon: zn,
		group: 4
	},
	{
		id: "eyedropper",
		label: "Eyedropper",
		shortcut: "I",
		icon: On,
		group: 5
	},
	{
		id: "hand",
		label: "Hand (Pan)",
		shortcut: "H",
		icon: _n,
		group: 5
	},
	{
		id: "zoom",
		label: "Zoom",
		shortcut: "Z",
		icon: Mn,
		group: 5
	}
];
function qn(e) {
	let t = 0;
	return /* @__PURE__ */ Q("aside", {
		className: "sd-toolrail",
		"aria-label": "Studio tools",
		children: [/* @__PURE__ */ Z("div", {
			className: "sd-toolrail-list",
			children: Kn.map((n) => {
				let r = n.icon, i = n.group !== t;
				t = n.group;
				let a = e.activeTool === n.id;
				return /* @__PURE__ */ Q("div", {
					className: "sd-tool-wrap",
					children: [i ? /* @__PURE__ */ Z("div", { className: "sd-tool-sep" }) : null, /* @__PURE__ */ Z("button", {
						type: "button",
						title: `${n.label} (${n.shortcut})`,
						"aria-label": n.label,
						"aria-pressed": a,
						onClick: () => e.onSelectTool(n.id),
						className: `sd-tool-btn ${a ? "is-active" : ""}`,
						children: /* @__PURE__ */ Z(r, { className: "sd-icon-sm" })
					})]
				}, n.id);
			})
		}), /* @__PURE__ */ Q("div", {
			className: "sd-swatch-stack",
			title: "Foreground / Background color (X swap, D reset)",
			children: [
				/* @__PURE__ */ Q("label", {
					className: "sd-swatch-bg",
					title: "Background color",
					children: [/* @__PURE__ */ Z("input", {
						type: "color",
						value: e.brush.secondaryColor,
						onChange: (t) => e.onChangeBrush({ secondaryColor: t.target.value })
					}), /* @__PURE__ */ Z("span", { style: { backgroundColor: e.brush.secondaryColor } })]
				}),
				/* @__PURE__ */ Q("label", {
					className: "sd-swatch-fg",
					title: "Foreground color",
					children: [/* @__PURE__ */ Z("input", {
						type: "color",
						value: e.brush.color,
						onChange: (t) => e.onChangeBrush({ color: t.target.value })
					}), /* @__PURE__ */ Z("span", { style: { backgroundColor: e.brush.color } })]
				}),
				/* @__PURE__ */ Z("button", {
					type: "button",
					className: "sd-swatch-swap",
					title: "Swap colors (X)",
					onClick: () => e.onChangeBrush({
						color: e.brush.secondaryColor,
						secondaryColor: e.brush.color
					}),
					children: "⇄"
				})
			]
		})]
	});
}
// src/ui/TopContextBar.tsx
function Jn(e) {
	let t = e.activeTool === "brush" || e.activeTool === "eraser" || e.activeTool === "clone-stamp" || e.activeTool === "spot-heal" || e.activeTool === "blur";
	return /* @__PURE__ */ Q("header", {
		className: `sd-topbar${typeof window < "u" && new URLSearchParams(window.location.search).has("standalone") ? " is-standalone" : ""}`,
		children: [
			/* @__PURE__ */ Q("div", {
				className: "sd-topbar-group",
				children: [
					/* @__PURE__ */ Q("div", {
						className: "sd-project-picker",
						children: [/* @__PURE__ */ Z(hn, { className: "sd-icon-xs sd-muted" }), /* @__PURE__ */ Q("select", {
							"aria-label": "Open project",
							value: e.doc.id,
							onChange: (t) => e.onSelectProject(t.target.value),
							className: "sd-select sd-select-project",
							children: [e.projects.some((t) => t.id === e.doc.id) ? null : /* @__PURE__ */ Z("option", {
								value: e.doc.id,
								children: e.doc.title
							}), e.projects.map((e) => /* @__PURE__ */ Q("option", {
								value: e.id,
								children: [
									e.title,
									" (",
									e.width,
									"×",
									e.height,
									")"
								]
							}, e.id))]
						})]
					}),
					/* @__PURE__ */ Z("input", {
						type: "text",
						"aria-label": "Project title",
						value: e.doc.title,
						onChange: (t) => e.onRenameTitle(t.target.value),
						className: "sd-title-input",
						placeholder: "Untitled Canvas"
					}),
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: "sd-btn",
						onClick: e.onNewProject,
						title: "New canvas (N)",
						children: [/* @__PURE__ */ Z(fn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: "New" })]
					}),
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: "sd-btn",
						onClick: e.onImportFiles,
						title: "Import PNG, JPEG, WebP, SVG, or PSD",
						children: [/* @__PURE__ */ Z(vn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: "Import" })]
					}),
					/* @__PURE__ */ Z("div", { className: "sd-vsep" }),
					/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						disabled: !e.canUndo,
						onClick: e.onUndo,
						title: "Undo (Ctrl/Cmd+Z)",
						children: /* @__PURE__ */ Z(Bn, { className: "sd-icon-xs" })
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						disabled: !e.canRedo,
						onClick: e.onRedo,
						title: "Redo (Ctrl/Cmd+Shift+Z)",
						children: /* @__PURE__ */ Z(An, { className: "sd-icon-xs" })
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				className: "sd-topbar-context",
				children: [
					e.activeTool === "move" ? /* @__PURE__ */ Q(gt, { children: [
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onAlign("left"),
							title: "Align Left",
							children: /* @__PURE__ */ Z(nn, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onAlign("center-x"),
							title: "Align Horizontal Center",
							children: /* @__PURE__ */ Z(Zt, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onAlign("right"),
							title: "Align Right",
							children: /* @__PURE__ */ Z(en, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onAlign("top"),
							title: "Align Top",
							children: /* @__PURE__ */ Z(tn, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onAlign("center-y"),
							title: "Align Vertical Center",
							children: /* @__PURE__ */ Z(Qt, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onAlign("bottom"),
							title: "Align Bottom",
							children: /* @__PURE__ */ Z($t, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("div", { className: "sd-vsep" }),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onFlip("x"),
							title: "Flip Horizontal",
							children: /* @__PURE__ */ Z(pn, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-icon-btn",
							onClick: () => e.onFlip("y"),
							title: "Flip Vertical",
							children: /* @__PURE__ */ Z(mn, { className: "sd-icon-xs" })
						}),
						/* @__PURE__ */ Z("div", { className: "sd-vsep" }),
						/* @__PURE__ */ Q("button", {
							type: "button",
							className: "sd-btn",
							disabled: e.removingBg,
							onClick: e.onRemoveBackground,
							title: "Remove background from active raster layer",
							children: [/* @__PURE__ */ Z(jn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: e.removingBg ? "Removing…" : "Remove BG" })]
						})
					] }) : null,
					t ? /* @__PURE__ */ Q(gt, { children: [
						e.activeTool === "brush" ? /* @__PURE__ */ Q("select", {
							"aria-label": "Brush preset",
							className: "sd-select",
							value: e.brush.preset,
							onChange: (t) => e.onChangeBrush({ preset: t.target.value }),
							children: [
								/* @__PURE__ */ Z("option", {
									value: "airbrush",
									children: "Airbrush"
								}),
								/* @__PURE__ */ Z("option", {
									value: "pen",
									children: "Pen (Ink)"
								}),
								/* @__PURE__ */ Z("option", {
									value: "pencil",
									children: "Pencil (Grain)"
								}),
								/* @__PURE__ */ Z("option", {
									value: "light",
									children: "Light (Dodge/Burn)"
								})
							]
						}) : null,
						/* @__PURE__ */ Q("label", {
							className: "sd-inline-field",
							children: [
								/* @__PURE__ */ Z("span", { children: "Size" }),
								/* @__PURE__ */ Z("input", {
									type: "range",
									min: 2,
									max: 240,
									value: e.brush.size,
									onChange: (t) => e.onChangeBrush({ size: Number(t.target.value) })
								}),
								/* @__PURE__ */ Q("span", {
									className: "sd-num",
									children: [e.brush.size, "px"]
								})
							]
						}),
						/* @__PURE__ */ Q("label", {
							className: "sd-inline-field",
							children: [
								/* @__PURE__ */ Z("span", { children: "Hardness" }),
								/* @__PURE__ */ Z("input", {
									type: "range",
									min: 0,
									max: 100,
									value: Math.round(e.brush.hardness * 100),
									onChange: (t) => e.onChangeBrush({ hardness: Number(t.target.value) / 100 })
								}),
								/* @__PURE__ */ Q("span", {
									className: "sd-num",
									children: [Math.round(e.brush.hardness * 100), "%"]
								})
							]
						}),
						/* @__PURE__ */ Q("label", {
							className: "sd-inline-field",
							children: [
								/* @__PURE__ */ Z("span", { children: "Opacity" }),
								/* @__PURE__ */ Z("input", {
									type: "range",
									min: 5,
									max: 100,
									value: Math.round(e.brush.opacity * 100),
									onChange: (t) => e.onChangeBrush({ opacity: Number(t.target.value) / 100 })
								}),
								/* @__PURE__ */ Q("span", {
									className: "sd-num",
									children: [Math.round(e.brush.opacity * 100), "%"]
								})
							]
						}),
						e.activeTool === "clone-stamp" ? /* @__PURE__ */ Z("span", {
							className: "sd-hint",
							children: "Alt+Click to set sample source"
						}) : null
					] }) : null,
					e.activeTool === "shape" ? /* @__PURE__ */ Z("div", {
						className: "sd-topbar-group",
						children: [
							["rectangle", "Rect"],
							["rounded-rect", "Rounded"],
							["ellipse", "Ellipse"],
							["polygon", "Polygon"],
							["line", "Line"]
						].map(([t, n]) => /* @__PURE__ */ Z("button", {
							type: "button",
							className: `sd-btn ${e.shapeKind === t ? "is-primary" : ""}`,
							onClick: () => e.onChangeShapeKind(t),
							children: n
						}, t))
					}) : null,
					e.activeTool === "magic-wand" ? /* @__PURE__ */ Q("label", {
						className: "sd-inline-field",
						children: [
							/* @__PURE__ */ Z("span", { children: "Tolerance" }),
							/* @__PURE__ */ Z("input", {
								type: "range",
								min: 1,
								max: 120,
								value: e.wandTolerance,
								onChange: (t) => e.onChangeWandTolerance(Number(t.target.value))
							}),
							/* @__PURE__ */ Z("span", {
								className: "sd-num",
								children: e.wandTolerance
							})
						]
					}) : null,
					e.hasSelection ? /* @__PURE__ */ Q(gt, { children: [
						/* @__PURE__ */ Z("div", { className: "sd-vsep" }),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-btn",
							onClick: e.onContentAwareFill,
							children: "Content-Aware Fill"
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-btn",
							onClick: e.onInvertSelection,
							children: "Invert"
						}),
						/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-btn",
							onClick: e.onClearSelection,
							children: "Deselect"
						})
					] }) : null,
					e.activeTool === "crop" && e.hasCropRect ? /* @__PURE__ */ Q("div", {
						className: "sd-topbar-group",
						children: [/* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-btn is-primary",
							onClick: e.onApplyCrop,
							children: "Apply Crop"
						}), /* @__PURE__ */ Z("button", {
							type: "button",
							className: "sd-btn",
							onClick: e.onCancelCrop,
							children: "Cancel"
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ Q("div", {
				className: "sd-topbar-group",
				children: [
					/* @__PURE__ */ Z("span", {
						className: "sd-save-pill",
						children: e.saving ? "Saving…" : "Saved"
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						onClick: () => e.onZoom(Math.max(.1, e.zoom / 1.25)),
						title: "Zoom out",
						children: /* @__PURE__ */ Z(Un, { className: "sd-icon-xs" })
					}),
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: "sd-zoom-btn",
						onClick: e.onZoomFit,
						title: "Fit to view (Cmd/Ctrl+0)",
						children: [Math.round(e.zoom * 100), "%"]
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						onClick: () => e.onZoom(Math.min(8, e.zoom * 1.25)),
						title: "Zoom in",
						children: /* @__PURE__ */ Z(Hn, { className: "sd-icon-xs" })
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						className: "sd-icon-btn",
						onClick: e.onToggleFullscreen,
						title: "Toggle fullscreen canvas (F)",
						children: e.fullscreen ? /* @__PURE__ */ Z(Tn, { className: "sd-icon-xs" }) : /* @__PURE__ */ Z(wn, { className: "sd-icon-xs" })
					}),
					/* @__PURE__ */ Q("button", {
						type: "button",
						className: "sd-btn is-primary",
						onClick: e.onOpenExport,
						children: [/* @__PURE__ */ Z(sn, { className: "sd-icon-xs" }), /* @__PURE__ */ Z("span", { children: "Export" })]
					})
				]
			})
		]
	});
}
// src/ui/DesignerStudio.tsx
var Yn = {
	preset: "airbrush",
	size: 28,
	hardness: .75,
	opacity: .9,
	smoothing: .35,
	color: "#ffffff",
	secondaryColor: "#000000"
}, Xn = {
	v: "move",
	m: "marquee-rect",
	l: "lasso",
	w: "magic-wand",
	c: "crop",
	b: "brush",
	e: "eraser",
	j: "spot-heal",
	s: "clone-stamp",
	r: "blur",
	g: "gradient",
	u: "shape",
	t: "text",
	i: "eyedropper",
	h: "hand",
	z: "zoom"
}, Zn = 1920, Qn = 64e4;
function $n(e) {
	return new Promise((t) => {
		let n = new Image();
		n.onload = () => t(n), n.onerror = () => t(null), n.src = e;
	});
}
function er(e, t, n) {
	try {
		let r = Math.max(1, Math.floor(t / 32)), i = Math.max(1, Math.floor(n / 32)), a = e.getImageData(0, 0, t, n).data;
		for (let e = 0; e < n; e += i) for (let n = 0; n < t; n += r) if (a[(e * t + n) * 4 + 3] < 250) return !0;
	} catch {
		return !1;
	}
	return !1;
}
async function tr(e) {
	let t = await $n(e);
	if (!t || !t.naturalWidth || !t.naturalHeight) return {
		dataUrl: e,
		width: 800,
		height: 600
	};
	let n = t.naturalWidth, r = t.naturalHeight, i = n > Zn || r > Zn;
	if (!i && e.length <= Qn) return {
		dataUrl: e,
		width: n,
		height: r
	};
	let a = i ? Math.min(Zn / n, Zn / r) : 1, o = document.createElement("canvas"), s = Math.max(16, Math.round(n * a)), c = Math.max(16, Math.round(r * a));
	o.width = s, o.height = c;
	let l = o.getContext("2d");
	if (!l) return {
		dataUrl: e,
		width: n,
		height: r
	};
	l.drawImage(t, 0, 0, s, c);
	let u = er(l, s, c), d = u ? o.toDataURL("image/webp", .9) : o.toDataURL("image/jpeg", .88);
	if (d.length > Qn) {
		for (let e of [
			.8,
			.72,
			.62
		]) if (d = u ? o.toDataURL("image/webp", e) : o.toDataURL("image/jpeg", e), d.length <= Qn) break;
	}
	for (; d.length > Qn && Math.max(s, c) > 640;) a *= .75, s = Math.max(16, Math.round(n * a)), c = Math.max(16, Math.round(r * a)), o.width = s, o.height = c, l.clearRect(0, 0, s, c), l.drawImage(t, 0, 0, s, c), d = u ? o.toDataURL("image/webp", .75) : o.toDataURL("image/jpeg", .78);
	return {
		dataUrl: d,
		width: s,
		height: c
	};
}
function nr(e) {
	return `${e.length}:${e.slice(0, 48)}:${e.slice(-32)}`;
}
var rr = /* @__PURE__ */ new Map(), ir = "sandbox.designer:lastProjectId:v1";
function ar() {
	try {
		return window.localStorage.getItem(ir);
	} catch {
		return null;
	}
}
function or(e) {
	try {
		window.localStorage.setItem(ir, e);
	} catch {}
}
var sr = null, cr = Promise.resolve();
function lr() {
	let [e, t] = a(() => sr ? sr.history : j(p({
		title: "Untitled Canvas",
		width: 1200,
		height: 800
	}))), o = e.present, s = i(o);
	s.current = o;
	let [c, l] = a([]), [u, d] = a(() => sr?.activeTool ?? "move"), [f, h] = a(Yn), [g, A] = a("rounded-rect"), [ee, P] = a(32), [F, re] = a(null), [ie, I] = a(() => sr?.zoom ?? .65), [ae, oe] = a(() => sr?.pan ?? {
		x: 0,
		y: 0
	}), [se, ce] = a(null), [le, ue] = a(null), [de, L] = a(!1), [fe, pe] = a(!1), [R, z] = a(!1), [me, ge] = a(!1), [_e, V] = a(!1), H = i(null), U = i(null), ve = i(!!sr), G = i(!!sr?.dirty);
	r(() => {
		sr = {
			history: e,
			activeTool: u,
			zoom: ie,
			pan: ae,
			dirty: G.current
		};
	}, [
		e,
		u,
		ie,
		ae
	]);
	let be = n((e) => {
		G.current = !0, t((t) => {
			let n = e(t.present);
			s.current = n;
			let r = M(t, n);
			return sr &&= {
				...sr,
				history: r,
				dirty: !0
			}, r;
		});
	}, []), q = n((e) => {
		G.current = !0, s.current = e, t((t) => {
			let n = M(t, e);
			return sr &&= {
				...sr,
				history: n,
				dirty: !0
			}, n;
		});
	}, []), xe = n((e) => {
		G.current = !0, s.current = e, t((t) => {
			let n = {
				...t,
				present: e
			};
			return sr &&= {
				...sr,
				history: n,
				dirty: !0
			}, n;
		});
	}, []), J = n(async (e) => {
		let t = Dt();
		if (!t?.http) return;
		G.current = !1, sr &&= {
			...sr,
			dirty: !1
		}, or(e.id), pe(!0);
		let n = async () => {
			try {
				let n = async (n, r, i) => {
					let a = `${e.id}:${n}:${r}:${nr(i)}`, o = rr.get(a);
					if (o) return o;
					let s = await t.http.fetch("/projects/asset", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({
							projectId: e.id,
							layerId: n,
							kind: r,
							dataUrl: i
						})
					}).catch(() => null);
					if (!s?.ok) return null;
					let c = await s.json().catch(() => null);
					return c?.ok && c.file ? (rr.set(a, c.file), c.file) : null;
				}, r = [];
				for (let t of e.layers) {
					let e = { ...t };
					if (typeof t.imageDataUrl == "string" && t.imageDataUrl.startsWith("data:image/")) {
						let r = await n(t.id, "image", t.imageDataUrl);
						r && (e.imageFile = r, delete e.imageDataUrl);
					}
					if (t.mask && typeof t.mask.imageDataUrl == "string" && t.mask.imageDataUrl.startsWith("data:image/")) {
						let r = { ...t.mask }, i = await n(t.id, "mask", t.mask.imageDataUrl);
						i && (r.imageFile = i, delete r.imageDataUrl), e.mask = r;
					}
					r.push(e);
				}
				let i = await t.http.fetch("/projects", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ project: {
						...e,
						layers: r
					} })
				});
				if (i.ok) {
					let e = await i.json().catch(() => null);
					Array.isArray(e?.projects) && (l(e.projects), jt());
				}
			} finally {
				pe(!1);
			}
		}, r = cr.then(n, n);
		cr = r, await r;
	}, []);
	r(() => {
		if (G.current) return U.current !== null && window.clearTimeout(U.current), U.current = window.setTimeout(() => {
			J(o);
		}, 500), () => {
			U.current !== null && (window.clearTimeout(U.current), U.current = null);
		};
	}, [o, J]), r(() => {
		let e = () => {
			G.current && (U.current !== null && (window.clearTimeout(U.current), U.current = null), J(s.current));
		}, t = () => {
			document.visibilityState === "hidden" && e();
		};
		return document.addEventListener("visibilitychange", t), window.addEventListener("beforeunload", e), () => {
			document.removeEventListener("visibilitychange", t), window.removeEventListener("beforeunload", e), e();
		};
	}, [J]);
	let Y = n(async (e) => {
		let n = Dt();
		if (!n?.http) return;
		await cr;
		let r = await n.http.fetch(`/project?id=${encodeURIComponent(e)}`).catch(() => null);
		if (!r?.ok) return;
		let i = await r.json().catch(() => null);
		if (i?.project) {
			G.current = !1, s.current = i.project, or(i.project.id);
			let e = j(i.project);
			t(e), sr = {
				history: e,
				activeTool: sr?.activeTool ?? "move",
				zoom: sr?.zoom ?? .65,
				pan: {
					x: 0,
					y: 0
				},
				dirty: !1
			}, ce(null), ue(null), re(null), oe({
				x: 0,
				y: 0
			});
		}
	}, []), Se = n(async (e, t) => {
		let { dataUrl: n, width: r, height: i } = await tr(t);
		be((t) => {
			let a = t.layers.filter((e) => e.kind === "raster").length, o = a === 0 ? .9 : .72, s = Math.min(1, t.width * o / Math.max(1, r), t.height * o / Math.max(1, i)), c = Math.max(16, Math.round(r * s)), l = Math.max(16, Math.round(i * s)), u = Math.round((t.width - c) / 2), d = Math.round((t.height - l) / 2), f = a % 6 * 32, p = Math.max(0, Math.min(Math.max(0, t.width - c), u + f)), m = Math.max(0, Math.min(Math.max(0, t.height - l), d + f));
			return v(t, x(t, {
				name: e,
				imageDataUrl: n,
				width: c,
				height: l,
				x: p,
				y: m
			}));
		});
	}, [be]);
	r(() => {
		let e = !1;
		return (async () => {
			await cr;
			let t = Dt();
			if (t?.http) {
				let n = await t.http.fetch("/projects").catch(() => null);
				if (n?.ok && !e) {
					let e = await n.json().catch(() => null), t = Array.isArray(e?.projects) ? e.projects : [];
					l(t);
					let r = kt();
					if (r && t.some((e) => e.id === r)) await Y(r);
					else if (!sr) {
						let e = ar(), n = e && t.some((t) => t.id === e) ? e : t[0]?.id ?? null;
						n && await Y(n);
					}
				}
			}
			if (!e) {
				ve.current = !0;
				let e = Pt();
				e && await Se(e.title, e.dataUrl);
			}
		})(), () => {
			e = !0;
		};
	}, [Y, Se]), r(() => {
		let e = At((e) => void Y(e)), t = Ft((e) => void Se(e.title, e.dataUrl));
		return () => {
			e(), t();
		};
	}, [Y, Se]), r(() => {
		let e = [
			It("get-project", async () => {
				let e = s.current;
				return {
					ok: !0,
					project: {
						id: e.id,
						title: e.title,
						width: e.width,
						height: e.height,
						activeLayerId: e.activeLayerId,
						layers: e.layers.map((e) => ({
							id: e.id,
							name: e.name,
							kind: e.kind,
							visible: e.visible,
							opacity: e.opacity,
							blendMode: e.blendMode,
							transform: e.transform,
							hasMask: !!e.mask?.enabled
						}))
					}
				};
			}),
			It("new-project", async (e) => {
				let n = p(e ?? {});
				return t(j(n)), await J(n), {
					ok: !0,
					id: n.id,
					title: n.title,
					width: n.width,
					height: n.height
				};
			}),
			It("add-text", async (e) => {
				let t = e ?? {}, n = y(s.current, t);
				return q(v(s.current, n)), {
					ok: !0,
					layerId: n.id,
					name: n.name
				};
			}),
			It("add-shape", async (e) => {
				let t = e ?? {}, n = b(s.current, t.shape ?? "rounded-rect", t);
				return q(v(s.current, n)), {
					ok: !0,
					layerId: n.id,
					name: n.name
				};
			}),
			It("add-adjustment", async (e) => {
				let t = e ?? {}, n = S(s.current, t.kind ?? "exposure", t);
				return q(v(s.current, n)), {
					ok: !0,
					layerId: n.id,
					name: n.name
				};
			}),
			It("add-filter", async (e) => {
				let t = e ?? {}, n = C(s.current, t.kind ?? "gaussian-blur", t);
				return q(v(s.current, n)), {
					ok: !0,
					layerId: n.id,
					name: n.name
				};
			}),
			It("set-blend-mode", async (e) => {
				let t = e ?? {}, n = t.layerId ?? s.current.activeLayerId;
				if (!n) return {
					ok: !1,
					error: "No active layer"
				};
				let r = s.current;
				return t.blendMode && (r = N(r, n, t.blendMode)), typeof t.opacity == "number" && (r = _(r, n, (e) => ({
					...e,
					opacity: Math.max(0, Math.min(1, t.opacity))
				}))), q(r), {
					ok: !0,
					layerId: n
				};
			}),
			It("export-png", async (e) => {
				let t = e ?? {}, n = await ye(s.current, {
					format: "png",
					quality: 1,
					scale: t.scale ?? 1
				});
				return {
					ok: !0,
					width: n.width,
					height: n.height,
					bytes: n.blob.size,
					dataUrl: n.dataUrl
				};
			})
		];
		return () => {
			for (let t of e) t();
		};
	}, [q, J]), r(() => {
		let e = (e) => {
			let n = e.target;
			if (n && (n.tagName === "INPUT" || n.tagName === "TEXTAREA" || n.tagName === "SELECT")) return;
			let r = e.metaKey || e.ctrlKey, i = e.key.toLowerCase();
			if (r && i === "z" && !e.shiftKey) e.preventDefault(), t((e) => te(e));
			else if (r && i === "z" && e.shiftKey || r && i === "y") e.preventDefault(), t((e) => ne(e));
			else if (r && i === "0") e.preventDefault(), I(.65), oe({
				x: 0,
				y: 0
			});
			else if (r && i === "d") e.preventDefault(), ce(null);
			else if (!r && !e.altKey) {
				if (i === "f") {
					e.preventDefault(), L((e) => !e);
					return;
				}
				if (i === "escape" && de) {
					L(!1);
					return;
				}
				if (i === "d") {
					h((e) => ({
						...e,
						color: "#ffffff",
						secondaryColor: "#000000"
					}));
					return;
				}
				if (i === "x") {
					h((e) => ({
						...e,
						color: e.secondaryColor,
						secondaryColor: e.color
					}));
					return;
				}
				if (i === "[") {
					h((e) => ({
						...e,
						size: Math.max(2, e.size - 6)
					}));
					return;
				}
				if (i === "]") {
					h((e) => ({
						...e,
						size: Math.min(240, e.size + 6)
					}));
					return;
				}
				if (i === "backspace" || i === "delete") {
					let t = m(s.current);
					t && s.current.layers.length > 1 && (e.preventDefault(), q(T(s.current, t.id)));
					return;
				}
				let t = Xn[i];
				t && d(t);
			}
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [q, de]), r(() => {
		let e = (e) => {
			let t = e.target;
			if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
			let n = e.clipboardData?.items;
			if (!n) return;
			let r = [];
			for (let e of Array.from(n)) if (e.kind === "file" && e.type.startsWith("image/")) {
				let t = e.getAsFile();
				t && r.push(t);
			}
			r.length !== 0 && (e.preventDefault(), (async () => {
				for (let [e, t] of r.entries()) {
					let n = await new Promise((e, n) => {
						let r = new FileReader();
						r.onload = () => e(String(r.result ?? "")), r.onerror = () => n(r.error), r.readAsDataURL(t);
					}), r = t.name && t.name !== "image.png" ? t.name.replace(/\.[^.]+$/, "") : `Pasted Image ${e + 1}`;
					await Se(r, n);
				}
			})());
		};
		return window.addEventListener("paste", e), () => window.removeEventListener("paste", e);
	}, [Se]);
	let Ce = async (e) => {
		for (let n of Array.from(e)) if (n.name.toLowerCase().endsWith(".psd")) {
			let e = pt(await n.arrayBuffer(), n.name);
			t(j(e)), oe({
				x: 0,
				y: 0
			}), await J(e);
		} else if (n.type.startsWith("image/")) {
			let e = await new Promise((e, t) => {
				let r = new FileReader();
				r.onload = () => e(String(r.result ?? "")), r.onerror = () => t(r.error), r.readAsDataURL(n);
			});
			await Se(n.name.replace(/\.[^.]+$/, ""), e);
		}
	}, we = () => {
		let e = s.current;
		if (F) {
			let t = e.layers.find((e) => e.id === F);
			if (t?.mask) return {
				layerId: t.id,
				dataUrl: t.mask.imageDataUrl,
				width: e.width,
				height: e.height,
				offsetX: 0,
				offsetY: 0,
				isMask: !0
			};
		}
		let t = m(e);
		if (t && t.kind === "raster" && !t.locked) return {
			layerId: t.id,
			dataUrl: t.imageDataUrl,
			width: t.transform.width,
			height: t.transform.height,
			offsetX: t.transform.x,
			offsetY: t.transform.y,
			isMask: !1
		};
		let n = x(e, {
			name: "Paint Layer",
			width: e.width,
			height: e.height,
			x: 0,
			y: 0
		}), r = v(e, n);
		return q(r), {
			layerId: n.id,
			dataUrl: void 0,
			width: e.width,
			height: e.height,
			offsetX: 0,
			offsetY: 0,
			isMask: !1
		};
	}, X = async () => {
		let e = m(o);
		if (e && e.kind === "raster" && e.imageDataUrl) {
			z(!0);
			try {
				let t = await K(e.imageDataUrl, e.transform.width, e.transform.height);
				q(_(o, e.id, (e) => ({
					...e,
					imageDataUrl: t
				})));
			} finally {
				z(!1);
			}
		}
	}, Te = async () => {
		if (!se) return;
		let e = m(o);
		if (!e || e.kind !== "raster" || !e.imageDataUrl) return;
		let t = await he(e.imageDataUrl, e.transform.width, e.transform.height);
		W(t, {
			...se,
			bounds: {
				x: se.bounds.x - e.transform.x,
				y: se.bounds.y - e.transform.y,
				width: se.bounds.width,
				height: se.bounds.height
			}
		}), q(_(o, e.id, (e) => ({
			...e,
			imageDataUrl: t.canvas.toDataURL("image/png")
		})));
	};
	return /* @__PURE__ */ Q("div", {
		className: `sd-root ${de ? "is-fullscreen" : ""}`,
		children: [
			/* @__PURE__ */ Z("input", {
				ref: H,
				type: "file",
				accept: "image/*,.psd",
				multiple: !0,
				style: { display: "none" },
				onChange: (e) => {
					let t = e.target.files ? Array.from(e.target.files) : [];
					e.target.value = "", t.length > 0 && Ce(t);
				}
			}),
			de ? null : /* @__PURE__ */ Z(Jn, {
				doc: o,
				projects: c,
				activeTool: u,
				brush: f,
				shapeKind: g,
				wandTolerance: ee,
				zoom: ie,
				canUndo: e.past.length > 0,
				canRedo: e.future.length > 0,
				fullscreen: de,
				saving: fe,
				hasCropRect: le !== null,
				hasSelection: se !== null,
				onSelectProject: (e) => void Y(e),
				onRenameTitle: (e) => xe({
					...o,
					title: e
				}),
				onNewProject: () => ge(!0),
				onImportFiles: () => H.current?.click(),
				onUndo: () => t((e) => te(e)),
				onRedo: () => t((e) => ne(e)),
				onChangeBrush: (e) => h((t) => ({
					...t,
					...e
				})),
				onChangeShapeKind: A,
				onChangeWandTolerance: P,
				onAlign: (e) => {
					o.activeLayerId && q(O(o, o.activeLayerId, e));
				},
				onFlip: (e) => {
					o.activeLayerId && q(_(o, o.activeLayerId, (t) => ({
						...t,
						transform: {
							...t.transform,
							flipX: e === "x" ? !t.transform.flipX : t.transform.flipX,
							flipY: e === "y" ? !t.transform.flipY : t.transform.flipY
						}
					})));
				},
				onApplyCrop: () => {
					le && le.width >= 16 && le.height >= 16 && q(k(o, le)), ue(null), d("move");
				},
				onCancelCrop: () => {
					ue(null), d("move");
				},
				onClearSelection: () => ce(null),
				onInvertSelection: () => {
					se && ce({
						kind: "rect",
						bounds: {
							x: 0,
							y: 0,
							width: o.width,
							height: o.height
						},
						feather: 0
					});
				},
				onContentAwareFill: () => void Te(),
				onRemoveBackground: () => void X(),
				removingBg: R,
				onZoom: I,
				onZoomFit: () => {
					I(.65), oe({
						x: 0,
						y: 0
					});
				},
				onToggleFullscreen: () => L((e) => !e),
				onOpenExport: () => V(!0)
			}),
			/* @__PURE__ */ Q("div", {
				className: "sd-main",
				children: [
					de ? null : /* @__PURE__ */ Z(qn, {
						activeTool: u,
						onSelectTool: d,
						brush: f,
						onChangeBrush: (e) => h((t) => ({
							...t,
							...e
						}))
					}),
					/* @__PURE__ */ Z(_t, {
						doc: o,
						activeTool: u,
						brush: f,
						shapeKind: g,
						wandTolerance: ee,
						editingMaskLayerId: F,
						zoom: ie,
						pan: ae,
						selection: se,
						cropRect: le,
						onPanChange: oe,
						onZoomChange: I,
						onSelectLayer: (e) => xe({
							...o,
							activeLayerId: e,
							selectedLayerIds: [e]
						}),
						onTransformLayerLive: (e, t) => xe(_(o, e, (e) => ({
							...e,
							transform: {
								...e.transform,
								...t
							}
						}))),
						onCommitDocument: q,
						onCommitRasterData: (e, t, n) => {
							xe(_(s.current, e, (e) => n ? {
								...e,
								mask: {
									enabled: !0,
									inverted: e.mask?.inverted ?? !1,
									linked: e.mask?.linked ?? !0,
									feather: e.mask?.feather ?? 0,
									imageDataUrl: t
								}
							} : {
								...e,
								imageDataUrl: t
							}));
						},
						onEnsurePaintableLayer: we,
						onCreateShapeAt: (e) => {
							let t = b(o, g, {
								...e,
								fill: f.color
							});
							q(v(o, t)), d("move");
						},
						onCreateTextAt: (e, t) => {
							let n = y(o, {
								x: e,
								y: t,
								color: f.color
							});
							q(v(o, n)), d("move");
						},
						onUpdateText: (e, t) => xe(_(o, e, (e) => ({
							...e,
							name: t.trim().slice(0, 24) || "Text Layer",
							text: e.text ? {
								...e.text,
								text: t
							} : e.text
						}))),
						onPickColor: (e) => h((t) => ({
							...t,
							color: e
						})),
						onSelectionChange: ce,
						onCropRectChange: ue,
						onDropFiles: (e) => void Ce(e)
					}),
					de ? null : /* @__PURE__ */ Z(Wn, {
						doc: o,
						editingMaskLayerId: F,
						onSelectLayer: (e) => xe({
							...o,
							activeLayerId: e,
							selectedLayerIds: [e]
						}),
						onToggleVisible: (e) => q(_(o, e, (e) => ({
							...e,
							visible: !e.visible
						}))),
						onToggleLock: (e) => q(_(o, e, (e) => ({
							...e,
							locked: !e.locked
						}))),
						onRenameLayer: (e, t) => xe(_(o, e, (e) => ({
							...e,
							name: t
						}))),
						onChangeOpacity: (e, t) => xe(_(o, e, (e) => ({
							...e,
							opacity: t
						}))),
						onChangeBlendMode: (e, t) => q(N(o, e, t)),
						onToggleClippingMask: (e) => q(_(o, e, (e) => ({
							...e,
							clippingMask: !e.clippingMask
						}))),
						onAddLayer: (e) => {
							let t = e === "group" ? w(o) : e === "text" ? y(o, { color: f.color }) : e === "shape" ? b(o, g, { fill: f.color }) : x(o, { name: "Pixel Layer" });
							q(v(o, t));
						},
						onAddAdjustment: (e) => q(v(o, S(o, e))),
						onAddFilter: (e) => q(v(o, C(o, e))),
						onAddOrToggleMask: (e) => {
							let t = o.layers.find((t) => t.id === e);
							if (t) {
								if (t.mask) q(_(o, e, (e) => ({
									...e,
									mask: e.mask ? {
										...e.mask,
										enabled: !e.mask.enabled
									} : e.mask
								})));
								else {
									let t = B(o.width, o.height, !0);
									q(_(o, e, (e) => ({
										...e,
										mask: {
											enabled: !0,
											inverted: !1,
											linked: !0,
											feather: 0,
											imageDataUrl: t
										}
									}))), re(e), d("brush");
								}
							}
						},
						onToggleEditMask: (e) => {
							re(e), e && d("brush");
						},
						onInvertMask: (e) => q(_(o, e, (e) => ({
							...e,
							mask: e.mask ? {
								...e.mask,
								inverted: !e.mask.inverted
							} : e.mask
						}))),
						onDuplicateLayer: (e) => q(E(o, e)),
						onDeleteLayer: (e) => q(T(o, e)),
						onReorderLayer: (e, t, n) => q(D(o, e, t, n)),
						onUpdateLayer: (e, t) => xe(_(o, e, t))
					})
				]
			}),
			/* @__PURE__ */ Z(Bt, {
				open: me,
				onClose: () => ge(!1),
				onCreate: (e) => {
					let n = p(e);
					t(j(n)), ce(null), ue(null), oe({
						x: 0,
						y: 0
					}), J(n);
				}
			}),
			/* @__PURE__ */ Z(vt, {
				open: _e,
				doc: o,
				onClose: () => V(!1)
			})
		]
	});
}
// src/ui.tsx
function ur(e) {
	let [t, n] = a([]);
	return r(() => {
		let t = !1, r = () => {
			e.sdk.http?.fetch("/projects").then((e) => e.ok ? e.json() : null).then((e) => {
				!t && Array.isArray(e?.projects) && n(e.projects);
			}).catch(() => void 0);
		};
		r();
		let i = Mt(r);
		return () => {
			t = !0, i();
		};
	}, [e.sdk]), /* @__PURE__ */ Q("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 8,
			padding: "2px 0 4px",
			color: "var(--sidebar-foreground, var(--foreground))"
		},
		children: [/* @__PURE__ */ Q("div", {
			style: {
				display: "flex",
				gap: 6
			},
			children: [/* @__PURE__ */ Z("button", {
				type: "button",
				onClick: () => {
					e.sdk.setWorkspaceMode("designer"), Lt("new-project", {
						title: "Untitled Canvas",
						width: 1920,
						height: 1080
					});
				},
				style: {
					flex: 1,
					height: 26,
					padding: "0 8px",
					borderRadius: 6,
					border: "1px solid var(--sidebar-border, var(--border))",
					background: "var(--sidebar-row-active, var(--accent))",
					color: "var(--sidebar-foreground, var(--foreground))",
					fontSize: 11.5,
					fontWeight: 500,
					cursor: "pointer"
				},
				children: "+ New Canvas"
			}), /* @__PURE__ */ Z("button", {
				type: "button",
				onClick: () => e.sdk.setWorkspaceMode("designer"),
				style: {
					height: 26,
					padding: "0 8px",
					borderRadius: 6,
					border: "1px solid var(--sidebar-border, var(--border))",
					background: "transparent",
					color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
					fontSize: 11.5,
					cursor: "pointer"
				},
				children: "Studio"
			})]
		}), /* @__PURE__ */ Q("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 2
			},
			children: [/* @__PURE__ */ Q("div", {
				style: {
					display: "flex",
					justifyContent: "space-between",
					padding: "2px 6px",
					fontSize: 10.5,
					fontWeight: 500,
					letterSpacing: "0.04em",
					textTransform: "uppercase",
					color: "var(--sidebar-muted-foreground, var(--muted-foreground))"
				},
				children: [/* @__PURE__ */ Z("span", { children: "Canvases" }), /* @__PURE__ */ Z("span", {
					style: { fontVariantNumeric: "tabular-nums" },
					children: t.length
				})]
			}), t.length === 0 ? /* @__PURE__ */ Z("div", {
				style: {
					padding: "6px 8px",
					fontSize: 12,
					color: "var(--sidebar-muted-foreground, var(--muted-foreground))"
				},
				children: "No saved canvases yet."
			}) : t.slice(0, 10).map((t) => /* @__PURE__ */ Q("button", {
				type: "button",
				onClick: () => {
					e.sdk.setWorkspaceMode("designer"), Ot(t.id);
				},
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					height: 28,
					width: "100%",
					padding: "0 8px",
					borderRadius: 6,
					border: "none",
					background: "transparent",
					color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
					fontSize: 12,
					textAlign: "left",
					cursor: "pointer"
				},
				children: [/* @__PURE__ */ Z("span", {
					style: {
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap",
						flex: 1
					},
					children: t.title || "Untitled"
				}), /* @__PURE__ */ Q("span", {
					style: {
						fontSize: 10.5,
						opacity: .65,
						fontVariantNumeric: "tabular-nums"
					},
					children: [
						t.width,
						"×",
						t.height
					]
				})]
			}, t.id))]
		})]
	});
}
var dr = {
	id: "sandbox.designer",
	activate(e) {
		Et(e);
		let t = [];
		return t.push(e.registerSlot({
			kind: "workspace-mode",
			id: "designer",
			label: "Designer",
			description: "GPU-accelerated photo compositing, layers, masks, adjustments, and graphic studio.",
			order: 25,
			providesSidebar: !0,
			render: () => null
		})), t.push(e.registerSlot({
			kind: "main-canvas",
			id: "designer",
			mode: "designer",
			label: "Designer",
			order: 25,
			render: () => /* @__PURE__ */ Z(lr, {})
		})), t.push(e.registerSlot({
			kind: "sidebar",
			id: "designer",
			label: "Design Studio",
			order: 10,
			render: () => /* @__PURE__ */ Z(ur, { sdk: e })
		})), t.push(e.registerSlot({
			kind: "home-card",
			id: "designer-launcher",
			label: "Designer",
			description: "Photo compositing, layers, masks, adjustments, and PSD studio.",
			order: 25,
			render: () => null
		})), e.registerSidebarProvider && t.push(e.registerSidebarProvider({
			workspaceModeId: "designer",
			listRecent: async () => {
				let t = await e.http?.fetch("/projects").catch(() => null);
				return t?.ok ? ((await t.json().catch(() => null))?.projects ?? []).map((e) => ({
					id: e.id,
					title: e.title,
					subtitle: `${e.width}×${e.height}`,
					...e.updatedAt ? { updatedAt: e.updatedAt } : {}
				})) : [];
			},
			openItem: (t) => {
				e.setWorkspaceMode("designer"), Ot(t);
			},
			subscribe: Mt
		})), e.registerArtifactAction && t.push(e.registerArtifactAction({
			id: "edit-in-designer",
			label: "Edit in Designer",
			targets: ["image"],
			run: async (t) => {
				let n = await t.readDataUrl();
				e.setWorkspaceMode("designer"), Nt({
					title: t.title || "Imported Image",
					dataUrl: n
				});
			}
		})), e.actions?.register && (t.push(e.actions.register({
			id: "open",
			title: "Open Designer",
			description: "Switch Sandbox to the Designer GPU compositing studio.",
			run: () => (e.setWorkspaceMode("designer"), {
				ok: !0,
				mode: "designer"
			})
		})), t.push(e.actions.register({
			id: "list-projects",
			title: "List Designer Projects",
			description: "Return saved Designer (.comp) projects.",
			readOnly: !0,
			run: async () => {
				let t = await e.http?.fetch("/projects");
				return t?.ok ? await t.json() : {
					ok: !1,
					projects: []
				};
			}
		})), t.push(e.actions.register({
			id: "get-project",
			title: "Inspect Active Project",
			description: "Read canvas dimensions, active layer, and full layer stack of the open Designer project.",
			readOnly: !0,
			run: (e) => Lt("get-project", e)
		})), t.push(e.actions.register({
			id: "new-project",
			title: "Create New Canvas",
			description: "Create a new layered Designer (.comp) canvas with title, width, height, and backgroundColor.",
			inputSchema: {
				type: "object",
				properties: {
					title: { type: "string" },
					width: { type: "number" },
					height: { type: "number" },
					backgroundColor: { type: "string" }
				}
			},
			run: (t) => (e.setWorkspaceMode("designer"), Lt("new-project", t))
		})), t.push(e.actions.register({
			id: "add-text",
			title: "Add Text Layer",
			description: "Add a typography layer to the active Designer canvas.",
			inputSchema: {
				type: "object",
				properties: {
					text: { type: "string" },
					fontSize: { type: "number" },
					color: { type: "string" },
					x: { type: "number" },
					y: { type: "number" }
				},
				required: ["text"]
			},
			run: (e) => Lt("add-text", e)
		})), t.push(e.actions.register({
			id: "add-shape",
			title: "Add Shape Layer",
			description: "Add a vector shape layer (rectangle, rounded-rect, ellipse, polygon, line).",
			inputSchema: {
				type: "object",
				properties: {
					shape: { type: "string" },
					fill: { type: "string" },
					x: { type: "number" },
					y: { type: "number" },
					width: { type: "number" },
					height: { type: "number" }
				}
			},
			run: (e) => Lt("add-shape", e)
		})), t.push(e.actions.register({
			id: "add-adjustment",
			title: "Add Adjustment Layer",
			description: "Add a live GPU adjustment layer (exposure, hue-saturation, levels, curves, color-balance, black-white, gradient-map, invert).",
			inputSchema: {
				type: "object",
				properties: {
					kind: { type: "string" },
					exposure: { type: "number" },
					contrast: { type: "number" },
					saturation: { type: "number" },
					hue: { type: "number" }
				},
				required: ["kind"]
			},
			run: (e) => Lt("add-adjustment", e)
		})), t.push(e.actions.register({
			id: "add-filter",
			title: "Add Filter Layer",
			description: "Add a live GPU filter layer (gaussian-blur, motion-blur, sharpen, grain, vignette, bloom, rgb-split).",
			inputSchema: {
				type: "object",
				properties: {
					kind: { type: "string" },
					radius: { type: "number" },
					amount: { type: "number" }
				},
				required: ["kind"]
			},
			run: (e) => Lt("add-filter", e)
		})), t.push(e.actions.register({
			id: "set-blend-mode",
			title: "Set Layer Blend Mode & Opacity",
			description: "Change the blend mode or opacity of the active or specified layer.",
			inputSchema: {
				type: "object",
				properties: {
					layerId: { type: "string" },
					blendMode: { type: "string" },
					opacity: { type: "number" }
				}
			},
			run: (e) => Lt("set-blend-mode", e)
		})), t.push(e.actions.register({
			id: "export-png",
			title: "Export Composite PNG",
			description: "Render the full-resolution composite canvas as a PNG data URL.",
			readOnly: !0,
			inputSchema: {
				type: "object",
				properties: { scale: { type: "number" } }
			},
			run: (e) => Lt("export-png", e)
		}))), () => {
			for (let e of t) e();
			Et(null);
		};
	}
};
export { dr as default };
