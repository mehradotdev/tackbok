import React from 'react';
import { View, Keyboard } from 'react-native';
import { Smile, ImagePlus, Mic, Tag } from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { BAR_MAX_FONT_SCALE } from '~/constants';
import { useBarTextShrinkToFit } from '~/hooks/useBarTextShrinkToFit';
import { useTranslation } from '~/lib/i18n';
import { Text } from '~/components/ui/text';
import { Icon } from '~/components/ui/icon';
import { Button } from '~/components/ui/button';

// ============================================================================
// Types
// ============================================================================

interface IFloatingActionDockProps {
  /** Whether the keyboard is currently visible */
  isKeyboardVisible: boolean;
  // Callbacks to request opening modals (rendered by the parent)
  onRequestMoodModal: () => void;
  onRequestTagsModal: () => void;
  onRequestVoiceMemoModal: () => void;
  onRequestAddPhotoModal: () => void;
}

interface IDockButtonProps {
  icon: typeof Smile;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  showLabel?: boolean;
}

// ============================================================================
// Sub-components
// ============================================================================

function DockButton({
  icon,
  label,
  onPress,
  disabled,
  showLabel = true,
}: IDockButtonProps) {
  const shrinkBarTextToFit = useBarTextShrinkToFit();
  return (
    <Button
      variant="ghost"
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      // The dock is a tab-bar-like control: labels are capped, so long-pressing at
      // accessibility text sizes shows the label in the iOS large content viewer.
      accessibilityShowsLargeContentViewer
      accessibilityLargeContentTitle={label}
      // px-1: the default px-4 leaves too little room for longer labels (ru "Эмоции").
      className={cn('flex-1 flex-col h-auto px-1', showLabel ? 'pt-1 pb-1' : 'py-1.5')}>
      <Icon as={icon} className="text-foreground/70" size={22} />
      {showLabel && (
        <Text
          numberOfLines={shrinkBarTextToFit ? 1 : undefined}
          adjustsFontSizeToFit={shrinkBarTextToFit}
          maxFontSizeMultiplier={BAR_MAX_FONT_SCALE}
          className="text-sm font-body-medium text-foreground/70 mt-1">
          {label}
        </Text>
      )}
    </Button>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export function FloatingActionDock({
  isKeyboardVisible,
  onRequestMoodModal,
  onRequestTagsModal,
  onRequestVoiceMemoModal,
  onRequestAddPhotoModal,
}: IFloatingActionDockProps) {
  const { t } = useTranslation();

  const handlePress = (callback: () => void) => {
    Keyboard.dismiss();
    callback();
  };

  return (
    <View
      className={cn(
        'flex-row items-center bg-popover border border-border',
        // Pill shape when keyboard is closed, full-width when open
        isKeyboardVisible
          ? 'mx-0 rounded-none border-x-0 border-b-0 py-2 px-2'
          : 'mx-4 mb-12 rounded-xl shadow-md py-1.5 px-4',
      )}>
      <DockButton
        icon={Smile}
        label={t('entry.mood')}
        showLabel={!isKeyboardVisible}
        onPress={() => handlePress(onRequestMoodModal)}
      />
      <DockButton
        icon={ImagePlus}
        label={t('entry.photo')}
        showLabel={!isKeyboardVisible}
        onPress={() => handlePress(onRequestAddPhotoModal)}
      />
      <DockButton
        icon={Mic}
        label={t('entry.voice')}
        showLabel={!isKeyboardVisible}
        onPress={() => handlePress(onRequestVoiceMemoModal)}
      />
      <DockButton
        icon={Tag}
        label={t('tags.tag')}
        showLabel={!isKeyboardVisible}
        onPress={() => handlePress(onRequestTagsModal)}
      />
    </View>
  );
}
