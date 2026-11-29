import { View } from 'react-native';
import { cn } from 'tailwind-variants';
import { useTranslation } from '~/lib/i18n';
import { Badge } from '~/components/ui/badge';
import { Text } from '~/components/ui/text';

// Both markers are decorative: the control they mark adds `common.new` to its
// accessibility label. They use the surface's text colour, which stays readable
// on every theme (the primary colour does not).

/** Small dot, for places too tight for the "New" pill (the header avatar). */
export function NewDot({ className }: { className?: string }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      className={cn('size-2 rounded-full bg-foreground', className)}
    />
  );
}

/** "New" pill next to a row label. */
export function NewBadge({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <Badge
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn('shrink-0 bg-foreground', className)}>
      <Text className="font-body-semibold text-background">{t('common.new')}</Text>
    </Badge>
  );
}
