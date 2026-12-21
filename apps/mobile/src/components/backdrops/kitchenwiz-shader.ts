/**
 * KitchenWiz: a sunny kitchen counter. A sand wall in soft window light, an oak
 * worktop along the bottom and, from the right, a sticker-blue tea towel over
 * the edge, a leaf-green enamel pot, two tomatoes, potted basil and a leaning
 * cutting board. KITCHENWIZ_SCENE is detailed (wood grain, shading, leaves),
 * so it is drawn once into a texture; per frame only KITCHENWIZ_STEAM runs,
 * in the small box above the pot (kitchenwizSteamBox).
 *
 * The still life stands at the bottom right, left of the tea towel; the pot
 * sits just left of the home action dock (about 104 pt at the right edge, 70%
 * down), so only its handle tucks under it.
 * `floorRatio` is the body-text contrast the scene keeps against `ink`
 * (1 turns it off). Steam only lightens the scene, so it keeps the floor too.
 */
const GEOMETRY = `
// Points per design point: 1 on a phone. It grows only with the square root of
// the height, so the still life stays a corner piece on tablets and still fills
// a small picker card (kitchenwizScale mirrors it).
float kScale() { return min(size.x / 390.0, sqrt(size.y / 800.0)); }
// The worktop's top edge; everything stands on it.
float counterY() { return size.y - 92.0 * kScale(); }
// Local design coordinates: x from the right edge (negative), y from the worktop.
float2 toLocal(float2 xy) { return (xy - float2(size.x, counterY())) / kScale(); }
const float POT_X = -164.0;
// The steam layer's box (kitchenwizSteamBox), in local design points.
const float STEAM_LEFT = -244.0;
const float STEAM_RIGHT = -84.0;
const float STEAM_TOP = -236.0;
const float STEAM_BOTTOM = -88.0;
`;

const HELPERS = `
// Hoskins hashes: the same on every GPU, unlike sin() hashes.
float hash12(float2 p) {
  float3 p3 = fract(float3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(float2 p) {
  float2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + float2(1, 0)), f.x),
             mix(hash12(i + float2(0, 1)), hash12(i + float2(1, 1)), f.x), f.y);
}
`;

