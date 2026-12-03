/**
 * One wipe between two theme pictures, drawn with a paint-brush edge.
 *
 * - kind 0: a straight edge moving along `dirv`.
 * - kind 1: a fan pivoting at `center`, on or below the bottom edge (spin 1
 *   clockwise, -1 anticlockwise). It sweeps only the angle the screen covers, so
 *   a pivot far below turns gently, like a large wheel.
 * - kind 2: a circle opening from `center`.
 *
 * `plain.x` / `plain.y` draw the from / to side as its background colour
 * instead of its picture. Behind the footer each side fades into its own
 * background colour (`veil`: top y, bottom y, strength), so the text keeps its
 * contrast and the fade travels with the wipe.
 *
 * SkSL notes: value-noise hashes (no sin()), so GPUs and CPUs agree.
 */
export const WIPE_SKSL = `
uniform shader fromImg;
uniform shader toImg;
uniform float progress;
uniform float kind;
uniform float2 dirv;
uniform float2 center;
uniform float spin;
uniform float2 size;
uniform float seed;
uniform float2 plain;
uniform float3 bgFrom;
uniform float3 bgTo;
uniform float3 veil;

float hash12(float2 p) {
  float3 p3 = fract(float3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Angle from the pivot: 0 to the right, pi to the left, above the pivot only.
float fanAngle(float2 v) {
  return clamp(atan(max(-v.y, 0.0), v.x + 0.0001), 0.0, 3.14159265);
}

float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + float2(1.0, 0.0)), u.x),
             mix(hash12(i + float2(0.0, 1.0)), hash12(i + float2(1.0, 1.0)), u.x), u.y);
}

half4 main(float2 xy) {
  float3 a = plain.x > 0.5 ? bgFrom : float3(fromImg.eval(xy).rgb);
  float3 b = plain.y > 0.5 ? bgTo : float3(toImg.eval(xy).rgb);
  float fade = veil.z * smoothstep(veil.x, veil.y, xy.y);
  a = mix(a, bgFrom, fade);
  b = mix(b, bgTo, fade);

  float field;
  float bristle;
  if (kind < 0.5) {
    float2 d = normalize(dirv);
    float q0 = 0.0;
    float q1 = size.x * d.x;
    float q2 = size.y * d.y;
    float q3 = dot(size, d);
    float lo = min(min(q0, q1), min(q2, q3));
    float hi = max(max(q0, q1), max(q2, q3));
    field = (dot(xy, d) - lo) / max(hi - lo, 0.001);
    float t = dot(xy, float2(-d.y, d.x)) / 390.0;
    bristle = vnoise(float2(t * 34.0, seed)) * 0.07 + vnoise(float2(t * 5.0, seed + 7.0)) * 0.11;
  } else if (kind < 1.5) {
    float2 v = xy - center;
    // The screen's corners bound the angles it covers.
    float a0 = fanAngle(-center);
    float a1 = fanAngle(float2(size.x, 0.0) - center);
    float a2 = fanAngle(float2(0.0, size.y) - center);
    float a3 = fanAngle(size - center);
    float lo = min(min(a0, a1), min(a2, a3));
    float hi = max(max(a0, a1), max(a2, a3));
    float u = (fanAngle(v) - lo) / max(hi - lo, 0.001);
    field = spin > 0.0 ? 1.0 - u : u;
    float r = length(v) / 390.0;
    bristle = vnoise(float2(r * 34.0, seed)) * 0.07 + vnoise(float2(r * 5.0, seed + 7.0)) * 0.11;
  } else {
    float2 v = xy - center;
    float far = max(max(length(center), length(center - float2(size.x, 0.0))),
                    max(length(center - float2(0.0, size.y)), length(center - size)));
    float len = length(v);
    field = len / far;
    float2 dir = v / max(len, 0.001);
    bristle = vnoise(dir * 5.0 + seed) * 0.10 + vnoise(dir * 22.0 + seed + 3.0) * 0.06;
  }
  // Paint-brush edge: bristle streaks along the edge plus dry-brush grain.
  field += bristle + vnoise(xy * 0.22 + seed) * 0.03;
  float soft = 0.02;
  float front = progress * (1.21 + soft * 2.0) - soft;
  float m = 1.0 - smoothstep(front - soft, front + soft, field);
  return half4(half3(mix(a, b, m)), 1.0);
}
`;
