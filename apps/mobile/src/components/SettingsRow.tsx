import { View } from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { useTranslation } from '~/lib/i18n';
import { Button, type ButtonProps } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';
import { Switch } from '~/components/ui/switch';
import { NewBadge } from '~/components/NewMarker';

type IconComponent = LucideIcon | React.ComponentType<LucideProps>;

type SettingsRowProps = Omit<ButtonProps, 'children' | 'size' | 'variant'> & {
  label: string;
  description?: string;
  showChevron?: boolean;
  isExternalLink?: boolean;
  rightElement?: React.ReactNode;
  isLast?: boolean;
  icon?: IconComponent;
  /** Shows a "New" pill and adds "New" to the accessibility label. */
  isNew?: boolean;
  /**
   * Makes the row a switch: shows a switch after `rightElement` and announces
   * the row as an on/off switch, with the description as its hint.
   */
  checked?: boolean;
  /**
   * A button beside the row (e.g. Restart), kept outside the row's own button
   * so screen readers reach both.
   */
  trailingAction?: React.ReactNode;
};

export function SettingsRow({
  label,
  description,
  showChevron = false,
  isExternalLink = false,
  rightElement,
  isLast = false,
  disabled = false,
  icon,
  isNew = false,
  checked,
  trailingAction,
  className,
  onPress,
  accessibilityLabel: accessibilityLabelProp,
  ...props
}: SettingsRowProps) {
  const { t, isRTL } = useTranslation();
  const isSwitch = checked !== undefined;
  // A switch row reads its label, then on/off; the description becomes the hint.
  const accessibilityLabel = accessibilityLabelProp ?? (isSwitch ? label : undefined);
  const switchProps: Partial<SettingsRowProps> = isSwitch
    ? {
        role: 'switch',
        accessibilityHint: description,
      }
    : {};

  const border = !isLast && 'border-b border-border';

  const row = (
    <Button
      variant="ghost"
      size="flex"
      onPress={onPress}
      disabled={disabled}
      className={cn(
        'w-full flex-row items-center justify-between gap-2 px-3 py-3',
        // min-w-56: the narrowest the label gets before the action wraps under it
        // (large text).
        trailingAction ? 'w-auto min-w-56 flex-1' : border,
        !onPress && 'active:bg-transparent',
        className,
      )}
      accessibilityLabel={
        isNew
          ? [
              accessibilityLabel ?? label,
              accessibilityLabel ? null : description,
              t('common.new'),
            ]
              .filter(Boolean)
              .join(', ')
          : accessibilityLabel
      }
      // Without a tap action, the row is only a frame. As a screen-reader element it
      // would hide a control in `rightElement`, such as a dropdown, from VoiceOver.
      {...(!onPress && !isSwitch
        ? { role: undefined, accessible: false, importantForAccessibility: 'no' as const }
        : {})}
      {...switchProps}
      {...props}
      // A caller's state (e.g. busy) adds to the switch's checked state.
      accessibilityState={
        isSwitch ? { ...props.accessibilityState, checked } : props.accessibilityState
      }>
      {icon && <Icon as={icon} className="text-foreground size-5" strokeWidth={2} />}
      <View className="min-w-0 flex-1 items-start">
        <View className={cn('flex-row items-center gap-1', isNew && 'flex-wrap')}>
          <Text className="text-base text-foreground font-body-medium">{label}</Text>
          {isNew && <NewBadge className="ms-1" />}
          {isExternalLink && (
            <Icon
              as={ExternalLink}
              className="text-foreground"
              size={16}
              strokeWidth={2}
            />
          )}
        </View>
        {description && (
          <Text className="text-sm text-foreground/75 mt-0.5 text-left">
            {description}
          </Text>
        )}
      </View>
      {(rightElement || showChevron || isSwitch) && (
        <View className="flex-row items-center gap-1">
          {rightElement}
          {isSwitch && (
            <View
              pointerEvents="none"
              accessible={false}
              // The row itself is the switch; hide this one from screen readers.
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants">
              <Switch checked={checked} />
            </View>
          )}
          {showChevron && (
            <Icon
              as={isRTL ? ChevronLeft : ChevronRight}
              strokeWidth={2}
              className="text-muted-foreground"
            />
          )}
        </View>
      )}
    </Button>
  );

  if (!trailingAction) return row;
  return (
    <View
      className={cn('w-full flex-row flex-wrap items-center justify-end pe-3', border)}>
      {row}
      {/* Padding, not margin: keeps room for a 36 pt button's hitSlop inside its parent's bounds. */}
      <View className="my-1 max-w-full py-1 ps-3">{trailingAction}</View>
    </View>
  );
}

export type { SettingsRowProps };
