/**
 * KitchenWiz: a sunny kitchen counter, seen from a little above. A sand wall in
 * soft window light from the upper left, with a wall rail high on the right: a
 * maple board (the KW monogram burned in), a wooden spoon, a ladle, a whisk and
 * a spatula. On the oak worktop a jade enamel pot steams beside a walnut
 * board of vegetables (a lettuce, a red onion, tomatoes and carrots); cream
 * cabinets below, and a blue tea towel over the edge.
 *
 * KITCHENWIZ_SCENE is detailed (wood grain, shading, leaves), so it is drawn
 * once into a texture; per frame only KITCHENWIZ_STEAM runs, in the box above
 * the pot (kitchenwizSteamBox). The monogram is a vector path the backdrop
 * bakes onto the board (KITCHENWIZ_MONOGRAM, kitchenwizMonogramRect).
 *
 * Text lines start at the left and end ragged, so the rail hangs at the right,
 * level with the first entry. The home action dock covers about 104 pt at the
 * right edge, from about 70% down to the worktop; the pot's right quarter
 * tucks under it (the owner's call) and the towel hangs below.
 * `floorRatio` is the body-text contrast the scene keeps against `ink`
 * (1 turns it off). Steam only lightens the scene, so it keeps the floor too.
 * The walnut board is exempt so it can be truly dark (kitchenwizBoardRect);
 * the vegetables on it keep the floor.
 */

/** Local design points (x from the right edge, y from the worktop's front edge)
 * shared by the shaders and the TS helpers below. */
const KW = {
  // The rail sits this far down the scene, but never lower than railLowest,
  // and its brackets (reaching 9 above it) at least railTop screen points from
  // the top.
  railAt: 0.16,
  railLowest: -390,
  railTop: 8,
  // The steam layer's box.
  steam: { left: -208, right: -48, top: -256, bottom: -110 },
} as const;
// SkSL float literals: whole numbers need the decimal point.
const f1 = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

