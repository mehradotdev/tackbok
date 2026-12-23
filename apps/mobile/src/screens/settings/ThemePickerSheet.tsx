import { useRef, useState } from 'react';
import { markFeatureUsed } from '~/lib/newFeatures';
import { Image, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { Check, X } from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { ScopedTheme, useCSSVariable } from 'uniwind';
import { SHEET_NAMES } from '~/constants';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { useCanDrawSkia } from '~/lib/skiaGpu';
import {
  THEMES,
  DEFAULT_THEME_SHEET_RADIUS,
  type ThemeConfig,
  isThemeDark,
} from '~/lib/theme/themes';
import { getThemeDefaultTitleFontId, getTitleFont } from '~/lib/theme/typography';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { TackbokLogo } from '~/components/TackbokLogo';
import { PICKER_STILLS, isWideCard } from '~/components/backdrops/picker-stills';
import type { BackdropId } from '~/lib/theme/registry';
import { currentAppVersion } from '~/lib/appVersion';
import { groupThemes } from '~/lib/theme/newThemes';
import { chooseTheme } from '~/lib/theme/chooseTheme';
import { BackdropCover } from '~/lib/backdropCover';

/**
 * A still of the theme's backdrop, not the live scene: starting a Skia scene
 * per card made the picker take seconds to open on Android (#312). Waits for
 * the card's size to pick the closer of the phone and tablet stills.
 *
 * shortcut: two fixed shapes, so a card much taller (very large text) or much
 * wider (iPad landscape) than them crops the scene's edges, and very wide cards
 * upscale the tablet still; add a tall or wider still if that becomes a
 * complaint.
 */
function BackdropStill({ id }: { id: BackdropId }) {
  const [wide, setWide] = useState<boolean>();
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width > 0 && height > 0) setWide(isWideCard(width, height));
      }}>
      {wide !== undefined && (
        <Image
          testID="backdrop-still"
          source={PICKER_STILLS[id][wide ? 'tablet' : 'phone']}
          // Not absoluteFill: an Image sized by its edges draws at the asset's
          // own size.
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
          // Android fades in images that aren't bundled resources, which
          // includes assets from an update.
          fadeDuration={0}
          accessibilityIgnoresInvertColors
        />
      )}
    </View>
  );
}

