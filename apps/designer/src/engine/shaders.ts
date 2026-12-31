export const VERTEX_SHADER_SOURCE = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;

out vec2 v_uv;

void main() {
  v_uv = a_uv;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const LAYER_QUAD_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;

uniform vec2 u_canvasSize;
uniform vec2 u_layerPos;
uniform vec2 u_layerSize;
uniform float u_rotation;
uniform vec2 u_flip;

out vec2 v_layerUv;
out vec2 v_canvasUv;

void main() {
  // a_pos is in [0, 1] x [0, 1]
  vec2 local = (a_pos - 0.5) * u_layerSize;
  float c = cos(u_rotation);
  float s = sin(u_rotation);
  vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 center = u_layerPos + u_layerSize * 0.5;
  vec2 canvasPx = center + rotated;

  vec2 uv = canvasPx / u_canvasSize;
  vec2 clip = vec2(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);

  vec2 luv = a_uv;
  if (u_flip.x < 0.0) luv.x = 1.0 - luv.x;
  if (u_flip.y < 0.0) luv.y = 1.0 - luv.y;
  v_layerUv = luv;
  v_canvasUv = vec2(uv.x, 1.0 - uv.y);
}
`;

export const BLEND_MODES_GLSL = `
float lum(vec3 c) {
  return dot(c, vec3(0.3, 0.59, 0.11));
}

vec3 clipColor(vec3 c) {
  float l = lum(c);
  float n = min(min(c.r, c.g), c.b);
  float x = max(max(c.r, c.g), c.b);
  if (n < 0.0) c = l + ((c - l) * l) / max(l - n, 0.0001);
  if (x > 1.0) c = l + ((c - l) * (1.0 - l)) / max(x - l, 0.0001);
  return c;
}

vec3 setLum(vec3 c, float l) {
  float d = l - lum(c);
  return clipColor(c + d);
}

float sat(vec3 c) {
  return max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);
}

vec3 setSat(vec3 c, float s) {
  float cmin = min(min(c.r, c.g), c.b);
  float cmax = max(max(c.r, c.g), c.b);
  if (cmax > cmin) {
    return (c - cmin) * (s / (cmax - cmin));
  }
  return vec3(0.0);
}

float blendOverlayC(float b, float s) {
  return b < 0.5 ? (2.0 * b * s) : (1.0 - 2.0 * (1.0 - b) * (1.0 - s));
}

float blendSoftLightC(float b, float s) {
  if (s <= 0.5) {
    return b - (1.0 - 2.0 * s) * b * (1.0 - b);
  }
  float d = b <= 0.25 ? ((16.0 * b - 12.0) * b + 4.0) * b : sqrt(b);
  return b + (2.0 * s - 1.0) * (d - b);
}

float blendColorDodgeC(float b, float s) {
  return b <= 0.0 ? 0.0 : (s >= 1.0 ? 1.0 : min(1.0, b / max(1.0 - s, 0.0001)));
}

float blendColorBurnC(float b, float s) {
  return b >= 1.0 ? 1.0 : (s <= 0.0 ? 0.0 : 1.0 - min(1.0, (1.0 - b) / max(s, 0.0001)));
}

float blendVividLightC(float b, float s) {
  return s <= 0.5 ? blendColorBurnC(b, 2.0 * s) : blendColorDodgeC(b, 2.0 * (s - 0.5));
}

float blendPinLightC(float b, float s) {
  return s <= 0.5 ? min(b, 2.0 * s) : max(b, 2.0 * s - 1.0);
}

