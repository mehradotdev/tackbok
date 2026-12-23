import type { SupportedLocale, TranslationKey, PluralCategory } from '../types';

/** Complete count messages. Suffixes follow i18next / Intl.PluralRules categories. */
export const pluralMessages = {
  en: {
    'appearance.countThemesAndColorSchemes_one': '{count} theme and color scheme',
    'appearance.countThemesAndColorSchemes_other': '{count} themes and color schemes',
    'entry.maximumCountPhotosPerEntry_one': 'Up to {count} photo per entry',
    'entry.maximumCountPhotosPerEntry_other': 'Up to {count} photos per entry',
    'entry.maximumCountVoiceMemosPerEntry_one': 'Up to {count} voice note per entry',
    'entry.maximumCountVoiceMemosPerEntry_other': 'Up to {count} voice notes per entry',
    'insights.countYearsAgoToday_one': '{count} year ago today',
    'insights.countYearsAgoToday_other': '{count} years ago today',
    'milestone.daysOfGratitude_one': '{count} day of gratitude',
    'milestone.daysOfGratitude_other': '{count} days of gratitude',
    'sharing.countDaysOfGratitude_one': '{count} day of gratitude!',
    'sharing.countDaysOfGratitude_other': '{count} days of gratitude!',
    'sharing.openCountDayAchievement_one': 'View achievement: {count} day',
    'sharing.openCountDayAchievement_other': 'View achievement: {count} days',
    'cloud.countChangesSafelyQueued_one': '{count} change saved, waiting to sync',
    'cloud.countChangesSafelyQueued_other': '{count} changes saved, waiting to sync',
    'cloud.countChangesRemaining_one': '{count} change remaining',
    'cloud.countChangesRemaining_other': '{count} changes remaining',
    'cloud.conflicts.entriesEdited_one':
      'An entry was edited on two devices at once. Both versions are in your journal.',
    'cloud.conflicts.entriesEdited_other':
      '{count} entries were edited on two devices at once. Both versions are in your journal.',
    'cloud.conflicts.homeNoticeEntries_one':
      'An entry was edited on two devices at once. Nothing was lost: all versions are in your journal.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} entries were edited on two devices at once. Nothing was lost: all versions are in your journal.',
    'cloud.conflicts.keepThisOneMessage_one':
      'This version will be kept on all your devices, instead of the other one.',
    'cloud.conflicts.keepThisOneMessage_other':
      'This version will be kept on all your devices, instead of the {count} others.',
    'cloud.conflicts.entriesReturned_one':
      'An entry you deleted on one device was edited on another, so the edited version was kept.',
    'cloud.conflicts.entriesReturned_other':
      '{count} entries you deleted on one device were edited on another, so the edited versions were kept.',
    'cloud.progress.devicesChecked_one': '{done} of {count} device checked',
    'cloud.progress.devicesChecked_other': '{done} of {count} devices checked',
    'cloud.progress.filesDownloaded_one': '{done} of {count} file downloaded',
    'cloud.progress.filesDownloaded_other': '{done} of {count} files downloaded',
  },
  es: {
    'appearance.countThemesAndColorSchemes_one': '{count} tema y combinación de colores',
    'appearance.countThemesAndColorSchemes_many':
      '{count} temas y combinaciones de colores',
    'appearance.countThemesAndColorSchemes_other':
      '{count} temas y combinaciones de colores',
    'entry.maximumCountPhotosPerEntry_one': 'Hasta {count} foto por entrada',
    'entry.maximumCountPhotosPerEntry_many': 'Hasta {count} fotos por entrada',
    'entry.maximumCountPhotosPerEntry_other': 'Hasta {count} fotos por entrada',
    'entry.maximumCountVoiceMemosPerEntry_one': 'Hasta {count} nota de voz por entrada',
    'entry.maximumCountVoiceMemosPerEntry_many': 'Hasta {count} notas de voz por entrada',
    'entry.maximumCountVoiceMemosPerEntry_other':
      'Hasta {count} notas de voz por entrada',
    'insights.countYearsAgoToday_one': 'Hoy hace {count} año',
    'insights.countYearsAgoToday_many': 'Hoy hace {count} años',
    'insights.countYearsAgoToday_other': 'Hoy hace {count} años',
    'milestone.daysOfGratitude_one': '{count} día de gratitud',
    'milestone.daysOfGratitude_many': '{count} días de gratitud',
    'milestone.daysOfGratitude_other': '{count} días de gratitud',
    'sharing.countDaysOfGratitude_one': '¡{count} día de gratitud!',
    'sharing.countDaysOfGratitude_many': '¡{count} días de gratitud!',
    'sharing.countDaysOfGratitude_other': '¡{count} días de gratitud!',
    'sharing.openCountDayAchievement_one': 'Ver logro: {count} día',
    'sharing.openCountDayAchievement_many': 'Ver logro: {count} días',
    'sharing.openCountDayAchievement_other': 'Ver logro: {count} días',
    'cloud.countChangesSafelyQueued_one':
      '{count} cambio guardado, esperando para sincronizarse',
    'cloud.countChangesSafelyQueued_many':
      '{count} cambios guardados, esperando para sincronizarse',
    'cloud.countChangesSafelyQueued_other':
      '{count} cambios guardados, esperando para sincronizarse',
    'cloud.countChangesRemaining_one': 'Queda {count} cambio',
    'cloud.countChangesRemaining_many': 'Quedan {count} cambios',
    'cloud.countChangesRemaining_other': 'Quedan {count} cambios',
    'cloud.conflicts.entriesEdited_one':
      'Una entrada se editó en dos dispositivos a la vez. Ambas versiones están en tu diario.',
    'cloud.conflicts.entriesEdited_many':
      '{count} entradas se editaron en dos dispositivos a la vez. Ambas versiones están en tu diario.',
    'cloud.conflicts.entriesEdited_other':
      '{count} entradas se editaron en dos dispositivos a la vez. Ambas versiones están en tu diario.',
    'cloud.conflicts.homeNoticeEntries_one':
      'Una entrada se editó en dos dispositivos a la vez. No se perdió nada: todas las versiones están en tu diario.',
    'cloud.conflicts.homeNoticeEntries_many':
      '{count} entradas se editaron en dos dispositivos a la vez. No se perdió nada: todas las versiones están en tu diario.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} entradas se editaron en dos dispositivos a la vez. No se perdió nada: todas las versiones están en tu diario.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Se conservará esta versión en todos tus dispositivos, en lugar de la otra.',
    'cloud.conflicts.keepThisOneMessage_many':
      'Se conservará esta versión en todos tus dispositivos, en lugar de las otras {count}.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Se conservará esta versión en todos tus dispositivos, en lugar de las otras {count}.',
    'cloud.conflicts.entriesReturned_one':
      'Una entrada que eliminaste en un dispositivo se editó en otro, así que se conservó la versión editada.',
    'cloud.conflicts.entriesReturned_many':
      '{count} entradas que eliminaste en un dispositivo se editaron en otro, así que se conservaron las versiones editadas.',
    'cloud.conflicts.entriesReturned_other':
      '{count} entradas que eliminaste en un dispositivo se editaron en otro, así que se conservaron las versiones editadas.',
    'cloud.progress.devicesChecked_one': '{done} de {count} dispositivo revisado',
    'cloud.progress.devicesChecked_many': '{done} de {count} dispositivos revisados',
    'cloud.progress.devicesChecked_other': '{done} de {count} dispositivos revisados',
    'cloud.progress.filesDownloaded_one': '{done} de {count} archivo descargado',
    'cloud.progress.filesDownloaded_many': '{done} de {count} archivos descargados',
    'cloud.progress.filesDownloaded_other': '{done} de {count} archivos descargados',
  },
  hi: {
    'appearance.countThemesAndColorSchemes_one': '{count} थीम और रंग योजना',
    'appearance.countThemesAndColorSchemes_other': '{count} थीम और रंग योजनाएँ',
    'entry.maximumCountPhotosPerEntry_one': 'हर प्रविष्टि में अधिकतम {count} फ़ोटो',
    'entry.maximumCountPhotosPerEntry_other': 'हर प्रविष्टि में अधिकतम {count} फ़ोटो',
    'entry.maximumCountVoiceMemosPerEntry_one': 'हर प्रविष्टि में अधिकतम {count} वॉइस नोट',
    'entry.maximumCountVoiceMemosPerEntry_other': 'हर प्रविष्टि में अधिकतम {count} वॉइस नोट',
    'insights.countYearsAgoToday_one': 'आज से {count} वर्ष पहले',
    'insights.countYearsAgoToday_other': 'आज से {count} वर्ष पहले',
    'milestone.daysOfGratitude_one': 'कृतज्ञता का {count} दिन',
    'milestone.daysOfGratitude_other': 'कृतज्ञता के {count} दिन',
    'sharing.countDaysOfGratitude_one': 'कृतज्ञता का {count} दिन!',
    'sharing.countDaysOfGratitude_other': 'कृतज्ञता के {count} दिन!',
    'sharing.openCountDayAchievement_one': 'उपलब्धि देखें: {count} दिन',
    'sharing.openCountDayAchievement_other': 'उपलब्धि देखें: {count} दिन',
    'cloud.countChangesSafelyQueued_one': '{count} बदलाव सहेजा गया, सिंक होने की प्रतीक्षा में',
    'cloud.countChangesSafelyQueued_other': '{count} बदलाव सहेजे गए, सिंक होने की प्रतीक्षा में',
    'cloud.countChangesRemaining_one': '{count} बदलाव बाकी है',
    'cloud.countChangesRemaining_other': '{count} बदलाव बाकी हैं',
    'cloud.conflicts.entriesEdited_one':
      'एक प्रविष्टि एक ही समय पर दो डिवाइस पर संपादित की गई। दोनों संस्करण आपकी डायरी में हैं।',
    'cloud.conflicts.entriesEdited_other':
      '{count} प्रविष्टियाँ एक ही समय पर दो डिवाइस पर संपादित की गईं। दोनों संस्करण आपकी डायरी में हैं।',
    'cloud.conflicts.homeNoticeEntries_one':
      'एक प्रविष्टि एक ही समय पर दो डिवाइस पर संपादित की गई। कुछ भी नहीं खोया: सभी संस्करण आपकी डायरी में हैं।',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} प्रविष्टियाँ एक ही समय पर दो डिवाइस पर संपादित की गईं। कुछ भी नहीं खोया: सभी संस्करण आपकी डायरी में हैं।',
    'cloud.conflicts.keepThisOneMessage_one':
      'दूसरे संस्करण की जगह यह संस्करण आपके सभी डिवाइस पर रखा जाएगा।',
    'cloud.conflicts.keepThisOneMessage_other':
      'अन्य {count} संस्करणों की जगह यह संस्करण आपके सभी डिवाइस पर रखा जाएगा।',
    'cloud.conflicts.entriesReturned_one':
      'आपने एक डिवाइस पर जो प्रविष्टि हटाई, उसे दूसरे डिवाइस पर संपादित किया गया, इसलिए संपादित संस्करण रखा गया।',
    'cloud.conflicts.entriesReturned_other':
      'आपने एक डिवाइस पर जो {count} प्रविष्टियाँ हटाईं, उन्हें दूसरे डिवाइस पर संपादित किया गया, इसलिए संपादित संस्करण रखे गए।',
    'cloud.progress.devicesChecked_one': '{count} में से {done} डिवाइस जाँचा गया',
    'cloud.progress.devicesChecked_other': '{count} में से {done} डिवाइस जाँचे गए',
    'cloud.progress.filesDownloaded_one': '{count} में से {done} फ़ाइल डाउनलोड हुई',
    'cloud.progress.filesDownloaded_other': '{count} में से {done} फ़ाइलें डाउनलोड हुईं',
  },
  sv: {
    'appearance.countThemesAndColorSchemes_one': '{count} tema och färgschema',
    'appearance.countThemesAndColorSchemes_other': '{count} teman och färgscheman',
    'entry.maximumCountPhotosPerEntry_one': 'Upp till {count} foto per anteckning',
    'entry.maximumCountPhotosPerEntry_other': 'Upp till {count} foton per anteckning',
    'entry.maximumCountVoiceMemosPerEntry_one':
      'Upp till {count} röstanteckning per anteckning',
    'entry.maximumCountVoiceMemosPerEntry_other':
      'Upp till {count} röstanteckningar per anteckning',
    'insights.countYearsAgoToday_one': 'I dag för {count} år sedan',
    'insights.countYearsAgoToday_other': 'I dag för {count} år sedan',
    'milestone.daysOfGratitude_one': '{count} dag av tacksamhet',
    'milestone.daysOfGratitude_other': '{count} dagar av tacksamhet',
    'sharing.countDaysOfGratitude_one': '{count} dag av tacksamhet!',
    'sharing.countDaysOfGratitude_other': '{count} dagar av tacksamhet!',
    'sharing.openCountDayAchievement_one': 'Visa prestation: {count} dag',
    'sharing.openCountDayAchievement_other': 'Visa prestation: {count} dagar',
    'cloud.countChangesSafelyQueued_one':
      '{count} ändring sparad och väntar på synkronisering',
    'cloud.countChangesSafelyQueued_other':
      '{count} ändringar sparade och väntar på synkronisering',
    'cloud.countChangesRemaining_one': '{count} ändring återstår',
    'cloud.countChangesRemaining_other': '{count} ändringar återstår',
    'cloud.conflicts.entriesEdited_one':
      'En anteckning redigerades på två enheter samtidigt. Båda versionerna finns i din dagbok.',
    'cloud.conflicts.entriesEdited_other':
      '{count} anteckningar redigerades på två enheter samtidigt. Båda versionerna finns i din dagbok.',
    'cloud.conflicts.homeNoticeEntries_one':
      'En anteckning redigerades på två enheter samtidigt. Inget gick förlorat: alla versioner finns i din dagbok.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} anteckningar redigerades på två enheter samtidigt. Inget gick förlorat: alla versioner finns i din dagbok.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Den här versionen behålls på alla dina enheter i stället för den andra.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Den här versionen behålls på alla dina enheter i stället för de {count} andra.',
    'cloud.conflicts.entriesReturned_one':
      'En anteckning som du tog bort på en enhet redigerades på en annan, så den redigerade versionen behölls.',
    'cloud.conflicts.entriesReturned_other':
      '{count} anteckningar som du tog bort på en enhet redigerades på en annan, så de redigerade versionerna behölls.',
    'cloud.progress.devicesChecked_one': '{done} av {count} enhet kontrollerad',
    'cloud.progress.devicesChecked_other': '{done} av {count} enheter kontrollerade',
    'cloud.progress.filesDownloaded_one': '{done} av {count} fil nedladdad',
    'cloud.progress.filesDownloaded_other': '{done} av {count} filer nedladdade',
  },
  it: {
    'appearance.countThemesAndColorSchemes_one': '{count} tema e combinazione di colori',
    'appearance.countThemesAndColorSchemes_many':
      '{count} di temi e combinazioni di colori',
    'appearance.countThemesAndColorSchemes_other':
      '{count} temi e combinazioni di colori',
    'entry.maximumCountPhotosPerEntry_one': 'Fino a {count} foto per nota',
    'entry.maximumCountPhotosPerEntry_many': 'Fino a {count} di foto per nota',
    'entry.maximumCountPhotosPerEntry_other': 'Fino a {count} foto per nota',
    'entry.maximumCountVoiceMemosPerEntry_one': 'Fino a {count} memo vocale per nota',
    'entry.maximumCountVoiceMemosPerEntry_many': 'Fino a {count} di memo vocali per nota',
    'entry.maximumCountVoiceMemosPerEntry_other': 'Fino a {count} memo vocali per nota',
    'insights.countYearsAgoToday_one': '{count} anno fa oggi',
    'insights.countYearsAgoToday_many': '{count} di anni fa oggi',
    'insights.countYearsAgoToday_other': '{count} anni fa oggi',
    'milestone.daysOfGratitude_one': '{count} giorno di gratitudine',
    'milestone.daysOfGratitude_many': '{count} di giorni di gratitudine',
    'milestone.daysOfGratitude_other': '{count} giorni di gratitudine',
    'sharing.countDaysOfGratitude_one': '{count} giorno di gratitudine!',
    'sharing.countDaysOfGratitude_many': '{count} di giorni di gratitudine!',
    'sharing.countDaysOfGratitude_other': '{count} giorni di gratitudine!',
    'sharing.openCountDayAchievement_one': 'Vedi il traguardo: {count} giorno',
    'sharing.openCountDayAchievement_many': 'Vedi il traguardo: {count} di giorni',
    'sharing.openCountDayAchievement_other': 'Vedi il traguardo: {count} giorni',
    'cloud.countChangesSafelyQueued_one':
      '{count} modifica salvata, in attesa di sincronizzazione',
    'cloud.countChangesSafelyQueued_many':
      '{count} di modifiche salvate, in attesa di sincronizzazione',
    'cloud.countChangesSafelyQueued_other':
      '{count} modifiche salvate, in attesa di sincronizzazione',
    'cloud.countChangesRemaining_one': '{count} modifica rimanente',
    'cloud.countChangesRemaining_many': '{count} di modifiche rimanenti',
    'cloud.countChangesRemaining_other': '{count} modifiche rimanenti',
    'cloud.conflicts.entriesEdited_one':
      'Una nota è stata modificata su due dispositivi contemporaneamente. Entrambe le versioni sono nel tuo diario.',
    'cloud.conflicts.entriesEdited_many':
      '{count} di note sono state modificate su due dispositivi contemporaneamente. Entrambe le versioni sono nel tuo diario.',
    'cloud.conflicts.entriesEdited_other':
      '{count} note sono state modificate su due dispositivi contemporaneamente. Entrambe le versioni sono nel tuo diario.',
    'cloud.conflicts.homeNoticeEntries_one':
      'Una nota è stata modificata su due dispositivi contemporaneamente. Non si è perso nulla: tutte le versioni sono nel tuo diario.',
    'cloud.conflicts.homeNoticeEntries_many':
      '{count} di note sono state modificate su due dispositivi contemporaneamente. Non si è perso nulla: tutte le versioni sono nel tuo diario.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} note sono state modificate su due dispositivi contemporaneamente. Non si è perso nulla: tutte le versioni sono nel tuo diario.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Questa versione verrà mantenuta su tutti i tuoi dispositivi al posto dell’altra.',
    'cloud.conflicts.keepThisOneMessage_many':
      'Questa versione verrà mantenuta su tutti i tuoi dispositivi al posto delle altre {count}.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Questa versione verrà mantenuta su tutti i tuoi dispositivi al posto delle altre {count}.',
    'cloud.conflicts.entriesReturned_one':
      'Una nota che avevi eliminato su un dispositivo è stata modificata su un altro, quindi è stata mantenuta la versione modificata.',
    'cloud.conflicts.entriesReturned_many':
      '{count} di note che avevi eliminate su un dispositivo sono state modificate su un altro, quindi sono state mantenute le versioni modificate.',
    'cloud.conflicts.entriesReturned_other':
      '{count} note che avevi eliminate su un dispositivo sono state modificate su un altro, quindi sono state mantenute le versioni modificate.',
    'cloud.progress.devicesChecked_one': 'Dispositivo controllato: {done} di {count}',
    'cloud.progress.devicesChecked_many': 'Dispositivi controllati: {done} di {count}',
    'cloud.progress.devicesChecked_other': 'Dispositivi controllati: {done} di {count}',
    'cloud.progress.filesDownloaded_one': 'File scaricato: {done} di {count}',
    'cloud.progress.filesDownloaded_many': 'File scaricati: {done} di {count}',
    'cloud.progress.filesDownloaded_other': 'File scaricati: {done} di {count}',
  },
  pt: {
    'appearance.countThemesAndColorSchemes_one': '{count} tema e esquema de cores',
    'appearance.countThemesAndColorSchemes_many': '{count} de temas e esquemas de cores',
    'appearance.countThemesAndColorSchemes_other': '{count} temas e esquemas de cores',
    'entry.maximumCountPhotosPerEntry_one': 'Até {count} foto por entrada',
    'entry.maximumCountPhotosPerEntry_many': 'Até {count} de fotos por entrada',
    'entry.maximumCountPhotosPerEntry_other': 'Até {count} fotos por entrada',
    'entry.maximumCountVoiceMemosPerEntry_one': 'Até {count} nota de voz por entrada',
    'entry.maximumCountVoiceMemosPerEntry_many':
      'Até {count} de notas de voz por entrada',
    'entry.maximumCountVoiceMemosPerEntry_other': 'Até {count} notas de voz por entrada',
    'insights.countYearsAgoToday_one': 'Há {count} ano, neste dia',
    'insights.countYearsAgoToday_many': 'Há {count} de anos, neste dia',
    'insights.countYearsAgoToday_other': 'Há {count} anos, neste dia',
    'milestone.daysOfGratitude_one': '{count} dia de gratidão',
    'milestone.daysOfGratitude_many': '{count} de dias de gratidão',
    'milestone.daysOfGratitude_other': '{count} dias de gratidão',
    'sharing.countDaysOfGratitude_one': '{count} dia de gratidão!',
    'sharing.countDaysOfGratitude_many': '{count} de dias de gratidão!',
    'sharing.countDaysOfGratitude_other': '{count} dias de gratidão!',
    'sharing.openCountDayAchievement_one': 'Ver conquista: {count} dia',
    'sharing.openCountDayAchievement_many': 'Ver conquista: {count} de dias',
    'sharing.openCountDayAchievement_other': 'Ver conquista: {count} dias',
    'cloud.countChangesSafelyQueued_one':
      '{count} alteração salva, aguardando sincronização',
    'cloud.countChangesSafelyQueued_many':
      '{count} de alterações salvas, aguardando sincronização',
    'cloud.countChangesSafelyQueued_other':
      '{count} alterações salvas, aguardando sincronização',
    'cloud.countChangesRemaining_one': 'Falta {count} alteração',
    'cloud.countChangesRemaining_many': 'Faltam {count} de alterações',
    'cloud.countChangesRemaining_other': 'Faltam {count} alterações',
    'cloud.conflicts.entriesEdited_one':
      'Uma entrada foi editada em dois dispositivos ao mesmo tempo. As duas versões estão no seu diário.',
    'cloud.conflicts.entriesEdited_many':
      '{count} de entradas foram editadas em dois dispositivos ao mesmo tempo. As duas versões estão no seu diário.',
    'cloud.conflicts.entriesEdited_other':
      '{count} entradas foram editadas em dois dispositivos ao mesmo tempo. As duas versões estão no seu diário.',
    'cloud.conflicts.homeNoticeEntries_one':
      'Uma entrada foi editada em dois dispositivos ao mesmo tempo. Nada se perdeu: todas as versões estão no seu diário.',
    'cloud.conflicts.homeNoticeEntries_many':
      '{count} de entradas foram editadas em dois dispositivos ao mesmo tempo. Nada se perdeu: todas as versões estão no seu diário.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} entradas foram editadas em dois dispositivos ao mesmo tempo. Nada se perdeu: todas as versões estão no seu diário.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Esta versão será mantida em todos os seus dispositivos, no lugar da outra.',
    'cloud.conflicts.keepThisOneMessage_many':
      'Esta versão será mantida em todos os seus dispositivos, no lugar das outras {count}.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Esta versão será mantida em todos os seus dispositivos, no lugar das outras {count}.',
    'cloud.conflicts.entriesReturned_one':
      'Uma entrada que você apagou em um dispositivo foi editada em outro, então a versão editada foi mantida.',
    'cloud.conflicts.entriesReturned_many':
      '{count} de entradas que você apagou em um dispositivo foram editadas em outro, então as versões editadas foram mantidas.',
    'cloud.conflicts.entriesReturned_other':
      '{count} entradas que você apagou em um dispositivo foram editadas em outro, então as versões editadas foram mantidas.',
    'cloud.progress.devicesChecked_one': 'Dispositivo verificado: {done} de {count}',
    'cloud.progress.devicesChecked_many': 'Dispositivos verificados: {done} de {count}',
    'cloud.progress.devicesChecked_other': 'Dispositivos verificados: {done} de {count}',
    'cloud.progress.filesDownloaded_one': 'Arquivo baixado: {done} de {count}',
    'cloud.progress.filesDownloaded_many': 'Arquivos baixados: {done} de {count}',
    'cloud.progress.filesDownloaded_other': 'Arquivos baixados: {done} de {count}',
  },
  fr: {
    'appearance.countThemesAndColorSchemes_one': '{count} thème et palette de couleurs',
    'appearance.countThemesAndColorSchemes_many':
      '{count} de thèmes et palettes de couleurs',
    'appearance.countThemesAndColorSchemes_other':
      '{count} thèmes et palettes de couleurs',
    'entry.maximumCountPhotosPerEntry_one': '{count} photo maximum par entrée',
    'entry.maximumCountPhotosPerEntry_many': '{count} de photos maximum par entrée',
    'entry.maximumCountPhotosPerEntry_other': '{count} photos maximum par entrée',
    'entry.maximumCountVoiceMemosPerEntry_one': '{count} note vocale maximum par entrée',
    'entry.maximumCountVoiceMemosPerEntry_many':
      '{count} de notes vocales maximum par entrée',
    'entry.maximumCountVoiceMemosPerEntry_other':
      '{count} notes vocales maximum par entrée',
    'insights.countYearsAgoToday_one': 'Il y a {count} an, jour pour jour',
    'insights.countYearsAgoToday_many': 'Il y a {count} d’années, jour pour jour',
    'insights.countYearsAgoToday_other': 'Il y a {count} ans, jour pour jour',
    'milestone.daysOfGratitude_one': '{count} jour de gratitude',
    'milestone.daysOfGratitude_many': '{count} de jours de gratitude',
    'milestone.daysOfGratitude_other': '{count} jours de gratitude',
    'sharing.countDaysOfGratitude_one': '{count} jour de gratitude !',
    'sharing.countDaysOfGratitude_many': '{count} de jours de gratitude !',
    'sharing.countDaysOfGratitude_other': '{count} jours de gratitude !',
    'sharing.openCountDayAchievement_one': 'Voir la réussite : {count} jour',
    'sharing.openCountDayAchievement_many': 'Voir la réussite : {count} de jours',
    'sharing.openCountDayAchievement_other': 'Voir la réussite : {count} jours',
    'cloud.countChangesSafelyQueued_one':
      '{count} modification enregistrée, en attente de synchronisation',
    'cloud.countChangesSafelyQueued_many':
      '{count} de modifications enregistrées, en attente de synchronisation',
    'cloud.countChangesSafelyQueued_other':
      '{count} modifications enregistrées, en attente de synchronisation',
    'cloud.countChangesRemaining_one': '{count} modification restante',
    'cloud.countChangesRemaining_many': '{count} de modifications restantes',
    'cloud.countChangesRemaining_other': '{count} modifications restantes',
    'cloud.conflicts.entriesEdited_one':
      'Une entrée a été modifiée sur deux appareils en même temps. Les deux versions sont dans ton journal.',
    'cloud.conflicts.entriesEdited_many':
      '{count} d’entrées ont été modifiées sur deux appareils en même temps. Les deux versions sont dans ton journal.',
    'cloud.conflicts.entriesEdited_other':
      '{count} entrées ont été modifiées sur deux appareils en même temps. Les deux versions sont dans ton journal.',
    'cloud.conflicts.homeNoticeEntries_one':
      'Une entrée a été modifiée sur deux appareils en même temps. Rien n’a été perdu : toutes les versions sont dans ton journal.',
    'cloud.conflicts.homeNoticeEntries_many':
      '{count} d’entrées ont été modifiées sur deux appareils en même temps. Rien n’a été perdu : toutes les versions sont dans ton journal.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} entrées ont été modifiées sur deux appareils en même temps. Rien n’a été perdu : toutes les versions sont dans ton journal.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Cette version sera conservée sur tous tes appareils, à la place de l’autre.',
    'cloud.conflicts.keepThisOneMessage_many':
      'Cette version sera conservée sur tous tes appareils, à la place des {count} d’autres.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Cette version sera conservée sur tous tes appareils, à la place des {count} autres.',
    'cloud.conflicts.entriesReturned_one':
      'Une entrée que tu avais supprimée sur un appareil a été modifiée sur un autre, donc la version modifiée a été conservée.',
    'cloud.conflicts.entriesReturned_many':
      '{count} d’entrées que tu avais supprimées sur un appareil ont été modifiées sur un autre, donc les versions modifiées ont été conservées.',
    'cloud.conflicts.entriesReturned_other':
      '{count} entrées que tu avais supprimées sur un appareil ont été modifiées sur un autre, donc les versions modifiées ont été conservées.',
    'cloud.progress.devicesChecked_one': 'Appareil vérifié : {done} sur {count}',
    'cloud.progress.devicesChecked_many': 'Appareils vérifiés : {done} sur {count}',
    'cloud.progress.devicesChecked_other': 'Appareils vérifiés : {done} sur {count}',
    'cloud.progress.filesDownloaded_one': 'Fichier téléchargé : {done} sur {count}',
    'cloud.progress.filesDownloaded_many': 'Fichiers téléchargés : {done} sur {count}',
    'cloud.progress.filesDownloaded_other': 'Fichiers téléchargés : {done} sur {count}',
  },
  de: {
    'appearance.countThemesAndColorSchemes_one': '{count} Design und Farbschema',
    'appearance.countThemesAndColorSchemes_other': '{count} Designs und Farbschemata',
    'entry.maximumCountPhotosPerEntry_one': 'Bis zu {count} Foto pro Eintrag',
    'entry.maximumCountPhotosPerEntry_other': 'Bis zu {count} Fotos pro Eintrag',
    'entry.maximumCountVoiceMemosPerEntry_one': 'Bis zu {count} Sprachnotiz pro Eintrag',
    'entry.maximumCountVoiceMemosPerEntry_other':
      'Bis zu {count} Sprachnotizen pro Eintrag',
    'insights.countYearsAgoToday_one': 'Heute vor {count} Jahr',
    'insights.countYearsAgoToday_other': 'Heute vor {count} Jahren',
    'milestone.daysOfGratitude_one': '{count} Tag voller Dankbarkeit',
    'milestone.daysOfGratitude_other': '{count} Tage voller Dankbarkeit',
    'sharing.countDaysOfGratitude_one': '{count} Tag voller Dankbarkeit!',
    'sharing.countDaysOfGratitude_other': '{count} Tage voller Dankbarkeit!',
    'sharing.openCountDayAchievement_one': 'Erfolg ansehen: {count} Tag',
    'sharing.openCountDayAchievement_other': 'Erfolg ansehen: {count} Tage',
    'cloud.countChangesSafelyQueued_one':
      '{count} Änderung gespeichert, wartet auf Synchronisierung',
    'cloud.countChangesSafelyQueued_other':
      '{count} Änderungen gespeichert, warten auf Synchronisierung',
    'cloud.countChangesRemaining_one': 'Noch {count} Änderung',
    'cloud.countChangesRemaining_other': 'Noch {count} Änderungen',
    'cloud.conflicts.entriesEdited_one':
      'Ein Eintrag wurde gleichzeitig auf zwei Geräten bearbeitet. Beide Versionen sind in deinem Tagebuch.',
    'cloud.conflicts.entriesEdited_other':
      '{count} Einträge wurden gleichzeitig auf zwei Geräten bearbeitet. Beide Versionen sind in deinem Tagebuch.',
    'cloud.conflicts.homeNoticeEntries_one':
      'Ein Eintrag wurde gleichzeitig auf zwei Geräten bearbeitet. Nichts ging verloren: Alle Versionen sind in deinem Tagebuch.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} Einträge wurden gleichzeitig auf zwei Geräten bearbeitet. Nichts ging verloren: Alle Versionen sind in deinem Tagebuch.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Diese Version wird auf all deinen Geräten behalten, statt der anderen.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Diese Version wird auf all deinen Geräten behalten, statt der {count} anderen.',
    'cloud.conflicts.entriesReturned_one':
      'Ein Eintrag, den du auf einem Gerät gelöscht hast, wurde auf einem anderen bearbeitet. Deshalb wurde die bearbeitete Version behalten.',
    'cloud.conflicts.entriesReturned_other':
      '{count} Einträge, die du auf einem Gerät gelöscht hast, wurden auf einem anderen bearbeitet. Deshalb wurden die bearbeiteten Versionen behalten.',
    'cloud.progress.devicesChecked_one': '{done} von {count} Gerät geprüft',
    'cloud.progress.devicesChecked_other': '{done} von {count} Geräten geprüft',
    'cloud.progress.filesDownloaded_one': '{done} von {count} Datei heruntergeladen',
    'cloud.progress.filesDownloaded_other': '{done} von {count} Dateien heruntergeladen',
  },
  he: {
    'appearance.countThemesAndColorSchemes_one': 'ערכת נושא וצבעים אחת',
    'appearance.countThemesAndColorSchemes_two': '{count} ערכות נושא וצבעים',
    'appearance.countThemesAndColorSchemes_other': '{count} ערכות נושא וצבעים',
    'entry.maximumCountPhotosPerEntry_one': 'עד תמונה אחת בכל רשומה',
    'entry.maximumCountPhotosPerEntry_two': 'עד {count} תמונות בכל רשומה',
    'entry.maximumCountPhotosPerEntry_other': 'עד {count} תמונות בכל רשומה',
    'entry.maximumCountVoiceMemosPerEntry_one': 'עד הקלטה קולית אחת בכל רשומה',
    'entry.maximumCountVoiceMemosPerEntry_two': 'עד {count} הקלטות קוליות בכל רשומה',
    'entry.maximumCountVoiceMemosPerEntry_other': 'עד {count} הקלטות קוליות בכל רשומה',
    'insights.countYearsAgoToday_one': 'היום לפני שנה',
    'insights.countYearsAgoToday_two': 'היום לפני שנתיים',
    'insights.countYearsAgoToday_other': 'היום לפני {count} שנים',
    'milestone.daysOfGratitude_one': 'יום אחד של הכרת תודה',
    'milestone.daysOfGratitude_two': '{count} ימים של הכרת תודה',
    'milestone.daysOfGratitude_other': '{count} ימים של הכרת תודה',
    'sharing.countDaysOfGratitude_one': 'יום אחד של הכרת תודה!',
    'sharing.countDaysOfGratitude_two': '{count} ימים של הכרת תודה!',
    'sharing.countDaysOfGratitude_other': '{count} ימים של הכרת תודה!',
    'sharing.openCountDayAchievement_one': 'הצגת הישג: יום אחד',
    'sharing.openCountDayAchievement_two': 'הצגת הישג: {count} ימים',
    'sharing.openCountDayAchievement_other': 'הצגת הישג: {count} ימים',
    'cloud.countChangesSafelyQueued_one': 'שינוי אחד נשמר וממתין לסנכרון',
    'cloud.countChangesSafelyQueued_two': '{count} שינויים נשמרו וממתינים לסנכרון',
    'cloud.countChangesSafelyQueued_other': '{count} שינויים נשמרו וממתינים לסנכרון',
    'cloud.countChangesRemaining_one': 'נותר שינוי אחד',
    'cloud.countChangesRemaining_two': 'נותרו {count} שינויים',
    'cloud.countChangesRemaining_other': 'נותרו {count} שינויים',
    'cloud.conflicts.entriesEdited_one':
      'רשומה אחת נערכה בשני מכשירים בו־זמנית. שתי הגרסאות נמצאות ביומן שלך.',
    'cloud.conflicts.entriesEdited_two':
      '{count} רשומות נערכו בשני מכשירים בו־זמנית. שתי הגרסאות נמצאות ביומן שלך.',
    'cloud.conflicts.entriesEdited_other':
      '{count} רשומות נערכו בשני מכשירים בו־זמנית. שתי הגרסאות נמצאות ביומן שלך.',
    'cloud.conflicts.homeNoticeEntries_one':
      'רשומה אחת נערכה בשני מכשירים בו־זמנית. שום דבר לא אבד: כל הגרסאות נמצאות ביומן שלך.',
    'cloud.conflicts.homeNoticeEntries_two':
      '{count} רשומות נערכו בשני מכשירים בו־זמנית. שום דבר לא אבד: כל הגרסאות נמצאות ביומן שלך.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} רשומות נערכו בשני מכשירים בו־זמנית. שום דבר לא אבד: כל הגרסאות נמצאות ביומן שלך.',
    'cloud.conflicts.keepThisOneMessage_one':
      'הגרסה הזו תישמר בכל המכשירים שלך במקום הגרסה האחרת.',
    'cloud.conflicts.keepThisOneMessage_two':
      'הגרסה הזו תישמר בכל המכשירים שלך במקום שתי הגרסאות האחרות.',
    'cloud.conflicts.keepThisOneMessage_other':
      'הגרסה הזו תישמר בכל המכשירים שלך במקום {count} גרסאות אחרות.',
    'cloud.conflicts.entriesReturned_one':
      'רשומה שמחקת במכשיר אחד נערכה במכשיר אחר, ולכן הגרסה הערוכה נשמרה.',
    'cloud.conflicts.entriesReturned_two':
      'שתי רשומות שמחקת במכשיר אחד נערכו במכשיר אחר, ולכן הגרסאות הערוכות נשמרו.',
    'cloud.conflicts.entriesReturned_other':
      '{count} רשומות שמחקת במכשיר אחד נערכו במכשיר אחר, ולכן הגרסאות הערוכות נשמרו.',
    'cloud.progress.devicesChecked_one': 'נבדקו {done} מתוך מכשיר אחד',
    'cloud.progress.devicesChecked_two': 'נבדקו {done} מתוך שני מכשירים',
    'cloud.progress.devicesChecked_other': 'נבדקו {done} מתוך {count} מכשירים',
    'cloud.progress.filesDownloaded_one': 'הורדו {done} מתוך קובץ אחד',
    'cloud.progress.filesDownloaded_two': 'הורדו {done} מתוך שני קבצים',
    'cloud.progress.filesDownloaded_other': 'הורדו {done} מתוך {count} קבצים',
  },
  ar: {
    'appearance.countThemesAndColorSchemes_zero': '{count} سمة ونظام ألوان',
    'appearance.countThemesAndColorSchemes_one': '{count} سمة ونظام ألوان',
    'appearance.countThemesAndColorSchemes_two': 'سمتان ونظاما ألوان',
    'appearance.countThemesAndColorSchemes_few': '{count} سمات وأنظمة ألوان',
    'appearance.countThemesAndColorSchemes_many': '{count} سمة ونظام ألوان',
    'appearance.countThemesAndColorSchemes_other': '{count} سمة ونظام ألوان',
    'entry.maximumCountPhotosPerEntry_zero': 'الحد الأقصى لكل سجل: {count} صورة',
    'entry.maximumCountPhotosPerEntry_one': 'الحد الأقصى لكل سجل: {count} صورة',
    'entry.maximumCountPhotosPerEntry_two': 'الحد الأقصى لكل سجل: صورتان',
    'entry.maximumCountPhotosPerEntry_few': 'الحد الأقصى لكل سجل: {count} صور',
    'entry.maximumCountPhotosPerEntry_many': 'الحد الأقصى لكل سجل: {count} صورة',
    'entry.maximumCountPhotosPerEntry_other': 'الحد الأقصى لكل سجل: {count} صورة',
    'entry.maximumCountVoiceMemosPerEntry_zero':
      'الحد الأقصى لكل سجل: {count} ملاحظة صوتية',
    'entry.maximumCountVoiceMemosPerEntry_one': 'الحد الأقصى لكل سجل: {count} ملاحظة صوتية',
    'entry.maximumCountVoiceMemosPerEntry_two': 'الحد الأقصى لكل سجل: ملاحظتان صوتيتان',
    'entry.maximumCountVoiceMemosPerEntry_few':
      'الحد الأقصى لكل سجل: {count} ملاحظات صوتية',
    'entry.maximumCountVoiceMemosPerEntry_many':
      'الحد الأقصى لكل سجل: {count} ملاحظة صوتية',
    'entry.maximumCountVoiceMemosPerEntry_other':
      'الحد الأقصى لكل سجل: {count} ملاحظة صوتية',
    'insights.countYearsAgoToday_zero': 'في مثل هذا اليوم قبل {count} سنة',
    'insights.countYearsAgoToday_one': 'في مثل هذا اليوم قبل {count} سنة',
    'insights.countYearsAgoToday_two': 'في مثل هذا اليوم قبل سنتين',
    'insights.countYearsAgoToday_few': 'في مثل هذا اليوم قبل {count} سنوات',
    'insights.countYearsAgoToday_many': 'في مثل هذا اليوم قبل {count} سنة',
    'insights.countYearsAgoToday_other': 'في مثل هذا اليوم قبل {count} سنة',
    'milestone.daysOfGratitude_zero': '{count} يوم من الامتنان',
    'milestone.daysOfGratitude_one': '{count} يوم من الامتنان',
    'milestone.daysOfGratitude_two': 'يومان من الامتنان',
    'milestone.daysOfGratitude_few': '{count} أيام من الامتنان',
    'milestone.daysOfGratitude_many': '{count} يومًا من الامتنان',
    'milestone.daysOfGratitude_other': '{count} يوم من الامتنان',
    'sharing.countDaysOfGratitude_zero': '{count} يوم من الامتنان!',
    'sharing.countDaysOfGratitude_one': '{count} يوم من الامتنان!',
    'sharing.countDaysOfGratitude_two': 'يومان من الامتنان!',
    'sharing.countDaysOfGratitude_few': '{count} أيام من الامتنان!',
    'sharing.countDaysOfGratitude_many': '{count} يومًا من الامتنان!',
    'sharing.countDaysOfGratitude_other': '{count} يوم من الامتنان!',
    'sharing.openCountDayAchievement_zero': 'عرض الإنجاز: {count} يوم',
    'sharing.openCountDayAchievement_one': 'عرض الإنجاز: {count} يوم',
    'sharing.openCountDayAchievement_two': 'عرض الإنجاز: يومان',
    'sharing.openCountDayAchievement_few': 'عرض الإنجاز: {count} أيام',
    'sharing.openCountDayAchievement_many': 'عرض الإنجاز: {count} يومًا',
    'sharing.openCountDayAchievement_other': 'عرض الإنجاز: {count} يوم',
    'cloud.countChangesSafelyQueued_zero':
      'التغييرات المحفوظة في انتظار المزامنة: {count}',
    'cloud.countChangesSafelyQueued_one': 'تم حفظ {count} تغيير في انتظار المزامنة',
    'cloud.countChangesSafelyQueued_two': 'تم حفظ تغييرين في انتظار المزامنة',
    'cloud.countChangesSafelyQueued_few': 'تم حفظ {count} تغييرات في انتظار المزامنة',
    'cloud.countChangesSafelyQueued_many': 'تم حفظ {count} تغييرًا في انتظار المزامنة',
    'cloud.countChangesSafelyQueued_other':
      'التغييرات المحفوظة في انتظار المزامنة: {count}',
    'cloud.countChangesRemaining_zero': 'التغييرات المتبقية: {count}',
    'cloud.countChangesRemaining_one': 'تبقى {count} تغيير',
    'cloud.countChangesRemaining_two': 'تبقى تغييران',
    'cloud.countChangesRemaining_few': 'تبقى {count} تغييرات',
    'cloud.countChangesRemaining_many': 'تبقى {count} تغييرًا',
    'cloud.countChangesRemaining_other': 'التغييرات المتبقية: {count}',
    'cloud.conflicts.entriesEdited_zero':
      'عدد السجلات التي عُدِّلت على جهازين في الوقت نفسه: {count}. النسختان موجودتان في دفتر يومياتك.',
    'cloud.conflicts.entriesEdited_one':
      'عُدِّل سجل واحد على جهازين في الوقت نفسه. النسختان موجودتان في دفتر يومياتك.',
    'cloud.conflicts.entriesEdited_two':
      'عُدِّل سجلان على جهازين في الوقت نفسه. النسختان موجودتان في دفتر يومياتك.',
    'cloud.conflicts.entriesEdited_few':
      'عُدِّلت {count} سجلات على جهازين في الوقت نفسه. النسختان موجودتان في دفتر يومياتك.',
    'cloud.conflicts.entriesEdited_many':
      'عُدِّل {count} سجلًا على جهازين في الوقت نفسه. النسختان موجودتان في دفتر يومياتك.',
    'cloud.conflicts.entriesEdited_other':
      'عدد السجلات التي عُدِّلت على جهازين في الوقت نفسه: {count}. النسختان موجودتان في دفتر يومياتك.',
    'cloud.conflicts.homeNoticeEntries_zero':
      'عدد السجلات التي عُدِّلت على جهازين في الوقت نفسه: {count}. لم يُفقد شيء: كل النسخ موجودة في دفتر يومياتك.',
    'cloud.conflicts.homeNoticeEntries_one':
      'عُدِّل سجل واحد على جهازين في الوقت نفسه. لم يُفقد شيء: كل النسخ موجودة في دفتر يومياتك.',
    'cloud.conflicts.homeNoticeEntries_two':
      'عُدِّل سجلان على جهازين في الوقت نفسه. لم يُفقد شيء: كل النسخ موجودة في دفتر يومياتك.',
    'cloud.conflicts.homeNoticeEntries_few':
      'عُدِّلت {count} سجلات على جهازين في الوقت نفسه. لم يُفقد شيء: كل النسخ موجودة في دفتر يومياتك.',
    'cloud.conflicts.homeNoticeEntries_many':
      'عُدِّل {count} سجلًا على جهازين في الوقت نفسه. لم يُفقد شيء: كل النسخ موجودة في دفتر يومياتك.',
    'cloud.conflicts.homeNoticeEntries_other':
      'عدد السجلات التي عُدِّلت على جهازين في الوقت نفسه: {count}. لم يُفقد شيء: كل النسخ موجودة في دفتر يومياتك.',
    'cloud.conflicts.keepThisOneMessage_zero':
      'ستُحفظ هذه النسخة على جميع أجهزتك بدلًا من النسخ الأخرى ({count}).',
    'cloud.conflicts.keepThisOneMessage_one':
      'ستُحفظ هذه النسخة على جميع أجهزتك بدلًا من النسخة الأخرى.',
    'cloud.conflicts.keepThisOneMessage_two':
      'ستُحفظ هذه النسخة على جميع أجهزتك بدلًا من النسختين الأخريين.',
    'cloud.conflicts.keepThisOneMessage_few':
      'ستُحفظ هذه النسخة على جميع أجهزتك بدلًا من {count} نسخ أخرى.',
    'cloud.conflicts.keepThisOneMessage_many':
      'ستُحفظ هذه النسخة على جميع أجهزتك بدلًا من {count} نسخة أخرى.',
    'cloud.conflicts.keepThisOneMessage_other':
      'ستُحفظ هذه النسخة على جميع أجهزتك بدلًا من النسخ الأخرى ({count}).',
    'cloud.conflicts.entriesReturned_zero':
      'عدد السجلات المحذوفة على جهاز التي عُدِّلت على جهاز آخر فاحتُفظ بنسخها المعدَّلة: {count}.',
    'cloud.conflicts.entriesReturned_one':
      'حُذف سجل على جهاز بينما عُدِّل على جهاز آخر، لذا احتُفظ بالنسخة المعدَّلة.',
    'cloud.conflicts.entriesReturned_two':
      'حُذف سجلّان على جهاز بينما عُدِّلا على جهاز آخر، لذا احتُفظ بالنسختين المعدَّلتين.',
    'cloud.conflicts.entriesReturned_few':
      'حُذفت {count} سجلات على جهاز بينما عُدِّلت على جهاز آخر، لذا احتُفظ بالنسخ المعدَّلة.',
    'cloud.conflicts.entriesReturned_many':
      'حُذف {count} سجلًا على جهاز بينما عُدِّل على جهاز آخر، لذا احتُفظ بالنسخ المعدَّلة.',
    'cloud.conflicts.entriesReturned_other':
      'عدد السجلات المحذوفة على جهاز التي عُدِّلت على جهاز آخر فاحتُفظ بنسخها المعدَّلة: {count}.',
    'cloud.progress.devicesChecked_zero': 'الأجهزة التي تم فحصها: {done} من {count}',
    'cloud.progress.devicesChecked_one': 'تم فحص {done} من جهاز واحد',
    'cloud.progress.devicesChecked_two': 'تم فحص {done} من جهازين',
    'cloud.progress.devicesChecked_few': 'تم فحص {done} من {count} أجهزة',
    'cloud.progress.devicesChecked_many': 'تم فحص {done} من {count} جهازًا',
    'cloud.progress.devicesChecked_other': 'الأجهزة التي تم فحصها: {done} من {count}',
    'cloud.progress.filesDownloaded_zero': 'الملفات التي تم تنزيلها: {done} من {count}',
    'cloud.progress.filesDownloaded_one': 'تم تنزيل {done} من ملف واحد',
    'cloud.progress.filesDownloaded_two': 'تم تنزيل {done} من ملفين',
    'cloud.progress.filesDownloaded_few': 'تم تنزيل {done} من {count} ملفات',
    'cloud.progress.filesDownloaded_many': 'تم تنزيل {done} من {count} ملفًا',
    'cloud.progress.filesDownloaded_other': 'الملفات التي تم تنزيلها: {done} من {count}',
  },
  ko: {
    'appearance.countThemesAndColorSchemes_other': '테마와 색 구성 {count}개',
    'entry.maximumCountPhotosPerEntry_other': '기록당 사진 최대 {count}장',
    'entry.maximumCountVoiceMemosPerEntry_other': '기록당 음성 메모 최대 {count}개',
    'insights.countYearsAgoToday_other': '{count}년 전 오늘',
    'milestone.daysOfGratitude_other': '감사한 날 {count}일',
    'sharing.countDaysOfGratitude_other': '감사한 날 {count}일!',
    'sharing.openCountDayAchievement_other': '{count}일 달성 보기',
    'cloud.countChangesSafelyQueued_other': '변경 사항 {count}개 저장됨, 동기화 대기 중',
    'cloud.countChangesRemaining_other': '남은 변경 사항 {count}개',
    'cloud.conflicts.entriesEdited_other':
      '기록 {count}개가 두 기기에서 동시에 수정됐어요. 두 버전 모두 일기에 있어요.',
    'cloud.conflicts.homeNoticeEntries_other':
      '기록 {count}개가 두 기기에서 동시에 수정됐어요. 잃어버린 것은 없어요. 모든 버전이 일기에 있어요.',
    'cloud.conflicts.keepThisOneMessage_other':
      '모든 기기에서 다른 버전 {count}개 대신 이 버전이 유지돼요.',
    'cloud.conflicts.entriesReturned_other':
      '한 기기에서 삭제한 기록 {count}개가 다른 기기에서 수정되어, 수정된 버전이 유지됐어요.',
    'cloud.progress.devicesChecked_other': '기기 {count}대 중 {done}대 확인됨',
    'cloud.progress.filesDownloaded_other': '파일 {count}개 중 {done}개 다운로드됨',
  },
  ru: {
    'appearance.countThemesAndColorSchemes_one': '{count} тема и цветовая схема',
    'appearance.countThemesAndColorSchemes_few': '{count} темы и цветовые схемы',
    'appearance.countThemesAndColorSchemes_many': '{count} тем и цветовых схем',
    'appearance.countThemesAndColorSchemes_other': '{count} темы и цветовой схемы',
    'entry.maximumCountPhotosPerEntry_one': 'Не больше {count} фото в одной записи',
    'entry.maximumCountPhotosPerEntry_few': 'Не больше {count} фото в одной записи',
    'entry.maximumCountPhotosPerEntry_many': 'Не больше {count} фото в одной записи',
    'entry.maximumCountPhotosPerEntry_other': 'Не больше {count} фото в одной записи',
    'entry.maximumCountVoiceMemosPerEntry_one':
      'Не больше {count} голосовой заметки в одной записи',
    'entry.maximumCountVoiceMemosPerEntry_few':
      'Не больше {count} голосовых заметок в одной записи',
    'entry.maximumCountVoiceMemosPerEntry_many':
      'Не больше {count} голосовых заметок в одной записи',
    'entry.maximumCountVoiceMemosPerEntry_other':
      'Не больше {count} голосовой заметки в одной записи',
    'insights.countYearsAgoToday_one': '{count} год назад в этот день',
    'insights.countYearsAgoToday_few': '{count} года назад в этот день',
    'insights.countYearsAgoToday_many': '{count} лет назад в этот день',
    'insights.countYearsAgoToday_other': '{count} года назад в этот день',
    'milestone.daysOfGratitude_one': '{count} день благодарности',
    'milestone.daysOfGratitude_few': '{count} дня благодарности',
    'milestone.daysOfGratitude_many': '{count} дней благодарности',
    'milestone.daysOfGratitude_other': '{count} дня благодарности',
    'sharing.countDaysOfGratitude_one': '{count} день благодарности!',
    'sharing.countDaysOfGratitude_few': '{count} дня благодарности!',
    'sharing.countDaysOfGratitude_many': '{count} дней благодарности!',
    'sharing.countDaysOfGratitude_other': '{count} дня благодарности!',
    'sharing.openCountDayAchievement_one': 'Посмотреть достижение: {count} день',
    'sharing.openCountDayAchievement_few': 'Посмотреть достижение: {count} дня',
    'sharing.openCountDayAchievement_many': 'Посмотреть достижение: {count} дней',
    'sharing.openCountDayAchievement_other': 'Посмотреть достижение: {count} дня',
    'cloud.countChangesSafelyQueued_one':
      '{count} изменение сохранено и ждёт синхронизации',
    'cloud.countChangesSafelyQueued_few':
      '{count} изменения сохранены и ждут синхронизации',
    'cloud.countChangesSafelyQueued_many':
      '{count} изменений сохранено и ждёт синхронизации',
    'cloud.countChangesSafelyQueued_other':
      '{count} изменения сохранены и ждут синхронизации',
    'cloud.countChangesRemaining_one': 'Осталось {count} изменение',
    'cloud.countChangesRemaining_few': 'Осталось {count} изменения',
    'cloud.countChangesRemaining_many': 'Осталось {count} изменений',
    'cloud.countChangesRemaining_other': 'Осталось {count} изменения',
    'cloud.conflicts.entriesEdited_one':
      '{count} запись изменили одновременно на двух устройствах. Обе версии есть в дневнике.',
    'cloud.conflicts.entriesEdited_few':
      '{count} записи изменили одновременно на двух устройствах. Обе версии каждой есть в дневнике.',
    'cloud.conflicts.entriesEdited_many':
      '{count} записей изменили одновременно на двух устройствах. Обе версии каждой есть в дневнике.',
    'cloud.conflicts.entriesEdited_other':
      '{count} записи изменили одновременно на двух устройствах. Обе версии каждой есть в дневнике.',
    'cloud.conflicts.homeNoticeEntries_one':
      '{count} запись изменили одновременно на двух устройствах. Ничего не потерялось: все версии есть в дневнике.',
    'cloud.conflicts.homeNoticeEntries_few':
      '{count} записи изменили одновременно на двух устройствах. Ничего не потерялось: все версии есть в дневнике.',
    'cloud.conflicts.homeNoticeEntries_many':
      '{count} записей изменили одновременно на двух устройствах. Ничего не потерялось: все версии есть в дневнике.',
    'cloud.conflicts.homeNoticeEntries_other':
      '{count} записи изменили одновременно на двух устройствах. Ничего не потерялось: все версии есть в дневнике.',
    'cloud.conflicts.keepThisOneMessage_one':
      'Эта версия останется на всех твоих устройствах вместо {count} другой.',
    'cloud.conflicts.keepThisOneMessage_few':
      'Эта версия останется на всех твоих устройствах вместо {count} других.',
    'cloud.conflicts.keepThisOneMessage_many':
      'Эта версия останется на всех твоих устройствах вместо {count} других.',
    'cloud.conflicts.keepThisOneMessage_other':
      'Эта версия останется на всех твоих устройствах вместо {count} других.',
    'cloud.conflicts.entriesReturned_one':
      '{count} запись, удалённую на одном устройстве, изменили на другом, поэтому изменённая версия сохранилась.',
    'cloud.conflicts.entriesReturned_few':
      '{count} записи, удалённые на одном устройстве, изменили на другом, поэтому изменённые версии сохранились.',
    'cloud.conflicts.entriesReturned_many':
      '{count} записей, удалённых на одном устройстве, изменили на другом, поэтому изменённые версии сохранились.',
    'cloud.conflicts.entriesReturned_other':
      '{count} записи, удалённые на одном устройстве, изменили на другом, поэтому изменённые версии сохранились.',
    'cloud.progress.devicesChecked_one': 'Проверено {done} из {count} устройства',
    'cloud.progress.devicesChecked_few': 'Проверено {done} из {count} устройств',
    'cloud.progress.devicesChecked_many': 'Проверено {done} из {count} устройств',
    'cloud.progress.devicesChecked_other': 'Проверено {done} из {count} устройства',
    'cloud.progress.filesDownloaded_one': 'Скачано {done} из {count} файла',
    'cloud.progress.filesDownloaded_few': 'Скачано {done} из {count} файлов',
    'cloud.progress.filesDownloaded_many': 'Скачано {done} из {count} файлов',
    'cloud.progress.filesDownloaded_other': 'Скачано {done} из {count} файла',
  },
  'zh-CN': {
    'appearance.countThemesAndColorSchemes_other': '{count} 种主题和配色',
    'entry.maximumCountPhotosPerEntry_other': '每个条目最多 {count} 张照片',
    'entry.maximumCountVoiceMemosPerEntry_other': '每个条目最多 {count} 条语音笔记',
    'insights.countYearsAgoToday_other': '{count} 年前的今天',
    'milestone.daysOfGratitude_other': '感恩的 {count} 天',
    'sharing.countDaysOfGratitude_other': '感恩的 {count} 天！',
    'sharing.openCountDayAchievement_other': '查看 {count} 天成就',
    'cloud.countChangesSafelyQueued_other': '已保存 {count} 项更改，等待同步',
    'cloud.countChangesRemaining_other': '还剩 {count} 项更改',
    'cloud.conflicts.entriesEdited_other':
      '有 {count} 个条目同时在两台设备上被编辑。两个版本都在你的日记中。',
    'cloud.conflicts.homeNoticeEntries_other':
      '有 {count} 个条目同时在两台设备上被编辑。没有丢失任何内容：所有版本都在你的日记中。',
    'cloud.conflicts.keepThisOneMessage_other':
      '此版本将在你的所有设备上保留，取代其他 {count} 个版本。',
    'cloud.conflicts.entriesReturned_other':
      '你在一台设备上删除的 {count} 个条目在另一台设备上被编辑，因此保留了编辑后的版本。',
    'cloud.progress.devicesChecked_other': '已检查 {count} 台设备中的 {done} 台',
    'cloud.progress.filesDownloaded_other': '已下载 {count} 个文件中的 {done} 个',
  },
  'zh-TW': {
    'appearance.countThemesAndColorSchemes_other': '{count} 種主題和配色',
    'entry.maximumCountPhotosPerEntry_other': '每則紀錄最多 {count} 張照片',
    'entry.maximumCountVoiceMemosPerEntry_other': '每則紀錄最多 {count} 則語音筆記',
    'insights.countYearsAgoToday_other': '{count} 年前的今天',
    'milestone.daysOfGratitude_other': '感恩的 {count} 天',
    'sharing.countDaysOfGratitude_other': '感恩的 {count} 天！',
    'sharing.openCountDayAchievement_other': '查看 {count} 天成就',
    'cloud.countChangesSafelyQueued_other': '已儲存 {count} 項變更，等待同步',
    'cloud.countChangesRemaining_other': '還剩 {count} 項變更',
    'cloud.conflicts.entriesEdited_other':
      '有 {count} 則紀錄同時在兩部裝置上被編輯。兩個版本都在你的日記中。',
    'cloud.conflicts.homeNoticeEntries_other':
      '有 {count} 則紀錄同時在兩部裝置上被編輯。沒有遺失任何內容：所有版本都在你的日記中。',
    'cloud.conflicts.keepThisOneMessage_other':
      '此版本將在你的所有裝置上保留，取代其他 {count} 個版本。',
    'cloud.conflicts.entriesReturned_other':
      '你在一部裝置上刪除的 {count} 則紀錄在另一部裝置上被編輯，因此保留了編輯後的版本。',
    'cloud.progress.devicesChecked_other': '已檢查 {count} 台裝置中的 {done} 台',
    'cloud.progress.filesDownloaded_other': '已下載 {count} 個檔案中的 {done} 個',
  },
} satisfies Record<
  SupportedLocale,
  Partial<Record<`${TranslationKey}_${PluralCategory}`, string>>
>;
