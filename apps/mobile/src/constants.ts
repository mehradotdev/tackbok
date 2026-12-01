export const MOODS = ['AMAZING', 'HAPPY', 'OKAY', 'SAD', 'AWFUL'] as const;
export type Mood = (typeof MOODS)[number];

export const MOOD_EMOJI: Record<Mood, string> = {
  AMAZING: '🤩',
  HAPPY: '🙂',
  OKAY: '😐',
  SAD: '😔',
  AWFUL: '😢',
};

export const MOOD_OPTIONS = [
  {
    value: 'AMAZING',
    emoji: MOOD_EMOJI.AMAZING,
    label: 'mood.amazing',
    feelingKey: 'mood.feelingAmazing',
  },
  {
    value: 'HAPPY',
    emoji: MOOD_EMOJI.HAPPY,
    label: 'mood.happy',
    feelingKey: 'mood.feelingHappy',
  },
  {
    value: 'OKAY',
    emoji: MOOD_EMOJI.OKAY,
    label: 'mood.okay',
    feelingKey: 'mood.feelingOkay',
  },
  {
    value: 'SAD',
    emoji: MOOD_EMOJI.SAD,
    label: 'mood.sad',
    feelingKey: 'mood.feelingSad',
  },
  {
    value: 'AWFUL',
    emoji: MOOD_EMOJI.AWFUL,
    label: 'mood.awful',
    feelingKey: 'mood.feelingAwful',
  },
] as const;

/** Mood chip emoji are decorative; capping them leaves room for the label at large text sizes. */
export const MOOD_EMOJI_MAX_FONT_SCALE = 1.5;

/**
 * Bar chrome (app bar, entry headers, action dock) behaves like native navigation and
 * tab bars: its text grows only a little with the system text size. Pair the cap
 * with the iOS large content viewer on controls so the full-size label stays reachable.
 */
export const BAR_MAX_FONT_SCALE = 1.3;

/** Global names for TrueSheet to allow invocation from anywhere */
export const SHEET_NAMES = {
  MOOD: 'mood-sheet',
  TAGS: 'tags-sheet',
  VOICE_MEMO: 'voice-memo-sheet',
  PROMPT_LIBRARY: 'prompt-library-sheet',
  PROMPT_FORM: 'prompt-form-sheet',
  WORKSHEET_TEMPLATE: 'worksheet-template-sheet',
  THEME_PICKER: 'theme-picker-sheet',
  /** Welcome's own picker: Welcome stays mounted under the Theme step's one. */
  WELCOME_THEME_PICKER: 'welcome-theme-picker-sheet',
  JOURNAL_FOCUS_AREAS: 'journal-focus-areas-sheet',
  FONT_PICKER: 'font-picker-sheet',
  APP_ICON_PICKER: 'app-icon-picker-sheet',
  ONBOARDING_IMPORT: 'onboarding-import-sheet',
  ANALYTICS_DETAILS: 'analytics-details-sheet',
} as const;

/*
 * Android crash fix:
 * We need to close the modal FIRST, wait for the exit animation to likely finish (or at least start),
 * and THEN trigger the parent callback. This avoids the "SafeAreaProvider contains null child"
 * crash that happens when navigation/state updates occur simultaneously with exit animations.
 */
export const MODAL_CLOSE_DELAY = 200;

export const MONTH_KEYS = [
  'calendar.january',
  'calendar.february',
  'calendar.march',
  'calendar.april',
  'calendar.may',
  'calendar.june',
  'calendar.july',
  'calendar.august',
  'calendar.september',
  'calendar.october',
  'calendar.november',
  'calendar.december',
] as const;

export const MONTH_SHORT_KEYS = [
  'calendar.jan',
  'calendar.feb',
  'calendar.mar',
  'calendar.apr',
  'calendar.may2',
  'calendar.jun',
  'calendar.jul',
  'calendar.aug',
  'calendar.sep',
  'calendar.oct',
  'calendar.nov',
  'calendar.dec',
] as const;

export const DAY_KEYS = [
  'calendar.sunday',
  'calendar.monday',
  'calendar.tuesday',
  'calendar.wednesday',
  'calendar.thursday',
  'calendar.friday',
  'calendar.saturday',
] as const;

/** Directory within the app's document storage where photos are persisted */
export const PHOTOS_DIR_NAME = 'photos';

/** Directory within the app's document storage where voice memos are persisted */
export const VOICE_MEMOS_DIR_NAME = 'voice_memos';

/** Maximum dimension (width or height) for compressed photos */
export const PHOTO_MAX_DIMENSION = 1280;

/** JPEG compression quality (0–1) for saved photos */
export const PHOTO_QUALITY = 0.7;

/** Maximum number of photos allowed per entry for performance reasons */
export const MAX_PHOTOS_PER_ENTRY = 10;

/** Maximum number of voice memos allowed per entry for performance reasons */
export const MAX_VOICE_MEMOS_PER_ENTRY = 3;

/** Separator used for tag names in the CSV tags column */
export const TAG_SEPARATOR = '|';

/** Number of seconds the "Delete All Data" button stays disabled after the dialog opens */
export const DELETE_CONFIRM_DELAY_SECONDS = 11;
