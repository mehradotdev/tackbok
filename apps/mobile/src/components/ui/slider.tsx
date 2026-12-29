import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { Slider } from '@expo/ui/community/slider';
import { Text } from '~/components/ui/text';

interface SettingsSliderProps {
  /** What the slider sets, for screen readers. */
  accessibilityLabel: string;
  value: number;
  onValueChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
}

export function SettingsSlider({
  accessibilityLabel,
  value,
  onValueChange,
  minimumValue,
  maximumValue,
}: SettingsSliderProps) {
  const [primaryColor, inputColor] = useCSSVariable(['--color-primary', '--color-input']);

  // Color values based on theme
  const minimumTrackTintColor = primaryColor as string;
  const maximumTrackTintColor = inputColor as string;
  const thumbTintColor = primaryColor as string;

  return (
    <View className="flex-row items-center">
      <Slider
        accessibilityLabel={accessibilityLabel}
        style={{ flex: 1, height: 40 }}
        value={value}
        onValueChange={onValueChange}
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        step={1}
        minimumTrackTintColor={minimumTrackTintColor}
        maximumTrackTintColor={maximumTrackTintColor}
        thumbTintColor={thumbTintColor}
      />
      <Text className="text-base text-foreground ml-3 min-w-[28px] text-right">
        {Math.round(value)}
      </Text>
    </View>
  );
}
