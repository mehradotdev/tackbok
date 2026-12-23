import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useFocusEffect } from 'expo-router';
import { ScopedTheme } from 'uniwind';
import {
  AlphaType,
  Canvas,
  ColorType,
  Fill,
  Group,
  ImageShader,
  LinearGradient,
  Path,
  Rect,
  Shader,
  Skia,
  rect,
  vec,
  type SkImage,
} from 'react-native-skia';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { useCanDrawSkia } from '~/lib/skiaGpu';
import { useSplashActive } from '~/lib/splash';
import {
  getTitleFont,
  getTitleFontPreviewStyle,
  resolveTitleFontId,
} from '~/lib/theme/typography';
import { getThemeConfig, type ThemeId } from '~/lib/theme/themes';
import { BACKDROPS, ThemeBackdrop } from '~/components/backdrops/ThemeBackdrop';
import { TACKBOK_LOGO_PATHS, TackbokLogo } from '~/components/TackbokLogo';
import { Text } from '~/components/ui/text';
import {
  GREETING_COUNT,
  RHYTHM,
  TIMING,
  orderGreetings,
  showLength,
  showStops,
  stopFor,
} from './show-data';
import { canShowStills } from './show-stills';
import { useShowClock } from './useShowClock';
import { useStills } from './useStills';
import { type ThemeCycle, useWipeProgress } from './useThemeCycle';
import { WIPE_SKSL } from './wipe-shader';

const COUNT = GREETING_COUNT;
const { start: START, beat: BEAT, wipe: WIPE, hold: HOLD, grow: GROW } = TIMING;
const { finalEnd: FINAL_END, total: TOTAL } = showLength(COUNT);
/** `wordIndex` once the last wipe is done. */
const DONE = COUNT + 1;
/** Words swap once the old one has faded (40% into a wipe); the new one fades
 *  in from 60%, leaving the JS thread time to render the swap. */
const SWAP = 0.4;
const FADE_IN = 0.6;
/** Strength of the theme-colour fade behind the footer text (contrast, see #304). */
const VEIL = 0.85;
const VEIL_ABOVE = 150;
const VEIL_BELOW = 10;
const WORD_SIZE = 46;
const LOGO = 92;
const LOGO_BOX = 150;
const LOGO_BOX_H = LOGO_BOX * 0.8;
/** Peak wing angle of the logo's flutter, in degrees. */
const FLAP = 58;

// Built on first use: expo-router evaluates every route module at launch.
let wipeEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | undefined;
let logoPaths: ReturnType<typeof Skia.Path.MakeFromSVGString>[] | undefined;
let blankImage: SkImage | null | undefined;
function skiaAssets() {
  wipeEffect ??= Skia.RuntimeEffect.Make(WIPE_SKSL);
  logoPaths ??= TACKBOK_LOGO_PATHS.map((d) => Skia.Path.MakeFromSVGString(d));
  // Stands in for a side drawn as plain colour; the shader never reads it.
  blankImage ??= Skia.Image.MakeRaster(
    { width: 1, height: 1, alphaType: AlphaType.Opaque, colorType: ColorType.RGBA_8888 },
    Skia.Data.fromBytes(new Uint8Array([0, 0, 0, 255])),
    4,
  );
  return { wipeEffect, logoPaths, blankImage };
}

/** Title-font text at the greeting size. The line height is always set, so the
 *  Text's own text-size class can't shrink it and clip the glyphs. */
function wordFont(fontFamily: string) {
  const style = getTitleFontPreviewStyle(fontFamily, WORD_SIZE);
  return { ...style, lineHeight: style.lineHeight ?? Math.ceil(WORD_SIZE * 1.3) };
}

function toRgb(hex: string) {
  const c = Skia.Color(hex);
  return [c[0]!, c[1]!, c[2]!];
}

export type WelcomeShow = ReturnType<typeof useWelcomeShow>;

/**
 * The welcome show: "thank you" in several languages, each on a different
 * theme frozen as a still, joined by brush wipes, while the logo flutters once
 * per greeting. It ends on "Tack" growing into "Tackbok" on the person's own
 * theme, whose live art then fades in. It runs once, under five seconds.
 */

