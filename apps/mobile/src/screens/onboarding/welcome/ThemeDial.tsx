import { memo, useMemo, useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion,
  cancelAnimation,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Canvas, Path, Skia } from 'react-native-skia';
import { Pause, Play } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';
import { playTickHaptic } from '~/lib/haptics';
import { useTranslation } from '~/lib/i18n';
import { getThemeDefinition } from '~/lib/theme/theme-tokens';
import { getThemeConfig, type ThemeId } from '~/lib/theme/themes';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';
import {
  DIAL,
  dialRadius,
  releaseTarget,
  rubberBand,
  slotLayout,
  tappedSlot,
} from './dial-data';
import { useCanDrawSkia } from '~/lib/skiaGpu';
import { THUMBS } from './show-stills';
import type { ThemeCycle } from './useThemeCycle';

/** Every circle is laid out at the centre size and scaled down from there. */
const BASE = DIAL.sizes[0];
/** Room above the centre circle for the pointer. */
const POINTER = 12;
const CENTRE_Y = POINTER + BASE / 2;
/** The progress ring around the centre circle. */
const RING = BASE + 14;
const RING_STROKE = 3;

let ringPath: ReturnType<typeof Skia.Path.Make> | undefined;
function getRingPath() {
  // Built on first use: expo-router evaluates every route module at launch.
  if (!ringPath) {
    const inset = RING_STROKE / 2;
    // Starts at 12 o'clock and runs clockwise.
    ringPath = Skia.PathBuilder.Make()
      .addArc(
        { x: inset, y: inset, width: RING - RING_STROKE, height: RING - RING_STROKE },
        -90,
        359.99,
      )
      .build();
  }
  return ringPath;
}

function themeColors(id: ThemeId) {
  const tokens: Record<string, string> = getThemeDefinition(id).tokens;
  return {
    background: tokens['--color-background']!,
    primary: tokens['--color-primary']!,
  };
}

/** A theme's art, or a diagonal split of its background and accent colours. */
const DialCircle = memo(function DialCircle({
  id,
  index,
  pos,
  entrance,
  radius,
  direction,
  borderColor,
  showArt,
}: {
  id: ThemeId;
  index: number;
  pos: SharedValue<number>;
  entrance: SharedValue<number>;
  radius: number;
  direction: 1 | -1;
  borderColor: string;
  /** False where Skia can't draw: the theme has no art to promise, only colours. */
  showArt: boolean;
}) {
  const thumb = showArt ? THUMBS[id] : undefined;
  const colors = useMemo(() => themeColors(id), [id]);
  const style = useAnimatedStyle(() => {
    const distance = index - pos.value;
    if (Math.abs(distance) > DIAL.reach) return { opacity: 0 };
    // Fans out from the centre as the dial appears.
    const slot = slotLayout(distance * entrance.value, radius, direction);
    return {
      opacity: slot.opacity * Math.min(1, entrance.value * 3),
      transform: [
        { translateX: slot.x },
        { translateY: slot.y },
        { scale: slot.size / BASE },
      ],
    };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.circle, { borderColor }, style]}>
      {thumb !== undefined ? (
        // A size, not absoluteFill: an asset's own size beats left/right stretching.
        <Image source={thumb} style={styles.thumb} resizeMode="cover" />
      ) : (
        // The accent half lies over the background, so no seam shows on the diagonal.
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}>
          <View style={[StyleSheet.absoluteFill, styles.split]}>
            <View style={{ flex: 1 }} />
            <View style={{ flex: 1, backgroundColor: colors.primary }} />
          </View>
        </View>
      )}
    </Animated.View>
  );
});