vec3 applyBlend(vec3 b, vec3 s, int mode) {
  if (mode == 0) return s; // normal
  if (mode == 1) return min(b, s); // darken
  if (mode == 2) return b * s; // multiply
  if (mode == 3) return vec3(blendColorBurnC(b.r, s.r), blendColorBurnC(b.g, s.g), blendColorBurnC(b.b, s.b)); // color-burn
  if (mode == 4) return max(b + s - 1.0, 0.0); // linear-burn
  if (mode == 5) return max(b, s); // lighten
  if (mode == 6) return 1.0 - (1.0 - b) * (1.0 - s); // screen
  if (mode == 7) return vec3(blendColorDodgeC(b.r, s.r), blendColorDodgeC(b.g, s.g), blendColorDodgeC(b.b, s.b)); // color-dodge
  if (mode == 8) return min(b + s, 1.0); // linear-dodge
  if (mode == 9) return vec3(blendOverlayC(b.r, s.r), blendOverlayC(b.g, s.g), blendOverlayC(b.b, s.b)); // overlay
  if (mode == 10) return vec3(blendSoftLightC(b.r, s.r), blendSoftLightC(b.g, s.g), blendSoftLightC(b.b, s.b)); // soft-light
  if (mode == 11) return vec3(blendOverlayC(s.r, b.r), blendOverlayC(s.g, b.g), blendOverlayC(s.b, b.b)); // hard-light
  if (mode == 12) return vec3(blendVividLightC(b.r, s.r), blendVividLightC(b.g, s.g), blendVividLightC(b.b, s.b)); // vivid-light
  if (mode == 13) return clamp(b + 2.0 * s - 1.0, 0.0, 1.0); // linear-light
  if (mode == 14) return vec3(blendPinLightC(b.r, s.r), blendPinLightC(b.g, s.g), blendPinLightC(b.b, s.b)); // pin-light
  if (mode == 15) return abs(b - s); // difference
  if (mode == 16) return b + s - 2.0 * b * s; // exclusion
  if (mode == 17) return max(b - s, 0.0); // subtract
  if (mode == 18) return min(b / max(s, vec3(0.0001)), 1.0); // divide
  if (mode == 19) return setLum(setSat(s, sat(b)), lum(b)); // hue
  if (mode == 20) return setLum(setSat(b, sat(s)), lum(b)); // saturation
  if (mode == 21) return setLum(s, lum(b)); // color
  if (mode == 22) return setLum(b, lum(s)); // luminosity
  return s;
}
`;

export const COMPOSITE_LAYER_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_layerUv;
in vec2 v_canvasUv;

uniform sampler2D u_backdrop;
uniform sampler2D u_layerTex;
uniform sampler2D u_maskTex;
uniform sampler2D u_clipTex;
uniform int u_hasMask;
uniform int u_maskInverted;
uniform int u_hasClip;
uniform int u_blendMode;
uniform float u_opacity;
uniform int u_hasColorOverlay;
uniform vec4 u_colorOverlay;

out vec4 outColor;

${BLEND_MODES_GLSL}

void main() {
  vec4 dst = texture(u_backdrop, v_canvasUv);
  vec4 src = texture(u_layerTex, v_layerUv);

  if (u_hasColorOverlay == 1 && src.a > 0.0001) {
    vec3 srcStraight = src.rgb / src.a;
    vec3 overlaid = mix(srcStraight, u_colorOverlay.rgb, u_colorOverlay.a);
    src.rgb = overlaid * src.a;
  }

  float maskFactor = 1.0;
  if (u_hasMask == 1) {
    vec4 m = texture(u_maskTex, v_canvasUv);
    float mVal = lum(m.rgb);
    maskFactor = u_maskInverted == 1 ? (1.0 - mVal) : mVal;
  }

  float clipFactor = 1.0;
  if (u_hasClip == 1) {
    clipFactor = texture(u_clipTex, v_canvasUv).a;
  }

  float sa = clamp(src.a * u_opacity * maskFactor * clipFactor, 0.0, 1.0);
  if (sa <= 0.0001) {
    outColor = dst;
    return;
  }

  vec3 sRgb = src.a > 0.0001 ? clamp(src.rgb / src.a, 0.0, 1.0) : vec3(0.0);
  vec3 dRgb = dst.a > 0.0001 ? clamp(dst.rgb / dst.a, 0.0, 1.0) : vec3(0.0);

  vec3 blended = applyBlend(dRgb, sRgb, u_blendMode);
  // Porter-Duff source-over with separable/non-separable blend
  float outA = sa + dst.a * (1.0 - sa);
  vec3 outPremul = sa * ((1.0 - dst.a) * sRgb + dst.a * blended) + dst.rgb * (1.0 - sa);
  outColor = vec4(outPremul, outA);
}
`;

export const ADJUSTMENT_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;

uniform sampler2D u_backdrop;
uniform sampler2D u_maskTex;
uniform int u_hasMask;
uniform int u_maskInverted;
uniform float u_opacity;
uniform int u_kind; // 0=exposure, 1=hueSat, 2=levels, 3=curves, 4=colorBalance, 5=bw, 6=gradientMap, 7=invert
uniform vec4 u_p0;
uniform vec4 u_p1;
uniform vec4 u_c0;
uniform vec4 u_c1;
uniform float u_curveLut[5];

out vec4 outColor;

