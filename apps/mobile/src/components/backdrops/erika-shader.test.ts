import {
  erikaCeilTop,
  erikaLanternBox,
  erikaLanternMotion,
  erikaLightFrame,
} from './erika-shader';

describe('erikaLightFrame', () => {
  it('packs the lit fireflies first and pads the rest with zeros', () => {
    for (let time = 0; time < 30; time += 0.37) {
      const { flies } = erikaLightFrame(393, 852, time);
      expect(flies).toHaveLength(48);
      const brightness = flies.filter((_, i) => i % 3 === 2);
      const lit = brightness.findIndex((on) => on <= 0);
      const count = lit === -1 ? 16 : lit;
      expect(brightness.slice(0, count).every((on) => on > 0 && on <= 1)).toBe(true);
      expect(flies.slice(count * 3).every((v) => v === 0)).toBe(true);
      // Lit fireflies stay on screen (their homes plus the drift).
      for (let i = 0; i < count; i++) {
        expect(flies[i * 3]).toBeGreaterThan(0);
        expect(flies[i * 3]).toBeLessThan(393 + 26);
        expect(flies[i * 3 + 1]).toBeGreaterThan(852 * 0.34 - 16);
      }
    }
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