/**
 * Where fan wipes turn: half a screen height below the bottom, on the centre
 * line. The edge visibly turns, leaning about 25 degrees at either side, while
 * the top of the screen moves under three times as fast as a straight wipe
 * (a pivot at the bottom edge sweeps it several times faster still).
 */
function fanPivot(width: number, height: number): [number, number] {
  'worklet';
  return [width / 2, height * 1.5];
}

export function useWelcomeShow() {
  const { locale } = useTranslation();
  const themeId = useSettingsStore((s) => s.theme);
  const { width, height } = useWindowDimensions();
  const canDraw = useCanDrawSkia();
  const stillsOn = canDraw && canShowStills(width, height);

  const words = useMemo(() => orderGreetings(locale), [locale]);
  const stops = useMemo(() => showStops(themeId), [themeId]);
  const themeIds = useMemo(() => stops.map((s) => s.themeId), [stops]);

  // Index of the greeting on screen: -1 before the first, COUNT for "Tack"
  // while the last wipe runs, DONE after it. Reduce Motion opens on the
  // settled frame.
  const reduceMotion = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(reduceMotion ? DONE : -1);
  const { loaded, ready } = useStills(themeIds, wordIndex, stillsOn);
  // On a first launch the screen mounts under the launch animation; the show
  // waits until that animation has handed over to the theme's background.
  const splashOver = useSplashActive((s) => s.revealed || !s.active);
  const {
    clock,
    settled,
    finish: finishClock,
  } = useShowClock(TOTAL, ready && splashOver);
  // Jumping to the end moves the word in the same render, so the old
  // greeting never shows on the settled frame.
  const finish = useCallback(() => {
    finishClock();
    setWordIndex(DONE);
  }, [finishClock]);

  // A theme or language picked mid-show ends the show (a new language would
  // otherwise swap the greeting in place), and so does Reduce Motion.
  const startTheme = useRef(themeId);
  const startLocale = useRef(locale);
  useEffect(() => {
    if (
      themeId !== startTheme.current ||
      locale !== startLocale.current ||
      reduceMotion
    ) {
      finish();
    }
  }, [themeId, locale, reduceMotion, finish]);

  useAnimatedReaction(
    () => {
      if (clock.value >= FINAL_END) return DONE;
      if (clock.value < START) return -1;
      const segment = Math.floor((clock.value - START) / BEAT);
      const local = clock.value - START - segment * BEAT;
      return local >= WIPE * SWAP ? segment : segment - 1;
    },
    (next, prev) => {
      if (next !== prev) scheduleOnRN(setWordIndex, next);
    },
  );

  const shownStop =
    wordIndex < 0
      ? stops[0]!
      : wordIndex >= COUNT
        ? stops[COUNT + 1]!
        : stops[wordIndex + 1]!;
  const veilTop = useSharedValue(height * 0.7);

  return {
    clock,
    settled,
    finish,
    words,
    stops,
    images: themeIds.map((id) => loaded[id] ?? null),
    wordIndex,
    /** Theme on screen now; the corner controls and footer take its colours. */
    shownThemeId: shownStop.themeId,
    /** Window y where the footer text starts; the fade sits behind it. */
    veilTop,
  };
}

/**
 * Layout ties for a screen that hosts the show: where the logo sits (the final
 * circle opens from it) and where the footer text starts (the veil fades in
 * behind it). Attach `taglineRef` and `footerRef`, with `onLayout={measureVeil}`.
 * Leaving the screen ends the show rather than running it behind the next one.
 */
export function useWelcomeShowLayout(show: WelcomeShow) {
  const logoCenter = useSharedValue<[number, number]>([0, 0]);
  const taglineRef = useRef<ComponentRef<typeof View>>(null);
  const footerRef = useRef<ComponentRef<typeof View>>(null);
  const { finish, veilTop, wordIndex } = show;

  // The veil starts at the tagline, or at the footer if that is higher (large
  // text scrolls the tagline under it). Measured again on every greeting: the
  // first layout can land mid screen transition, and the content can scroll.
  const measureVeil = useCallback(() => {
    taglineRef.current?.measureInWindow((_x, taglineY) => {
      footerRef.current?.measureInWindow((_fx, footerY) => {
        veilTop.set(Math.min(taglineY, footerY));
      });
    });
  }, [veilTop]);
  useEffect(measureVeil, [measureVeil, wordIndex]);

  useFocusEffect(useCallback(() => finish, [finish]));

  return { logoCenter, taglineRef, footerRef, measureVeil };
}

