import * as React from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import * as AlertDialog from './alert-dialog';
import * as Dialog from './dialog';

jest.mock('react-native', () => ({
  AccessibilityInfo: { sendAccessibilityEvent: jest.fn() },
  BackHandler: { addEventListener: () => ({ remove: () => {} }) },
  I18nManager: { isRTL: false },
  Platform: { OS: 'android' },
  Pressable: 'Pressable',
  Text: 'Text',
  View: 'View',
}));
jest.mock('expo-router/react-navigation', () => ({
  NavigationContext: jest.requireActual('react').createContext(undefined),
  usePreventRemove: () => {},
}));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));

const sendEvent = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);
let app: ReactTestRenderer;

async function open(
  kit: typeof Dialog | typeof AlertDialog,
  { dismissible, title = true }: { dismissible?: boolean; title?: boolean } = {},
) {
  const onOpenChange = jest.fn();
  const { Root, Overlay, Content, Title } = kit as typeof Dialog;
  await act(async () => {
    app = create(
      <Root open onOpenChange={onOpenChange} dismissible={dismissible}>
        <Overlay testID="overlay" />
        <Content testID="content">{title ? <Title testID="title" /> : null}</Content>
      </Root>,
      // Each host node is its own test ID, so a test can tell which one got focus.
      { createNodeMock: (element) => (element.props as { testID?: string }).testID },
    );
  });
  const find = (testID: string) =>
    app.root.find((n) => typeof n.type === 'string' && n.props.testID === testID).props;
  return { onOpenChange, overlay: find('overlay'), content: find('content') };
}

beforeEach(() => {
  jest.useFakeTimers();
  sendEvent.mockClear();
  Platform.OS = 'android';
});
afterEach(async () => {
  await act(async () => app.unmount());
  jest.useRealTimers();
});

describe.each([
  ['Dialog', Dialog],
  ['AlertDialog', AlertDialog],
])('%s with a screen reader', (_name, kit) => {
  test('the overlay is not a stop of its own', async () => {
    const { overlay } = await open(kit);
    expect(overlay).toMatchObject({ accessible: false, importantForAccessibility: 'no' });
  });

  test('the escape gesture closes it only when it can be dismissed', async () => {
    const dismissible = await open(kit);
    dismissible.content.onAccessibilityEscape();
    expect(dismissible.onOpenChange).toHaveBeenCalledWith(false);
    await act(async () => app.unmount());

    const locked = await open(kit, { dismissible: false });
    expect(locked.content.onAccessibilityEscape).toBeUndefined();
  });

  test.each([
    [true, 'title'],
    [false, 'content'],
  ])('opening it moves TalkBack in (title: %s)', async (title, target) => {
    await open(kit, { title });
    jest.runAllTimers();
    expect(sendEvent.mock.calls).toEqual([[target, 'focus']]);
  });

  test('iOS is left to the overlay, which moves VoiceOver itself', async () => {
    Platform.OS = 'ios';
    await open(kit);
    jest.runAllTimers();
    expect(sendEvent).not.toHaveBeenCalled();
  });
});
