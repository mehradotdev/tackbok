import type { Translations } from '../types';

export const pt = {
  // Cold-start header greeting
  'greeting.welcomeBack': 'Olá de novo',
  'greeting.goodMorning': 'Bom dia',
  'greeting.goodAfternoon': 'Boa tarde',
  'greeting.goodEvening': 'Boa noite',
  'greeting.goodNight': 'Boa noite',
  'greeting.happySunday': 'Bom domingo',
  'greeting.happyMonday': 'Boa segunda-feira',
  'greeting.happyTuesday': 'Boa terça-feira',
  'greeting.happyWednesday': 'Boa quarta-feira',
  'greeting.happyThursday': 'Boa quinta-feira',
  'greeting.happyFriday': 'Boa sexta-feira',
  'greeting.happySaturday': 'Bom sábado',
  'greeting.withName': '{greeting}, {name}',
  // Replaces the time-of-day greeting on these local dates (lib/seasonal/events.ts)
  'greeting.christmasEve': 'Feliz véspera de Natal',
  'greeting.merryChristmas': 'Feliz Natal',
  'greeting.newYearsEve': 'Feliz véspera de Ano-Novo',
  'greeting.happyNewYear': 'Feliz Ano-Novo',

  // Common
  'common.tackbok': 'Tackbok',
  'common.cancel': 'Cancelar',
  'common.done': 'Concluído',
  'common.save': 'Salvar',
  'common.back': 'Voltar',
  'common.create': 'Criar',
  'common.discard': 'Descartar',
  'common.delete': 'Apagar',
  'common.remove': 'Remover',
  'common.close': 'Fechar',
  'common.play': 'Reproduzir',
  'common.pause': 'Pausar',
  'common.settings': 'Configurações',
  'common.notNow': 'Agora não',
  // Imperative button that moves to the next step.
  'common.continue': 'Continuar',
  // Marks a feature added in a recent update (dot next to a setting).
  'common.new': 'Novo',
  'common.shareFeedback': 'Enviar comentários',
  'common.contactUs': 'Falar conosco',
  'common.unknownError': 'Erro desconhecido',
  'common.retry': 'Tentar de novo',

  // Header & Search
  'search.searchGratitudeLogs': 'Pesquisar entradas…',
  'search.search': 'Pesquisar',
  'search.startTypingToSearchYourGratitudeLogs': 'Escreva para pesquisar suas entradas',
  'search.searchFailed': 'Não foi possível pesquisar',
  'search.noResults': 'Nenhum resultado',

  // Gratitude
  'gratitude.whatAreYouGratefulForToday': 'Pelo que você sente gratidão hoje?',
  'gratitude.whatWereYouGratefulForYesterday': 'Pelo que você sentiu gratidão ontem?',
  'gratitude.whatAreYouGratefulFor': 'Pelo que você sente gratidão?',
  'gratitude.failedToLoadEntries': 'Não foi possível carregar as entradas',
  'gratitude.writeNow': 'Escrever agora',
  'gratitude.pickADate': 'Escolher uma data',
  'gratitude.playWithPet': 'Brincar com o bichinho',
  'gratitude.collapseGratitudeActions': 'Recolher ações de gratidão',
  'gratitude.expandGratitudeActions': 'Expandir ações de gratidão',

  // Date Entries
  'dateEntries.loading': 'Carregando…',
  'dateEntries.noEntriesForThisDate': 'Nenhuma entrada nesta data',
  'dateEntries.createEntry': 'Criar entrada',
  'dateEntries.somethingWentWrongCreatingNewEntry':
    'Algo deu errado. Criando uma nova entrada.',

  // Gratitude Entry
  'entry.otherVersion': 'Outra versão',
  // Banner on an entry that still has another version; the button opens Other versions.
  'entry.otherVersionBanner': 'Esta entrada tem outra versão.',
  'entry.compareVersions': 'Comparar',
  'entry.compareVersionsHint': 'Abre “Outras versões” com esta entrada primeiro.',
  // Screen reader labels of the edit and delete icons on an entry.
  'entry.editEntry': 'Editar entrada',
  'entry.deleteEntryLabel': 'Apagar entrada',
  'entry.deleteEntry': 'Apagar entrada?',
  'entry.thisEntryWillBePermanentlyDeleted': 'Esta entrada será apagada para sempre.',
  'entry.entryNotFound': 'Entrada não encontrada',
  'entry.leaveWithoutSaving': 'Sair sem salvar?',
  'entry.discardChanges.message':
    'Suas alterações não foram salvas. Continuar editando ou descartar as alterações?',
  'entry.keepEditing': 'Continuar editando',

  'entry.pickAnyDate': 'Escolher qualquer data',
  'entry.mood': 'Humor',
  'entry.photo': 'Foto',
  'entry.addPhoto': 'Adicionar foto',
  'entry.takePhoto': 'Tirar foto',
  'entry.chooseFromLibrary': 'Escolher da galeria',
  'entry.pasteFromClipboard': 'Colar da área de transferência',
  'entry.clipboardHasNoImage': 'Não há imagem na área de transferência',
  'entry.clipboardImageInvalid':
    'Não é possível adicionar a imagem da área de transferência',
  'entry.receivedImageInvalid': 'Não é possível adicionar esta imagem',
  'entry.receivedImageTooLarge': 'Esta imagem é grande demais para adicionar',
  'entry.maximumCountPhotosPerEntry': 'Até {count} fotos por entrada',
  'entry.maximumCountVoiceMemosPerEntry': 'Até {count} notas de voz por entrada',
  'entry.cameraAccessRequired': 'Acesso à câmera necessário',
  'entry.photoLibraryAccessRequired': 'Acesso às fotos necessário',
  'entry.pleaseEnableCameraAccessInYourDeviceSettingsToTake':
    'Ative o acesso à câmera nas configurações do dispositivo para tirar fotos.',
  'entry.pleaseEnablePhotoLibraryAccessInYourDeviceSettingsTo':
    'Ative o acesso às fotos nas configurações do dispositivo para escolher fotos.',
  'entry.openSettings': 'Abrir configurações',
  'entry.voice': 'Voz',
  'entry.microphoneAccessRequired': 'Acesso ao microfone necessário',
  'entry.pleaseEnableMicrophoneAccessInYourDeviceSettingsToRecord':
    'Ative o acesso ao microfone nas configurações do dispositivo para gravar notas de voz.',
  'entry.recordVoiceNote': 'Gravar nota de voz',
  'entry.tapTheButtonBelowWhenReady': 'Toque no botão abaixo quando quiser começar.',
  'entry.startRecording': 'Começar a gravar',
  'entry.recordingVoiceNote': 'Gravando nota de voz…',
  'entry.stopRecording': 'Parar de gravar',
  'entry.voiceNoteRecorded': 'Nota de voz gravada',
  'entry.tapOnThePlayButtonToListen': 'Toque em reproduzir para ouvir.',
  'entry.saveRecording': 'Salvar gravação',
  'entry.discardRecording': 'Descartar gravação',
  'entry.voiceNotesSaveAutomaticallyAt3000':
    'As notas de voz são salvas automaticamente após 30 minutos.',
  'entry.titleOptional': 'Título (opcional)',
  'entry.usePrompt': 'Usar sugestão',
  'entry.newPrompt': 'Nova sugestão',
  'entry.addPrompt': 'Adicionar sugestão',
  'entry.showAll': 'Mostrar tudo',
  'entry.promptText': 'Texto da sugestão',
  'entry.promptAlreadyExists': 'Essa sugestão já existe',
  'entry.promptCreated': 'Sugestão criada',
  'entry.failedToCreatePrompt': 'Não foi possível criar a sugestão',
  'entry.promptUpdated': 'Sugestão atualizada',
  'entry.failedToUpdatePrompt': 'Não foi possível atualizar a sugestão',
  'entry.promptDeleted': 'Sugestão apagada',
  'entry.failedToDeletePrompt': 'Não foi possível apagar a sugestão',
  'entry.faith': 'Fé',
  'entry.self': 'Eu',
  'entry.health': 'Saúde',
  'entry.friends': 'Amizades',
  'entry.family': 'Família',
  'entry.littleThings': 'Pequenas coisas',
  'entry.createPrompt': 'Criar sugestão',
  'entry.editPrompt': 'Editar sugestão',
  'entry.deletePrompt': 'Apagar sugestão',
  'entry.deletePrompt2': 'Apagar sugestão?',
  'entry.areYouSureYouWantToDeleteThisPrompt': 'Quer mesmo apagar esta sugestão?',
  'entry.noPromptsYet': 'Ainda não há sugestões',
  'entry.createYourFirstPrompt': 'Crie sua primeira sugestão',

  // Prompts - Faith
  prompt_faith_1: 'Qual é sua lembrança mais antiga de sentir a presença de Deus?',
  prompt_faith_2: 'Onde você viu a graça em sua vida recentemente?',
  prompt_faith_3: 'Que oração ajudou você a atravessar um momento difícil?',
  prompt_faith_4: 'Como sua fé mudou a forma como você encara os desafios?',
  prompt_faith_5: 'Que prática ou hábito espiritual traz mais paz para você?',
  prompt_faith_6:
    'Escreva sobre um momento em que você sentiu com clareza a orientação de um poder maior.',
  prompt_faith_7: 'Que ensinamento ou citação inspira seu dia a dia?',
  prompt_faith_8: 'Como você encontra conexão espiritual no meio de uma semana agitada?',
  prompt_faith_9:
    'Reflita sobre um momento em que sua fé trouxe conforto durante a incerteza.',

  // Prompts - Self
  prompt_self_1: 'Do que você precisa mais em sua vida?',
  prompt_self_2: 'O que foi difícil de fazer, mas você fez mesmo assim?',
  prompt_self_3: 'O que você diria hoje à sua versão mais jovem?',
  prompt_self_4: 'Que conquista recente você ainda não comemorou o suficiente?',
  prompt_self_5: 'Escreva três coisas que você ama na sua personalidade.',
  prompt_self_6: 'Como você cresceu com um erro que cometeu recentemente?',
  prompt_self_7: 'Que limite você precisa estabelecer para proteger sua energia?',
  prompt_self_8: 'Em que área da sua vida você sente mais autenticidade?',
  prompt_self_9: 'Descreva seu dia ideal, da manhã até a noite.',

  // Prompts - Health
  prompt_health_1: 'Por qual parte do seu corpo você sente mais gratidão hoje?',
  prompt_health_2: 'Como o descanso tem ajudado você ultimamente?',
  prompt_health_3: 'Que hábito saudável você tem orgulho de manter?',
  prompt_health_4: 'Que refeição nutritiva sempre faz você se sentir bem?',
  prompt_health_5:
    'Descreva uma atividade física que traz alegria em vez de parecer uma obrigação.',
  prompt_health_6: 'Como seu corpo avisa quando precisa ir mais devagar ou descansar?',
  prompt_health_7: 'O que você está fazendo hoje para cuidar da sua saúde mental?',
  prompt_health_8:
    'Escreva sobre uma vez em que você superou um desafio físico ou uma lesão.',
  prompt_health_9: 'Que pequena mudança pode melhorar a qualidade do seu sono?',

  // Prompts - Friends
  prompt_friends_1: 'Que amizade deixou sua vida mais leve recentemente?',
  prompt_friends_2: 'Que lembrança com uma pessoa amiga ainda faz você sorrir?',
  prompt_friends_3: 'Quem você quer encorajar esta semana?',
  prompt_friends_4: 'Que qualidade você mais valoriza nas suas amizades mais próximas?',
  prompt_friends_5:
    'Escreva sobre uma pessoa amiga que ajudou você a ver as coisas de outra perspectiva.',
  prompt_friends_6: 'Como você prefere demonstrar carinho e apreço às suas amizades?',
  prompt_friends_7:
    'Com que pessoa amiga você não fala há algum tempo? O que gostaria de lhe dizer?',
  prompt_friends_8:
    'Descreva uma aventura divertida ou inesperada que você viveu com uma pessoa amiga.',
  prompt_friends_9: 'Que lição você aprendeu com uma das suas amizades?',

  // Prompts - Family
  prompt_family_1: 'Por qual tradição de família você sente gratidão?',
  prompt_family_2: 'Quem da sua família lhe ensinou algo que ficou para sempre?',
  prompt_family_3: 'Que pequeno momento em família você quer lembrar?',
  prompt_family_4: 'Que história da sua família inspira você?',
  prompt_family_5: 'Como sua relação com alguém da família mudou ao longo do tempo?',
  prompt_family_6:
    'Escreva sobre uma habilidade ou receita que passou de geração em geração na sua família.',
  prompt_family_7:
    'Que traço de personalidade você tem em comum com seu pai, sua mãe, um irmão ou uma irmã?',
  prompt_family_8: 'Descreva uma lembrança de infância que ainda traz imensa alegria.',
  prompt_family_9: 'Como sua família se apoia nos momentos difíceis?',

  // Prompts - Little Things
  prompt_littleThings_1: 'O que fez você sorrir hoje?',
  prompt_littleThings_2: 'Que pequeno momento fez você parar hoje?',
  prompt_littleThings_3: 'De que conforto do dia a dia você sentiria mais falta?',
  prompt_littleThings_4:
    'Descreva um pequeno detalhe do dia a dia, ao seu redor, que você acha bonito.',
  prompt_littleThings_5: 'Qual é seu som favorito ao acordar de manhã?',
  prompt_littleThings_6:
    'Escreva sobre um prazer simples que você aguarda com alegria todos os dias.',
  prompt_littleThings_7: 'Qual foi a melhor parte da sua rotina matinal hoje?',
  prompt_littleThings_8:
    'Descreva um encontro rápido com uma pessoa desconhecida que trouxe alegria para você.',
  prompt_littleThings_9: 'Que coisa simples e barata faz muita diferença na sua vida?',

  // Default Worksheet Template Keys
  'worksheet.whatIAmGratefulForToday': 'Hoje sinto gratidão por…',
  'worksheet.myAffirmationForToday': 'Minha afirmação para hoje…',
  'worksheet.oneLittleThingThatMadeMeSmileRecently':
    'Uma pequena coisa que me fez sorrir recentemente…',

  // Moods
  'mood.amazing': 'Ótimo',
  'mood.happy': 'Feliz',
  'mood.okay': 'Mais ou menos',
  'mood.sad': 'Triste',
  'mood.awful': 'Péssimo',
  'mood.howAreYouFeeling': 'Como você está se sentindo?',
  'mood.feelingAmazing': 'Humor: ótimo',
  'mood.feelingHappy': 'Humor: feliz',
  'mood.feelingOkay': 'Humor: mais ou menos',
  'mood.feelingSad': 'Humor: triste',
  'mood.feelingAwful': 'Humor: péssimo',
  'mood.entrySavedSuccessfully': 'Entrada salva',
  'mood.failedToSaveEntry': 'Não foi possível salvar a entrada',
  'mood.failedToSaveVoiceMemo': 'Não foi possível salvar a nota de voz',
  'mood.failedToAddPhotos': 'Não foi possível adicionar as fotos',
  'mood.failedToDeleteEntry': 'Não foi possível apagar a entrada',
  'mood.tagAlreadyExists': 'Essa etiqueta já existe',
  'mood.tagCreated': 'Etiqueta criada',
  'mood.failedToCreateTag': 'Não foi possível criar a etiqueta',
  'mood.tagUpdated': 'Etiqueta atualizada',
  'mood.failedToUpdateTag': 'Não foi possível atualizar a etiqueta',
  'mood.tagDeleted': 'Etiqueta apagada',
  'mood.failedToDeleteTag': 'Não foi possível apagar a etiqueta',

  // Tags
  'tags.tag': 'Etiqueta',
  'tags.tagName': 'Nome da etiqueta',
  'tags.addATag': 'Adicionar etiqueta',
  'tags.createNewTag': 'Criar etiqueta',
  'tags.editTag': 'Editar etiqueta',
  'tags.deleteTag': 'Apagar etiqueta',
  'tags.areYouSureYouWantToDeleteTheTagTitle': 'Quer mesmo apagar a etiqueta “{title}”?',

  // Milestones
  'milestone.daysOfGratitude': 'dias de gratidão',

  // Settings - Profile
  'profile.yourName': 'Seu nome',
  'profile.changePhoto': 'Mudar foto',
  'profile.profilePhoto': 'Foto do perfil',
  'profile.wouldYouLikeToUpdateOrRemoveYourProfilePhoto':
    'Quer trocar ou remover sua foto do perfil?',
  'profile.updatePhoto': 'Trocar foto',
  'profile.removePhoto': 'Remover foto',

  // Settings
  'settings.language': 'Idioma',
  'settings.selectLanguage': 'Escolher idioma',
  'settings.deviceDefault': 'Padrão do dispositivo',
  'settings.restartRequired': 'É preciso reiniciar',
  'settings.languageChangeRequiresAppRestartProceed':
    'Para mudar o idioma, é preciso reiniciar o Tackbok. Continuar?',

  // Settings - Notifications
  'notifications.notifications': 'Notificações',
  'notifications.dailyReminder': 'Lembrete diário',
  'notifications.adjustReminderTime': 'Ajustar horário do lembrete',
  'notifications.failedToUpdateReminder': 'Não foi possível atualizar o lembrete',
  'notifications.notificationPermissionNeeded': 'Permissão de notificações necessária',
  'notifications.toGetDailyRemindersAllowNotificationsForTackbokInYour':
    'Para receber lembretes diários, permita as notificações do Tackbok nas configurações do dispositivo.',

  // Settings - Appearance
  'appearance.appearance': 'Aparência',
  'appearance.theme': 'Tema',
  'appearance.selectATheme': 'Escolher um tema',
  // Theme picker heading over several new themes; plural, unlike the common.new tag
  'appearance.newThemes': 'Novos',
  // Theme picker heading above the themes that aren't in its "New" section
  'appearance.moreThemes': 'Mais temas',
  'appearance.countThemesAndColorSchemes': '{count} temas e esquemas de cores',
  'appearance.timelineEntryLength': 'Tamanho das entradas na linha do tempo',
  'appearance.numberOfLinesShownInTheTimeline':
    'Número de linhas mostradas na linha do tempo. Toque em uma entrada para ler o texto completo.',
  'appearance.timelineAndCalendar': 'Linha do tempo e calendário',
  'appearance.showTimelineBorders': 'Mostrar bordas na linha do tempo',
  'appearance.dateStyle': 'Estilo da data',
  'appearance.dateIncludesDayOfTheWeek': 'Mostrar o dia da semana na data',
  'appearance.firstDayOfWeek': 'Primeiro dia da semana',
  'appearance.appIcon': 'Ícone do app',
  // Settings switch for seasonal greetings, decorations and theme/icon suggestions
  'appearance.festiveTouches': 'Toques festivos',
  'appearance.festiveTouchesDescription': 'Saudações e sugestões para as festas',
  'appearance.changeAppIconTitle': 'Mudar o ícone do app?',
  'appearance.changeAppIconMessage': 'O Tackbok vai fechar para aplicar o novo ícone.',
  'appearance.changeIcon': 'Mudar ícone',
  // "Feeling festive?" asks once per season (1–26 Dec) whether to look at the
  // holiday theme and icon; "Take a look" opens Appearance settings.
  'festive.promptTitle': 'Clima de festa?',
  'festive.promptMessage': 'O Tackbok tem um ícone e um tema especiais para as festas.',
  'festive.takeALook': 'Dar uma olhada',
  // From 2 Jan, offered only to people who switched after "Take a look": restores
  // the theme and icon they had before.
  'festive.switchBackTitle': 'Voltar ao visual de sempre?',
  'festive.switchBackMessage':
    'Volte ao tema e ao ícone que você usava antes das festas.',
  'festive.switchBack': 'Voltar',
  'festive.keepIt': 'Manter',
  // Store update prompt on Home, when the store has a newer version than the
  // installed one. {version} is the store's version, e.g. 2.0.1. The required
  // message replaces the first one when the installed version is no longer supported.
  'storeUpdate.title': 'Há uma nova versão do Tackbok',
  'storeUpdate.message':
    'O Tackbok {version} já está na loja, com as correções e melhorias mais recentes.',
  'storeUpdate.requiredMessage':
    'Esta versão do Tackbok está desatualizada. Atualize para a {version} para que tudo continue funcionando como deve.',
  'storeUpdate.update': 'Atualizar',
  // "What's new": the changelog page itself is English only.
  'whatsNew.title': 'O Tackbok foi atualizado',
  'whatsNew.message':
    'Leia sobre as mudanças da versão {version} em tackbok.org (em inglês).',
  'whatsNew.seeWhatsNew': 'Ver novidades',

  // Settings - Typography
  'typography.typography': 'Tipografia',
  'typography.titleFont': 'Fonte dos títulos',
  'typography.chooseAFontForTitlesAndHeadings':
    'Escolha uma fonte para títulos e cabeçalhos',
  'typography.default': 'Padrão',
  'typography.themeDefault': 'Do tema',
  'typography.fontSize': 'Tamanho do texto',
  'typography.adjustTheSizeOfBodyText': 'Ajuste o tamanho do texto principal',
  'typography.small': 'Pequeno',
  'typography.large': 'Grande',
  'typography.previewOfTheSelectedFont': 'Prévia da fonte escolhida',
  'typography.gratitudeMakesTodayBrighter': 'A gratidão deixa o dia mais bonito',

  // Settings - Journaling
  'journaling.journaling': 'Escrita no diário',
  'journaling.editWorksheetTemplate': 'Editar modelo do roteiro',
  'journaling.resetToDefault': 'Restaurar o padrão',
  'journaling.journalingWorksheet': 'Roteiro de escrita',
  'journaling.startWriting': 'Começar a escrever',
  'journaling.journalFocusAreas': 'Temas do diário',
  'journaling.pickTheTopicsYouWantToWriteAbout':
    'Escolha os temas sobre os quais você quer escrever.',
  'journaling.selectAtLeast2FocusAreas': 'Escolha pelo menos 2 temas',
  'journaling.journalPrompts': 'Sugestões de escrita',
  'journaling.chooseWhichPromptsToShowWhenStartingANewJournal':
    'Escolha quais sugestões mostrar ao começar uma nova entrada no diário.',
  'journaling.off': 'Desativado',
  'journaling.allPrompts': 'Todas as sugestões',
  'journaling.myPrompts': 'Minhas sugestões',
  'journaling.builtInPrompts': 'Sugestões do app',
  'journaling.focusareaSelfDesc':
    'Reflita sobre seus passatempos, interesses, experiências e a vida em geral.',
  'journaling.focusareaLittlethingsDesc':
    'Valorize as pequenas bênçãos do dia a dia, que tantas vezes passam despercebidas.',
  'journaling.focusareaHealthDesc':
    'Reconheça as muitas bênçãos do seu corpo e de tudo o que ele consegue fazer.',
  'journaling.focusareaFamilyDesc':
    'Valorize as pessoas da sua família e os momentos que vocês compartilham.',
  'journaling.focusareaFriendsDesc':
    'Valorize as amizades carinhosas, que apoiam e compreendem você.',
  'journaling.focusareaFaithDesc':
    'Concentre-se em valorizar sua fé, sua espiritualidade e sua paz interior.',

  // Settings - Security
  'security.security': 'Segurança',
  'security.lockAfter': 'Bloquear após',
  'security.timeAwayFromTheAppBeforeRequiringAnUnlock':
    'Tempo fora do app antes de pedir o desbloqueio.',
  'security.0Seconds': '0 segundos',
  'security.30Seconds': '30 segundos',
  'security.1Minute': '1 minuto',
  'security.2Minutes': '2 minutos',
  'security.unlockTackbok': 'Desbloquear o Tackbok',
  'security.lockWithYourDeviceScreenLock':
    'O Tackbok pode ser bloqueado com o bloqueio de tela do dispositivo: biometria, PIN, padrão ou código',
  'security.unlock': 'Desbloquear',
  'security.appLockUnavailable': 'Bloqueio do app indisponível',
  'security.setUpAScreenLockPinPatternOrBiometricsIn':
    'Primeiro, configure um bloqueio de tela (PIN, padrão ou biometria) nas configurações do dispositivo.',

  // Settings - Backup & Restore
  'backup.backupRestore': 'Backup e restauração',
  'backup.googleDriveBackup': 'Backup no Google Drive',
  'backup.exportAsZip': 'Exportar como ZIP',
  // Android only, under Settings › Backup & restore: Android's own phone-to-phone
  // transfer does not include the journal.
  'backup.movingPhonesAndroid':
    'Vai trocar de telefone? Ative o backup na nuvem e espere terminar, ou exporte um ZIP antes. O Android não transfere seu diário sozinho.',
  'backup.allOfYourDataInAFormatThatYouCan':
    'Todos os seus dados em um formato que você pode restaurar no app depois',
  'backup.importAsZip': 'Importar de um ZIP',
  'backup.restoreYourDataFromAZipFile': 'Restaure seus dados de um arquivo .zip',
  'backup.importFromGratitudeApp': 'Importar do app Gratitude',
  'backup.importingFromGratitudeApp': 'Importando do app Gratitude',
  'backup.importDataFromAGratitudeAppZipBackup':
    'Importe dados de um backup .zip do app Gratitude',
  'backup.chooseImportMode': 'Escolher modo de importação',
  'backup.howShouldThisImportHandleEntriesThatAlreadyExistIn':
    'O que fazer com as entradas que já existem no Tackbok?',
  'backup.skipExistingEntriesRecommended': 'Ignorar entradas existentes (recomendado)',
  'backup.onlyImportEntriesWithNewNoteIds': 'Importar só entradas com IDs novos',
  'backup.overwriteMatchingEntries': 'Substituir entradas com o mesmo ID',
  'backup.replaceExistingEntriesWhenNoteIdsMatch':
    'Substituir entradas existentes quando os IDs forem iguais',
  'backup.importFromPresentlyApp': 'Importar do app Presently',
  'backup.restoreYourDataFromAPresentlyCsvFile':
    'Restaure seus dados de um arquivo .csv do Presently',
  'backup.importFromPresently': 'Importar do Presently?',
  'backup.thisWillImportEntriesFromAPresentlyAppCsvFile':
    'As entradas de um arquivo CSV do app Presently serão importadas. Entradas duplicadas serão ignoradas.',
  'backup.backupExportedSuccessfully': 'Backup exportado',
  'backup.exportFailed': 'Não foi possível exportar',
  'backup.preparingBackup': 'Preparando seu backup…',
  'backup.nothingToExport': 'Ainda não há nada para exportar.',
  'backup.importFailed': 'Não foi possível importar',
  // A backup ZIP's journal data file is over the import size limit.
  'backup.importDataTooLarge': 'Este backup é grande demais para importar.',
  'backup.restoringTackbokBackup': 'Restaurando backup do Tackbok',
  'backup.loadPresentlyExport': 'Carregar exportação do Presently',
  'backup.importJournalEntries': 'Importar entradas do diário',
  'backup.openBackupFile': 'Abrir arquivo de backup',
  'backup.validateBackupContents': 'Verificar o conteúdo do backup',
  'backup.restoreProfile': 'Restaurar perfil',
  'backup.importTagsAndPrompts': 'Importar etiquetas e sugestões',
  'backup.restoreEntriesAndMedia': 'Restaurar entradas, fotos e notas de voz',
  'backup.refreshJournalData': 'Atualizar dados do diário',
  'backup.addingTagsAndPromptsBeforeEntriesAreRestored':
    'Adicionando etiquetas e sugestões antes de restaurar as entradas.',
  'backup.processingProcessedOfTotalJournalEntriesAndAttachedMedia':
    'Processando {processed} de {total} entradas do diário, com fotos e notas de voz.',
  'backup.noJournalEntriesFoundInThisBackup':
    'Nenhuma entrada do diário encontrada neste backup.',
  'backup.entriesProcessed': 'Entradas processadas',
  'backup.entriesSkippedDueToErrors': 'Entradas ignoradas por erros',
  'backup.pleaseDoNotCloseOrMinimizeTheAppWhileThe':
    'Não feche nem minimize o app enquanto a importação estiver em andamento.',
  'backup.tagsAdded': 'Etiquetas adicionadas',
  'backup.promptsAdded': 'Sugestões adicionadas',
  'backup.photosRestored': 'Fotos restauradas',
  'backup.voiceMemosRestored': 'Notas de voz restauradas',
  'backup.mediaSkipped': 'Fotos e notas de voz ignoradas',
  'backup.tackbokBackupRestored': 'Backup do Tackbok restaurado',
  'backup.gratitudeImportComplete': 'Importação do Gratitude concluída',
  'backup.presentlyImportComplete': 'Importação do Presently concluída',
  'backup.yourJournalDataIsReadyToReviewButSomeItems':
    'Os dados do seu diário estão prontos para revisão, mas alguns itens não puderam ser restaurados.',
  'backup.yourJournalDataIsReadyToReview':
    'Os dados do seu diário estão prontos para revisão.',
  'backup.thisImportFinishedWithWarningsSomeItemsCouldNotBe':
    'A importação terminou com avisos. Alguns itens não puderam ser restaurados, e todo o resto já existia no Tackbok.',
  'backup.thisImportFinishedButEverythingAlreadyExistedInTackbok':
    'A importação terminou, mas tudo já existia no Tackbok.',
  'backup.thisImportFinishedWithWarningsSomeItemsCouldNotBe2':
    'A importação terminou com avisos. Alguns itens não puderam ser restaurados.',
  'backup.thisImportFinishedSuccessfully': 'A importação foi concluída.',
  'backup.newEntries': 'Entradas novas',
  'backup.updatedEntries': 'Entradas atualizadas',
  'backup.skippedDuplicates': 'Duplicadas ignoradas',
  'backup.import': 'Importar',

  // Settings - App Information
  'appInfo.appInformation': 'Sobre o app',
  'appInfo.faq': 'Perguntas frequentes',
  'appInfo.shareTackbok': 'Compartilhar o Tackbok',
  'appInfo.shareTheAppWithFriendsAndFamily':
    'Gosta do Tackbok? Compartilhe o app com suas amizades e sua família',
  'appInfo.practiceGratitudeWithTackbokASimpleFreeAndPrivateGratitude':
    'Pratique a gratidão com o Tackbok, um diário de gratidão simples, gratuito e privado',
  'appInfo.supportTackbok': 'Apoiar o Tackbok',
  'appInfo.tackbokIsFreeToUseAndThatsNotChangingIf':
    'O Tackbok é gratuito, e isso não vai mudar. Se ele trouxe um pouco mais de gratidão para o seu dia, você pode apoiá-lo, mas não há nada para desbloquear. Todas as pessoas recebem o mesmo app.',
  'appInfo.keepingTackbokRunningCurrentlyCostsAboutUs3325Per':
    'Hoje, manter o Tackbok funcionando custa cerca de US$\u00A033,25 por mês, sem contar impostos, taxas e uso excedente. Se ele tem valido a pena para você, até uma pequena contribuição ajuda a mantê-lo gratuito para todas as pessoas.',
  'appInfo.waysToSupport': 'Formas de apoiar',
  'appInfo.free': 'Gratuito',
  'appInfo.smallThanks': 'Um pequeno obrigado',
  'appInfo.helpsMeFinishWork10MinutesEarlier':
    'Ajuda a terminar o meu trabalho 10 minutos mais cedo',
  'appInfo.heartfeltThanks': 'Um obrigado de coração',
  'appInfo.helpsPayForHostingAndOnlineServices':
    'Ajuda a pagar a hospedagem e os serviços online',
  'appInfo.bigThanks': 'Um grande obrigado',
  'appInfo.helpsTestAndReleaseTackbokUpdates':
    'Ajuda a testar e lançar atualizações do Tackbok',
  'appInfo.deepestThanks': 'Um obrigado do fundo do coração',
  'appInfo.helpsCoverOneMonthOfTackboksRunningCostsAndOngoing':
    'Ajuda a cobrir um mês dos custos do Tackbok e do desenvolvimento contínuo dele',
  'appInfo.unavailable': 'Indisponível',
  'appInfo.supportOptionsCouldNotBeLoadedPleaseTryAgain':
    'Não foi possível carregar as opções de apoio. Tente de novo.',
  'appInfo.youAppearToBeOfflineCheckYourConnectionAndTry':
    'Parece que você está sem internet. Verifique a conexão e tente de novo.',
  'appInfo.thePurchaseCouldNotBeCompletedPleaseTryAgain':
    'Não foi possível concluir a compra. Tente de novo.',
  'appInfo.paymentSuccessful': 'Pagamento concluído',
  'appInfo.thankYou': 'Agradecemos o seu apoio!',
  'appInfo.yourSupportHelpsKeepTackbokFreeAndIndependentItGenuinely':
    'Seu apoio ajuda a manter o Tackbok gratuito e independente. Significa muito, de verdade.',
  'appInfo.thankYouForSupportingTackbokItGenuinelyMeansALot':
    'Agradecemos por apoiar o Tackbok. Significa muito, de verdade.',
  'appInfo.yourPaymentIsPendingTheStoreWillFinishItWhen':
    'Seu pagamento está pendente. A loja vai concluí-lo quando a aprovação ou o pagamento for confirmado.',
  'appInfo.whereYourSupportHelps': 'Onde seu apoio ajuda',
  // Support screen: optional note sent with a payment once it completes.
  'support.note.title': 'Adicionar um recado (opcional)',
  'support.note.message': 'Mensagem',
  'support.note.email': 'E-mail, se quiser uma resposta',
  'support.note.emailInvalid': 'Insira um e-mail válido ou deixe em branco.',
  'appInfo.cloudflareWorkers': 'Cloudflare Workers',
  'appInfo.expoEas': 'Expo EAS',
  'appInfo.appleDeveloperMembership': 'Assinatura de desenvolvedor da Apple',
  'appInfo.tackbokOrgDomain': 'Domínio tackbok.org',
  'appInfo.googlePlayRegistration': 'Inscrição no Google Play',
  'appInfo.monthlyBaseline': 'Custo mensal básico',
  'appInfo.us5Month': 'US$\u00A05/mês',
  'appInfo.us19Month': 'US$\u00A019/mês',
  'appInfo.us99Year': 'US$\u00A099/ano',
  'appInfo.us12Year': 'US$\u00A012/ano',
  'appInfo.us25OneTime': 'US$\u00A025, pagamento único',
  'appInfo.aboutUs3325': 'Cerca de US$\u00A033,25',
  'appInfo.rateTackbok': 'Avaliar o Tackbok',
  'appInfo.leaveAnHonestRatingInTheAppStore': 'Deixe uma avaliação sincera na loja',
  'appInfo.unableToOpenTheStore': 'Não foi possível abrir a loja',
  'appInfo.privacyPolicy': 'Política de privacidade',
  'appInfo.termsConditions': 'Termos e condições',
  'appInfo.analytics': 'Coleta de dados de uso',
  'appInfo.analyticsDescription':
    'Compartilhe dados de uso anônimos para ajudar a encontrar erros e melhorar o Tackbok',
  'appInfo.check': 'Verificar',
  'appInfo.checkForUpdates': 'Verificar atualizações',
  'appInfo.checkingForUpdates': 'Verificando atualizações…',
  'appInfo.lastCheckedTime': 'Última verificação: {time}',
  'appInfo.never': 'Nunca',
  'appInfo.restart': 'Reiniciar',
  'appInfo.updateDownloadedRestartToApplyIt':
    'Atualização baixada. Reinicie para aplicá-la.',
  'appInfo.youAlreadyHaveTheLatestVersion': 'Você já tem a versão mais recente',
  'appInfo.unableToUpdate': 'Não foi possível atualizar',
  'appInfo.version': 'Número da versão',

  // Settings - Danger Zone
  'dangerZone.dangerZone': 'Zona de perigo',
  'dangerZone.deleteAllData': 'Apagar todos os dados',
  'dangerZone.deleteAllData2': 'Apagar todos os dados?',
  'dangerZone.permanentlyDeleteAllYourAppData':
    'Apague para sempre todos os seus dados do app',
  'dangerZone.thisActionCannotBeUndoneAllYourAppDataWill':
    'Não é possível desfazer esta ação. Todos os seus dados do app serão apagados para sempre.',
  'dangerZone.allDataDeleted': 'Todos os dados foram apagados',
  'dangerZone.allDataDeletedButSomeMediaFilesCouldNotBe':
    'Todos os dados foram apagados, mas algumas fotos ou notas de voz não puderam ser removidas.',
  'dangerZone.deleteFailed': 'Não foi possível apagar',

  // Time Picker
  'time.selectTime': 'Escolher horário',

  // Date Picker
  'calendar.today': 'Hoje',
  'calendar.yesterday': 'Ontem',
  'calendar.previousMonth': 'Mês anterior',
  'calendar.nextMonth': 'Próximo mês',
  'calendar.selectMonth': 'Escolher mês',
  'calendar.selectYear': 'Escolher ano',
  'calendar.random': 'Ao acaso',
  'calendar.openARandomEntry': 'Abrir uma entrada aleatória',
  'calendar.sun': 'Dom',
  'calendar.mon': 'Seg',
  'calendar.tue': 'Ter',
  'calendar.wed': 'Qua',
  'calendar.thu': 'Qui',
  'calendar.fri': 'Sex',
  'calendar.sat': 'Sáb',
  'calendar.sunday': 'Domingo',
  'calendar.monday': 'Segunda-feira',
  'calendar.tuesday': 'Terça-feira',
  'calendar.wednesday': 'Quarta-feira',
  'calendar.thursday': 'Quinta-feira',
  'calendar.friday': 'Sexta-feira',
  'calendar.saturday': 'Sábado',
  'calendar.january': 'Janeiro',
  'calendar.february': 'Fevereiro',
  'calendar.march': 'Março',
  'calendar.april': 'Abril',
  'calendar.may': 'Maio',
  'calendar.june': 'Junho',
  'calendar.july': 'Julho',
  'calendar.august': 'Agosto',
  'calendar.september': 'Setembro',
  'calendar.october': 'Outubro',
  'calendar.november': 'Novembro',
  'calendar.december': 'Dezembro',
  'calendar.jan': 'Jan',
  'calendar.feb': 'Fev',
  'calendar.mar': 'Mar',
  'calendar.apr': 'Abr',
  'calendar.may2': 'Mai',
  'calendar.jun': 'Jun',
  'calendar.jul': 'Jul',
  'calendar.aug': 'Ago',
  'calendar.sep': 'Set',
  'calendar.oct': 'Out',
  'calendar.nov': 'Nov',
  'calendar.dec': 'Dez',

  // Onboarding
  'onboarding.skip': 'Pular',
  'onboarding.next': 'Avançar',
  'onboarding.stepCurrentOfTotal': 'Passo {current} de {total}',
  'onboarding.getStarted': 'Começar',
  'onboarding.alreadyHaveAJournalImportIt': 'Já tem um diário? Restaure ou importe',
  'onboarding.welcome.version': 'Versão {version}',
  'onboarding.aPrivatePlaceForYourGratitudeFreeOfflineYours':
    'Um lugar privado para sua gratidão. Gratuito, offline e só seu.',
  'onboarding.importYourJournal': 'Importar seu diário',
  'onboarding.whereIsYourJournalComingFrom': 'De onde vem seu diário?',
  'onboarding.tackbokBackup': 'Backup do Tackbok',
  'onboarding.gratitudeApp': 'App Gratitude',
  'onboarding.presentlyApp': 'App Presently',
  'onboarding.whatShouldWeCallYou': 'Como podemos chamar você?',
  'onboarding.yourNameIsOnlyUsedToGreetYouInsideThe':
    'Seu nome só é usado para cumprimentar você dentro do app.',
  'onboarding.yourNameOptional': 'Seu nome (opcional)',
  'onboarding.staysOnYourDevice': 'Fica no seu dispositivo.',
  'onboarding.makeItYours': 'Personalize do seu jeito',
  'onboarding.pickALookYouCanChangeEverythingLaterInSettings':
    'Escolha um visual. Você pode mudar tudo depois nas Configurações.',
  'onboarding.aWalkInTheMorningSun': 'Uma caminhada ao sol da manhã',
  'onboarding.gratefulForQuietStreetsWarmCoffeeAndASkyFull':
    'Gratidão pelas ruas tranquilas, pelo café quentinho e por um céu cheio de cores.',
  'onboarding.moreThemes': 'Mais temas…',
  'onboarding.whatDoYouWantToBeMoreGratefulFor':
    'Pelo que você quer sentir mais gratidão?',
  'onboarding.wellSuggestWritingPromptsFromTheAreasYouPick':
    'Vamos mostrar sugestões de escrita das áreas que você escolher.',
  'onboarding.pickAtLeastCount': 'Escolha pelo menos {count}',
  'onboarding.helpImproveTackbok': 'Quer ajudar a melhorar o Tackbok?',
  'onboarding.tackbokIsFreeAndOpenSourceAnonymousStatsHelpUs':
    'O Tackbok é gratuito e de código aberto. Com estatísticas anônimas, conseguimos encontrar erros e ver quais recursos importam.',
  'onboarding.anonymousUsageStatsOnlyIncludingWhichScreensAndFeaturesGet':
    'Apenas estatísticas de uso anônimas, como quais telas e recursos são usados.',
  'onboarding.neverYourJournalContentPhotosVoiceMemosOrAnythingYou':
    'Nunca o conteúdo do seu diário, fotos, notas de voz ou qualquer coisa que você escreva.',
  'onboarding.openSourceTheExactEventListIsPublicInThe':
    'Código aberto. A lista exata de eventos é pública no repositório.',
  'onboarding.seeExactlyWhatWeCollect': 'Ver exatamente o que coletamos',
  'onboarding.shareAnonymousStats': 'Compartilhar estatísticas anônimas',
  'onboarding.noThanks': 'Não compartilhar',
  'onboarding.whatWeCollect': 'O que coletamos',
  'onboarding.withYourPermissionTackbokRecordsLimitedAnonymousUsageInformationThis':
    'Com sua permissão, o Tackbok registra informações de uso limitadas e anônimas. Isso pode incluir as telas visitadas, os recursos usados e se operações opcionais deram certo. Nunca inclui o conteúdo do seu diário nem nada que você escreva.',
  'onboarding.auditTheAnalyticsCodeOnGithub':
    'Conferir o código de estatísticas no GitHub',
  'onboarding.neverCollected': 'Nunca coletamos',
  'onboarding.yourJournalTextTitlesPhotosVoiceMemosTagsName':
    'O texto do seu diário, títulos, fotos, notas de voz, etiquetas, seu nome ou qualquer coisa que você escreva. Sem anúncios, sem venda de dados, sem rastreamento de terceiros.',
  'onboarding.youreAllSetName': 'Tudo pronto, {name}!',
  'onboarding.youreAllSet': 'Tudo pronto!',
  'onboarding.twoLastThingsYouCanTurnOnBothAreOptional':
    'Duas últimas coisas que você pode ativar. As duas são opcionais.',
  'onboarding.appIconAppearsAfterLeaving':
    'O novo ícone aparece depois que você sair do Tackbok.',
  'onboarding.finish.oneOptionalThing':
    'Uma última coisa que você pode ativar. É opcional.',
  'onboarding.addExampleEntries': 'Adicionar entradas de exemplo',
  'onboarding.aFewSampleEntriesShowHowPhotosVoiceMemosMoods':
    'Algumas entradas de exemplo mostram como funcionam as fotos, as notas de voz, o humor e as etiquetas. Remova todas quando quiser com um toque.',
  'onboarding.remindMeDaily': 'Lembrar todos os dias',
  'onboarding.aGentleNudgeToWriteNeverYourJournalContent':
    'Um lembrete gentil para escrever. Nunca mostra o conteúdo do seu diário.',
  'onboarding.remindMeAtTime': 'Lembrar às {time}',
  'onboarding.settingThingsUp': 'Preparando tudo…',
  'onboarding.startJournaling': 'Começar a escrever',
  'onboarding.showingExampleEntries': 'Mostrando entradas de exemplo',
  'onboarding.removeAll': 'Remover todas',
  'onboarding.hideThisBanner': 'Ocultar este aviso',
  'onboarding.exampleEntriesRemoved': 'Entradas de exemplo removidas',
  'onboarding.failedToRemoveExampleEntries':
    'Não foi possível remover as entradas de exemplo',
  'onboarding.addTodaysEntryHere': 'Adicione aqui a entrada de hoje.',
  'onboarding.pressAndHoldThenDragToMoveTheseButtonsAlong':
    'Toque sem soltar e arraste para mover estes botões pela borda.',
  'onboarding.tapAnEntryToViewOrEditIt': 'Toque em uma entrada para ver ou editar.',
  'onboarding.findMemoriesByTextOrTag': 'Encontre lembranças por texto ou etiqueta.',
  'onboarding.replayOnboarding': 'Rever a introdução',
  'onboarding.runTheWelcomeSetupAgain': 'Fazer a configuração inicial de novo',
  'onboarding.replayOnboarding2': 'Rever a introdução?',
  'onboarding.theWelcomeSetupWillStartAgainYourJournalEntriesAnd':
    'A configuração inicial vai começar de novo. Suas entradas do diário e suas configurações serão mantidas.',
  'onboarding.replay': 'Rever',

  // Onboarding sample entries (seeded content)
  sample_entry_welcome_title: 'Boas-vindas ao Tackbok 👋',
  sample_entry_welcome_body:
    'Este é seu diário de gratidão, um lugar para os bons momentos. Toque no botão + para escrever uma linha ou uma página inteira, uma vez por dia ou quando quiser. Toque neste cartão para ver a entrada completa.',
  sample_entry_photos_title: 'Pequenos momentos',
  sample_entry_photos_body:
    'Você pode anexar fotos a uma lembrança. Toque em uma para ampliar.',
  sample_entry_voice_title: 'Com minhas próprias palavras',
  sample_entry_voice_body:
    'Às vezes é mais fácil dizer em voz alta. Toque em reproduzir para ouvir uma nota de voz curta.',
  sample_entry_tags_body:
    'Esta entrada responde a uma das sugestões de escrita e tem duas etiquetas. Use a pesquisa no topo e filtre por etiqueta para encontrá-la de novo.',

  // Insights
  'insights.insights': 'Estatísticas',
  'insights.overview': 'Visão geral',
  'insights.gratitudeScore': 'Pontuação de gratidão',
  'insights.currentStreak': 'Sequência atual',
  'insights.longestStreak': 'Maior sequência',
  'insights.daysJournaled': 'Dias com entradas',
  'insights.consistency': 'Constância',
  'insights.entries': 'Entradas',
  'insights.less': 'Menos',
  'insights.more': 'Mais',
  'insights.yourHappiestDayIsWeekday': 'Seu dia mais feliz: {weekday}',
  'insights.moodOverTime': 'Humor ao longo do tempo',
  'insights.writingHabits': 'Hábitos de escrita',
  'insights.morning': 'Manhã',
  'insights.afternoon': 'Tarde',
  'insights.evening': 'Fim do dia',
  'insights.night': 'Noite',
  'insights.youreAMorningWriter': 'Você escreve mais de manhã',
  'insights.youreAnAfternoonWriter': 'Você escreve mais à tarde',
  'insights.youreAnEveningWriter': 'Você escreve mais no fim do dia',
  'insights.youreANightWriter': 'Você escreve mais à noite',
  'insights.entriesPerMonth': 'Entradas por mês',
  'insights.topTags': 'Etiquetas mais usadas',
  'insights.totals': 'Totais',
  'insights.words': 'Palavras',
  'insights.characters': 'Caracteres',
  'insights.photos': 'Fotos',
  'insights.voiceMemos': 'Notas de voz',
  'insights.yourMemories': 'Suas lembranças',
  'insights.onThisDay': 'Neste dia',
  'insights.oneYearAgoToday': 'Há um ano, neste dia',
  'insights.oneMonthAgoToday': 'Há um mês, neste dia',
  'insights.countYearsAgoToday': 'Há {count} anos, neste dia',
  'insights.aMomentFromThisDay': 'Um momento deste dia',
  'insights.noInsightsYet': 'Ainda não há estatísticas',
  'insights.writeAFewEntriesAndYourStatsWillShowUp':
    'Escreva algumas entradas, e suas estatísticas vão aparecer aqui.',

  // Sharing and achievements
  'sharing.shareYourGratitude': 'Compartilhe sua gratidão',
  'sharing.iWasGratefulFor': 'Senti gratidão por',
  'sharing.shareImage': 'Compartilhar imagem',
  'sharing.shareEntry': 'Compartilhar entrada',
  'sharing.includeMood': 'Incluir humor',
  'sharing.moodIsHiddenUnlessYouIncludeIt':
    'O humor fica oculto, a menos que você o inclua',
  'sharing.includePhotos': 'Incluir fotos',
  'sharing.upToTheFirstFivePhotosWillBeShared':
    'Até as cinco primeiras fotos serão compartilhadas',
  'sharing.chooseAStyle': 'Escolha um estilo',
  'sharing.sharingIsNotAvailableOnThisDevice':
    'Não é possível compartilhar neste dispositivo',
  'sharing.couldNotShareImagePleaseTryAgain':
    'Não foi possível compartilhar a imagem. Tente de novo.',
  'sharing.shareVoiceNote': 'Compartilhar nota de voz',
  'sharing.couldNotShareVoiceNotePleaseTryAgain':
    'Não foi possível compartilhar a nota de voz. Tente de novo.',
  'sharing.saveImage': 'Salvar imagem',
  'sharing.saveVoiceNote': 'Salvar nota de voz',
  'sharing.couldNotSavePleaseTryAgain': 'Não foi possível salvar. Tente de novo.',
  'sharing.saved': 'Salvo',
  'sharing.themeTheme': 'Tema {theme}',
  'sharing.themeThemeSelected': 'Tema {theme}, selecionado',
  'sharing.dayOneComplete': 'Primeiro dia concluído!',
  'sharing.aBeautifulBeginningKeepNoticingTheGood':
    'Um belo começo. Continue reparando no que é bom.',
  'sharing.countDaysOfGratitude': '{count} dias de gratidão!',
  'sharing.congratulationsOnMakingGratitudePartOfYourJourney':
    'Parabéns por fazer da gratidão parte do seu caminho.',
  'sharing.shareAchievement': 'Compartilhar conquista',
  'sharing.openCountDayAchievement': 'Ver conquista: {count} dias',

  // Date Format Patterns (placeholders: {weekday}, {month}, {day}, {year})
  'dateFormat.timeLabel': '{weekday}, {time}',

  // Cloud Backup & Sync
  'cloud.attentionNeeded': 'Requer atenção',
  'cloud.backUpAndSyncYourJournalWithYourOwnGoogle':
    'Faça backup e sincronize seu diário com seu próprio Google Drive. Ele vai direto do seu telefone para o seu Drive. Quem desenvolve o Tackbok nunca vê seu diário.',
  'cloud.lastUpdatedDateTime': 'Última atualização: {date}, {time}',
  'cloud.beforeYouConnect': 'Antes de conectar',
  'cloud.checkingGoogleDriveForChanges': 'Procurando alterações no Google Drive…',
  'cloud.chooseABackupToMergeWithThisJournalBothSides':
    'Escolha um backup para combinar com este diário. Nada se perde de nenhum dos lados.',
  'cloud.chooseABackupToRestoreOnThisDevice':
    'Escolha um backup para restaurar neste dispositivo.',
  'cloud.chooseWhichCopiesOfYourJournalToRemove':
    'Escolha quais cópias do seu diário remover.',
  'cloud.cloudBackupSync': 'Backup e sincronização na nuvem',
  'cloud.cloudBackupConnected': 'Backup na nuvem conectado',
  'cloud.cloudBackupCouldNotBeUpdated': 'Não foi possível atualizar o backup na nuvem',
  'cloud.cloudBackupDeleted': 'Backup na nuvem apagado',
  'cloud.cloudBackupDeletionReceived': 'Exclusão do backup na nuvem recebida',
  'cloud.cloudBackupNumber': 'Backup na nuvem {number}',
  'cloud.backupsAreEncryptedInTransitAndAtRestByGoogle':
    'Seu backup vai direto deste telefone para uma pasta oculta do Tackbok no seu Google Drive. Ele nunca é enviado a quem desenvolve o Tackbok, e o Tackbok não tem acesso aos seus outros arquivos do Drive. O Google protege esse backup como faz com os outros arquivos da sua conta, mas o backup não tem criptografia de ponta a ponta.',
  'cloud.restoreComplete': 'Restauração concluída',
  'cloud.restoreNeedsAttention': 'A restauração requer atenção',
  'cloud.restorePausedItContinuesWhenTackbokIsOpenAndOnline':
    'Restauração pausada. Ela continua quando o Tackbok estiver aberto e com internet.',
  'cloud.youCanKeepUsingTackbokWhileItRestores':
    'Você pode continuar usando o Tackbok durante a restauração.',
  // While a cloud restore reads and saves the journal; a large one can keep
  // the app busy for a while, so it doesn't promise the app stays usable.
  'cloud.restoreMayTakeAMoment': 'Isso pode levar alguns instantes.',
  'cloud.yourJournalIsReadyDownloadingPhotosAndVoiceNotesProgress':
    'Seu diário está pronto. Fotos e notas de voz neste dispositivo: {downloaded} de {total}.',
  'cloud.photosAndVoiceNotesWaitingForWiFiCount':
    'Fotos e notas de voz aguardando Wi-Fi: {number}',
  'cloud.viewCloudBackup': 'Ver backup na nuvem',
  'cloud.connectGoogleDrive': 'Conectar o Google Drive',
  'cloud.connecting': 'Conectando…',
  'cloud.createCloudBackup': 'Criar backup na nuvem',
  'cloud.deleteCloudAndLocalJournalData':
    'Apagar os dados do diário na nuvem e no dispositivo',
  'cloud.deleteCloudBackup': 'Apagar backup na nuvem',
  'cloud.deleteCloudBackup2': 'Apagar backup na nuvem?',
  'cloud.deleteJournalEverywhere': 'Apagar o diário em todos os lugares',
  'cloud.deleteJournalEverywhere2': 'Apagar o diário em todos os lugares?',
  'cloud.deleteOrResetData': 'Apagar ou redefinir dados',
  'cloud.deletingJournalEverywhere': 'Apagando o diário em todos os lugares…',
  'cloud.removingTheCloudBackupAndJournalData':
    'Removendo o backup na nuvem e os dados do diário. Se você sair do Tackbok, poderá retomar a exclusão quando voltar.',
  'cloud.disconnect': 'Desconectar',
  'cloud.disconnecting': 'Desconectando…',
  'cloud.disconnectedYourJournalStaysOnThisPhone':
    'Google Drive desconectado. Seu diário continua neste telefone, e seu backup continua no seu Google Drive.',
  'cloud.couldNotDisconnectTryAgain': 'Não foi possível desconectar. Tente de novo.',
  'cloud.pausing': 'Pausando…',
  'cloud.disconnectProvider': 'Desconectar {provider}',
  'cloud.disconnectProviderFromThisDevice': 'Desconectar {provider} deste dispositivo?',
  'cloud.disconnectThenDeleteLocalJournalDataOnly':
    'Desconectar e apagar só os dados do diário neste dispositivo',
  'cloud.editsRemainSafelyQueuedOnThisDevice':
    'As alterações continuam guardadas com segurança na fila deste dispositivo.',
  'cloud.googleDrive': 'Google Drive',
  'cloud.googleDriveAccessIsRequiredTryAgainAndSelectThe':
    'É preciso dar acesso ao Google Drive. Tente de novo e marque a caixa de acesso ao Drive.',
  'cloud.googleDriveConnected': 'Google Drive conectado',
  'cloud.googleDriveConnectionWasNotCompleted':
    'A conexão com o Google Drive não foi concluída',
  'cloud.googleDriveCouldNotBeReachedYourChangesRemainSafely':
    'Não foi possível acessar o Google Drive. Suas alterações continuam seguras na fila.',
  'cloud.photosAndVoiceMemosAreWaitingForWiFiYour':
    'As fotos e notas de voz estão aguardando Wi-Fi. Suas alterações continuam seguras na fila.',
  'cloud.aPhotoOrVoiceNoteOnThisDeviceCouldNotBeRead':
    'Não foi possível ler uma foto ou nota de voz neste dispositivo. Suas alterações continuam seguras na fila.',
  'cloud.googleDriveDisconnectedOnThisDevice':
    'Google Drive desconectado neste dispositivo',
  'cloud.googleDriveIsBusyTryAgainShortly':
    'O Google Drive está ocupado. Tente de novo daqui a pouco.',
  'cloud.googleDriveNeedsToBeReconnected': 'É preciso reconectar o Google Drive.',
  'cloud.googleDriveReconnected': 'Google Drive reconectado',
  'cloud.googleDriveStorageIsFull': 'O armazenamento do Google Drive está cheio.',
  'cloud.googleDriveStatus': 'Google Drive: {status}',
  'cloud.ifGoogleShowsADriveAccessCheckboxSelectItBackup':
    'Se o Google pedir para o Tackbok usar uma pasta própria no seu Drive, permita o acesso para que o backup funcione.',
  'cloud.journalDeletionReceived': 'Exclusão do diário recebida',
  'cloud.photosAndVoiceNotesSyncOnlyOnWiFi':
    'As fotos e notas de voz só são enviadas e baixadas por Wi-Fi. O resto do diário continua com backup pelos dados móveis, a menos que uma nova foto do perfil esteja aguardando Wi-Fi.',
  'cloud.keepLocalDataAndTheCloudCopy': 'Manter os dados locais e a cópia na nuvem',
  'cloud.keepLocalJournalData': 'Manter os dados do diário neste dispositivo',
  'cloud.keepTheCloudCopyAndOtherDevices':
    'Manter a cópia na nuvem e os outros dispositivos',
  'cloud.lastSuccessfulSyncDate': 'Última sincronização bem-sucedida: {date}',
  'cloud.localDataAndTheCloudBackupWillBothRemainOther':
    'Os dados locais e o backup na nuvem serão mantidos. Os outros dispositivos continuam conectados.',
  'cloud.savingYourChangesToGoogleDrive': 'Salvando suas alterações no Google Drive…',
  'cloud.noTackbokBackupFoundInThisGoogleAccount':
    'Nenhum backup do Tackbok encontrado nesta conta do Google',
  'cloud.noInternetConnectionYourChangesRemainSafelyQueued':
    'Sem conexão com a internet. Suas alterações continuam seguras na fila.',
  'cloud.noExistingTackbokBackupWasFoundCreateOneForThis':
    'Nenhum backup do Tackbok foi encontrado. Crie um para este diário.',
  'cloud.optionalCloudBackup': 'Backup opcional na nuvem',
  'cloud.pauseSync': 'Pausar sincronização',
  'cloud.preparingYourChanges': 'Preparando suas alterações…',
  'cloud.restoringYourJournalFromGoogleDrive': 'Restaurando seu diário do Google Drive…',
  'cloud.profile': 'Perfil',
  'cloud.reconnectGoogleDrive': 'Reconectar o Google Drive',
  'cloud.conflicts.title': 'Editado em dois dispositivos',
  'cloud.conflicts.nameChanged':
    'Seu nome foi editado em dois dispositivos. Atual: “{current}”. Outra versão: “{other}”.',
  'cloud.conflicts.nameChangedNoCurrent':
    'Seu nome foi editado em dois dispositivos. Atual: sem nome. Outra versão: “{other}”.',
  'cloud.conflicts.nameRemoved':
    'Seu nome foi editado em dois dispositivos. Atual: “{current}”. Outra versão: sem nome.',
  'cloud.conflicts.useName': 'Usar “{name}”',
  'cloud.conflicts.removeName': 'Ficar sem nome',
  'cloud.conflicts.keepCurrent': 'Manter como está',
  'cloud.conflicts.photoChanged': 'Sua foto do perfil foi trocada em outro dispositivo.',
  'cloud.conflicts.otherPhoto': 'Foto do perfil do outro dispositivo',
  'cloud.conflicts.usePhoto': 'Usar esta foto',
  // Conflicts card: another device removed the profile photo; the button keeps no photo.
  'cloud.conflicts.photoRemoved': 'Sua foto do perfil foi removida em outro dispositivo.',
  'cloud.conflicts.removePhoto': 'Ficar sem foto',
  'cloud.conflicts.entriesEdited':
    '{count} entradas foram editadas em dois dispositivos ao mesmo tempo. As duas versões estão no seu diário.',
  'cloud.conflicts.showThem': 'Mostrar',
  'cloud.conflicts.otherVersionsTitle': 'Outras versões',
  'cloud.conflicts.otherVersionsDescription':
    'Estas entradas foram editadas em dois dispositivos ao mesmo tempo, então as duas versões foram mantidas. Escolha a que quer manter ou mantenha as duas como entradas separadas.',
  'cloud.conflicts.noOtherVersions': 'Nenhuma entrada tem outra versão.',
  // Home notice while name, photo or returned-entry choices are open; opens Cloud backup.
  'cloud.conflicts.homeNotice':
    'Algumas mudanças foram feitas em dois dispositivos ao mesmo tempo. Veja o que foi mantido.',
  // Home notice when only entry conflicts are open; opens Other versions.
  'cloud.conflicts.homeNoticeEntries':
    '{count} entradas foram editadas em dois dispositivos ao mesmo tempo. Nada se perdeu: todas as versões estão no seu diário.',
  'cloud.conflicts.compareVersions': 'Comparar versões',
  // Close button on the Home conflicts notice, and its screen-reader hint.
  'cloud.conflicts.hideNotice': 'Ocultar este aviso',
  'cloud.conflicts.hideNoticeHint':
    'Oculta o aviso em todos os seus dispositivos. Ele volta se houver mais mudanças em dois dispositivos ao mesmo tempo.',
  // Description of the Cloud backup row that opens the Other versions screen.
  'cloud.conflicts.otherVersionsRow': 'Entradas mantidas em duas versões',
  'cloud.conflicts.loadFailed': 'Não foi possível carregar estas opções.',
  'cloud.conflicts.otherVersionsLoadFailed':
    'Não foi possível carregar as outras versões.',
  // Heading of a group on Other versions: an entry and the versions sync kept of it.
  'cloud.conflicts.versionsOf': 'Versões de uma entrada de {date}',
  'cloud.conflicts.original': 'Original',
  // Button under one version on Other versions; keeps it instead of the other versions.
  'cloud.conflicts.keepThisOne': 'Manter esta',
  // Screen reader label of "Keep this one" under the original.
  'cloud.conflicts.keepOriginal': 'Manter a original',
  // Screen reader label of "Keep this one" under another version.
  'cloud.conflicts.keepOtherVersion': 'Manter esta outra versão',
  'cloud.conflicts.keepThisOneTitle': 'Manter esta versão?',
  'cloud.conflicts.keepThisOneMessage':
    'Esta versão será mantida em todos os seus dispositivos, no lugar das outras ({count}).',
  // Confirm button of "Keep this version?" on Other versions.
  'cloud.conflicts.keepConfirm': 'Manter esta versão',
  // Button under another version on Other versions: it becomes a new entry; the entry keeps its shown version.
  'cloud.conflicts.keepBoth': 'Manter as duas',
  // Screen reader hint of "Keep both".
  'cloud.conflicts.keepBothHint':
    'Salva esta versão como uma nova entrada com a mesma data, humor e etiquetas. Os anexos ficam na entrada original.',
  // Shown and announced after "Keep both".
  'cloud.conflicts.keptBoth': 'Salva como uma nova entrada.',
  'cloud.conflicts.attachmentCount': 'Anexos: {count}',
  // Conflicts card: a deleted entry is back because it was edited on another device.
  'cloud.conflicts.entryReturned':
    'Você apagou esta entrada em um dispositivo enquanto ela era editada em outro, então a versão editada foi mantida.',
  // Conflicts card: replaces one row per entry when more than a few came back.
  'cloud.conflicts.entriesReturned':
    '{count} entradas que você apagou em um dispositivo foram editadas em outro, então as versões editadas foram mantidas.',
  'cloud.conflicts.openEntry': 'Abrir entrada',
  'cloud.conflicts.gotIt': 'Entendi',
  // A choice on Other versions or the conflicts card was refused: the versions changed meanwhile.
  'cloud.conflicts.versionsChanged':
    'As versões mudaram enquanto você escolhia, então nada foi salvo. Confira e escolha de novo.',
  // Other versions after the last choice, when no entry has another version left.
  'cloud.conflicts.allDone': 'Tudo pronto. Agora cada entrada tem uma só versão.',
  // Other versions: what differs between the versions of one entry.
  'cloud.conflicts.titleDiffers': 'Título diferente',
  'cloud.conflicts.textDiffers': 'Texto diferente',
  'cloud.conflicts.moodDiffers': 'Humor diferente',
  'cloud.conflicts.dateDiffers': 'Data diferente',
  'cloud.conflicts.timeDiffers': 'Horário diferente',
  'cloud.resetThisDeviceOnly': 'Redefinir o diário só neste dispositivo',
  'cloud.resetThisDeviceOnly2': 'Redefinir o diário só neste dispositivo?',
  'cloud.merge': 'Combinar',
  'cloud.restoreCloudBackup': 'Restaurar backup na nuvem',
  'cloud.restoreFromYourCloudBackup': 'Restaure do seu backup no Google Drive',
  'cloud.restoring': 'Restaurando…',
  'cloud.safelyQueued': 'Na fila, em segurança',
  'cloud.gettingChangesFromYourOtherDevices':
    'Buscando alterações dos seus outros dispositivos…',
  'cloud.setupElapsedSeconds': 'Tempo decorrido: {seconds} s',
  'cloud.setupProgressHelp':
    'O Tackbok está conectando este dispositivo e começando a primeira sincronização. Backups grandes, fotos e notas de voz podem demorar mais.',
  'cloud.setupTakingLonger':
    'Está demorando mais que o normal. Verifique sua conexão com a internet. Se você sair do Tackbok, ele continua de onde parou.',
  'cloud.settingUpCloudSync': 'Configurando a sincronização na nuvem…',
  'cloud.downloadingPhotosAndVoiceNotes': 'Baixando fotos e notas de voz…',
  'cloud.syncCompleted': 'Sincronização concluída',
  'cloud.syncNow': 'Sincronizar agora',
  'cloud.resumeSyncToSyncNow': 'Retome a sincronização para sincronizar agora.',
  'cloud.fixTheProblemAboveToSyncNow': 'Resolva o problema acima para sincronizar agora.',
  'cloud.syncPaused': 'Sincronização pausada',
  'cloud.syncResumed': 'Sincronização retomada',
  'cloud.syncIsFasterWithTackbokOpen':
    'É mais rápido com o Tackbok aberto. Se você sair, ele continua de onde parou.',
  'cloud.progress.combiningChanges': 'Combinando alterações…',
  'cloud.progress.checkingDownload': 'Verificando o download…',
  'cloud.progress.confirmingUpload': 'Confirmando o envio…',
  'cloud.progress.checkingPhotosAndVoiceNotes':
    'Verificando as fotos e notas de voz enviadas…',
  'cloud.progress.uploadingPhotosAndVoiceNotes': 'Enviando fotos e notas de voz…',
  'cloud.progress.devicesChecked': 'Dispositivos verificados: {done} de {count}',
  'cloud.progress.filesDownloaded': 'Arquivos baixados: {done} de {count}',
  // Items or file sizes done so far, e.g. "3 of 12" or "1.2 MB of 4.8 MB".
  'cloud.progress.doneOfTotal': '{done} de {total}',
  // Photos and voice notes done, then their sizes: "3 of 12 (8.4 MB of 31 MB)".
  'cloud.progress.doneOfTotalWithAmount':
    '{done} de {total} ({doneAmount} de {totalAmount})',
  'cloud.progress.stepOfTotal': 'Etapa {step} de {total}',
  // {timeLeft} is cloud.progress.aboutMinutesLeft or cloud.progress.lessThanAMinuteLeft.
  'cloud.progress.stepOfTotalWithTimeLeft': 'Etapa {step} de {total} · {timeLeft}',
  // Estimated time left in the current step; follows the step after " · ".
  'cloud.progress.aboutMinutesLeft': 'faltam cerca de {minutes} min',
  'cloud.progress.lessThanAMinuteLeft': 'falta menos de um minuto',
  'cloud.progress.rateLimitedRetryingInSeconds':
    'O Google pediu para irmos mais devagar. Tentando de novo em {seconds} s',
  'cloud.progress.connectionProblemRetryingInSeconds':
    'Problema de conexão. Tentando de novo em {seconds} s',
  'cloud.progress.waitingForInternet': 'Aguardando a internet…',
  'cloud.progress.waitingForWifi':
    'Aguardando Wi-Fi para sincronizar fotos e notas de voz',
  'cloud.syncMediaOnWiFiOnly': 'Sincronizar fotos e notas de voz só no Wi-Fi',
  'cloud.syncing': 'Sincronizando…',
  'cloud.theCloudCopyAndThisDevicesJournalWillBePermanently':
    'A cópia na nuvem e o diário deste dispositivo serão apagados para sempre. Os outros dispositivos vão apagar o diário local deles quando sincronizarem.',
  'cloud.theCloudCopyWillBePermanentlyDeletedAfterVerificationLocal':
    'A cópia na nuvem será apagada para sempre após a verificação. Os dados do diário neste dispositivo serão mantidos.',
  'cloud.thisCloudBackupWasDeletedLocalJournalDataRemainsOn':
    'Este backup na nuvem foi apagado. Os dados do diário continuam neste dispositivo.',
  'cloud.thisCloudBackupContainsDataTackbokCannotRead':
    'Este backup na nuvem contém dados que o Tackbok não consegue ler.',
  'cloud.finishDeletingThisJournal': 'Terminar de apagar este diário?',
  'cloud.cloudDeletionIsAlreadyRecordedEraseTheRemainingJournalData':
    'A exclusão na nuvem já foi confirmada. Apague os dados do diário que ainda restam neste dispositivo.',
  'cloud.finishDeletion': 'Terminar exclusão',
  'cloud.yourGoogleEmailIsStoredSecurelyOnThisDeviceTo':
    'Seu e-mail do Google fica guardado com segurança neste telefone para mostrar qual conta está conectada e é removido quando você desconecta.',
  'cloud.thisDeviceDisconnectsFirstThenDeletesItsLocalJournalThe':
    'Este dispositivo é desconectado primeiro e depois apaga o diário local. O backup na nuvem e os outros dispositivos continuam como estão.',
  'cloud.thisDeviceWasReset': 'O diário deste dispositivo foi redefinido',
  'cloud.thisJournalWasDeletedEverywhereThisDeviceIsDisconnected':
    'Este diário foi apagado em todos os lugares. Este dispositivo está desconectado.',
  'cloud.upToDate': 'Em dia',
  'cloud.waitingForTheFirstSuccessfulSync': 'Aguardando a primeira sincronização',
  'cloud.youCanLeaveThisScreenSyncingResumesWhenTackbokIs':
    'Você pode sair daqui; a sincronização continua quando o Tackbok estiver ativo.',
  'cloud.yourJournalStaysOnYourDeviceCloudBackupIsOptional':
    'Seu diário fica no seu telefone. O backup opcional vai só para o seu Google Drive.',
  'cloud.countChangesSafelyQueued': '{count} alterações salvas, aguardando sincronização',
  'cloud.countChangesRemaining': 'Faltam {count} alterações',
  'cloud.photosAndVoiceNotesToDownloadCount':
    'Fotos e notas de voz para baixar: {number}',
  'cloud.googleDriveAuthorizationNeedsAttention':
    'O Google Drive precisa que você entre na conta de novo. A sincronização parou.',
  'cloud.thisBackupBelongsToADifferentConnectedGoogleAccount':
    'Este backup pertence a outra conta do Google. A sincronização parou.',
  'cloud.googleDrivePermissionWasNotFullyGranted':
    'O Tackbok não recebeu acesso total ao Google Drive. A sincronização parou.',
  'cloud.theConnectedCloudBackupDoesNotMatchThisJournal':
    'O backup conectado pertence a outro diário. A sincronização parou.',
  'cloud.thisBackupWasCreatedByANewerTackbokVersion':
    'Este backup foi feito por uma versão mais nova do Tackbok. A sincronização parou.',
  'cloud.aCloudSnapshotFailedItsSafetyChecks':
    'Não foi possível ler parte do seu backup no Google Drive. A sincronização parou.',
  'cloud.aDeviceBackupPointsToAMissingSnapshot':
    'Falta parte do seu backup no Google Drive. A sincronização parou.',
  'cloud.anotherPhoneBacksUpAsThisDevice':
    'Outro telefone está fazendo backup como se fosse este dispositivo, por exemplo, depois que um backup do telefone foi restaurado nele. A sincronização parou neste dispositivo. Continue como um novo dispositivo para voltar a sincronizar. Nada do seu diário se perde.',
  'cloud.thisDeviceClockWasFarAhead':
    'A data e a hora deste dispositivo estavam muito adiantadas, então seus outros dispositivos não conseguem receber as alterações dele. Continue como um novo dispositivo para resolver isso. Nada do seu diário se perde.',
  'cloud.continueAsNewDevice': 'Continuar como um novo dispositivo',
  'cloud.continuedAsNewDevice':
    'Este dispositivo agora sincroniza como um novo dispositivo.',
  'cloud.massDeletion.message':
    'Alterações de outro dispositivo apagariam boa parte do seu diário neste dispositivo. Nada foi apagado. Mantenha suas entradas ou, se era essa a intenção, apague-as aqui também.',
  'cloud.massDeletion.keep': 'Manter minhas entradas',
  'cloud.massDeletion.apply': 'Apagar aqui também',
  'cloud.massDeletion.applyTitle': 'Apagar estas entradas aqui também?',
  'cloud.massDeletion.applyDescription':
    'As entradas apagadas no seu outro dispositivo também serão apagadas neste. O Tackbok não consegue recuperá-las.',
  'cloud.massDeletion.kept':
    'Suas entradas foram mantidas. Elas também voltam nos seus outros dispositivos.',
  'cloud.massDeletion.applied': 'As entradas também foram apagadas aqui.',
  // Another device's journal changes conflict in a way the merge cannot resolve.
  'cloud.changesFromAnotherDeviceCouldNotBeCombined':
    'O Tackbok não conseguiu combinar as alterações de outro dispositivo com as deste. Nada foi alterado neste dispositivo. A sincronização parou. Atualizar o Tackbok nos seus dispositivos pode ajudar. Você pode exportar uma cópia nas Configurações.',
  'cloud.tackbokCouldNotSafelyStageBackupDataOnThisDevice':
    'O Tackbok não conseguiu salvar os dados de sincronização neste dispositivo. Talvez falte espaço. A sincronização parou.',
  'cloud.googleDriveDoesNotHaveEnoughFreeStorage':
    'O armazenamento do seu Google Drive está cheio. A sincronização parou.',
  'cloud.googleDriveDeniedAccessToTheAppBackupFolder':
    'O Google Drive está bloqueando o acesso do Tackbok ao seu backup. A sincronização parou.',
  'cloud.aReferencedPhotoOrVoiceMemoIsUnavailable':
    'Não foi possível encontrar uma foto ou nota de voz. A sincronização parou.',
  'cloud.aLocalPhotoOrVoiceMemoCouldNotBeVerified':
    'Não foi possível ler uma foto ou nota de voz neste dispositivo. A sincronização parou.',
  'cloud.yourJournalIsNotReadyForCloudSyncYet':
    'O Tackbok não conseguiu preparar seu diário para o backup. A sincronização parou.',
  'cloud.thisCloudBackupWasDeletedFromAnotherDevice':
    'Este backup foi apagado. As entradas que já estão neste dispositivo não foram removidas.',
  'cloud.thisJournalWasDeletedEverywhereFromAnotherDevice':
    'Seu diário e o backup dele foram apagados em todos os lugares. Apague os dados deste dispositivo para terminar.',
  'cloud.cloudDeletionStoppedBeforeEveryBackupObjectWasRemoved':
    'A exclusão do seu backup não terminou. Parte dele ainda pode estar no Google Drive. Toque em “Retomar exclusão” para tentar de novo. Se continuar parando, desconecte o Google Drive no Tackbok em todos os seus dispositivos, abra o Google Drive na web e vá em Configurações › Gerenciar apps › Tackbok › Opções › Excluir dados ocultos do app.',
  'cloud.skippedHeads.unreadable':
    'O Tackbok não consegue ler o backup de um ou mais dos seus dispositivos, então as alterações deles não foram incluídas. A sincronização continua com seus outros dispositivos.',
  'cloud.skippedHeads.clockAhead':
    'As alterações de um ou mais dos seus dispositivos estão aguardando porque a data e a hora deles estão muito adiantadas. Nesses dispositivos, ative a data e a hora automáticas e depois abra o Tackbok neles.',
  'cloud.replaceBackup.action': 'Substituir este backup pelo diário deste dispositivo',
  'cloud.replaceBackup.title': 'Substituir este backup?',
  'cloud.replaceBackup.confirm': 'Substituir backup',
  'cloud.replaceBackup.description':
    'Os backups de dispositivos que o Tackbok não consegue ler são removidos do Google Drive, e o diário deste dispositivo é salvo no lugar deles. Os backups legíveis dos seus outros dispositivos são mantidos e combinados como de costume. O que estava só nos backups ilegíveis não poderá ser recuperado.',
  'cloud.replaceBackup.done': 'Os backups ilegíveis foram removidos.',
  'cloud.history.title': 'Histórico de backups',
  'cloud.history.row': 'Exporte ou restaure seu diário como estava em um dia anterior',
  'cloud.history.description':
    'O Google Drive guarda um backup para cada um dos últimos 30 dias. Exporte um como arquivo ZIP ou restaure-o para trazer de volta as entradas como estavam naquele dia.',
  'cloud.history.empty': 'Ainda não há backups anteriores.',
  'cloud.history.loadFailed':
    'Não foi possível carregar o histórico de backups. Verifique sua conexão e tente de novo.',
  'cloud.history.savedAt': 'Salvo às {time}',
  'cloud.history.export': 'Exportar',
  'cloud.history.restore': 'Restaurar',
  'cloud.history.exportLabel': 'Exportar o backup de {date}',
  'cloud.history.restoreLabel': 'Restaurar o backup de {date}',
  'cloud.history.exported': 'Backup exportado',
  'cloud.history.missingMedia':
    'Algumas fotos ou notas de voz deste backup não estão mais guardadas em nenhum lugar, então ficaram de fora.',
  'cloud.history.restoreTitle': 'Restaurar o backup de {date}?',
  'cloud.history.restoreDescription':
    'As entradas deste backup voltam, incluindo as apagadas desde então, e as entradas que você escreveu depois continuam. Em seguida, você escolhe o que acontece com as entradas que estão no backup e no diário atual: mantê-las como estão ou substituí-las pela versão do backup, incluindo fotos e etiquetas. Seu nome e sua foto do perfil só são preenchidos se estiverem vazios. Para guardar uma cópia do seu diário como está agora, exporte-o antes nas Configurações.',
  'cloud.history.gone': 'Este backup não está mais no Google Drive. Escolha outro.',
  'cloud.history.unreadable': 'Não é possível ler este backup. Escolha outro.',
  'cloud.history.failed':
    'Não foi possível preparar este backup. Verifique sua conexão e tente de novo.',
  'cloud.chooseAGoogleAccountToReconnect': 'Escolha uma conta do Google para reconectar',
  'cloud.updateTackbok': 'Atualizar o Tackbok',
  'cloud.manageGoogleDriveStorage': 'Gerenciar armazenamento do Google Drive',
  'cloud.reviewDeletionAndEraseThisDevice':
    'Revisar a exclusão e apagar os dados deste dispositivo',
  'cloud.resumeDeletion': 'Retomar exclusão',
  'cloud.syncAgain': 'Sincronizar de novo',
  'cloud.disconnectAndSetUpAgain': 'Desconectar e configurar de novo',
  'cloud.openSettingsToExport': 'Abrir Configurações para exportar',
  'cloud.openDeviceSettings': 'Abrir configurações do dispositivo',
  'cloud.toKeepACopyUseExportInSettings':
    'Para guardar uma cópia do seu diário, toque em {action} em {section}.',
  'cloud.backupFoundButCouldNotBeRead':
    'O Tackbok encontrou um backup nesta conta do Google, mas não conseguiu lê-lo. Atualizar o Tackbok pode ajudar.',
  'cloud.backupFoundButCouldNotBeReadCreateNew':
    'O Tackbok encontrou um backup nesta conta do Google, mas não conseguiu lê-lo. Atualizar o Tackbok pode ajudar. Você também pode criar um novo backup para este diário.',
  'cloud.someBackupsInThisAccountCouldNotBeRead':
    'Não foi possível ler alguns backups desta conta. Atualizar o Tackbok pode ajudar.',
  /** Restore picker and Backup history: a backup a newer Tackbok made that this version can't use. */
  'cloud.updateToUseThisBackup': 'Atualize o Tackbok para usar este backup.',
  'cloud.cloudDeletionCompleted': 'Exclusão na nuvem concluída',
  'cloud.cloudBackupRetryCompleted': 'Nova tentativa de backup na nuvem concluída',
  'cloud.cloudSyncCouldNotFinishYourChangesRemainSafelyQueued':
    'Não foi possível concluir a sincronização na nuvem. Suas alterações continuam seguras na fila.',
  'cloud.googleDriveRejectedABackupRequestUpdateTackbokAndRetry':
    'O Google Drive não aceitou uma solicitação do Tackbok. Atualizar o Tackbok pode ajudar. A sincronização parou.',
  'time.hours': 'Horas',
  'time.minutes': 'Minutos',
  'common.databaseUpdateFailed':
    'Não foi possível atualizar o banco de dados do diário: {message}',
} satisfies Translations;