interface WelcomeShowBackdropProps {
  show: WelcomeShow;
  logoCenter: SharedValue<[number, number]>;
  cycle?: ThemeCycle;
}

/** The theme on screen: the show's until it settles, then the dial's. */
function shownTheme(show: WelcomeShow, cycle: ThemeCycle | undefined) {
  return show.settled && cycle ? cycle.shownThemeId : show.shownThemeId;
}

/**
 * Full-screen pictures behind the screen; the live art fades in once settled.
 * With a theme dial (`cycle`), the backdrop then follows the dial. A phone Skia
 * can't draw on gets each theme's plain colour instead, changing together with
 * the text on it.
 */
export function WelcomeShowBackdrop(props: WelcomeShowBackdropProps) {
  const canDraw = useCanDrawSkia();
  if (canDraw) return <DrawnBackdrop {...props} />;
  const { background } = stopFor(shownTheme(props.show, props.cycle));
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: background }]}
    />
  );
}

function DrawnBackdrop({ show, logoCenter, cycle }: WelcomeShowBackdropProps) {
  const { isRTL } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { clock, settled, stops, images, veilTop } = show;
  const { wipeEffect: effect, blankImage: blank } = skiaAssets();

  const bg = useMemo(() => stops.map((s) => toRgb(s.background)), [stops]);
  const plain = useMemo(() => images.map((image) => (image ? 0 : 1)), [images]);

  const segment = useDerivedValue(() =>
    Math.min(COUNT, Math.max(0, Math.floor((clock.value - START) / BEAT))),
  );
  const progress = useDerivedValue(() => {
    if (clock.value < START) return 0;
    if (clock.value >= TOTAL) return 1;
    const local = clock.value - START - segment.value * BEAT;
    return Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, local / WIPE)));
  });
  const fromImage = useDerivedValue(() => images[segment.value] ?? blank);
  const toImage = useDerivedValue(() => images[segment.value + 1] ?? blank);
  const uniforms = useDerivedValue(() => {
    const k = segment.value;
    const last = k >= COUNT;
    const spec = RHYTHM[k % RHYTHM.length]!;
    const flip = isRTL ? -1 : 1;
    return {
      progress: progress.value,
      kind: last ? 2 : spec.kind,
      dirv: [spec.dir[0] * flip, spec.dir[1]],
      center: last ? logoCenter.value : fanPivot(width, height),
      spin: spec.spin * flip,
      size: [width, height],
      seed: k * 13.7 + 1.3,
      plain: [plain[k]!, plain[k + 1]!],
      bgFrom: bg[k]!,
      bgTo: bg[k + 1]!,
      veil: [veilTop.value - VEIL_ABOVE, veilTop.value + VEIL_BELOW, VEIL],
    };
  });

  const screen = rect(0, 0, width, height);
  const finalBg = stops[stops.length - 1]!.background;
  const veilStart = useDerivedValue(() => vec(0, veilTop.value - VEIL_ABOVE));
  const veilEnd = useDerivedValue(() => vec(0, veilTop.value + VEIL_BELOW));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {effect && blank && (
        <Canvas style={StyleSheet.absoluteFill}>
          <Fill>
            <Shader source={effect} uniforms={uniforms}>
              <ImageShader image={fromImage} fit="cover" rect={screen} />
              <ImageShader image={toImage} fit="cover" rect={screen} />
            </Shader>
          </Fill>
        </Canvas>
      )}
      {cycle ? (
        <CycleBackdrop cycle={cycle} logoCenter={logoCenter} veilTop={veilTop} />
      ) : (
        settled && (
          <Animated.View entering={FadeIn.duration(600)} style={StyleSheet.absoluteFill}>
            <ThemeBackdrop />
            <Canvas style={StyleSheet.absoluteFill}>
              <Rect x={0} y={0} width={width} height={height}>
                <LinearGradient
                  start={veilStart}
                  end={veilEnd}
                  colors={[
                    `${finalBg}00`,
                    `${finalBg}${Math.round(VEIL * 255).toString(16)}`,
                  ]}
                />
              </Rect>
            </Canvas>
          </Animated.View>
        )
      )}
    </View>
  );
}

