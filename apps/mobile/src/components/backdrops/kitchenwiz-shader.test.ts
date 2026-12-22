import {
  KITCHENWIZ_SCENE,
  KITCHENWIZ_STEAM,
  kitchenwizBoardRect,
  kitchenwizMonogramRect,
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
    [176, 160],
    [380, 170],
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

const SIZES = [
  [390, 790],
  [402, 756],
  [820, 1180],
  [1180, 720],
  [160, 210],
  // Picker card bodies (phone grid, tablet row; render-picker-thumbnails.cjs),
  // where the rail's top margin wins.
  [176, 160],
  [380, 170],
];

describe('kitchenwizBoardRect', () => {
  test('mirrors the board block in the shader', () => {
    expect(KITCHENWIZ_SCENE).toContain(
      'float2 q = rot(p - float2(-300.0, -24.0), -0.04);\n' +
        '    float topFace = sdBox(q, float2(0.0), float2(76.0, 16.0), 10.0);\n' +
        '    float side = sdBox(q, float2(0.0, 4.5), float2(76.0, 16.0), 10.0);',
    );
  });

  // The board's corners back in scene space: q = rot(p - centre, -0.04), and
  // rot() is its own inverse with the angle negated.
  const a = -0.04;
  const corners = [-76, 76].flatMap((x) =>
    [-16, 16 + 4.5].map((y) => [
      -300 + Math.cos(a) * x - Math.sin(a) * y,
      -24 + Math.sin(a) * x + Math.cos(a) * y,
    ]),
  );

  test.each(SIZES)('holds the whole board at %i × %i', (width, height) => {
    const s = kitchenwizScale(width, height);
    const counter = height - 92 * s;
    const rect = kitchenwizBoardRect(width, height);
    for (const [x, y] of corners) {
      const sx = width + x * s;
      const sy = counter + y * s;
      expect(sx).toBeGreaterThanOrEqual(rect.x);
      expect(sx).toBeLessThanOrEqual(rect.x + rect.width);
      expect(sy).toBeGreaterThanOrEqual(rect.y);
      expect(sy).toBeLessThanOrEqual(rect.y + rect.height);
    }
  });
});

describe('kitchenwizMonogramRect', () => {
  test('mirrors the rail and the maple board in the shader', () => {
    expect(KITCHENWIZ_SCENE).toContain(
      'float rail = min((0.16 * size.y - counterY()) / kScale(), -390.0);\n' +
        '  return max(rail, (8.0 - counterY()) / kScale() + 9.0) + 320.0;',
    );
    expect(KITCHENWIZ_SCENE).toContain('float2 q = pr - float2(-62.0, 0.0);');
    expect(KITCHENWIZ_SCENE).toContain(
      'float body = sdBox(q, float2(0.0, -232.0), float2(38.0, 50.0), 15.0);',
    );
  });

  // The board body from the shader: drawn as if the rail were at -320, so its
  // centre hangs 88 below the rail, 38 x 50 half-size.
  test.each(SIZES)('sits inside the maple board at %i × %i', (width, height) => {
    const s = kitchenwizScale(width, height);
    const counter = height - 92 * s;
    const rail = Math.max(
      Math.min((0.16 * height - counter) / s, -390),
      (8 - counter) / s + 9,
    );
    const cx = width - 62 * s;
    const cy = counter + (rail + 88) * s;
    const rect = kitchenwizMonogramRect(width, height);
    expect(rect.x).toBeGreaterThan(cx - 38 * s);
    expect(rect.x + rect.width).toBeLessThan(cx + 38 * s);
    expect(rect.y).toBeGreaterThan(cy - 50 * s);
    expect(rect.y + rect.height).toBeLessThan(cy + 50 * s);
  });

  test.each(SIZES)('sits on screen, right of centre, at %i × %i', (width, height) => {
    const rect = kitchenwizMonogramRect(width, height);
    expect(rect.x).toBeGreaterThan(width / 2);
    expect(rect.x + rect.width).toBeLessThan(width);
    expect(rect.y).toBeGreaterThan(0);
    expect(rect.y + rect.height).toBeLessThan(height);
  });

  test('hangs near the top of a phone scene, above the worktop', () => {
    const rect = kitchenwizMonogramRect(402, 756);
    expect(rect.y).toBeLessThan(756 * 0.35);
  });
});
