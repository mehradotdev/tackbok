import {
  ERIKA_LANTERN,
  ERIKA_LIGHT,
  erikaCeilTop,
  erikaLanternBox,
  erikaLanternMotion,
  erikaLightFrame,
} from './erika-shader';

/** Each uniform's name and how many numbers it takes (float, float2, float3). */
const uniforms = (shader: string) =>
  Object.fromEntries(
    [...shader.matchAll(/^uniform float(\d?) (\w+);/gm)].map((m) => [
      m[2],
      Number(m[1] || 1),
    ]),
  );
const sizes = (values: Record<string, number | number[]>) =>
  Object.fromEntries(
    Object.entries(values).map(([name, v]) => [name, Array.isArray(v) ? v.length : 1]),
  );

describe('Erika uniforms', () => {
  it('gives each shader exactly the uniforms it declares, at the right sizes', () => {
    // As ErikaScene (FriendBackdrops.tsx) adds the scene's own values to the frame's.
    const scene = {
      size: [390, 700],
      bg: [0.1, 0.1, 0.1],
      ink: [1, 1, 1],
      ceilRatio: 4.5,
    };
    const light = {
      size: scene.size,
      bg: scene.bg,
      ceilTop: erikaCeilTop(scene.ink, scene.ceilRatio),
      ...erikaLightFrame(390, 700, 3),
    };
    const lantern = {
      size: scene.size,
      ink: scene.ink,
      ceilRatio: scene.ceilRatio,
      ...erikaLanternMotion(3),
    };
    expect(sizes(light)).toEqual(uniforms(ERIKA_LIGHT));
    expect(sizes(lantern)).toEqual(uniforms(ERIKA_LANTERN));
  });
});

describe('erikaLightFrame', () => {
  it('lights fireflies on screen and zeroes the dark ones', () => {
    const width = 393;
    const height = 852;
    const s = Math.min(width / 390, height / 700);
    let lit = 0;
    for (let time = 0; time < 30; time += 0.37) {
      const frame = erikaLightFrame(width, height, time);
      for (let i = 0; i < 16; i++) {
        const [x, y, on] = frame[`fly${i}`];
        expect(on).toBeGreaterThanOrEqual(0);
        expect(on).toBeLessThanOrEqual(1);
        if (on === 0) {
          expect([x, y]).toEqual([0, 0]);
          continue;
        }
        lit++;
        // Homes lie in 0.22-0.98 W and 0.34-0.96 H; the drift is 26 by 16 design points.
        expect(x).toBeGreaterThanOrEqual(width * 0.22 - 26 * s);
        expect(x).toBeLessThanOrEqual(width * 0.98 + 26 * s);
        expect(y).toBeGreaterThanOrEqual(height * 0.34 - 16 * s);
        expect(y).toBeLessThanOrEqual(height * 0.96 + 16 * s);
      }
    }
    expect(lit).toBeGreaterThan(0);
  });

  it('places fireflies as the old shader did, in double precision', () => {
    // Worked out independently from the old SkSL loop (homes, drift, blink) in
    // Python, at 390 x 700 (scale 1) and 12 s.
    const frame = erikaLightFrame(390, 700, 12);
    const expected: Record<string, number[]> = {
      fly5: [299.23182502489226, 442.87624540447706, 1],
      fly12: [154.07241727427174, 370.5475733175626, 0.9859243781286375],
      fly0: [0, 0, 0],
    };
    for (const [name, [x, y, on]] of Object.entries(expected)) {
      const [fx, fy, fon] = frame[name as `fly${number}`];
      expect(fx).toBeCloseTo(x, 6);
      expect(fy).toBeCloseTo(y, 6);
      expect(fon).toBeCloseTo(on, 6);
    }
  });

  it('hangs the flame 81 design points below the hook, swung by the sway', () => {
    // lanternHook() and branchY() in the shader, at scale 1.
    const hookX = 390 - 96;
    const hookY = 700 * 0.2 + 96 * 0.1 + 96 * 96 * 0.00055 + 3 * Math.sin(96 / 23) + 4;
    expect(erikaLanternBox(390, 700)).toMatchObject({
      x: Math.floor(hookX - 30),
      y: Math.floor(hookY - 4),
    });
    // At 2.5 s the 10 s swing is at its widest: 0.035 rad, flame to the left.
    const { flame } = erikaLightFrame(390, 700, 2.5);
    const sway = erikaLanternMotion(2.5).sway;
    expect(sway).toBeCloseTo(0.035);
    expect(flame[0]).toBeCloseTo(hookX - Math.sin(0.035) * 81);
    expect(flame[1]).toBeCloseTo(hookY + Math.cos(0.035) * 81);
  });
});

describe('erikaLanternMotion', () => {
  it('repeats every minute', () => {
    for (const time of [0.4, 17.3, 59.9]) {
      const now = erikaLanternMotion(time);
      const later = erikaLanternMotion(time + 60 * 7);
      expect(later.sway).toBeCloseTo(now.sway, 9);
      expect(later.flick).toBeCloseTo(now.flick, 9);
    }
  });

  it('sways and flickers as the old shader did', () => {
    // Worked out independently from lanternSway() and lanternFlicker() in Python.
    expect(erikaLanternMotion(7).sway).toBeCloseTo(-0.033286978070330375, 9);
    expect(erikaLanternMotion(7).flick).toBeCloseTo(0.905463650019614, 9);
    expect(erikaLanternMotion(41.3).flick).toBeCloseTo(0.9004594909311199, 9);
  });

  it('keeps the flicker in its range', () => {
    for (let time = 0; time < 120; time += 0.13) {
      const { flick } = erikaLanternMotion(time);
      expect(flick).toBeGreaterThanOrEqual(0.8);
      expect(flick).toBeLessThanOrEqual(1.06);
    }
  });
});

describe('erikaCeilTop', () => {
  it('leaves the light unbent without a ceiling', () => {
    expect(erikaCeilTop([1, 1, 1], 1)).toBe(1e4);
  });

  it('keeps the ceiling ceilRatio below the ink', () => {
    // White ink (luminance 1) at 4.5:1 leaves (1 + 0.05) / 4.5 - 0.05.
    expect(erikaCeilTop([1, 1, 1], 4.5)).toBeCloseTo(1.05 / 4.5 - 0.05);
    // Mid grey: ((0.5 + 0.055) / 1.055) ^ 2.4 = 0.2140 linear.
    expect(erikaCeilTop([0.5, 0.5, 0.5], 1.5)).toBeCloseTo(
      (0.214 + 0.05) / 1.5 - 0.05,
      3,
    );
    // Very dark channels use the linear segment: 0.04 / 12.92.
    expect(erikaCeilTop([0.04, 0.04, 0.04], 1.02)).toBeCloseTo(
      (0.04 / 12.92 + 0.05) / 1.02 - 0.05,
      9,
    );
  });
});
