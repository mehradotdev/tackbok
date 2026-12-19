import React, { useCallback, useState } from 'react';
import {
  I18nManager,
  Image,
  Platform,
  View,
  type LayoutChangeEvent,
  type TextLayoutEvent,
} from 'react-native';
import { useCSSVariable } from 'uniwind';
import { useSettingsStore } from '~/lib/settings';
import { activeSeasonalEvent } from '~/lib/seasonal/events';

// Drawn upright in assets/images/festive/santa-hat.svg (viewBox 8 10 190 148).
const HAT = require('../../../assets/images/festive/santa-hat.png');
const VIEW = { x: 8, y: 10, width: 190, height: 148 };
const HAT_ASPECT = VIEW.height / VIEW.width;
/** The brim (x 44–190, bottom y 150); its bottom-right corner rests on the letter. */
const BRIM_WIDTH = 146;
const ANCHOR = { x: (190 - VIEW.x) / VIEW.width, y: (150 - VIEW.y) / VIEW.height };
/** Points along the top of the dome, to find the tilted hat's highest point. */
const DOME_TOP = [
  [100, 17],
  [115, 15],
  [130, 19],
  [140, 22],
  [150, 27],
  [160, 34],
] as const;

/** Brim length, in the title's cap heights. */
const BRIM_PER_CAP = 1.1;
/** Where the brim ends, from the first letter's outer edge, in cap heights. */
const BRIM_END_PER_CAP = 0.9;
/** How far the brim's end comes down over the letter, in cap heights. */
const BRIM_SINK_PER_CAP = 0.12;
/** Tipped left, so the tip and pompom hang off the letter's outer side. */
const TILT_DEG = -24;

/** How far the tilted hat rises above the brim's end, per unit of hat width. */
const RISE_PER_WIDTH = (() => {
  const angle = (TILT_DEG * Math.PI) / 180;
  const rises = DOME_TOP.map(([x, y]) => {
    const dx = x - 190;
    const dy = y - 150;
    return -(dx * Math.sin(angle) + dy * Math.cos(angle));
  });
  return Math.max(...rises) / VIEW.width;
})();

/**
 * Where a title font's "T" needs a different cap height than the one reported:
 * iOS reports the font's declared cap height and Android the tallest point of a
 * real "T". Gloria Hallelujah declares 0.88 em, and its hand-drawn crossbar
 * rises from 0.64 em on the left (where the hat sits) to 0.71 em.
 */
const CAP_HEIGHT_FIX: Record<string, { ios: number; android: number }> = {
  GloriaHallelujah_400Regular: { ios: 0.64 / 0.883, android: 0.64 / 0.714 },
};

/** The cap height to place the hat on, for the title's font. */
export function letterCapHeight(capHeight: number, fontFamily: string, platform: string) {
  const fix = CAP_HEIGHT_FIX[fontFamily];
  if (!fix) return capHeight;
  return (
    capHeight * (platform === 'ios' ? fix.ios : platform === 'android' ? fix.android : 1)
  );
}

type Line = TitleMetrics['line'];
interface MeasuredLine extends Line {
  descender: number;
}

/**
 * The title's first line on Android, from an unshrunk copy of the title.
 *
 * Android measures `onTextLayout` lines in a fresh layout exactly the size of
 * the text's frame, and with `adjustsFontSizeToFit` it fits the font to that
 * frame again. At some densities and font scales the fixed line height,
 * rounded up to whole pixels, comes out a fraction of a pixel taller than the
 * frame, so every size "overflows" and the reported metrics are for a 4 pt
 * font. A copy of the title without `adjustsFontSizeToFit` reports its
 * real metrics; when the title itself shrinks to fit (large text), they are
 * scaled to its frame. The line box keeps the title's height, with the
 * ascender and descender centred in it as Android's line height does.
 */
export function androidTitleLine(
  copy: MeasuredLine,
  title: { width: number; height: number },
): Line {
  const scale = Math.min(1, title.width / copy.width);
  return {
    x: 0,
    y: 0,
    width: copy.width * scale,
    ascender: (title.height + (copy.ascender - copy.descender) * scale) / 2,
    capHeight: copy.capHeight * scale,
  };
}

/**
 * A hidden copy of the title, drawn without `adjustsFontSizeToFit` so that
 * Android reports its real metrics (see `androidTitleLine`). Wide enough that
 * it never wraps or shrinks.
 */
export const TITLE_COPY_PROPS = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
  pointerEvents: 'none',
  style: { position: 'absolute', top: 0, left: 0, width: 1000, opacity: 0 },
} as const;

/** The title view's frame in its row. */
type TitleFrame = TitleMetrics['frame'] & { width: number; height: number };

export interface TitleMetrics {
  /** Room above the title's row before the header clips, for a tall hat. */
  headroom: number;
  /** Title view frame in its row. */
  frame: { x: number; y: number };
  line: { x: number; y: number; width: number; ascender: number; capHeight: number };
}

