import React, { useCallback, useState } from 'react';
import {
  I18nManager,
  Image,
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
 * Measure the title with `onLayout` and `onTextLayout`, and the view placing
 * its row in the header with `onAreaLayout`; the hat is drawn over the title
 * without changing its layout, and is decorative (no accessibility, no touches).
 */
export function useTitleHat(isRTL: boolean) {
  const shows = useShowsTitleHat();
  const [frame, setFrame] = useState<TitleMetrics['frame'] | null>(null);
  const [line, setLine] = useState<TitleMetrics['line'] | null>(null);
  const [headroom, setHeadroom] = useState<number | null>(null);
  const fontFamily = String(useCSSVariable('--font-heading') ?? '').replace(/['"]/g, '');

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { x, y } = event.nativeEvent.layout;
    setFrame((prev) => (prev && prev.x === x && prev.y === y ? prev : { x, y }));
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

  const placed =
    shows && frame && line && headroom !== null
      ? hatFrame(
          {
            headroom,
            frame,
            line: {
              ...line,
              capHeight: letterCapHeight(
                line.capHeight,
                fontFamily,
                process.env.EXPO_OS ?? '',
              ),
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
  return { onAreaLayout, onLayout, onTextLayout, hat };
}
