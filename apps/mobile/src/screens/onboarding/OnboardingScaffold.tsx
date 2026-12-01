import type { ReactNode } from 'react';
import { View, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useNavigationState } from 'expo-router/react-navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { cn } from 'tailwind-variants';
import { useTranslation } from '~/lib/i18n';
import { SafeAreaView } from '~/components/ui/safe-area-view';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';

/** Welcome doesn't count: Name → Theme → Focus Areas → Privacy → Finish. */
export const ONBOARDING_STEP_COUNT = 5;

/**
 * Shared chrome for onboarding screens: safe area, top bar with back button,
 * progress dots and optional Skip, scrollable content, and a pinned footer
 * for the primary CTA.
 */
export function OnboardingScaffold({
  step,
  onSkip,
  children,
  footer,
  overlays,
  backdrop,
  topBarEnd,
}: {
  /** 1-based progress position; omit on Welcome (no dots, no back). */
  step?: number;
  onSkip?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** Sheets/modals — mounted outside the ScrollView, like screens do elsewhere. */
  overlays?: ReactNode;
  /** Full-screen art rendered behind everything (e.g. `<ThemeBackdrop />`). */
  backdrop?: ReactNode;
  /** Controls in the top bar's end corner when there is no Skip (Welcome). */
  topBarEnd?: ReactNode;
}) {
  const router = useRouter();
  // After a Drive restore the flow resumes on Privacy with nothing behind it.
  const hasPreviousStep = useNavigationState((state) => state.index > 0);
  const { t, isRTL } = useTranslation();
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={['top', 'left', 'right', 'bottom']}>
      {backdrop}
      {/* Top bar: back / dots / skip. Equal flex-1 side slots keep the dots
          centred while letting a long Skip label (e.g. German) use the width. */}
      <View className="flex-row items-center px-4 pt-1 min-h-12">
        {/* Welcome has no back or dots, so its corner controls get the full width. */}
        {step !== undefined && (
          <View className="flex-1 basis-0 items-start">
            {hasPreviousStep && (
              <Button
                variant="ghost"
                size="icon"
                onPress={() => router.back()}
                accessibilityLabel={t('common.back')}
                hitSlop={10}>
                <Icon as={BackIcon} className="text-foreground size-5" />
              </Button>
            )}
          </View>
        )}

        {step !== undefined && (
          <View
            className="flex-row items-center gap-1.5"
            // One element for screen readers; iOS skips a labelled View otherwise.
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t('onboarding.stepCurrentOfTotal', {
              current: step,
              total: ONBOARDING_STEP_COUNT,
            })}
            accessibilityValue={{ min: 1, max: ONBOARDING_STEP_COUNT, now: step }}>
            {Array.from({ length: ONBOARDING_STEP_COUNT }, (_, index) => (
              <View
                key={index}
                className={cn(
                  'h-2 rounded-full',
                  index + 1 === step ? 'w-6 bg-primary' : 'w-2 bg-foreground/20',
                )}
              />
            ))}
          </View>
        )}

        <View className="flex-1 basis-0 items-end">
          {!onSkip && topBarEnd}
          {onSkip && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto min-h-9 max-w-full shrink px-2"
              onPress={onSkip}
              hitSlop={10}>
              <Text className="shrink text-muted-foreground" numberOfLines={1}>
                {t('onboarding.skip')}
              </Text>
            </Button>
          )}
        </View>
      </View>

      {/* The keyboard (the name field) lifts the footer instead of covering Continue. */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-6 pb-4"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>

        {footer && <View className="px-6 pb-2 pt-2">{footer}</View>}
      </KeyboardAvoidingView>

      {overlays}
    </SafeAreaView>
  );
}
