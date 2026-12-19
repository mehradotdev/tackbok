import { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  Platform,
  ScrollView,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
} from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { AlertTriangle } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Input } from '~/components/ui/input';
import { Text } from '~/components/ui/text';
import { Textarea } from '~/components/ui/textarea';
import { BAR_MAX_FONT_SCALE } from '~/constants';
import { useTranslation } from '~/lib/i18n';
import {
  DONOR_NOTE_MAX_MESSAGE_LENGTH,
  isValidDonorEmail,
  normalizeDonorNote,
  type DonorNote,
} from '~/lib/purchases/donor-note';
import type { SupportCatalogTier } from '~/lib/purchases/support-catalog';
import { DEFAULT_THEME_SHEET_RADIUS } from '~/lib/theme/themes';
import { BackdropCover } from '~/lib/backdropCover';

/**
 * Opens from a paid tier and leads straight to the store's own payment sheet,
 * which spells out the charge: the tier and its price, plus an optional note
 * for the developer. The draft belongs to the caller, so closing the sheet
 * keeps it. User-facing words say "support", never "donate" (App Store rules
 * keep donations for approved nonprofits).
 */
export function DonationSheet({
  tier,
  note,
  onNoteChange,
  onConfirm,
  onClose,
}: {
  /** The tier to confirm; null closes the sheet. */
  tier: SupportCatalogTier | null;
  note: DonorNote;
  onNoteChange: (patch: Partial<DonorNote>) => void;
  /** Called once the sheet is down, so the store's sheet doesn't fight it. */
  onConfirm: (tier: SupportCatalogTier, note: DonorNote | null) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const sheet = useRef<TrueSheet>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  // Whether the sheet is up (or on its way), so it is dismissed only once.
  const open = useRef(false);
  // The tier stays on screen while the sheet slides away.
  const [shown, setShown] = useState<SupportCatalogTier | null>(tier);
  const [emailTouched, setEmailTouched] = useState(false);
  const [backgroundColor, themeRadiusStr, mutedFgColor] = useCSSVariable([
    '--color-background',
    '--theme-radius',
    '--color-muted-foreground',
  ]);
  const sheetRadius = String(themeRadiusStr) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS;

  // The store's own sheet spells out the charge; the price here is a reminder.
  // Isolated, so a right-to-left title can't reorder a price like "3,00 €".
  const title = shown
    ? shown.priceString
      ? `${t(shown.titleKey)} · \u2068${shown.priceString}\u2069`
      : t(shown.titleKey)
    : undefined;
  const emailValid = isValidDonorEmail(note.email);
  const showEmailError = emailTouched && !emailValid;

  /** Closes the sheet. A present still pending is cancelled without
   *  `onDidDismiss`, so callers clear their state here too. */
  const close = async () => {
    if (!open.current) return;
    open.current = false;
    Keyboard.dismiss();
    await sheet.current?.dismiss().catch(() => {});
  };

  // Only a new tier opens or closes the sheet.
  const showTier = useEffectEvent((next: SupportCatalogTier | null) => {
    if (!next) {
      void close();
      return;
    }
    setShown(next);
    setEmailTouched(false);
    if (open.current) return;
    open.current = true;
    sheet.current?.present().catch(() => {
      open.current = false;
      onClose();
    });
  });
  useEffect(() => showTier(tier), [tier]);

  const announceEmailError = () => {
    // VoiceOver ignores live regions; tell it about the error.
    if (process.env.EXPO_OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(t('support.note.emailInvalid'));
    }
  };

  const confirm = async () => {
    if (!shown || !open.current) return;
    if (!emailValid) {
      setEmailTouched(true);
      // Focusing scrolls the field into view, next to its error.
      emailRef.current?.focus();
      announceEmailError();
      return;
    }
    const confirmed = shown;
    await close();
    onConfirm(confirmed, normalizeDonorNote(note));
  };

  const cancel = async () => {
    // Already closing, maybe on the way to the store; too late to cancel.
    if (!open.current) return;
    await close();
    onClose();
  };

  const buttons = shown ? (
    <View className="bg-background w-full max-w-lg gap-2 self-center px-6 pb-2 pt-4">
      {/* Pinned like bar chrome, so capped; labels can still wrap. */}
      <Button
        variant="primary"
        size="lg"
        className="h-auto min-h-11 py-2.5"
        onPress={() => void confirm()}>
        <Text className="text-center text-lg" maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}>
          {t('common.continue')}
        </Text>
      </Button>
      <Button
        variant="ghost"
        size="lg"
        className="h-auto min-h-11 py-2.5"
        onPress={() => void cancel()}>
        <Text
          className="text-center text-lg text-foreground"
          maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}>
          {t('common.cancel')}
        </Text>
      </Button>
    </View>
  ) : undefined;

  return (
    <TrueSheet
      ref={sheet}
      detents={['auto']}
      cornerRadius={sheetRadius}
      grabber
      // TalkBack names the sheet after the tier, not "Bottom sheet".
      accessibilityOptions={{ paneTitle: title }}
      grabberOptions={{ topMargin: 8, color: mutedFgColor as string, adaptive: false }}
      backgroundStyle={{ backgroundColor: backgroundColor as string }}
      // The buttons sit in the footer and stay in reach at large text sizes;
      // the fields scroll above them.
      scrollableRef={scrollRef}
      // Room for the email error line under the focused field.
      scrollableOptions={{ contentInsetAdjustment: 'footer', keyboardScrollOffset: 48 }}
      footer={buttons}
      // Behind the keyboard while typing, so the buttons don't cover the fields.
      footerOptions={{ position: 'absolute', avoidKeyboard: false }}
      footerStyle={{ backgroundColor: backgroundColor as string }}
      onDidDismiss={() => {
        open.current = false;
        onClose();
      }}
      maxContentWidth={Platform.OS === 'android' ? 480 : undefined}>
      <BackdropCover />
      <ScrollView
        ref={scrollRef}
        className="bg-background"
        // The message field has no Done key; a drag closes the keyboard.
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled">
        {shown ? (
          // A readable width on iPad, where the sheet spans the page.
          <View className="w-full max-w-lg gap-3 self-center px-6 pb-4 pt-9">
            <Text variant="h3" className="text-foreground">
              {title}
            </Text>
            <Text className="mt-2 text-base font-body-semibold text-foreground">
              {t('support.note.title')}
            </Text>
            {/* Visible labels; screen readers get the same text from the fields. */}
            <Text
              importantForAccessibility="no"
              accessibilityElementsHidden
              className="-mb-2 text-sm font-body-medium text-foreground">
              {t('support.note.message')}
            </Text>
            <Textarea
              value={note.message}
              onChangeText={(message) => onNoteChange({ message })}
              maxLength={DONOR_NOTE_MAX_MESSAGE_LENGTH}
              accessibilityLabel={t('support.note.message')}
              className="min-h-40 bg-background"
            />
            <Text
              importantForAccessibility="no"
              accessibilityElementsHidden
              className="-mb-2 text-sm font-body-medium text-foreground">
              {t('support.note.email')}
            </Text>
            <Input
              ref={emailRef}
              value={note.email}
              onChangeText={(email) => onNoteChange({ email })}
              onBlur={() => {
                // Closing the sheet blurs the field too; don't announce then.
                if (!open.current) return;
                setEmailTouched(true);
                if (!emailValid) announceEmailError();
              }}
              accessibilityLabel={t('support.note.email')}
              accessibilityHint={
                showEmailError ? t('support.note.emailInvalid') : undefined
              }
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={254}
              // Closes the keyboard, uncovering the buttons.
              returnKeyType="done"
              className="h-auto min-h-10"
            />
            {showEmailError && (
              // The icon carries the colour: destructive text is too faint to read
              // on several themes. Android reads the live region; iOS gets an
              // announcement instead.
              <View className="flex-row items-start gap-1.5">
                <Icon
                  as={AlertTriangle}
                  importantForAccessibility="no"
                  accessibilityElementsHidden
                  className="mt-0.5 size-4 text-destructive"
                />
                <Text
                  accessibilityLiveRegion="polite"
                  className="flex-1 text-sm text-foreground">
                  {t('support.note.emailInvalid')}
                </Text>
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </TrueSheet>
  );
}