/** Rendered inside ScopedTheme so useCSSVariable resolves per-theme. */
function ThemeCardContent({
  theme,
  isActive,
}: {
  theme: ThemeConfig;
  isActive: boolean;
}) {
  const { t } = useTranslation();
  const [colorForeground] = useCSSVariable(['--color-foreground']);
  // A phone that can't draw the art shows cards without it, as the theme will look.
  const canDraw = useCanDrawSkia();
  const hasPet =
    canDraw && (theme.backdropId === 'shiro' || theme.backdropId === 'shadow');

  // Resolve this theme's original heading font so the preview always shows
  // the curated font, regardless of any user-level title font override.
  const themeFontFamily = getTitleFont(getThemeDefaultTitleFontId(theme.id)).fontFamily;

  return (
    <View
      className={cn(
        'grow rounded-(--theme-radius) overflow-hidden border-2 bg-background shadow-theme',
        isActive ? 'border-ring' : 'border-transparent',
      )}>
      {/* The theme's header bar */}
      <View className="px-3 py-2 flex-row items-center justify-between bg-header">
        {/* Left spacer for perfect centering */}
        <View className="w-4" />

        <Text
          className="text-sm text-header-foreground"
          style={{ fontFamily: themeFontFamily }}>
          {t('common.tackbok')}
        </Text>

        <View className="w-4 h-4 items-center justify-center">
          {isActive && <Icon as={Check} className="size-4 text-header-foreground" />}
        </View>
      </View>

      {/* Body preview */}
      <View className="flex-1 flex-row">
        {theme.backdropId && canDraw && <BackdropStill id={theme.backdropId} />}
        {/* Mini Timeline Column */}
        <View className="w-6 items-end">
          {/* Continuous Line */}
          <View className="w-0.75 bg-foreground absolute top-0 bottom-0 right-0" />
          {/* Timeline Dot */}
          <View className="w-2.5 h-2.5 rounded-full z-10 mt-4 right-[-3.5px] bg-background border-[1.5px] border-foreground" />
          {/* Timeline Dot */}
          <View className="w-2.5 h-2.5 rounded-full z-10 mt-6 right-[-3.5px] bg-background border-[1.5px] border-foreground" />
        </View>

        {/* Content Column */}
        <View className="flex-1 pl-4 pr-3 py-3 gap-1.5">
          <Text
            className="text-base text-foreground"
            style={{ fontFamily: themeFontFamily }}>
            {theme.name}
          </Text>

          {/* Color dot row */}
          <View className="flex-row gap-1.5 mt-0.5">
            <View className="w-5 h-5 rounded-full bg-primary" />
            <View className="w-5 h-5 rounded-full bg-foreground" />
            <View className="w-5 h-5 rounded-full bg-card shadow-sm border border-foreground/70" />
          </View>

          {/* Mini logo preview */}
          <View className="items-center py-2 pr-4">
            {hasPet ? (
              <View style={{ height: 44 }} />
            ) : (
              <TackbokLogo size={44} color={colorForeground as string} />
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

function ThemeCard({
  theme,
  isActive,
  onSelect,
}: {
  theme: ThemeConfig;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="none"
      onPress={onSelect}
      className="flex-1 min-w-[44%] max-w-[48%] flex-col items-stretch justify-start"
      role="radio"
      accessibilityRole="radio"
      accessibilityLabel={theme.name}
      accessibilityState={{ checked: isActive }}>
      <ScopedTheme theme={theme.id}>
        <ThemeCardContent theme={theme} isActive={isActive} />
      </ScopedTheme>
    </Button>
  );
}

/** The "New" section's heading, drawn like the "New" pills that lead here. */
function NewHeading() {
  const { t } = useTranslation();
  return (
    <Badge className="self-start ms-1 px-3 py-1 bg-foreground">
      <Text role="heading" className="text-sm font-body-semibold text-background">
        {t('appearance.newThemes')}
      </Text>
    </Badge>
  );
}

function ThemeGrid({
  themes,
  currentTheme,
  onSelect,
}: {
  themes: readonly ThemeConfig[];
  currentTheme: string;
  onSelect: (theme: ThemeConfig) => void;
}) {
  return (
    <View className="gap-3">
      {Array.from({ length: Math.ceil(themes.length / 2) }, (_, rowIndex) => (
        <View
          key={themes[rowIndex * 2].id}
          className="flex-row items-stretch gap-3 justify-between">
          {themes.slice(rowIndex * 2, rowIndex * 2 + 2).map((theme) => (
            <ThemeCard
              key={theme.id}
              theme={theme}
              isActive={currentTheme === theme.id}
              onSelect={() => onSelect(theme)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export function ThemePickerSheet({
  name = SHEET_NAMES.THEME_PICKER,
}: {
  /** Sheet names must be unique among mounted sheets. */
  name?: string;
} = {}) {
  const { t } = useTranslation();
  const currentTheme = useSettingsStore((s) => s.theme);
  const isDark = isThemeDark(currentTheme);
  const [backgroundColor, themeRadiusStr, mutedFgColor] = useCSSVariable([
    '--color-background',
    '--theme-radius',
    '--color-muted-foreground',
  ]);
  const sheetRadius = String(themeRadiusStr) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS;

  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const festive = useSettingsStore((s) => s.festiveTouchesEnabled);
  const { newThemes, otherThemes } = groupThemes(THEMES, currentAppVersion(), {
    festive,
  });
  const selectTheme = (theme: ThemeConfig) => chooseTheme(theme.id);

  return (
    <TrueSheet
      name={name}
      onWillPresent={() => markFeatureUsed('themes')}
      detents={[0.7, 0.85]}
      cornerRadius={sheetRadius}
      grabber={true}
      grabberOptions={{
        topMargin: 8,
        color: mutedFgColor as string,
        adaptive: false,
      }}
      scrollableRef={scrollViewRef}
      style={{ flex: 1 }}
      backgroundStyle={{ backgroundColor: backgroundColor as string }}>
      <BackdropCover />
      <View
        className={cn(
          'flex-1 bg-background overflow-hidden',
          isDark && 'border border-foreground',
        )}
        style={{
          borderTopLeftRadius: sheetRadius,
          borderTopRightRadius: sheetRadius,
        }}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pt-4 pb-3">
          <Text role="heading" className="text-xl font-body-bold text-foreground">
            {t('appearance.selectATheme')}
          </Text>
          <Button
            onPress={() => TrueSheet.dismiss(name)}
            variant="ghost"
            className="p-1 -mr-2"
            accessibilityLabel={t('common.close')}>
            <Icon as={X} className="text-foreground" />
          </Button>
        </View>

        {/* Theme grid */}
        <ScrollView
          ref={scrollViewRef}
          nestedScrollEnabled
          contentContainerClassName="px-4 pb-12 gap-3"
          showsVerticalScrollIndicator={false}>
          <View
            className="gap-3"
            accessibilityRole="radiogroup"
            accessibilityLabel={t('appearance.selectATheme')}>
            {newThemes.length > 0 && (
              <>
                <NewHeading />
                <ThemeGrid
                  themes={newThemes}
                  currentTheme={currentTheme}
                  onSelect={selectTheme}
                />
                {otherThemes.length > 0 && (
                  <Text
                    role="heading"
                    className="mt-3 px-1 text-base font-body-semibold text-foreground">
                    {t('appearance.moreThemes')}
                  </Text>
                )}
              </>
            )}
            <ThemeGrid
              themes={otherThemes}
              currentTheme={currentTheme}
              onSelect={selectTheme}
            />
          </View>
        </ScrollView>
      </View>
    </TrueSheet>
  );
}
