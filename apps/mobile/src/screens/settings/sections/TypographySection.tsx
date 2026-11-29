import type { TranslationKey } from '~/lib/i18n';
import { View } from 'react-native';
import { Type, ALargeSmall } from 'lucide-react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { cn } from 'tailwind-variants';
import { SHEET_NAMES } from '~/constants';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import {
  BODY_FONT_SIZES,
  DEFAULT_TITLE_FONT_SELECTION,
  getTitleFont,
  resolveTitleFontId,
  type BodyFontSize,
} from '~/lib/theme/typography';
import { Text } from '~/components/ui/text';
import { Icon } from '~/components/ui/icon';
import { Button } from '~/components/ui/button';
import { SettingsSection } from '../SettingsSection';
import { SettingsRow } from '~/components/SettingsRow';

/** Labels shown under each font-size tile. */
const SIZE_LABELS: Record<BodyFontSize, TranslationKey> = {
  small: 'typography.small',
  default: 'typography.default',
  large: 'typography.large',
};

/**
 * The "Aa" preview size rendered in each tile — deliberately different from
 * the actual font-size setting so the difference between tiles is visible.
 */
const TILE_PREVIEW_SIZE: Record<BodyFontSize, number> = {
  small: 16,
  default: 20,
  large: 24,
};

export function TypographySection() {
  const { t } = useTranslation();
  const theme = useSettingsStore((s) => s.theme);
  const titleFont = useSettingsStore((s) => s.titleFont);
  const bodyFontSize = useSettingsStore((s) => s.bodyFontSize);
  const setBodyFontSize = useSettingsStore((s) => s.setBodyFontSize);

  const activeTitleFont = getTitleFont(resolveTitleFontId(theme, titleFont));

  return (
    <SettingsSection title={t('typography.typography')}>
      {/* Body font size — tile picker */}
      <View className="px-3 py-3 border-b border-border">
        <View className={cn('items-start flex-row')}>
          <View className={cn('mt-0.5 mr-3')}>
            <Icon as={ALargeSmall} strokeWidth={2} className="text-foreground size-5" />
          </View>
          <View className={cn('flex-1')}>
            <Text className={cn('text-base font-body-medium text-foreground')}>
              {t('typography.fontSize')}
            </Text>
            <Text className={cn('text-sm text-foreground/80 mt-0.5 mb-3')}>
              {t('typography.adjustTheSizeOfBodyText')}
            </Text>

            {/* Size tiles */}
            <View
              className={cn('flex-row gap-3 justify-start')}
              accessibilityRole="radiogroup"
              accessibilityLabel={t('typography.fontSize')}>
              {BODY_FONT_SIZES.map((size) => {
                const isActive = bodyFontSize === size;
                return (
                  <Button
                    key={size}
                    variant="ghost"
                    size="none"
                    onPress={() => setBodyFontSize(size)}
                    role="radio"
                    accessibilityRole="radio"
                    accessibilityLabel={t(SIZE_LABELS[size])}
                    accessibilityState={{ checked: isActive }}
                    className={cn(
                      'flex-1 flex-col items-center justify-center rounded-lg py-3',
                      isActive
                        ? 'bg-primary/15 border-2 border-ring'
                        : 'bg-card border-2 border-border',
                    )}>
                    <Text
                      className={cn('text-foreground mb-1 font-body-semibold')}
                      style={{ fontSize: TILE_PREVIEW_SIZE[size] }}>
                      Aa
                    </Text>
                    <Text
                      className={cn('text-xs text-muted-foreground font-body-medium')}>
                      {t(SIZE_LABELS[size])}
                    </Text>
                  </Button>
                );
              })}
            </View>
          </View>
        </View>
      </View>
      {/* Title font row */}
      <SettingsRow
        label={t('typography.titleFont')}
        description={t('typography.chooseAFontForTitlesAndHeadings')}
        icon={Type}
        onPress={() => TrueSheet.present(SHEET_NAMES.FONT_PICKER)}
        showChevron
        isLast
        rightElement={
          <Text className="text-base text-muted-foreground">
            {titleFont === DEFAULT_TITLE_FONT_SELECTION
              ? t('typography.themeDefault')
              : activeTitleFont.label}
          </Text>
        }
      />
    </SettingsSection>
  );
}