vec3 rgb2hsl(vec3 c) {
  float maxC = max(max(c.r, c.g), c.b);
  float minC = min(min(c.r, c.g), c.b);
  float l = (maxC + minC) * 0.5;
  float d = maxC - minC;
  float h = 0.0;
  float s = 0.0;
  if (d > 0.0001) {
    s = l > 0.5 ? d / max(2.0 - maxC - minC, 0.0001) : d / max(maxC + minC, 0.0001);
    if (maxC == c.r) h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
    else if (maxC == c.g) h = (c.b - c.r) / d + 2.0;
    else h = (c.r - c.g) / d + 4.0;
    h /= 6.0;
  }
  return vec3(h, s, l);
}

float hue2rgb(float p, float q, float t) {
  if (t < 0.0) t += 1.0;
  if (t > 1.0) t -= 1.0;
  if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;
  return p;
}

vec3 hsl2rgb(vec3 hsl) {
  if (hsl.y <= 0.0001) return vec3(hsl.z);
  float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;
  float p = 2.0 * hsl.z - q;
  return vec3(
    hue2rgb(p, q, hsl.x + 1.0 / 3.0),
    hue2rgb(p, q, hsl.x),
    hue2rgb(p, q, hsl.x - 1.0 / 3.0)
  );
}

float sampleCurve(float x) {
  float scaled = clamp(x, 0.0, 1.0) * 4.0;
  int idx = int(floor(scaled));
  float f = fract(scaled);
  if (idx >= 4) return u_curveLut[4];
  return mix(u_curveLut[idx], u_curveLut[idx + 1], f);
}