/** The ring around the centre: fills over autoplay's rest, solid once paused. */
function CentreRing({
  cycle,
  color,
  direction,
  canDraw,
}: {
  cycle: ThemeCycle;
  color: string;
  direction: 1 | -1;
  canDraw: boolean;
}) {
  const { ring, playing, entrance } = cycle;
  const path = canDraw ? getRingPath() : null;
  const end = useDerivedValue(() => (playing ? ring.value : 1));
  const style = useAnimatedStyle(() => ({ opacity: entrance.value }));
  return (
    <Animated.View pointerEvents="none" style={[styles.ring, style]}>
      {/* Mirrored in RTL, so the ring fills anticlockwise. */}
      {path ? (
        <Canvas style={{ width: RING, height: RING, transform: [{ scaleX: direction }] }}>
          {playing && (
            <Path
              path={path}
              style="stroke"
              strokeWidth={RING_STROKE}
              color={color}
              opacity={0.25}
            />
          )}
          <Path
            path={path}
            style="stroke"
            strokeWidth={RING_STROKE}
            strokeCap="round"
            color={color}
            start={0}
            end={end}
          />
        </Canvas>
      ) : (
        <View style={[styles.plainRing, { borderColor: color }]} />
      )}
      <View
        style={[styles.pointer, { borderTopColor: color }]}
        // The pointer sits just above the ring.
      />
    </Animated.View>
  );
}

/**
 * The welcome screen's theme dial: circles on the top of a wheel, the theme at
 * the top centre on screen. Spin it, fling it or tap a circle; autoplay turns
 * it one theme every few seconds until then. For screen readers it is one
 * adjustable control (swipe up or down to change the theme).
 */
