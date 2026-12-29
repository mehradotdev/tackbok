import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
  type TextInputInstance,
  type ScrollViewInstance,
} from 'react-native';
import { reloadAppAsync } from 'expo';
import Constants from 'expo-constants';
import * as Application from 'expo-application';
import * as Device from 'expo-device';
import * as Updates from 'expo-updates';
import { useRouter, type Href } from 'expo-router';
import {
  Settings,
  Palette,
  Mail,
  RotateCcw,
  ChartColumn,
  Pencil,
  Plus,
  User,
  Check,
  X,
  ImagePlus,
  Trash2,
  Heart,
  type LucideIcon,
} from 'lucide-react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { useCSSVariable } from 'uniwind';
import { cn } from 'tailwind-variants';
import { DEFAULT_THEME_SHEET_RADIUS } from '~/lib/theme/themes';
import { track } from '~/lib/analytics';
import { useTranslation } from '~/lib/i18n';
import { useSettingsStore } from '~/lib/settings';
import { markFeatureFound, markNewDotSeen, useNewDot } from '~/lib/newFeatures';
import { useStoreUpdateStore } from '~/lib/storeUpdateState';
import { CHANGELOG_URL, whatsNewCardVersion } from '~/lib/whatsNew';
import { NewBadge, NewDot } from '~/components/NewMarker';
import {
  pickPhotos,
  compressAndSavePhoto,
  getFullPhotoUri,
  type PickPhotosResult,
} from '~/lib/photoUtils';
import { Text } from '~/components/ui/text';
import { Icon } from '~/components/ui/icon';
import { Button } from '~/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar';
import { toast } from '~/components/ui/toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogDestructiveAction,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { BackdropCover } from '~/lib/backdropCover';

// ─── Constants ────────────────────────────────────────────────────────────────

const AVATAR_SIZE = 96;
const TRIGGER_AVATAR_SIZE = 36;
const BANNER_HEIGHT = 64;

// ─── ActionRow ────────────────────────────────────────────────────────────────

interface ActionRowProps {
  label: string;
  onPress: () => Promise<void> | void;
  isLast?: boolean;
  isBold?: boolean;
  icon?: LucideIcon;
  centered?: boolean;
  isNew?: boolean;
}

function ActionRow({
  label,
  onPress,
  isLast,
  isBold,
  icon,
  centered,
  isNew,
}: ActionRowProps) {
  const { t } = useTranslation();
  return (
    <Button
      variant="ghost"
      onPress={onPress}
      accessibilityLabel={isNew ? `${label}, ${t('common.new')}` : undefined}
      className={cn(
        'py-4.5 px-5 w-full h-auto rounded-none',
        centered ? 'justify-center' : 'justify-start',
        !isLast && 'border-b border-border',
      )}>
      {icon && (
        <View className="mr-4">
          <Icon as={icon} className="text-foreground" size={22} strokeWidth={1.5} />
        </View>
      )}
      <Text
        className={cn(
          'shrink text-lg text-foreground',
          isBold ? 'font-body-semibold' : 'font-body-medium',
        )}>
        {label}
      </Text>
      {isNew && <NewBadge className="ms-2" />}
    </Button>
  );
}

// ─── ProfileAvatar ────────────────────────────────────────────────────────────

function getInitials(name: string | null): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

interface ProfileAvatarProps {
  imageUri: string | null;
  name: string | null;
  onPress: () => void;
}

function ProfileAvatar({ imageUri, name, onPress }: ProfileAvatarProps) {
  const { t } = useTranslation();
  const initials = getInitials(name);
  const displayUri = imageUri ? getFullPhotoUri(imageUri) : null;
  const BadgeIcon = imageUri ? Pencil : Plus;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('profile.changePhoto')}
      className="active:scale-95"
      style={{
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
      }}>
      <Avatar
        alt={name ?? t('cloud.profile')}
        className="border-[6px] border-background"
        style={{
          width: AVATAR_SIZE,
          height: AVATAR_SIZE,
          borderRadius: AVATAR_SIZE / 2,
        }}>
        <AvatarImage source={displayUri ? { uri: displayUri } : undefined} />
        <AvatarFallback>
          {initials ? (
            <Text className="text-xl font-body-bold text-foreground/70">{initials}</Text>
          ) : (
            <Icon as={User} className="text-foreground/50" size={32} strokeWidth={1.5} />
          )}
        </AvatarFallback>
      </Avatar>

      {/* Dynamic badge: "+" when no photo, pencil when photo exists */}
      <View
        className="absolute bg-primary items-center justify-center border-2 border-background"
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          bottom: 0,
          right: -2,
        }}>
        <Icon
          as={BadgeIcon}
          className="text-primary-foreground"
          size={12}
          strokeWidth={2.5}
        />
      </View>
    </Pressable>
  );
}

