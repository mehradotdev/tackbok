import type { Translations } from '../types';

export const fr = {
  'greeting.welcomeBack': 'Te revoilà',
  'greeting.goodMorning': 'Bonjour',
  'greeting.goodAfternoon': 'Bon après-midi',
  'greeting.goodEvening': 'Bonsoir',
  'greeting.goodNight': 'Bonne nuit',
  'greeting.happySunday': 'Bon dimanche',
  'greeting.happyMonday': 'Bon lundi',
  'greeting.happyTuesday': 'Bon mardi',
  'greeting.happyWednesday': 'Bon mercredi',
  'greeting.happyThursday': 'Bon jeudi',
  'greeting.happyFriday': 'Bon vendredi',
  'greeting.happySaturday': 'Bon samedi',
  'greeting.withName': '{greeting}, {name}',
  'greeting.christmasEve': 'Joyeux réveillon de Noël',
  'greeting.merryChristmas': 'Joyeux Noël',
  'greeting.newYearsEve': 'Bon réveillon du Nouvel An',
  'greeting.happyNewYear': 'Bonne année',

  'common.tackbok': 'Tackbok',
  'common.cancel': 'Annuler',
  'common.done': 'Terminé',
  'common.save': 'Enregistrer',
  'common.back': 'Retour',
  'common.create': 'Créer',
  'common.discard': 'Abandonner',
  'common.delete': 'Supprimer',
  'common.remove': 'Retirer',
  'common.close': 'Fermer',
  'common.play': 'Lire',
  'common.pause': 'Pause',
  'common.settings': 'Réglages',
  'common.notNow': 'Pas maintenant',
  'common.continue': 'Continuer',
  'common.new': 'Nouveau',
  'common.shareFeedback': 'Donner ton avis',
  'common.contactUs': 'Nous contacter',
  'common.unknownError': 'Erreur inconnue',
  'common.retry': 'Réessayer',

  'search.searchGratitudeLogs': 'Rechercher des entrées…',
  'search.search': 'Rechercher',
  'search.startTypingToSearchYourGratitudeLogs': 'Tape pour rechercher dans tes entrées',
  'search.searchFailed': 'Échec de la recherche',
  'search.noResults': 'Aucun résultat',

  'gratitude.whatAreYouGratefulForToday':
    'Qu’est-ce qui t’inspire de la gratitude aujourd’hui ?',
  'gratitude.whatWereYouGratefulForYesterday':
    'Qu’est-ce qui t’a inspiré de la gratitude hier ?',
  'gratitude.whatAreYouGratefulFor': 'Qu’est-ce qui t’inspire de la gratitude ?',
  'gratitude.failedToLoadEntries': 'Impossible de charger les entrées',
  'gratitude.writeNow': 'Écrire maintenant',
  'gratitude.pickADate': 'Choisir une date',
  'gratitude.playWithPet': 'Jouer avec l’animal',
  'gratitude.collapseGratitudeActions': 'Réduire les actions de gratitude',
  'gratitude.expandGratitudeActions': 'Développer les actions de gratitude',

  'dateEntries.loading': 'Chargement…',
  'dateEntries.noEntriesForThisDate': 'Aucune entrée à cette date',
  'dateEntries.createEntry': 'Créer une entrée',
  'dateEntries.somethingWentWrongCreatingNewEntry':
    'Une erreur s’est produite. Création d’une nouvelle entrée.',

  'entry.otherVersion': 'Autre version',
  'entry.otherVersionBanner': 'Cette entrée a une autre version.',
  'entry.compareVersions': 'Comparer',
  'entry.compareVersionsHint': 'Ouvre Autres versions en commençant par cette entrée.',
  'entry.editEntry': 'Modifier l’entrée',
  'entry.deleteEntryLabel': 'Supprimer l’entrée',
  'entry.deleteEntry': 'Supprimer l’entrée ?',
  'entry.thisEntryWillBePermanentlyDeleted':
    'Cette entrée sera définitivement supprimée.',
  'entry.entryNotFound': 'Entrée introuvable',
  'entry.leaveWithoutSaving': 'Quitter sans enregistrer ?',
  'entry.discardChanges.message':
    'Tes modifications n’ont pas été enregistrées. Continuer à modifier ou abandonner les modifications ?',
  'entry.keepEditing': 'Continuer à modifier',

  'entry.pickAnyDate': 'Choisir n’importe quelle date',
  'entry.mood': 'Humeur',
  'entry.photo': 'Photo',
  'entry.addPhoto': 'Ajouter une photo',
  'entry.takePhoto': 'Prendre une photo',
  'entry.chooseFromLibrary': 'Choisir dans la photothèque',
  'entry.pasteFromClipboard': 'Coller depuis le presse-papiers',
  'entry.clipboardHasNoImage': 'Aucune image dans le presse-papiers',
  'entry.clipboardImageInvalid': 'Impossible d’ajouter l’image du presse-papiers',
  'entry.receivedImageInvalid': 'Impossible d’ajouter cette image',
  'entry.receivedImageTooLarge': 'Cette image est trop volumineuse pour être ajoutée',
  'entry.maximumCountPhotosPerEntry': '{count} photos maximum par entrée',
  'entry.maximumCountVoiceMemosPerEntry': '{count} notes vocales maximum par entrée',
  'entry.cameraAccessRequired': 'Accès à l’appareil photo requis',
  'entry.photoLibraryAccessRequired': 'Accès à la photothèque requis',
  'entry.pleaseEnableCameraAccessInYourDeviceSettingsToTake':
    'Autorise l’accès à l’appareil photo dans les réglages de ton appareil pour prendre des photos.',
  'entry.pleaseEnablePhotoLibraryAccessInYourDeviceSettingsTo':
    'Autorise l’accès à la photothèque dans les réglages de ton appareil pour choisir des photos.',
  'entry.openSettings': 'Ouvrir les réglages',
  'entry.voice': 'Voix',
  'entry.microphoneAccessRequired': 'Accès au micro requis',
  'entry.pleaseEnableMicrophoneAccessInYourDeviceSettingsToRecord':
    'Autorise l’accès au micro dans les réglages de ton appareil pour enregistrer des notes vocales.',
  'entry.recordVoiceNote': 'Enregistrer une note vocale',
  'entry.tapTheButtonBelowWhenReady': 'Touche le bouton ci-dessous pour commencer.',
  'entry.startRecording': 'Démarrer l’enregistrement',
  'entry.recordingVoiceNote': 'Enregistrement de la note vocale…',
  'entry.stopRecording': 'Arrêter l’enregistrement',
  'entry.voiceNoteRecorded': 'Note vocale enregistrée',
  'entry.tapOnThePlayButtonToListen': 'Touche Lire pour écouter.',
  'entry.saveRecording': 'Garder l’enregistrement',
  'entry.discardRecording': 'Supprimer l’enregistrement',
  'entry.voiceNotesSaveAutomaticallyAt3000':
    'Les notes vocales sont enregistrées automatiquement au bout de 30 minutes.',
  'entry.titleOptional': 'Titre (facultatif)',
  'entry.usePrompt': 'Utiliser une suggestion',
  'entry.newPrompt': 'Nouvelle suggestion',
  'entry.addPrompt': 'Ajouter une suggestion',
  'entry.showAll': 'Tout afficher',
  'entry.promptText': 'Texte de la suggestion',
  'entry.promptAlreadyExists': 'Cette suggestion existe déjà',
  'entry.promptCreated': 'Suggestion créée',
  'entry.failedToCreatePrompt': 'Impossible de créer la suggestion',
  'entry.promptUpdated': 'Suggestion mise à jour',
  'entry.failedToUpdatePrompt': 'Impossible de mettre à jour la suggestion',
  'entry.promptDeleted': 'Suggestion supprimée',
  'entry.failedToDeletePrompt': 'Impossible de supprimer la suggestion',
  'entry.faith': 'Foi',
  'entry.self': 'Moi',
  'entry.health': 'Santé',
  'entry.friends': 'Amis',
  'entry.family': 'Famille',
  'entry.littleThings': 'Petits bonheurs',
  'entry.createPrompt': 'Créer une suggestion',
  'entry.editPrompt': 'Modifier la suggestion',
  'entry.deletePrompt': 'Supprimer la suggestion',
  'entry.deletePrompt2': 'Supprimer la suggestion ?',
  'entry.areYouSureYouWantToDeleteThisPrompt':
    'Veux-tu vraiment supprimer cette suggestion ?',
  'entry.noPromptsYet': 'Aucune suggestion pour l’instant',
  'entry.createYourFirstPrompt': 'Crée ta première suggestion',

  prompt_faith_1: 'Quel est ton plus ancien souvenir de la présence de Dieu ?',
  prompt_faith_2: 'Où as-tu vu la grâce à l’œuvre dans ta vie récemment ?',
  prompt_faith_3: 'Quelle prière t’a donné de la force dans un moment difficile ?',
  prompt_faith_4: 'Comment ta foi a-t-elle changé ta façon de voir les difficultés ?',
  prompt_faith_5: 'Quelle pratique ou habitude spirituelle t’apporte le plus de paix ?',
  prompt_faith_6:
    'Raconte un moment où tu as clairement senti qu’une puissance supérieure te guidait.',
  prompt_faith_7: 'Quel enseignement ou quelle citation inspire ton quotidien ?',
  prompt_faith_8:
    'Comment trouves-tu un lien spirituel au milieu d’une semaine chargée ?',
  prompt_faith_9:
    'Repense à un moment où ta foi t’a apporté du réconfort face à l’incertitude.',

  prompt_self_1: 'De quoi as-tu davantage besoin dans ta vie ?',
  prompt_self_2: 'Quelle chose difficile as-tu faite malgré tout ?',
  prompt_self_3: 'Que dirais-tu aujourd’hui à l’enfant ou à l’ado que tu étais ?',
  prompt_self_4: 'Quelle réussite récente n’as-tu pas assez célébrée ?',
  prompt_self_5: 'Note trois choses que tu aimes dans ta personnalité.',
  prompt_self_6: 'En quoi une erreur récente t’a-t-elle fait grandir ?',
  prompt_self_7: 'Quelle limite dois-tu poser pour préserver ton énergie ?',
  prompt_self_8: 'Dans quel domaine de ta vie te sens-tu le plus authentique ?',
  prompt_self_9: 'Décris ta journée idéale, du matin au soir.',

  prompt_health_1:
    'Pour quelle partie de ton corps ressens-tu le plus de gratitude aujourd’hui ?',
  prompt_health_2: 'Qu’est-ce que le repos t’a apporté ces derniers temps ?',
  prompt_health_3: 'Quelle habitude saine gardes-tu avec fierté ?',
  prompt_health_4: 'Quel repas nourrissant te fait toujours du bien ?',
  prompt_health_5:
    'Décris une activité physique qui te procure de la joie plutôt qu’une impression de corvée.',
  prompt_health_6:
    'Comment ton corps te signale-t-il qu’il a besoin de ralentir ou de se reposer ?',
  prompt_health_7: 'Que fais-tu aujourd’hui pour prendre soin de ton bien-être mental ?',
  prompt_health_8:
    'Raconte une fois où tu as surmonté une difficulté physique ou une blessure.',
  prompt_health_9:
    'Quel petit changement pourrais-tu faire pour améliorer la qualité de ton sommeil ?',

  prompt_friends_1: 'Quelle amitié a rendu ta vie plus légère récemment ?',
  prompt_friends_2: 'Quel souvenir entre amis te fait encore sourire ?',
  prompt_friends_3: 'Qui as-tu envie d’encourager cette semaine ?',
  prompt_friends_4:
    'Quelle qualité apprécies-tu le plus dans tes amitiés les plus proches ?',
  prompt_friends_5: 'Parle d’une amitié qui t’a fait voir les choses autrement.',
  prompt_friends_6:
    'Comment préfères-tu montrer ta reconnaissance et ton affection à tes amis ?',
  prompt_friends_7:
    'À qui, parmi tes amis, n’as-tu pas parlé depuis un moment, et que lui dirais-tu ?',
  prompt_friends_8: 'Décris une aventure amusante ou inattendue vécue entre amis.',
  prompt_friends_9: 'Quelle leçon as-tu tirée d’une de tes amitiés ?',

  prompt_family_1: 'Pour quelle tradition familiale ressens-tu de la gratitude ?',
  prompt_family_2: 'Qui, dans ta famille, t’a appris quelque chose de durable ?',
  prompt_family_3: 'Quel petit moment en famille veux-tu garder en mémoire ?',
  prompt_family_4: 'Quelle histoire de ta famille trouves-tu inspirante ?',
  prompt_family_5:
    'Comment ta relation avec un membre de ta famille a-t-elle évolué avec le temps ?',
  prompt_family_6: 'Parle d’un savoir-faire ou d’une recette transmis dans ta famille.',
  prompt_family_7:
    'Quel trait de caractère partages-tu avec un parent, un frère ou une sœur ?',
  prompt_family_8:
    'Décris un souvenir d’enfance qui te remplit encore d’une immense joie.',
  prompt_family_9:
    'Comment les membres de ta famille se soutiennent-ils dans les moments difficiles ?',

  prompt_littleThings_1: 'Qu’est-ce qui t’a fait sourire aujourd’hui ?',
  prompt_littleThings_2: 'Quel petit moment t’a fait t’arrêter un instant aujourd’hui ?',
  prompt_littleThings_3: 'Quel petit confort du quotidien te manquerait le plus ?',
  prompt_littleThings_4:
    'Décris un petit détail du quotidien autour de toi que tu trouves beau.',
  prompt_littleThings_5: 'Quel est ton son préféré au réveil, le matin ?',
  prompt_littleThings_6:
    'Parle d’un plaisir simple que tu attends avec impatience chaque jour.',
  prompt_littleThings_7:
    'Quel a été le meilleur moment de ta routine du matin aujourd’hui ?',
  prompt_littleThings_8:
    'Décris une brève rencontre avec une personne inconnue qui t’a apporté de la joie.',
  prompt_littleThings_9: 'Quel objet bon marché apporte beaucoup à ta vie ?',

  'worksheet.whatIAmGratefulForToday': 'Ce qui m’inspire de la gratitude aujourd’hui…',
  'worksheet.myAffirmationForToday': 'Mon affirmation du jour…',
  'worksheet.oneLittleThingThatMadeMeSmileRecently':
    'Une petite chose qui m’a fait sourire récemment…',

  'mood.amazing': 'Super',
  'mood.happy': 'Bien',
  'mood.okay': 'Ça va',
  'mood.sad': 'Triste',
  'mood.awful': 'Très mal',
  'mood.howAreYouFeeling': 'Comment te sens-tu ?',
  'mood.feelingAmazing': 'Humeur : super',
  'mood.feelingHappy': 'Humeur : bien',
  'mood.feelingOkay': 'Humeur : ça va',
  'mood.feelingSad': 'Humeur : triste',
  'mood.feelingAwful': 'Humeur : très mal',
  'mood.entrySavedSuccessfully': 'Entrée enregistrée',
  'mood.failedToSaveEntry': 'Impossible d’enregistrer l’entrée',
  'mood.failedToSaveVoiceMemo': 'Impossible d’enregistrer la note vocale',
  'mood.failedToAddPhotos': 'Impossible d’ajouter les photos',
  'mood.failedToDeleteEntry': 'Impossible de supprimer l’entrée',
  'mood.tagAlreadyExists': 'Cette étiquette existe déjà',
  'mood.tagCreated': 'Étiquette créée',
  'mood.failedToCreateTag': 'Impossible de créer l’étiquette',
  'mood.tagUpdated': 'Étiquette mise à jour',
  'mood.failedToUpdateTag': 'Impossible de mettre à jour l’étiquette',
  'mood.tagDeleted': 'Étiquette supprimée',
  'mood.failedToDeleteTag': 'Impossible de supprimer l’étiquette',

  'tags.tag': 'Étiquette',
  'tags.tagName': 'Nom de l’étiquette',
  'tags.addATag': 'Ajouter une étiquette',
  'tags.createNewTag': 'Créer une étiquette',
  'tags.editTag': 'Modifier l’étiquette',
  'tags.deleteTag': 'Supprimer l’étiquette',
  'tags.areYouSureYouWantToDeleteTheTagTitle':
    'Veux-tu vraiment supprimer l’étiquette « {title} » ?',

  'milestone.daysOfGratitude': 'jours de gratitude',

  'profile.yourName': 'Ton prénom',
  'profile.changePhoto': 'Changer de photo',
  'profile.profilePhoto': 'Photo de profil',
  'profile.wouldYouLikeToUpdateOrRemoveYourProfilePhoto':
    'Veux-tu changer ou retirer ta photo de profil ?',
  'profile.updatePhoto': 'Changer la photo',
  'profile.removePhoto': 'Retirer la photo',

  'settings.language': 'Langue',
  'settings.selectLanguage': 'Choisir la langue',
  'settings.deviceDefault': 'Langue de l’appareil',
  'settings.restartRequired': 'Redémarrage nécessaire',
  'settings.languageChangeRequiresAppRestartProceed':
    'Pour changer de langue, Tackbok doit redémarrer. Continuer ?',

  'notifications.notifications': 'Notifications',
  'notifications.dailyReminder': 'Rappel quotidien',
  'notifications.adjustReminderTime': 'Modifier l’heure du rappel',
  'notifications.failedToUpdateReminder': 'Impossible de mettre à jour le rappel',
  'notifications.notificationPermissionNeeded': 'Autorisation des notifications requise',
  'notifications.toGetDailyRemindersAllowNotificationsForTackbokInYour':
    'Pour recevoir des rappels quotidiens, autorise les notifications de Tackbok dans les réglages de ton appareil.',

  'appearance.appearance': 'Apparence',
  'appearance.theme': 'Thème',
  'appearance.selectATheme': 'Choisir un thème',
  'appearance.newThemes': 'Nouveautés',
  'appearance.moreThemes': 'Autres thèmes',
  'appearance.countThemesAndColorSchemes': '{count} thèmes et palettes de couleurs',
  'appearance.timelineEntryLength': 'Longueur des entrées dans le fil',
  'appearance.numberOfLinesShownInTheTimeline':
    'Nombre de lignes affichées dans le fil. Touche une entrée pour lire le texte en entier.',
  'appearance.timelineAndCalendar': 'Fil et calendrier',
  'appearance.showTimelineBorders': 'Afficher les bordures du fil',
  'appearance.dateStyle': 'Format de la date',
  'appearance.dateIncludesDayOfTheWeek': 'La date inclut le jour de la semaine',
  'appearance.firstDayOfWeek': 'Premier jour de la semaine',
  'appearance.appIcon': 'Icône de l’app',
  'appearance.festiveTouches': 'Touches festives',
  'appearance.festiveTouchesDescription': 'Vœux et suggestions pour les fêtes',
  'appearance.changeAppIconTitle': 'Changer l’icône de l’app ?',
  'appearance.changeAppIconMessage':
    'Tackbok va se fermer pour appliquer la nouvelle icône.',
  'appearance.changeIcon': 'Changer l’icône',
  'festive.promptTitle': 'Envie d’un air de fête ?',
  'festive.promptMessage':
    'Tackbok a une icône et un thème spécial fêtes pour la saison.',
  'festive.takeALook': 'Jeter un œil',
  'festive.switchBackTitle': 'Retrouver ton style habituel ?',
  'festive.switchBackMessage':
    'Reviens au thème et à l’icône que tu avais avant les fêtes.',
  'festive.switchBack': 'Revenir',
  'festive.keepIt': 'Garder',
  'storeUpdate.title': 'Une nouvelle version de Tackbok est disponible',
  'storeUpdate.message':
    'Tackbok {version} est disponible dans la boutique d’applications, avec les dernières corrections et améliorations.',
  'storeUpdate.requiredMessage':
    'Cette version de Tackbok est obsolète. Passe à la version {version} pour que tout continue de fonctionner correctement.',
  'storeUpdate.update': 'Mettre à jour',
  'whatsNew.title': 'Tackbok a été mis à jour',
  'whatsNew.message':
    'Découvre les changements de la version {version} sur tackbok.org (en anglais).',
  'whatsNew.seeWhatsNew': 'Voir les nouveautés',

  'typography.typography': 'Typographie',
  'typography.titleFont': 'Police des titres',
  'typography.chooseAFontForTitlesAndHeadings': 'Choisis une police pour les titres',
  'typography.default': 'Par défaut',
  'typography.themeDefault': 'Du thème',
  'typography.fontSize': 'Taille du texte',
  'typography.adjustTheSizeOfBodyText': 'Ajuste la taille du texte principal',
  'typography.small': 'Petit',
  'typography.large': 'Grand',
  'typography.previewOfTheSelectedFont': 'Aperçu de la police choisie',
  'typography.gratitudeMakesTodayBrighter': 'La gratitude illumine la journée',

  'journaling.journaling': 'Écriture',
  'journaling.editWorksheetTemplate': 'Modifier le modèle de page',
  'journaling.resetToDefault': 'Réinitialiser',
  'journaling.journalingWorksheet': 'Modèle de page',
  'journaling.startWriting': 'Commencer à écrire',
  'journaling.journalFocusAreas': 'Sujets du journal',
  'journaling.pickTheTopicsYouWantToWriteAbout':
    'Choisis les sujets sur lesquels tu veux écrire.',
  'journaling.selectAtLeast2FocusAreas': 'Choisis au moins 2 sujets',
  'journaling.journalPrompts': 'Suggestions d’écriture',
  'journaling.chooseWhichPromptsToShowWhenStartingANewJournal':
    'Choisis les suggestions à afficher quand tu commences une nouvelle entrée.',
  'journaling.off': 'Désactivé',
  'journaling.allPrompts': 'Toutes les suggestions',
  'journaling.myPrompts': 'Mes suggestions',
  'journaling.builtInPrompts': 'Suggestions intégrées',
  'journaling.focusareaSelfDesc':
    'Réfléchis à tes loisirs, tes centres d’intérêt, tes expériences et ta vie en général.',
  'journaling.focusareaLittlethingsDesc':
    'Savoure les petits bonheurs du quotidien, souvent oubliés.',
  'journaling.focusareaHealthDesc':
    'Apprécie tout ce que ton corps t’apporte et tout ce qu’il te permet de faire.',
  'journaling.focusareaFamilyDesc':
    'Apprécie les membres de ta famille et les moments partagés avec eux.',
  'journaling.focusareaFriendsDesc':
    'Chéris les amis qui t’aiment, te soutiennent et te comprennent.',
  'journaling.focusareaFaithDesc':
    'Apprécie ta foi, ta spiritualité et ta paix intérieure.',

  'security.security': 'Sécurité',
  'security.lockAfter': 'Verrouiller après',
  'security.timeAwayFromTheAppBeforeRequiringAnUnlock':
    'Temps passé hors de l’app avant de devoir la déverrouiller.',
  'security.0Seconds': '0 seconde',
  'security.30Seconds': '30 secondes',
  'security.1Minute': '1 minute',
  'security.2Minutes': '2 minutes',
  'security.unlockTackbok': 'Déverrouiller Tackbok',
  'security.lockWithYourDeviceScreenLock':
    'Tackbok peut se verrouiller avec le verrouillage d’écran de ton appareil : biométrie, code PIN, schéma ou code d’accès',
  'security.unlock': 'Déverrouiller',
  'security.appLockUnavailable': 'Verrouillage indisponible',
  'security.setUpAScreenLockPinPatternOrBiometricsIn':
    'Configure d’abord un verrouillage d’écran (code PIN, schéma ou biométrie) dans les réglages de ton appareil.',

  'backup.backupRestore': 'Sauvegarde et restauration',
  'backup.googleDriveBackup': 'Sauvegarde Google Drive',
  'backup.exportAsZip': 'Exporter en ZIP',
  'backup.movingPhonesAndroid':
    'Tu changes de téléphone ? Active la sauvegarde cloud et laisse-la se terminer, ou exporte d’abord un ZIP. Android ne transfère pas ton journal de lui-même.',
  'backup.allOfYourDataInAFormatThatYouCan':
    'Toutes tes données, dans un format qui te permet de les restaurer plus tard dans l’app',
  'backup.importAsZip': 'Importer depuis un ZIP',
  'backup.restoreYourDataFromAZipFile': 'Restaure tes données à partir d’un fichier .zip',
  'backup.importFromGratitudeApp': 'Importer depuis l’app Gratitude',
  'backup.importingFromGratitudeApp': 'Importation depuis l’app Gratitude',
  'backup.importDataFromAGratitudeAppZipBackup':
    'Importe les données d’une sauvegarde .zip de l’app Gratitude',
  'backup.chooseImportMode': 'Choisir le mode d’importation',
  'backup.howShouldThisImportHandleEntriesThatAlreadyExistIn':
    'Que faire des entrées qui existent déjà dans Tackbok ?',
  'backup.skipExistingEntriesRecommended': 'Ignorer les entrées existantes (recommandé)',
  'backup.onlyImportEntriesWithNewNoteIds':
    'Importer seulement les entrées avec de nouveaux identifiants de note',
  'backup.overwriteMatchingEntries': 'Écraser les entrées correspondantes',
  'backup.replaceExistingEntriesWhenNoteIdsMatch':
    'Remplacer les entrées existantes quand les identifiants de note correspondent',
  'backup.importFromPresentlyApp': 'Importer depuis l’app Presently',
  'backup.restoreYourDataFromAPresentlyCsvFile':
    'Restaure tes données à partir d’un fichier .csv de Presently',
  'backup.importFromPresently': 'Importer depuis Presently ?',
  'backup.thisWillImportEntriesFromAPresentlyAppCsvFile':
    'Les entrées d’un fichier CSV de l’app Presently vont être importées. Les doublons seront ignorés.',
  'backup.backupExportedSuccessfully': 'Sauvegarde exportée',
  'backup.exportFailed': 'Échec de l’exportation',
  'backup.preparingBackup': 'Préparation de ta sauvegarde…',
  'backup.nothingToExport': 'Il n’y a encore rien à exporter.',
  'backup.importFailed': 'Échec de l’importation',
  'backup.importDataTooLarge':
    'Cette sauvegarde est trop volumineuse pour être importée.',
  'backup.restoringTackbokBackup': 'Restauration de la sauvegarde Tackbok',
  'backup.loadPresentlyExport': 'Chargement de l’export Presently',
  'backup.importJournalEntries': 'Importation des entrées du journal',
  'backup.openBackupFile': 'Ouverture du fichier de sauvegarde',
  'backup.validateBackupContents': 'Vérification du contenu de la sauvegarde',
  'backup.restoreProfile': 'Restauration du profil',
  'backup.importTagsAndPrompts': 'Importation des étiquettes et des suggestions',
  'backup.restoreEntriesAndMedia': 'Restauration des entrées et des médias',
  'backup.refreshJournalData': 'Actualisation des données du journal',
  'backup.addingTagsAndPromptsBeforeEntriesAreRestored':
    'Ajout des étiquettes et des suggestions avant la restauration des entrées.',
  'backup.processingProcessedOfTotalJournalEntriesAndAttachedMedia':
    'Traitement des entrées du journal et des médias joints : {processed} sur {total}.',
  'backup.noJournalEntriesFoundInThisBackup':
    'Aucune entrée trouvée dans cette sauvegarde.',
  'backup.entriesProcessed': 'Entrées traitées',
  'backup.entriesSkippedDueToErrors': 'Entrées ignorées à cause d’erreurs',
  'backup.pleaseDoNotCloseOrMinimizeTheAppWhileThe':
    'Ne ferme pas l’app et ne la mets pas en arrière-plan pendant l’importation.',
  'backup.tagsAdded': 'Étiquettes ajoutées',
  'backup.promptsAdded': 'Suggestions ajoutées',
  'backup.photosRestored': 'Photos restaurées',
  'backup.voiceMemosRestored': 'Notes vocales restaurées',
  'backup.mediaSkipped': 'Médias ignorés',
  'backup.tackbokBackupRestored': 'Sauvegarde Tackbok restaurée',
  'backup.gratitudeImportComplete': 'Importation Gratitude terminée',
  'backup.presentlyImportComplete': 'Importation Presently terminée',
  'backup.yourJournalDataIsReadyToReviewButSomeItems':
    'Les données de ton journal sont prêtes à être consultées, mais certains éléments n’ont pas pu être restaurés.',
  'backup.yourJournalDataIsReadyToReview':
    'Les données de ton journal sont prêtes à être consultées.',
  'backup.thisImportFinishedWithWarningsSomeItemsCouldNotBe':
    'Cette importation s’est terminée avec des avertissements. Certains éléments n’ont pas pu être restaurés, et tout le reste existait déjà dans Tackbok.',
  'backup.thisImportFinishedButEverythingAlreadyExistedInTackbok':
    'Cette importation est terminée, mais tout existait déjà dans Tackbok.',
  'backup.thisImportFinishedWithWarningsSomeItemsCouldNotBe2':
    'Cette importation s’est terminée avec des avertissements. Certains éléments n’ont pas pu être restaurés.',
  'backup.thisImportFinishedSuccessfully':
    'Cette importation s’est terminée avec succès.',
  'backup.newEntries': 'Nouvelles entrées',
  'backup.updatedEntries': 'Entrées mises à jour',
  'backup.skippedDuplicates': 'Doublons ignorés',
  'backup.import': 'Importer',

  'appInfo.appInformation': 'À propos de l’app',
  'appInfo.faq': 'FAQ',
  'appInfo.shareTackbok': 'Partager Tackbok',
  'appInfo.shareTheAppWithFriendsAndFamily':
    'Tackbok te plaît ? Partage l’app avec tes amis et ta famille',
  'appInfo.practiceGratitudeWithTackbokASimpleFreeAndPrivateGratitude':
    'Pratique la gratitude avec Tackbok, une app de journal de gratitude simple, gratuite et privée',
  'appInfo.supportTackbok': 'Soutenir Tackbok',
  'appInfo.tackbokIsFreeToUseAndThatsNotChangingIf':
    'Tackbok est gratuit, et ça ne changera pas. S’il t’a apporté un peu plus de gratitude au quotidien, tu peux le soutenir, même s’il n’y a rien à débloquer. Tout le monde a la même app.',
  'appInfo.keepingTackbokRunningCurrentlyCostsAboutUs3325Per':
    'Faire fonctionner Tackbok coûte actuellement environ 33,25 $ US par mois, hors taxes, frais et dépassements d’utilisation. Si tu trouves que ça en vaut la peine, même une petite contribution aide à le garder gratuit pour tout le monde.',
  'appInfo.waysToSupport': 'Façons de soutenir',
  'appInfo.free': 'Gratuit',
  'appInfo.smallThanks': 'Petit merci',
  'appInfo.helpsMeFinishWork10MinutesEarlier':
    'M’aide à finir le travail 10 minutes plus tôt',
  'appInfo.heartfeltThanks': 'Merci du fond du cœur',
  'appInfo.helpsPayForHostingAndOnlineServices':
    'Aide à payer l’hébergement et les services en ligne',
  'appInfo.bigThanks': 'Grand merci',
  'appInfo.helpsTestAndReleaseTackbokUpdates':
    'Aide à tester et à publier les mises à jour de Tackbok',
  'appInfo.deepestThanks': 'Merci infiniment',
  'appInfo.helpsCoverOneMonthOfTackboksRunningCostsAndOngoing':
    'Aide à couvrir un mois de frais de fonctionnement et de développement de Tackbok',
  'appInfo.unavailable': 'Indisponible',
  'appInfo.supportOptionsCouldNotBeLoadedPleaseTryAgain':
    'Impossible de charger les options de soutien. Réessaie.',
  'appInfo.youAppearToBeOfflineCheckYourConnectionAndTry':
    'Tu sembles hors ligne. Vérifie ta connexion et réessaie.',
  'appInfo.thePurchaseCouldNotBeCompletedPleaseTryAgain':
    'L’achat n’a pas pu aboutir. Réessaie.',
  'appInfo.paymentSuccessful': 'Paiement réussi',
  'appInfo.thankYou': 'Merci !',
  'appInfo.yourSupportHelpsKeepTackbokFreeAndIndependentItGenuinely':
    'Ton soutien aide Tackbok à rester gratuit et indépendant. Ça compte vraiment beaucoup.',
  'appInfo.thankYouForSupportingTackbokItGenuinelyMeansALot':
    'Merci de soutenir Tackbok. Ça compte vraiment beaucoup.',
  'appInfo.yourPaymentIsPendingTheStoreWillFinishItWhen':
    'Ton paiement est en attente. La boutique le finalisera une fois l’approbation ou le paiement effectué.',
  'appInfo.whereYourSupportHelps': 'À quoi sert ton soutien',
  'support.note.title': 'Ajouter un message (facultatif)',
  'support.note.message': 'Message',
  'support.note.email': 'E-mail, si tu veux une réponse',
  'support.note.emailInvalid':
    'Saisis une adresse e-mail valide ou laisse le champ vide.',
  'appInfo.cloudflareWorkers': 'Cloudflare Workers',
  'appInfo.expoEas': 'Expo EAS',
  'appInfo.appleDeveloperMembership': 'Abonnement Apple Developer',
  'appInfo.tackbokOrgDomain': 'Domaine tackbok.org',
  'appInfo.googlePlayRegistration': 'Inscription à Google Play',
  'appInfo.monthlyBaseline': 'Base mensuelle',
  'appInfo.us5Month': '5 $ US/mois',
  'appInfo.us19Month': '19 $ US/mois',
  'appInfo.us99Year': '99 $ US/an',
  'appInfo.us12Year': '12 $ US/an',
  'appInfo.us25OneTime': '25 $ US, une seule fois',
  'appInfo.aboutUs3325': 'Environ 33,25 $ US',
  'appInfo.rateTackbok': 'Noter Tackbok',
  'appInfo.leaveAnHonestRatingInTheAppStore':
    'Laisse une note honnête dans la boutique d’applications',
  'appInfo.unableToOpenTheStore': 'Impossible d’ouvrir la boutique',
  'appInfo.privacyPolicy': 'Politique de confidentialité',
  'appInfo.termsConditions': 'Conditions d’utilisation',
  'appInfo.analytics': 'Collecte de données d’utilisation',
  'appInfo.analyticsDescription':
    'Partage des données d’utilisation anonymes pour aider à trouver des bugs et à améliorer Tackbok',
  'appInfo.checkForUpdates': 'Rechercher des mises à jour',
  'appInfo.checkingForUpdates': 'Recherche de mises à jour…',
  'appInfo.lastCheckedTime': 'Dernière vérification : {time}',
  'appInfo.never': 'Jamais',
  'appInfo.restart': 'Redémarrer',
  'appInfo.restartToApply': 'Redémarrer pour appliquer',
  'appInfo.updateDownloadedRestartToApplyIt':
    'Mise à jour téléchargée. Redémarre pour l’appliquer.',
  'appInfo.youAlreadyHaveTheLatestVersion': 'Tu as déjà la dernière version',
  'appInfo.unableToUpdate': 'Mise à jour impossible',
  'appInfo.version': 'Numéro de version',

  'dangerZone.dangerZone': 'Zone de danger',
  'dangerZone.deleteAllData': 'Supprimer toutes les données',
  'dangerZone.deleteAllData2': 'Supprimer toutes les données ?',
  'dangerZone.permanentlyDeleteAllYourAppData':
    'Supprime définitivement toutes les données de l’app',
  'dangerZone.thisActionCannotBeUndoneAllYourAppDataWill':
    'Cette action est irréversible. Toutes les données de l’app seront définitivement supprimées.',
  'dangerZone.allDataDeleted': 'Toutes les données ont été supprimées',
  'dangerZone.allDataDeletedButSomeMediaFilesCouldNotBe':
    'Toutes les données ont été supprimées, mais certains fichiers multimédias n’ont pas pu être retirés.',
  'dangerZone.deleteFailed': 'Échec de la suppression',

  'time.selectTime': 'Choisir l’heure',

  'calendar.today': 'Aujourd’hui',
  'calendar.yesterday': 'Hier',
  'calendar.previousMonth': 'Mois précédent',
  'calendar.nextMonth': 'Mois suivant',
  'calendar.selectMonth': 'Choisir le mois',
  'calendar.selectYear': 'Choisir l’année',
  'calendar.random': 'Au hasard',
  'calendar.openARandomEntry': 'Ouvrir une entrée au hasard',
  'calendar.sun': 'Dim.',
  'calendar.mon': 'Lun.',
  'calendar.tue': 'Mar.',
  'calendar.wed': 'Mer.',
  'calendar.thu': 'Jeu.',
  'calendar.fri': 'Ven.',
  'calendar.sat': 'Sam.',
  'calendar.sunday': 'Dimanche',
  'calendar.monday': 'Lundi',
  'calendar.tuesday': 'Mardi',
  'calendar.wednesday': 'Mercredi',
  'calendar.thursday': 'Jeudi',
  'calendar.friday': 'Vendredi',
  'calendar.saturday': 'Samedi',
  'calendar.january': 'Janvier',
  'calendar.february': 'Février',
  'calendar.march': 'Mars',
  'calendar.april': 'Avril',
  'calendar.may': 'Mai',
  'calendar.june': 'Juin',
  'calendar.july': 'Juillet',
  'calendar.august': 'Août',
  'calendar.september': 'Septembre',
  'calendar.october': 'Octobre',
  'calendar.november': 'Novembre',
  'calendar.december': 'Décembre',
  'calendar.jan': 'Janv.',
  'calendar.feb': 'Févr.',
  'calendar.mar': 'Mars',
  'calendar.apr': 'Avr.',
  'calendar.may2': 'Mai',
  'calendar.jun': 'Juin',
  'calendar.jul': 'Juil.',
  'calendar.aug': 'Août',
  'calendar.sep': 'Sept.',
  'calendar.oct': 'Oct.',
  'calendar.nov': 'Nov.',
  'calendar.dec': 'Déc.',

  'onboarding.skip': 'Passer',
  'onboarding.next': 'Suivant',
  'onboarding.stepCurrentOfTotal': 'Étape {current} sur {total}',
  'onboarding.getStarted': 'Commencer',
  'onboarding.alreadyHaveAJournalImportIt':
    'Déjà un journal ? Tu peux le restaurer ou l’importer',
  'onboarding.welcome.version': 'Version {version}',
  'onboarding.aPrivatePlaceForYourGratitudeFreeOfflineYours':
    'Un espace privé pour ta gratitude. Gratuit, hors ligne, rien qu’à toi.',
  'onboarding.importYourJournal': 'Importer ton journal',
  'onboarding.whereIsYourJournalComingFrom': 'D’où vient ton journal ?',
  'onboarding.tackbokBackup': 'Sauvegarde Tackbok',
  'onboarding.gratitudeApp': 'App Gratitude',
  'onboarding.presentlyApp': 'App Presently',
  'onboarding.whatShouldWeCallYou': 'Comment veux-tu qu’on t’appelle ?',
  'onboarding.yourNameIsOnlyUsedToGreetYouInsideThe':
    'Ton prénom sert uniquement à te saluer dans l’app.',
  'onboarding.yourNameOptional': 'Ton prénom (facultatif)',
  'onboarding.staysOnYourDevice': 'Il reste sur ton appareil.',
  'onboarding.makeItYours': 'À ton image',
  'onboarding.pickALookYouCanChangeEverythingLaterInSettings':
    'Choisis un style. Tu pourras tout changer plus tard dans les Réglages.',
  'onboarding.aWalkInTheMorningSun': 'Une promenade au soleil du matin',
  'onboarding.gratefulForQuietStreetsWarmCoffeeAndASkyFull':
    'Merci pour les rues calmes, le café chaud et le ciel plein de couleurs.',
  'onboarding.moreThemes': 'Plus de thèmes…',
  'onboarding.whatDoYouWantToBeMoreGratefulFor': 'Qu’aimerais-tu apprécier davantage ?',
  'onboarding.wellSuggestWritingPromptsFromTheAreasYouPick':
    'Nous te proposerons des suggestions d’écriture sur les sujets choisis.',
  'onboarding.pickAtLeastCount': 'Choisis-en au moins {count}',
  'onboarding.helpImproveTackbok': 'Aider à améliorer Tackbok ?',
  'onboarding.tackbokIsFreeAndOpenSourceAnonymousStatsHelpUs':
    'Tackbok est gratuit et open source. Des statistiques anonymes nous aident à trouver des bugs et à voir quelles fonctionnalités comptent.',
  'onboarding.anonymousUsageStatsOnlyIncludingWhichScreensAndFeaturesGet':
    'Uniquement des statistiques d’utilisation anonymes, comme les écrans et les fonctionnalités utilisés.',
  'onboarding.neverYourJournalContentPhotosVoiceMemosOrAnythingYou':
    'Jamais le contenu de ton journal, tes photos, tes notes vocales ni rien de ce que tu tapes.',
  'onboarding.openSourceTheExactEventListIsPublicInThe':
    'Open source. La liste exacte des événements est publique dans le dépôt.',
  'onboarding.seeExactlyWhatWeCollect': 'Voir exactement ce que nous collectons',
  'onboarding.shareAnonymousStats': 'Partager des stats anonymes',
  'onboarding.noThanks': 'Non merci',
  'onboarding.whatWeCollect': 'Ce que nous collectons',
  'onboarding.withYourPermissionTackbokRecordsLimitedAnonymousUsageInformationThis':
    'Avec ton accord, Tackbok enregistre des informations d’utilisation limitées et anonymes. Elles peuvent inclure les écrans consultés, les fonctionnalités utilisées et la réussite ou non des opérations facultatives. Elles n’incluent jamais le contenu de ton journal ni ce que tu tapes.',
  'onboarding.auditTheAnalyticsCodeOnGithub':
    'Vérifier le code de statistiques sur GitHub',
  'onboarding.neverCollected': 'Jamais collecté',
  'onboarding.yourJournalTextTitlesPhotosVoiceMemosTagsName':
    'Le texte de ton journal, les titres, les photos, les notes vocales, les étiquettes, ton prénom ou tout ce que tu tapes. Pas de pub, pas de vente de données, pas de pistage par des tiers.',
  'onboarding.youreAllSetName': 'Tout est prêt, {name} !',
  'onboarding.youreAllSet': 'Tout est prêt !',
  'onboarding.twoLastThingsYouCanTurnOnBothAreOptional':
    'Deux dernières options, toutes deux facultatives.',
  'onboarding.appIconAppearsAfterLeaving':
    'Ta nouvelle icône apparaîtra quand tu quitteras Tackbok.',
  'onboarding.finish.oneOptionalThing': 'Une dernière option, facultative.',
  'onboarding.addExampleEntries': 'Ajouter des exemples d’entrées',
  'onboarding.aFewSampleEntriesShowHowPhotosVoiceMemosMoods':
    'Quelques exemples d’entrées montrent comment fonctionnent les photos, les notes vocales, les humeurs et les étiquettes. Tu peux les supprimer à tout moment, en un geste.',
  'onboarding.remindMeDaily': 'Me rappeler d’écrire chaque jour',
  'onboarding.aGentleNudgeToWriteNeverYourJournalContent':
    'Un petit rappel pour écrire. Jamais le contenu de ton journal.',
  'onboarding.remindMeAtTime': 'Me rappeler d’écrire à {time}',
  'onboarding.settingThingsUp': 'Préparation…',
  'onboarding.startJournaling': 'Commencer mon journal',
  'onboarding.showingExampleEntries': 'Exemples d’entrées affichés',
  'onboarding.removeAll': 'Tout supprimer',
  'onboarding.hideThisBanner': 'Masquer cette bannière',
  'onboarding.exampleEntriesRemoved': 'Exemples d’entrées supprimés',
  'onboarding.failedToRemoveExampleEntries':
    'Impossible de supprimer les exemples d’entrées',
  'onboarding.addTodaysEntryHere': 'Ajoute l’entrée du jour ici.',
  'onboarding.pressAndHoldThenDragToMoveTheseButtonsAlong':
    'Maintiens le doigt appuyé, puis fais glisser pour déplacer ces boutons le long du bord.',
  'onboarding.tapAnEntryToViewOrEditIt': 'Touche une entrée pour la voir ou la modifier.',
  'onboarding.findMemoriesByTextOrTag':
    'Retrouve tes souvenirs par texte ou par étiquette.',
  'onboarding.replayOnboarding': 'Revoir l’accueil',
  'onboarding.runTheWelcomeSetupAgain': 'Relancer la configuration de bienvenue',
  'onboarding.replayOnboarding2': 'Revoir l’accueil ?',
  'onboarding.theWelcomeSetupWillStartAgainYourJournalEntriesAnd':
    'La configuration de bienvenue va recommencer. Tes entrées et tes réglages sont conservés.',
  'onboarding.replay': 'Revoir',

  sample_entry_welcome_title: 'Bienvenue dans Tackbok 👋',
  sample_entry_welcome_body:
    'Voici ton journal de gratitude, un endroit pour les bons moments. Touche le bouton + pour écrire une ligne ou une page entière, une fois par jour ou quand tu veux. Touche cette carte pour voir l’entrée en entier.',
  sample_entry_photos_title: 'Petits moments',
  sample_entry_photos_body:
    'Tu peux joindre des photos à un souvenir. Touche une photo pour zoomer.',
  sample_entry_voice_title: 'Avec mes propres mots',
  sample_entry_voice_body:
    'Parfois, c’est plus facile de le dire à voix haute. Touche Lire pour écouter une courte note vocale.',
  sample_entry_tags_body:
    'Cette entrée répond à l’une des suggestions d’écriture et porte deux étiquettes. Essaie la recherche en haut et filtre par étiquette pour la retrouver.',

  'insights.insights': 'Statistiques',
  'insights.overview': 'Vue d’ensemble',
  'insights.gratitudeScore': 'Score de gratitude',
  'insights.currentStreak': 'Série en cours',
  'insights.longestStreak': 'Plus longue série',
  'insights.daysJournaled': 'Jours d’écriture',
  'insights.consistency': 'Régularité',
  'insights.entries': 'Entrées',
  'insights.less': 'Moins',
  'insights.more': 'Plus',
  'insights.yourHappiestDayIsWeekday': '{weekday} est ton jour le plus heureux',
  'insights.moodOverTime': 'Humeur au fil du temps',
  'insights.writingHabits': 'Habitudes d’écriture',
  'insights.morning': 'Matin',
  'insights.afternoon': 'Après-midi',
  'insights.evening': 'Soir',
  'insights.night': 'Nuit',
  'insights.youreAMorningWriter': 'Tu écris plutôt le matin',
  'insights.youreAnAfternoonWriter': 'Tu écris plutôt l’après-midi',
  'insights.youreAnEveningWriter': 'Tu écris plutôt le soir',
  'insights.youreANightWriter': 'Tu écris plutôt la nuit',
  'insights.entriesPerMonth': 'Entrées par mois',
  'insights.topTags': 'Étiquettes principales',
  'insights.totals': 'Totaux',
  'insights.words': 'Mots',
  'insights.characters': 'Caractères',
  'insights.photos': 'Photos',
  'insights.voiceMemos': 'Notes vocales',
  'insights.yourMemories': 'Tes souvenirs',
  'insights.onThisDay': 'Ce jour-là',
  'insights.oneYearAgoToday': 'Il y a un an, jour pour jour',
  'insights.oneMonthAgoToday': 'Il y a un mois, jour pour jour',
  'insights.countYearsAgoToday': 'Il y a {count} ans, jour pour jour',
  'insights.aMomentFromThisDay': 'Un moment de ce jour',
  'insights.noInsightsYet': 'Pas encore de statistiques',
  'insights.writeAFewEntriesAndYourStatsWillShowUp':
    'Écris quelques entrées et tes statistiques apparaîtront ici.',

  'sharing.shareYourGratitude': 'Partager ta gratitude',
  'sharing.iWasGratefulFor': 'J’ai éprouvé de la gratitude pour',
  'sharing.shareImage': 'Partager l’image',
  'sharing.shareEntry': 'Partager l’entrée',
  'sharing.includeMood': 'Inclure l’humeur',
  'sharing.moodIsHiddenUnlessYouIncludeIt':
    'L’humeur reste masquée si tu ne l’inclus pas',
  'sharing.includePhotos': 'Inclure les photos',
  'sharing.upToTheFirstFivePhotosWillBeShared':
    'Les cinq premières photos au maximum seront partagées',
  'sharing.chooseAStyle': 'Choisir un style',
  'sharing.sharingIsNotAvailableOnThisDevice':
    'Le partage n’est pas disponible sur cet appareil',
  'sharing.couldNotShareImagePleaseTryAgain': 'Impossible de partager l’image. Réessaie.',
  'sharing.shareVoiceNote': 'Partager la note vocale',
  'sharing.couldNotShareVoiceNotePleaseTryAgain':
    'Impossible de partager la note vocale. Réessaie.',
  'sharing.saveImage': 'Enregistrer l’image',
  'sharing.saveVoiceNote': 'Enregistrer la note vocale',
  'sharing.couldNotSavePleaseTryAgain': 'Impossible d’enregistrer. Réessaie.',
  'sharing.saved': 'Enregistré',
  'sharing.themeTheme': 'Thème {theme}',
  'sharing.themeThemeSelected': 'Thème {theme}, sélectionné',
  'sharing.dayOneComplete': 'Premier jour accompli !',
  'sharing.aBeautifulBeginningKeepNoticingTheGood':
    'Un beau début. Continue à remarquer ce qui est bon.',
  'sharing.countDaysOfGratitude': '{count} jours de gratitude !',
  'sharing.congratulationsOnMakingGratitudePartOfYourJourney':
    'Bravo d’avoir fait une place à la gratitude dans ton parcours.',
  'sharing.shareAchievement': 'Partager la réussite',
  'sharing.openCountDayAchievement': 'Voir la réussite : {count} jours',

  'dateFormat.timeLabel': '{weekday} à {time}',

  'cloud.attentionNeeded': 'Action requise',
  'cloud.backUpAndSyncYourJournalWithYourOwnGoogle':
    'Sauvegarde et synchronise ton journal avec ton propre Google Drive. Il va directement de ton téléphone à ton Drive. Le développeur de Tackbok ne le voit jamais.',
  'cloud.lastUpdatedDateTime': 'Dernière mise à jour : {date}, {time}',
  'cloud.beforeYouConnect': 'Avant de te connecter',
  'cloud.checkingGoogleDriveForChanges': 'Recherche de modifications sur Google Drive…',
  'cloud.chooseABackupToMergeWithThisJournalBothSides':
    'Choisis une sauvegarde à fusionner avec ce journal. Les deux côtés sont conservés.',
  'cloud.chooseABackupToRestoreOnThisDevice':
    'Choisis une sauvegarde à restaurer sur cet appareil.',
  'cloud.chooseWhichCopiesOfYourJournalToRemove':
    'Choisis les copies de ton journal à supprimer.',
  'cloud.cloudBackupSync': 'Sauvegarde cloud et synchronisation',
  'cloud.cloudBackupConnected': 'Sauvegarde cloud connectée',
  'cloud.cloudBackupCouldNotBeUpdated': 'Impossible de mettre à jour la sauvegarde cloud',
  'cloud.cloudBackupDeleted': 'Sauvegarde cloud supprimée',
  'cloud.cloudBackupDeletionReceived': 'Suppression de la sauvegarde cloud reçue',
  'cloud.cloudBackupNumber': 'Sauvegarde cloud {number}',
  'cloud.backupsAreEncryptedInTransitAndAtRestByGoogle':
    'Ta sauvegarde va directement de ce téléphone à un dossier Tackbok caché dans ton Google Drive. Elle n’est jamais envoyée au développeur de Tackbok, et Tackbok ne peut pas voir tes autres fichiers Drive. Google la protège comme tes autres fichiers, mais elle n’est pas chiffrée de bout en bout.',
  'cloud.restoreComplete': 'Restauration terminée',
  'cloud.restoreNeedsAttention': 'La restauration nécessite ton attention',
  'cloud.restorePausedItContinuesWhenTackbokIsOpenAndOnline':
    'Restauration en pause. Elle reprendra quand Tackbok sera ouvert et en ligne.',
  'cloud.youCanKeepUsingTackbokWhileItRestores':
    'Tu peux continuer à utiliser Tackbok pendant la restauration.',
  'cloud.restoreMayTakeAMoment': 'Cela peut prendre un moment.',
  'cloud.yourJournalIsReadyDownloadingPhotosAndVoiceNotesProgress':
    'Ton journal est prêt. Photos et notes vocales sur cet appareil : {downloaded} sur {total}.',
  'cloud.photosAndVoiceNotesWaitingForWiFiCount':
    'Photos et notes vocales en attente du Wi-Fi : {number}',
  'cloud.viewCloudBackup': 'Voir la sauvegarde cloud',
  'cloud.connectGoogleDrive': 'Connecter Google Drive',
  'cloud.connecting': 'Connexion…',
  'cloud.createCloudBackup': 'Créer une sauvegarde cloud',
  'cloud.deleteCloudAndLocalJournalData':
    'Supprimer les données du journal dans le cloud et sur cet appareil',
  'cloud.deleteCloudBackup': 'Supprimer la sauvegarde cloud',
  'cloud.deleteCloudBackup2': 'Supprimer la sauvegarde cloud ?',
  'cloud.deleteJournalEverywhere': 'Supprimer le journal partout',
  'cloud.deleteJournalEverywhere2': 'Supprimer le journal partout ?',
  'cloud.deleteOrResetData': 'Supprimer ou réinitialiser les données',
  'cloud.deletingJournalEverywhere': 'Suppression du journal partout…',
  'cloud.removingTheCloudBackupAndJournalData':
    'Suppression de la sauvegarde cloud et des données du journal. Si tu quittes Tackbok, tu pourras reprendre la suppression à ton retour.',
  'cloud.disconnect': 'Déconnecter',
  'cloud.disconnecting': 'Déconnexion…',
  'cloud.disconnectedYourJournalStaysOnThisPhone':
    'Déconnecté. Ton journal reste sur ce téléphone et ta sauvegarde reste dans ton Google Drive.',
  'cloud.couldNotDisconnectTryAgain': 'Impossible de déconnecter. Réessaie.',
  'cloud.pausing': 'Mise en pause…',
  'cloud.disconnectProvider': 'Déconnecter {provider}',
  'cloud.disconnectProviderFromThisDevice': 'Déconnecter {provider} de cet appareil ?',
  'cloud.disconnectThenDeleteLocalJournalDataOnly':
    'Déconnecter, puis supprimer uniquement les données locales du journal',
  'cloud.editsRemainSafelyQueuedOnThisDevice':
    'Les modifications restent en attente, en sécurité, sur cet appareil.',
  'cloud.googleDrive': 'Google Drive',
  'cloud.googleDriveAccessIsRequiredTryAgainAndSelectThe':
    'L’accès à Google Drive est requis. Réessaie et coche la case d’accès à Drive.',
  'cloud.googleDriveConnected': 'Google Drive connecté',
  'cloud.googleDriveConnectionWasNotCompleted':
    'La connexion à Google Drive n’a pas abouti',
  'cloud.googleDriveCouldNotBeReachedYourChangesRemainSafely':
    'Impossible de joindre Google Drive. Tes modifications restent en attente, en sécurité.',
  'cloud.photosAndVoiceMemosAreWaitingForWiFiYour':
    'Les photos et les notes vocales attendent le Wi-Fi. Tes modifications restent en attente, en sécurité.',
  'cloud.aPhotoOrVoiceNoteOnThisDeviceCouldNotBeRead':
    'Une photo ou une note vocale sur cet appareil n’a pas pu être lue. Tes modifications restent en attente, en sécurité.',
  'cloud.googleDriveDisconnectedOnThisDevice': 'Google Drive déconnecté sur cet appareil',
  'cloud.googleDriveIsBusyTryAgainShortly':
    'Google Drive est occupé. Réessaie dans un instant.',
  'cloud.googleDriveNeedsToBeReconnected': 'Google Drive doit être reconnecté.',
  'cloud.googleDriveReconnected': 'Google Drive reconnecté',
  'cloud.googleDriveStorageIsFull': 'L’espace de stockage Google Drive est plein.',
  'cloud.googleDriveStatus': 'Google Drive — {status}',
  'cloud.ifGoogleShowsADriveAccessCheckboxSelectItBackup':
    'Si Google demande à autoriser Tackbok à utiliser son propre dossier dans ton Drive, accepte pour que la sauvegarde puisse se connecter.',
  'cloud.journalDeletionReceived': 'Suppression du journal reçue',
  'cloud.photosAndVoiceNotesSyncOnlyOnWiFi':
    'Les photos et les notes vocales ne sont envoyées et téléchargées qu’en Wi-Fi. Le reste de ton journal est sauvegardé même sur les données mobiles, sauf si une nouvelle photo de profil attend le Wi-Fi.',
  'cloud.keepLocalDataAndTheCloudCopy': 'Garder les données locales et la copie cloud',
  'cloud.keepLocalJournalData': 'Garder les données locales du journal',
  'cloud.keepTheCloudCopyAndOtherDevices':
    'Garder la copie cloud et les autres appareils',
  'cloud.lastSuccessfulSyncDate': 'Dernière synchronisation réussie : {date}',
  'cloud.localDataAndTheCloudBackupWillBothRemainOther':
    'Les données locales et la sauvegarde cloud seront conservées. Les autres appareils restent connectés.',
  'cloud.savingYourChangesToGoogleDrive':
    'Enregistrement de tes modifications sur Google Drive…',
  'cloud.noTackbokBackupFoundInThisGoogleAccount':
    'Aucune sauvegarde Tackbok trouvée dans ce compte Google',
  'cloud.noInternetConnectionYourChangesRemainSafelyQueued':
    'Pas de connexion Internet. Tes modifications restent en attente, en sécurité.',
  'cloud.noExistingTackbokBackupWasFoundCreateOneForThis':
    'Aucune sauvegarde Tackbok existante n’a été trouvée. Crées-en une pour ce journal.',
  'cloud.optionalCloudBackup': 'Sauvegarde cloud facultative',
  'cloud.pauseSync': 'Suspendre la synchronisation',
  'cloud.preparingYourChanges': 'Préparation de tes modifications…',
  'cloud.restoringYourJournalFromGoogleDrive':
    'Restauration de ton journal depuis Google Drive…',
  'cloud.profile': 'Profil',
  'cloud.reconnectGoogleDrive': 'Reconnecter Google Drive',
  'cloud.conflicts.title': 'Modifié sur deux appareils',
  'cloud.conflicts.nameChanged':
    'Ton prénom a été modifié sur deux appareils. Version actuelle : « {current} ». Autre version : « {other} ».',
  'cloud.conflicts.nameChangedNoCurrent':
    'Ton prénom a été modifié sur deux appareils. Version actuelle : aucun prénom. Autre version : « {other} ».',
  'cloud.conflicts.nameRemoved':
    'Ton prénom a été modifié sur deux appareils. Version actuelle : « {current} ». Autre version : aucun prénom.',
  'cloud.conflicts.useName': 'Utiliser « {name} »',
  'cloud.conflicts.removeName': 'N’utiliser aucun prénom',
  'cloud.conflicts.keepCurrent': 'Garder la version actuelle',
  'cloud.conflicts.photoChanged':
    'Ta photo de profil a été changée sur un autre appareil.',
  'cloud.conflicts.otherPhoto': 'Photo de profil de l’autre appareil',
  'cloud.conflicts.usePhoto': 'Utiliser cette photo',
  'cloud.conflicts.photoRemoved':
    'Ta photo de profil a été retirée sur un autre appareil.',
  'cloud.conflicts.removePhoto': 'N’utiliser aucune photo',
  'cloud.conflicts.entriesEdited':
    '{count} entrées ont été modifiées sur deux appareils en même temps. Les deux versions sont dans ton journal.',
  'cloud.conflicts.showThem': 'Les afficher',
  'cloud.conflicts.otherVersionsTitle': 'Autres versions',
  'cloud.conflicts.otherVersionsDescription':
    'Ces entrées ont été modifiées sur deux appareils en même temps, alors les deux versions ont été conservées. Choisis celle à garder, ou garde les deux comme entrées séparées.',
  'cloud.conflicts.noOtherVersions': 'Aucune entrée n’a d’autre version.',
  'cloud.conflicts.homeNotice':
    'Des modifications ont été faites sur deux appareils en même temps. Regarde ce qui a été conservé.',
  'cloud.conflicts.homeNoticeEntries':
    '{count} entrées ont été modifiées sur deux appareils en même temps. Rien n’a été perdu : toutes les versions sont dans ton journal.',
  'cloud.conflicts.compareVersions': 'Comparer les versions',
  'cloud.conflicts.hideNotice': 'Masquer cet avis',
  'cloud.conflicts.hideNoticeHint':
    'Masque cet avis sur tous tes appareils. Il réapparaît si d’autres modifications sont faites sur deux appareils en même temps.',
  'cloud.conflicts.otherVersionsRow': 'Entrées conservées en deux versions',
  'cloud.conflicts.loadFailed': 'Impossible de charger ces choix.',
  'cloud.conflicts.otherVersionsLoadFailed': 'Impossible de charger les autres versions.',
  'cloud.conflicts.versionsOf': 'Versions d’une entrée du {date}',
  'cloud.conflicts.original': 'Original',
  'cloud.conflicts.keepThisOne': 'Garder celle-ci',
  'cloud.conflicts.keepOriginal': 'Garder l’original',
  'cloud.conflicts.keepOtherVersion': 'Garder cette autre version',
  'cloud.conflicts.keepThisOneTitle': 'Garder cette version ?',
  'cloud.conflicts.keepThisOneMessage':
    'Cette version sera conservée sur tous tes appareils, à la place des autres ({count}).',
  'cloud.conflicts.keepConfirm': 'Garder cette version',
  'cloud.conflicts.keepBoth': 'Garder les deux',
  'cloud.conflicts.keepBothHint':
    'Enregistre cette version comme nouvelle entrée avec la même date, la même humeur et les mêmes étiquettes. Les pièces jointes restent sur l’entrée d’origine.',
  'cloud.conflicts.keptBoth': 'Enregistrée comme nouvelle entrée.',
  'cloud.conflicts.attachmentCount': 'Pièces jointes : {count}',
  'cloud.conflicts.entryReturned':
    'Tu as supprimé cette entrée sur un appareil alors qu’elle avait été modifiée sur un autre, donc la version modifiée a été conservée.',
  'cloud.conflicts.entriesReturned':
    '{count} entrées que tu avais supprimées sur un appareil ont été modifiées sur un autre, donc les versions modifiées ont été conservées.',
  'cloud.conflicts.openEntry': 'Ouvrir l’entrée',
  'cloud.conflicts.gotIt': 'Compris',
  'cloud.conflicts.versionsChanged':
    'Les versions ont changé pendant ton choix, donc rien n’a été enregistré. Vérifie-les et choisis à nouveau.',
  'cloud.conflicts.allDone': 'C’est fait. Chaque entrée n’a plus qu’une version.',
  'cloud.conflicts.titleDiffers': 'Titre différent',
  'cloud.conflicts.textDiffers': 'Texte différent',
  'cloud.conflicts.moodDiffers': 'Humeur différente',
  'cloud.conflicts.dateDiffers': 'Date différente',
  'cloud.conflicts.timeDiffers': 'Heure différente',
  'cloud.resetThisDeviceOnly': 'Réinitialiser cet appareil uniquement',
  'cloud.resetThisDeviceOnly2': 'Réinitialiser cet appareil uniquement ?',
  'cloud.merge': 'Fusionner',
  'cloud.restoreCloudBackup': 'Restaurer la sauvegarde cloud',
  'cloud.restoreFromYourCloudBackup': 'Restaurer depuis ta sauvegarde Google Drive',
  'cloud.restoring': 'Restauration…',
  'cloud.safelyQueued': 'En attente, en sécurité',
  'cloud.gettingChangesFromYourOtherDevices':
    'Récupération des modifications de tes autres appareils…',
  'cloud.setupElapsedSeconds': 'Temps écoulé : {seconds} s',
  'cloud.setupProgressHelp':
    'Tackbok connecte cet appareil et lance la première synchronisation. Les grosses sauvegardes, les photos et les notes vocales peuvent prendre plus de temps.',
  'cloud.setupTakingLonger':
    'Cela prend plus de temps que d’habitude. Vérifie ta connexion Internet. Si tu quittes Tackbok, la synchronisation reprendra là où elle s’est arrêtée.',
  'cloud.settingUpCloudSync': 'Configuration de la synchronisation cloud…',
  'cloud.downloadingPhotosAndVoiceNotes':
    'Téléchargement des photos et des notes vocales…',
  'cloud.syncCompleted': 'Synchronisation terminée',
  'cloud.syncNow': 'Synchroniser',
  'cloud.resumeSyncToSyncNow':
    'Reprends la synchronisation pour synchroniser maintenant.',
  'cloud.fixTheProblemAboveToSyncNow':
    'Règle le problème ci-dessus pour synchroniser maintenant.',
  'cloud.syncPaused': 'Synchronisation en pause',
  'cloud.syncResumed': 'Synchronisation reprise',
  'cloud.syncIsFasterWithTackbokOpen':
    'C’est plus rapide quand Tackbok est ouvert. Si tu le quittes, la synchronisation reprendra là où elle s’est arrêtée.',
  'cloud.progress.combiningChanges': 'Fusion des modifications…',
  'cloud.progress.checkingDownload': 'Vérification du téléchargement…',
  'cloud.progress.confirmingUpload': 'Confirmation de l’envoi…',
  'cloud.progress.checkingPhotosAndVoiceNotes':
    'Vérification des photos et des notes vocales envoyées…',
  'cloud.progress.uploadingPhotosAndVoiceNotes': 'Envoi des photos et des notes vocales…',
  'cloud.progress.devicesChecked': 'Appareils vérifiés : {done} sur {count}',
  'cloud.progress.filesDownloaded': 'Fichiers téléchargés : {done} sur {count}',
  'cloud.progress.doneOfTotal': '{done} sur {total}',
  'cloud.progress.doneOfTotalWithAmount':
    '{done} sur {total} ({doneAmount} sur {totalAmount})',
  'cloud.progress.stepOfTotal': 'Étape {step} sur {total}',
  'cloud.progress.stepOfTotalWithTimeLeft': 'Étape {step} sur {total} · {timeLeft}',
  'cloud.progress.aboutMinutesLeft': 'il reste environ {minutes} min',
  'cloud.progress.lessThanAMinuteLeft': 'il reste moins d’une minute',
  'cloud.progress.rateLimitedRetryingInSeconds':
    'Google nous a demandé de ralentir. Nouvel essai dans {seconds} s',
  'cloud.progress.connectionProblemRetryingInSeconds':
    'Problème de connexion. Nouvel essai dans {seconds} s',
  'cloud.progress.waitingForInternet': 'En attente d’Internet…',
  'cloud.progress.waitingForWifi':
    'En attente du Wi-Fi pour synchroniser les photos et les notes vocales',
  'cloud.syncMediaOnWiFiOnly': 'Synchroniser les médias en Wi-Fi uniquement',
  'cloud.syncing': 'Synchronisation…',
  'cloud.theCloudCopyAndThisDevicesJournalWillBePermanently':
    'La copie cloud et le journal de cet appareil seront définitivement supprimés. Les autres appareils supprimeront leur journal local lors de leur synchronisation.',
  'cloud.theCloudCopyWillBePermanentlyDeletedAfterVerificationLocal':
    'La copie cloud sera définitivement supprimée après vérification. Les données locales du journal sont conservées.',
  'cloud.thisCloudBackupWasDeletedLocalJournalDataRemainsOn':
    'Cette sauvegarde cloud a été supprimée. Les données locales du journal restent sur cet appareil.',
  'cloud.thisCloudBackupContainsDataTackbokCannotRead':
    'Cette sauvegarde cloud contient des données que Tackbok ne peut pas lire.',
  'cloud.finishDeletingThisJournal': 'Terminer la suppression de ce journal ?',
  'cloud.cloudDeletionIsAlreadyRecordedEraseTheRemainingJournalData':
    'La suppression dans le cloud est déjà enregistrée. Efface les données restantes du journal sur cet appareil.',
  'cloud.finishDeletion': 'Terminer la suppression',
  'cloud.yourGoogleEmailIsStoredSecurelyOnThisDeviceTo':
    'Ton adresse e-mail Google reste sur ce téléphone pour indiquer quel compte est connecté. Elle est retirée quand tu te déconnectes.',
  'cloud.thisDeviceDisconnectsFirstThenDeletesItsLocalJournalThe':
    'Cet appareil se déconnecte d’abord, puis supprime son journal local. La sauvegarde cloud et les autres appareils sont conservés.',
  'cloud.thisDeviceWasReset': 'Cet appareil a été réinitialisé',
  'cloud.thisJournalWasDeletedEverywhereThisDeviceIsDisconnected':
    'Ce journal a été supprimé partout. Cet appareil est déconnecté.',
  'cloud.upToDate': 'À jour',
  'cloud.waitingForTheFirstSuccessfulSync':
    'En attente de la première synchronisation réussie',
  'cloud.youCanLeaveThisScreenSyncingResumesWhenTackbokIs':
    'Tu peux quitter cet écran ; la synchronisation reprend quand Tackbok est actif.',
  'cloud.yourJournalStaysOnYourDeviceCloudBackupIsOptional':
    'Ton journal reste sur ton téléphone. La sauvegarde facultative va uniquement dans ton Google Drive.',
  'cloud.countChangesSafelyQueued': '{count} modifications en attente, en sécurité',
  'cloud.countChangesRemaining': '{count} modifications restantes',
  'cloud.photosAndVoiceNotesToDownloadCount':
    'Photos et notes vocales à télécharger : {number}',
  'cloud.googleDriveAuthorizationNeedsAttention':
    'Google Drive te demande de te reconnecter. La synchronisation est arrêtée.',
  'cloud.thisBackupBelongsToADifferentConnectedGoogleAccount':
    'Cette sauvegarde appartient à un autre compte Google. La synchronisation est arrêtée.',
  'cloud.googleDrivePermissionWasNotFullyGranted':
    'Tackbok n’a pas reçu un accès complet à Google Drive. La synchronisation est arrêtée.',
  'cloud.theConnectedCloudBackupDoesNotMatchThisJournal':
    'La sauvegarde connectée appartient à un autre journal. La synchronisation est arrêtée.',
  'cloud.thisBackupWasCreatedByANewerTackbokVersion':
    'Cette sauvegarde a été créée par une version plus récente de Tackbok. La synchronisation est arrêtée.',
  'cloud.aCloudSnapshotFailedItsSafetyChecks':
    'Une partie de ta sauvegarde dans Google Drive n’a pas pu être lue. La synchronisation est arrêtée.',
  'cloud.aDeviceBackupPointsToAMissingSnapshot':
    'Une partie de ta sauvegarde manque dans Google Drive. La synchronisation est arrêtée.',
  'cloud.anotherPhoneBacksUpAsThisDevice':
    'Un autre téléphone fait ses sauvegardes sous l’identité de cet appareil, par exemple après la restauration d’une sauvegarde de téléphone. La synchronisation est arrêtée sur celui-ci. Continue en tant que nouvel appareil pour synchroniser à nouveau. Rien n’est perdu dans ton journal.',
  'cloud.thisDeviceClockWasFarAhead':
    'La date et l’heure de cet appareil étaient réglées loin dans le futur, donc tes autres appareils ne peuvent pas intégrer ses modifications. Continue en tant que nouvel appareil pour corriger cela. Rien n’est perdu dans ton journal.',
  'cloud.continueAsNewDevice': 'Continuer en tant que nouvel appareil',
  'cloud.continuedAsNewDevice':
    'Cet appareil se synchronise maintenant comme un nouvel appareil.',
  'cloud.massDeletion.message':
    'Les modifications d’un autre appareil supprimeraient une grande partie de ton journal sur cet appareil. Rien n’a été supprimé. Garde tes entrées, ou supprime-les ici aussi si c’était bien ton intention.',
  'cloud.massDeletion.keep': 'Garder mes entrées',
  'cloud.massDeletion.apply': 'Les supprimer ici aussi',
  'cloud.massDeletion.applyTitle': 'Supprimer ces entrées ici aussi ?',
  'cloud.massDeletion.applyDescription':
    'Les entrées supprimées sur ton autre appareil seront aussi supprimées sur cet appareil. Tackbok ne pourra pas les récupérer.',
  'cloud.massDeletion.kept':
    'Tes entrées ont été conservées. Elles reviennent aussi sur tes autres appareils.',
  'cloud.massDeletion.applied': 'Les entrées ont aussi été supprimées ici.',
  'cloud.changesFromAnotherDeviceCouldNotBeCombined':
    'Tackbok n’a pas pu fusionner les modifications d’un autre appareil avec celui-ci. Rien n’a été changé sur cet appareil. La synchronisation est arrêtée. Mettre à jour Tackbok sur tes appareils peut aider. Tu peux exporter une copie depuis les Réglages.',
  'cloud.tackbokCouldNotSafelyStageBackupDataOnThisDevice':
    'Tackbok n’a pas pu enregistrer les données de synchronisation sur cet appareil. L’espace de stockage de cet appareil est peut-être presque plein. La synchronisation est arrêtée.',
  'cloud.googleDriveDoesNotHaveEnoughFreeStorage':
    'Ton espace de stockage Google Drive est plein. La synchronisation est arrêtée.',
  'cloud.googleDriveDeniedAccessToTheAppBackupFolder':
    'Google Drive bloque l’accès de Tackbok à ta sauvegarde. La synchronisation est arrêtée.',
  'cloud.aReferencedPhotoOrVoiceMemoIsUnavailable':
    'Une photo ou une note vocale est introuvable. La synchronisation est arrêtée.',
  'cloud.aLocalPhotoOrVoiceMemoCouldNotBeVerified':
    'Une photo ou une note vocale sur cet appareil n’a pas pu être lue. La synchronisation est arrêtée.',
  'cloud.yourJournalIsNotReadyForCloudSyncYet':
    'Tackbok n’a pas pu préparer ton journal pour la sauvegarde. La synchronisation est arrêtée.',
  'cloud.thisCloudBackupWasDeletedFromAnotherDevice':
    'Cette sauvegarde a été supprimée. Les entrées déjà présentes sur cet appareil n’ont pas été retirées.',
  'cloud.thisJournalWasDeletedEverywhereFromAnotherDevice':
    'Ton journal et sa sauvegarde ont été supprimés partout. Efface cet appareil pour terminer.',
  'cloud.cloudDeletionStoppedBeforeEveryBackupObjectWasRemoved':
    'La suppression de ta sauvegarde ne s’est pas terminée. Une partie se trouve peut-être encore dans Google Drive. Touche « Reprendre la suppression » pour réessayer. Si elle s’arrête encore, déconnecte Google Drive dans Tackbok sur tous tes appareils, puis ouvre Google Drive sur le Web et va dans Paramètres › Gérer les applications › Tackbok › Options › Supprimer les données d’application cachées.',
  'cloud.skippedHeads.unreadable':
    'Tackbok ne peut pas lire la sauvegarde d’un ou plusieurs de tes appareils, donc leurs modifications ne sont pas incluses. La synchronisation continue avec tes autres appareils.',
  'cloud.skippedHeads.clockAhead':
    'Les modifications d’un ou plusieurs de tes appareils sont en attente, car leur date et leur heure sont réglées loin dans le futur. Sur ces appareils, règle la date et l’heure automatiquement, puis ouvre Tackbok.',
  'cloud.replaceBackup.action':
    'Remplacer cette sauvegarde par le journal de cet appareil',
  'cloud.replaceBackup.title': 'Remplacer cette sauvegarde ?',
  'cloud.replaceBackup.confirm': 'Remplacer la sauvegarde',
  'cloud.replaceBackup.description':
    'Les sauvegardes d’appareils que Tackbok ne peut pas lire seront retirées de Google Drive, et le journal de cet appareil sera sauvegardé à leur place. Les sauvegardes lisibles de tes autres appareils sont conservées et fusionnées comme d’habitude. Ce qui se trouvait uniquement dans les sauvegardes illisibles ne peut pas être récupéré.',
  'cloud.replaceBackup.done': 'Les sauvegardes illisibles ont été retirées.',
  'cloud.history.title': 'Historique des sauvegardes',
  'cloud.history.row':
    'Exporte ou restaure ton journal tel qu’il était un jour précédent',
  'cloud.history.description':
    'Google Drive garde une sauvegarde pour chacun des 30 derniers jours. Exporte l’une d’elles en ZIP, ou restaure-la pour retrouver les entrées telles qu’elles étaient ce jour-là.',
  'cloud.history.empty': 'Pas encore de sauvegardes précédentes.',
  'cloud.history.loadFailed':
    'Impossible de charger l’historique des sauvegardes. Vérifie ta connexion et réessaie.',
  'cloud.history.savedAt': 'Enregistrée à {time}',
  'cloud.history.export': 'Exporter',
  'cloud.history.restore': 'Restaurer',
  'cloud.history.exportLabel': 'Exporter la sauvegarde du {date}',
  'cloud.history.restoreLabel': 'Restaurer la sauvegarde du {date}',
  'cloud.history.exported': 'Sauvegarde exportée',
  'cloud.history.missingMedia':
    'Certaines photos ou notes vocales de cette sauvegarde ne sont plus stockées nulle part, elles ont donc été laissées de côté.',
  'cloud.history.restoreTitle': 'Restaurer la sauvegarde du {date} ?',
  'cloud.history.restoreDescription':
    'Les entrées de cette sauvegarde reviennent, y compris celles supprimées depuis, et les entrées écrites ensuite restent. Ensuite, tu choisis ce qui arrive aux entrées présentes des deux côtés : les garder telles quelles, ou les remplacer par la version de la sauvegarde, photos et étiquettes comprises. Ton prénom et ta photo de profil ne sont remplis que s’ils sont vides. Pour garder une copie de ton journal tel qu’il est maintenant, exporte-le d’abord dans les Réglages.',
  'cloud.history.gone':
    'Cette sauvegarde n’est plus sur Google Drive. Choisis-en une autre.',
  'cloud.history.unreadable': 'Cette sauvegarde est illisible. Choisis-en une autre.',
  'cloud.history.failed':
    'Impossible de préparer cette sauvegarde. Vérifie ta connexion et réessaie.',
  'cloud.chooseAGoogleAccountToReconnect': 'Choisis un compte Google à reconnecter',
  'cloud.updateTackbok': 'Mettre à jour Tackbok',
  'cloud.manageGoogleDriveStorage': 'Gérer le stockage Google Drive',
  'cloud.reviewDeletionAndEraseThisDevice':
    'Vérifier la suppression et effacer cet appareil',
  'cloud.resumeDeletion': 'Reprendre la suppression',
  'cloud.syncAgain': 'Synchroniser à nouveau',
  'cloud.disconnectAndSetUpAgain': 'Déconnecter et reconfigurer',
  'cloud.openSettingsToExport': 'Ouvrir les Réglages pour exporter',
  'cloud.openDeviceSettings': 'Ouvrir les réglages de l’appareil',
  'cloud.toKeepACopyUseExportInSettings':
    'Pour garder une copie de ton journal, touche « {action} » dans « {section} ».',
  'cloud.backupFoundButCouldNotBeRead':
    'Tackbok a trouvé une sauvegarde dans ce compte Google, mais n’a pas pu la lire. Mettre à jour Tackbok peut aider.',
  'cloud.backupFoundButCouldNotBeReadCreateNew':
    'Tackbok a trouvé une sauvegarde dans ce compte Google, mais n’a pas pu la lire. Mettre à jour Tackbok peut aider. Tu peux aussi créer une nouvelle sauvegarde pour ce journal.',
  'cloud.someBackupsInThisAccountCouldNotBeRead':
    'Certaines sauvegardes de ce compte n’ont pas pu être lues. Mettre à jour Tackbok peut aider.',
  'cloud.updateToUseThisBackup': 'Mets à jour Tackbok pour utiliser cette sauvegarde.',
  'cloud.cloudDeletionCompleted': 'Suppression dans le cloud terminée',
  'cloud.cloudBackupRetryCompleted': 'Nouvel essai de sauvegarde cloud terminé',
  'cloud.cloudSyncCouldNotFinishYourChangesRemainSafelyQueued':
    'La synchronisation cloud n’a pas pu se terminer. Tes modifications restent en attente, en sécurité.',
  'cloud.googleDriveRejectedABackupRequestUpdateTackbokAndRetry':
    'Google Drive n’a pas accepté une requête de Tackbok. Mettre à jour Tackbok peut aider. La synchronisation est arrêtée.',
  'time.hours': 'Heures',
  'time.minutes': 'Minutes',
  'common.databaseUpdateFailed':
    'Impossible de mettre à jour la base de données du journal : {message}',
} satisfies Translations;
