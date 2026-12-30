import type { en } from './en';

// Feature names match the Swedish app (apps/mobile/src/lib/i18n/translations/sv.ts).
export const sv: typeof en = {
  title: 'Tackbok – gratis och privat tacksamhetsdagbok',
  description:
    'En gratis tacksamhetsdagbok med öppen källkod för iPhone och Android. Fungerar offline, utan konto och utan annonser. Med foton, röstanteckningar, skrivfrågor och dagliga påminnelser.',
  socialImageAlt: 'Tackbok, en privat tacksamhetsdagbok',

  header: {
    skip: 'Hoppa till innehållet',
    home: 'Tackboks startsida',
    nav: 'Huvudmeny',
    features: 'Funktioner',
    faq: 'Vanliga frågor',
    language: 'Språk',
    getApp: 'Hämta appen',
  },
  footer: {
    tagline: 'En privat plats för det som betyder något.',
    nav: 'Sidfotsmeny',
    features: 'Funktioner',
    faq: 'Vanliga frågor',
    prompts: 'Skrivfrågor',
    changelog: 'Nyheter',
    terms: 'Villkor',
    privacy: 'Integritetspolicy',
    support: 'Support',
    howBuilt: 'Så är appen byggd',
    explore: 'Utforska',
    switching: 'Byt till Tackbok',
    about: 'Om Tackbok',
    importPresently: 'Importera från Presently',
    importGratitude: 'Importera från Gratitude-appen',
    comparePresently: 'Tackbok jämfört med Presently',
    compareGratitude: 'Tackbok jämfört med Gratitude-appen',
    madeBy: 'Gjord med ❤️🧡💛 och omtanke av',
  },
  stores: {
    google_play: 'Ladda ned på Google Play',
    app_store: 'Hämta i App Store',
    galaxy_store: 'Finns i Galaxy Store',
    galaxyLink: 'Finns även i Galaxy Store',
    newTab: '(öppnas i en ny flik)',
  },
  video: { pause: 'Pausa animationen', play: 'Spela upp animationen' },

  hero: {
    badge: 'Nytt',
    news: 'Tackbok 2.0: festliga teman, snabbare synk',
    newsShort: 'Tackbok 2.0 är här',
    title: 'En lugn plats',
    titleFor: 'för',
    titleEnd: 'tacksamhet.',
    intro:
      'Tackbok är en gratis tacksamhetsdagbok med öppen källkod för iPhone och Android. Spara tankar, foton och röstanteckningar. Inget konto, inga annonser. Din dagbok stannar på din enhet.',
    introShort:
      'En gratis tacksamhetsdagbok för iPhone och Android. Det du skriver stannar på din enhet.',
    free: 'Helt gratis, med öppen källkod',
    source: 'Se källkoden på GitHub',
    screenshots: 'Skärmbilder från Tackbok',
    alt: 'Tackboks tidslinje med dagens anteckning till skrivfrågan ”Vilken familjetradition är du tacksam för?”, med en röstanteckning, en selfie på två leende personer och ett foto av samma två personer på en restaurang, under milstolpen ”100 dagar av tacksamhet”',
  },

  principlesLabel: 'Det här står Tackbok för',
  principles: {
    openSource: {
      title: 'Gratis och öppen källkod',
      copy: 'Vem som helst kan läsa koden',
    },
    offline: { title: 'Fungerar offline', copy: 'Skriv även utan täckning' },
    noAccount: { title: 'Inget konto', copy: 'Öppna appen och börja skriva' },
    noAds: { title: 'Inga annonser', copy: 'Ingen försöker sälja dig något' },
  },

  news: {
    title: 'Nytt i Tackbok 2.0',
    copy: 'Ett varmare välkomnande, mycket snabbare säkerhetskopiering och festliga teman till högtiderna.',
    story: 'Läs om hur 2.0 kom till',
  },
  journal: {
    title: 'Fler sätt att minnas det som betydde något.',
    copy: 'Håll det enkelt när du vill, och lägg till mer när ett minne förtjänar det.',
  },
  everywhere: {
    title: 'Din dagbok, var du än är.',
    copy: 'Använd den på ditt eget språk och välj en ikon på hemskärmen som passar dig.',
  },

  cards: {
    welcome: {
      eyebrow: 'Första starten',
      title: 'Ett varmt välkomnande.',
      copy: 'Tackbok möter dig nu med ett tack på många språk. Sedan snurrar du bland temana och väljer det som passar dig.',
      alt: 'Tackboks välkomstskärm mitt i ett temabyte: en kant som ett penseldrag sveper fram ett tema med en kvinna vid ett valvfönster över ett mörkt tema, ovanför temahjulet',
    },
    cloud: {
      eyebrow: 'Molnsäkerhetskopiering och synkronisering',
      title: 'Snabbare, på alla dina enheter.',
      copy: 'Säkerhetskopiera och återställ en stor dagbok på några minuter, och håll dina enheter synkade via din egen Google Drive. Tackboks utvecklare ser aldrig din dagbok.',
      alt: 'Skärmen för molnsäkerhetskopiering och synkronisering, med valfri säkerhetskopiering till din egen Google Drive och knappen Anslut Google Drive',
    },
    festive: {
      eyebrow: 'Jul och nyår',
      title: 'Redo för högtiderna.',
      copy: 'Festliga teman med fallande snö och en julig appikon. Byt tillbaka när du vill.',
      alt: 'Tackboks tidslinje i jultemat, med snö som faller över en granskog och en upplyst julgran',
    },
    voice: {
      eyebrow: 'Ord, foton och din röst',
      title: 'Säg det högt.',
      copy: 'Spela in en röstanteckning när du inte orkar skriva. Lägg till foton, humör och etiketter i samma anteckning.',
      alt: 'En anteckning på tidslinjen med en sju sekunder lång röstanteckning och två foton',
    },
    worksheet: {
      eyebrow: 'Lite hjälp på vägen',
      title: 'Hitta de första orden.',
      copy: 'Ett genomtänkt arbetsblad hjälper dig att komma igång. Gör mallen till din egen och ta ett litet steg i taget.',
      alt: 'Arbetsblad för dagboken med frågor om tacksamhet, bekräftelser och små stunder, och möjlighet att redigera mallen',
    },
    insights: {
      eyebrow: 'Fina stunder, en gång till',
      title: 'Se tillbaka. Upplev det igen.',
      copy: '”På denna dag” visar vad du skrev för en månad eller flera år sedan, tillsammans med de små stunder du har samlat längs vägen.',
      alt: 'Insikter med minnen under ”På denna dag”, skrivna för en månad sedan och för fyra år sedan, tacksamhetspoäng, sviter och antal anteckningar, ord, foton och röstanteckningar',
    },
    language: {
      eyebrow: 'Många språk',
      title: 'På ditt språk.',
      copy: 'Svenska, arabiska, engelska, franska, hebreiska, kinesiska, koreanska, portugisiska, ryska, tyska och fler. Arabiska och hebreiska visas från höger till vänster i hela appen.',
      alt: 'Tackboks inställningar på arabiska, från höger till vänster, med Språk högst upp',
    },
    appIcon: {
      eyebrow: 'Appikon',
      title: 'En ikon som passar.',
      copy: 'Välj ikonen på din hemskärm: den klassiska eller någon av de andra.',
      alt: 'Tackboks val av appikon med ikonerna Classic, Sage, Midnight, Ocean, Terracotta, Rose, Plum, Blueprint och Christmas',
    },
  },

  features: {
    memory: {
      title: 'Fånga hela stunden',
      copy: 'Skriv fritt och lägg till foton, röstanteckningar, humör och etiketter när orden inte räcker till.',
    },
    rhythm: {
      title: 'Hitta din egen rytm',
      copy: 'Ställ in en daglig påminnelse om du vill, vid en tid som passar dig. Tryck på den så får du en passande skrivfråga att börja med.',
      prompts: 'Se 90 skrivfrågor om tacksamhet',
    },
    history: {
      title: 'Ta med dig det du redan har skrivit',
      copy: 'Säkerhetskopiera och återställ din dagbok, eller importera anteckningar från Tackbok, Gratitude-appen och Presently.',
      presently: 'Byt från Presently',
      gratitude: 'Byt från Gratitude-appen',
    },
    search: {
      title: 'Hitta tillbaka till alla minnen',
      copy: 'Sök i dagboken, eller välj en dag i kalendern för att komma direkt till den.',
    },
  },

  setup: {
    title: 'Gör den till din.',
    titleEnd: 'Ändra när du vill.',
    copy: 'Första gången du öppnar appen hjälper Tackbok dig att välja tema, typsnitt och fokusområden som känns rätt för dig. Varje steg går snabbt och kan hoppas över, och du kan ändra allt i inställningarna.',
    steps: [
      {
        title: 'Välj det som känns bra',
        copy: 'Se språk, textstorlek och tema ändras direkt medan du väljer.',
      },
      {
        title: 'Välj vad du vill lägga märke till',
        copy: 'Dina fokusområden styr vilka skrivfrågor och påminnelser du får.',
      },
      {
        title: 'Börja med några exempel',
        copy: 'Lägg till några exempelanteckningar om du vill, så ser du hur dagboken fungerar.',
      },
    ],
    themesTitle: 'Ett tema för varje humör',
    themesCopy: 'Fler än 20 teman. Lugna färger, illustrerade världar, ljust och mörkt.',
    themesAlt:
      'Tackboks temaväljare med Light, Dark och illustrerade teman som Shiro, Shadow, Helena och Poonam',
    themesEnd: 'En annan känsla, men samma välbekanta dagbok.',
  },

  privacy: {
    messageLabel: 'Ett meddelande från utvecklaren',
    message:
      '”Jag byggde Tackbok för att ingen ska behöva betala eller se reklam för att skriva dagbok. Det här är min gåva till samhället, gratis och med öppen källkod.”',
    why: 'Varför jag byggde Tackbok',
    policy: 'Läs integritetspolicyn',
    title: 'Dina tankar stannar hos dig.',
    copy: 'Tackbok sparar din dagbok på din egen enhet, utan Tackbok-konto och utan centrala servrar. Skydda dagboken med Face ID, Touch ID eller annan biometri, och säkerhetskopiera till din egen Google Drive om du vill.',
    points: [
      'Lokal lagring: dina anteckningar stannar på enheten, inte på centrala servrar.',
      'Ingen användningsstatistik samlas in om du inte själv väljer det.',
      'Inget du skriver i dagboken ingår i statistiken.',
      'Applåset spärrar åtkomsten och döljer förhandsvisningen när du växlar mellan appar.',
    ],
    lockNote:
      'Applåset är ett lokalt skydd som använder enhetens egna säkerhetsfunktioner. Det krypterar inte Tackboks SQLite-databas.',
    more: 'Läs mer om lagring, säkerhetskopior och applås i',
    faq: 'Vanliga frågor',
  },

  openSource: {
    title: 'Utvecklas öppet. Fri att granska.',
    copy: 'Tackbok är licensierad under Apache License 2.0 och utvecklas öppet. Du kan läsa koden, följa arbetet, rapportera fel eller bygga din egen version.',
    link: 'Besök Tackbok på GitHub',
  },
  download: {
    title: 'Ge tacksamheten lite plats.',
    copy: 'Hämta Tackbok för iPhone och Android.',
  },

  faq: {
    title: 'Vanliga frågor om Tackbok – gratis och privat tacksamhetsdagbok',
    description:
      'Svar om Tackbok, den kostnadsfria tacksamhetsdagboken för iOS och Android: lokal lagring, inga annonser, integritet, applås, säkerhetskopior, språk och påminnelser.',
    heading: 'Vanliga frågor om Tackbok',
    intro:
      'Kort sagt: Tackbok är en gratis och privat tacksamhetsdagbok som inte kräver något konto. Här är allt annat du kan vilja veta.',
    answersTitle: 'Raka svar, inga undanflykter.',
    contactCopy:
      'Hittar du inte det du söker? Mejla oss så når du personen som bygger appen.',
    contact: 'Kontakta supporten',
    ready: 'När du är redo',
    try: 'Testa Tackbok.',
    items: {
      what: {
        question: 'Vad är Tackbok?',
        answer:
          'Tackbok är en gratis tacksamhetsdagbok med öppen källkod för iOS och Android. Du kan skriva anteckningar, lägga till foton och röstanteckningar, registrera ditt humör, använda etiketter och skrivfrågor och ställa in dagliga påminnelser om du vill.',
      },
      name: {
        question: 'Vad betyder namnet ”Tackbok”?',
        answer:
          'Namnet är svenskt och betyder precis vad det låter som: ”tack” och ”bok”, alltså en bok för tack, eller en tacksamhetsbok.',
      },
      free: {
        question: 'Är Tackbok gratis?',
        answer:
          'Ja. Tackbok är gratis, har öppen källkod och är fri från annonser. Frivilliga engångsköp för att stödja Tackbok kan hjälpa till att finansiera utvecklingen, men de låser inte upp några funktioner, och dagboken ligger inte bakom någon betalvägg.',
      },
      support: {
        question: 'Hur fungerar det att stödja Tackbok?',
        answer:
          'På skärmen Stöd Tackbok finns fyra frivilliga engångsalternativ. Din appbutik visar priserna i din lokala valuta, och varje alternativ kan köpas flera gånger. Apple eller Google hanterar betalningen, och RevenueCat hjälper Tackbok att hämta köpalternativen och få besked om hur köpet gick. Om du vill kan du skicka med ett meddelande till utvecklaren och din egen e-postadress. De skickas först när betalningen har gått igenom. Lämna båda tomma om du vill vara anonym. Tackbok skickar inget eget kvitto, utan köpuppgifterna och kvittot får du från din appbutik.',
      },
      stores: {
        question: 'Hur kan jag testa Tackbok?',
        answer:
          'Tackbok finns för Android på Google Play och i Galaxy Store, och för iOS i App Store.',
      },
      account: {
        question: 'Behöver jag skapa ett konto?',
        answer:
          'Nej. Tackbok kräver inget konto, ingen e-postadress och ingen molnprofil för att du ska kunna skriva dagbok.',
      },
      offline: {
        question: 'Fungerar Tackbok offline?',
        answer:
          'Ja. Dagbokens grundfunktioner fungerar offline, och dina anteckningar sparas lokalt på din enhet. Internetanslutning kan behövas för valfria tjänster som uppdateringar, molnsäkerhetskopiering och köp för att stödja Tackbok.',
      },
      storage: {
        question: 'Var sparas min dagbok?',
        answer:
          'Anteckningar, foton och röstanteckningar sparas på din enhet. Tackboks utvecklare driver ingen server som lagrar eller läser innehållet i din dagbok. Om du slår på säkerhetskopiering till Google Drive skickas en kopia direkt från din enhet till en privat mapp i din egen Google Drive. Vi tar aldrig emot den.',
      },
      lock: {
        question: 'Kan jag låsa appen?',
        answer:
          'Ja. Applåset kan kräva Face ID, Touch ID, biometri på Android eller enhetens PIN-kod, mönster eller lösenkod. Det är en åtkomstspärr och ett insynsskydd, men det krypterar inte den underliggande SQLite-databasen.',
      },
      analytics: {
        question: 'Samlar Tackbok in analysdata?',
        answer:
          'Bara om du uttryckligen godkänner det. Insamlingen av analysdata är avstängd som standard och omfattar inte dagbokstext, foton, ljud, namn på etiketter, ditt namn eller din e-postadress. Du kan stänga av den igen i inställningarna.',
      },
      backup: {
        question: 'Kan jag säkerhetskopiera eller flytta min dagbok?',
        answer:
          'Ja. Du kan säkerhetskopiera dagboken till din egen Google Drive och hålla den synkroniserad mellan dina enheter, eller själv spara en säkerhetskopia som fil. Du kan också importera anteckningar från en Tackbok-säkerhetskopia, från Gratitude-appen eller från Presently. På Android kan du välja var exporterade filer ska sparas.',
      },
      newPhone: {
        question: 'Hur flyttar jag dagboken till en ny telefon?',
        answer:
          'Innan du byter telefon slår du på Molnsäkerhetskopiering och synkronisering (Google Drive) under Inställningar › Säkerhetskopiera och återställa och väntar tills det står ”Uppdaterad”, eller så exporterar du en säkerhetskopia som fil och sparar den där du kommer åt den från den nya telefonen. På den nya telefonen installerar du Tackbok och återställer från Google Drive eller importerar filen. På Android följer din Tackbok-dagbok inte med i telefonens egen överföring, så gör det här innan du byter.',
      },
      deleteBackup: {
        question: 'Hur tar jag bort min Tackbok-säkerhetskopia från Google Drive?',
        answer:
          'I Tackbok öppnar du Inställningar › Säkerhetskopiera och återställa › Molnsäkerhetskopiering och synkronisering › Ta bort eller återställ data › Ta bort molnsäkerhetskopiering. Om borttagningen inte kan slutföras i Tackbok kopplar du först bort Google Drive i Tackbok på alla enheter, så att ingen av dem skapar säkerhetskopian på nytt under tiden. Öppna sedan Google Drive på webben, gå till Inställningar › Hantera appar, leta upp Tackbok och välj Alternativ › Radera dold appdata. Dagboken på dina enheter ligger kvar som den är.',
      },
      switching: {
        question: 'Hur flyttar jag min dagbok från Presently eller Gratitude-appen?',
        answer:
          'Exportera dagboken från den andra appen och importera sedan filen i Tackbok under Inställningar › Säkerhetskopiera och återställa. Presently exporterar en CSV-fil med anteckningarnas datum och text. Gratitude-appen exporterar en ZIP-fil, och Tackbok för över anteckningar, foton och röstanteckningar från den. Guiderna förklarar steg för steg vad som följer med och vad som inte gör det.',
      },
      languages: {
        question: 'Vilka språk finns Tackbok på?',
        answer:
          'Tackbok finns på 14 språk: svenska, arabiska, engelska, franska, förenklad kinesiska, hebreiska, hindi, italienska, koreanska, portugisiska, ryska, spanska, traditionell kinesiska och tyska. Arabiska och hebreiska visas från höger till vänster.',
      },
      reminders: {
        question: 'Hur fungerar påminnelserna?',
        answer:
          'Du väljer själv om du vill ha en daglig påminnelse och när den ska komma. Skrivfrågorna i påminnelserna kan utgå från de fokusområden du har valt, och när du trycker på en påminnelse öppnas en ny anteckning med skrivfrågan på plats.',
      },
      source: {
        question: 'Kan jag bidra till Tackbok eller granska källkoden?',
        answer:
          'Ja. Tackbok är licensierad under Apache License 2.0 och utvecklas öppet på GitHub. Du kan granska koden, rapportera fel och bidra med förbättringar.',
      },
    },
  },

  featureList: [
    'Tacksamhetsanteckningar med foton, röstanteckningar, humör och etiketter',
    'Skrivfrågor och ett arbetsblad för dagboken',
    'Valfria dagliga påminnelser',
    'Minnen från samma dag tidigare år och insikter',
    'Fungerar offline utan konto',
    'Applås med Face ID, Touch ID eller annan biometri',
    'Valfri säkerhetskopiering och synkronisering med din egen Google Drive',
    'Import från Gratitude-appen och Presently',
    'Ljusa, mörka, illustrerade och festliga teman',
    'Flera appikoner att välja mellan',
    'Många språk, även arabiska och hebreiska från höger till vänster',
  ],
};
