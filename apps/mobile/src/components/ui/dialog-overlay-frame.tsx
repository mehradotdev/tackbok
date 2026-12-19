import * as React from 'react';
import { Modal, Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { FadeIn, FadeOut } from 'react-native-reanimated';
import { FullWindowOverlay as RNFullWindowOverlay } from 'react-native-screens';
import { cn } from 'tailwind-variants';
import { NativeOnlyAnimatedView } from '~/components/ui/native-only-animated-view';
import { useCoverBackdrop } from '~/lib/backdropCover';

export type AndroidOverlayStrategy = 'portal' | 'modal';

interface DialogOverlayFrameProps {
  androidOverlayStrategy?: AndroidOverlayStrategy;
  animatedContainerClassName?: string;
  children?: React.ReactNode;
  contentContainerClassName?: string;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Layer drawn over the content; it must not take touches. */
  decoration?: React.ReactNode;
  onRequestClose: () => void;
  overlay: React.ReactNode;
}

function AndroidModalOverlay({
  children,
  onRequestClose,
}: {
  children: React.ReactNode;
  onRequestClose: () => void;
}) {
  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onRequestClose}>
      {children}
    </Modal>
  );
}

function OverlayHost({
  androidOverlayStrategy,
  children,
  onRequestClose,
}: {
  androidOverlayStrategy: AndroidOverlayStrategy;
  children: React.ReactNode;
  onRequestClose: () => void;
}) {
  if (Platform.OS === 'ios') {
    return <RNFullWindowOverlay>{children}</RNFullWindowOverlay>;
  }

  if (Platform.OS === 'android' && androidOverlayStrategy === 'modal') {
    return (
      <AndroidModalOverlay onRequestClose={onRequestClose}>
        {children}
      </AndroidModalOverlay>
    );
  }

  return <>{children}</>;
}

/**
 * Shared dialog/alert-dialog frame for cross-platform portal hosting, backdrop
 * animation, and centered content positioning.
 */
export function DialogOverlayFrame({
  androidOverlayStrategy = 'portal',
  animatedContainerClassName,
  children,
  contentContainerClassName,
  contentContainerStyle,
  decoration,
  onRequestClose,
  overlay,
}: DialogOverlayFrameProps) {
  // Mounted only while the dialog is open; the theme backdrop pauses under it.
  useCoverBackdrop(true);
  return (
    <OverlayHost
      androidOverlayStrategy={androidOverlayStrategy}
      onRequestClose={onRequestClose}>
      <NativeOnlyAnimatedView
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(150)}
        className={cn(
          'absolute bottom-0 left-0 right-0 top-0',
          animatedContainerClassName,
        )}>
        {overlay}
        {children ? (
          <View
            pointerEvents="box-none"
            className={cn(
              'absolute bottom-0 left-0 right-0 top-0 z-50 items-center justify-center p-2',
              contentContainerClassName,
            )}
            style={contentContainerStyle}>
            {/* Keep content outside the overlay pressable so nested scroll views can win touch gestures. */}
            {children}
          </View>
        ) : null}
        {decoration}
      </NativeOnlyAnimatedView>
    </OverlayHost>
  );
}
