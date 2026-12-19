import {
  FLAKES,
  flakePose,
  LEDGE_ABOVE,
  LEDGE_HEIGHT,
  LEDGE_MAX_OVERHANG,
  SETTLE_SECONDS,
  snowLedgePaths,
} from './header-snow';

const WIDTH = 402;
const HEIGHT = 110;

/** The on-curve points of an outline (the end point of each segment). */
function outlinePoints(d: string) {
  return [...d.matchAll(/(?:^M|C(?:\S+ \S+ ){2})(-?[\d.]+) (-?[\d.]+)/g)].map(
    (m): [number, number] => [Number(m[1]), Number(m[2])],
  );
}

describe('flakePose', () => {
  test('fades the snow in when it starts', () => {
    const start = FLAKES.map((flake) => flakePose(flake, 0, WIDTH, HEIGHT).alpha);
    expect(Math.max(...start)).toBe(0);
    const later = FLAKES.map((flake) => flakePose(flake, 2, WIDTH, HEIGHT).alpha);
    expect(later.filter((alpha) => alpha > 0).length).toBeGreaterThan(FLAKES.length / 2);
  });

  test('keeps flakes inside the box, give or take their size and sway', () => {
    for (const flake of FLAKES) {
      for (let t = 0; t < 30; t += 0.37) {
        const pose = flakePose(flake, t, WIDTH, HEIGHT);
        const reach = flake.size + flake.sway + 10;
        expect(pose.x).toBeGreaterThanOrEqual(-reach - flake.sway);
        expect(pose.x).toBeLessThanOrEqual(WIDTH + reach + flake.sway);
        expect(pose.y).toBeGreaterThanOrEqual(-flake.size);
        expect(pose.y).toBeLessThanOrEqual(HEIGHT + flake.size);
      }
    }
  });

  test('with stopAt, no snow is left once the last flakes have fallen', () => {
    const stopAt = 4;
    const visible = (t: number) =>
      FLAKES.filter((flake) => flakePose(flake, t, WIDTH, HEIGHT, stopAt).alpha > 0)
        .length;
    expect(visible(3)).toBeGreaterThan(0);
    expect(visible(stopAt + SETTLE_SECONDS + 0.01)).toBe(0);
    expect(visible(60)).toBe(0);
  });
});

describe('snowLedgePaths', () => {
  test('is the same shape every time for a width', () => {
    expect(snowLedgePaths(WIDTH)).toEqual(snowLedgePaths(WIDTH));
    expect(snowLedgePaths(WIDTH).body).not.toEqual(snowLedgePaths(360).body);
  });

  test.each([320, 360, 402, 768, 1024])('stays in its box at %i dp', (width) => {
    const { body, crest } = snowLedgePaths(width);
    for (const [, y] of [...outlinePoints(body), ...outlinePoints(crest)]) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(LEDGE_HEIGHT);
      // Hangs no further than the limit, clear of the first date pill.
      expect(y - LEDGE_ABOVE).toBeLessThanOrEqual(LEDGE_MAX_OVERHANG);
    }
  });

  test.each([320, 402, 1024])('stays low under the avatar at %i dp', (width) => {
    const top = outlinePoints(snowLedgePaths(width).body).filter(
      ([x, y]) => y < LEDGE_ABOVE && x >= width - 50 && x <= width - 26,
    );
    expect(top.length).toBeGreaterThan(0);
    for (const [, y] of top) expect(LEDGE_ABOVE - y).toBeLessThanOrEqual(9.5);
  });

  test('is deeper on the right than on the left', () => {
    const top = outlinePoints(snowLedgePaths(WIDTH).body).filter(
      ([, y]) => y < LEDGE_ABOVE,
    );
    const depth = (from: number, to: number) => {
      const ys = top.filter(([x]) => x >= from && x < to).map(([, y]) => LEDGE_ABOVE - y);
      return ys.reduce((a, b) => a + b, 0) / ys.length;
    };
    expect(depth(WIDTH * 0.7, WIDTH)).toBeGreaterThan(depth(0, WIDTH * 0.3));
  });
});
