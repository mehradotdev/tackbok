import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useFocusEffect } from 'expo-router';
import { currentAppVersion } from '~/lib/appVersion';
import { useSettingsStore } from '~/lib/settings';
import { chooseTheme } from '~/lib/theme/chooseTheme';
import { THEMES } from '~/lib/theme/themes';
import { DIAL, dialThemeIds, nextAutoplayIndex } from './dial-data';
import { useLoadedStills } from './useStills';

/** The backdrop's wipe from one theme to the next. */
const WIPE_MS = 700;
/** The dial's glide to the next circle; longer for the run back to the first. */
const GLIDE_MS = 650;
const LONG_GLIDE_MS = 1000;
/** A spun dial must rest this long before the screen takes its theme. */
const SETTLE_MS = 150;
/** The circles fan out from the centre once the intro has settled. */
const ENTRANCE_MS = 450;

/** One backdrop change: dial indices of the theme before and after. */
export interface CycleWipe {
  from: number;
  to: number;
  /** Counts the wipes; 0 until the first. */
  step: number;
}

export type ThemeCycle = ReturnType<typeof useThemeCycle>;

/**
 * The welcome screen's theme dial, once the intro has settled. Autoplay moves
 * one theme forward every DIAL.stepMs and stops after one lap, back on the
 * theme it started from. Autoplay only previews; a pick (tap, spin or screen
 * reader adjust) pauses it and makes that theme the person's own, and the
 * play button starts a new lap from wherever the dial is.
 *
 * Autoplay waits while the screen is covered or the app is in the
 * background, and does not start by itself with Reduce Motion or a screen
 * reader on (moving content would get in the way).
 */
