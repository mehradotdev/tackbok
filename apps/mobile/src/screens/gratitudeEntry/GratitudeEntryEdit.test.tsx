import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { GratitudeEntryEdit } from './GratitudeEntryEdit';
import type { Entry } from '~/types';

// The label on the time button is localized, so it follows the phone's clock.
let mock24hour = false;
let mockLanguageTag = 'en-US';

jest.mock('expo-localization', () => ({
  getLocales: () => [
    { languageTag: mockLanguageTag, regionCode: mockLanguageTag.slice(3) },
  ],
  getCalendars: () => [{ uses24hourClock: mock24hour }],
}));
jest.mock('~/lib/i18n', () => {
  const formatting = jest.requireActual<typeof import('~/lib/i18n/dateFormatting')>(
    '~/lib/i18n/dateFormatting',
  );
  return {
    ...formatting,
    useTranslation: () => {
      const locale = mockLanguageTag.slice(0, 2);
      return { locale, t: Object.assign((key: string) => key, { locale }) };
    },
  };
});
jest.mock('react-native', () => ({
  View: 'View',
  ActivityIndicator: 'ActivityIndicator',
  Pressable: 'Pressable',
  Keyboard: { dismiss: jest.fn() },
  Platform: { OS: 'android' },
}));
jest.mock('react-native-keyboard-controller', () => ({
  KeyboardAwareScrollView: 'KeyboardAwareScrollView',
  useReanimatedKeyboardAnimation: () => ({ height: { value: 0 } }),
  useKeyboardState: () => false,
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'Animated.View' },
  useAnimatedStyle: () => ({}),
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'new-id' }));
jest.mock('expo-router', () => ({
  useNavigation: () => ({
    addListener: () => jest.fn(),
    setOptions: jest.fn(),
  }),
  usePreventRemove: () => jest.fn(),
}));
jest.mock('uniwind', () => ({ useCSSVariable: () => ['#000', '#000'] }));
jest.mock('lucide-react-native', () => ({}));
jest.mock('@lodev09/react-native-true-sheet', () => ({
  TrueSheet: { present: jest.fn() },
}));
jest.mock('~/lib/photoUtils', () => ({
  filterExistingPhotos: () => [],
  filterUnavailableAttachments: () => [],
}));
jest.mock('~/lib/voiceMemoUtils', () => ({ filterExistingVoiceMemos: () => [] }));
jest.mock('~/lib/entryAttachments', () => ({ attachmentsToSave: () => [] }));
jest.mock('~/lib/clipboardPhoto', () => ({ addReceivedImage: jest.fn() }));
jest.mock('~/lib/analytics', () => ({ track: jest.fn(), toCharBucket: jest.fn() }));
jest.mock('~/lib/journalPrompts', () => ({ getJournalPromptTitlePool: () => [] }));
jest.mock('~/lib/settings', () => ({
  useSettingsStore: () => ({ journalPromptsMode: 'off', journalFocusAreas: [] }),
}));
const mockUpsert = jest.fn(async (_entry: Entry) => {});
jest.mock('~/hooks/useGratitude', () => ({
  useCreateEntryWithAchievement: () => ({ mutateAsync: jest.fn() }),
  useCustomPrompts: () => ({ data: [], isPending: false }),
  useUpsertEntry: () => ({ mutateAsync: mockUpsert }),
  useTagMapping: () => new Map(),
}));
jest.mock('~/hooks/useBarTextShrinkToFit', () => ({
  useBarTextShrinkToFit: () => false,
}));
jest.mock('~/hooks/usePhotoSession', () => ({
  usePhotoSession: () => ({ photos: [], photoUris: [], commitRemovedPhotos: jest.fn() }),
}));
jest.mock('~/hooks/useVoiceMemoSession', () => ({
  useVoiceMemoSession: () => ({
    voiceMemos: [],
    voiceMemoUris: [],
    commitRemovedVoiceMemos: jest.fn(),
  }),
}));
jest.mock('~/hooks/useWorksheetTemplate', () => ({
  useWorksheetTemplate: () => ({ resolvedWorksheetTemplate: '' }),
}));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/components/ui/icon', () => ({ Icon: 'Icon' }));
jest.mock('~/components/ui/textarea', () => ({ Textarea: 'Textarea' }));
jest.mock('~/components/ui/badge', () => ({ Badge: 'Badge' }));
jest.mock('~/components/ui/toast', () => ({ toast: {} }));
jest.mock('~/components/ui/alert-dialog', () => ({
  AlertDialog: 'AlertDialog',
  AlertDialogDestructiveAction: 'AlertDialogDestructiveAction',
  AlertDialogCancel: 'AlertDialogCancel',
  AlertDialogContent: 'AlertDialogContent',
  AlertDialogDescription: 'AlertDialogDescription',
  AlertDialogFooter: 'AlertDialogFooter',
  AlertDialogHeader: 'AlertDialogHeader',
  AlertDialogTitle: 'AlertDialogTitle',
}));
jest.mock('~/components/HeaderLine', () => ({ HeaderLine: 'HeaderLine' }));
jest.mock('~/components/PolaroidPhoto', () => ({ PolaroidPhoto: 'PolaroidPhoto' }));
jest.mock('~/components/ImageReceivingInput', () => ({
  ImageReceivingInput: 'ImageReceivingInput',
}));
jest.mock('~/components/AudioPlayer', () => ({ AudioPlayer: 'AudioPlayer' }));
jest.mock('~/components/PendingAttachmentsNote', () => ({
  PendingAttachmentsNote: 'PendingAttachmentsNote',
}));
jest.mock('~/components/DateSelectDropdown', () => ({
  DateSelectDropdown: 'DateSelectDropdown',
}));
jest.mock('~/components/TimePickerModal', () => ({ TimePickerModal: 'TimePickerModal' }));
jest.mock('./FloatingActionDock', () => ({ FloatingActionDock: 'FloatingActionDock' }));
jest.mock('./MoodModal', () => ({ MoodModal: 'MoodModal' }));
jest.mock('./PromptLibraryModal', () => ({ PromptLibraryModal: 'PromptLibraryModal' }));
jest.mock('./TagsModal', () => ({ TagsModal: 'TagsModal' }));
jest.mock('./VoiceMemoModal', () => ({ VoiceMemoModal: 'VoiceMemoModal' }));
jest.mock('./AddPhotoModal', () => ({ AddPhotoModal: 'AddPhotoModal' }));
jest.mock('./WorksheetTemplateModal', () => ({
  WorksheetTemplateModal: 'WorksheetTemplateModal',
}));