/** The fade behind the footer text, in a theme's background colour. */
function Veil({
  background,
  veilTop,
}: {
  background: string;
  veilTop: SharedValue<number>;
}) {
  const { width, height } = useWindowDimensions();
  const start = useDerivedValue(() => vec(0, veilTop.value - VEIL_ABOVE));
  const end = useDerivedValue(() => vec(0, veilTop.value + VEIL_BELOW));
  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={start}
          end={end}
          colors={[
            `${background}00`,
            `${background}${Math.round(VEIL * 255).toString(16)}`,
          ]}
        />
      </Rect>
    </Canvas>
  );
}

/** A theme's live art with the veil, fading in and out with the dial. */
function LiveArt({
  themeId,
  veilTop,
}: {
  themeId: ThemeId;
  veilTop: SharedValue<number>;
}) {
  const backdropId = getThemeConfig(themeId).backdropId;
  if (!backdropId) return null;
  const Art = BACKDROPS[backdropId];
  return (
    <Animated.View
      entering={FadeIn.duration(600)}
      exiting={FadeOut.duration(250)}
      style={StyleSheet.absoluteFill}>
      <ScopedTheme theme={themeId}>
        <Art />
      </ScopedTheme>
      <Veil background={stopFor(themeId).background} veilTop={veilTop} />
    </Animated.View>
  );
}

/**
 * The dial's backdrop: the same brush wipes as the show, from the theme on
 * screen to the one the dial moved to (a circle from the logo on the run back
 * to the first theme), then that theme's live art where it plays.
 */
function CycleBackdrop({
  cycle,
  logoCenter,
  veilTop,
}: {
  cycle: ThemeCycle;
  logoCenter: SharedValue<[number, number]>;
  veilTop: SharedValue<number>;
}) {
  const { isRTL } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { wipeEffect: effect, blankImage: blank } = skiaAssets();
  const { ids, wipe, fromImage, toImage, liveThemeId } = cycle;
  const wipeProgress = useWipeProgress(cycle);
  const fromId = ids[wipe.from]!;
  const toId = ids[wipe.to]!;
  const bgFrom = useMemo(() => toRgb(stopFor(fromId).background), [fromId]);
  const bgTo = useMemo(() => toRgb(stopFor(toId).background), [toId]);
  const plain = [fromImage ? 0 : 1, toImage ? 0 : 1];
  // The backdrop turns with the dial, around a pivot far below it: forward,
  // the circles move left, so the ink edge sweeps anticlockwise, right to
  // left (mirrored in RTL). Autoplay's run back to the first theme opens a
  // circle from the logo.
  const { wrap } = wipe;
  const turn = wipe.to > wipe.from ? -1 : 1;

  const uniforms = useDerivedValue(() => {
    const flip = isRTL ? -1 : 1;
    return {
      progress: wipeProgress.value,
      kind: wrap ? 2 : 1,
      dirv: [0, 0],
      center: wrap ? logoCenter.value : fanPivot(width, height),
      spin: turn * flip,
      size: [width, height],
      seed: wipe.step * 13.7 + 1.3,
      plain,
      bgFrom,
      bgTo,
      veil: [veilTop.value - VEIL_ABOVE, veilTop.value + VEIL_BELOW, VEIL],
    };
  });

  const screen = rect(0, 0, width, height);
  return (
    <>
      {wipe.step > 0 && effect && blank && (
        <Canvas style={StyleSheet.absoluteFill}>
          <Fill>
            <Shader source={effect} uniforms={uniforms}>
              <ImageShader image={fromImage ?? blank} fit="cover" rect={screen} />
              <ImageShader image={toImage ?? blank} fit="cover" rect={screen} />
            </Shader>
          </Fill>
        </Canvas>
      )}
      {liveThemeId && (
        <LiveArt key={liveThemeId} themeId={liveThemeId} veilTop={veilTop} />
      )}
    </>
  );
}

/**
 * The logo and the greeting. One element for screen readers, read as
 * "Tackbok" once; a tap skips to the end.
 */
