# Store text in eight languages

The current App Store and Google Play listing text (last updated for 2.0.1). Copy and paste into App Store Connect and Play Console,
and update this file when the listing changes so git history keeps each release's
wording. Character counts per field are at the end of this file. Locale mapping is
the same as the screenshots:

- en → App Store `en-US`, Play `en-US`
- sv → `sv` / `sv-SE`
- es → `es-ES` + `es-MX` / `es-ES` + `es-419` + `es-US`
- it → `it` / `it-IT`
- fr → `fr-FR` + `fr-CA` / `fr-FR` + `fr-CA`
- ru → `ru` / `ru-RU`, on both stores from 2.0.1; also the Galaxy Store, which had it
  first because it requires Russian to sell in Russia
- pt → `pt-BR` + `pt-PT` on both stores; one neutral text, with Brazilian forms where
  a choice is forced (see [`docs/localization.md`](../../docs/localization.md))
- de → `de-DE` on both stores

The same text works for both variants of a language.

Fields:

- **App name** (both stores, 30; "Tackbok" stays the same everywhere, the descriptor
  is translated because the name is each store's strongest search signal)
- **Subtitle** (App Store, 30)
- **Promotional text** (App Store, 170; you can change it any time without a review)
- **Keywords** (App Store, 100; comma-separated, no spaces)
- **Short description** (Play, 80)
- **What's new** (App Store 4000, Play 500)
- **Description** (both stores, 4000)

On the App Store, the name, subtitle and keywords are searched together as one set
of words, so the subtitle and keywords never repeat a word from the name or from
each other. The subtitle adds what the name doesn't say: open source and private.

Google Play, unlike Apple, searches the short and full descriptions. So each
language's main search phrase ("gratitude journal", "tacksamhetsdagbok", "diario
de gratitud", "diario della gratitudine", "journal de gratitude", "дневник благодарности", "diário de gratidão", "Dankbarkeitstagebuch") leads the short
description and appears naturally a few times in the description. Play bans
keyword lists and promotional words ("free", "best", "#1") in the short
description, and every translation must follow the same rules.

[`play-release-notes.txt`](play-release-notes.txt) has the What's new texts with
Play's language tags, ready to paste into a release. For the App Store, remove the
emoji before pasting (see [`docs/release-notes.md`](../../docs/release-notes.md#store-text)).

---

## English (en)

### App name

Tackbok - Gratitude Journal

### Subtitle

Open-source, private diary

### Promotional text

New in 2.0: a fresh look with Christmas and New Year themes, four new languages, and faster, safer cloud backups.

### Keywords

thankful,mindfulness,mood,tracker,reflection,selfcare,wellbeing,prompts,photo,voice,offline,habit

### Short description (Play)

Open-source gratitude journal. Log daily thanks with photos, voice notes & mood.

### What's new

A cosy little update for the holidays:

🍳 KitchenWiz Theme: A sunny kitchen with a gently steaming pot, plus a matching app icon.
🌍 Olá! Tackbok now speaks Portuguese.
🔄 Pull to Sync: Pull down on Home to sync your Drive backup.
🎅 Festive Touches: A Santa hat and a little snow on Home, and a redrawn Christmas icon.
🔋 Lighter Themes: Animated themes need less power and memory.
🐛 Fixes: No reminder once you've written today, and no more crash at launch on some older phones.

### Description

Looking for a simple, private way to practice daily gratitude? Tackbok is a calm, open-source gratitude journal that helps you notice and keep the good moments in your day.

Tackbok means "book of thanks" in Swedish. Write one line in the morning or capture moments all day long. Your gratitude journal stays on your phone, with no account needed.

PRIVATE BY DEFAULT
• Your journal is stored on your device
• No account and no ads
• Open source under the Apache 2.0 license
• Optional anonymous analytics, off by default

CAPTURE THE WHOLE MOMENT
• Write as many entries as you like
• Add photos and voice notes to your diary
• Track your mood and organize with tags
• Find gentle prompts when you need inspiration

SEE YOUR JOURNEY
Mood trends, streaks, a yearly heatmap, milestones worth celebrating, and memories from this day in past years. A mindful way to see how your well-being grows.

MAKE IT YOURS
More than 25 themes, including illustrated and festive ones, plus a choice of fonts and app icons. A gentle daily reminder if you want one. Tackbok speaks 14 languages.

BACKUP ON YOUR TERMS
Tackbok works fully offline. Export and restore backups, import from other gratitude apps, or sync through your own Google Drive with daily backups kept for 30 days.

SUPPORT INDEPENDENT DEVELOPMENT
Optional one-time support purchases unlock nothing extra. Everyone gets the same complete gratitude journal.

Learn more at tackbok.org, or contribute on GitHub.

---

## Svenska (sv)

### App name

Tackbok - Tacksamhetsdagbok

### Subtitle

Privat dagbok, öppen källkod

### Promotional text

Nytt i 2.0: ett fräscht utseende med jul- och nyårsteman, fyra nya språk och snabbare, säkrare säkerhetskopiering i molnet.

### Keywords

glädje,tacksamhet,journal,humör,mående,mindfulness,reflektion,välmående,skrivande,foto,röst,offline

### Short description (Play)

Tacksamhetsdagbok med öppen källkod. Dagens tack med foto, röst och humör.

### What's new

En mysig liten uppdatering till högtiderna:

🍳 Temat KitchenWiz: ett soligt kök med en lätt ångande gryta och en matchande appikon.
🌍 Olá! Nu finns Tackbok på portugisiska.
🔄 Dra nedåt på startsidan för att synka din säkerhetskopia på Drive.
🎅 Festliga detaljer: en tomteluva och lite snö på startsidan och en omritad julikon.
🔋 Animerade teman kräver mindre ström och minne.
🐛 Rättningar: ingen påminnelse om du redan skrivit i dag och inga fler krascher vid start på vissa äldre telefoner.

### Description

Letar du efter ett enkelt och privat sätt att öva tacksamhet varje dag? Tackbok är en lugn tacksamhetsdagbok med öppen källkod som hjälper dig att lägga märke till och spara dagens fina stunder.

Namnet är svenska och betyder en bok för det du är tacksam för. Skriv en rad på morgonen eller fånga stunder hela dagen. Din tacksamhetsdagbok stannar på din telefon, och du behöver inget konto.

PRIVAT SOM STANDARD
• Din dagbok sparas på din enhet
• Inget konto och inga annonser
• Öppen källkod under Apache 2.0-licensen
• Valfri anonym statistik, avstängd som standard

FÅNGA HELA STUNDEN
• Skriv så många inlägg du vill
• Lägg till foton och röstanteckningar i din dagbok
• Följ ditt humör och ordna med taggar
• Hitta varsamma skrivförslag när du behöver inspiration

SE DIN RESA
Humörtrender, sviter, en årsöversikt, milstolpar att fira och minnen från samma dag tidigare år. Ett lugnt sätt att se hur ditt välmående växer.

GÖR DEN TILL DIN
Över 25 teman, bland annat illustrerade och festliga, plus val av typsnitt och appikoner. En vänlig daglig påminnelse om du vill. Tackbok finns på 14 språk.

SÄKERHETSKOPIERING PÅ DINA VILLKOR
Tackbok fungerar helt offline. Exportera och återställ säkerhetskopior, importera från andra tacksamhetsappar eller synka via din egen Google Drive med dagliga säkerhetskopior som sparas i 30 dagar.

STÖD OBEROENDE UTVECKLING
Valfria engångsköp som stöd låser inte upp något extra. Alla får samma kompletta tacksamhetsdagbok.

Läs mer på tackbok.org eller bidra på GitHub.

---

## Español (es)

### App name

Tackbok - Diario de gratitud

### Subtitle

Privado y de código abierto

### Promotional text

Novedades de la 2.0: un aspecto renovado con temas de Navidad y Año Nuevo, cuatro idiomas nuevos y copias en la nube más rápidas y seguras.

### Keywords

agradecimiento,agradecer,ánimo,emociones,bienestar,mindfulness,reflexión,notas,fotos,voz,offline

### Short description (Play)

Diario de gratitud de código abierto. Anota tus gracias con fotos, voz y ánimo.

### What's new

Una acogedora actualización para las fiestas:

🍳 Tema KitchenWiz: cocina soleada, olla humeante e icono a juego.
🌍 Olá! Tackbok ya habla portugués.
🔄 Desliza hacia abajo en el inicio de la app para sincronizar tu copia en Drive.
🎅 Toques festivos: gorro navideño y algo de nieve en el inicio, e icono de Navidad rediseñado.
🔋 Los temas animados usan menos energía y memoria.
🐛 Correcciones: sin recordatorio si ya hay entrada de hoy y sin fallos al abrir la app en algunos teléfonos antiguos.

### Description

¿Buscas una forma sencilla y privada de practicar la gratitud cada día? Tackbok es un diario de gratitud tranquilo y de código abierto que te ayuda a fijarte en los buenos momentos del día y a conservarlos.

Tackbok significa «libro de gracias» en sueco. Escribe una línea por la mañana o recoge momentos a lo largo del día. Tu diario de gratitud se queda en tu teléfono y no necesitas ninguna cuenta.

PRIVADO DE SERIE
• Tu diario se guarda en tu dispositivo
• Sin cuenta y sin anuncios
• Código abierto con licencia Apache 2.0
• Estadísticas anónimas opcionales, desactivadas por defecto

CAPTURA EL MOMENTO COMPLETO
• Escribe todas las entradas que quieras
• Añade fotos y notas de voz a tu diario
• Sigue tu estado de ánimo y organízate con etiquetas
• Encuentra sugerencias amables cuando necesites inspiración

MIRA TU CAMINO
Tendencias de ánimo, rachas, un mapa del año, hitos que celebrar y recuerdos de este mismo día en años anteriores. Una forma consciente de ver cómo crece tu bienestar.

HAZLO TUYO
Más de 25 temas, incluidos ilustrados y festivos, además de distintas fuentes e iconos de app. Un recordatorio diario si lo quieres. Tackbok habla 14 idiomas.

COPIAS A TU MANERA
Tackbok funciona totalmente sin conexión. Exporta y restaura copias de seguridad, importa desde otras apps de gratitud o sincroniza con tu propio Google Drive, con copias diarias guardadas durante 30 días.

APOYA EL DESARROLLO INDEPENDIENTE
Las compras de apoyo opcionales y únicas no desbloquean nada extra. Todo el mundo tiene el mismo diario de gratitud completo.

Más información en tackbok.org, o colabora en GitHub.

---

## Italiano (it)

### App name

Tackbok: Diario di gratitudine

### Subtitle

Privato e open source

### Promotional text

Novità della 2.0: un nuovo look con temi di Natale e Capodanno, quattro nuove lingue e backup nel cloud più veloci e sicuri.

### Keywords

grazie,riconoscenza,umore,emozioni,benessere,mindfulness,riflessione,felicità,foto,voce,offline

### Short description (Play)

Diario della gratitudine open source: i tuoi grazie con foto, voce e umore.

### What's new

Un piccolo aggiornamento dal sapore di festa:

🍳 Tema KitchenWiz: cucina soleggiata, pentola fumante e icona abbinata.
🌍 Olá! Ora Tackbok parla portoghese.
🔄 Trascina giù la Home dell'app per sincronizzare il backup su Drive.
🎅 Dettagli festivi: cappello di Babbo Natale, un po' di neve nella Home e icona natalizia ridisegnata.
🔋 I temi animati usano meno energia e memoria.
🐛 Correzioni: niente promemoria se hai già scritto oggi e niente più crash all'avvio su alcuni vecchi telefoni.

### Description

Cerchi un modo semplice e privato per praticare la gratitudine ogni giorno? Tackbok è un diario della gratitudine calmo e open source che ti aiuta a notare e custodire i bei momenti della giornata.

Tackbok in svedese significa «libro dei ringraziamenti». Scrivi una riga al mattino o raccogli momenti per tutto il giorno. Il tuo diario della gratitudine resta sul telefono e non serve alcun account.

PRIVATO PER IMPOSTAZIONE PREDEFINITA
• Il tuo diario è salvato sul dispositivo
• Nessun account e nessuna pubblicità
• Open source con licenza Apache 2.0
• Statistiche anonime facoltative, disattivate per impostazione predefinita

CATTURA IL MOMENTO PER INTERO
• Scrivi tutte le voci che vuoi
• Aggiungi foto e memo vocali al tuo diario
• Monitora il tuo umore e organizza con i tag
• Trova spunti gentili quando ti serve ispirazione

GUARDA IL TUO PERCORSO
Andamento dell'umore, serie di giorni, una mappa dell'anno, traguardi da festeggiare e ricordi di questo stesso giorno negli anni passati. Un modo consapevole per vedere crescere il tuo benessere.

RENDILO TUO
Oltre 25 temi, anche illustrati e festivi, con caratteri e icone dell'app a scelta. Un promemoria quotidiano, se lo desideri. Tackbok parla 14 lingue.

BACKUP COME VUOI TU
Tackbok funziona completamente offline. Esporta e ripristina i backup, importa da altre app della gratitudine o sincronizza con il tuo Google Drive, con backup giornalieri conservati per 30 giorni.

SOSTIENI LO SVILUPPO INDIPENDENTE
Gli acquisti di supporto, facoltativi e una tantum, non sbloccano nulla in più. Tutti hanno lo stesso diario della gratitudine completo.

Scopri di più su tackbok.org o contribuisci su GitHub.

---

## Français (fr)

### App name

Tackbok - Journal de gratitude

### Subtitle

Privé et open source

### Promotional text

Nouveau dans la 2.0 : un nouveau look avec des thèmes de Noël et du Nouvel An, quatre nouvelles langues et des sauvegardes cloud plus rapides et plus sûres.

### Keywords

remerciement,merci,humeur,émotions,bien-être,mindfulness,réflexion,carnet,photos,voix,hors ligne

### Short description (Play)

Journal de gratitude open source. Notez vos mercis avec photos, voix et humeur.

### What's new

Une douce mise à jour pour les fêtes :

🍳 Thème KitchenWiz : cuisine ensoleillée, marmite fumante et icône assortie.
🌍 Olá ! Tackbok parle portugais.
🔄 Tirez l'écran principal vers le bas pour synchroniser avec Drive.
🎅 Touches festives : bonnet de Noël et flocons sur l'écran principal, icône de Noël redessinée.
🔋 Les thèmes animés utilisent moins d'énergie et de mémoire.
🐛 Corrections : pas de rappel si vous avez écrit aujourd'hui ni de plantage au lancement sur certains vieux téléphones.

### Description

Vous cherchez un moyen simple et privé de pratiquer la gratitude au quotidien ? Tackbok est un journal de gratitude calme et open source qui vous aide à remarquer et à garder les bons moments de votre journée.

Tackbok signifie « livre des remerciements » en suédois. Écrivez une ligne le matin ou notez des moments tout au long de la journée. Votre journal de gratitude reste sur votre téléphone, sans compte.

PRIVÉ PAR DÉFAUT
• Votre journal est stocké sur votre appareil
• Pas de compte, pas de publicité
• Open source sous licence Apache 2.0
• Statistiques anonymes facultatives, désactivées par défaut

CAPTUREZ TOUT LE MOMENT
• Écrivez autant d'entrées que vous voulez
• Ajoutez des photos et des notes vocales à votre journal
• Suivez votre humeur et organisez avec des étiquettes
• Trouvez des suggestions bienveillantes quand l'inspiration manque

SUIVEZ VOTRE CHEMIN
Tendances d'humeur, séries, une carte de l'année, des étapes à célébrer et des souvenirs de ce même jour les années précédentes. Une façon apaisée de voir grandir votre bien-être.

À VOTRE IMAGE
Plus de 25 thèmes, dont des thèmes illustrés et festifs, ainsi qu'un choix de polices et d'icônes d'app. Un rappel quotidien en douceur si vous le souhaitez. Tackbok parle 14 langues.

SAUVEGARDE À VOTRE FAÇON
Tackbok fonctionne entièrement hors ligne. Exportez et restaurez des sauvegardes, importez depuis d'autres apps de gratitude ou synchronisez avec votre propre Google Drive, avec des sauvegardes quotidiennes conservées 30 jours.

SOUTENEZ LE DÉVELOPPEMENT INDÉPENDANT
Les achats de soutien, facultatifs et uniques, ne débloquent rien de plus. Tout le monde a le même journal de gratitude complet.

En savoir plus sur tackbok.org, ou contribuez sur GitHub.

---

## Русский (ru)

### App name

Tackbok: дневник благодарности

### Subtitle

Приватно и с открытым кодом

### Promotional text

Новое в 2.0: свежий облик с темами Рождества и Нового года, четыре новых языка и более быстрые и надёжные облачные копии.

### Keywords

спасибо,настроение,эмоции,осознанность,рефлексия,самопомощь,заметки,фото,голос,офлайн,привычка

### Short description (Play)

Дневник благодарности с открытым кодом. Записи с фото, голосом и настроением.

### What's new

Уютное обновление к праздникам:

🍳 Тема KitchenWiz: солнечная кухня, пар над кастрюлей и значок в тон.
🌍 Olá! Tackbok теперь говорит по-португальски.
🔄 Потяните главный экран Tackbok вниз для синхронизации с Google Диском.
🎅 Праздничное настроение: шапка Санты и снежок на главном экране, обновлённый рождественский значок.
🔋 Анимированные темы тратят меньше энергии и памяти.
🐛 Исправления: нет напоминания, если вы сегодня уже писали, и нет сбоя при запуске на некоторых старых телефонах.

### Description

Ищете простой и приватный способ каждый день практиковать благодарность? Tackbok — спокойный дневник благодарности с открытым кодом, который помогает замечать и сохранять хорошие моменты дня.

Tackbok по-шведски значит «книга благодарности». Напишите одну строчку утром или записывайте моменты весь день. Ваш дневник благодарности хранится на телефоне, аккаунт не нужен.

ПРИВАТНО ПО УМОЛЧАНИЮ
• Дневник хранится на вашем устройстве
• Без аккаунта и без рекламы
• Открытый код под лицензией Apache 2.0
• Необязательная анонимная аналитика, по умолчанию выключена

СОХРАНИТЕ МОМЕНТ ЦЕЛИКОМ
• Пишите столько записей, сколько хотите
• Добавляйте в дневник фото и голосовые заметки
• Отмечайте настроение и упорядочивайте записи тегами
• Находите мягкие подсказки, когда нужно вдохновение

ВАШ ПУТЬ
Динамика настроения, серии, тепловая карта года, достижения, которые стоит отметить, и воспоминания об этом дне в прошлые годы. Осознанный способ увидеть, как растёт ваше благополучие.

ПОД СЕБЯ
Более 25 тем, включая иллюстрированные и праздничные, а также выбор шрифтов и иконок приложения. Ненавязчивое ежедневное напоминание, если хотите. Tackbok говорит на 14 языках.

РЕЗЕРВНЫЕ КОПИИ НА ВАШИХ УСЛОВИЯХ
Tackbok полностью работает офлайн. Экспортируйте и восстанавливайте копии, импортируйте из других приложений благодарности или синхронизируйте через свой Google Диск с ежедневными копиями, которые хранятся 30 дней.

ПОДДЕРЖИТЕ НЕЗАВИСИМУЮ РАЗРАБОТКУ
Необязательные разовые покупки поддержки ничего дополнительно не открывают. У всех одинаковый полный дневник благодарности.

Подробнее на tackbok.org, участвуйте в разработке на GitHub.

---

## Português (pt)

### App name

Tackbok - Diário de gratidão

### Subtitle

Privado e de código aberto

### Promotional text

Novidades da versão 2.0: visual renovado com temas de Natal e Ano-Novo, quatro novos idiomas e backups na nuvem mais rápidos e seguros.

### Keywords

humor,emoções,autocuidado,hábitos,bem-estar,reflexão,mindfulness,notas,pessoal,fotos,voz,offline

### Short description (Play)

Diário de gratidão de código aberto. Anote o dia e o seu humor, com fotos e voz.

### What's new

Uma atualização aconchegante para as festas:

🍳 Tema KitchenWiz: cozinha ensolarada, panela fumegante e ícone no mesmo estilo.
🌍 Olá! O Tackbok agora fala português.
🔄 Puxe a página inicial do app para baixo e sincronize o backup no Drive.
🎅 Toques festivos: gorro de Natal, um pouco de neve na página inicial e ícone de Natal redesenhado.
🔋 Temas animados usam menos energia e memória.
🐛 Correções: sem lembrete se você já escreveu hoje e sem falhas ao abrir o app em alguns telefones antigos.

### Description

Procura uma forma simples e privada de praticar a gratidão todos os dias? O Tackbok é um diário de gratidão tranquilo e de código aberto que ajuda a notar e guardar os bons momentos do dia.

Tackbok significa “livro de agradecimentos” em sueco. Escreva uma linha pela manhã ou anote momentos ao longo do dia. O seu diário de gratidão fica no seu telefone, e não é preciso criar uma conta.

PRIVADO DESDE O INÍCIO
• O seu diário fica guardado no seu dispositivo
• Sem conta e sem anúncios
• Código aberto sob a licença Apache 2.0
• Estatísticas anônimas opcionais, desativadas por padrão

GUARDE O MOMENTO POR INTEIRO
• Escreva quantas entradas quiser
• Adicione fotos e notas de voz ao seu diário
• Acompanhe o seu humor e organize as entradas com etiquetas
• Encontre sugestões gentis para escrever quando precisar de inspiração

VEJA O SEU PERCURSO
Tendências do seu humor, sequências de dias, um mapa do ano, marcos para comemorar e lembranças deste mesmo dia em anos anteriores. Uma forma serena de ver o seu bem-estar crescer.

À SUA MANEIRA
Mais de 25 temas, incluindo opções ilustradas e festivas, além de fontes e ícones do app à sua escolha. Um lembrete diário gentil, se você quiser. O Tackbok está disponível em 14 idiomas.

BACKUP COMO VOCÊ PREFERIR
O Tackbok funciona totalmente offline. Exporte e restaure backups, importe entradas de outros apps de gratidão ou sincronize com o seu próprio Google Drive, com backups diários guardados por 30 dias.

APOIE O DESENVOLVIMENTO INDEPENDENTE
As compras de apoio são opcionais, de pagamento único, e não desbloqueiam nada extra. Todas as pessoas têm o mesmo diário de gratidão completo.

Saiba mais em tackbok.org ou contribua no GitHub.

---

## Deutsch (de)

### App name

Tackbok - Dankbarkeitstagebuch

### Subtitle

Privates Tagebuch, Open Source

### Promotional text

Neu in 2.0: ein frischer Look mit Designs für Weihnachten und Neujahr, vier neue Sprachen und schnellere, sicherere Cloud-Sicherungen.

### Keywords

offline,dankbarkeit,journal,stimmung,achtsamkeit,reflexion,gefühle,glück,fotos,notizen,ohne,abo

### Short description (Play)

Dankbarkeitstagebuch für Fotos, Sprachnotizen & Stimmung. Open Source, offline.

### What's new

Ein gemütliches Update zu den Feiertagen:

🍳 KitchenWiz-Design: sonnige Küche, dampfender Topf, passendes App-Symbol.
🌍 Olá! Tackbok spricht jetzt Portugiesisch.
🔄 Zieh die Startseite nach unten, um mit Drive zu synchronisieren.
🎅 Festliches: Weihnachtsmütze und Schnee auf der Startseite, überarbeitetes Weihnachtssymbol.
🔋 Animierte Designs sparen Strom und Speicher.
🐛 Korrekturen: keine Erinnerung, wenn du heute schon geschrieben hast, und kein Absturz beim Start auf manchen alten Handys.

### Description

Du suchst einen einfachen und privaten Weg, jeden Tag Dankbarkeit zu üben? Tackbok ist ein ruhiges Open-Source-Dankbarkeitstagebuch, das dir hilft, die schönen Momente deines Tages wahrzunehmen und festzuhalten.

Tackbok bedeutet auf Schwedisch „Buch des Dankes“. Schreib morgens eine Zeile oder sammle den ganzen Tag über Momente. Dein Dankbarkeitstagebuch bleibt auf deinem Handy, und du brauchst kein Konto.

PRIVAT VON ANFANG AN
• Dein Tagebuch wird auf deinem Gerät gespeichert
• Eine Tagebuch-App ohne Abo, ohne Werbung und ohne Konto
• Open Source unter der Apache-2.0-Lizenz
• Anonyme Statistiken sind freiwillig und standardmäßig ausgeschaltet

HALTE DEN GANZEN MOMENT FEST
• Schreib so viele Einträge, wie du möchtest
• Ergänze dein Tagebuch um Fotos und Sprachnotizen
• Erfasse deine Stimmung und ordne Einträge mit Tags
• Lass dich von Schreibimpulsen inspirieren, wenn dir nichts einfällt

SCHAU AUF DEINEN WEG ZURÜCK
Dein Stimmungsverlauf, Schreibserien, eine Jahresübersicht, Meilensteine, die du feiern kannst, und Erinnerungen an denselben Tag in früheren Jahren. So siehst du ganz in Ruhe, wie sich dein Wohlbefinden entwickelt.

GANZ NACH DEINEM GESCHMACK
Über 25 Designs, darunter illustrierte und festliche, dazu verschiedene Schriftarten und App-Symbole. Wenn du möchtest, erinnert dich Tackbok jeden Tag sanft ans Schreiben. Die App gibt es in 14 Sprachen.

SICHERN, WIE DU ES MÖCHTEST
Die Tagebuch-App funktioniert komplett offline. Exportiere Sicherungen und stelle sie wieder her, importiere Einträge aus anderen Dankbarkeits-Apps oder synchronisiere über dein eigenes Google Drive. Dort werden tägliche Sicherungen 30 Tage lang aufbewahrt.

UNTERSTÜTZE UNABHÄNGIGE ENTWICKLUNG
Mit freiwilligen Einmalkäufen kannst du Tackbok unterstützen. Sie schalten nichts zusätzlich frei: Alle bekommen dasselbe vollständige Dankbarkeitstagebuch.

Mehr erfährst du auf tackbok.org. Auf GitHub kannst du mitwirken.

---

## Character counts

UTF-16 code units (what both consoles count), with each limit in brackets.
What's new uses Play's 500 limit; the App Store allows 4000.

| Lang | App name (30) | Subtitle (30) | Promotional text (170) | Keywords (100) | Short description (80) | What's new (500) | Description (4000) |
| ---- | ------------- | ------------- | ---------------------- | -------------- | ---------------------- | ---------------- | ------------------ |
| en   | 27            | 26            | 113                    | 97             | 80                     | 482              | 1460               |
| sv   | 27            | 28            | 123                    | 99             | 74                     | 497              | 1509               |
| es   | 28            | 27            | 139                    | 96             | 79                     | 498              | 1612               |
| it   | 30            | 21            | 124                    | 95             | 75                     | 493              | 1667               |
| fr   | 30            | 20            | 156                    | 96             | 79                     | 500              | 1737               |
| ru   | 30            | 27            | 121                    | 94             | 77                     | 496              | 1637               |
| pt   | 28            | 26            | 135                    | 96             | 80                     | 500              | 1694               |
| de   | 30            | 30            | 134                    | 95             | 79                     | 500              | 1927               |
