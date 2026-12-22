import React from 'react';
import { View, Image, Pressable, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useTranslation } from '~/lib/i18n';
import { getFullPhotoUri, getPhotoRotation } from '~/lib/photoUtils';
import { Badge } from '~/components/ui/badge';
import { Icon } from '~/components/ui/icon';
import { Button } from '~/components/ui/button';

interface PolaroidPhotoProps {
  photo: {
    uri: string;
    width?: number;
    height?: number;
  };
  onRemove?: () => void;
  onPress: () => void;
  // Optional override for total horizontal padding (screen padding + component padding)
  // Default is 48 (px-4 = 32 + p-2 = 16)
  horizontalPadding?: number;
}

export function PolaroidPhoto({
  photo,
  onRemove,
  onPress,
  horizontalPadding = 48,
}: PolaroidPhotoProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const imageAspectRatio =
    photo.width && photo.height ? photo.width / photo.height : 4 / 3;

  // Calculate constraints
  const maxLabelWidth = windowWidth - horizontalPadding - (insets.left + insets.right);

  // Constrain max height to 70% of screen height to avoid taking over the whole screen
  const maxLabelHeight = (windowHeight - insets.top - insets.bottom) * 0.7;

  // Calculate dimensions
  let targetWidth = maxLabelWidth;
  let targetHeight = targetWidth / imageAspectRatio;

  // If height exceeds max, scale down width
  if (targetHeight > maxLabelHeight) {
    targetHeight = maxLabelHeight;
    targetWidth = targetHeight * imageAspectRatio;
  }

  return (
    <View
      className="bg-popover shadow-theme border-theme border-border"
      style={{
        alignSelf: 'center', // Center the polaroid if it's narrower than full width
        transform: [
          {
            rotate: `${getPhotoRotation(photo.uri, photo.width, photo.height)}deg`,
          },
        ],
      }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="imagebutton"
        accessibilityLabel={t('entry.photo')}
        className="p-2 pb-6">
        <Image
          source={{ uri: getFullPhotoUri(photo.uri) }}
          style={{
            width: targetWidth,
            height: targetHeight,
          }}
          resizeMode="contain"
        />
      </Pressable>
      {/* Beside the photo's button, not inside it, so VoiceOver can reach it. */}
      {onRemove && (
        <Button
          variant="ghost"
          size="none"
          accessibilityLabel={`${t('common.remove')}, ${t('entry.photo')}`}
          onPress={onRemove}
          hitSlop={6}
          className="absolute top-1 right-1 z-10 rounded-full">
          <Badge
            variant="secondary"
            className="h-6 w-6 bg-black/60 border border-white/30 shadow-lg">
            <Icon as={X} className="text-white size-4" strokeWidth={3} />
          </Badge>
        </Button>
      )}
    </View>
  );
}