export function WelcomeShowStage({
  show,
  logoCenter,
  cycle,
}: {
  show: WelcomeShow;
  logoCenter: SharedValue<[number, number]>;
  /** With a theme dial, the logo and "Tackbok" take the theme it shows. */
  cycle?: ThemeCycle;
}) {
  const { t } = useTranslation();
  const themeId = useSettingsStore((s) => s.theme);
  const titleFont = useSettingsStore((s) => s.titleFont);
  const { clock, finish, words, stops, wordIndex } = show;
  const canDraw = useCanDrawSkia();
  const paths = canDraw ? skiaAssets().logoPaths : [];
  const logoRef = useRef<ComponentRef<typeof View>>(null);
  // The final circle opens from the logo. Measured again on every greeting:
  // the first layout can land mid screen transition (a replay) or the content
  // can scroll (large text).
  const measureLogo = useCallback(() => {
    logoRef.current?.measureInWindow((x, y, w, h) => {
      logoCenter.set([x + w / 2, y + h / 2]);
    });
  }, [logoCenter]);
  useEffect(measureLogo, [measureLogo, wordIndex]);

  const segment = useDerivedValue(() =>
    Math.min(COUNT, Math.max(0, Math.floor((clock.value - START) / BEAT))),
  );
  const progress = useDerivedValue(() => {
    if (clock.value < START) return 0;
    if (clock.value >= TOTAL) return 1;
    const local = clock.value - START - segment.value * BEAT;
    return Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, local / WIPE)));
  });

  // The old word lifts away in the first 40% of the wipe; the new one settles in from 60%.
  const wordStyle = useAnimatedStyle(() => {
    if (clock.value < START) return { opacity: 0 };
    if (clock.value >= FINAL_END) return { opacity: 1 };
    const local = clock.value - START - segment.value * BEAT;
    const out = WIPE * SWAP;
    const inStart = WIPE * FADE_IN;
    if (local < out) {
      const u = local / out;
      return {
        opacity: segment.value === 0 ? 0 : 1 - u,
        transform: [{ translateY: -8 * u }],
      };
    }
    if (local < inStart) return { opacity: 0 };
    const u = Math.min(1, (local - inStart) / (WIPE * 0.5));
    return { opacity: u, transform: [{ translateY: 10 * (1 - u) }] };
  });

  // "Tack" grows into "Tackbok".
  const [bokWidth, setBokWidth] = useState(0);
  const bokStyle = useAnimatedStyle(() => {
    const u = Math.min(1, Math.max(0, (clock.value - FINAL_END - HOLD) / GROW));
    const grow = Easing.inOut(Easing.cubic)(u);
    return { width: bokWidth * grow, opacity: grow };
  });

  // Butterfly wings: one flap per greeting, a softer one as "bok" grows.
  const wing = useDerivedValue(() => {
    const c = clock.value;
    let u = -1;
    let amp = FLAP;
    if (c >= START && c < FINAL_END) {
      u = (c - START - segment.value * BEAT) / (WIPE * 0.95);
    } else if (c >= FINAL_END + HOLD) {
      u = (c - FINAL_END - HOLD) / (GROW * 1.1);
      amp = FLAP * 0.6;
    }
    if (u < 0 || u > 1) return 0;
    // Quick lift, slower settle.
    const s =
      u < 0.35
        ? Math.sin((u / 0.35) * (Math.PI / 2))
        : Math.cos(((u - 0.35) / 0.65) * (Math.PI / 2));
    return ((amp * Math.PI) / 180) * s * s;
  });
  const leftWing = useDerivedValue(() => [{ perspective: 260 }, { rotateY: wing.value }]);
  const rightWing = useDerivedValue(() => [
    { perspective: 260 },
    { rotateY: -wing.value },
  ]);
  const lift = useDerivedValue(() => [{ translateY: -5 * Math.sin(wing.value) }]);
  const foregrounds = useMemo(() => stops.map((s) => s.foreground), [stops]);
  // After the show, a dial's wipes recolour the logo and dip "Tackbok" out and
  // back in its next theme's font.
  const cycleProgress = useWipeProgress(cycle);
  const cycleFrom = cycle ? cycle.ids[cycle.wipe.from]! : undefined;
  const cycleTo = cycle ? cycle.ids[cycle.wipe.to]! : undefined;
  const cycleColors = useMemo(
    () =>
      cycleFrom && cycleTo && cycleFrom !== cycleTo
        ? [stopFor(cycleFrom).foreground, stopFor(cycleTo).foreground]
        : null,
    [cycleFrom, cycleTo],
  );
  const logoColor = useDerivedValue(() =>
    cycleColors && clock.value >= TOTAL
      ? interpolateColor(cycleProgress.value, [0, 1], cycleColors)
      : interpolateColor(
          progress.value,
          [0, 1],
          [foregrounds[segment.value]!, foregrounds[segment.value + 1]!],
        ),
  );
  const dipStyle = useAnimatedStyle(() => ({
    opacity: cycleColors ? 1 - Math.sin(Math.PI * cycleProgress.value) : 1,
  }));

  const isFinal = wordIndex >= COUNT;
  const greeting = wordIndex >= 0 && wordIndex < COUNT ? words[wordIndex] : undefined;
  const greetingStop = stops[wordIndex + 1] ?? stops[0]!;
  const titleThemeId = cycle ? cycle.shownThemeId : themeId;
  const finalStop = cycle ? stopFor(titleThemeId) : stops[stops.length - 1]!;
  const finalFamily = getTitleFont(
    resolveTitleFontId(titleThemeId, titleFont),
  ).fontFamily;
  const finalTextStyle = {
    ...wordFont(finalFamily),
    color: finalStop.foreground,
  };

  return (
    <Pressable
      onPress={finish}
      className="flex-grow items-center justify-center py-6"
      accessible
      accessibilityRole="header"
      accessibilityLabel={t('common.tackbok')}>
      <View ref={logoRef} onLayout={measureLogo}>
        {canDraw ? (
          <Canvas style={{ width: LOGO_BOX, height: LOGO_BOX_H }}>
            <Group transform={lift}>
              {[
                { clip: rect(0, 0, LOGO_BOX / 2, LOGO_BOX_H), transform: leftWing },
                {
                  clip: rect(LOGO_BOX / 2, 0, LOGO_BOX / 2, LOGO_BOX_H),
                  transform: rightWing,
                },
              ].map((half, i) => (
                <Group
                  key={i}
                  origin={vec(LOGO_BOX / 2, LOGO_BOX_H / 2)}
                  transform={half.transform}
                  clip={half.clip}>
                  <Group
                    transform={[
                      { translateX: (LOGO_BOX - LOGO) / 2 },
                      { translateY: (LOGO_BOX_H - LOGO) / 2 },
                      { scale: LOGO / 250 },
                    ]}>
                    {paths.map(
                      (p, j) => p && <Path key={j} path={p} color={logoColor} />,
                    )}
                  </Group>
                </Group>
              ))}
            </Group>
          </Canvas>
        ) : (
          <View
            style={{ width: LOGO_BOX, height: LOGO_BOX_H }}
            className="items-center justify-center">
            <TackbokLogo
              size={LOGO}
              color={stopFor(shownTheme(show, cycle)).foreground}
            />
          </View>
        )}
      </View>
      <View className="min-h-20 mt-2 items-center justify-center px-6">
        {isFinal ? (
          // "Tackbok" reads left to right in every language.
          <Animated.View
            style={[wordStyle, dipStyle, { flexDirection: 'row', direction: 'ltr' }]}>
            <Text maxFontSizeMultiplier={1.15} style={finalTextStyle}>
              Tack
            </Text>
            <Animated.View style={[{ overflow: 'hidden' }, bokStyle]}>
              <Text
                maxFontSizeMultiplier={1.15}
                numberOfLines={1}
                style={[finalTextStyle, bokWidth ? { width: bokWidth } : null]}>
                bok
              </Text>
            </Animated.View>
          </Animated.View>
        ) : (
          greeting && (
            <Animated.Text
              maxFontSizeMultiplier={1.15}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                wordStyle,
                greeting.latin
                  ? wordFont(greetingStop.titleFamily)
                  : { fontSize: WORD_SIZE, lineHeight: 64, fontWeight: '700' },
                {
                  color: greetingStop.foreground,
                  writingDirection: greeting.rtl ? 'rtl' : 'ltr',
                },
              ]}>
              {greeting.word}
            </Animated.Text>
          )
        )}
        {/* Measures "bok" for the grow. */}
        <Text
          maxFontSizeMultiplier={1.15}
          style={[finalTextStyle, { position: 'absolute', opacity: 0 }]}
          onLayout={(e) => setBokWidth(Math.ceil(e.nativeEvent.layout.width))}>
          bok
        </Text>
      </View>
    </Pressable>
  );
}
