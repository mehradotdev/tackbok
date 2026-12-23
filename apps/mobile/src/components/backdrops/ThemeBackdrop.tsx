import type { ComponentType } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useSettingsStore } from '~/lib/settings';
import { useCanDrawSkia } from '~/lib/skiaGpu';
import { getThemeConfig } from '~/lib/theme/themes';
import type { BackdropId } from '~/lib/theme/registry';
import { CaminoDayBackdrop, CaminoNightBackdrop } from './CaminoBackdrop';
import { BotanicalBackdrop } from './BotanicalBackdrop';
import { ChristmasBackdrop, NewYearBackdrop } from './FestiveBackdrops';
import {
  ErikaBackdrop,
  DeniseBackdrop,
  BeaBackdrop,
  GiuseppeBackdrop,
  HigaBackdrop,
  KitchenWizBackdrop,
  KristenBackdrop,
} from './FriendBackdrops';
import { HelenaBackdrop, PoonamBackdrop } from './SkyBackdrop';
import { ShiroBackdrop, ShadowBackdrop } from './PetBackdrop';
import { BackdropStillContext } from './backdrop-still';
import {
  BackdropSurfaceContext,
  SURFACE_REVEAL_DELAY_MS,
  SURFACE_REVEAL_FADE_MS,
  sceneSurfaceSupported,
} from './backdrop-surface';
import { SceneOnTop } from './scene-on-top';

/** Every backdrop component renders the full scene; `preview` freezes all
 *  animation for static contexts like the theme picker's stills. `celebrate` lets
 *  a festive scene play its special-day celebration (the home screen only).
 *  `underHeader` says the scene starts right below the opaque header bar (the
 *  home screen and the picker cards), so a scene can blend its top edge into it. */
export interface BackdropProps {
  preview?: boolean;
  celebrate?: boolean;
  underHeader?: boolean;
}

/**
 * One art component per backdrop id. To add a backdrop for a new theme
 * (e.g. a moon-and-outer-space scene for a future `luna` theme):
 *   1. Build the art component in this folder (read colors from theme tokens
 *      via `useCSSVariable`, render one absolute-fill Skia canvas, accept a
 *      `preview` prop that freezes animation).
 *   2. Set `backdropId: 'luna'` on the theme in `theme-tokens.ts` and run
 *      `bun run generate:themes` — the `BackdropId` type picks it up.
 *   3. Register it here; TypeScript errors until every id has a component.
 *   4. Run `node scripts/art/render-picker-thumbnails.cjs` and add the stills
 *      to `PICKER_STILLS` in picker-stills.ts; the theme picker's cards show
 *      those instead of the live scene. Re-run it after changing a backdrop.
 * The map serves full screens (ThemeBackdrop) and the welcome show; `preview`
 * is what the picker stills are rendered from.
 */
export const BACKDROPS: Record<BackdropId, ComponentType<BackdropProps>> = {
  botanical: BotanicalBackdrop,
  helena: HelenaBackdrop,
  poonam: PoonamBackdrop,
  shiro: ShiroBackdrop,
  shadow: ShadowBackdrop,
  camino: CaminoDayBackdrop,
  'camino-night': CaminoNightBackdrop,
  bea: BeaBackdrop,
  denise: DeniseBackdrop,
  giuseppe: GiuseppeBackdrop,
  kristen: KristenBackdrop,
  higa: HigaBackdrop,
  kitchenwiz: KitchenWizBackdrop,
  erika: ErikaBackdrop,
  christmas: ChristmasBackdrop,
  'new-year': NewYearBackdrop,
};

/**
 * Renders the active theme's backdrop art, or nothing for themes without one and
 * on phones Skia can't draw on —
 * always safe to mount. Place as the first child of a screen's root view so
 * the scene sits behind the content. Only the home timeline passes `celebrate`;
 * it and `MatchedSceneBackdrop` pass `underHeader`.
 */
export function ThemeBackdrop({
  celebrate = false,
  underHeader = false,
  still = false,
  surface = false,
  reveal = true,
}: {
  celebrate?: boolean;
  underHeader?: boolean;
  /** Show the art the way Reduce Motion does: for secondary screens, where
   *  animating it isn't worth the battery (#359). */
  still?: boolean;
  /** On Android 12 and up, draw an animated scene into a SurfaceView below
   *  the window and fade it in once it has drawn (see backdrop-surface.ts).
   *  For Home and the screens that match its scene (MatchedSceneBackdrop). */
  surface?: boolean;
  /** False skips the reveal delay, for a screen pushed over the same scene:
   *  that scene shows until the new surface draws. */
  reveal?: boolean;
}) {
  const themeId = useSettingsStore((s) => s.theme);
  const reducedMotion = useReducedMotion();
  const backdropId = getThemeConfig(themeId).backdropId;
  // Without a GPU the scene isn't mounted at all, so its clock costs nothing
  // either; the screen shows the theme's background colour.
  const canDraw = useCanDrawSkia();
  if (!backdropId || !canDraw) return null;

  const Backdrop = BACKDROPS[backdropId];
  // A still scene gains nothing from a surface (Bea is always still), and
  // Reduce Motion would skip the reveal below and show the surface's black
  // first frame.
  const onSurface =
    surface &&
    !still &&
    !reducedMotion &&
    backdropId !== 'bea' &&
    sceneSurfaceSupported();
  const scene = <Backdrop celebrate={celebrate} underHeader={underHeader} />;
  return (
    <BackdropStillContext value={still}>
      <BackdropSurfaceContext value={onSurface}>
        {onSurface && (
          <SceneOnTop
            key={`mark-${backdropId}`}
            revealMs={reveal ? SURFACE_REVEAL_DELAY_MS + SURFACE_REVEAL_FADE_MS : 0}
          />
        )}
        {onSurface && reveal ? (
          // While this is fully transparent the SurfaceView's hole isn't cut,
          // so the screen colour shows instead of the black of a surface that
          // hasn't drawn yet. Keyed so a theme change waits for its new surface.
          <Animated.View
            key={backdropId}
            entering={FadeIn.delay(SURFACE_REVEAL_DELAY_MS).duration(
              SURFACE_REVEAL_FADE_MS,
            )}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}>
            {scene}
          </Animated.View>
        ) : (
          scene
        )}
      </BackdropSurfaceContext>
    </BackdropStillContext>
  );
}
