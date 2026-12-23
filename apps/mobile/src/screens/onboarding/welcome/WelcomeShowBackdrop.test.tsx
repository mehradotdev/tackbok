import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import type { ThemeId } from '~/lib/theme/themes';
import { stopFor } from './show-data';
import type { ThemeCycle } from './useThemeCycle';
import { WelcomeShowBackdrop, type WelcomeShow } from './WelcomeShow';

jest.mock('~/lib/skiaGpu', () => ({ useCanDrawSkia: () => false }));
jest.mock('react-native', () => ({
  View: 'View',
  Pressable: 'Pressable',
  StyleSheet: { absoluteFill: {} },
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: {},
  Easing: {},
}));
jest.mock('react-native-worklets', () => ({}));
jest.mock('react-native-skia', () => ({}));
jest.mock('expo-router', () => ({}));
jest.mock('uniwind', () => ({}));
jest.mock('~/lib/i18n', () => ({}));
jest.mock('~/lib/settings', () => ({}));
jest.mock('~/components/backdrops/ThemeBackdrop', () => ({}));
jest.mock('~/components/ui/text', () => ({}));
jest.mock('~/components/TackbokLogo', () => ({}));
jest.mock('./show-stills', () => ({}));
jest.mock('./useStills', () => ({}));
jest.mock('./useThemeCycle', () => ({}));
jest.mock('./useShowClock', () => ({}));

function background(show: Partial<WelcomeShow>, cycle?: Partial<ThemeCycle>) {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(
      <WelcomeShowBackdrop
        show={show as WelcomeShow}
        logoCenter={{ value: [0, 0] } as never}
        cycle={cycle as ThemeCycle}
      />,
    );
  });
  const style: object[] = tree.root.findByType('View' as never).props.style;
  return (Object.assign({}, ...style) as { backgroundColor: string }).backgroundColor;
}
const colourOf = (id: ThemeId) => stopFor(id).background;

it("wears the colour of the theme whose text is on screen, where Skia can't draw", () => {
  const intro = { settled: false, shownThemeId: 'christmas' as ThemeId };
  const dial = { shownThemeId: 'bea' as ThemeId };
  // The intro's theme, then the dial's: what the footer and logo use too.
  expect(background(intro, dial)).toBe(colourOf('christmas'));
  expect(background({ ...intro, settled: true }, dial)).toBe(colourOf('bea'));
  // The welcome-back screen has no dial.
  expect(background({ ...intro, settled: true })).toBe(colourOf('christmas'));
});