/** The hat's frame for a title's first line, or null until it is measured. */
export function hatFrame(metrics: TitleMetrics, isRTL: boolean) {
  const { headroom, frame, line } = metrics;
  const cap = line.capHeight;
  if (!(cap > 0) || !(line.width > 0)) return null;
  const capTop = frame.y + line.y + line.ascender - cap;
  // The brim's end, measured in from the first letter: its left edge, or the
  // line's right end in RTL, where the image is mirrored.
  const anchorX = isRTL
    ? frame.x + line.x + line.width - cap * BRIM_END_PER_CAP
    : frame.x + line.x + cap * BRIM_END_PER_CAP;
  const anchorY = capTop + cap * BRIM_SINK_PER_CAP;
  // A large title leaves less room above it, so the hat shrinks about the
  // brim's end rather than being cut off by the header (2 pt to spare).
  const width = Math.min(
    (cap * BRIM_PER_CAP * VIEW.width) / BRIM_WIDTH,
    (anchorY + headroom - 2) / RISE_PER_WIDTH,
  );
  if (!(width > 0)) return null;
  const height = width * HAT_ASPECT;
  const originX = isRTL ? 1 - ANCHOR.x : ANCHOR.x;
  return {
    left: anchorX - width * originX,
    top: anchorY - height * ANCHOR.y,
    width,
    height,
    // Tilts about the brim's end, so that stays on the letter.
    transformOrigin: `${originX * 100}% ${ANCHOR.y * 100}%`,
  };
}

/** In the winter holidays, unless Festive touches is off. */
export function useShowsTitleHat(now = new Date()) {
  const festive = useSettingsStore((s) => s.festiveTouchesEnabled);
  return festive && activeSeasonalEvent(now)?.id === 'winter-holidays';
}

/**
 * A Santa hat on the first letter of the header title, in the festive season.
 * Measure the title with `onLayout` and `onTextLayout` (left unset on Android),
 * and the view placing its row in the header with `onAreaLayout`. While
 * `onCopyTextLayout` is set (Android), also draw a copy of the title with
 * `TITLE_COPY_PROPS` and that handler. The hat is drawn over the title without
 * changing its layout, and is decorative (no accessibility, no touches).
 */
export function useTitleHat(isRTL: boolean) {
  const shows = useShowsTitleHat();
  const android = Platform.OS === 'android';
  const [frame, setFrame] = useState<TitleFrame | null>(null);
  const [line, setLine] = useState<Line | null>(null);
  const [headroom, setHeadroom] = useState<number | null>(null);
  const fontFamily = String(useCSSVariable('--font-heading') ?? '').replace(/['"]/g, '');
  // Kept with the font it was measured in: a copy remounted after the title
  // font changed reports a layout later than the title does.
  const [copy, setCopy] = useState<{ line: MeasuredLine; font: string } | null>(null);
  const copyLine = copy?.font === fontFamily ? copy.line : null;

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setFrame((prev) =>
      prev &&
      prev.x === x &&
      prev.y === y &&
      prev.width === width &&
      prev.height === height
        ? prev
        : { x, y, width, height },
    );
  }, []);
  /** For the view that places the title's row in the header. */
  const onAreaLayout = useCallback((event: LayoutChangeEvent) => {
    setHeadroom(event.nativeEvent.layout.y);
  }, []);
  const onTextLayout = useCallback((event: TextLayoutEvent) => {
    const first = event.nativeEvent.lines[0];
    if (!first) return;
    const { x, y, width, ascender, capHeight } = first;
    setLine((prev) =>
      prev &&
      prev.x === x &&
      prev.y === y &&
      prev.width === width &&
      prev.ascender === ascender &&
      prev.capHeight === capHeight
        ? prev
        : { x, y, width, ascender, capHeight },
    );
  }, []);
  const onCopyTextLayout = useCallback(
    (event: TextLayoutEvent) => {
      const first = event.nativeEvent.lines[0];
      if (!first) return;
      const { x, y, width, ascender, descender, capHeight } = first;
      setCopy((prev) =>
        prev &&
        prev.font === fontFamily &&
        prev.line.width === width &&
        prev.line.ascender === ascender &&
        prev.line.descender === descender &&
        prev.line.capHeight === capHeight
          ? prev
          : { line: { x, y, width, ascender, descender, capHeight }, font: fontFamily },
      );
    },
    [fontFamily],
  );

  const titleLine = android
    ? copyLine && frame && androidTitleLine(copyLine, frame)
    : line;

  const placed =
    shows && frame && titleLine && headroom !== null
      ? hatFrame(
          {
            headroom,
            frame,
            line: {
              ...titleLine,
              capHeight: letterCapHeight(titleLine.capHeight, fontFamily, Platform.OS),
            },
          },
          isRTL,
        )
      : null;
  // `left` is measured from the physical left, but an RTL layout reads it as
  // the start (right) edge; there `right` is the physical left.
  const swapsSides = I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL;
  // The wrapper tilts about the brim; the image inside mirrors about its centre.
  const hat = placed ? (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{
        position: 'absolute',
        ...placed,
        ...(swapsSides ? { left: undefined, right: placed.left } : null),
        transform: [{ rotate: `${isRTL ? -TILT_DEG : TILT_DEG}deg` }],
      }}>
      <Image
        source={HAT}
        resizeMode="contain"
        style={{
          width: '100%',
          height: '100%',
          transform: isRTL ? [{ scaleX: -1 }] : undefined,
        }}
      />
    </View>
  ) : null;

  // Always measure: a layout event only comes when the layout changes, so a
  // title measured only once Festive touches turns on would never get one.
  // The copy is drawn only while the hat shows; it is measured when it mounts.
  return {
    onAreaLayout,
    onLayout,
    onTextLayout: android ? undefined : onTextLayout,
    /** For a copy of the title with `TITLE_COPY_PROPS`, when set (Android). */
    onCopyTextLayout: android && shows ? onCopyTextLayout : undefined,
    hat,
  };
}
