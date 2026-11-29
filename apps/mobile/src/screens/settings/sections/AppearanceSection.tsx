import { useEffect } from 'react';
import { Palette, LayoutGrid } from 'lucide-react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { SHEET_NAMES } from '~/constants';
import { useTranslation } from '~/lib/i18n';
import { useNewDot } from '~/lib/newFeatures';
import { supportsAlternateIcons, useAppIconStore } from '~/lib/appIcon';
import { THEMES } from '~/lib/theme/themes';
import { SettingsSection } from '../SettingsSection';
import { SettingsRow } from '~/components/SettingsRow';
import SettingsLanguageComp from '../SettingsLanguageComp';
import { ThemeRowPreview } from '../ThemeRowPreview';
import { AppIconTile, getAppIconLabel } from '../AppIconPickerSheet';

export function AppearanceSection() {
  const { t } = useTranslation();
  const currentAppIcon = useAppIconStore((s) => s.pending ?? s.current);
  const refreshAppIcon = useAppIconStore((s) => s.refresh);
  const themeIsNew = useNewDot('themeRow');
  const appIconIsNew = useNewDot('appIconRow');

  useEffect(() => {
    void refreshAppIcon();
  }, [refreshAppIcon]);

  return (
    <SettingsSection title={t('appearance.appearance')}>
      <SettingsRow
        label={t('appearance.theme')}
        description={t('appearance.countThemesAndColorSchemes', {
          count: THEMES.length,
        })}
        icon={Palette}
        rightElement={<ThemeRowPreview />}
        isNew={themeIsNew}
        onPress={() => {
          TrueSheet.present(SHEET_NAMES.THEME_PICKER);
        }}
        showChevron
      />
      {supportsAlternateIcons && (
        <SettingsRow
          label={t('appearance.appIcon')}
          description={getAppIconLabel(currentAppIcon)}
          icon={LayoutGrid}
          rightElement={<AppIconTile name={currentAppIcon} size={36} />}
          isNew={appIconIsNew}
          onPress={() => {
            TrueSheet.present(SHEET_NAMES.APP_ICON_PICKER);
          }}
          showChevron
        />
      )}
      <SettingsLanguageComp isLast />
    </SettingsSection>
  );
}
