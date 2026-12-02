import type { Translations } from '../types';

export const ru = {
  // Cold-start header greeting
  'greeting.welcomeBack': 'С возвращением',
  'greeting.goodMorning': 'Доброе утро',
  'greeting.goodAfternoon': 'Добрый день',
  'greeting.goodEvening': 'Добрый вечер',
  'greeting.goodNight': 'Доброй ночи',
  'greeting.happySunday': 'Хорошего воскресенья',
  'greeting.happyMonday': 'Хорошего понедельника',
  'greeting.happyTuesday': 'Хорошего вторника',
  'greeting.happyWednesday': 'Хорошей среды',
  'greeting.happyThursday': 'Хорошего четверга',
  'greeting.happyFriday': 'Хорошей пятницы',
  'greeting.happySaturday': 'Хорошей субботы',
  'greeting.withName': '{greeting}, {name}',
  'greeting.christmasEve': 'С сочельником',
  'greeting.merryChristmas': 'С Рождеством',
  'greeting.newYearsEve': 'С наступающим Новым годом',
  'greeting.happyNewYear': 'С Новым годом',

  // Common
  'common.tackbok': 'Tackbok',
  'common.cancel': 'Отмена',
  'common.done': 'Готово',
  'common.save': 'Сохранить',
  'common.back': 'Назад',
  'common.create': 'Создать',
  'common.discard': 'Отменить изменения',
  'common.delete': 'Удалить',
  'common.remove': 'Убрать',
  'common.close': 'Закрыть',
  'common.play': 'Воспроизвести',
  'common.pause': 'Пауза',
  'common.settings': 'Настройки',
  'common.notNow': 'Не сейчас',
  'common.continue': 'Продолжить',
  'common.new': 'Новинка',
  'common.shareFeedback': 'Оставить отзыв',
  'common.contactUs': 'Написать нам',
  'common.unknownError': 'Неизвестная ошибка',
  'common.retry': 'Повторить',

  // Header & Search
  'search.searchGratitudeLogs': 'Поиск по записям…',
  'search.search': 'Поиск',
  'search.startTypingToSearchYourGratitudeLogs':
    'Начни вводить текст, чтобы найти записи',
  'search.searchFailed': 'Не удалось выполнить поиск',
  'search.noResults': 'Ничего не найдено',

  // Gratitude
  'gratitude.whatAreYouGratefulForToday': 'За что хочется сказать спасибо сегодня?',
  'gratitude.whatWereYouGratefulForYesterday': 'За что хотелось сказать спасибо вчера?',
  'gratitude.whatAreYouGratefulFor': 'За что хочется сказать спасибо?',
  'gratitude.failedToLoadEntries': 'Не удалось загрузить записи',
  'gratitude.writeNow': 'Написать',
  'gratitude.pickADate': 'Выбрать дату',
  'gratitude.playWithPet': 'Поиграть с питомцем',
  'gratitude.collapseGratitudeActions': 'Свернуть действия',
  'gratitude.expandGratitudeActions': 'Развернуть действия',

  // Date Entries
  'dateEntries.loading': 'Загрузка…',
  'dateEntries.noEntriesForThisDate': 'За эту дату записей нет',
  'dateEntries.createEntry': 'Создать запись',
  'dateEntries.somethingWentWrongCreatingNewEntry':
    'Что-то пошло не так. Создаём новую запись.',

  // Gratitude Entry
  'entry.otherVersion': 'Другая версия',
  'entry.otherVersionBanner': 'У этой записи есть другая версия.',
  'entry.compareVersions': 'Сравнить',
  'entry.compareVersionsHint': 'Открывает экран «Другие версии», начиная с этой записи.',
  'entry.editEntry': 'Изменить запись',
  'entry.deleteEntryLabel': 'Удалить запись',
  'entry.deleteEntry': 'Удалить запись?',
  'entry.thisEntryWillBePermanentlyDeleted': 'Эта запись будет удалена навсегда.',
  'entry.entryNotFound': 'Запись не найдена',
  'entry.leaveWithoutSaving': 'Выйти без сохранения?',
  'entry.discardChanges.message':
    'Изменения не сохранены. Продолжить редактирование или отменить изменения?',
  'entry.keepEditing': 'Продолжить редактирование',

  'entry.pickAnyDate': 'Выбрать любую дату',
  'entry.mood': 'Эмоции',
  'entry.photo': 'Фото',
  'entry.addPhoto': 'Добавить фото',
  'entry.takePhoto': 'Сделать фото',
  'entry.chooseFromLibrary': 'Выбрать из медиатеки',
  'entry.pasteFromClipboard': 'Вставить из буфера обмена',
  'entry.clipboardHasNoImage': 'В буфере обмена нет изображения',
  'entry.clipboardImageInvalid': 'Не удаётся добавить изображение из буфера обмена',
  'entry.receivedImageInvalid': 'Не удаётся добавить это изображение',
  'entry.receivedImageTooLarge': 'Изображение слишком большое',
  'entry.maximumCountPhotosPerEntry': 'Не больше {count} фото в одной записи',
  'entry.maximumCountVoiceMemosPerEntry':
    'Голосовых заметок в одной записи: не больше {count}',
  'entry.cameraAccessRequired': 'Нужен доступ к камере',
  'entry.photoLibraryAccessRequired': 'Нужен доступ к фото',
  'entry.pleaseEnableCameraAccessInYourDeviceSettingsToTake':
    'Чтобы снимать фото, разреши доступ к камере в настройках устройства.',
  'entry.pleaseEnablePhotoLibraryAccessInYourDeviceSettingsTo':
    'Чтобы выбирать фото, разреши доступ к медиатеке в настройках устройства.',
  'entry.openSettings': 'Открыть настройки',
  'entry.voice': 'Голос',
  'entry.microphoneAccessRequired': 'Нужен доступ к микрофону',
  'entry.pleaseEnableMicrophoneAccessInYourDeviceSettingsToRecord':
    'Чтобы записывать голосовые заметки, разреши доступ к микрофону в настройках устройства.',
  'entry.recordVoiceNote': 'Записать голосовую заметку',
  'entry.tapTheButtonBelowWhenReady': 'Нажми кнопку ниже, когда захочешь начать.',
  'entry.startRecording': 'Начать запись',
  'entry.recordingVoiceNote': 'Идёт запись…',
  'entry.stopRecording': 'Остановить запись',
  'entry.voiceNoteRecorded': 'Голосовая заметка записана',
  'entry.tapOnThePlayButtonToListen': 'Нажми кнопку воспроизведения, чтобы послушать.',
  'entry.saveRecording': 'Сохранить заметку',
  'entry.discardRecording': 'Удалить заметку',
  'entry.voiceNotesSaveAutomaticallyAt3000':
    'Голосовые заметки сохраняются автоматически через 30 минут.',
  'entry.titleOptional': 'Заголовок (необязательно)',
  'entry.usePrompt': 'Использовать подсказку',
  'entry.newPrompt': 'Другая подсказка',
  'entry.addPrompt': 'Добавить подсказку',
  'entry.showAll': 'Показать все',
  'entry.promptText': 'Текст подсказки',
  'entry.promptAlreadyExists': 'Такая подсказка уже есть',
  'entry.promptCreated': 'Подсказка создана',
  'entry.failedToCreatePrompt': 'Не удалось создать подсказку',
  'entry.promptUpdated': 'Подсказка обновлена',
  'entry.failedToUpdatePrompt': 'Не удалось обновить подсказку',
  'entry.promptDeleted': 'Подсказка удалена',
  'entry.failedToDeletePrompt': 'Не удалось удалить подсказку',
  'entry.faith': 'Вера',
  'entry.self': 'Я',
  'entry.health': 'Здоровье',
  'entry.friends': 'Друзья',
  'entry.family': 'Семья',
  'entry.littleThings': 'Мелочи',
  'entry.createPrompt': 'Создать подсказку',
  'entry.editPrompt': 'Изменить подсказку',
  'entry.deletePrompt': 'Удалить подсказку',
  'entry.deletePrompt2': 'Удалить подсказку?',
  'entry.areYouSureYouWantToDeleteThisPrompt': 'Точно удалить эту подсказку?',
  'entry.noPromptsYet': 'Подсказок пока нет',
  'entry.createYourFirstPrompt': 'Создай свою первую подсказку',

  // Prompts - Faith
  prompt_faith_1: 'Какое твоё самое раннее воспоминание о присутствии Бога?',
  prompt_faith_2: 'Где в последнее время в твоей жизни проявилась благодать?',
  prompt_faith_3: 'Какая молитва помогла тебе пережить трудное время?',
  prompt_faith_4: 'Как вера изменила твой взгляд на трудности?',
  prompt_faith_5:
    'Какая духовная практика или привычка приносит тебе больше всего покоя?',
  prompt_faith_6: 'Напиши о случае, когда тебя ясно вела высшая сила.',
  prompt_faith_7: 'Какое учение или изречение вдохновляет тебя каждый день?',
  prompt_faith_8: 'Как ты находишь духовную связь посреди насыщенной недели?',
  prompt_faith_9: 'Вспомни момент, когда вера утешила тебя во время неопределённости.',

  // Prompts - Self
  prompt_self_1: 'Чего тебе хочется больше в жизни?',
  prompt_self_2: 'Что было трудно сделать, но тебе всё же удалось?',
  prompt_self_3: 'Что тебе хотелось бы сказать себе в юности?',
  prompt_self_4: 'Какое недавнее достижение стоит отпраздновать как следует?',
  prompt_self_5: 'Напиши три вещи, которые ты любишь в своём характере.',
  prompt_self_6: 'Чему тебя научила недавняя ошибка?',
  prompt_self_7: 'Какую границу тебе нужно установить, чтобы беречь свои силы?',
  prompt_self_8: 'В какой сфере жизни тебе проще всего быть собой?',
  prompt_self_9: 'Опиши свой идеальный день с утра до вечера.',

  // Prompts - Health
  prompt_health_1:
    'Какую часть своего тела тебе сегодня хочется поблагодарить больше всего?',
  prompt_health_2: 'Как отдых помог тебе в последнее время?',
  prompt_health_3: 'Какой полезной привычкой ты гордишься?',
  prompt_health_4: 'Какая полезная еда всегда помогает тебе чувствовать себя хорошо?',
  prompt_health_5:
    'Опиши физическую активность, которая приносит тебе радость, а не кажется обязанностью.',
  prompt_health_6: 'Как твоё тело подсказывает, что пора замедлиться или отдохнуть?',
  prompt_health_7:
    'Что ты делаешь сегодня, чтобы позаботиться о своём душевном здоровье?',
  prompt_health_8:
    'Напиши о том, как тебе удалось преодолеть физическую трудность или травму.',
  prompt_health_9: 'Какое небольшое изменение поможет тебе лучше спать?',

  // Prompts - Friends
  prompt_friends_1: 'Кто из друзей сделал твою жизнь легче в последнее время?',
  prompt_friends_2: 'Какое воспоминание о друге до сих пор вызывает у тебя улыбку?',
  prompt_friends_3: 'Кого ты хочешь поддержать на этой неделе?',
  prompt_friends_4: 'Какое качество ты больше всего ценишь в самых близких друзьях?',
  prompt_friends_5: 'Напиши о друге, который помог тебе взглянуть на что-то по-новому.',
  prompt_friends_6:
    'Как ты больше всего любишь выражать друзьям свою признательность и любовь?',
  prompt_friends_7:
    'С кем из друзей ты давно не общаешься и что тебе хотелось бы ему сказать?',
  prompt_friends_8: 'Опиши весёлое или неожиданное приключение с другом.',
  prompt_friends_9: 'Чему тебя научила дружба с кем-то из близких?',

  // Prompts - Family
  prompt_family_1: 'Какую семейную традицию ты особенно ценишь?',
  prompt_family_2: 'Кто в твоей семье научил тебя чему-то важному на всю жизнь?',
  prompt_family_3: 'Какой небольшой момент с семьёй ты хочешь запомнить?',
  prompt_family_4: 'Какая история из прошлого твоей семьи тебя вдохновляет?',
  prompt_family_5: 'Как со временем изменились твои отношения с кем-то из близких?',
  prompt_family_6:
    'Напиши о навыке или рецепте, который передаётся в твоей семье из поколения в поколение.',
  prompt_family_7: 'Какая черта характера у тебя общая с родителем, братом или сестрой?',
  prompt_family_8:
    'Опиши воспоминание из детства, которое до сих пор приносит тебе огромную радость.',
  prompt_family_9: 'Как в твоей семье поддерживают друг друга в трудные времена?',

  // Prompts - Little Things
  prompt_littleThings_1: 'Что вызвало у тебя улыбку сегодня?',
  prompt_littleThings_2: 'Какой небольшой момент заставил тебя остановиться сегодня?',
  prompt_littleThings_3: 'Какого повседневного удобства тебе бы не хватало больше всего?',
  prompt_littleThings_4:
    'Опиши небольшую повседневную деталь вокруг тебя, которая кажется тебе красивой.',
  prompt_littleThings_5:
    'Какой звук ты больше всего любишь слышать, когда просыпаешься утром?',
  prompt_littleThings_6: 'Напиши о простой радости, которую ты ждёшь каждый день.',
  prompt_littleThings_7: 'Что было самым приятным в твоих утренних делах сегодня?',
  prompt_littleThings_8: 'Опиши короткую встречу с незнакомцем, которая тебя порадовала.',
  prompt_littleThings_9: 'Какая недорогая вещь приносит много пользы в твоей жизни?',

  // Default Worksheet Template Keys
  'worksheet.whatIAmGratefulForToday': 'Сегодня я говорю спасибо за…',
  'worksheet.myAffirmationForToday': 'Моя аффирмация на сегодня…',
  'worksheet.oneLittleThingThatMadeMeSmileRecently':
    'Мелочь, которая недавно вызвала у меня улыбку…',

  // Moods
  'mood.amazing': 'Отлично',
  'mood.happy': 'Хорошо',
  'mood.okay': 'Нормально',
  'mood.sad': 'Грустно',
  'mood.awful': 'Ужасно',
  'mood.howAreYouFeeling': 'Как ты себя чувствуешь?',
  'mood.feelingAmazing': 'Настроение отличное',
  'mood.feelingHappy': 'Настроение хорошее',
  'mood.feelingOkay': 'Настроение нормальное',
  'mood.feelingSad': 'Настроение грустное',
  'mood.feelingAwful': 'Настроение ужасное',
  'mood.entrySavedSuccessfully': 'Запись сохранена',
  'mood.failedToSaveEntry': 'Не удалось сохранить запись',
  'mood.failedToSaveVoiceMemo': 'Не удалось сохранить голосовую заметку',
  'mood.failedToAddPhotos': 'Не удалось добавить фото',
  'mood.failedToDeleteEntry': 'Не удалось удалить запись',
  'mood.tagAlreadyExists': 'Такой тег уже есть',
  'mood.tagCreated': 'Тег создан',
  'mood.failedToCreateTag': 'Не удалось создать тег',
  'mood.tagUpdated': 'Тег обновлён',
  'mood.failedToUpdateTag': 'Не удалось обновить тег',
  'mood.tagDeleted': 'Тег удалён',
  'mood.failedToDeleteTag': 'Не удалось удалить тег',

  // Tags
  'tags.tag': 'Тег',
  'tags.tagName': 'Название тега',
  'tags.addATag': 'Добавить тег',
  'tags.createNewTag': 'Создать тег',
  'tags.editTag': 'Изменить тег',
  'tags.deleteTag': 'Удалить тег',
  'tags.areYouSureYouWantToDeleteTheTagTitle': 'Точно удалить тег «{title}»?',

  // Milestones
  'milestone.daysOfGratitude': 'дней благодарности',

  // Settings - Profile
  'profile.yourName': 'Твоё имя',
  'profile.changePhoto': 'Сменить фото',
  'profile.profilePhoto': 'Фото профиля',
  'profile.wouldYouLikeToUpdateOrRemoveYourProfilePhoto':
    'Хочешь сменить или удалить фото профиля?',
  'profile.updatePhoto': 'Сменить фото',
  'profile.removePhoto': 'Удалить фото',

  // Settings
  'settings.language': 'Язык',
  'settings.selectLanguage': 'Выбрать язык',
  'settings.deviceDefault': 'Язык устройства',
  'settings.restartRequired': 'Нужен перезапуск',
  'settings.languageChangeRequiresAppRestartProceed':
    'Чтобы сменить язык, нужно перезапустить Tackbok. Продолжить?',

  // Settings - Notifications
  'notifications.notifications': 'Уведомления',
  'notifications.dailyReminder': 'Ежедневное напоминание',
  'notifications.adjustReminderTime': 'Изменить время напоминания',
  'notifications.failedToUpdateReminder': 'Не удалось обновить напоминание',
  'notifications.notificationPermissionNeeded': 'Нужно разрешение на уведомления',
  'notifications.toGetDailyRemindersAllowNotificationsForTackbokInYour':
    'Чтобы получать ежедневные напоминания, разреши уведомления для Tackbok в настройках устройства.',

  // Settings - Appearance
  'appearance.appearance': 'Оформление',
  'appearance.theme': 'Тема',
  'appearance.selectATheme': 'Выбери тему',
  'appearance.newThemes': 'Новые',
  'appearance.moreThemes': 'Другие темы',
  'appearance.countThemesAndColorSchemes': 'Темы и цветовые схемы: {count}',
  'appearance.timelineEntryLength': 'Длина записи в ленте',
  'appearance.numberOfLinesShownInTheTimeline':
    'Сколько строк показывать в ленте. Нажми на запись, чтобы прочитать её целиком.',
  'appearance.timelineAndCalendar': 'Лента и календарь',
  'appearance.showTimelineBorders': 'Рамки в ленте',
  'appearance.dateStyle': 'Формат даты',
  'appearance.dateIncludesDayOfTheWeek': 'Показывать день недели',
  'appearance.firstDayOfWeek': 'Первый день недели',
  'appearance.appIcon': 'Значок приложения',
  'appearance.festiveTouches': 'Праздничное настроение',
  'appearance.festiveTouchesDescription': 'Праздничные поздравления и предложения',
  'appearance.changeAppIconTitle': 'Сменить значок?',
  'appearance.changeAppIconMessage': 'Tackbok закроется, чтобы применить новый значок.',
  'appearance.changeIcon': 'Сменить значок',
  'festive.promptTitle': 'Праздничное настроение?',
  'festive.promptMessage': 'Для этого сезона у Tackbok есть праздничный значок и тема.',
  'festive.takeALook': 'Посмотреть',
  'festive.switchBackTitle': 'Вернуть привычный вид?',
  'festive.switchBackMessage': 'Тема и значок станут такими, как до праздников.',
  'festive.switchBack': 'Вернуть',
  'festive.keepIt': 'Оставить',
  'storeUpdate.title': 'Доступна новая версия Tackbok',
  'storeUpdate.message':
    'Tackbok {version} уже в магазине приложений, с последними исправлениями и улучшениями.',
  'storeUpdate.requiredMessage':
    'Эта версия Tackbok устарела. Обнови приложение до {version}, чтобы всё работало как надо.',
  'storeUpdate.update': 'Обновить',
  'whatsNew.title': 'Tackbok обновлён',
  'whatsNew.message':
    'Об изменениях в версии {version} можно прочитать на tackbok.org (на английском).',
  'whatsNew.seeWhatsNew': 'Что нового',

  // Settings - Typography
  'typography.typography': 'Шрифты',
  'typography.titleFont': 'Шрифт заголовков',
  'typography.chooseAFontForTitlesAndHeadings': 'Выбери шрифт для заголовков',
  'typography.default': 'Обычный',
  'typography.themeDefault': 'Из темы',
  'typography.fontSize': 'Размер шрифта',
  'typography.adjustTheSizeOfBodyText': 'Размер основного текста',
  'typography.small': 'Мелкий',
  'typography.large': 'Крупный',
  'typography.previewOfTheSelectedFont': 'Пример выбранного шрифта',
  'typography.gratitudeMakesTodayBrighter': 'Благодарность делает день светлее',

  // Settings - Journaling
  'journaling.journaling': 'Дневник',
  'journaling.editWorksheetTemplate': 'Изменить шаблон',
  'journaling.resetToDefault': 'Вернуть по умолчанию',
  'journaling.journalingWorksheet': 'Шаблон записи',
  'journaling.startWriting': 'Начать писать',
  'journaling.journalFocusAreas': 'Темы дневника',
  'journaling.pickTheTopicsYouWantToWriteAbout': 'Выбери темы, о которых хочешь писать.',
  'journaling.selectAtLeast2FocusAreas': 'Выбери хотя бы 2 темы',
  'journaling.journalPrompts': 'Подсказки для записей',
  'journaling.chooseWhichPromptsToShowWhenStartingANewJournal':
    'Выбери, какие подсказки показывать, когда начинаешь новую запись.',
  'journaling.off': 'Выключено',
  'journaling.allPrompts': 'Все подсказки',
  'journaling.myPrompts': 'Мои подсказки',
  'journaling.builtInPrompts': 'Встроенные подсказки',
  'journaling.focusareaSelfDesc':
    'Размышляй о своих увлечениях, интересах, опыте и жизни в целом.',
  'journaling.focusareaLittlethingsDesc':
    'Цени маленькие радости повседневной жизни, которые легко не заметить.',
  'journaling.focusareaHealthDesc': 'Цени своё тело и всё, на что оно способно.',
  'journaling.focusareaFamilyDesc': 'Цени своих близких и моменты, проведённые вместе.',
  'journaling.focusareaFriendsDesc':
    'Цени друзей, которые любят, поддерживают и понимают.',
  'journaling.focusareaFaithDesc': 'Цени свою веру, духовность и внутренний покой.',

  // Settings - Security
  'security.security': 'Безопасность',
  'security.lockAfter': 'Блокировать через',
  'security.timeAwayFromTheAppBeforeRequiringAnUnlock':
    'Через сколько времени вне приложения потребуется разблокировка.',
  'security.0Seconds': '0 секунд',
  'security.30Seconds': '30 секунд',
  'security.1Minute': '1 минута',
  'security.2Minutes': '2 минуты',
  'security.unlockTackbok': 'Разблокировка Tackbok',
  'security.lockWithYourDeviceScreenLock':
    'Tackbok может использовать блокировку экрана устройства: биометрию, PIN-код, графический ключ или пароль',
  'security.unlock': 'Разблокировать',
  'security.appLockUnavailable': 'Блокировка недоступна',
  'security.setUpAScreenLockPinPatternOrBiometricsIn':
    'Сначала настрой блокировку экрана (PIN-код, графический ключ или биометрию) в настройках устройства.',

  // Settings - Backup & Restore
  'backup.backupRestore': 'Резервное копирование и восстановление',
  'backup.googleDriveBackup': 'Резервная копия на Google Диске',
  'backup.exportAsZip': 'Экспорт в ZIP',
  'backup.movingPhonesAndroid':
    'Переходишь на новый телефон? Включи облачное резервное копирование и дождись его завершения или сначала экспортируй ZIP. Android сам не переносит твой дневник.',
  'backup.allOfYourDataInAFormatThatYouCan':
    'Все данные в формате, который потом можно восстановить в приложении',
  'backup.importAsZip': 'Импорт из ZIP',
  'backup.restoreYourDataFromAZipFile': 'Восстановить данные из файла .zip',
  'backup.importFromGratitudeApp': 'Импорт из Gratitude',
  'backup.importingFromGratitudeApp': 'Импорт из Gratitude',
  'backup.importDataFromAGratitudeAppZipBackup':
    'Импортировать данные из резервной копии Gratitude (.zip)',
  'backup.chooseImportMode': 'Выбери режим импорта',
  'backup.howShouldThisImportHandleEntriesThatAlreadyExistIn':
    'Что делать с записями, которые уже есть в Tackbok?',
  'backup.skipExistingEntriesRecommended': 'Пропустить существующие (рекомендуется)',
  'backup.onlyImportEntriesWithNewNoteIds': 'Импортировать только записи с новыми ID',
  'backup.overwriteMatchingEntries': 'Перезаписать совпадающие',
  'backup.replaceExistingEntriesWhenNoteIdsMatch':
    'Заменить существующие записи, если ID совпадают',
  'backup.importFromPresentlyApp': 'Импорт из Presently',
  'backup.restoreYourDataFromAPresentlyCsvFile':
    'Восстановить данные из файла Presently (.csv)',
  'backup.importFromPresently': 'Импортировать из Presently?',
  'backup.thisWillImportEntriesFromAPresentlyAppCsvFile':
    'Записи будут импортированы из файла CSV приложения Presently. Повторяющиеся записи будут пропущены.',
  'backup.backupExportedSuccessfully': 'Резервная копия экспортирована',
  'backup.exportFailed': 'Не удалось экспортировать',
  'backup.preparingBackup': 'Готовим резервную копию…',
  'backup.nothingToExport': 'Пока нечего экспортировать.',
  'backup.importFailed': 'Не удалось импортировать',
  'backup.importDataTooLarge': 'Эта резервная копия слишком большая для импорта.',
  'backup.restoringTackbokBackup': 'Восстановление резервной копии Tackbok',
  'backup.loadPresentlyExport': 'Загрузка экспорта Presently',
  'backup.importJournalEntries': 'Импорт записей',
  'backup.openBackupFile': 'Открытие файла резервной копии',
  'backup.validateBackupContents': 'Проверка содержимого',
  'backup.restoreProfile': 'Восстановление профиля',
  'backup.importTagsAndPrompts': 'Импорт тегов и подсказок',
  'backup.restoreEntriesAndMedia': 'Восстановление записей и медиафайлов',
  'backup.refreshJournalData': 'Обновление данных дневника',
  'backup.addingTagsAndPromptsBeforeEntriesAreRestored':
    'Добавляем теги и подсказки перед восстановлением записей.',
  'backup.processingProcessedOfTotalJournalEntriesAndAttachedMedia':
    'Обработка записей и прикреплённых медиафайлов: {processed} из {total}.',
  'backup.noJournalEntriesFoundInThisBackup': 'В этой резервной копии нет записей.',
  'backup.entriesProcessed': 'Обработано записей',
  'backup.entriesSkippedDueToErrors': 'Пропущено из-за ошибок',
  'backup.pleaseDoNotCloseOrMinimizeTheAppWhileThe':
    'Не закрывай и не сворачивай приложение, пока идёт импорт.',
  'backup.tagsAdded': 'Добавлено тегов',
  'backup.promptsAdded': 'Добавлено подсказок',
  'backup.photosRestored': 'Восстановлено фото',
  'backup.voiceMemosRestored': 'Восстановлено голосовых заметок',
  'backup.mediaSkipped': 'Пропущено медиафайлов',
  'backup.tackbokBackupRestored': 'Резервная копия Tackbok восстановлена',
  'backup.gratitudeImportComplete': 'Импорт из Gratitude завершён',
  'backup.presentlyImportComplete': 'Импорт из Presently завершён',
  'backup.yourJournalDataIsReadyToReviewButSomeItems':
    'Данные дневника готовы к просмотру, но некоторые элементы не удалось восстановить.',
  'backup.yourJournalDataIsReadyToReview': 'Данные дневника готовы к просмотру.',
  'backup.thisImportFinishedWithWarningsSomeItemsCouldNotBe':
    'Импорт завершён с предупреждениями. Некоторые элементы не удалось восстановить, а всё остальное уже было в Tackbok.',
  'backup.thisImportFinishedButEverythingAlreadyExistedInTackbok':
    'Импорт завершён, но всё это уже было в Tackbok.',
  'backup.thisImportFinishedWithWarningsSomeItemsCouldNotBe2':
    'Импорт завершён с предупреждениями. Некоторые элементы не удалось восстановить.',
  'backup.thisImportFinishedSuccessfully': 'Импорт успешно завершён.',
  'backup.newEntries': 'Новые записи',
  'backup.updatedEntries': 'Обновлённые записи',
  'backup.skippedDuplicates': 'Пропущенные дубликаты',
  'backup.import': 'Импортировать',

  // Settings - App Information
  'appInfo.appInformation': 'О приложении',
  'appInfo.faq': 'Вопросы и ответы',
  'appInfo.shareTackbok': 'Поделиться Tackbok',
  'appInfo.shareTheAppWithFriendsAndFamily':
    'Нравится Tackbok? Расскажи о приложении друзьям и близким',
  'appInfo.practiceGratitudeWithTackbokASimpleFreeAndPrivateGratitude':
    'Практикуй благодарность с Tackbok — простым, бесплатным и приватным дневником благодарности',
  'appInfo.supportTackbok': 'Поддержать Tackbok',
  'appInfo.tackbokIsFreeToUseAndThatsNotChangingIf':
    'Tackbok бесплатный и останется таким. Если он добавил в твои дни немного больше благодарности, его можно поддержать, но платных функций здесь нет. У всех одно и то же приложение.',
  'appInfo.keepingTackbokRunningCurrentlyCostsAboutUs3325Per':
    'Сейчас работа Tackbok стоит около 33,25 US$ в месяц без учёта налогов, комиссий и перерасхода. Если приложение тебе пригодилось, даже небольшая поддержка помогает сохранить его бесплатным для всех.',
  'appInfo.waysToSupport': 'Как поддержать',
  'appInfo.free': 'Бесплатно',
  'appInfo.smallThanks': 'Маленькое спасибо',
  'appInfo.helpsMeFinishWork10MinutesEarlier':
    'Поможет разработчику закончить работу на 10 минут раньше',
  'appInfo.heartfeltThanks': 'Сердечное спасибо',
  'appInfo.helpsPayForHostingAndOnlineServices':
    'Поможет оплатить хостинг и онлайн-сервисы',
  'appInfo.bigThanks': 'Большое спасибо',
  'appInfo.helpsTestAndReleaseTackbokUpdates':
    'Поможет тестировать и выпускать обновления Tackbok',
  'appInfo.deepestThanks': 'Огромное спасибо',
  'appInfo.helpsCoverOneMonthOfTackboksRunningCostsAndOngoing':
    'Покроет месяц расходов на работу и развитие Tackbok',
  'appInfo.unavailable': 'Недоступно',
  'appInfo.supportOptionsCouldNotBeLoadedPleaseTryAgain':
    'Не удалось загрузить варианты поддержки. Попробуй ещё раз.',
  'appInfo.youAppearToBeOfflineCheckYourConnectionAndTry':
    'Похоже, нет подключения к интернету. Проверь соединение и попробуй ещё раз.',
  'appInfo.thePurchaseCouldNotBeCompletedPleaseTryAgain':
    'Не удалось завершить покупку. Попробуй ещё раз.',
  'appInfo.paymentSuccessful': 'Оплата прошла',
  'appInfo.thankYou': 'Спасибо!',
  'appInfo.yourSupportHelpsKeepTackbokFreeAndIndependentItGenuinely':
    'Твоя поддержка помогает Tackbok оставаться бесплатным и независимым. Это правда очень много значит.',
  'appInfo.thankYouForSupportingTackbokItGenuinelyMeansALot':
    'Спасибо, что поддерживаешь Tackbok. Это правда очень много значит.',
  'appInfo.yourPaymentIsPendingTheStoreWillFinishItWhen':
    'Платёж ожидает обработки. Магазин завершит его, когда платёж будет одобрен или проведён.',
  'appInfo.whereYourSupportHelps': 'На что идёт поддержка',
  'support.note.title': 'Добавить сообщение (необязательно)',
  'support.note.message': 'Сообщение',
  'support.note.email': 'Email, если хочешь получить ответ',
  'support.note.emailInvalid': 'Введи правильный адрес email или оставь поле пустым.',
  'appInfo.cloudflareWorkers': 'Cloudflare Workers',
  'appInfo.expoEas': 'Expo EAS',
  'appInfo.appleDeveloperMembership': 'Членство в Apple Developer',
  'appInfo.tackbokOrgDomain': 'Домен tackbok.org',
  'appInfo.googlePlayRegistration': 'Регистрация в Google Play',
  'appInfo.monthlyBaseline': 'Базовые расходы в месяц',
  'appInfo.us5Month': '5 US$ в месяц',
  'appInfo.us19Month': '19 US$ в месяц',
  'appInfo.us99Year': '99 US$ в год',
  'appInfo.us12Year': '12 US$ в год',
  'appInfo.us25OneTime': '25 US$ единовременно',
  'appInfo.aboutUs3325': 'Около 33,25 US$',
  'appInfo.rateTackbok': 'Оценить Tackbok',
  'appInfo.leaveAnHonestRatingInTheAppStore':
    'Оставь честную оценку в магазине приложений',
  'appInfo.unableToOpenTheStore': 'Не удалось открыть магазин приложений',
  'appInfo.privacyPolicy': 'Политика конфиденциальности',
  'appInfo.termsConditions': 'Условия использования',
  'appInfo.analytics': 'Сбор аналитики',
  'appInfo.analyticsDescription':
    'Делиться анонимными данными об использовании, чтобы помочь находить ошибки и улучшать Tackbok',
  'appInfo.checkForUpdates': 'Проверить обновления',
  'appInfo.checkingForUpdates': 'Проверяем обновления…',
  'appInfo.lastCheckedTime': 'Последняя проверка: {time}',
  'appInfo.never': 'Никогда',
  'appInfo.restart': 'Перезапустить',
  'appInfo.restartToApply': 'Перезапустить, чтобы применить',
  'appInfo.updateDownloadedRestartToApplyIt':
    'Обновление загружено. Перезапусти приложение, чтобы применить его.',
  'appInfo.youAlreadyHaveTheLatestVersion': 'У тебя уже последняя версия',
  'appInfo.unableToUpdate': 'Не удалось обновить',
  'appInfo.version': 'Номер версии',

  // Settings - Danger Zone
  'dangerZone.dangerZone': 'Опасная зона',
  'dangerZone.deleteAllData': 'Удалить все данные',
  'dangerZone.deleteAllData2': 'Удалить все данные?',
  'dangerZone.permanentlyDeleteAllYourAppData': 'Навсегда удалить все данные приложения',
  'dangerZone.thisActionCannotBeUndoneAllYourAppDataWill':
    'Это действие нельзя отменить. Все данные приложения будут удалены навсегда.',
  'dangerZone.allDataDeleted': 'Все данные удалены',
  'dangerZone.allDataDeletedButSomeMediaFilesCouldNotBe':
    'Все данные удалены, но некоторые медиафайлы удалить не удалось.',
  'dangerZone.deleteFailed': 'Не удалось удалить',

  // Time Picker
  'time.selectTime': 'Выбери время',

  // Date Picker
  'calendar.today': 'Сегодня',
  'calendar.yesterday': 'Вчера',
  'calendar.previousMonth': 'Предыдущий месяц',
  'calendar.nextMonth': 'Следующий месяц',
  'calendar.selectMonth': 'Выбрать месяц',
  'calendar.selectYear': 'Выбрать год',
  'calendar.random': 'Случайная',
  'calendar.openARandomEntry': 'Открыть случайную запись',
  'calendar.sun': 'Вс',
  'calendar.mon': 'Пн',
  'calendar.tue': 'Вт',
  'calendar.wed': 'Ср',
  'calendar.thu': 'Чт',
  'calendar.fri': 'Пт',
  'calendar.sat': 'Сб',
  'calendar.sunday': 'Воскресенье',
  'calendar.monday': 'Понедельник',
  'calendar.tuesday': 'Вторник',
  'calendar.wednesday': 'Среда',
  'calendar.thursday': 'Четверг',
  'calendar.friday': 'Пятница',
  'calendar.saturday': 'Суббота',
  'calendar.january': 'Январь',
  'calendar.february': 'Февраль',
  'calendar.march': 'Март',
  'calendar.april': 'Апрель',
  'calendar.may': 'Май',
  'calendar.june': 'Июнь',
  'calendar.july': 'Июль',
  'calendar.august': 'Август',
  'calendar.september': 'Сентябрь',
  'calendar.october': 'Октябрь',
  'calendar.november': 'Ноябрь',
  'calendar.december': 'Декабрь',
  'calendar.jan': 'Янв',
  'calendar.feb': 'Фев',
  'calendar.mar': 'Мар',
  'calendar.apr': 'Апр',
  'calendar.may2': 'Май',
  'calendar.jun': 'Июн',
  'calendar.jul': 'Июл',
  'calendar.aug': 'Авг',
  'calendar.sep': 'Сен',
  'calendar.oct': 'Окт',
  'calendar.nov': 'Ноя',
  'calendar.dec': 'Дек',

  // Onboarding
  'onboarding.skip': 'Пропустить',
  'onboarding.next': 'Далее',
  'onboarding.stepCurrentOfTotal': 'Шаг {current} из {total}',
  'onboarding.getStarted': 'Начать',
  'onboarding.alreadyHaveAJournalImportIt':
    'Уже ведёшь дневник? Восстанови или импортируй его',
  'onboarding.welcome.version': 'Версия {version}',
  'onboarding.aPrivatePlaceForYourGratitudeFreeOfflineYours':
    'Личное место для твоей благодарности. Бесплатно, без интернета, только для тебя.',
  'onboarding.importYourJournal': 'Импорт дневника',
  'onboarding.whereIsYourJournalComingFrom': 'Откуда переносим дневник?',
  'onboarding.tackbokBackup': 'Резервная копия Tackbok',
  'onboarding.gratitudeApp': 'Приложение Gratitude',
  'onboarding.presentlyApp': 'Приложение Presently',
  'onboarding.whatShouldWeCallYou': 'Как к тебе обращаться?',
  'onboarding.yourNameIsOnlyUsedToGreetYouInsideThe':
    'Имя нужно только для приветствия в приложении.',
  'onboarding.yourNameOptional': 'Твоё имя (необязательно)',
  'onboarding.staysOnYourDevice': 'Остаётся на твоём устройстве.',
  'onboarding.makeItYours': 'Настрой под себя',
  'onboarding.pickALookYouCanChangeEverythingLaterInSettings':
    'Выбери оформление. Всё можно изменить позже в настройках.',
  'onboarding.aWalkInTheMorningSun': 'Прогулка под утренним солнцем',
  'onboarding.gratefulForQuietStreetsWarmCoffeeAndASkyFull':
    'Спасибо за тихие улицы, горячий кофе и небо, полное красок.',
  'onboarding.moreThemes': 'Другие темы…',
  'onboarding.whatDoYouWantToBeMoreGratefulFor':
    'За что тебе хочется чаще говорить спасибо?',
  'onboarding.wellSuggestWritingPromptsFromTheAreasYouPick':
    'Мы будем предлагать подсказки для записей по выбранным темам.',
  'onboarding.pickAtLeastCount': 'Выбери хотя бы {count}',
  'onboarding.helpImproveTackbok': 'Поможешь улучшить Tackbok?',
  'onboarding.tackbokIsFreeAndOpenSourceAnonymousStatsHelpUs':
    'Tackbok — бесплатное приложение с открытым исходным кодом. Анонимная статистика помогает нам находить ошибки и понимать, какие функции важны.',
  'onboarding.anonymousUsageStatsOnlyIncludingWhichScreensAndFeaturesGet':
    'Только анонимная статистика использования, в том числе какие экраны и функции используются.',
  'onboarding.neverYourJournalContentPhotosVoiceMemosOrAnythingYou':
    'Никогда не собираем содержимое дневника, фото, голосовые заметки и то, что ты вводишь.',
  'onboarding.openSourceTheExactEventListIsPublicInThe':
    'Открытый исходный код. Точный список событий опубликован в репозитории.',
  'onboarding.seeExactlyWhatWeCollect': 'Что именно мы собираем',
  'onboarding.shareAnonymousStats': 'Делиться статистикой',
  'onboarding.noThanks': 'Не делиться',
  'onboarding.whatWeCollect': 'Что мы собираем',
  'onboarding.withYourPermissionTackbokRecordsLimitedAnonymousUsageInformationThis':
    'С твоего разрешения Tackbok записывает ограниченные анонимные данные об использовании. Это могут быть открытые экраны, использованные функции и то, успешно ли прошли необязательные операции. Содержимое дневника и всё, что ты вводишь, туда никогда не попадает.',
  'onboarding.auditTheAnalyticsCodeOnGithub': 'Проверить код аналитики на GitHub',
  'onboarding.neverCollected': 'Никогда не собирается',
  'onboarding.yourJournalTextTitlesPhotosVoiceMemosTagsName':
    'Текст дневника, заголовки, фото, голосовые заметки, теги, имя и всё, что ты вводишь. Никакой рекламы, продажи данных и стороннего отслеживания.',
  'onboarding.youreAllSetName': 'Всё готово, {name}!',
  'onboarding.youreAllSet': 'Всё готово!',
  'onboarding.twoLastThingsYouCanTurnOnBothAreOptional':
    'Напоследок две вещи, которые можно включить. Обе необязательны.',
  'onboarding.appIconAppearsAfterLeaving':
    'Новый значок появится, когда ты выйдешь из Tackbok.',
  'onboarding.finish.oneOptionalThing':
    'Напоследок одна вещь, которую можно включить. Это необязательно.',
  'onboarding.addExampleEntries': 'Добавить примеры записей',
  'onboarding.aFewSampleEntriesShowHowPhotosVoiceMemosMoods':
    'Несколько примеров покажут, как работают фото, голосовые заметки, настроение и теги. Их можно убрать в любой момент одним нажатием.',
  'onboarding.remindMeDaily': 'Напоминать каждый день',
  'onboarding.aGentleNudgeToWriteNeverYourJournalContent':
    'Мягкое напоминание написать в дневник. Без содержимого дневника.',
  'onboarding.remindMeAtTime': 'Напоминать в {time}',
  'onboarding.settingThingsUp': 'Настраиваем…',
  'onboarding.startJournaling': 'Начать вести дневник',
  'onboarding.showingExampleEntries': 'Показаны примеры записей',
  'onboarding.removeAll': 'Убрать все',
  'onboarding.hideThisBanner': 'Скрыть баннер',
  'onboarding.exampleEntriesRemoved': 'Примеры записей убраны',
  'onboarding.failedToRemoveExampleEntries': 'Не удалось убрать примеры записей',
  'onboarding.addTodaysEntryHere': 'Здесь добавляется запись за сегодня.',
  'onboarding.pressAndHoldThenDragToMoveTheseButtonsAlong':
    'Нажми и удерживай, затем перетащи, чтобы передвинуть кнопки вдоль края.',
  'onboarding.tapAnEntryToViewOrEditIt':
    'Нажми на запись, чтобы открыть или изменить её.',
  'onboarding.findMemoriesByTextOrTag': 'Ищи воспоминания по тексту или тегу.',
  'onboarding.replayOnboarding': 'Пройти знакомство заново',
  'onboarding.runTheWelcomeSetupAgain': 'Снова запустить начальную настройку',
  'onboarding.replayOnboarding2': 'Пройти знакомство заново?',
  'onboarding.theWelcomeSetupWillStartAgainYourJournalEntriesAnd':
    'Начальная настройка запустится снова. Записи и настройки сохранятся.',
  'onboarding.replay': 'Пройти заново',

  // Onboarding sample entries (seeded content)
  sample_entry_welcome_title: 'Добро пожаловать в Tackbok 👋',
  sample_entry_welcome_body:
    'Это твой дневник благодарности — место для хороших моментов. Нажми кнопку +, чтобы написать одну строчку или целую страницу, раз в день или когда захочется. Нажми на эту карточку, чтобы прочитать запись целиком.',
  sample_entry_photos_title: 'Маленькие моменты',
  sample_entry_photos_body:
    'К воспоминанию можно прикрепить фото. Нажми на фото, чтобы увеличить его.',
  sample_entry_voice_title: 'Своими словами',
  sample_entry_voice_body:
    'Иногда проще сказать вслух. Нажми кнопку воспроизведения, чтобы послушать короткую голосовую заметку.',
  sample_entry_tags_body:
    'Эта запись отвечает на одну из подсказок, и у неё два тега. Попробуй поиск вверху и фильтр по тегу, чтобы снова её найти.',

  // Insights
  'insights.insights': 'Статистика',
  'insights.overview': 'Обзор',
  'insights.gratitudeScore': 'Индекс благодарности',
  'insights.currentStreak': 'Текущая серия',
  'insights.longestStreak': 'Самая длинная серия',
  'insights.daysJournaled': 'Дней с записями',
  'insights.consistency': 'Регулярность',
  'insights.entries': 'Записи',
  'insights.less': 'Меньше',
  'insights.more': 'Больше',
  'insights.yourHappiestDayIsWeekday': '{weekday} — твой самый счастливый день',
  'insights.moodOverTime': 'Динамика настроения',
  'insights.writingHabits': 'Когда ты пишешь',
  'insights.morning': 'Утро',
  'insights.afternoon': 'День',
  'insights.evening': 'Вечер',
  'insights.night': 'Ночь',
  'insights.youreAMorningWriter': 'Ты чаще пишешь по утрам',
  'insights.youreAnAfternoonWriter': 'Ты чаще пишешь днём',
  'insights.youreAnEveningWriter': 'Ты чаще пишешь вечером',
  'insights.youreANightWriter': 'Ты чаще пишешь по ночам',
  'insights.entriesPerMonth': 'Записей в месяц',
  'insights.topTags': 'Популярные теги',
  'insights.totals': 'Всего',
  'insights.words': 'Слова',
  'insights.characters': 'Символы',
  'insights.photos': 'Фото',
  'insights.voiceMemos': 'Голосовые заметки',
  'insights.yourMemories': 'Твои воспоминания',
  'insights.onThisDay': 'В этот день',
  'insights.oneYearAgoToday': 'Год назад в этот день',
  'insights.oneMonthAgoToday': 'Месяц назад в этот день',
  'insights.countYearsAgoToday': 'Лет назад в этот день: {count}',
  'insights.aMomentFromThisDay': 'Момент из этого дня',
  'insights.noInsightsYet': 'Статистики пока нет',
  'insights.writeAFewEntriesAndYourStatsWillShowUp':
    'Напиши несколько записей, и здесь появится статистика.',

  // Sharing and achievements
  'sharing.shareYourGratitude': 'Поделиться благодарностью',
  'sharing.iWasGratefulFor': 'Моя благодарность',
  'sharing.shareImage': 'Поделиться картинкой',
  'sharing.shareEntry': 'Поделиться записью',
  'sharing.includeMood': 'Добавить настроение',
  'sharing.moodIsHiddenUnlessYouIncludeIt': 'Настроение скрыто, пока ты его не добавишь',
  'sharing.includePhotos': 'Добавить фото',
  'sharing.upToTheFirstFivePhotosWillBeShared':
    'Будут отправлены первые фото — не больше пяти',
  'sharing.chooseAStyle': 'Выбери стиль',
  'sharing.sharingIsNotAvailableOnThisDevice': 'На этом устройстве нельзя поделиться',
  'sharing.couldNotShareImagePleaseTryAgain':
    'Не удалось поделиться картинкой. Попробуй ещё раз.',
  'sharing.shareVoiceNote': 'Поделиться голосовой заметкой',
  'sharing.couldNotShareVoiceNotePleaseTryAgain':
    'Не удалось поделиться голосовой заметкой. Попробуй ещё раз.',
  'sharing.saveImage': 'Сохранить картинку',
  'sharing.saveVoiceNote': 'Сохранить голосовую заметку',
  'sharing.couldNotSavePleaseTryAgain': 'Не удалось сохранить. Попробуй ещё раз.',
  'sharing.saved': 'Сохранено',
  'sharing.themeTheme': 'Тема {theme}',
  'sharing.themeThemeSelected': 'Тема {theme}, выбрана',
  'sharing.dayOneComplete': 'Первый день позади!',
  'sharing.aBeautifulBeginningKeepNoticingTheGood':
    'Прекрасное начало. Продолжай замечать хорошее.',
  'sharing.countDaysOfGratitude': 'Дней благодарности: {count}!',
  'sharing.congratulationsOnMakingGratitudePartOfYourJourney':
    'Поздравляем: благодарность стала частью твоего пути.',
  'sharing.shareAchievement': 'Поделиться достижением',
  'sharing.openCountDayAchievement': 'Посмотреть достижение (дней: {count})',

  // Date Format Patterns (placeholders: {weekday}, {month}, {day}, {year})
  'dateFormat.timeLabel': '{weekday}, {time}',

  // Cloud Backup & Sync
  'cloud.attentionNeeded': 'Требуется внимание',
  'cloud.backUpAndSyncYourJournalWithYourOwnGoogle':
    'Резервное копирование и синхронизация дневника с твоим собственным Google Диском. Данные идут прямо с телефона на твой Диск. Разработчик Tackbok их никогда не видит.',
  'cloud.lastUpdatedDateTime': 'Последнее обновление: {date}, {time}',
  'cloud.beforeYouConnect': 'Перед подключением',
  'cloud.checkingGoogleDriveForChanges': 'Проверяем изменения на Google Диске…',
  'cloud.chooseABackupToMergeWithThisJournalBothSides':
    'Выбери резервную копию, которую нужно объединить с этим дневником. Данные с обеих сторон сохранятся.',
  'cloud.chooseABackupToRestoreOnThisDevice':
    'Выбери резервную копию, которую нужно восстановить на этом устройстве.',
  'cloud.chooseWhichCopiesOfYourJournalToRemove': 'Выбери, какие копии дневника удалить.',
  'cloud.cloudBackupSync': 'Облачная копия и синхронизация',
  'cloud.cloudBackupConnected': 'Облачная копия подключена',
  'cloud.cloudBackupCouldNotBeUpdated': 'Не удалось обновить облачную копию',
  'cloud.cloudBackupDeleted': 'Облачная копия удалена',
  'cloud.cloudBackupDeletionReceived': 'Получен запрос на удаление облачной копии',
  'cloud.cloudBackupNumber': 'Облачная копия {number}',
  'cloud.backupsAreEncryptedInTransitAndAtRestByGoogle':
    'Резервная копия идёт прямо с этого телефона в скрытую папку Tackbok на твоём Google Диске. Она никогда не отправляется разработчику Tackbok, а Tackbok не видит другие файлы на твоём Диске. Google защищает её так же, как другие твои файлы, но сквозного шифрования у неё нет.',
  'cloud.restoreComplete': 'Восстановление завершено',
  'cloud.restoreNeedsAttention': 'Восстановление требует внимания',
  'cloud.restorePausedItContinuesWhenTackbokIsOpenAndOnline':
    'Восстановление приостановлено. Оно продолжится, когда Tackbok будет открыт и подключён к интернету.',
  'cloud.youCanKeepUsingTackbokWhileItRestores':
    'Пока идёт восстановление, Tackbok можно пользоваться.',
  // While a cloud restore reads and saves the journal; a large one can keep
  // the app busy for a while, so it doesn't promise the app stays usable.
  'cloud.restoreMayTakeAMoment': 'Это может занять некоторое время.',
  'cloud.yourJournalIsReadyDownloadingPhotosAndVoiceNotesProgress':
    'Дневник готов. Фото и голосовые заметки на этом устройстве: {downloaded} из {total}.',
  'cloud.photosAndVoiceNotesWaitingForWiFiCount':
    'Фото и голосовые заметки, ожидающие Wi-Fi: {number}',
  'cloud.viewCloudBackup': 'Открыть облачную копию',
  'cloud.connectGoogleDrive': 'Подключить Google Диск',
  'cloud.connecting': 'Подключение…',
  'cloud.createCloudBackup': 'Создать облачную копию',
  'cloud.deleteCloudAndLocalJournalData':
    'Удалить данные дневника в облаке и на устройстве',
  'cloud.deleteCloudBackup': 'Удалить облачную копию',
  'cloud.deleteCloudBackup2': 'Удалить облачную копию?',
  'cloud.deleteJournalEverywhere': 'Удалить дневник везде',
  'cloud.deleteJournalEverywhere2': 'Удалить дневник везде?',
  'cloud.deleteOrResetData': 'Удаление и сброс данных',
  'cloud.deletingJournalEverywhere': 'Удаляем дневник везде…',
  'cloud.removingTheCloudBackupAndJournalData':
    'Удаляем облачную копию и данные дневника. Если выйти из Tackbok, удаление можно будет продолжить, когда ты вернёшься.',
  'cloud.disconnect': 'Отключить',
  'cloud.disconnecting': 'Отключение…',
  'cloud.disconnectedYourJournalStaysOnThisPhone':
    'Отключено. Дневник остаётся на этом телефоне, а резервная копия — на твоём Google Диске.',
  'cloud.couldNotDisconnectTryAgain': 'Не удалось отключить. Попробуй ещё раз.',
  'cloud.pausing': 'Приостанавливаем…',
  'cloud.disconnectProvider': 'Отключить {provider}',
  'cloud.disconnectProviderFromThisDevice': 'Отключить {provider} на этом устройстве?',
  'cloud.disconnectThenDeleteLocalJournalDataOnly':
    'Отключить, затем удалить данные дневника только на устройстве',
  'cloud.editsRemainSafelyQueuedOnThisDevice':
    'Изменения надёжно сохранены в очереди на этом устройстве.',
  'cloud.googleDrive': 'Google Диск',
  'cloud.googleDriveAccessIsRequiredTryAgainAndSelectThe':
    'Нужен доступ к Google Диску. Попробуй ещё раз и отметь флажок доступа к Диску.',
  'cloud.googleDriveConnected': 'Google Диск подключён',
  'cloud.googleDriveConnectionWasNotCompleted': 'Подключение к Google Диску не завершено',
  'cloud.googleDriveCouldNotBeReachedYourChangesRemainSafely':
    'Не удалось связаться с Google Диском. Изменения надёжно сохранены в очереди.',
  'cloud.photosAndVoiceMemosAreWaitingForWiFiYour':
    'Фото и голосовые заметки ждут Wi-Fi. Изменения надёжно сохранены в очереди.',
  'cloud.aPhotoOrVoiceNoteOnThisDeviceCouldNotBeRead':
    'Не удалось прочитать фото или голосовую заметку на этом устройстве. Изменения надёжно сохранены в очереди.',
  'cloud.googleDriveDisconnectedOnThisDevice': 'Google Диск отключён на этом устройстве',
  'cloud.googleDriveIsBusyTryAgainShortly': 'Google Диск занят. Попробуй чуть позже.',
  'cloud.googleDriveNeedsToBeReconnected': 'Google Диск нужно подключить заново.',
  'cloud.googleDriveReconnected': 'Google Диск подключён заново',
  'cloud.googleDriveStorageIsFull': 'Хранилище Google Диска заполнено.',
  'cloud.googleDriveStatus': 'Google Диск — {status}',
  'cloud.ifGoogleShowsADriveAccessCheckboxSelectItBackup':
    'Если Google попросит разрешить Tackbok пользоваться своей папкой на твоём Диске, разреши, чтобы подключить резервное копирование.',
  'cloud.journalDeletionReceived': 'Получен запрос на удаление дневника',
  'cloud.photosAndVoiceNotesSyncOnlyOnWiFi':
    'Фото и голосовые заметки загружаются и скачиваются только по Wi-Fi. Остальной дневник копируется и через мобильный интернет, если только новое фото профиля не ждёт Wi-Fi.',
  'cloud.keepLocalDataAndTheCloudCopy':
    'Данные на устройстве и копия в облаке сохранятся',
  'cloud.keepLocalJournalData': 'Данные дневника на устройстве сохранятся',
  'cloud.keepTheCloudCopyAndOtherDevices':
    'Облачная копия сохранится, другие устройства останутся подключены',
  'cloud.lastSuccessfulSyncDate': 'Последняя успешная синхронизация: {date}',
  'cloud.localDataAndTheCloudBackupWillBothRemainOther':
    'Останутся и данные на устройстве, и облачная копия. Другие устройства останутся подключены.',
  'cloud.savingYourChangesToGoogleDrive': 'Сохраняем изменения на Google Диск…',
  'cloud.noTackbokBackupFoundInThisGoogleAccount':
    'В этом аккаунте Google нет резервной копии Tackbok',
  'cloud.noInternetConnectionYourChangesRemainSafelyQueued':
    'Нет подключения к интернету. Изменения надёжно сохранены в очереди.',
  'cloud.noExistingTackbokBackupWasFoundCreateOneForThis':
    'Резервная копия Tackbok не найдена. Создай её для этого дневника.',
  'cloud.optionalCloudBackup': 'Необязательная облачная копия',
  'cloud.pauseSync': 'Приостановить синхронизацию',
  'cloud.preparingYourChanges': 'Готовим изменения…',
  'cloud.restoringYourJournalFromGoogleDrive': 'Восстанавливаем дневник с Google Диска…',
  'cloud.profile': 'Профиль',
  'cloud.reconnectGoogleDrive': 'Подключить Google Диск заново',
  'cloud.conflicts.title': 'Изменено на двух устройствах',
  'cloud.conflicts.nameChanged':
    'Имя изменили на двух устройствах. Текущее: «{current}». Другая версия: «{other}».',
  'cloud.conflicts.nameChangedNoCurrent':
    'Имя изменили на двух устройствах. Текущее: без имени. Другая версия: «{other}».',
  'cloud.conflicts.nameRemoved':
    'Имя изменили на двух устройствах. Текущее: «{current}». Другая версия: без имени.',
  'cloud.conflicts.useName': 'Выбрать «{name}»',
  'cloud.conflicts.removeName': 'Оставить без имени',
  'cloud.conflicts.keepCurrent': 'Оставить текущую версию',
  'cloud.conflicts.photoChanged': 'Фото профиля изменили на другом устройстве.',
  'cloud.conflicts.otherPhoto': 'Фото профиля с другого устройства',
  'cloud.conflicts.usePhoto': 'Выбрать это фото',
  // Conflicts card: another device removed the profile photo; the button keeps no photo.
  'cloud.conflicts.photoRemoved': 'Фото профиля удалили на другом устройстве.',
  'cloud.conflicts.removePhoto': 'Оставить без фото',
  'cloud.conflicts.entriesEdited':
    'Записи, изменённые одновременно на двух устройствах: {count}. Обе версии есть в дневнике.',
  'cloud.conflicts.showThem': 'Показать',
  'cloud.conflicts.otherVersionsTitle': 'Другие версии',
  'cloud.conflicts.otherVersionsDescription':
    'Эти записи изменили одновременно на двух устройствах, поэтому сохранились обе версии. Выбери, какую оставить, или сохрани обе как отдельные записи.',
  'cloud.conflicts.noOtherVersions': 'Ни у одной записи нет другой версии.',
  // Home notice while name, photo or returned-entry choices are open; opens Cloud backup.
  'cloud.conflicts.homeNotice':
    'Некоторые изменения внесли одновременно на двух устройствах. Посмотри, что сохранилось.',
  // Home notice when only entry conflicts are open; opens Other versions.
  'cloud.conflicts.homeNoticeEntries':
    'Записи, изменённые одновременно на двух устройствах: {count}. Ничего не потерялось: все версии есть в дневнике.',
  'cloud.conflicts.compareVersions': 'Сравнить версии',
  // Close button on the Home conflicts notice, and its screen-reader hint.
  'cloud.conflicts.hideNotice': 'Скрыть уведомление',
  'cloud.conflicts.hideNoticeHint':
    'Скрывает его на всех твоих устройствах. Оно появится снова, если изменения опять внесут одновременно на двух устройствах.',
  // Description of the Cloud backup row that opens the Other versions screen.
  'cloud.conflicts.otherVersionsRow': 'Записи, сохранённые в двух версиях',
  'cloud.conflicts.loadFailed': 'Не удалось загрузить варианты выбора.',
  'cloud.conflicts.otherVersionsLoadFailed': 'Не удалось загрузить другие версии.',
  // Heading of a group on Other versions: an entry and the versions sync kept of it.
  'cloud.conflicts.versionsOf': 'Версии записи от {date}',
  'cloud.conflicts.original': 'Оригинал',
  // Button under one version on Other versions; keeps it instead of the other versions.
  'cloud.conflicts.keepThisOne': 'Оставить эту',
  // Screen reader label of "Keep this one" under the original.
  'cloud.conflicts.keepOriginal': 'Оставить оригинал',
  // Screen reader label of "Keep this one" under another version.
  'cloud.conflicts.keepOtherVersion': 'Оставить другую версию',
  'cloud.conflicts.keepThisOneTitle': 'Оставить эту версию?',
  'cloud.conflicts.keepThisOneMessage':
    'Эта версия останется на всех твоих устройствах вместо остальных (их {count}).',
  // Confirm button of "Keep this version?" on Other versions.
  'cloud.conflicts.keepConfirm': 'Оставить эту версию',
  // Button under another version on Other versions: it becomes a new entry; the entry keeps its shown version.
  'cloud.conflicts.keepBoth': 'Оставить обе',
  // Screen reader hint of "Keep both".
  'cloud.conflicts.keepBothHint':
    'Сохраняет эту версию как новую запись с той же датой, настроением и тегами. Вложения остаются в исходной записи.',
  // Shown and announced after "Keep both".
  'cloud.conflicts.keptBoth': 'Сохранено как новая запись.',
  'cloud.conflicts.attachmentCount': 'Вложения: {count}',
  // Conflicts card: a deleted entry is back because it was edited on another device.
  'cloud.conflicts.entryReturned':
    'Эту запись удалили на одном устройстве, пока её меняли на другом, поэтому изменённая версия сохранилась.',
  // Conflicts card: replaces one row per entry when more than a few came back.
  'cloud.conflicts.entriesReturned':
    'Записи, удалённые на одном устройстве, но изменённые на другом: {count}. Изменённые версии сохранились.',
  'cloud.conflicts.openEntry': 'Открыть запись',
  'cloud.conflicts.gotIt': 'Понятно',
  // A choice on Other versions or the conflicts card was refused: the versions changed meanwhile.
  'cloud.conflicts.versionsChanged':
    'Версии изменились во время выбора, поэтому ничего не сохранено. Проверь их и выбери снова.',
  // Other versions after the last choice, when no entry has another version left.
  'cloud.conflicts.allDone': 'Готово. Теперь у каждой записи одна версия.',
  // Other versions: what differs between the versions of one entry.
  'cloud.conflicts.titleDiffers': 'Заголовок отличается',
  'cloud.conflicts.textDiffers': 'Текст отличается',
  'cloud.conflicts.moodDiffers': 'Настроение отличается',
  'cloud.conflicts.dateDiffers': 'Дата отличается',
  'cloud.conflicts.timeDiffers': 'Время отличается',
  'cloud.resetThisDeviceOnly': 'Сбросить дневник только на этом устройстве',
  'cloud.resetThisDeviceOnly2': 'Сбросить дневник только на этом устройстве?',
  'cloud.merge': 'Объединить',
  'cloud.restoreCloudBackup': 'Восстановить облачную копию',
  'cloud.restoreFromYourCloudBackup': 'Восстановить из облачной копии на Google Диске',
  'cloud.restoring': 'Восстановление…',
  'cloud.safelyQueued': 'Сохранено и ждёт синхронизации',
  'cloud.gettingChangesFromYourOtherDevices': 'Получаем изменения с других устройств…',
  'cloud.setupElapsedSeconds': 'Прошло времени: {seconds} с',
  'cloud.setupProgressHelp':
    'Tackbok подключает это устройство и запускает первую синхронизацию. Большие резервные копии, фото и голосовые заметки могут занять больше времени.',
  'cloud.setupTakingLonger':
    'Это занимает больше времени, чем обычно. Проверь подключение к интернету. Если выйти из Tackbok, работа продолжится с того же места.',
  'cloud.settingUpCloudSync': 'Настраиваем синхронизацию…',
  'cloud.downloadingPhotosAndVoiceNotes': 'Скачиваем фото и голосовые заметки…',
  'cloud.syncCompleted': 'Синхронизация завершена',
  'cloud.syncNow': 'Синхронизировать',
  'cloud.resumeSyncToSyncNow': 'Возобнови синхронизацию, чтобы синхронизировать сейчас.',
  'cloud.fixTheProblemAboveToSyncNow':
    'Исправь проблему выше, чтобы синхронизировать сейчас.',
  'cloud.syncPaused': 'Синхронизация приостановлена',
  'cloud.syncResumed': 'Синхронизация возобновлена',
  'cloud.syncIsFasterWithTackbokOpen':
    'С открытым Tackbok это быстрее. Если выйти, работа продолжится с того же места.',
  'cloud.progress.combiningChanges': 'Объединяем изменения…',
  'cloud.progress.checkingDownload': 'Проверяем скачанное…',
  'cloud.progress.confirmingUpload': 'Подтверждаем загрузку…',
  'cloud.progress.checkingPhotosAndVoiceNotes':
    'Проверяем загруженные фото и голосовые заметки…',
  'cloud.progress.uploadingPhotosAndVoiceNotes': 'Загружаем фото и голосовые заметки…',
  'cloud.progress.devicesChecked': 'Проверено устройств: {done} из {count}',
  'cloud.progress.filesDownloaded': 'Скачано файлов: {done} из {count}',
  // Items or file sizes done so far, e.g. "3 of 12" or "1.2 MB of 4.8 MB".
  'cloud.progress.doneOfTotal': '{done} из {total}',
  // Photos and voice notes done, then their sizes: "3 of 12 (8.4 MB of 31 MB)".
  'cloud.progress.doneOfTotalWithAmount':
    '{done} из {total} ({doneAmount} из {totalAmount})',
  'cloud.progress.stepOfTotal': 'Шаг {step} из {total}',
  // {timeLeft} is cloud.progress.aboutMinutesLeft or cloud.progress.lessThanAMinuteLeft.
  'cloud.progress.stepOfTotalWithTimeLeft': 'Шаг {step} из {total} · {timeLeft}',
  // Estimated time left in the current step; follows the step after " · ".
  'cloud.progress.aboutMinutesLeft': 'осталось около {minutes} мин',
  'cloud.progress.lessThanAMinuteLeft': 'осталось меньше минуты',
  'cloud.progress.rateLimitedRetryingInSeconds':
    'Google попросил нас притормозить. Новая попытка через {seconds} с',
  'cloud.progress.connectionProblemRetryingInSeconds':
    'Проблема с подключением. Новая попытка через {seconds} с',
  'cloud.progress.waitingForInternet': 'Ждём подключения к интернету…',
  'cloud.progress.waitingForWifi':
    'Ждём Wi-Fi, чтобы синхронизировать фото и голосовые заметки',
  'cloud.syncMediaOnWiFiOnly': 'Медиафайлы только по Wi-Fi',
  'cloud.syncing': 'Синхронизация…',
  'cloud.theCloudCopyAndThisDevicesJournalWillBePermanently':
    'Копия в облаке и дневник на этом устройстве будут удалены навсегда. Другие устройства удалят свой дневник при синхронизации.',
  'cloud.theCloudCopyWillBePermanentlyDeletedAfterVerificationLocal':
    'Копия в облаке будет удалена навсегда после проверки. Данные дневника на устройстве останутся.',
  'cloud.thisCloudBackupWasDeletedLocalJournalDataRemainsOn':
    'Эта облачная копия удалена. Данные дневника остаются на этом устройстве.',
  'cloud.thisCloudBackupContainsDataTackbokCannotRead':
    'В этой облачной копии есть данные, которые Tackbok не может прочитать.',
  'cloud.finishDeletingThisJournal': 'Завершить удаление дневника?',
  'cloud.cloudDeletionIsAlreadyRecordedEraseTheRemainingJournalData':
    'Удаление в облаке уже зафиксировано. Сотри оставшиеся данные дневника с этого устройства.',
  'cloud.finishDeletion': 'Завершить удаление',
  'cloud.yourGoogleEmailIsStoredSecurelyOnThisDeviceTo':
    'Адрес почты твоего аккаунта Google хранится на этом телефоне, чтобы показывать, какой аккаунт подключён, и удаляется при отключении.',
  'cloud.thisDeviceDisconnectsFirstThenDeletesItsLocalJournalThe':
    'Сначала устройство отключится, затем удалит свой дневник. Облачная копия и другие устройства останутся.',
  'cloud.thisDeviceWasReset': 'Дневник на этом устройстве сброшен',
  'cloud.thisJournalWasDeletedEverywhereThisDeviceIsDisconnected':
    'Этот дневник удалён везде. Это устройство отключено.',
  'cloud.upToDate': 'Всё актуально',
  'cloud.waitingForTheFirstSuccessfulSync': 'Ждём первую успешную синхронизацию',
  'cloud.youCanLeaveThisScreenSyncingResumesWhenTackbokIs':
    'С этого экрана можно уйти: синхронизация продолжится, когда Tackbok будет активен.',
  'cloud.yourJournalStaysOnYourDeviceCloudBackupIsOptional':
    'Дневник остаётся на твоём телефоне. Резервная копия создаётся по желанию и попадает только на твой Google Диск.',
  'cloud.countChangesSafelyQueued': 'Изменения сохранены и ждут синхронизации: {count}',
  'cloud.countChangesRemaining': 'Осталось изменений: {count}',
  'cloud.photosAndVoiceNotesToDownloadCount':
    'Фото и голосовые заметки к скачиванию: {number}',
  'cloud.googleDriveAuthorizationNeedsAttention':
    'Google Диск просит войти снова. Синхронизация остановлена.',
  'cloud.thisBackupBelongsToADifferentConnectedGoogleAccount':
    'Эта резервная копия принадлежит другому аккаунту Google. Синхронизация остановлена.',
  'cloud.googleDrivePermissionWasNotFullyGranted':
    'Tackbok не получил полный доступ к Google Диску. Синхронизация остановлена.',
  'cloud.theConnectedCloudBackupDoesNotMatchThisJournal':
    'Подключённая резервная копия принадлежит другому дневнику. Синхронизация остановлена.',
  'cloud.thisBackupWasCreatedByANewerTackbokVersion':
    'Эта резервная копия создана более новой версией Tackbok. Синхронизация остановлена.',
  'cloud.aCloudSnapshotFailedItsSafetyChecks':
    'Не удалось прочитать часть резервной копии на Google Диске. Синхронизация остановлена.',
  'cloud.aDeviceBackupPointsToAMissingSnapshot':
    'Части резервной копии нет на Google Диске. Синхронизация остановлена.',
  'cloud.anotherPhoneBacksUpAsThisDevice':
    'Другой телефон создаёт резервные копии под именем этого устройства, например после того, как на нём восстановили резервную копию телефона. На этом телефоне синхронизация остановлена. Продолжи как новое устройство, чтобы синхронизация снова заработала. Из дневника ничего не потеряно.',
  'cloud.thisDeviceClockWasFarAhead':
    'Дата и время на этом устройстве были установлены далеко в будущем, поэтому другие устройства не могут принять его изменения. Продолжи как новое устройство, чтобы это исправить. Из дневника ничего не потеряно.',
  'cloud.continueAsNewDevice': 'Продолжить как новое устройство',
  'cloud.continuedAsNewDevice': 'Теперь это устройство синхронизируется как новое.',
  'cloud.massDeletion.message':
    'Изменения с другого устройства удалили бы большую часть дневника на этом устройстве. Ничего не удалено. Сохрани свои записи или удали их и здесь, если так и было задумано.',
  'cloud.massDeletion.keep': 'Сохранить мои записи',
  'cloud.massDeletion.apply': 'Удалить и здесь',
  'cloud.massDeletion.applyTitle': 'Удалить эти записи и здесь?',
  'cloud.massDeletion.applyDescription':
    'Записи, удалённые на другом устройстве, будут удалены и на этом. Tackbok не сможет их вернуть.',
  'cloud.massDeletion.kept':
    'Записи сохранены. Они вернутся и на других твоих устройствах.',
  'cloud.massDeletion.applied': 'Записи удалены и здесь.',
  // Another device's journal changes conflict in a way the merge cannot resolve.
  'cloud.changesFromAnotherDeviceCouldNotBeCombined':
    'Tackbok не смог объединить изменения с другого устройства с этим. На этом устройстве ничего не изменилось. Синхронизация остановлена. Может помочь обновление Tackbok на твоих устройствах. Копию можно экспортировать в настройках.',
  'cloud.tackbokCouldNotSafelyStageBackupDataOnThisDevice':
    'Tackbok не смог сохранить данные синхронизации на этом устройстве. Возможно, на нём мало места. Синхронизация остановлена.',
  'cloud.googleDriveDoesNotHaveEnoughFreeStorage':
    'Хранилище Google Диска заполнено. Синхронизация остановлена.',
  'cloud.googleDriveDeniedAccessToTheAppBackupFolder':
    'Google Диск не даёт Tackbok доступ к резервной копии. Синхронизация остановлена.',
  'cloud.aReferencedPhotoOrVoiceMemoIsUnavailable':
    'Не удалось найти фото или голосовую заметку. Синхронизация остановлена.',
  'cloud.aLocalPhotoOrVoiceMemoCouldNotBeVerified':
    'Не удалось прочитать фото или голосовую заметку на этом устройстве. Синхронизация остановлена.',
  'cloud.yourJournalIsNotReadyForCloudSyncYet':
    'Tackbok не смог подготовить дневник к резервному копированию. Синхронизация остановлена.',
  'cloud.thisCloudBackupWasDeletedFromAnotherDevice':
    'Эта резервная копия удалена. Записи, которые уже есть на этом устройстве, не удалены.',
  'cloud.thisJournalWasDeletedEverywhereFromAnotherDevice':
    'Дневник и его резервная копия удалены везде. Сотри данные дневника на этом устройстве, чтобы завершить.',
  'cloud.cloudDeletionStoppedBeforeEveryBackupObjectWasRemoved':
    'Удаление резервной копии не завершилось. Часть данных может ещё оставаться на Google Диске. Нажми «Продолжить удаление», чтобы попробовать снова. Если удаление снова останавливается, отключи Google Диск в Tackbok на всех своих устройствах, затем открой веб-версию Google Диска и перейди в «Настройки › Управление приложениями › Tackbok › Параметры › Удалить скрытые данные приложения».',
  'cloud.skippedHeads.unreadable':
    'Tackbok не может прочитать резервную копию одного или нескольких твоих устройств, поэтому их изменения не учитываются. Синхронизация с другими устройствами продолжается.',
  'cloud.skippedHeads.clockAhead':
    'Изменения с одного или нескольких твоих устройств ждут, потому что дата и время на них установлены далеко в будущем. Включи на этих устройствах автоматическую дату и время, затем открой на них Tackbok.',
  'cloud.replaceBackup.action':
    'Заменить эту резервную копию дневником с этого устройства',
  'cloud.replaceBackup.title': 'Заменить эту резервную копию?',
  'cloud.replaceBackup.confirm': 'Заменить копию',
  'cloud.replaceBackup.description':
    'Резервные копии устройств, которые Tackbok не может прочитать, будут удалены с Google Диска, а на их место будет скопирован дневник с этого устройства. Читаемые копии других твоих устройств сохранятся и объединятся как обычно. То, что было только в нечитаемых копиях, восстановить не получится.',
  'cloud.replaceBackup.done': 'Нечитаемые резервные копии удалены.',
  'cloud.history.title': 'История резервных копий',
  'cloud.history.row':
    'Экспортировать или восстановить дневник в том виде, каким он был в один из прошлых дней',
  'cloud.history.description':
    'Google Диск хранит по одной резервной копии за каждый из последних 30 дней. Экспортируй копию в ZIP-файл или восстанови её, чтобы вернуть записи в том виде, в каком они были в тот день.',
  'cloud.history.empty': 'Более ранних резервных копий пока нет.',
  'cloud.history.loadFailed':
    'Не удалось загрузить историю резервных копий. Проверь подключение и попробуй ещё раз.',
  'cloud.history.savedAt': 'Сохранено в {time}',
  'cloud.history.export': 'Экспортировать',
  'cloud.history.restore': 'Восстановить',
  'cloud.history.exportLabel': 'Экспортировать резервную копию от {date}',
  'cloud.history.restoreLabel': 'Восстановить резервную копию от {date}',
  'cloud.history.exported': 'Резервная копия экспортирована',
  'cloud.history.missingMedia':
    'Некоторые фото или голосовые заметки из этой копии больше нигде не хранятся, поэтому они пропущены.',
  'cloud.history.restoreTitle': 'Восстановить резервную копию от {date}?',
  'cloud.history.restoreDescription':
    'Записи из этой копии вернутся, включая удалённые после неё, а записи, написанные позже, останутся. Затем ты выберешь, что делать с записями, которые есть и там, и там: оставить их как есть или заменить версией из копии вместе с фото и тегами. Имя и фото профиля заполнятся, только если они пустые. Чтобы сохранить копию дневника в текущем виде, сначала экспортируй его в настройках.',
  'cloud.history.gone': 'Этой резервной копии больше нет на Google Диске. Выбери другую.',
  'cloud.history.unreadable': 'Эту резервную копию не удаётся прочитать. Выбери другую.',
  'cloud.history.failed':
    'Не удалось подготовить эту резервную копию. Проверь подключение и попробуй ещё раз.',
  'cloud.chooseAGoogleAccountToReconnect':
    'Выбери аккаунт Google для повторного подключения',
  'cloud.updateTackbok': 'Обновить Tackbok',
  'cloud.manageGoogleDriveStorage': 'Управлять хранилищем Google Диска',
  'cloud.reviewDeletionAndEraseThisDevice':
    'Проверить удаление и стереть дневник на этом устройстве',
  'cloud.resumeDeletion': 'Продолжить удаление',
  'cloud.syncAgain': 'Синхронизировать снова',
  'cloud.disconnectAndSetUpAgain': 'Отключить и настроить заново',
  'cloud.openSettingsToExport': 'Открыть настройки для экспорта',
  'cloud.openDeviceSettings': 'Открыть настройки устройства',
  'cloud.toKeepACopyUseExportInSettings':
    'Чтобы сохранить копию дневника, нажми «{action}» в разделе «{section}».',
  'cloud.backupFoundButCouldNotBeRead':
    'Tackbok нашёл резервную копию в этом аккаунте Google, но не смог её прочитать. Может помочь обновление Tackbok.',
  'cloud.backupFoundButCouldNotBeReadCreateNew':
    'Tackbok нашёл резервную копию в этом аккаунте Google, но не смог её прочитать. Может помочь обновление Tackbok. Также можно создать новую резервную копию для этого дневника.',
  'cloud.someBackupsInThisAccountCouldNotBeRead':
    'Не удалось прочитать некоторые резервные копии в этом аккаунте. Может помочь обновление Tackbok.',
  /** Restore picker and Backup history: a backup a newer Tackbok made that this version can't use. */
  'cloud.updateToUseThisBackup':
    'Обнови Tackbok, чтобы использовать эту резервную копию.',
  'cloud.cloudDeletionCompleted': 'Удаление в облаке завершено',
  'cloud.cloudBackupRetryCompleted': 'Повторное копирование в облако завершено',
  'cloud.cloudSyncCouldNotFinishYourChangesRemainSafelyQueued':
    'Не удалось завершить синхронизацию. Изменения надёжно сохранены в очереди.',
  'cloud.googleDriveRejectedABackupRequestUpdateTackbokAndRetry':
    'Google Диск не принял запрос от Tackbok. Может помочь обновление Tackbok. Синхронизация остановлена.',
  'time.hours': 'Часы',
  'time.minutes': 'Минуты',
  'common.databaseUpdateFailed': 'Не удалось обновить базу данных дневника: {message}',
} satisfies Translations;
