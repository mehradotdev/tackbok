import React, { useEffect } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import {
  androidTitleLine,
  hatFrame,
  letterCapHeight,
  TITLE_COPY_PROPS,
  useShowsTitleHat,
  useTitleHat,
  type TitleMetrics,
} from './TitleHat';

jest.mock('react-native', () => ({
  Image: 'Image',
  View: 'View',
  get I18nManager() {
    return mockI18n;
  },
  get Platform() {
    return mockPlatform;
  },
}));
const mockPlatform = { OS: 'ios' };
const mockI18n = { isRTL: false, doLeftAndRightSwapInRTL: true };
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

describe('androidTitleLine', () => {
  // Lora at 30 pt, logged on an Android emulator at 420 dpi.
  const copy = {
    x: 0,
    y: 0,
    width: 115.37,
    ascender: 25.52,
    descender: 10.67,
    capHeight: 21.16,
  };

  test("is the copy's line when the title has its full size", () => {
    const line = androidTitleLine(copy, { width: 115.43, height: 36.19 });
    expect(line).toEqual({
      x: 0,
      y: 0,
      width: 115.37,
      ascender: expect.closeTo(25.52, 5),
      capHeight: 21.16,
    });
  });

  test('scales the font, not the line height, when the title shrinks to fit', () => {
    const line = androidTitleLine(copy, { width: copy.width / 2, height: 36.19 });
    expect(line.width).toBeCloseTo(copy.width / 2);
    expect(line.capHeight).toBeCloseTo(copy.capHeight / 2);
    // The smaller font stays centred in the same line box.
    const descender = 36.19 - line.ascender;
    expect(line.ascender - descender).toBeCloseTo((copy.ascender - copy.descender) / 2);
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

describe('useTitleHat', () => {
  type TitleHat = ReturnType<typeof useTitleHat>;
  let latest: TitleHat;
  let root: ReactTestRenderer;
  const onValue = (value: TitleHat) => {
    latest = value;
  };
  function Harness({ isRTL }: { isRTL: boolean }) {
    const value = useTitleHat(isRTL);
    useEffect(() => onValue(value));
    return value.hat;
  }
  const layout = (x: number, y: number, width = 0, height = 0) =>
    ({ nativeEvent: { layout: { x, y, width, height } } }) as never;

  /** Renders the hook and feeds it the title's measurements. */
  function measure(isRTL = false) {
    act(() => {
      root = create(<Harness isRTL={isRTL} />);
    });
    act(() => {
      latest.onAreaLayout(layout(0, 20));
      latest.onLayout(layout(metrics.frame.x, metrics.frame.y));
      latest.onTextLayout!({ nativeEvent: { lines: [metrics.line] } } as never);
    });
  }
  const hatView = () => root.root.findByType('View' as never);

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 20) });
    mockSettings.festiveTouchesEnabled = true;
    mockI18n.isRTL = false;
  });
  afterEach(() => {
    act(() => root.unmount());
    jest.useRealTimers();
    mockPlatform.OS = 'ios';
  });

  test('on iOS, places the hat from the title itself', () => {
    mockPlatform.OS = 'ios';
    measure();
    expect(latest.onCopyTextLayout).toBeUndefined();
    expect(hatView().props.style.width).toBeCloseTo(
      hatFrame({ ...metrics, headroom: 20 }, false)!.width,
    );
  });

  /** Renders the hook on Android and feeds it the title frame and its copy's line. */
  function measureAndroid(titleWidth: number) {
    mockPlatform.OS = 'android';
    act(() => {
      root = create(<Harness isRTL={false} />);
    });
    const { width, ascender, capHeight } = metrics.line;
    act(() => {
      latest.onAreaLayout(layout(0, 20));
      latest.onLayout(layout(metrics.frame.x, metrics.frame.y, titleWidth, 36));
      latest.onCopyTextLayout!({
        nativeEvent: {
          lines: [{ x: 0, y: 0, width, ascender, descender: 36 - ascender, capHeight }],
        },
      } as never);
    });
  }

  test("on Android, places the hat from the title copy's metrics", () => {
    measureAndroid(metrics.line.width);
    // The title's own lines are not measured: they can be for a 4 pt font.
    expect(latest.onTextLayout).toBeUndefined();
    const placed = hatFrame({ ...metrics, headroom: 20 }, false)!;
    expect(hatView().props.style.width).toBeCloseTo(placed.width);
    expect(hatView().props.style.top).toBeCloseTo(placed.top);
    expect(hatView().props.style.left).toBeCloseTo(placed.left);
  });

  test('on Android, shrinks the hat with a title shrunk to fit', () => {
    measureAndroid(metrics.line.width / 2);
    const full = hatFrame({ ...metrics, headroom: 20 }, false)!;
    expect(hatView().props.style.width).toBeCloseTo(full.width / 2);
  });

  test('on Android, drops the title copy while the hat is off', () => {
    measureAndroid(metrics.line.width);
    expect(latest.onCopyTextLayout).toBeDefined();
    mockSettings.festiveTouchesEnabled = false;
    act(() => root.update(<Harness isRTL={false} />));
    expect(latest.onCopyTextLayout).toBeUndefined();
    expect(latest.hat).toBe(null);
    mockSettings.festiveTouchesEnabled = true;
    act(() => root.update(<Harness isRTL={false} />));
    expect(latest.onCopyTextLayout).toBeDefined();
  });

  test('the title copy is hidden from accessibility and touches', () => {
    expect(TITLE_COPY_PROPS).toMatchObject({
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
      pointerEvents: 'none',
      style: { position: 'absolute', opacity: 0 },
    });
  });

  test('is decorative: hidden from accessibility and touches', () => {
    measure();
    expect(hatView().props).toMatchObject({
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
      pointerEvents: 'none',
    });
  });

  test('measures while Festive touches is off, so turning it on shows the hat', () => {
    mockSettings.festiveTouchesEnabled = false;
    measure();
    expect(latest.hat).toBe(null);
    // No new layout events arrive when the setting changes.
    mockSettings.festiveTouchesEnabled = true;
    act(() => root.update(<Harness isRTL={false} />));
    expect(latest.hat).not.toBe(null);
  });

  test('in an RTL layout, places it by `right` and mirrors the art and the tilt', () => {
    mockI18n.isRTL = true;
    measure(true);
    const placed = hatFrame({ ...metrics, headroom: 20 }, true)!;
    const style = hatView().props.style;
    expect(style.left).toBeUndefined();
    expect(style.right).toBeCloseTo(placed.left);
    expect(style.transform).toEqual([{ rotate: '24deg' }]);
    expect(root.root.findByType('Image' as never).props.style.transform).toEqual([
      { scaleX: -1 },
    ]);
  });

  test('keeps `left` in an LTR layout', () => {
    measure();
    const style = hatView().props.style;
    expect(style.left).toBeCloseTo(hatFrame({ ...metrics, headroom: 20 }, false)!.left);
    expect(style.right).toBeUndefined();
    expect(style.transform).toEqual([{ rotate: '-24deg' }]);
  });
});
