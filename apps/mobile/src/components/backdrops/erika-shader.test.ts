import {
  ERIKA_LIGHT,
  erikaCeilTop,
  erikaLanternBox,
  erikaLanternMotion,
  erikaLightFrame,
} from './erika-shader';

describe('erikaLightFrame', () => {
  it('sets every firefly uniform the shader declares', () => {
    const declared = [...ERIKA_LIGHT.matchAll(/uniform float3 (fly\d+);/g)].map(
      (m) => m[1],
    );
    expect(declared).toHaveLength(16);
    let lit = 0;
    for (let time = 0; time < 30; time += 0.37) {
      const frame = erikaLightFrame(393, 852, time);
      for (const name of declared) {
        const [x, y, on] = frame[name as `fly${number}`];
        expect(on).toBeGreaterThanOrEqual(0);
        expect(on).toBeLessThanOrEqual(1);
        if (on === 0) {
          expect([x, y]).toEqual([0, 0]);
          continue;
        }
        lit++;
        // Lit fireflies stay on screen (their homes plus the drift).
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(393 + 26);
        expect(y).toBeGreaterThan(852 * 0.34 - 16);
      }
    }
    expect(lit).toBeGreaterThan(0);
  });

  it('hangs the flame 81 design points below the hook when the lantern is still', () => {
    // At time 0 the sway is 0, so the flame is straight below the hook.
    const { flame } = erikaLightFrame(390, 700, 0);
    const box = erikaLanternBox(390, 700);
    // lanternHook() and branchY() in the shader, at scale 1.
    const hookX = 390 - 96;
    const hookY = 700 * 0.2 + 96 * 0.1 + 96 * 96 * 0.00055 + 3 * Math.sin(96 / 23) + 4;
    expect(flame[0]).toBeCloseTo(hookX);
    expect(flame[1]).toBeCloseTo(hookY + 60 * 1.35);
    expect(box).toMatchObject({ x: Math.floor(hookX - 30), y: Math.floor(hookY - 4) });
  });

  it('shares the lantern motion with the lantern shader', () => {
    const time = 12.3;
    const { sway, flick } = erikaLanternMotion(time);
    expect(Math.abs(sway)).toBeLessThanOrEqual(0.035);
    expect(flick).toBeGreaterThan(0.7);
    expect(flick).toBeLessThan(1.1);
    expect(erikaLightFrame(390, 700, time).flick).toBe(flick);
  });
});

describe('erikaCeilTop', () => {
  it('leaves the light unbent without a ceiling', () => {
    expect(erikaCeilTop([1, 1, 1], 1)).toBeGreaterThan(100);
  });

  it('keeps the ceiling ceilRatio below the ink', () => {
    // White ink (luminance 1) at 4.5:1 leaves (1 + 0.05) / 4.5 - 0.05.
    expect(erikaCeilTop([1, 1, 1], 4.5)).toBeCloseTo(1.05 / 4.5 - 0.05);
  });
});
