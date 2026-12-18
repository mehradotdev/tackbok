import React, { useEffect } from 'react';
import { act, create } from 'react-test-renderer';
import {
  hatFrame,
  letterCapHeight,
  useShowsTitleHat,
  type TitleMetrics,
} from './TitleHat';

jest.mock('react-native', () => ({
  Image: 'Image',
  View: 'View',
  I18nManager: { isRTL: false, doLeftAndRightSwapInRTL: true },
}));
jest.mock('uniwind', () => ({ useCSSVariable: () => undefined }));
const mockSettings = { festiveTouchesEnabled: true };
jest.mock('~/lib/settings', () => ({
  useSettingsStore: (select: (state: typeof mockSettings) => unknown) =>
    select(mockSettings),
}));

const metrics: TitleMetrics = {
  headroom: 100,
  frame: { x: 10, y: 4 },
  line: { x: 0, y: 0, width: 120, ascender: 28, capHeight: 20 },
};

/** The point the hat tilts about: the end of its brim. */
function brimEnd(frame: NonNullable<ReturnType<typeof hatFrame>>) {
  const [x, y] = frame.transformOrigin.split(' ').map((v) => parseFloat(v) / 100);
  return { x: frame.left + frame.width * x!, y: frame.top + frame.height * y! };
}

describe('hatFrame', () => {
  // Cap top: 4 + 0 + 28 - 20 = 12. The first letter starts at x = 10.
  test("perches on the first letter's top, tipped off its outer side", () => {
    const frame = hatFrame(metrics, false)!;
    // The brim ends 0.9 cap into the title, 0.12 cap below the cap top.
    expect(brimEnd(frame).x).toBeCloseTo(10 + 18);
    expect(brimEnd(frame).y).toBeCloseTo(12 + 2.4);
    // Brim 1.1 cap long (146 of the art's 190 units).
    expect(frame.width).toBeCloseTo((22 * 190) / 146);
    // The tip and pompom hang off to the left of the letter.
    expect(frame.left).toBeLessThan(10);
    expect(frame.top).toBeLessThan(12);
  });

  test('follows a smaller title', () => {
    const small = hatFrame(
      { ...metrics, line: { ...metrics.line, ascender: 14, capHeight: 10 } },
      false,
    )!;
    expect(small.width).toBeCloseTo(hatFrame(metrics, false)!.width / 2);
  });

  test('moves to the right end of the title in RTL, mirrored', () => {
    const ltr = hatFrame(metrics, false)!;
    const rtl = hatFrame(metrics, true)!;
    const titleLeft = 10;
    const titleRight = 10 + 120;
    expect(rtl.top).toBe(ltr.top);
    expect(rtl.left + rtl.width - titleRight).toBeCloseTo(titleLeft - ltr.left);
    expect(brimEnd(rtl).x).toBeCloseTo(titleRight - 18);
    expect(brimEnd(rtl).y).toBeCloseTo(brimEnd(ltr).y);
  });

  test('shrinks about the brim end when the header has no room above the title', () => {
    const roomy = hatFrame(metrics, false)!;
    const tight = hatFrame({ ...metrics, headroom: 0 }, false)!;
    expect(tight.width).toBeLessThan(roomy.width);
    expect(brimEnd(tight).x).toBeCloseTo(brimEnd(roomy).x);
    expect(brimEnd(tight).y).toBeCloseTo(brimEnd(roomy).y);
    expect(hatFrame({ ...metrics, headroom: -20 }, false)).toBe(null);
  });

  test('waits for real metrics', () => {
    expect(hatFrame({ ...metrics, line: { ...metrics.line, capHeight: 0 } }, false)).toBe(
      null,
    );
    expect(hatFrame({ ...metrics, line: { ...metrics.line, width: 0 } }, false)).toBe(
      null,
    );
  });
});

describe('letterCapHeight', () => {
  test("lowers Gloria Hallelujah's cap height to its crossbar's left end", () => {
    // 30 pt: iOS reports the declared 0.88 em, Android the "T"'s 0.71 em.
    expect(letterCapHeight(26.5, 'GloriaHallelujah_400Regular', 'ios')).toBeCloseTo(
      19.2,
      1,
    );
    expect(letterCapHeight(21.4, 'GloriaHallelujah_400Regular', 'android')).toBeCloseTo(
      19.2,
      1,
    );
    expect(letterCapHeight(21, 'Figtree_700Bold', 'ios')).toBe(21);
  });
});

describe('useShowsTitleHat', () => {
  function shows(date: Date) {
    let value: boolean | undefined;
    function Harness({ onValue }: { onValue: (shows: boolean) => void }) {
      const result = useShowsTitleHat(date);
      useEffect(() => onValue(result), [onValue, result]);
      return null;
    }
    act(() => {
      create(
        <Harness
          onValue={(result) => {
            value = result;
          }}
        />,
      );
    });
    return value;
  }

  beforeEach(() => {
    mockSettings.festiveTouchesEnabled = true;
  });

  test('shows through the winter holidays only', () => {
    expect(shows(new Date(2026, 10, 30))).toBe(false);
    expect(shows(new Date(2026, 11, 1))).toBe(true);
    expect(shows(new Date(2026, 11, 25))).toBe(true);
    expect(shows(new Date(2027, 0, 6))).toBe(true);
    expect(shows(new Date(2027, 0, 7))).toBe(false);
  });

  test('Festive touches off hides it', () => {
    mockSettings.festiveTouchesEnabled = false;
    expect(shows(new Date(2026, 11, 25))).toBe(false);
  });
});