// ─── ProfileNameField ─────────────────────────────────────────────────────────

interface ProfileNameFieldProps {
  name: string | null;
  onSave: (newName: string) => void;
}

function ProfileNameField({ name, onSave }: ProfileNameFieldProps) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(name ?? '');
  const inputRef = useRef<TextInputInstance>(null);

  const beginEdit = useCallback(() => {
    setDraft(name ?? '');
    setIsEditing(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [name]);

  const commitEdit = useCallback(() => {
    setIsEditing(false);
    onSave(draft.trim());
  }, [draft, onSave]);

  const cancelEdit = useCallback(() => {
    setIsEditing(false);
    setDraft(name ?? '');
  }, [name]);

  if (isEditing) {
    return (
      <View className="flex-row items-center gap-2 px-5">
        {/* Cancel button */}
        <Button
          variant="ghost"
          size="none"
          onPress={cancelEdit}
          accessibilityLabel={t('common.cancel')}
          hitSlop={6}
          className="p-1.5 rounded-full bg-destructive/10">
          <Icon as={X} className="text-destructive" size={16} strokeWidth={2.5} />
        </Button>

        {/* Input */}
        <TextInput
          ref={inputRef}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={commitEdit}
          returnKeyType="done"
          placeholder={t('profile.yourName')}
          className="flex-1 text-lg font-body-semibold text-foreground border-b-2 border-primary py-1"
          placeholderTextColorClassName="accent-muted-foreground"
          autoCapitalize="words"
          maxLength={50}
        />

        {/* Save button */}
        <Button
          variant="ghost"
          size="none"
          onPress={commitEdit}
          accessibilityLabel={t('common.save')}
          hitSlop={6}
          className="p-1.5 rounded-full bg-primary/10">
          <Icon as={Check} className="text-foreground" size={16} strokeWidth={2.5} />
        </Button>
      </View>
    );
  }

  return (
    <Pressable
      onPress={beginEdit}
      accessibilityRole="button"
      className="flex-row items-center gap-1.5 active:opacity-70 px-5 py-1">
      <Text
        variant="h2"
        className={cn(
          'font-heading',
          name ? 'text-foreground' : 'text-muted-foreground',
        )}>
        {name || t('profile.yourName')}
      </Text>
      <Icon as={Pencil} className="text-muted-foreground" size={14} strokeWidth={2} />
    </Pressable>
  );
}

interface ProfileSectionProps {
  imageUri: string | null;
  name: string | null;
  onAvatarPress: () => void;
  onSaveName: (newName: string) => void;
  children: React.ReactNode;
}

function ProfileSection({
  imageUri,
  name,
  onAvatarPress,
  onSaveName,
  children,
}: ProfileSectionProps) {
  return (
    <>
      <View style={{ paddingTop: AVATAR_SIZE / 2 + 8 }}>
        <ProfileNameField name={name} onSave={onSaveName} />
        {children}
      </View>

      <View
        className="absolute"
        style={{ top: BANNER_HEIGHT - AVATAR_SIZE / 2, left: 20 }}
        pointerEvents="box-none">
        <ProfileAvatar imageUri={imageUri} name={name} onPress={onAvatarPress} />
      </View>
    </>
  );
}

// ─── NoticeCard ───────────────────────────────────────────────────────────────

/**
 * A quiet notice under the name with one action: the store update, or "What's
 * new", which can also be closed.
 */
function NoticeCard({
  title,
  message,
  actionLabel,
  onAction,
  onClose,
}: {
  title?: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  onClose?: () => void;
}) {
  const { t } = useTranslation();
  const about = title ?? message;
  return (
    <View className="mx-5 mt-3 flex-row items-start gap-2 rounded-lg border border-border bg-card py-3 ps-4 pe-3">
      {/* Button always under the text: wrapping beside it squeezed the text on some fonts. */}
      <View className="flex-1 items-start gap-2">
        <View className="gap-0.5 self-stretch">
          {title && (
            <Text className="text-sm font-body-semibold text-foreground">{title}</Text>
          )}
          <Text
            className={cn(
              'text-sm',
              title ? 'text-foreground/75' : 'font-body-medium text-foreground',
            )}>
            {message}
          </Text>
        </View>
        <Button
          variant="secondary"
          size="sm"
          className="h-auto min-h-9 max-w-full py-1"
          // Read on its own, the button needs the card's text to make sense.
          accessibilityHint={about}
          onPress={onAction}>
          <Text className="shrink text-center text-sm">{actionLabel}</Text>
        </Button>
      </View>
      {onClose && (
        <Button
          variant="ghost"
          size="icon"
          className="size-7 -mt-1"
          onPress={onClose}
          accessibilityLabel={t('common.close')}
          accessibilityHint={about}
          hitSlop={8}>
          <Icon as={X} className="text-muted-foreground size-4" />
        </Button>
      )}
    </View>
  );
}

// ─── TriggerAvatar ────────────────────────────────────────────────────────────

/** Small avatar shown in the header bar as the trigger button. */
function TriggerAvatar({
  imageUri,
  name,
  isNew,
}: {
  imageUri: string | null;
  name: string | null;
  isNew: boolean;
}) {
  const initials = getInitials(name);
  const displayUri = imageUri ? getFullPhotoUri(imageUri) : null;

  const { t } = useTranslation();
  return (
    <View>
      <Avatar
        alt={name ?? t('cloud.profile')}
        className="border border-header-foreground/50"
        style={{
          width: TRIGGER_AVATAR_SIZE,
          height: TRIGGER_AVATAR_SIZE,
          borderRadius: TRIGGER_AVATAR_SIZE / 2,
        }}>
        <AvatarImage source={displayUri ? { uri: displayUri } : undefined} />
        <AvatarFallback className="bg-background/60">
          {initials ? (
            <Text className="text-sm font-body-bold text-foreground">{initials}</Text>
          ) : (
            <Icon as={User} className="text-foreground/70" size={14} strokeWidth={2} />
          )}
        </AvatarFallback>
      </Avatar>
      {isNew && (
        // Ringed in the bar colour so it reads over the photo too.
        <NewDot className="absolute -top-0.5 -end-0.5 size-3 border-2 border-header bg-header-foreground" />
      )}
    </View>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildSupportBody(): string {
  const appVersion =
    Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? 'Unknown';
  const buildVersion = Application.nativeBuildVersion ?? 'Unknown';
  const platform = Platform.select({ ios: 'iOS', android: 'Android' }) ?? Platform.OS;
  const osVersion = Platform.Version;
  const device = Device.modelName ?? 'Unknown';
  const deviceBrand = Device.brand ?? 'Unknown';
  const { width, height } = Dimensions.get('screen');
  const screenSize = `${Math.round(width)}x${Math.round(height)}`;
  const updateSource = !Updates.isEnabled
    ? 'Development'
    : Updates.isEmbeddedLaunch
      ? 'Embedded'
      : 'OTA';

  return [
    '',
    '',
    '',
    '---',
    'Diagnostic information:',
    `Device Model: ${deviceBrand} ${device}`,
    `App Version: ${appVersion} (${buildVersion})`,
    `${platform} Version: ${osVersion}`,
    `Screen Size: ${screenSize}`,
    `Update Channel: ${Updates.channel ?? 'Unavailable'}`,
    `Runtime Version: ${Updates.runtimeVersion ?? 'Unavailable'}`,
    `Update Source: ${updateSource}`,
    `Update ID: ${Updates.updateId ?? 'Unavailable'}`,
    'Note: this information will help us to troubleshoot your issue.',
  ].join('\n');
}

// ─── SettingsBottomSheet ──────────────────────────────────────────────────────

let sheetShowing = false;
/** Whether the profile sheet is up, so Home's one-off prompts can wait. */
export const settingsSheetShowing = () => sheetShowing;

/** `cloudConfigured` comes from the Header's sync snapshot (one per screen). */
export function SettingsBottomSheet({ cloudConfigured }: { cloudConfigured: boolean }) {
  const router = useRouter();
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const sheet = useRef<TrueSheet>(null);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const [themeRadiusStr, bgColor] = useCSSVariable([
    '--theme-radius',
    '--color-background',
  ]);
  const sheetRadius = String(themeRadiusStr) === '0' ? 0 : DEFAULT_THEME_SHEET_RADIUS;

  const profileName = useSettingsStore((s) => s.profileName);
  const profileImageUri = useSettingsStore((s) => s.profileImageUri);
  const setProfileName = useSettingsStore((s) => s.setProfileName);
  const setProfileImageUri = useSettingsStore((s) => s.setProfileImageUri);

  // Photo options dialog
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [permissionAlert, setPermissionAlert] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
  }>({ isOpen: false, title: '', message: '' });

  // Stays while the store has a newer version; only the avatar dot clears.
  const storeUpdate = useStoreUpdateStore((s) => s.available);
  // Until read or closed, for two weeks at most, and never beside a store update.
  const whatsNewCard = useSettingsStore((s) => s.whatsNewCard);
  const setWhatsNewCard = useSettingsStore((s) => s.setWhatsNewCard);
  const whatsNewVersion = whatsNewCardVersion(whatsNewCard, storeUpdate);
  const menuIsNew = useNewDot('profileMenu');
  const appearanceIsNew = useNewDot('appearance');
  const settingsIsNew = useNewDot('settings');
  // Someone already backing up (set up in onboarding, or before 2.0) has found it.
  useEffect(() => {
    if (cloudConfigured) markFeatureFound('cloudBackup');
  }, [cloudConfigured]);

  const present = () => {
    sheetShowing = true;
    markNewDotSeen('profileMenu');
    return sheet.current?.present();
  };
  useEffect(
    () => () => {
      sheetShowing = false;
    },
    [],
  );
  const dismiss = () => sheet.current?.dismiss();

  const handleInsights = async () => {
    await dismiss();
    router.navigate('/insights');
  };

  const handleAppearance = async () => {
    await dismiss();
    router.navigate('/appearance');
  };

  const handleSettings = async () => {
    await dismiss();
    router.navigate('/settings');
  };

  const handleSupport = async () => {
    await dismiss();
    // The generated Expo Router declaration is refreshed on the next dev
    // server start; the explicit Href keeps standalone typechecks unblocked.
    router.navigate('/support' as Href);
  };

  const handleContactUs = async () => {
    await dismiss();
    const subject = encodeURIComponent('Tackbok - App Support');
    const body = encodeURIComponent(buildSupportBody());
    const url = `mailto:tackbok.support@mehra.dev?subject=${subject}&body=${body}`;
    try {
      await Linking.openURL(url);
    } catch {
      // Silently fail if no email client is configured
    }
  };

  const handleStoreUpdate = () => {
    if (!storeUpdate) return;
    track('store_update_answered', { source: 'profile_card', answer: 'update' });
    Linking.openURL(storeUpdate.storeUrl).catch(() => {
      toast.error(t('appInfo.unableToOpenTheStore'), { useModal: true });
    });
  };

  const handleSeeWhatsNew = () => {
    setWhatsNewCard(null);
    track('whats_new_opened');
    Linking.openURL(CHANGELOG_URL).catch(() => {});
  };

  const handleReloadApp = async () => {
    await dismiss();
    reloadAppAsync();
  };

  /** Show an alert guiding the user to enable photo permissions in device Settings. */
  const showPermissionDeniedAlert = useCallback(
    (source: 'camera' | 'library') => {
      const title =
        source === 'camera'
          ? t('entry.cameraAccessRequired')
          : t('entry.photoLibraryAccessRequired');
      const message =
        source === 'camera'
          ? t('entry.pleaseEnableCameraAccessInYourDeviceSettingsToTake')
          : t('entry.pleaseEnablePhotoLibraryAccessInYourDeviceSettingsTo');

      setPermissionAlert({ isOpen: true, title, message });
    },
    [t],
  );

  /** Process picker outcomes so denied/cancelled are handled intentionally. */
  const handlePickPhotoResult = useCallback(
    async (result: PickPhotosResult) => {
      if (result.status === 'denied') {
        showPermissionDeniedAlert(result.source);
        return;
      }
      if (result.status === 'cancelled') return;
      if (result.uris.length === 0) return;

      try {
        // Save the new photo first so a failure doesn't destroy the current avatar.
        const asset = await compressAndSavePhoto(result.uris[0]);
        await setProfileImageUri(asset.uri);
      } catch (error) {
        console.error('Failed to update profile photo:', error);
        toast.error(t('mood.failedToAddPhotos'), { useModal: true });
      }
    },
    [setProfileImageUri, showPermissionDeniedAlert, t],
  );

  /** Pick a new photo, compress, save to documents, and update the store. */
  const handlePickNewPhoto = useCallback(async () => {
    setPhotoDialogOpen(false);
    try {
      const result = await pickPhotos('library', 1);
      await handlePickPhotoResult(result);
    } catch (error) {
      console.error('Failed to open profile photo picker:', error);
      toast.error(t('mood.failedToAddPhotos'), { useModal: true });
    }
  }, [handlePickPhotoResult, t]);

  /** Tap on avatar → show dialog (if photo exists) or pick directly. */
  const handleAvatarPress = useCallback(() => {
    if (profileImageUri) {
      // Has existing photo → show Update/Remove dialog
      setPhotoDialogOpen(true);
    } else {
      // No photo → pick directly
      void handlePickNewPhoto();
    }
  }, [handlePickNewPhoto, profileImageUri]);

  /** Remove the current photo and clean up the file. */
  const handleRemovePhoto = useCallback(async () => {
    setPhotoDialogOpen(false);
    try {
      if (profileImageUri) {
        await setProfileImageUri(null);
      }
    } catch (error) {
      console.error('Failed to remove profile photo:', error);
      toast.error(t('common.unknownError'), { useModal: true });
    }
  }, [profileImageUri, setProfileImageUri, t]);

  const handleSaveName = useCallback(
    async (newName: string) => {
      try {
        await setProfileName(newName || null);
      } catch (error) {
        console.error('Failed to save profile name:', error);
        toast.error(t('common.unknownError'), {
          useModal: true,
        });
      }
    },
    [setProfileName, t],
  );

  return (
    <View>
      {/* ── Trigger: small profile avatar in the header ── */}
      <Button
        variant="ghost"
        onPress={present}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={
          menuIsNew
            ? `${t('entry.openSettings')}, ${t('common.new')}`
            : t('entry.openSettings')
        }
        className="py-1 px-1 w-auto h-auto">
        <TriggerAvatar imageUri={profileImageUri} name={profileName} isNew={menuIsNew} />
      </Button>

      <TrueSheet
        ref={sheet}
        // Portrait sizes to the content; 'auto' also caps the sheet at the
        // screen and lets the plugged ScrollView scroll the rest (AX5 text).
        // Landscape uses a bounded detent that the content fills.
        detents={isLandscape ? [0.85] : ['auto']}
        scrollableRef={scrollViewRef}
        // The content pads its own bottom safe area (pb-safe), so the sheet
        // must not add it again once the content can scroll.
        scrollableOptions={{ contentInsetAdjustment: 'never' }}
        style={isLandscape ? { flex: 1 } : undefined}
        cornerRadius={sheetRadius}
        grabber={false}
        backgroundStyle={{ backgroundColor: bgColor as string }}
        onDidDismiss={() => {
          sheetShowing = false;
          // A card can appear while the sheet is open (a late store check).
          markNewDotSeen('profileMenu');
        }}
        // maxContentWidth is Android only (mobile-only app, no web). On iOS it sets
        // preferredContentSize + prefersPageSizing=NO, which turns the iPad
        // sheet into a narrow centered form sheet instead of a bottom sheet.
        maxContentWidth={Platform.OS === 'android' ? 400 : undefined}>
        <BackdropCover />
        <ScrollView
          ref={scrollViewRef}
          style={isLandscape ? { flex: 1 } : undefined}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled">
          {/* Outer wrapper — clips the banner to match sheet corner radius */}
          <View
            style={{
              overflow: 'hidden',
              borderTopLeftRadius: sheetRadius,
              borderTopRightRadius: sheetRadius,
            }}>
            {/* ── Primary-colored banner ── */}
            <View className="bg-primary" style={{ height: BANNER_HEIGHT }}>
              {/* Grabber handle */}
              <View className="items-center pt-3">
                <View className="w-9 h-1 rounded-full bg-primary-foreground/30" />
              </View>

              {/* X close button — sits inside the banner, pushed down from top */}
              <View className="absolute right-3" style={{ top: 20 }}>
                <Button
                  variant="ghost"
                  size="icon"
                  onPress={dismiss}
                  accessibilityLabel={t('common.close')}
                  hitSlop={10}
                  className="w-8 h-8">
                  <Icon as={X} className="text-primary-foreground/70" size={20} />
                </Button>
              </View>
            </View>

            <ProfileSection
              imageUri={profileImageUri}
              name={profileName}
              onAvatarPress={handleAvatarPress}
              onSaveName={handleSaveName}>
              {storeUpdate && (
                <NoticeCard
                  message={t('storeUpdate.title')}
                  actionLabel={t('storeUpdate.update')}
                  onAction={handleStoreUpdate}
                />
              )}
              {whatsNewVersion && (
                <NoticeCard
                  title={t('whatsNew.title')}
                  message={t('whatsNew.message', { version: whatsNewVersion })}
                  actionLabel={t('whatsNew.seeWhatsNew')}
                  onAction={handleSeeWhatsNew}
                  onClose={() => setWhatsNewCard(null)}
                />
              )}
              <View className="border-t border-border mt-3">
                <ActionRow
                  label={t('appInfo.supportTackbok')}
                  icon={Heart}
                  onPress={handleSupport}
                />
                <ActionRow
                  label={t('appearance.appearance')}
                  icon={Palette}
                  onPress={handleAppearance}
                  isNew={appearanceIsNew}
                />
                <ActionRow
                  label={t('insights.insights')}
                  icon={ChartColumn}
                  onPress={handleInsights}
                />
                <ActionRow
                  label={t('common.settings')}
                  icon={Settings}
                  onPress={handleSettings}
                  isNew={settingsIsNew}
                />
                <ActionRow
                  label={`${t('common.shareFeedback')} / ${t('common.contactUs')}`}
                  icon={Mail}
                  onPress={handleContactUs}
                  isLast={!__DEV__}
                />
                {/* Dev builds only, so English and not translated. */}
                {__DEV__ && (
                  <ActionRow
                    label="Reload app"
                    icon={RotateCcw}
                    onPress={handleReloadApp}
                    isLast
                  />
                )}
              </View>

              <View className="h-2 pb-safe" />
            </ProfileSection>
          </View>
        </ScrollView>
      </TrueSheet>

      {/* ── Photo options dialog: Update / Remove ── */}
      <AlertDialog open={photoDialogOpen} onOpenChange={setPhotoDialogOpen}>
        <AlertDialogContent
          className={sheetRadius === 0 ? 'rounded-none' : ''}
          androidOverlayStrategy="modal">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('profile.profilePhoto')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('profile.wouldYouLikeToUpdateOrRemoveYourProfilePhoto')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onPress={() => setPhotoDialogOpen(false)}>
              <Text>{t('common.cancel')}</Text>
            </AlertDialogCancel>
            <AlertDialogDestructiveAction onPress={handleRemovePhoto}>
              <Icon as={Trash2} className="text-destructive-foreground" size={16} />
              <Text>{t('profile.removePhoto')}</Text>
            </AlertDialogDestructiveAction>
            <AlertDialogAction onPress={handlePickNewPhoto}>
              <Icon as={ImagePlus} className="text-background" size={16} />
              <Text>{t('profile.updatePhoto')}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={permissionAlert.isOpen}
        onOpenChange={(isOpen) => setPermissionAlert((prev) => ({ ...prev, isOpen }))}>
        <AlertDialogContent
          className={sheetRadius === 0 ? 'rounded-none' : ''}
          androidOverlayStrategy="modal">
          <AlertDialogHeader>
            <AlertDialogTitle>{permissionAlert.title}</AlertDialogTitle>
            <AlertDialogDescription>{permissionAlert.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>{t('common.cancel')}</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={() => Linking.openSettings()}>
              <Text>{t('entry.openSettings')}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
