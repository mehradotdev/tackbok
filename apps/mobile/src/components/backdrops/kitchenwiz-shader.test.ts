import {
  KITCHENWIZ_STEAM,
  kitchenwizScale,
  kitchenwizSteamBox,
} from './kitchenwiz-shader';

/** A `const float NAME = value;` from the shader source. */
function shaderConstant(name: string) {
  const match = KITCHENWIZ_STEAM.match(new RegExp(`const float ${name} = (-?[\\d.]+);`));
  if (!match) throw Error(`${name} is not in the shader`);
  return Number(match[1]);
}

test('kitchenwizScale matches kScale() in the shader', () => {
  expect(KITCHENWIZ_STEAM).toContain(
    'float kScale() { return min(size.x / 390.0, sqrt(size.y / 800.0)); }',
  );
  expect(kitchenwizScale(390, 800)).toBe(1);
  expect(kitchenwizScale(176, 160)).toBeCloseTo(Math.sqrt(0.2));
  expect(kitchenwizScale(200, 3200)).toBeCloseTo(200 / 390);
});

describe('kitchenwizSteamBox', () => {
  // Mirrors kScale(), counterY() and toLocal() in the shader's GEOMETRY.
  test.each([
    [390, 790],
    [820, 1180],
    [1180, 720],
    [160, 210],
  ])('covers the steam edges the shader fades within at %i × %i', (width, height) => {
    const s = kitchenwizScale(width, height);
    const counter = height - 92 * s;
    const toScreenX = (x: number) => width + x * s;
    const toScreenY = (y: number) => counter + y * s;
    const box = kitchenwizSteamBox(width, height);

    expect(box.x).toBeLessThanOrEqual(
      Math.max(0, toScreenX(shaderConstant('STEAM_LEFT'))),
    );
    expect(box.x + box.width).toBeGreaterThanOrEqual(
      toScreenX(shaderConstant('STEAM_RIGHT')),
    );
    expect(box.y).toBeLessThanOrEqual(
      Math.max(0, toScreenY(shaderConstant('STEAM_TOP'))),
    );
    expect(box.y + box.height).toBeGreaterThanOrEqual(
      toScreenY(shaderConstant('STEAM_BOTTOM')),
    );
  });
});
