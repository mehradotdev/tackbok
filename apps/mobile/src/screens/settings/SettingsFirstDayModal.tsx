import { useState, useEffect } from 'react';
import { View, Modal, Pressable } from 'react-native';
import { FirstDay, type FirstDayOfWeek } from '~/types';
import { useTranslation } from '~/lib/i18n';
import { Text } from '~/components/ui/text';
import { Button } from '~/components/ui/button';
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group';

interface SettingsFirstDayModalProps {
  visible: boolean;
  onClose: () => void;
  value: FirstDayOfWeek;
  onValueChange: (day: FirstDayOfWeek) => void;
}

// TODO: Implement actual calendar integration
export function SettingsFirstDayModal({
  visible,
  onClose,
  value,
  onValueChange,
}: SettingsFirstDayModalProps) {
  const { t } = useTranslation();
  const [tempValue, setTempValue] = useState(value);

  // Sync local state when modal opens
  useEffect(() => {
    if (visible) {
      setTempValue(value);
    }
  }, [visible, value]);

  const options: { value: FirstDayOfWeek; label: string }[] = [
    { value: FirstDay.SATURDAY, label: t('calendar.saturday') },
    { value: FirstDay.SUNDAY, label: t('calendar.sunday') },
    { value: FirstDay.MONDAY, label: t('calendar.monday') },
  ];

  const handleConfirm = () => {
    onValueChange(tempValue);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* Neither wrapper may be a screen-reader element: on iOS that would hide
          the options and buttons inside it. */}
      <Pressable
        accessible={false}
        importantForAccessibility="no"
        className="flex-1 bg-black/50 justify-center items-center"
        onPress={onClose}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          className="bg-background rounded-lg p-6 mx-4 w-[90%] max-w-sm"
          onPress={(e) => e.stopPropagation()}>
          <Text className="text-lg font-body-semibold text-foreground mb-4 text-center">
            {t('appearance.firstDayOfWeek')}
          </Text>

          <RadioGroup
            value={tempValue}
            onValueChange={(val) => setTempValue(val as FirstDayOfWeek)}
            className="mb-6 gap-0">
            {options.map((option) => (
              <View key={option.value} className="flex-row items-center py-3 gap-3">
                <RadioGroupItem value={option.value} accessibilityLabel={option.label} />
                <Pressable
                  className="flex select-none flex-row items-center gap-2"
                  onPress={() => setTempValue(option.value)}>
                  <Text className="font-body-medium text-base text-foreground font-normal flex-1">
                    {option.label}
                  </Text>
                </Pressable>
              </View>
            ))}
          </RadioGroup>

          <View className="flex-row gap-3">
            <Button variant="outline" className="flex-1" onPress={onClose}>
              <Text>{t('common.cancel')}</Text>
            </Button>
            <Button className="flex-1" onPress={handleConfirm}>
              <Text>{t('common.done')}</Text>
            </Button>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
