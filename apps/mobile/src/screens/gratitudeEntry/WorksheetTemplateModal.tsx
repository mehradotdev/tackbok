import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  ScrollView,
  type ScrollViewInstance,
  View,
  type TextInputInstance,
} from 'react-native';
import { FilePenLine } from 'lucide-react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import { cn } from 'tailwind-variants';
import { SheetHeader } from '~/components/SheetHeader';
import { useSheetStyle } from '~/hooks/useSheetStyle';
import { SHEET_NAMES } from '~/constants';
import { useWorksheetTemplate } from '~/hooks/useWorksheetTemplate';
import { useTranslation } from '~/lib/i18n';
import { Text } from '~/components/ui/text';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Textarea } from '~/components/ui/textarea';
import { BackdropCover } from '~/lib/backdropCover';

interface WorksheetTemplateModalProps {
  onApplyTemplate?: () => void;
}

export function WorksheetTemplateModal({ onApplyTemplate }: WorksheetTemplateModalProps) {
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const { t } = useTranslation();
  const {
    resolvedWorksheetTemplate,
    defaultWorksheetTemplate,
    setCustomWorksheetTemplate,
    resetCustomWorksheetTemplate,
  } = useWorksheetTemplate();
  const sheetStyle = useSheetStyle();
  const [draftTemplate, setDraftTemplate] = useState(resolvedWorksheetTemplate);
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<TextInputInstance>(null);
  const hasChanges = draftTemplate !== resolvedWorksheetTemplate;
  const canSave = draftTemplate.length > 0 && hasChanges;

  useEffect(() => {
    setDraftTemplate(resolvedWorksheetTemplate);
  }, [resolvedWorksheetTemplate]);

  const handleDismiss = () => {
    setDraftTemplate(resolvedWorksheetTemplate);
    setIsEditing(false);
  };

  const handleSave = () => {
    Keyboard.dismiss();
    if (draftTemplate === defaultWorksheetTemplate) {
      resetCustomWorksheetTemplate();
    } else {
      setCustomWorksheetTemplate(draftTemplate);
    }
    setIsEditing(false);
  };

  const handleReset = () => {
    Keyboard.dismiss();
    resetCustomWorksheetTemplate();
    setDraftTemplate(defaultWorksheetTemplate);
    setIsEditing(false);
  };

  const handleCancel = () => {
    Keyboard.dismiss();
    setDraftTemplate(resolvedWorksheetTemplate);
    setIsEditing(false);
  };

  const handleStartWriting = () => {
    onApplyTemplate?.();
    TrueSheet.dismiss(SHEET_NAMES.WORKSHEET_TEMPLATE);
  };

  const renderPreviewView = () => (
    <View className="px-4 py-4 gap-4">
      <View className="rounded-xl border border-border bg-card/50">
        <ScrollView
          ref={scrollViewRef}
          className="max-h-80"
          contentContainerClassName="p-4"
          nestedScrollEnabled
          scrollEnabled>
          <Text className="text-foreground text-base leading-6 font-body">
            {resolvedWorksheetTemplate}
          </Text>
        </ScrollView>
      </View>

      <View className="gap-3 pb-4">
        <Button
          variant="outline"
          onPress={() => {
            setIsEditing(true);
            setTimeout(() => textareaRef.current?.focus(), 100);
          }}>
          <Icon as={FilePenLine} className="text-foreground size-5" />
          <Text>{t('journaling.editWorksheetTemplate')}</Text>
        </Button>

        <Button onPress={handleStartWriting}>
          <Text>{t('journaling.startWriting')}</Text>
        </Button>
      </View>
    </View>
  );

  const renderEditorView = () => (
    <View className="px-4 py-4 gap-4">
      {/* TODO: remove the below text string from translations */}
      {/* <Text className="text-sm text-foreground/75 leading-5">
        {t('Use this template to pre-fill the body of new gratitude entries')}
      </Text> */}

      <Textarea
        ref={textareaRef}
        className="min-h-32 max-h-60 rounded-xl border border-border bg-card p-4 text-base leading-6"
        value={draftTemplate}
        onChangeText={setDraftTemplate}
        placeholder={defaultWorksheetTemplate}
        autoCapitalize="sentences"
        autoCorrect
        scrollEnabled
      />

      <View className="gap-3 pb-4">
        <Button variant="outline" onPress={handleReset}>
          <Text>{t('journaling.resetToDefault')}</Text>
        </Button>
        <Button
          onPress={handleSave}
          disabled={!canSave}
          className={cn(!canSave && 'opacity-50')}>
          <Text>{t('common.save')}</Text>
        </Button>
      </View>
    </View>
  );

  return (
    <TrueSheet
      name={SHEET_NAMES.WORKSHEET_TEMPLATE}
      scrollableRef={isEditing ? undefined : scrollViewRef}
      detents={['auto']}
      {...sheetStyle}
      onDidDismiss={handleDismiss}>
      <BackdropCover />
      <View className="bg-background pt-2">
        <SheetHeader
          title={
            isEditing
              ? t('journaling.editWorksheetTemplate')
              : t('journaling.journalingWorksheet')
          }
          onClose={() => TrueSheet.dismiss(SHEET_NAMES.WORKSHEET_TEMPLATE)}
          onBack={isEditing ? handleCancel : undefined}
        />

        {isEditing ? renderEditorView() : renderPreviewView()}
      </View>
    </TrueSheet>
  );
}