const GEOMETRY = `
// Points per design point: 1 on a phone. It grows only with the square root of
// the height, so the still life stays a corner piece on tablets and still fills
// a small picker card (kitchenwizScale mirrors it).
float kScale() { return min(size.x / 390.0, sqrt(size.y / 800.0)); }
// The worktop's front edge. Its top runs back to the wall at y = -70.
float counterY() { return size.y - 92.0 * kScale(); }
// Local design coordinates: x from the right edge (negative), y from the worktop.
float2 toLocal(float2 xy) { return (xy - float2(size.x, counterY())) / kScale(); }
const float POT_X = -128.0;
const float POT_BASE = -30.0;
// The rail and everything on it are drawn as if the rail were at y = -320;
// railShift() moves them to railAt of the way down the scene (level with the
// first entry, whose short prompt leaves the right side clear), but never
// lower than railLowest, so on small cards they stay above the steam. On the
// smallest cards the top margin wins, so the monogram board stays in view.
float railShift() {
  float rail = min((${f1(KW.railAt)} * size.y - counterY()) / kScale(), ${f1(KW.railLowest)});
  return max(rail, (${f1(KW.railTop)} - counterY()) / kScale() + 9.0) + 320.0;
}
// The steam layer's box (kitchenwizSteamBox), in local design points.
const float STEAM_LEFT = ${f1(KW.steam.left)};
const float STEAM_RIGHT = ${f1(KW.steam.right)};
const float STEAM_TOP = ${f1(KW.steam.top)};
const float STEAM_BOTTOM = ${f1(KW.steam.bottom)};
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
  // A cheap approximation that stays close to the true distance near the
  // edge, so flat ellipses keep crisp ends.
  float2 q = p - c;
  float k0 = length(q / r);
  float k1 = max(length(q / (r * r)), 1e-4);
  return k0 * (k0 - 1.0) / k1;
}
float sdSeg(float2 p, float2 a, float2 b) {
  float2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
// A segment whose half-width runs from ra at a to rb at b (a carrot, a handle).
float sdTaper(float2 p, float2 a, float2 b, float ra, float rb) {
  float2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
// Half of a ring: side -1 keeps the half above its centre, +1 the half below.
float sdHalfRing(float2 p, float2 c, float r, float w, float side) {
  return max(abs(length(p - c) - r) - w, -side * (p.y - c.y));
}
float2 rot(float2 p, float a) {
  float c = cos(a), s = sin(a);
  return float2(c * p.x + s * p.y, -s * p.x + c * p.y);
}
float fillOf(float d, float aa) { return 1.0 - smoothstep(-aa, aa, d); }
// A leaflet: a pointed oval along its own axis.
float sdLeaf(float2 p, float2 c, float ang, float len, float wid) {
  float2 q = rot(p - c, ang);
  float t = clamp(q.x / len, -1.0, 1.0);
  return max(abs(q.x) - len, abs(q.y) - wid * sqrt(max(1.0 - t * t, 0.0)));
}
// Lit from the upper left: 1 on the left of an object of half-width w, 0 on the right.
float litL(float x, float w) { return 1.0 - smoothstep(-w, w, x); }

float3 woodAt(float2 q, float3 lo, float3 hi, float w) {
  float grain = fbm(float2(q.x / 9.0, q.y / 90.0));
  return mix(lo, hi, grain) * (0.94 + 0.08 * litL(q.x, w));
}

// An S-hook on the rail at x: the item hangs from its lower bend at (x, -308.5).
float sdHook(float2 p, float x) {
  float top = sdHalfRing(p, float2(x + 1.0, -320.0), 4.5, 0.8, -1.0);
  float stem = sdSeg(p, float2(x - 3.5, -320.0), float2(x - 3.5, -312.0)) - 0.8;
  float low = sdHalfRing(p, float2(x, -312.0), 3.5, 0.8, 1.0);
  return min(top, min(stem, low));
}

half4 main(float2 xy) {
  float s = kScale();
  float aa = 0.6 / s;          // about 0.6 pt of edge softening
  float2 p = toLocal(xy);
  float2 uv = xy / size;

  // --- Wall: sand plaster, a touch warmer toward the window light. ---
  float3 col = wall * (0.985 + 0.03 * fbm(xy / (38.0 * s)));
  col *= 0.97 + 0.03 * (1.0 - smoothstep(0.2, 1.1, uv.y + uv.x * 0.4));

  // Window light from the upper left: a four-pane window projected down the
  // wall to the right, with soft edges and a mullion cross.
  float2 w = xy / s;
  float2 lp = float2(w.x - w.y * 0.55, w.y);          // shear: light falls rightward
  float pane = fillOf(sdBox(lp, float2(40.0, 200.0), float2(150.0, 190.0), 8.0), 26.0);
  float bars = max(1.0 - smoothstep(4.0, 11.0, abs(lp.x - 40.0)),
                   1.0 - smoothstep(4.0, 11.0, abs(lp.y - 200.0)));
  float light = pane * (1.0 - 0.45 * bars) * smoothstep(-20.0, 140.0, w.y + 40.0);
  light *= 1.0 - smoothstep(-100.0, -70.0, p.y);              // not on the worktop
  col = mix(col, float3(1.0, 0.975, 0.93), 0.42 * light);

  // --- Soft shadows the objects cast on the wall, down and to the right. ---
  float2 sp = p + float2(-12.0, -6.0);
  float shade = 0.0;
  // The pot and the lettuce stand a little out from the wall.
  shade = max(shade, fillOf(sdBox(sp, float2(POT_X + 14.0, -92.0), float2(46.0, 28.0), 20.0), 16.0));
  shade = max(shade, fillOf(sdEllipse(sp, float2(-326.0, -66.0), float2(30.0, 22.0)), 14.0));
  float hang = 0.0;
  float2 hp = p - float2(0.0, railShift()) + float2(-7.0, -5.0);                         // hanging pieces sit near the wall
  hang = max(hang, fillOf(sdBox(hp, float2(-62.0, -232.0), float2(38.0, 50.0), 15.0), 8.0));
  hang = max(hang, fillOf(sdBox(hp, float2(-122.0, -320.0), float2(110.0, 3.0), 3.0), 4.0));
  hang = max(hang, fillOf(sdSeg(hp, float2(-205.0, -306.0), float2(-205.0, -214.0)) - 7.0, 6.0));
  hang = max(hang, fillOf(sdSeg(hp, float2(-175.0, -306.0), float2(-175.0, -214.0)) - 7.0, 6.0));
  hang = max(hang, fillOf(sdSeg(hp, float2(-146.0, -306.0), float2(-146.0, -220.0)) - 8.0, 6.0));
  hang = max(hang, fillOf(sdSeg(hp, float2(-118.0, -306.0), float2(-118.0, -214.0)) - 7.0, 6.0));
  col *= 1.0 - 0.07 * max(shade * (1.0 - smoothstep(-72.0, -68.0, p.y)), 0.8 * hang);

  // --- Wall rail: an oak dowel on two brackets, with steel S-hooks. ---
  float2 pr = p - float2(0.0, railShift());
  {
    float dowel = sdBox(pr, float2(-122.0, -320.0), float2(110.0, 3.0), 3.0);
    float brackets = min(sdBox(pr, float2(-226.0, -321.0), float2(4.0, 8.0), 2.0),
                         sdBox(pr, float2(-18.0, -321.0), float2(4.0, 8.0), 2.0));
    float3 oak = float3(0.84, 0.69, 0.49);
    col = mix(col, oak * 0.9, fillOf(brackets, aa));
    float3 dc = oak * (0.92 + 0.1 * (1.0 - smoothstep(-323.0, -317.0, pr.y)));
    dc = mix(dc, float3(0.95, 0.86, 0.70), 0.6 * fillOf(abs(pr.y + 321.5) - 0.5, aa));
    col = mix(col, dc, fillOf(dowel, aa));
    float hooks = min(min(sdHook(pr, -205.0), sdHook(pr, -175.0)),
                      min(sdHook(pr, -146.0), min(sdHook(pr, -118.0), sdHook(pr, -62.0))));
    col = mix(col, float3(0.62, 0.63, 0.65), fillOf(hooks, aa));
  }

  // --- Hanging utensils: wooden spoon, ladle, whisk, spatula. ---
  {
    float3 oakLo = float3(0.80, 0.64, 0.44), oakHi = float3(0.87, 0.73, 0.54);
    // Wooden spoon.
    {
      float2 q = pr - float2(-205.0, 0.0);
      float handle = sdTaper(q, float2(0.0, -306.0), float2(0.0, -232.0), 2.0, 2.6);
      float bowl = sdEllipse(q, float2(0.0, -218.0), float2(8.5, 14.0));
      float d = min(handle, bowl);
      float3 wood = woodAt(q, oakLo, oakHi, 8.0);
      // The bowl's hollow: darker on the lit side, as light falls into it.
      float hollow = fillOf(sdEllipse(q, float2(0.8, -217.0), float2(6.2, 11.0)), aa);
      wood = mix(wood, wood * 0.9, hollow * (0.4 + 0.6 * litL(q.x, 6.0)));
      wood = mix(wood, wood * 0.88, 1.0 - smoothstep(0.0, 1.2, -d));
      col = mix(col, wood, fillOf(max(d, -(length(q - float2(0.0, -303.0)) - 1.2)), aa));
    }
    // Ladle: a steel handle with a deep, rounded bowl.
    {
      float2 q = pr - float2(-175.0, 0.0);
      float handle = sdTaper(q, float2(0.0, -306.0), float2(0.0, -226.0), 1.7, 1.9);
      float bowl = max(sdEllipse(q, float2(0.0, -224.0), float2(12.5, 12.0)), -(q.y + 224.0));
      float3 steel = float3(0.74, 0.76, 0.78) * (0.9 + 0.12 * litL(q.x, 12.0));
      steel = mix(steel, float3(0.92, 0.93, 0.94), 0.5 * exp(-sq((q.x + 5.5) / 2.2)) * fillOf(bowl, aa));
      col = mix(col, steel, fillOf(handle, aa));
      col = mix(col, steel, fillOf(bowl, aa));
      col = mix(col, float3(0.64, 0.66, 0.69), fillOf(sdBox(q, float2(0.0, -224.5), float2(12.8, 1.1), 1.0), aa));
    }
    // Whisk: a wooden handle, a steel ferrule and looped wires.
    {
      float2 q = pr - float2(-146.0, 0.0);
      float handle = sdTaper(q, float2(0.0, -306.0), float2(0.0, -274.0), 2.4, 3.2);
      float ferrule = sdBox(q, float2(0.0, -270.0), float2(3.0, 4.0), 1.0);
      float wires = 1e3;
      for (int i = 0; i < 4; i++) {
        float rx = 2.0 + 3.2 * float(i);
        float2 c = float2(0.0, -243.0);
        wires = min(wires, abs(sdEllipse(q, c, float2(rx, 27.0))) - 0.55);
      }
      wires = max(wires, -(q.y + 266.0));                        // only below the ferrule
      col = mix(col, float3(0.60, 0.62, 0.65), fillOf(wires, aa));
      col = mix(col, woodAt(q, oakLo, oakHi, 3.0), fillOf(handle, aa));
      col = mix(col, float3(0.72, 0.74, 0.76) * (0.92 + 0.1 * litL(q.x, 3.0)), fillOf(ferrule, aa));
    }
    // Spatula.
    {
      float2 q = pr - float2(-118.0, 0.0);
      float handle = sdTaper(q, float2(0.0, -306.0), float2(0.0, -246.0), 2.0, 2.5);
      float blade = sdBox(q, float2(0.0, -228.0), float2(8.5, 20.0), 4.5);
      float d = min(handle, blade);
      float3 wood = woodAt(q, oakLo, oakHi, 8.0);
      wood = mix(wood, wood * 0.88, 1.0 - smoothstep(0.0, 1.2, -d));
      col = mix(col, wood, fillOf(max(d, -(length(q - float2(0.0, -303.0)) - 1.2)), aa));
    }
  }

  // --- Maple board on a leather loop; the monogram is drawn over it. ---
  {
    float2 q = pr - float2(-62.0, 0.0);
    float handle = sdBox(q, float2(0.0, -284.0), float2(7.5, 14.0), 6.5);
    float body = sdBox(q, float2(0.0, -232.0), float2(38.0, 50.0), 15.0);
    float hole = length(q - float2(0.0, -291.0)) - 2.6;
    float d = max(min(handle, body), -hole);
    // Its thickness shows on the shaded side, down and to the right.
    float edge = max(min(sdBox(q - float2(1.6, 1.8), float2(0.0, -284.0), float2(7.5, 14.0), 6.5),
                         sdBox(q - float2(1.6, 1.8), float2(0.0, -232.0), float2(38.0, 50.0), 15.0)), -hole);
    col = mix(col, float3(0.76, 0.60, 0.42), fillOf(edge, aa));
    float3 maple = woodAt(q, float3(0.88, 0.76, 0.58), float3(0.93, 0.83, 0.67), 38.0);
    maple = mix(maple, maple * 0.93, 1.0 - smoothstep(0.0, 1.5, -d));
    col = mix(col, maple, fillOf(d, aa));
    float loop = min(sdSeg(q, float2(-0.6, -308.5), float2(-2.4, -292.5)),
                     sdSeg(q, float2(0.6, -308.5), float2(2.4, -292.5))) - 0.9;
    col = mix(col, float3(0.62, 0.45, 0.32), fillOf(loop, aa));
  }

  // --- Oak worktop, seen from a little above: its top runs back to the wall
  // at y = -70; then the rounded front edge and cream cabinet doors below. ---
  if (p.y > -70.5) {
    float depth = clamp((p.y + 70.0) / 70.0, 0.0, 1.0);        // 0 at the wall .. 1 at the front
    float grain = fbm(float2(p.x / 110.0, p.y / 2.2 + 3.0));
    float fine = noise(float2(p.x / 30.0, p.y / 0.7));
    float3 c = mix(float3(0.86, 0.72, 0.53), float3(0.91, 0.79, 0.61), grain);
    c = mix(c, c * 0.95, smoothstep(0.55, 0.8, fine) * 0.5);
    c = mix(c, float3(0.95, 0.87, 0.73), 0.3 * (1.0 - smoothstep(-390.0, -120.0, p.x)) * (0.4 + 0.6 * depth));
    c *= 0.92 + 0.08 * smoothstep(0.0, 0.3, depth);            // softly shaded where it meets the wall
    // The front edge (0..9), its rounded top catching the light.
    float3 edge = mix(float3(0.76, 0.58, 0.39), float3(0.82, 0.65, 0.45), fbm(float2(p.x / 60.0, p.y / 3.0)));
    edge = mix(edge, float3(0.95, 0.85, 0.68), 0.55 * exp(-sq((p.y - 0.8) / 1.2)));
    c = mix(c, edge, smoothstep(-0.5, 0.5, p.y));
    // Cabinet doors in pairs, Shaker panels and brass knobs, shaded under the overhang.
    if (p.y > 8.5) {
      float gapX = 130.0 * floor(p.x / 130.0 + 0.5);
      float u = abs(p.x - gapX);                               // from the nearest door gap
      float3 door = float3(0.93, 0.89, 0.82) * (0.98 + 0.03 * noise(p / 6.0));
      float panel = step(11.0, u) * step(25.0, p.y) * step(u, 54.0);
      door *= 1.0 - 0.025 * panel;
      door *= 1.0 - 0.05 * fillOf(abs(u - 11.0) - 0.5, 0.6) * step(25.0, p.y);
      door *= 1.0 - 0.05 * fillOf(abs(p.y - 25.0) - 0.5, 0.6) * step(11.0, u) * step(u, 54.0);
      door = mix(door, door * 0.78, 1.0 - smoothstep(0.7, 1.5, u));
      float knob = length(float2(u - 6.0, p.y - 28.0)) - 2.2;
      door = mix(door, float3(0.80, 0.64, 0.32) * (0.9 + 0.2 * litL(p.x - gapX, 2.0)), fillOf(knob, aa));
      door *= 1.0 - 0.2 * (1.0 - smoothstep(9.0, 17.0, p.y));
      c = mix(c, door, smoothstep(8.5, 9.5, p.y));
    }
    col = mix(col, c, smoothstep(-70.5, -69.5, p.y));
    col *= 1.0 - 0.12 * exp(-sq((p.y + 70.0) / 1.2));          // the joint with the wall
  }

  // --- Shadows on the worktop, cast to the right and back. ---
  {
    float sh = 0.0;
    sh = max(sh, fillOf(sdEllipse(p, float2(POT_X + 24.0, POT_BASE - 5.0), float2(56.0, 11.0)), 9.0));
    sh = max(sh, fillOf(sdBox(rot(p - float2(-292.0, -26.0), -0.04), float2(0.0), float2(78.0, 17.0), 10.0), 7.0));
    col *= 1.0 - 0.13 * sh * step(-70.0, p.y) * (1.0 - step(0.5, p.y));
  }

  // --- Walnut cutting board, lying at an angle, under the vegetables. ---
  // board is where it shows; the readability floor skips it, so each
  // vegetable drawn over it takes its share back.
  float board = 0.0;
  {
    float2 q = rot(p - float2(-300.0, -24.0), -0.04);
    float topFace = sdBox(q, float2(0.0), float2(76.0, 16.0), 10.0);
    float side = sdBox(q, float2(0.0, 4.5), float2(76.0, 16.0), 10.0);
    float grain = fbm(float2(q.x / 40.0, q.y / 1.6));
    col = mix(col, float3(0.20, 0.12, 0.08), fillOf(side, aa));
    float3 walnut = mix(float3(0.29, 0.18, 0.12), float3(0.38, 0.25, 0.16), grain);
    walnut *= 0.94 + 0.12 * litL(q.x, 76.0);
    walnut = mix(walnut, float3(0.52, 0.37, 0.25), 0.45 * fillOf(abs(topFace + 1.2) - 0.5, aa));   // lit rim
    walnut *= 1.0 - 0.22 * fillOf(abs(topFace + 6.0) - 0.7, aa);                                // juice groove
    col = mix(col, walnut, fillOf(topFace, aa));
    // Soft shadows the vegetables cast on the board, to the right.
    float vs = 0.0;
    vs = max(vs, fillOf(sdEllipse(p, float2(-330.0, -30.0), float2(30.0, 7.0)), 5.0));
    vs = max(vs, fillOf(sdEllipse(p, float2(-290.0, -34.0), float2(14.0, 4.0)), 4.0));
    vs = max(vs, fillOf(sdEllipse(p, float2(-264.0, -30.0), float2(11.0, 3.5)), 3.5));
    vs = max(vs, fillOf(sdEllipse(p, float2(-246.0, -14.0), float2(10.0, 3.0)), 3.0));
    vs = max(vs, fillOf(sdEllipse(p, float2(-318.0, -9.0), float2(36.0, 3.5)), 3.0));
    col *= 1.0 - 0.18 * vs * fillOf(topFace, aa);
    board = fillOf(min(topFace, side), aa);
  }

  // --- A lettuce at the back of the board: ruffled leaves around a pale heart. ---
  {
    float2 q = (p - float2(-338.0, -30.0)) / 1.3;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float a = 3.1416 * (0.06 + 0.88 * fi / 6.0);
      float2 c = float2(-cos(a) * 13.0, -12.0 - sin(a) * 11.0);
      float r = 11.0 + 2.0 * hash12(float2(fi, 4.2));
      float2 k = q - c;
      float ang = atan(k.y, k.x + 1e-4);
      float d = length(k) - r - 1.1 * sin(ang * 7.0 + fi * 1.7);
      float m = fillOf(d, aa);
      if (m <= 0.0) continue;
      float3 leaf = mix(float3(0.50, 0.71, 0.26), float3(0.62, 0.80, 0.33), hash12(float2(fi, 9.1)));
      leaf *= 0.92 + 0.12 * litL(k.x - k.y * 0.5, r);
      // A pale vein from the stalk outward, and a darker frilled edge.
      float2 v = normalize(c - float2(0.0, -2.0) + 1e-4);
      float vein = abs(dot(k, float2(-v.y, v.x))) - 0.6;
      leaf = mix(leaf, float3(0.80, 0.90, 0.60), 0.5 * fillOf(vein, aa) * step(dot(k, v), r * 0.6));
      leaf = mix(leaf, leaf * 0.86, 1.0 - smoothstep(0.0, 1.6, -d));
      col = mix(col, leaf, m);
      board *= 1.0 - m;
    }
    float2 k = q - float2(0.0, -15.0);
    float heart = length(k / float2(1.15, 1.0)) - 10.5 - 0.8 * sin(atan(k.y, k.x + 1e-4) * 6.0);
    float3 hc = mix(float3(0.70, 0.84, 0.42), float3(0.80, 0.90, 0.55), litL(k.x - k.y, 10.0));
    hc = mix(hc, hc * 0.9, 1.0 - smoothstep(0.0, 1.4, -heart));
    // Two inner leaves folding over the heart.
    float fold1 = abs(length(k - float2(-5.0, 7.0)) - 10.0) - 0.45;
    float fold2 = abs(length(k - float2(5.0, 9.0)) - 12.0) - 0.45;
    float folds = min(fold1 + 9.0 * step(-2.0, k.y - 4.0) , fold2 + 9.0 * step(0.0, k.y));
    hc = mix(hc, hc * 0.86, fillOf(folds, aa));
    col = mix(col, hc, fillOf(heart, aa));
    board *= 1.0 - fillOf(heart, aa);
  }

  // --- A red onion with its papery tip. ---
  {
    float2 q = (p - float2(-294.0, -33.0)) / 1.1;
    float2 k = q - float2(0.0, -14.0);
    float bulb = length(k / float2(1.0, 0.95)) - 13.5;
    float tip = sdTaper(q, float2(0.0, -26.0), float2(2.5, -38.0), 4.0, 0.6);
    float d = min(bulb, tip);
    float m = fillOf(d, aa);
    if (m > 0.0) {
      float3 onion = float3(0.74, 0.43, 0.64) * (0.9 + 0.16 * litL(k.x - k.y * 0.6, 13.0));
      // Meridian stripes, drawn on the bulb's curve.
      float mer = k.x / sqrt(max(1.0 - sq(k.y / 14.0), 0.08));
      onion = mix(onion, onion * 0.9, 0.5 + 0.5 * cos(mer * 0.75));
      onion = mix(onion, float3(0.92, 0.74, 0.86), 0.55 * exp(-dot(k - float2(-5.0, -5.0), k - float2(-5.0, -5.0)) / 14.0));
      onion = mix(onion, float3(0.82, 0.68, 0.54), fillOf(tip, aa) * (1.0 - smoothstep(-32.0, -28.0, q.y)));
      col = mix(col, onion, m);
      board *= 1.0 - m;
    }
  }

  // --- Tomatoes on the board. ---
  {
    for (int i = 0; i < 2; i++) {
      float2 c = i == 0 ? float2(-268.0, -42.0) : float2(-250.0, -25.0);
      float r = i == 0 ? 11.5 : 10.5;
      float2 q = p - c;
      float d = sdEllipse(q, float2(0.0), float2(r * 1.06, r));
      float m = fillOf(d, aa);
      if (m > 0.0) {
        float3 red = float3(0.93, 0.40, 0.29);
        float3 tc = red * (0.9 + 0.14 * litL(q.x + q.y * 0.6, r));
        float2 h = q - float2(-r * 0.35, -r * 0.4);
        tc = mix(tc, float3(1.0, 0.86, 0.80), 0.6 * exp(-dot(h, h) / (r * r * 0.05)));
        col = mix(col, tc, m);
        board *= 1.0 - m;
        // The calyx: a small green star on top.
        float2 k = q - float2(0.0, -r + 2.5);
        float ang = atan(k.y, k.x + 1e-4);
        float star = length(k / float2(1.0, 0.6)) - (2.8 + 2.0 * cos(ang * 5.0));
        col = mix(col, float3(0.40, 0.60, 0.18), fillOf(star, aa));
        board *= 1.0 - fillOf(star, aa);
      }
    }
  }

  // --- Two carrots lying along the front of the board, tops to the left. ---
  {
    for (int i = 0; i < 2; i++) {
      float2 topPt = i == 0 ? float2(-358.0, -18.0) : float2(-338.0, -11.0);
      float2 tipPt = i == 0 ? float2(-290.0, -15.0) : float2(-268.0, -8.0);
      float body = sdTaper(p, topPt, tipPt, 5.8, 1.1);
      // Feathery tops: thin stalks fanning up and to the left, each ending in
      // a few small leaflets.
      for (int j = 0; j < 4; j++) {
        float fj = float(j);
        float2 e = topPt + float2(-15.0 - 1.5 * fj, -15.0 + 6.0 * fj - 1.5 * float(i));
        float stalk = sdTaper(p, topPt + float2(-3.0, 0.0), e, 1.1, 0.6);
        float leaves = 1e3;
        float2 dir = normalize(e - topPt);
        float base = atan(dir.y, dir.x + 1e-4);
        for (int k = 0; k < 3; k++) {
          float a = base + (float(k) - 1.0) * 0.7;
          float2 lc = e + 3.6 * float2(cos(a), sin(a));
          leaves = min(leaves, sdLeaf(p, lc, -a, 4.2, 1.9));
        }
        float3 green = mix(float3(0.42, 0.63, 0.20), float3(0.52, 0.72, 0.26), hash12(float2(fj, float(i) + 3.0)));
        col = mix(col, green, fillOf(min(stalk, leaves), aa));
        board *= 1.0 - fillOf(min(stalk, leaves), aa);
      }
      float m = fillOf(body, aa);
      if (m > 0.0) {
        float2 ax = normalize(tipPt - topPt);
        float across = dot(p - topPt, float2(-ax.y, ax.x));      // negative above the axis
        float along = dot(p - topPt, ax);
        float3 orange = float3(0.92, 0.54, 0.22) * (0.9 + 0.16 * (1.0 - smoothstep(-5.0, 4.0, across)));
        // Faint growth rings across the root.
        orange = mix(orange, orange * 0.9, 0.6 * fillOf(abs(fract(along / 8.0) - 0.5) - 0.05, 0.08) * smoothstep(-1.0, 2.0, across));
        col = mix(col, orange, m);
        board *= 1.0 - m;
      }
    }
  }

  // --- Jade enamel pot, steaming (KITCHENWIZ_STEAM draws the steam), partly
  // under the dock: a cylinder seen from a little above. ---
  {
    float2 q = p - float2(POT_X, POT_BASE);
    float R = 50.0, H = 54.0;
    float body = min(max(abs(q.x) - R, max(q.y, -q.y - H)), sdEllipse(q, float2(0.0), float2(R, 11.0)));
    float handles = min(sdBox(q, float2(-R - 6.0, -H + 10.0), float2(7.0, 3.6), 3.4),
                        sdBox(q, float2(R + 6.0, -H + 10.0), float2(7.0, 3.6), 3.4));
    float rim = sdEllipse(q, float2(0.0, -H), float2(R + 2.5, 12.0));
    float dome = max(sdEllipse(q, float2(0.0, -H - 1.0), float2(R - 4.0, 25.0)), q.y + H + 1.0);
    float knob = min(sdBox(q, float2(0.0, -H - 29.0), float2(8.0, 4.5), 4.0),
                     sdBox(q, float2(0.0, -H - 24.0), float2(3.0, 2.5), 0.5));
    // Jade enamel, as deep as the text-contrast floor allows, with a brass knob.
    float3 deep = float3(0.30, 0.55, 0.40);       // shade side; the floor lifts it a little
    float3 mid = float3(0.36, 0.63, 0.47);
    float3 knobCol = float3(0.80, 0.64, 0.32);
    float3 shine = mix(mid, float3(1.0, 0.98, 0.9), 0.45);
    // Cylinder shading with the window light on the left, and a bright streak.
    float u = clamp(q.x / R, -1.0, 1.0);
    float3 bodyCol = mix(deep, mid, 0.25 + 0.75 * (1.0 - smoothstep(-0.8, 0.85, u)));
    bodyCol = mix(bodyCol, shine, 0.5 * exp(-sq((u + 0.68) / 0.09)) * smoothstep(-H + 6.0, -H + 16.0, q.y));
    bodyCol = mix(bodyCol, deep, 0.45 * smoothstep(-16.0, 4.0, q.y));
    bodyCol = mix(bodyCol, deep, 0.45 * fillOf(abs(q.y + H - 14.0) - 2.0, 1.5));  // under the rim
    col = mix(col, deep * 0.98, fillOf(handles, aa));
    col = mix(col, bodyCol, fillOf(body, aa));
    // The lid's flat edge ring, then its dome.
    float3 rimCol = mix(deep, mid, 0.4 + 0.6 * litL(q.x, R));
    rimCol = mix(rimCol, shine, 0.35 * fillOf(abs(rim + 1.0) - 0.6, aa) * step(-H, q.y));
    col = mix(col, rimCol, fillOf(rim, aa));
    float3 lidCol = mix(deep, mid, 0.35 + 0.65 * litL(q.x + (q.y + H) * 0.8, R));
    float2 hl = q - float2(-20.0, -H - 14.0);
    lidCol = mix(lidCol, shine, 0.45 * exp(-dot(hl, hl) / 60.0));
    col = mix(col, lidCol, fillOf(dome, aa));
    float3 brass = knobCol * (0.92 + 0.16 * litL(q.x, 8.0));
    float2 kh = q - float2(-3.5, -H - 31.0);
    brass = mix(brass, float3(1.0, 0.93, 0.72), 0.6 * exp(-dot(kh, kh) / 3.0));   // glint
    col = mix(col, brass, fillOf(knob, aa));
  }

  // --- Tea towel over the worktop's edge, sticker blue with white stripes. ---
  {
    float2 q = p - float2(-56.0, 0.0);
    // A little drape: wider and wavier toward the hem.
    float t = clamp((q.y - 4.0) / 80.0, 0.0, 1.0);
    float hw = 22.0 + 2.5 * t + 1.5 * sin(q.y / 9.0) * t;
    float hem = 84.0 + 3.0 * sin(q.x / 7.0);
    float d = max(abs(q.x - 1.5 * t * t) - hw, max(4.0 - q.y, q.y - hem));
    float fold = sdBox(q, float2(0.0, 0.0), float2(23.0, 5.0), 2.5);   // over the edge
    float m = fillOf(min(d, fold), aa);
    if (m > 0.0) {
      float3 blue = float3(0.29, 0.58, 0.86);
      float3 tc = blue * (0.93 + 0.12 * litL(q.x, 22.0) + 0.05 * sin(q.x / 4.0 + q.y / 30.0));
      float stripe = fillOf(abs(q.y - 60.0) - 2.2, aa) + fillOf(abs(q.y - 68.0) - 2.2, aa);
      tc = mix(tc, float3(0.97, 0.97, 0.95), clamp(stripe, 0.0, 1.0));
      tc = mix(tc, blue * 1.08, fillOf(fold, aa));
      tc *= 0.97 + 0.03 * noise(q * 1.3);                // woven texture
      col = mix(col, tc, m);
    }
  }

  // Readability floor: lift any pixel darker than floorRatio:1 against the
  // text toward the wall (lighter pixels are untouched), except the bare board.
  if (floorRatio > 1.01 && board < 1.0) {
    float floorLum = (lumOf(ink) + 0.05) * floorRatio - 0.05;
    if (lumOf(col) < floorLum) {
      float lo = 0.0, hi = 1.0;
      for (int k = 0; k < 10; k++) {
        float m = 0.5 * (lo + hi);
        if (lumOf(mix(col, wall, m)) < floorLum) lo = m; else hi = m;
      }
      col = mix(col, wall, hi * (1.0 - board));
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
    float y0 = -120.0 + abs(fi - 1.0) * 6.0;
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
  // On short cards the rail hangs low: keep the steam below the hanging board
  // (138 below the rail) instead of hazing over the utensils.
  a *= smoothstep(railShift() - 320.0 + 140.0, railShift() - 320.0 + 160.0, p.y);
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
  const { left, right, top, bottom } = KW.steam;
  const x = Math.max(0, Math.floor(width + left * s));
  const y = Math.max(0, Math.floor(counter + top * s));
  return {
    x,
    y,
    width: Math.ceil(width + right * s) - x,
    height: Math.ceil(counter + bottom * s) - y,
  };
}

/** The KitchenWiz monogram burned into the hanging board: an absolute SVG path
 * in a 129.5 x 100 box. shortcut: traced from the KW logo on kitchenwiz.se;
 * replace it with KitchenWiz's own vector file when it arrives. */
export const KITCHENWIZ_MONOGRAM =
  'M24.9 0.1C22.4 0.2 21.6 0.4 21.6 0.9C21.6 1.4 22.2 1.6 23.8 1.7C25.7 1.8 26.3 2.1 26.8 2.9C27.1 ' +
  '3.4 27.1 3.4 27.2 20.1C27.3 38.6 27.2 37.1 28.3 38.2C28.8 38.7 28.9 38.9 28.7 39.1C28.6 39.4 27 ' +
  '40 23.9 41.1C12.5 45.1 4 52.3 1 60.7C-0.5 64.7-0.3 67.8 1.5 70.8C2.6 72.7 5.6 74.7 7.3 74.8C9.1 ' +
  '74.9 9.2 74.6 7.7 73.3C3.6 69.3 4.5 62.2 10.3 54.5C14.2 49.3 22.9 42.8 26.9 42.3C27.8 42.2 27.9 ' +
  '42.3 27.6 43.2C27.4 43.7 27.3 44.9 27.2 47.7C27.1 52.8 27.1 52.8 24 53C21.6 53.2 20.9 53.6 21.8 ' +
  '54.4C22.1 54.7 22.4 54.7 26.8 54.7C31.4 54.7 31.4 54.7 32.4 54.2C33.5 53.8 33.5 53.8 33.7 54.2C3' +
  '4.5 55.2 33.6 57.9 31.1 61.5C28.1 66.1 22.1 71.5 17.7 73.5C16.3 74.2 16 74.5 16.2 74.7C16.8 75.5' +
  ' 21.2 74.3 24.6 72.4C30.2 69.4 34 65.1 35.6 60.2C36.2 58.5 36.3 57.6 36.6 55.3C36.6 54.8 36.8 54' +
  '.3 36.9 54.1C37.2 53.8 37.2 53.8 38.3 54.2C39.4 54.7 39.4 54.7 42.2 54.7C45.1 54.7 45.8 54.5 45.' +
  '9 54C46 53.5 45.3 53.2 43.7 53.1C40.8 52.8 40.9 52.8 40.8 46.6C40.7 42.5 40.6 41.6 40.4 40.9C39.' +
  '8 39 39.4 38.7 38 38.7C37 38.7 34.3 38.1 34 37.9C33.6 37.5 34.3 37.3 36.9 37.4C38.2 37.5 39.3 37' +
  '.4 39.4 37.4C40.1 37 40.8 34.6 40.8 32.4C40.8 30.4 41 29.5 41.4 29.2C42.1 28.7 42.6 29.1 45.7 32' +
  '.9C46.8 34.3 48.1 35.9 48.5 36.4C49 36.9 49.3 37.4 49.3 37.5C49.3 37.8 48.4 38 45.6 37.9C43.6 37' +
  '.9 42.8 37.9 42.4 38.1C41.6 38.4 41.7 38.5 44.5 39.8C47.8 41.3 49.2 43.8 49.2 47.7C49.2 50.4 48.' +
  '6 52.7 47.6 53.8C47.2 54.3 47.1 54.6 47.1 55C47.1 57.9 41.2 67.4 32.5 78.7C28.7 83.6 23.6 89.7 2' +
  '0.1 93.6C17 96.9 16.8 97.3 16.8 98.3C16.8 98.9 17.3 99.6 18.1 99.8C18.8 100.1 20.7 100 21.7 99.7' +
  'C24.4 99 32.3 94.3 38.3 89.8C40.3 88.3 42.3 86.9 48 83.1C55.9 77.8 60.3 74.7 65.7 70.6C67.2 69.4' +
  ' 67.6 69.2 68.2 69.2C69.4 69.2 69.5 70.5 68.5 73.2C67.8 75 67.1 77.1 66.3 79.9C64.5 85.4 62.5 90' +
  '.2 60.4 93.9C59.2 96.1 59 96.5 59 97.5C59 100.9 64.5 100.5 69.2 96.7C70.5 95.7 74.4 92.3 76.4 90' +
  '.4C77.3 89.5 78.7 88.4 79.5 87.7C80.4 87 82.2 85.6 83.6 84.6C84.9 83.5 89.6 80 93.9 76.7C116.3 5' +
  '9.9 123.7 53.4 127.6 47.5C130.2 43.3 130.2 39.9 127.5 37.1C126 35.7 123.7 34.7 121.8 34.7C120.4 ' +
  '34.7 120.2 35.2 120.8 37.3C121.8 41.2 119.5 47.4 114.4 54.1C110.7 59 106 63.6 97.3 70.8C92.1 75.' +
  '2 85.7 80.6 82.8 83.1C79.8 85.6 79.3 86 78.5 86.4C77.1 87.1 76.9 86.3 78 83.7C79.9 78.7 80.6 76.' +
  '8 81.1 74.8C81.4 73.9 81.6 73 81.7 72.9C81.8 72.7 82.1 71.8 82.3 70.9C82.6 69.9 83 68.5 83.2 67.' +
  '7C83.4 66.9 83.8 65.7 83.9 64.9C84.4 62.8 84.8 62.1 86.5 60.5C87.3 59.7 88.5 58.6 89.1 58.2C95.9' +
  ' 52.8 97.6 50.8 97.7 47.5C97.7 46 97.3 45 96.4 44.2C95.3 43.2 94.7 43 92.7 43C91 43.1 90.9 43.1 ' +
  '89.3 43.7C86.2 44.9 83.6 46.6 80.1 49.9C77.5 52.4 76.9 52.7 76.9 51.6C76.9 50.6 76.3 49.8 72.3 4' +
  '4.8C68.3 39.8 57.7 26.6 54.7 23C52.5 20.3 52.3 19.6 53 18.4C53.5 17.7 63.2 9.2 67.2 6C71.6 2.5 7' +
  '2.6 1.9 75.2 1.7C77.2 1.6 77.6 1.5 77.6 0.9C77.5 0.2 76.9 0.1 72.1 0C66.4-0.1 62.7 0.1 62.3 0.5C' +
  '61.6 1 62.1 1.5 63.6 1.7C66.6 2.2 65.9 4 60.9 8.3C58.2 10.7 50.9 16.9 48 19.5C46.5 20.7 44.8 22.' +
  '2 44.2 22.7C42.5 24.2 41.8 24.4 41.2 23.6C40.7 23 40.7 3.9 41.1 3C41.6 2.1 42.2 1.8 44.1 1.7C46.' +
  '4 1.6 47.1 1 45.7 0.3C45.3 0 29.4-0.1 24.9 0.1ZM95.3 44.4C96.3 45.1 97 46.6 96.7 47.7C96.2 50.3 ' +
  '93.8 53.3 89.9 56.4C87.7 58.1 86.3 58.3 86.3 56.8C86.3 54.5 89.3 47.8 91.3 45.7C92.7 44.2 94.3 4' +
  '3.7 95.3 44.4ZM34.6 49.4C35.1 49.7 36.2 51.3 36.2 51.8C36.1 52.3 35.7 52.3 35.2 51.9C34.8 51.7 3' +
  '4.7 51.6 34.2 51.8C33.5 52 33 51.6 32.9 50.6C32.7 49.4 33.6 48.9 34.6 49.4ZM63.1 53.5C63.4 54.1 ' +
  '64.2 54.6 64.8 54.7C65.2 54.7 67.7 54.7 70.5 54.6C73.2 54.5 75.5 54.5 75.5 54.5C75.7 54.7 75.1 5' +
  '6.3 74 58.5C73.3 59.9 72.5 61.7 72.2 62.5C71.6 64.3 71.2 64.7 70 66C67.9 68 67.1 68.6 64.9 70.1C' +
  '56.2 75.9 49.7 80.3 46.6 82.4C42.8 85 41.2 85.8 41.1 85C41 84.5 41.4 83.9 47.1 77.4C53.4 70 58.5' +
  ' 62.5 60.4 57.4C60.7 56.7 61.2 55.6 61.4 55C61.9 53.9 62.1 53.5 62.4 52.2L62.6 51.6L62.8 52.4C62' +
  '.9 52.8 63 53.3 63.1 53.5Z';
export const KITCHENWIZ_MONOGRAM_BOX = { width: 129.5, height: 100 } as const;
/** Burnt brown: on its own it keeps the scene's text-contrast floor. Drawn a
 * little see-through, so the board's grain shows through the burn. */
export const KITCHENWIZ_MONOGRAM_COLOR = '#a88058';
export const KITCHENWIZ_MONOGRAM_OPACITY = 0.9;

/** The walnut board on the worktop (the shader's board block: centre
 * (-300, -24), 76 x 16 half-size, tilted, with a 4.5 pt side), in screen
 * points with a little margin. The readability floor skips the bare board, so
 * the art script's contrast check skips this rect too. */
export function kitchenwizBoardRect(width: number, height: number) {
  const s = kitchenwizScale(width, height);
  const counter = height - 92 * s;
  const x = Math.max(0, Math.floor(width - 381 * s));
  const y = Math.floor(counter - 47 * s);
  return {
    x,
    y,
    width: Math.ceil(width - 219 * s) - x,
    height: Math.ceil(counter + 3 * s) - y,
  };
}

/** Where the monogram sits on the board, in screen points: 90 design points
 * below the rail, a little below the board body's centre (88), so it reads as
 * centred under the handle; 50 design points tall. */
export function kitchenwizMonogramRect(width: number, height: number) {
  const s = kitchenwizScale(width, height);
  const h = 50 * s;
  const w = (h * KITCHENWIZ_MONOGRAM_BOX.width) / KITCHENWIZ_MONOGRAM_BOX.height;
  const counter = height - 92 * s;
  // railShift() in GEOMETRY: the rail's y in local design points.
  const rail = Math.max(
    Math.min((KW.railAt * height - counter) / s, KW.railLowest),
    (KW.railTop - counter) / s + 9,
  );
  const cx = width - 62 * s;
  const cy = counter + (rail + 90) * s;
  return { x: cx - w / 2, y: cy - h / 2, width: w, height: h };
}
