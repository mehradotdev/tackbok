import { View } from 'react-native';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { useTranslation } from '~/lib/i18n';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';

/** A sheet's centred title with a close button, and a back button when there is a step back. */
export function SheetHeader({
  title,
  onClose,
  onBack,
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
}) {
  const { t, isRTL } = useTranslation();
  return (
    <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
      <View className="w-10">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            onPress={onBack}
            accessibilityLabel={t('common.back')}
            hitSlop={10}
            className="w-8 h-8 px-0">
            <Icon
              as={!isRTL ? ChevronLeft : ChevronRight}
              className="text-foreground"
              size={24}
            />
          </Button>
        )}
      </View>
      <Text className="text-foreground text-lg font-body-semibold leading-tight flex-1 text-center">
        {title}
      </Text>
      <View className="w-10 items-end">
        <Button
          variant="ghost"
          size="icon"
          onPress={onClose}
          accessibilityLabel={t('common.close')}
          hitSlop={10}
          className="w-8 h-8">
          <Icon as={X} className="text-muted-foreground" size={20} />
        </Button>
      </View>
    </View>
  );
}
