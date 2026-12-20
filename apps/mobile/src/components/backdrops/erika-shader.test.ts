import {
  ERIKA_LANTERN,
  ERIKA_LIGHT,
  erikaCeilTop,
  erikaLanternBox,
  erikaLanternMotion,
  erikaLightFrame,
} from './erika-shader';

const uniforms = (shader: string) =>
  [...shader.matchAll(/^uniform \w+ (\w+);/gm)].map((m) => m[1]).sort();

describe('Erika uniforms', () => {
  it('gives each shader exactly the uniforms it declares', () => {
    // ErikaScene (FriendBackdrops.tsx) adds the scene's own values to the frame's.
    const light = ['size', 'bg', 'ceilTop', ...Object.keys(erikaLightFrame(390, 700, 3))];
    const lantern = ['size', 'ink', 'ceilRatio', ...Object.keys(erikaLanternMotion(3))];
    expect(light.sort()).toEqual(uniforms(ERIKA_LIGHT));
    expect(lantern.sort()).toEqual(uniforms(ERIKA_LANTERN));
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
    expect(erikaCeilTop([1, 1, 1], 1)).toBeGreaterThan(100);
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
