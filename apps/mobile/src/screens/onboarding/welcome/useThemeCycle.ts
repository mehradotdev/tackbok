import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedReaction,
  useDerivedValue,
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
  /** Autoplay's run from the last theme back to the first. */
  wrap: boolean;
}

export type ThemeCycle = ReturnType<typeof useThemeCycle>;

/**
 * The progress of the wipe the screen draws: 0, its start, until that wipe has
 * started. A new pair reaches the screen before its wipe starts (and may wait
 * for its still); the last wipe's progress on it would flash a theme.
 */
export function useWipeProgress(cycle: ThemeCycle | undefined) {
  const idle = useSharedValue(1);
  const none = useSharedValue(0);
  const progress = cycle?.wipeProgress ?? idle;
  const started = cycle?.wipeStarted ?? none;
  const step = cycle?.wipe.step ?? 0;
  return useDerivedValue(() => (started.value === step ? progress.value : 0));
}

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
  const [wipe, setWipe] = useState<CycleWipe>({
    from: start,
    to: start,
    step: 0,
    wrap: false,
  });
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
  /**
   * The wipe step `wipeProgress` belongs to. Until a new wipe starts, the
   * backdrop holds the theme on screen (see useWipeProgress).
   */
  const wipeStarted = useSharedValue(0);
  /** The running wipe's target; a shared value, so the UI thread never reads a stale one. */
  const wipeTarget = useSharedValue(start);
  const entrance = useSharedValue(reduceMotion ? 1 : 0);

  const indexRef = useRef(start);
  const wipeRef = useRef(wipe);
  const runStartRef = useRef(start);
  /** Bumped whenever a rest stops counting; a stale rest end must not move the dial. */
  const restRef = useRef(0);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** A spun dial's rest target while it waits out SETTLE_MS. */
  const landingRef = useRef<number | null>(null);
  const focusedRef = useRef(true);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // Moving content gets in the way of Reduce Motion and screen readers.
  const [motionWas, setMotionWas] = useState(reduceMotion);
  if (motionWas !== reduceMotion) {
    setMotionWas(reduceMotion);
    if (reduceMotion) {
      setPlaying(false);
      // A wipe still waiting for its still becomes a swap now.
      setShownIndex(wipe.to);
      setDoneStep(wipe.step);
    }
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
      focusedRef.current = true;
      setFocused(true);
      return () => {
        focusedRef.current = false;
        setFocused(false);
      };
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
    (target: number, wrap = false) => {
      indexRef.current = target;
      setIndex(target);
      const last = wipeRef.current;
      if (last.to === target) return;
      // A wipe cut short before halfway still mostly shows where it came from
      // (one still waiting for its still shows its start).
      const live = wipeStarted.get() === last.step ? wipeProgress.get() : 0;
      const from = live < 0.5 ? last.from : last.to;
      const next = { from, to: target, step: last.step + 1, wrap };
      wipeRef.current = next;
      setWipe(next);
      if (reduceMotion) {
        setShownIndex(target);
        setDoneStep(next.step);
      }
    },
    [reduceMotion, wipeProgress, wipeStarted],
  );

  // A theme saved elsewhere (the Theme step, then Back) moves the dial to it,
  // so Get started never takes back a pick made after Welcome.
  const followedTheme = useRef(savedTheme);
  useEffect(() => {
    if (followedTheme.current === savedTheme) return;
    followedTheme.current = savedTheme;
    const target = ids.findIndex((id) => id === savedTheme);
    if (target < 0 || target === indexRef.current) return;
    restRef.current += 1;
    landingRef.current = null;
    clearTimeout(settleTimer.current);
    setPlaying(false);
    glide(target);
    show(target);
  }, [savedTheme, ids, glide, show]);

  const advance = useCallback(
    (rest: number) => {
      // The rest's end crossed a grab or tap on its way from the UI thread.
      if (rest !== restRef.current) return;
      const next = nextAutoplayIndex(indexRef.current, count);
      glide(next);
      show(next, next < indexRef.current);
      if (next === runStartRef.current) setPlaying(false);
    },
    [count, glide, show],
  );

  // Autoplay: the ring fills over one rest, then the dial moves on.
  const running = playing && settled && entered && focused && appActive;
  useEffect(() => {
    if (!running) {
      cancelAnimation(ring);
      ring.set(0);
      return;
    }
    ring.set(0);
    const rest = restRef.current;
    ring.set(
      withTiming(
        1,
        {
          duration: DIAL.stepMs,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished) scheduleOnRN(advance, rest);
        },
      ),
    );
    return () => {
      // Blurred, backgrounded or paused: a rest end already on its way is stale.
      restRef.current += 1;
      cancelAnimation(ring);
    };
  }, [running, index, advance, ring]);

  // The wipe starts once the new theme's still is decoded.
  const stillIds = useMemo(() => {
    // The intro holds its own stills until it is done.
    if (!stillsOn || !settled) return [];
    const next = playing ? [ids[nextAutoplayIndex(index, count)]!] : [];
    return [...new Set([ids[wipe.from]!, ids[wipe.to]!, ...next])];
  }, [stillsOn, settled, playing, ids, index, count, wipe.from, wipe.to]);
  const loaded = useLoadedStills(stillIds);
  const toReady = !stillsOn || ids[wipe.to]! in loaded;
  const startedStep = useRef(0);
  useEffect(() => {
    if (wipe.step === 0 || startedStep.current === wipe.step) return;
    if (reduceMotion) {
      startedStep.current = wipe.step;
      cancelAnimation(wipeProgress);
      wipeProgress.set(1);
      wipeStarted.set(wipe.step);
      return;
    }
    if (!toReady) return;
    startedStep.current = wipe.step;
    const step = wipe.step;
    wipeTarget.set(wipe.to);
    wipeProgress.set(0);
    wipeStarted.set(step);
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
  }, [wipe, toReady, reduceMotion, wipeProgress, wipeTarget, wipeStarted]);

  // Text and controls take the new theme halfway through the wipe.
  useAnimatedReaction(
    () => wipeProgress.value >= 0.5,
    (past, before) => {
      if (past && before === false) scheduleOnRN(setShownIndex, wipeTarget.value);
    },
  );

  /** Stops autoplay; a rest end already on its way is dropped. */
  const stop = useCallback(() => {
    restRef.current += 1;
    setPlaying(false);
  }, []);

  /** A finger landed on the dial: autoplay stops and a pending landing is dropped. */
  const grab = useCallback(() => {
    clearTimeout(settleTimer.current);
    landingRef.current = null;
    stop();
  }, [stop]);

  /** Shows and saves a spun dial's theme now, if it is waiting out its settle. */
  const commitLanding = useCallback(() => {
    const target = landingRef.current;
    clearTimeout(settleTimer.current);
    if (target === null) return;
    landingRef.current = null;
    show(target);
    chooseTheme(ids[target]!);
  }, [ids, show]);

  /** A spun dial came to rest on `target`. */
  const land = useCallback(
    (target: number) => {
      clearTimeout(settleTimer.current);
      if (!focusedRef.current) {
        // Get started went ahead mid-spin with the theme centred then; the
        // dial goes back to it rather than saving another from behind.
        landingRef.current = null;
        glide(indexRef.current);
        return;
      }
      landingRef.current = target;
      settleTimer.current = setTimeout(commitLanding, SETTLE_MS);
    },
    [commitLanding, glide],
  );

  /** A tap on a circle, or a screen reader's adjust. */
  const pick = useCallback(
    (target: number) => {
      const clamped = Math.min(count - 1, Math.max(0, target));
      clearTimeout(settleTimer.current);
      landingRef.current = null;
      stop();
      glide(clamped);
      show(clamped);
      chooseTheme(ids[clamped]!);
    },
    [count, glide, ids, show, stop],
  );

  /** A screen reader's adjust: from the latest pick, even before a re-render. */
  const adjust = useCallback((delta: number) => pick(indexRef.current + delta), [pick]);

  const togglePlay = useCallback(() => {
    if (playing) {
      stop();
    } else {
      // A spin still settling counts: the lap starts from where it rests.
      commitLanding();
      runStartRef.current = indexRef.current;
      setPlaying(true);
    }
  }, [commitLanding, playing, stop]);

  /**
   * The person is moving on (Get started, an import): autoplay stops and a
   * spin still settling is taken. Returns the theme the dial points at.
   */
  const settle = useCallback(() => {
    commitLanding();
    stop();
    return ids[indexRef.current]!;
  }, [commitLanding, ids, stop]);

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
    wipeStarted,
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
    adjust,
    togglePlay,
    settle,
  };
}
