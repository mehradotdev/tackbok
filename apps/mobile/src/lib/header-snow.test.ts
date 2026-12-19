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
/** Points along an M/C/L/Z path, sampling each cubic, so overshoot between ends counts. */
function outlinePoints(d: string) {
  const points: [number, number][] = [];
  let at: [number, number] = [0, 0];
  for (const [, cmd, args] of d.matchAll(/([MCLZ])([^MCLZ]*)/g)) {
    const n = args!.trim().split(/\s+/).filter(Boolean).map(Number);
    if (cmd === 'C') {
      const [x1, y1, x2, y2, x, y] = n as [
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      for (let i = 1; i <= 24; i++) {
        const t = i / 24;
        const u = 1 - t;
        const bez = (a: number, b: number, c: number, e: number) =>
          u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e;
        points.push([bez(at[0], x1, x2, x), bez(at[1], y1, y2, y)]);
      }
      at = [x, y];
    } else if (cmd === 'M' || cmd === 'L') {
      at = [n[0]!, n[1]!];
      points.push(at);
    }
  }
  return points;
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

  test.each([320, 360, 402, 768, 1024])(
    'stays low under the cloud and avatar buttons at %i dp',
    (width) => {
      const top = outlinePoints(snowLedgePaths(width).body).filter(
        // Up to 160 dp from the end: the buttons move inwards by the safe-area
        // inset in landscape on a notched iPhone.
        ([x, y]) => y < LEDGE_ABOVE && x >= width - 160 && x <= width - 8,
      );
      expect(top.length).toBeGreaterThan(0);
      for (const [, y] of top) expect(LEDGE_ABOVE - y).toBeLessThanOrEqual(7);
    },
  );

  test('is deeper on the left, away from the buttons, than on the right', () => {
    const top = outlinePoints(snowLedgePaths(WIDTH).body).filter(
      ([, y]) => y < LEDGE_ABOVE,
    );
    const depth = (from: number, to: number) => {
      const ys = top.filter(([x]) => x >= from && x < to).map(([, y]) => LEDGE_ABOVE - y);
      return ys.reduce((a, b) => a + b, 0) / ys.length;
    };
    expect(depth(0, WIDTH * 0.3)).toBeGreaterThan(depth(WIDTH * 0.7, WIDTH));
  });
});