export const KITCHENWIZ_SCENE = `
uniform float2 size;
uniform float3 wall;    // theme background
uniform float3 ink;     // theme foreground: body text drawn over the scene
uniform float floorRatio;
${GEOMETRY}${HELPERS}
float fbm(float2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
float sq(float x) { return x * x; }
float lumOf(float3 c) {
  float3 l = mix(c / 12.92, pow((max(c, 0.0) + 0.055) / 1.055, float3(2.4)), step(0.04045, c));
  return dot(l, float3(0.2126, 0.7152, 0.0722));
}
// Signed distances, in design points.
float sdBox(float2 p, float2 c, float2 ext, float r) {
  float2 q = abs(p - c) - ext + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float sdEllipse(float2 p, float2 c, float2 r) {
  // A cheap approximation: exact on the axes, close enough for soft art.
  float k = length((p - c) / r);
  return (k - 1.0) * min(r.x, r.y);
}
float sdSeg(float2 p, float2 a, float2 b) {
  float2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
float2 rot(float2 p, float a) {
  float c = cos(a), s = sin(a);
  return float2(c * p.x + s * p.y, -s * p.x + c * p.y);
}
float fillOf(float d, float aa) { return 1.0 - smoothstep(-aa, aa, d); }

// A basil leaf: a pointed oval along its own axis.
float sdLeaf(float2 p, float2 c, float ang, float len, float wid) {
  float2 q = rot(p - c, ang);
  float t = clamp(q.x / len, -1.0, 1.0);
  float w = wid * sqrt(max(1.0 - t * t, 0.0)) * (1.0 - 0.25 * t);
  return max(abs(q.x) - len, abs(q.y) - w);
}

half4 main(float2 xy) {
  float s = kScale();
  float aa = 0.6 / s;          // about 0.6 pt of edge softening
  float2 p = toLocal(xy);
  float2 uv = xy / size;

  // --- Wall: sand plaster, a touch warmer toward the window light. ---
  float3 col = wall * (0.985 + 0.03 * fbm(xy / (38.0 * s)));
  col *= 0.97 + 0.03 * (1.0 - smoothstep(0.2, 1.1, uv.y + (1.0 - uv.x) * 0.4));

  // Window light from the upper right: a four-pane window projected down the
  // wall to the left, with soft edges and a mullion cross.
  float2 w = xy / s - float2(size.x / s, 0.0);
  float2 lp = float2(w.x + w.y * 0.55, w.y);          // shear: light falls leftward
  float pane = fillOf(sdBox(lp, float2(-40.0, 200.0), float2(150.0, 190.0), 8.0), 26.0);
  float bars = max(1.0 - smoothstep(4.0, 11.0, abs(lp.x + 40.0)),
                   1.0 - smoothstep(4.0, 11.0, abs(lp.y - 200.0)));
  float light = pane * (1.0 - 0.45 * bars) * smoothstep(-20.0, 140.0, w.y + 40.0);
  light *= (1.0 - smoothstep(-40.0, 0.0, p.y));                // not on the worktop's face
  col = mix(col, float3(1.0, 0.975, 0.93), 0.42 * light);

  // --- Soft shadows the objects cast on the wall, away from the window. ---
  float2 sp = p + float2(14.0, -6.0);
  float shade = 0.0;
  shade = max(shade, fillOf(sdBox(sp, float2(POT_X, -36.0), float2(58.0, 38.0), 16.0), 14.0));
  shade = max(shade, fillOf(sdEllipse(sp, float2(-290.0, -104.0), float2(52.0, 46.0)), 16.0));
  shade = max(shade, fillOf(sdBox(rot(sp - float2(-326.0, 0.0), 0.12), float2(0.0, -88.0), float2(38.0, 88.0), 16.0), 14.0));
  col *= 1.0 - 0.07 * shade * (1.0 - smoothstep(-30.0, 10.0, p.y));

  // --- Cutting board, leaning against the wall behind the basil. ---
  {
    float2 q = rot(p - float2(-326.0, 0.0), 0.12);     // pivot at its foot
    float body = sdBox(q, float2(0.0, -84.0), float2(37.0, 84.0), 16.0);
    float handle = sdBox(q, float2(0.0, -178.0), float2(14.0, 14.0), 10.0);
    float hole = length(q - float2(0.0, -176.0)) - 6.0;
    float d = max(min(body, handle), -hole);
    float m = fillOf(d, aa);
    if (m > 0.0) {
      float grain = fbm(float2(q.x / 14.0, q.y / 160.0)) ;
      float3 wood = mix(float3(0.86, 0.72, 0.53), float3(0.91, 0.79, 0.62), grain);
      wood *= 0.93 + 0.07 * smoothstep(-37.0, 30.0, q.x);              // lit side
      wood = mix(wood, float3(0.80, 0.63, 0.43), 0.6 * (1.0 - smoothstep(0.0, 3.0, -d)));
      col = mix(col, wood, m);
    }
  }

  // --- Basil in a terracotta pot. ---
  {
    float2 c = float2(-290.0, 0.0);
    float2 q = p - c;
    // Stems, then the leaves painted back to front (each with its own rim and
    // a pale midrib), so overlapping leaves keep their edges.
    float stems = sdSeg(q, float2(-6.0, -60.0), float2(-14.0, -100.0)) - 1.6;
    stems = min(stems, sdSeg(q, float2(4.0, -60.0), float2(12.0, -104.0)) - 1.6);
    col = mix(col, float3(0.45, 0.62, 0.22), fillOf(stems, aa));
    for (int i = 0; i < 21; i++) {
      float fi = float(i);
      float2 lc;
      float ang, len, wid, tone;
      if (i < 15) {
        // A fan of leaves around the mound, the back ones darker.
        float a = -2.85 + fi * 0.2;
        float rr = 30.0 + 16.0 * hash12(float2(fi, 3.1));
        lc = float2(cos(a) * rr * 0.95, -80.0 + sin(a) * rr * 0.9);
        ang = -1.3 * a - 0.47;
        len = 15.0; wid = 8.0;
        tone = 0.15 + 0.5 * hash12(float2(fi, 7.7));
      } else {
        // The young leaves on top, lightest.
        float k = fi - 15.0;
        lc = float2(-24.0 + k * 10.0, -112.0 + 10.0 * abs(k - 2.5));
        ang = 1.5708 + (k - 2.5) * 0.35;
        len = 14.0; wid = 7.5;
        tone = 0.65 + 0.07 * k;
      }
      float dl = sdLeaf(q, lc, ang, len, wid);
      float lm = fillOf(dl, aa);
      if (lm <= 0.0) continue;
      float3 leafCol = mix(float3(0.45, 0.66, 0.18), float3(0.62, 0.80, 0.29), tone);
      float2 lq = rot(q - lc, ang);                     // along the leaf
      leafCol *= 0.93 + 0.1 * smoothstep(-wid, wid, lq.y);
      leafCol = mix(leafCol, float3(0.80, 0.90, 0.55), 0.45 * fillOf(abs(lq.y) - 0.5, aa) * step(abs(lq.x), len * 0.75));
      leafCol = mix(leafCol, leafCol * 0.84, 1.0 - smoothstep(0.0, 1.6, -dl));
      col = mix(col, leafCol, lm);
    }
    // Pot: tapered body, rolled rim, light from the right.
    float t = clamp(-q.y / 56.0, 0.0, 1.0);
    float halfW = mix(20.0, 26.0, t);
    float body = max(abs(q.x) - halfW, max(q.y, -q.y - 56.0));
    float rim = sdBox(q, float2(0.0, -60.0), float2(29.0, 7.0), 2.5);
    float3 clay = float3(0.84, 0.50, 0.34);
    float3 bodyCol = clay * (0.9 + 0.14 * smoothstep(-24.0, 22.0, q.x));
    bodyCol *= 0.96 + 0.04 * noise(q / 3.0);
    col = mix(col, bodyCol * mix(0.92, 1.0, smoothstep(-52.0, -40.0, q.y)), fillOf(body, aa));
    float3 rimCol = float3(0.88, 0.55, 0.38) * (0.92 + 0.12 * smoothstep(-28.0, 26.0, q.x));
    col = mix(col, rimCol, fillOf(rim, aa));
  }

  // --- Enamel pot, steaming (KITCHENWIZ_STEAM draws the steam). ---
  {
    float2 q = p - float2(POT_X, 0.0);
    float body = sdBox(q, float2(0.0, -33.0), float2(56.0, 33.0), 14.0);
    body = max(body, q.y + 0.0);
    float handleL = sdBox(q, float2(-61.0, -50.0), float2(9.0, 4.5), 4.0);
    float handleR = sdBox(q, float2(61.0, -50.0), float2(9.0, 4.5), 4.0);
    float rim = sdBox(q, float2(0.0, -67.0), float2(59.0, 4.0), 3.5);
    float lid = max(sdEllipse(q, float2(0.0, -70.0), float2(56.0, 20.0)), q.y + 70.0);
    float knob = sdBox(q, float2(0.0, -94.0), float2(9.0, 5.0), 4.0);
    float3 enamel = float3(0.47, 0.66, 0.16);
    // Cylinder shading with the window light on the right.
    float u = clamp(q.x / 56.0, -1.0, 1.0);
    float3 bodyCol = enamel * (0.92 + 0.16 * smoothstep(-0.9, 0.7, u));
    bodyCol = mix(bodyCol, float3(0.80, 0.90, 0.56), 0.3 * exp(-sq((u - 0.5) / 0.16)));
    bodyCol = mix(bodyCol, enamel * 0.92, 0.5 * smoothstep(-20.0, -2.0, q.y));
    float3 darkGreen = float3(0.40, 0.58, 0.13);
    col = mix(col, darkGreen, fillOf(min(handleL, handleR), aa));
    col = mix(col, bodyCol, fillOf(body, aa));
    // A white enamel band near the top, as on a classic casserole.
    float band = fillOf(abs(q.y + 50.0) - 2.0, aa) * fillOf(body, aa);
    col = mix(col, float3(0.96, 0.95, 0.90), 0.85 * band);
    float3 lidCol = enamel * (0.94 + 0.14 * smoothstep(-40.0, 40.0, q.x));
    lidCol = mix(lidCol, float3(0.78, 0.88, 0.55), 0.4 * exp(-sq((q.x - 26.0) / 8.0)) * (1.0 - smoothstep(-80.0, -70.0, q.y)));
    col = mix(col, lidCol, fillOf(lid, aa));
    col = mix(col, darkGreen * (0.95 + 0.1 * smoothstep(-59.0, 59.0, q.x)), fillOf(rim, aa));
    col = mix(col, float3(0.42, 0.40, 0.37), fillOf(knob, aa));
  }

  // --- Two tomatoes in front, between the basil and the pot. ---
  {
    for (int i = 0; i < 2; i++) {
      float2 c = i == 0 ? float2(-250.0, -14.0) : float2(-227.0, -12.0);
      float r = i == 0 ? 14.0 : 12.0;
      float2 q = p - c;
      float d = sdEllipse(q, float2(0.0), float2(r * 1.06, r));
      float m = fillOf(d, aa);
      if (m > 0.0) {
        float3 red = float3(0.93, 0.40, 0.29);
        float lit = smoothstep(-r, r, q.x - q.y * 0.6);
        float3 tc = red * (0.9 + 0.14 * lit);
        tc = mix(tc, float3(1.0, 0.86, 0.80), 0.6 * exp(-dot(q - float2(r * 0.35, -r * 0.4), q - float2(r * 0.35, -r * 0.4)) / (r * r * 0.05)));
        col = mix(col, tc, m);
        // The calyx: a small green star on top.
        float2 k = q - float2(0.0, -r + 1.5);
        float ang = atan(k.y, k.x + 1e-4);
        float star = length(k) - (3.2 + 2.2 * cos(ang * 5.0));
        col = mix(col, float3(0.40, 0.60, 0.18), fillOf(max(star, -q.y - r - 1.0), aa));
      }
    }
  }

  // --- Contact shadows on the worktop. ---
  float contact = 0.0;
  contact = max(contact, fillOf(sdEllipse(p, float2(POT_X - 4.0, 1.5), float2(62.0, 4.5)), 3.5));
  contact = max(contact, fillOf(sdEllipse(p, float2(-292.0, 1.5), float2(27.0, 3.5)), 3.0));
  contact = max(contact, fillOf(sdEllipse(p, float2(-238.0, 1.5), float2(23.0, 3.0)), 3.0));
  contact = max(contact, fillOf(sdEllipse(p, float2(-326.0, 1.5), float2(24.0, 3.0)), 3.0));

  // --- Oak worktop: a lit top surface, then the front face with grain. ---
  if (p.y > -0.5) {
    float top = 1.0 - smoothstep(13.0, 14.0, p.y);
    float grain = fbm(float2(p.x / 90.0, p.y / 3.2));
    float fine = noise(float2(p.x / 24.0, p.y / 0.9));
    float3 oakFace = mix(float3(0.78, 0.60, 0.40), float3(0.84, 0.67, 0.47), grain);
    oakFace = mix(oakFace, oakFace * 0.94, smoothstep(0.55, 0.8, fine) * 0.6);
    oakFace *= 1.0 - 0.06 * smoothstep(14.0, 90.0, p.y);
    float3 oakTop = mix(float3(0.88, 0.74, 0.55), float3(0.92, 0.80, 0.62), grain);
    oakTop = mix(oakTop, float3(0.96, 0.88, 0.74), 0.35 * smoothstep(-260.0, 0.0, p.x));
    float3 oak = mix(oakFace, oakTop, top);
    // The rounded front edge catches the light.
    oak = mix(oak, float3(0.95, 0.85, 0.68), 0.5 * exp(-sq((p.y - 14.5) / 1.4)));
    oak *= 1.0 - 0.12 * contact * top;
    col = mix(col, oak, smoothstep(-0.5, 0.5, p.y));
  }

  // --- Tea towel over the worktop's edge, sticker blue with white stripes. ---
  {
    float2 q = p - float2(-56.0, 0.0);
    // A little drape: wider and wavier toward the hem.
    float t = clamp((q.y - 10.0) / 74.0, 0.0, 1.0);
    float hw = 22.0 + 2.5 * t + 1.5 * sin(q.y / 9.0) * t;
    float hem = 84.0 + 3.0 * sin(q.x / 7.0);
    float d = max(abs(q.x + 1.5 * t * t) - hw, max(10.0 - q.y, q.y - hem));
    float fold = sdBox(q, float2(0.0, 7.0), float2(23.0, 5.0), 2.5);   // over the top
    float m = fillOf(min(d, fold), aa);
    if (m > 0.0) {
      float3 blue = float3(0.29, 0.58, 0.86);
      float3 tc = blue * (0.93 + 0.12 * smoothstep(-22.0, 22.0, q.x) + 0.05 * sin(q.x / 4.0 + q.y / 30.0));
      float stripe = fillOf(abs(q.y - 60.0) - 2.2, aa) + fillOf(abs(q.y - 68.0) - 2.2, aa);
      tc = mix(tc, float3(0.97, 0.97, 0.95), clamp(stripe, 0.0, 1.0));
      tc = mix(tc, blue * 1.08, fillOf(fold, aa));
      tc *= 0.97 + 0.03 * noise(q * 1.3);                // woven texture
      col = mix(col, tc, m);
    }
  }

  // Readability floor: lift any pixel darker than floorRatio:1 against the
  // text toward the wall (lighter pixels are untouched).
  if (floorRatio > 1.01) {
    float floorLum = (lumOf(ink) + 0.05) * floorRatio - 0.05;
    if (lumOf(col) < floorLum) {
      float lo = 0.0, hi = 1.0;
      for (int k = 0; k < 10; k++) {
        float m = 0.5 * (lo + hi);
        if (lumOf(mix(col, wall, m)) < floorLum) lo = m; else hi = m;
      }
      col = mix(col, wall, hi);
    }
  }
  col += (hash12(xy * 1.7) - 0.5) * 0.008;
  return half4(half3(col), 1.0);
}
`;

