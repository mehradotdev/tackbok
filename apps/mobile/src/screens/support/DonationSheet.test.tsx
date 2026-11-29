import React, { useState } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { DonationSheet } from './DonationSheet';
import type { DonorNote } from '~/lib/purchases/donor-note';
import type { SupportCatalogTier } from '~/lib/purchases/support-catalog';

const mockFocus = jest.fn();
jest.mock('react-native', () => {
  const { forwardRef, useImperativeHandle } = jest.requireActual('react');
  return {
    View: 'View',
    ScrollView: 'ScrollView',
    Platform: { OS: 'ios' },
    Keyboard: { dismiss: jest.fn() },
    AccessibilityInfo: { announceForAccessibility: jest.fn() },
    // Stands in for the Input wrapper's TextInput, so focus() can be seen.
    MockInput: forwardRef(function MockInput(props: object, ref: React.Ref<unknown>) {
      useImperativeHandle(ref, () => ({ focus: mockFocus }));
      return jest.requireActual('react').createElement('Input', props);
    }),
  };
});
/** Open as the native sheet sees it; dismiss() reports back like a swipe down. */
let mockSheetOpen = false;
/** Like a present() still animating in: dismissing it fires no onDidDismiss. */
let mockPresentPending = false;
jest.mock('@lodev09/react-native-true-sheet', () => {
  const { createElement, Fragment, forwardRef, useImperativeHandle } =
    jest.requireActual('react');
  const TrueSheet = forwardRef(function TrueSheet(
    props: {
      children: React.ReactNode;
      footer: React.ReactNode;
      onDidDismiss: () => void;
    },
    ref: React.Ref<unknown>,
  ) {
    useImperativeHandle(ref, () => ({
      present: () => {
        mockSheetOpen = true;
        return mockPresentPending ? new Promise(() => {}) : Promise.resolve();
      },
      dismiss: async () => {
        mockSheetOpen = false;
        if (!mockPresentPending) props.onDidDismiss();
      },
    }));
    return createElement(Fragment, null, props.children, props.footer);
  });
  return { TrueSheet };
});
jest.mock('uniwind', () => ({ useCSSVariable: () => ['#fff', '8', '#999'] }));
jest.mock('~/lib/theme/themes', () => ({ DEFAULT_THEME_SHEET_RADIUS: 16 }));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/components/ui/icon', () => ({ Icon: 'Icon' }));
jest.mock('lucide-react-native', () => ({ AlertTriangle: 'AlertTriangle' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/textarea', () => ({ Textarea: 'Textarea' }));
jest.mock('~/components/ui/input', () => ({
  Input: jest.requireMock('react-native').MockInput,
}));
jest.mock('~/lib/i18n', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const tier = {
  id: 'small',
  titleKey: 'appInfo.smallThanks',
  priceString: '$3.00',
} as unknown as SupportCatalogTier;

let tree: ReactTestRenderer;
const onConfirm = jest.fn();
const onClose = jest.fn();
/** Keeps the draft like the Support screen does; the tier comes from the test. */
function Harness({
  shownTier,
  initialNote,
}: {
  shownTier: SupportCatalogTier | null;
  initialNote: DonorNote;
}) {
  const [note, setNote] = useState(initialNote);
  return (
    <DonationSheet
      tier={shownTier}
      note={note}
      onNoteChange={(patch) => setNote((current) => ({ ...current, ...patch }))}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

async function open(note: DonorNote) {
  await act(async () => {
    tree = create(<Harness shownTier={null} initialNote={note} />);
  });
  await act(async () => {
    tree.update(<Harness shownTier={tier} initialNote={note} />);
  });
}
const texts = () =>
  tree.root
    .findAllByType('Text' as never)
    .map((node) => node.props.children)
    .flat();
const buttons = () => tree.root.findAllByType('Button' as never);
async function press(index: 0 | 1) {
  await act(async () => {
    buttons()[index].props.onPress();
  });
}

beforeEach(() => {
  mockSheetOpen = false;
  mockPresentPending = false;
  onConfirm.mockClear();
  onClose.mockClear();
  mockFocus.mockClear();
});
afterEach(() => act(() => tree.unmount()));

test('shows the price and sends no note when both fields are empty', async () => {
  await open({ message: '  ', email: '' });
  expect(mockSheetOpen).toBe(true);
  expect(texts()).toContain('appInfo.smallThanks · \u2068$3.00\u2069');
  expect(texts()).toContain('onboarding.continue');
  await press(0);
  expect(mockSheetOpen).toBe(false);
  expect(onConfirm).toHaveBeenCalledWith(tier, null);
});

test('continues with the trimmed note', async () => {
  await open({ message: ' Thanks! ', email: 'a@b.co ' });
  expect(texts()).toContain('onboarding.continue');
  await press(0);
  expect(onConfirm).toHaveBeenCalledWith(tier, { message: 'Thanks!', email: 'a@b.co' });
});

test('keeps the sheet open and points at an invalid email', async () => {
  await open({ message: '', email: 'donor@example' });
  await press(0);
  expect(onConfirm).not.toHaveBeenCalled();
  expect(mockSheetOpen).toBe(true);
  expect(mockFocus).toHaveBeenCalled();
  expect(texts()).toContain('support.note.emailInvalid');
});

test('cancel closes without paying', async () => {
  await open({ message: 'Hi', email: '' });
  await press(1);
  expect(mockSheetOpen).toBe(false);
  expect(onConfirm).not.toHaveBeenCalled();
});

test('closes and confirms once while the sheet is still presenting', async () => {
  mockPresentPending = true;
  await open({ message: '', email: '' });
  await press(0);
  await press(0);
  // Too late to cancel once the store is on its way.
  await press(1);
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(onClose).not.toHaveBeenCalled();

  await act(() => tree.unmount());
  await open({ message: '', email: '' });
  await press(1);
  expect(mockSheetOpen).toBe(false);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('shows the tier alone when the store has no price', async () => {
  const unpriced = { ...tier, priceString: null } as unknown as SupportCatalogTier;
  await act(async () => {
    tree = create(<Harness shownTier={null} initialNote={{ message: '', email: '' }} />);
  });
  await act(async () => {
    tree.update(
      <Harness shownTier={unpriced} initialNote={{ message: '', email: '' }} />,
    );
  });
  expect(texts()).toContain('appInfo.smallThanks');
});
