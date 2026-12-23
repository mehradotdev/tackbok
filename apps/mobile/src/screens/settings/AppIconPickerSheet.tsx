import { useRef } from 'react';
import { markFeatureUsed } from '~/lib/newFeatures';
import {
  Alert,
  Image,
  ScrollView,
  View,
  type ImageSourcePropType,
  type ScrollViewInstance,
} from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { X } from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import { useCSSVariable } from 'uniwind';
import { SHEET_NAMES } from '~/constants';
import { useBarTextShrinkToFit } from '~/hooks/useBarTextShrinkToFit';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { track } from '~/lib/analytics';
import {
  APP_ICON_CHOICES,
  appIconChangeClosesApp,
  useAppIconStore,
  type AppIconName,
} from '~/lib/appIcon';
import { DEFAULT_THEME_SHEET_RADIUS } from '~/lib/theme/themes';
import { Icon } from '~/components/ui/icon';
import { Text } from '~/components/ui/text';
import { Button } from '~/components/ui/button';
import { BackdropCover } from '~/lib/backdropCover';

const APP_ICON_PREVIEWS: Record<AppIconName, ImageSourcePropType> = {
  Classic: require('../../../assets/images/app-icons/classic.png'),
  Sage: require('../../../assets/images/app-icons/sage.png'),
  Midnight: require('../../../assets/images/app-icons/midnight.png'),
  Ocean: require('../../../assets/images/app-icons/ocean.png'),
  Terracotta: require('../../../assets/images/app-icons/terracotta.png'),
  Rose: require('../../../assets/images/app-icons/rose.png'),
  Plum: require('../../../assets/images/app-icons/plum.png'),
  Blueprint: require('../../../assets/images/app-icons/blueprint.png'),
  Christmas: require('../../../assets/images/app-icons/christmas.png'),
  KitchenWiz: require('../../../assets/images/app-icons/kitchenwiz.png'),
};

/** Icon names are proper names, shown in English in every language like theme names. */
export function getAppIconLabel(name: AppIconName): string {
  return name;
}

export function AppIconTile({ name, size }: { name: AppIconName; size: number }) {
  return (
    <Image
      source={APP_ICON_PREVIEWS[name]}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: size * 0.225 }}
    />
  );
}

export function AppIconPickerSheet() {
  const { t } = useTranslation();
  const current = useAppIconStore((s) => s.current);
  // Android: an icon picked in onboarding shows as chosen until it switches.
  const selected = useAppIconStore((s) => s.pending ?? s.current);
  const setIcon = useAppIconStore((s) => s.setIcon);
  const isChanging = useAppIconStore((s) => s.isChanging);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  // With large text, from the system or the app's own setting, a long name
  // shrinks instead of being cut off.
  const largeSystemText = useBarTextShrinkToFit();
  const largeAppText = useSettingsStore((s) => s.bodyFontSize === 'large');
  const shrinkLabelToFit = largeSystemText || largeAppText;
  const [backgroundColor, themeRadiusStr, mutedFgColor] = useCSSVariable([
    '--color-background',
    '--theme-radius',
    '--color-muted-foreground',
  ]);
  const sheetRadius = String(themeRadiusStr) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS;

  const applyIcon = async (name: AppIconName) => {
    const state = useAppIconStore.getState();
    if (name === state.current || state.isChanging) {
      void setIcon(name);
      return;
    }
    // Android closes the app to apply it, so the change is counted first.
    // Elsewhere it counts only if the icon actually changed.
    if (appIconChangeClosesApp) {
      track('app_icon_changed', { icon: name });
      void setIcon(name);
      return;
    }
    await setIcon(name);
    if (useAppIconStore.getState().current === name) {
      track('app_icon_changed', { icon: name });
    }
  };

  const chooseIcon = (name: AppIconName) => {
    // Keeping the icon in use only drops the onboarding choice; nothing closes.
    if (!appIconChangeClosesApp || name === current) {
      void applyIcon(name);
      return;
    }
    // A native alert, so it shows above the sheet.
    Alert.alert(
      t('appearance.changeAppIconTitle'),
      t('appearance.changeAppIconMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('appearance.changeIcon'), onPress: () => void applyIcon(name) },
      ],
      // Back and a tap outside dismiss it like Cancel.
      { cancelable: true },
    );
  };

  return (
    <TrueSheet
      name={SHEET_NAMES.APP_ICON_PICKER}
      onWillPresent={() => markFeatureUsed('appIcon')}
      detents={['auto']}
      scrollableRef={scrollViewRef}
      cornerRadius={sheetRadius}
      grabber={true}
      grabberOptions={{
        topMargin: 8,
        color: mutedFgColor as string,
        adaptive: false,
      }}
      backgroundStyle={{ backgroundColor: backgroundColor as string }}>
      <BackdropCover />
      <View className="bg-background pt-2 pb-8">
        <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
          <Text className="text-xl font-body-bold text-foreground">
            {t('appearance.appIcon')}
          </Text>
          <Button
            onPress={() => TrueSheet.dismiss(SHEET_NAMES.APP_ICON_PICKER)}
            variant="ghost"
            className="p-1 -mr-2"
            accessibilityLabel={t('common.close')}>
            <Icon as={X} className="text-foreground" />
          </Button>
        </View>

        <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
          <View
            className="flex-row flex-wrap px-3 gap-y-4"
            accessibilityRole="radiogroup"
            accessibilityLabel={t('appearance.appIcon')}>
            {APP_ICON_CHOICES.map((name) => {
              const isActive = name === selected;
              const label = getAppIconLabel(name);
              return (
                <Button
                  key={name}
                  variant="ghost"
                  size="none"
                  disabled={isChanging}
                  onPress={() => {
                    if (!isActive) chooseIcon(name);
                  }}
                  className={cn(
                    'w-1/4 flex-col items-center gap-2 py-1',
                    // Keeps names that fill their column apart.
                    shrinkLabelToFit && 'px-1',
                  )}
                  role="radio"
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: isActive, disabled: isChanging }}>
                  <View
                    className={cn(
                      'rounded-[20px] border-2 p-0.5',
                      isActive ? 'border-ring' : 'border-transparent',
                    )}>
                    <AppIconTile name={name} size={60} />
                  </View>
                  <Text
                    className={cn(
                      'text-sm',
                      isActive
                        ? 'font-body-bold text-foreground'
                        : 'font-body-medium text-muted-foreground',
                    )}
                    numberOfLines={1}
                    adjustsFontSizeToFit={shrinkLabelToFit}>
                    {label}
                  </Text>
                </Button>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </TrueSheet>
  );
}