export function useThemeCycle({
  settled,
  stillsOn,
}: {
  settled: boolean;
  stillsOn: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const savedTheme = useSettingsStore((s) => s.theme);
  const festive = useSettingsStore((s) => s.festiveTouchesEnabled);
  const ids = useMemo(
    () => dialThemeIds(THEMES, currentAppVersion(), { festive }),
    [festive],
  );
  const count = ids.length;
  // The intro ends on the saved theme; the dial opens on it.
  const [start] = useState(() =>
    Math.max(
      0,
      ids.findIndex((id) => id === savedTheme),
    ),
  );

  const [index, setIndex] = useState(start);
  const [wipe, setWipe] = useState<CycleWipe>({ from: start, to: start, step: 0 });
  const [shownIndex, setShownIndex] = useState(start);
  /** The last wipe that has finished; behind `wipe.step` while one is pending or runs. */
  const [doneStep, setDoneStep] = useState(0);
  const [playing, setPlaying] = useState(!reduceMotion);
  const [entered, setEntered] = useState(reduceMotion);
  const [focused, setFocused] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  /** The dial's position in themes; fractional while it moves. */
  const pos = useSharedValue(start);
  /** Autoplay's progress through the current 4 s rest, 0–1. */
  const ring = useSharedValue(0);
  const wipeProgress = useSharedValue(1);
  /** The running wipe's target; a shared value, so the UI thread never reads a stale one. */
  const wipeTarget = useSharedValue(start);
  const entrance = useSharedValue(reduceMotion ? 1 : 0);

  const indexRef = useRef(start);
  const wipeRef = useRef(wipe);
  const runStartRef = useRef(start);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // Moving content gets in the way of Reduce Motion and screen readers.
  const [motionWas, setMotionWas] = useState(reduceMotion);
  if (motionWas !== reduceMotion) {
    setMotionWas(reduceMotion);
    if (reduceMotion) setPlaying(false);
  }
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isScreenReaderEnabled()
      .then((on) => {
        if (alive && on) setPlaying(false);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', (on) => {
      if (on) setPlaying(false);
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) =>
      setAppActive(state === 'active'),
    );
    return () => sub.remove();
  }, []);

  // The circles fan out once the intro is done.
  useEffect(() => {
    if (!settled || entered) return;
    entrance.set(
      withTiming(
        1,
        { duration: ENTRANCE_MS, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) scheduleOnRN(setEntered, true);
        },
      ),
    );
  }, [settled, entered, entrance]);

  const glide = useCallback(
    (target: number) => {
      cancelAnimation(pos);
      if (reduceMotion) {
        pos.set(target);
        return;
      }
      const far = Math.abs(pos.get() - target) > 1.5;
      pos.set(
        withTiming(target, {
          duration: far ? LONG_GLIDE_MS : GLIDE_MS,
          easing: Easing.inOut(Easing.cubic),
          reduceMotion: ReduceMotion.Never,
        }),
      );
    },
    [pos, reduceMotion],
  );

  /** Puts `target` on screen: the backdrop wipes to it (Reduce Motion: swaps). */
  const show = useCallback(
    (target: number) => {
      indexRef.current = target;
      setIndex(target);
      const last = wipeRef.current;
      if (last.to === target) return;
      const next = { from: last.to, to: target, step: last.step + 1 };
      wipeRef.current = next;
      setWipe(next);
      if (reduceMotion) {
        setShownIndex(target);
        setDoneStep(next.step);
      } else {
        // The backdrop draws the new pair at once; at the last wipe's end
        // (progress 1) that would flash the new theme while its still decodes.
        cancelAnimation(wipeProgress);
        wipeProgress.set(0);
      }
    },
    [reduceMotion, wipeProgress],
  );

  const advance = useCallback(() => {
    const next = nextAutoplayIndex(indexRef.current, count);
    glide(next);
    show(next);
    if (next === runStartRef.current) setPlaying(false);
  }, [count, glide, show]);

  // Autoplay: the ring fills over one rest, then the dial moves on.
  const running = playing && settled && entered && focused && appActive;
  useEffect(() => {
    if (!running) {
      cancelAnimation(ring);
      ring.set(0);
      return;
    }
    ring.set(0);
    ring.set(
      withTiming(
        1,
        {
          duration: DIAL.stepMs,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished) scheduleOnRN(advance);
        },
      ),
    );
    return () => cancelAnimation(ring);
  }, [running, index, advance, ring]);

  // The wipe starts once the new theme's still is decoded.
  const stillIds = useMemo(() => {
    if (!stillsOn) return [];
    const next = playing ? [ids[nextAutoplayIndex(index, count)]!] : [];
    return [...new Set([ids[wipe.from]!, ids[wipe.to]!, ...next])];
  }, [stillsOn, playing, ids, index, count, wipe.from, wipe.to]);
  const loaded = useLoadedStills(stillIds);
  const toReady = !stillsOn || ids[wipe.to]! in loaded;
  const startedStep = useRef(0);
  useEffect(() => {
    if (wipe.step === 0 || startedStep.current === wipe.step) return;
    if (reduceMotion) {
      startedStep.current = wipe.step;
      cancelAnimation(wipeProgress);
      wipeProgress.set(1);
      return;
    }
    if (!toReady) return;
    startedStep.current = wipe.step;
    const step = wipe.step;
    wipeTarget.set(wipe.to);
    wipeProgress.set(0);
    wipeProgress.set(
      withTiming(
        1,
        {
          duration: WIPE_MS,
          easing: Easing.inOut(Easing.cubic),
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished) scheduleOnRN(setDoneStep, step);
        },
      ),
    );
  }, [wipe, toReady, reduceMotion, wipeProgress, wipeTarget]);

  // Text and controls take the new theme halfway through the wipe.
  useAnimatedReaction(
    () => wipeProgress.value >= 0.5,
    (past, before) => {
      if (past && before === false) scheduleOnRN(setShownIndex, wipeTarget.value);
    },
  );

  /** A finger landed on the dial: autoplay stops and a pending landing is dropped. */
  const grab = useCallback(() => {
    clearTimeout(settleTimer.current);
    setPlaying(false);
  }, []);

  /** A spun dial came to rest on `target`. */
  const land = useCallback(
    (target: number) => {
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(() => {
        show(target);
        chooseTheme(ids[target]!);
      }, SETTLE_MS);
    },
    [ids, show],
  );

  /** A tap on a circle, or a screen reader's adjust. */
  const pick = useCallback(
    (target: number) => {
      const clamped = Math.min(count - 1, Math.max(0, target));
      clearTimeout(settleTimer.current);
      setPlaying(false);
      glide(clamped);
      show(clamped);
      chooseTheme(ids[clamped]!);
    },
    [count, glide, ids, show],
  );

  const togglePlay = useCallback(() => {
    clearTimeout(settleTimer.current);
    if (playing) {
      setPlaying(false);
    } else {
      runStartRef.current = indexRef.current;
      setPlaying(true);
    }
  }, [playing]);

  const shownThemeId = ids[shownIndex]!;
  const resting = doneStep === wipe.step && wipe.to === shownIndex;
  // Live art plays on the saved theme. Tablets have no stills, so there each
  // theme's art plays while autoplay rests on it.
  const liveThemeId =
    settled && resting && (shownThemeId === savedTheme || !stillsOn)
      ? shownThemeId
      : null;

  return {
    /** The intro is over and the dial takes touches. */
    active: settled,
    /** Welcome is the screen on top (it stays mounted under later steps). */
    focused,
    ids,
    index,
    pos,
    ring,
    entrance,
    playing,
    wipe,
    wipeProgress,
    /** Theme the screen wears: text, controls and status bar. */
    shownThemeId,
    /** Theme the dial points at. */
    centredThemeId: ids[index]!,
    liveThemeId,
    fromImage: loaded[ids[wipe.from]!] ?? null,
    toImage: loaded[ids[wipe.to]!] ?? null,
    grab,
    land,
    pick,
    togglePlay,
  };
}