const at = (hours: number, minutes: number) =>
  new Date(2026, 11, 6, hours, minutes).getTime();

let root: ReactTestRenderer;
afterEach(() => {
  act(() => root?.unmount());
  mockUpsert.mockClear();
  onCancel.mockClear();
});

const onCancel = jest.fn();
function render(createdAt: number) {
  const entry = {
    note_id: 'entry',
    text_content: 'Tea',
    created_at: createdAt,
  } as Entry;
  act(() => {
    root = create(
      <GratitudeEntryEdit
        initialEntry={entry}
        onSaveSuccess={jest.fn()}
        onCancel={onCancel}
        onPhotoPress={jest.fn()}
      />,
    );
  });
}
const picker = () => root.root.findByType('TimePickerModal' as never);
const screenText = () => JSON.stringify(root.toJSON());
const headerButton = (label: string) =>
  root.root.find(
    (node) =>
      (node.type as unknown) === 'Button' &&
      node.props.accessibilityLargeContentTitle === label,
  );

test.each([
  ['en-US', false, /3:45\sPM/],
  ['ko-KR', false, /오후 3:45/],
  ['ar-EG', false, /٣:٤٥/],
  ['en-GB', true, /15:45/],
])(
  'the time picker opens at a 15:45 entry (%s, 24-hour: %s)',
  (tag, is24hour, shownTime) => {
    mockLanguageTag = tag;
    mock24hour = is24hour;
    render(at(15, 45));
    expect(screenText()).toMatch(shownTime);
    expect(picker().props.value).toBe('15:45');
  },
);

test('a picked time is saved on the same day', async () => {
  mockLanguageTag = 'en-US';
  mock24hour = false;
  render(at(15, 45));
  act(() => picker().props.onValueChange('21:05'));
  expect(picker().props.value).toBe('21:05');

  await act(async () => headerButton('common.save').props.onPress());
  expect(mockUpsert.mock.calls[0][0].created_at).toBe(at(21, 5));
});

test('picking the time the entry already has is not an unsaved change', () => {
  mockLanguageTag = 'en-US';
  mock24hour = false;
  // Entries keep the seconds they were written at.
  render(at(15, 45) + 30_500);
  act(() => picker().props.onValueChange('15:45'));
  act(() => headerButton('common.cancel').props.onPress());
  expect(onCancel).toHaveBeenCalled();
});