void main() {
  vec4 dst = texture(u_backdrop, v_uv);
  if (dst.a <= 0.0001) {
    outColor = dst;
    return;
  }
  vec3 rgb = clamp(dst.rgb / dst.a, 0.0, 1.0);
  vec3 adj = rgb;

  if (u_kind == 0) {
    // Exposure, Contrast, Gamma
    adj = rgb * pow(2.0, u_p0.x);
    adj = (adj - 0.5) * (1.0 + u_p0.y) + 0.5;
    adj = pow(max(adj, 0.0), vec3(1.0 / max(u_p0.z, 0.05)));
  } else if (u_kind == 1) {
    // Hue / Saturation / Lightness
    vec3 hsl = rgb2hsl(rgb);
    hsl.x = fract(hsl.x + u_p0.x / 360.0);
    hsl.y = clamp(hsl.y * (1.0 + u_p0.y), 0.0, 1.0);
    hsl.z = clamp(hsl.z + u_p0.z * 0.5, 0.0, 1.0);
    adj = hsl2rgb(hsl);
  } else if (u_kind == 2) {
    // Levels
    float bp = u_p0.x;
    float wp = max(u_p0.z, bp + 0.004);
    float mid = max(u_p0.y, 0.1);
    vec3 norm = clamp((rgb - bp) / (wp - bp), 0.0, 1.0);
    norm = pow(norm, vec3(1.0 / mid));
    adj = mix(vec3(u_p1.x), vec3(u_p1.y), norm);
  } else if (u_kind == 3) {
    // Curves
    adj = vec3(sampleCurve(rgb.r), sampleCurve(rgb.g), sampleCurve(rgb.b));
  } else if (u_kind == 4) {
    // Color Balance
    adj = clamp(rgb + vec3(u_p0.x, u_p0.y, u_p0.z) * 0.35, 0.0, 1.0);
  } else if (u_kind == 5) {
    // Black & White
    float l = dot(rgb, vec3(0.299, 0.587, 0.114));
    adj = vec3(l);
  } else if (u_kind == 6) {
    // Gradient Map
    float l = dot(rgb, vec3(0.299, 0.587, 0.114));
    adj = mix(u_c0.rgb, u_c1.rgb, l);
  } else if (u_kind == 7) {
    // Invert
    adj = 1.0 - rgb;
  }

  float maskFactor = 1.0;
  if (u_hasMask == 1) {
    vec4 m = texture(u_maskTex, v_uv);
    float mv = dot(m.rgb, vec3(0.3, 0.59, 0.11));
    maskFactor = u_maskInverted == 1 ? (1.0 - mv) : mv;
  }

  vec3 finalRgb = mix(rgb, clamp(adj, 0.0, 1.0), clamp(u_opacity * maskFactor, 0.0, 1.0));
  outColor = vec4(finalRgb * dst.a, dst.a);
}
`;

export const FILTER_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;

uniform sampler2D u_backdrop;
uniform sampler2D u_maskTex;
uniform int u_hasMask;
uniform int u_maskInverted;
uniform vec2 u_texelSize;
uniform float u_opacity;
uniform int u_kind; // 0=gaussian, 1=motion, 2=sharpen, 3=grain, 4=vignette, 5=bloom, 6=rgbSplit
uniform vec4 u_params; // radius, angle, amount, threshold/softness

out vec4 outColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec4 orig = texture(u_backdrop, v_uv);
  vec4 res = orig;

  if (u_kind == 0) {
    // Separable-quality 9-tap circular Gaussian blur
    float r = max(u_params.x, 0.5);
    vec4 acc = orig * 0.22;
    float wSum = 0.22;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.78539816;
      vec2 d = vec2(cos(a), sin(a)) * u_texelSize;
      acc += texture(u_backdrop, v_uv + d * r * 0.5) * 0.06;
      acc += texture(u_backdrop, v_uv + d * r) * 0.0375;
      wSum += 0.0975;
    }
    res = acc / wSum;
  } else if (u_kind == 1) {
    // Motion blur
    float r = max(u_params.x, 1.0);
    float rad = radians(u_params.y);
    vec2 dir = vec2(cos(rad), sin(rad)) * u_texelSize * r;
    vec4 acc = vec4(0.0);
    for (int i = -4; i <= 4; i++) {
      acc += texture(u_backdrop, v_uv + dir * (float(i) / 4.0));
    }
    res = acc / 9.0;
  } else if (u_kind == 2) {
    // Unsharp mask sharpen
    float r = max(u_params.x, 1.0);
    float amt = u_params.z;
    vec4 blur = (
      texture(u_backdrop, v_uv + vec2(u_texelSize.x, 0.0) * r) +
      texture(u_backdrop, v_uv - vec2(u_texelSize.x, 0.0) * r) +
      texture(u_backdrop, v_uv + vec2(0.0, u_texelSize.y) * r) +
      texture(u_backdrop, v_uv - vec2(0.0, u_texelSize.y) * r)
    ) * 0.25;
    res = clamp(orig + (orig - blur) * amt, 0.0, 1.0);
  } else if (u_kind == 3) {
    // Film Grain
    float amt = u_params.z * 0.22;
    float n = (hash12(v_uv * 2048.0) - 0.5) * amt;
    res = vec4(clamp(orig.rgb + n * orig.a, 0.0, orig.a), orig.a);
  } else if (u_kind == 4) {
    // Vignette
    float amt = u_params.z;
    float soft = max(u_params.w, 0.15);
    float dist = distance(v_uv, vec2(0.5)) * 1.4142;
    float vig = smoothstep(1.0 - soft, 1.0, dist);
    res = vec4(orig.rgb * (1.0 - vig * amt * 0.85), orig.a);
  } else if (u_kind == 5) {
    // Bloom / Glow
    float r = max(u_params.x, 2.0);
    float amt = u_params.z;
    float thresh = u_params.w;
    vec4 glow = vec4(0.0);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.78539816;
      vec2 d = vec2(cos(a), sin(a)) * u_texelSize * r;
      vec4 s = texture(u_backdrop, v_uv + d);
      float l = dot(s.rgb, vec3(0.299, 0.587, 0.114));
      glow += s * smoothstep(thresh, thresh + 0.25, l);
    }
    glow /= 8.0;
    res = vec4(min(orig.rgb + glow.rgb * amt, vec3(1.0)), orig.a);
  } else if (u_kind == 6) {
    // RGB Split / Chromatic Aberration
    float r = u_params.x;
    float rad = radians(u_params.y);
    vec2 off = vec2(cos(rad), sin(rad)) * u_texelSize * r;
    float rr = texture(u_backdrop, v_uv + off).r;
    float gg = orig.g;
    float bb = texture(u_backdrop, v_uv - off).b;
    res = vec4(rr, gg, bb, orig.a);
  }

  float maskFactor = 1.0;
  if (u_hasMask == 1) {
    vec4 m = texture(u_maskTex, v_uv);
    float mv = dot(m.rgb, vec3(0.3, 0.59, 0.11));
    maskFactor = u_maskInverted == 1 ? (1.0 - mv) : mv;
  }

  outColor = mix(orig, res, clamp(u_opacity * maskFactor, 0.0, 1.0));
}
`;

export const DISPLAY_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_canvasSize;
uniform int u_showChecker;
uniform vec4 u_bgColor;

out vec4 outColor;

void main() {
  vec4 fg = texture(u_tex, v_uv);
  vec3 bg;
  if (u_showChecker == 1) {
    vec2 cell = floor((v_uv * u_canvasSize) / 12.0);
    float checker = mod(cell.x + cell.y, 2.0);
    bg = mix(vec3(0.16), vec3(0.22), checker);
  } else {
    bg = u_bgColor.rgb;
  }
  vec3 rgb = fg.rgb + bg * (1.0 - fg.a);
  outColor = vec4(rgb, 1.0);
}
`;
