import { THEME_IDS } from '~/lib/theme/themes';
import { getThemeDefinition } from '~/lib/theme/theme-tokens';
import {
  CONFETTI_MIN_CONTRAST,
  CONFETTI_PIECE_RADIUS,
  CONFETTI_SECONDS,
  contrastRatio,
  createConfetti,
  getConfettiColors,
  getConfettiCount,
  getConfettiPose,
  getConfettiShapes,
  getDimmedBackground,
  getStillConfetti,
  isOnCard,
  STILL_SCATTER_SECONDS,
} from './milestone-confetti';

const CARD = { x: 16, y: 200, width: 358, height: 470 };

describe('confetti colours', () => {
  test.each(THEME_IDS)('%s: every colour shows on the dimmed screen', (themeId) => {
    const dimmed = getDimmedBackground(
      getThemeDefinition(themeId).tokens['--color-background'],
    );
    const colors = getConfettiColors(themeId);
    expect(colors).toHaveLength(5);
    for (const color of colors) {
      expect(contrastRatio(color, dimmed)).toBeGreaterThanOrEqual(CONFETTI_MIN_CONTRAST);
    }
  });

  test('starts from the big number colour when it already shows', () => {
    // Christmas: a light number over a dark screen needs no nudge.
    const { tokens } = getThemeDefinition('christmas');
    const colors = getConfettiColors('christmas');
    expect(colors[0]).toBe(tokens['--color-foreground']);
    expect(colors[1]).toBe(tokens['--color-primary']);
  });

  test('nudges a dim colour only as far as needed, keeping its hue', () => {
    // Light: the dark brown number is just under the threshold on the dimmed
    // tan screen, so it darkens slightly rather than flipping to white.
    const [number] = getConfettiColors('light');
    expect(number).not.toBe('#ffffff');
    expect(contrastRatio(number!, '#44362c')).toBeLessThan(1.5);
  });

  test('unknown themes fall back to Light', () => {
    expect(getConfettiColors('no-such-theme')).toEqual(getConfettiColors('light'));
  });
});

describe('confetti shapes and size', () => {
  test('Christmas adds snowflakes; other themes do not', () => {
    expect(getConfettiShapes('christmas')).toContain('snowflake');
    expect(getConfettiShapes('light')).not.toContain('snowflake');
  });

  test('bigger milestones get a bigger burst', () => {
    expect(getConfettiCount(1)).toBeLessThan(getConfettiCount(25));
    expect(getConfettiCount(25)).toBe(getConfettiCount(75));
    expect(getConfettiCount(75)).toBeLessThan(getConfettiCount(100));
    expect(getConfettiCount(200)).toBe(getConfettiCount(100));
    expect(getConfettiCount(125)).toBe(getConfettiCount(25));
  });
});

describe('confetti motion', () => {
  const particles = createConfetti({
    card: CARD,
    count: 150,
    shapeCount: 5,
    colorCount: 5,
  });

  test('is deterministic for a seed', () => {
    expect(
      createConfetti({ card: CARD, count: 150, shapeCount: 5, colorCount: 5 }),
    ).toEqual(particles);
  });

  test('every piece has faded by the end of the burst', () => {
    for (const particle of particles) {
      expect(getConfettiPose(particle, CONFETTI_SECONDS).alpha).toBe(0);
    }
  });

  test('pieces never reach the share button before they fade', () => {
    // The share button sits in the bottom ~70 pt of the dialog.
    const buttonTop = CARD.y + CARD.height - 80;
    for (const particle of particles) {
      for (let t = 0; t <= CONFETTI_SECONDS; t += 0.05) {
        const pose = getConfettiPose(particle, t);
        if (pose.alpha > 0) expect(pose.y).toBeLessThan(buttonTop);
      }
    }
  });
});

describe('Reduce Motion still scatter', () => {
  const particles = createConfetti({
    card: CARD,
    count: 150,
    shapeCount: 5,
    colorCount: 5,
  });
  const still = getStillConfetti(particles, CARD, 47);

  test('keeps a visible scatter', () => {
    expect(still.length).toBeGreaterThan(20);
  });

  test('never sits on the card or under the status bar', () => {
    for (const particle of still) {
      const pose = getConfettiPose(particle, STILL_SCATTER_SECONDS);
      // Whole shapes, not just their centres, stay clear.
      expect(isOnCard(pose.x, pose.y, CARD, CONFETTI_PIECE_RADIUS)).toBe(false);
      expect(pose.y - CONFETTI_PIECE_RADIUS).toBeGreaterThan(47);
      expect(pose.alpha).toBeGreaterThan(0);
    }
  });
});
