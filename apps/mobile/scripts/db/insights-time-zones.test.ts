import { afterEach, expect, test } from 'bun:test';
import { addDays, startOfDay } from 'date-fns';
import { computeInsightsStats } from '../../src/lib/insights';

const originalZone = process.env.TZ;
afterEach(() => {
  if (originalZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalZone;
});

// Clocks go forward at midnight here, so these days start at 01:00. Santiago's
// and Havana's are Sundays: the start of a week too.
test.each([
  ['Africa/Cairo', [2026, 3, 24]],
  ['America/Santiago', [2026, 8, 6]],
  ['America/Havana', [2026, 2, 8]],
] as const)(
  '%s: days before and after a day that starts at 01:00 all count',
  (zone, [year, month, date]) => {
    process.env.TZ = zone;
    const changeDay = startOfDay(new Date(year, month, date, 12));
    expect(changeDay.getHours()).toBe(1);

    // Eight days in a row, with the change day last, in the middle and first.
    for (const daysAfter of [0, 3, 7]) {
      const now = addDays(new Date(year, month, date, 12), daysAfter);
      const rows = Array.from({ length: 8 }, (_, index) => ({
        note_id: `note-${index}`,
        created_at: addDays(now, -index).getTime(),
        mood: 'HAPPY' as const,
        assets: null,
        tags: '',
        char_count: 0,
        word_count: 0,
      }));
      const stats = computeInsightsStats(rows, { now, weekStartsOn: 0 });
      expect(stats.currentStreak).toBe(8);
      expect(stats.longestStreak).toBe(8);
      expect(stats.score).toBeCloseTo(1 - 0.5 ** (8 / 13));
      const heatmapDays = stats.heatmapWeeks.flatMap((week) => week.days);
      expect(heatmapDays.reduce((sum, day) => sum + day.count, 0)).toBe(8);
    }
  },
);