/** Three wisps of steam rising from the pot's lid and fading as they climb.
 * Cheap (a few noise lookups inside kitchenwizSteamBox); premultiplied output.
 * Sway periods (6, 8 and 12 s) divide the forward clock's 6 h wrap. */
export const KITCHENWIZ_STEAM = `
uniform float2 size;
uniform float time;
${GEOMETRY}${HELPERS}
half4 main(float2 xy) {
  float2 p = toLocal(xy);
  float a = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float x0 = POT_X + (fi - 1.0) * 20.0 - 4.0;
    float y0 = -96.0 + abs(fi - 1.0) * 6.0;
    float rise = 130.0 - 20.0 * abs(fi - 1.0);
    float u = (y0 - p.y) / rise;                         // 0 at the lid .. 1 at the top
    if (u < 0.0 || u > 1.0) continue;
    float period = fi == 0.0 ? 6.0 : (fi == 1.0 ? 8.0 : 12.0);
    float phase = time * 6.2831853 / period + fi * 2.1;
    float sway = (7.0 + 9.0 * u) * u * sin(u * 5.5 - phase) + u * u * 10.0 * (fi - 1.0);
    float dx = p.x - x0 - sway;
    float wid = 5.0 + 12.0 * u;
    float core = exp(-dx * dx / (wid * wid));
    // Puffs carried upward at 16 pt/s break the ribbon into soft clumps.
    float n = noise(float2(dx / 14.0 + fi * 4.3, (p.y + time * 16.0) / 20.0));
    float fade = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.45, 1.0, u));
    a = max(a, core * fade * mix(0.35, 1.0, smoothstep(0.25, 0.75, n)) * (0.8 - 0.12 * abs(fi - 1.0)));
  }
  // Fade out well inside the box, so no wisp is cut off at its edge.
  a *= smoothstep(STEAM_LEFT + 2.0, STEAM_LEFT + 22.0, p.x)
     * (1.0 - smoothstep(STEAM_RIGHT - 22.0, STEAM_RIGHT - 2.0, p.x));
  float3 steam = float3(1.0, 0.985, 0.96);
  return half4(half3(steam * a), half(a));
}
`;

/** kScale() in GEOMETRY: points per design point. */
export function kitchenwizScale(width: number, height: number) {
  return Math.min(width / 390, Math.sqrt(height / 800));
}

/** Where the steam layer draws: the STEAM_* edges in GEOMETRY, mapped to
 * screen points like toLocal() (from the right edge and the worktop, scaled). */
export function kitchenwizSteamBox(width: number, height: number) {
  const s = kitchenwizScale(width, height);
  const counter = height - 92 * s;
  const x = Math.max(0, Math.floor(width - 244 * s));
  const y = Math.max(0, Math.floor(counter - 236 * s));
  return {
    x,
    y,
    width: Math.ceil(width - 84 * s) - x,
    height: Math.ceil(counter - 88 * s) - y,
  };
}
