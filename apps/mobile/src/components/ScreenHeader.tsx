import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import { useTranslation } from '~/lib/i18n';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';

export function ScreenHeader({ title }: { title: string }) {
  const router = useRouter();
  const { t, isRTL } = useTranslation();
  return (
    <View className="flex-row items-center px-safe-or-4 pt-safe-or-3 pb-3 border-b border-border">
      <Button
        onPress={() => router.back()}
        variant="ghost"
        className="p-1 mr-1"
        accessibilityLabel={t('common.back')}>
        <Icon as={isRTL ? ArrowRight : ArrowLeft} className="text-foreground" />
      </Button>
      <Text variant="h2" className="text-foreground py-1 font-heading">
        {title}
      </Text>
    </View>
  );
}