export function ThemeDial({ cycle }: { cycle: ThemeCycle }) {
  const { t, isRTL } = useTranslation();
  const { width } = useWindowDimensions();
  const canDraw = useCanDrawSkia();
  const [foreground] = useCSSVariable(['--color-foreground']);
  const fg = String(foreground ?? '#000');
  const radius = dialRadius(width);
  const direction: 1 | -1 = isRTL ? -1 : 1;
  const { ids, pos, entrance, playing, index, grab, land, pick, adjust, togglePlay } =
    cycle;
  const count = ids.length;

  // The name follows the circle nearest the centre while the dial moves.
  const [centred, setCentred] = useState(index);
  const driving = useSharedValue(false);
  useAnimatedReaction(
    () => Math.min(count - 1, Math.max(0, Math.round(pos.value))),
    (now, before) => {
      if (before === null || now === before) return;
      scheduleOnRN(setCentred, now);
      if (driving.value) scheduleOnRN(playTickHaptic);
    },
  );

  // A released dial lands once it sits on its circle and has all but stopped.
  // The spring's own end comes later, in a tail no one can see.
  const landing = useSharedValue(-1);
  const lastPos = useSharedValue(0);
  useAnimatedReaction(
    () => pos.value,
    (now) => {
      const moved = Math.abs(now - lastPos.value);
      lastPos.value = now;
      const target = landing.value;
      if (target < 0 || Math.abs(now - target) > 0.02 || moved > 0.004) return;
      landing.value = -1;
      driving.value = false;
      scheduleOnRN(land, target);
    },
  );

  const [dialWidth, setDialWidth] = useState(width);
  const start = useSharedValue(0);
  const pan = Gesture.Pan()
    .enabled(cycle.active)
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12])
    .onStart(() => {
      cancelAnimation(pos);
      landing.value = -1;
      start.value = pos.value;
      driving.value = true;
      scheduleOnRN(grab);
    })
    .onUpdate((e) => {
      const raw = start.value - (e.translationX * direction) / DIAL.slotArc;
      pos.value = rubberBand(raw, count);
    })
    .onEnd((e) => {
      const velocity = -(e.velocityX * direction) / DIAL.slotArc;
      const target = releaseTarget(pos.value, velocity, count);
      if (pos.value === target) {
        // Already there: no movement would report the rest.
        driving.value = false;
        scheduleOnRN(land, target);
        return;
      }
      landing.value = target;
      pos.value = withSpring(target, {
        // A quick stop with a hint of overshoot; softer springs wobble for a second.
        mass: 1,
        damping: 24,
        stiffness: 200,
        velocity,
        reduceMotion: ReduceMotion.Never,
      });
    });
  const tap = Gesture.Tap()
    .enabled(cycle.active)
    .onEnd((e) => {
      driving.value = false;
      // A tap mid-spring wins; the spring's rest must not land again.
      landing.value = -1;
      const target = tappedSlot(
        pos.value,
        e.x - dialWidth / 2,
        e.y - CENTRE_Y,
        radius,
        direction,
        count,
      );
      if (target >= 0) scheduleOnRN(pick, target);
    });
  const gesture = Gesture.Race(pan, tap);

  const edge = slotLayout(3, radius, 1);
  const height = CENTRE_Y + edge.y + edge.size / 2 + 4;
  const name = getThemeConfig(ids[centred]!).name;
  // A faint ring in the screen's text colour keeps art circles apart from art backdrops.
  const borderColor = /^#[0-9a-f]{6}$/i.test(fg) ? `${fg}66` : fg;
  const rowStyle = useAnimatedStyle(() => ({ opacity: entrance.value }));

  return (
    <View className="items-center">
      <GestureDetector gesture={gesture}>
        <View
          style={{ height, alignSelf: 'stretch' }}
          onLayout={(e) => setDialWidth(e.nativeEvent.layout.width)}
          accessible={cycle.active}
          // Invisible until the intro is over, so out of reach until then too.
          accessibilityElementsHidden={!cycle.active}
          importantForAccessibility={cycle.active ? 'auto' : 'no-hide-descendants'}
          accessibilityRole="adjustable"
          accessibilityLabel={t('appearance.theme')}
          accessibilityValue={{ text: getThemeConfig(ids[index]!).name }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment') adjust(1);
            if (e.nativeEvent.actionName === 'decrement') adjust(-1);
          }}>
          {ids.map((id, i) => (
            <DialCircle
              key={id}
              id={id}
              index={i}
              pos={pos}
              entrance={entrance}
              radius={radius}
              direction={direction}
              borderColor={borderColor}
              showArt={canDraw}
            />
          ))}
          <CentreRing cycle={cycle} color={fg} direction={direction} canDraw={canDraw} />
        </View>
      </GestureDetector>
      <Animated.View
        // The name sits on the screen's centre line, like the pointer above it:
        // an empty slot as wide as the button balances it on the other side.
        className="mt-1 flex-row items-center justify-center gap-1"
        style={rowStyle}
        pointerEvents={cycle.active ? 'auto' : 'none'}
        accessibilityElementsHidden={!cycle.active}
        importantForAccessibility={cycle.active ? 'auto' : 'no-hide-descendants'}>
        <View className="size-8" />
        <Text
          className="text-sm font-body-semibold text-foreground"
          maxFontSizeMultiplier={1.4}
          numberOfLines={1}
          importantForAccessibility="no"
          accessibilityElementsHidden>
          {name}
        </Text>
        <Button
          variant="ghost"
          size="none"
          className="size-8 rounded-full"
          hitSlop={8}
          accessibilityLabel={playing ? t('common.pause') : t('common.play')}
          onPress={() => {
            // Play mid-spring: the spin lands now, and the lap starts from it.
            const target = landing.get();
            if (target >= 0) {
              landing.set(-1);
              land(target);
            }
            togglePlay();
          }}>
          <Icon as={playing ? Pause : Play} className="size-4 text-foreground" />
        </Button>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
    top: CENTRE_Y - BASE / 2,
    left: '50%',
    marginLeft: -BASE / 2,
    width: BASE,
    height: BASE,
    borderRadius: BASE / 2,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  split: {
    flexDirection: 'row',
    // Oversized, so the turned square covers the whole circle.
    transform: [{ rotate: '45deg' }, { scale: 1.5 }],
  },
  ring: {
    position: 'absolute',
    top: CENTRE_Y - RING / 2,
    left: '50%',
    marginLeft: -RING / 2,
    width: RING,
    height: RING,
  },
  plainRing: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: RING_STROKE,
  },
  pointer: {
    position: 'absolute',
    top: -POINTER + 2,
    left: RING / 2 - 6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
