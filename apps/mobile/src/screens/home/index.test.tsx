import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import HomeScreen from './index';

let mockFocused = true;
let mockBackHandlers: (() => boolean)[] = [];
const mockPush = jest.fn();

jest.mock('react-native', () => ({
  BackHandler: {
    addEventListener: (_event: string, handler: () => boolean) => {
      mockBackHandlers.push(handler);
      return {
        remove: () => {
          mockBackHandlers = mockBackHandlers.filter((item) => item !== handler);
        },
      };
    },
  },
}));
jest.mock('react-native-keyboard-controller', () => ({
  KeyboardAvoidingView: 'KeyboardAvoidingView',
}));
jest.mock('expo-router', () => ({
  Stack: { Screen: 'Stack.Screen' },
  useRouter: () => ({ push: mockPush }),
  useFocusEffect: (effect: () => void | (() => void)) => {
    const focused = mockFocused;
    jest
      .requireActual<typeof import('react')>('react')
      .useEffect(() => (focused ? effect() : undefined), [effect, focused]);
  },
}));
jest.mock('expo-router/react-navigation', () => ({ useIsFocused: () => mockFocused }));
jest.mock('uniwind', () => ({ useCSSVariable: () => '#fff' }));
jest.mock('~/db/queries', () => ({}));
jest.mock('~/lib/utils', () => ({}));
jest.mock('~/lib/i18n', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('~/hooks/useGratitudeActionDockScrollBehavior', () => ({
  useGratitudeActionDockScrollBehavior: () => ({}),
}));
jest.mock('~/components/ui/safe-area-view', () => ({ SafeAreaView: 'SafeAreaView' }));
jest.mock('~/components/ui/toast', () => ({ toast: {} }));
jest.mock('~/components/GratitudeDatepickerModal', () => ({
  GratitudeDatepickerModal: 'GratitudeDatepickerModal',
}));
jest.mock('~/components/AppStatusBar', () => ({
  useStatusBarOverride: { setState: jest.fn() },
}));
jest.mock('~/components/backdrops/PetInteraction', () => ({
  PetInteractionProvider: 'PetInteractionProvider',
}));
jest.mock('~/lib/settings', () => ({ useSettingsStore: () => 'light' }));
jest.mock('~/lib/splash', () => ({
  useSplashIsDark: () => false,
  useSplashUncovered: () => true,
}));
jest.mock('~/lib/theme/themes', () => ({ isThemeDark: () => false }));
jest.mock('~/lib/theme/statusBarStyle', () => ({ statusBarStyleFor: () => 'dark' }));
jest.mock('./header-winter', () => ({
  useHeaderWinter: () => ({}),
  useSnowOnReturn: jest.fn(),
}));
jest.mock('./Header', () => ({ Header: 'Header' }));
jest.mock('./HeaderSnow', () => ({ SnowLedge: 'SnowLedge' }));
jest.mock('./SearchResults', () => ({ SearchResults: 'SearchResults' }));
jest.mock('./GratitudeTimeline', () => ({ GratitudeTimeline: 'GratitudeTimeline' }));
jest.mock('./HomeSceneFrame', () => ({ HomeSceneFrame: 'HomeSceneFrame' }));
jest.mock('./GratitudeActionDock', () => ({
  GratitudeActionDock: 'GratitudeActionDock',
}));
jest.mock('./HomeCoachMarks', () => ({ HomeCoachMarks: 'HomeCoachMarks' }));
jest.mock('./FestivePrompt', () => ({ FestivePrompt: 'FestivePrompt' }));
jest.mock('./StoreUpdatePrompt', () => ({ StoreUpdatePrompt: 'StoreUpdatePrompt' }));

let root: ReactTestRenderer;
beforeEach(() => {
  mockFocused = true;
  mockBackHandlers = [];
  act(() => {
    root = create(<HomeScreen />);
  });
});
afterEach(() => act(() => root.unmount()));

const header = () => root.root.findByType('Header' as never).props;
/** Android's Back button; false means the system handles it (leaves the app). */
function pressBack() {
  let handled = false;
  act(() => {
    handled = [...mockBackHandlers].reverse().some((handler) => handler());
  });
  return handled;
}

test('Back leaves search and clears it', () => {
  act(() => header().onSearchPress());
  act(() => {
    header().onSearchQueryChange('tea');
    header().onTagsChange(['family']);
  });
  expect(pressBack()).toBe(true);
  expect(header()).toMatchObject({
    isSearchMode: false,
    searchQuery: '',
    selectedTagIds: [],
  });
});

test('Back is left alone outside search', () => {
  expect(pressBack()).toBe(false);
  act(() => header().onSearchPress());
  act(() => header().onBackPress());
  expect(pressBack()).toBe(false);
});

test('Back is left to a screen opened from the results, then leaves search', () => {
  act(() => header().onSearchPress());
  act(() => header().onSearchQueryChange('tea'));
  mockFocused = false;
  act(() => root.update(<HomeScreen />));
  expect(pressBack()).toBe(false);
  expect(header()).toMatchObject({ isSearchMode: true, searchQuery: 'tea' });

  mockFocused = true;
  act(() => root.update(<HomeScreen />));
  expect(pressBack()).toBe(true);
  expect(header().isSearchMode).toBe(false);
});
