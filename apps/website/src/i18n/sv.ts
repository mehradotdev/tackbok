import type { en } from './en';

// Feature names match the Swedish app (apps/mobile/src/lib/i18n/translations/sv.ts).
export const sv: typeof en = {
  title: 'Tackbok – gratis och privat tacksamhetsdagbok',
  description:
    'En gratis tacksamhetsdagbok med öppen källkod för iPhone och Android. Fungerar offline, utan konto och annonser. Med foton, röstanteckningar, skrivfrågor och dagliga påminnelser.',
  socialImageAlt: 'Tackbok, en privat tacksamhetsdagbok',

  header: {
    skip: 'Hoppa till innehållet',
    home: 'Tackboks startsida',
    nav: 'Huvudmeny',
    features: 'Funktioner',
    faq: 'Vanliga frågor (eng.)',
    language: 'Språk',
    getApp: 'Hämta appen',
  },
  footer: {
    tagline: 'En privat plats för det som betyder något.',
    nav: 'Sidfotsmeny',
    features: 'Funktioner',
    faq: 'Vanliga frågor (på engelska)',
    prompts: 'Skrivfrågor (på engelska)',
    changelog: 'Nyheter (på engelska)',
    terms: 'Villkor (på engelska)',
    privacy: 'Integritetspolicy (på engelska)',
    support: 'Support',
    howBuilt: 'Så är appen byggd (på engelska)',
    switchingNav: 'Byta till Tackbok',
    switching: 'Byter du app?',
    importPresently: 'Importera från Presently (på engelska)',
    importGratitude: 'Importera från Gratitude-appen (på engelska)',
    comparePresently: 'Tackbok jämfört med Presently (på engelska)',
    compareGratitude: 'Tackbok jämfört med Gratitude-appen (på engelska)',
    madeBy: 'Gjord med ❤️🧡💛 och omtanke av',
  },
  stores: {
    google_play: 'Ladda ned på Google Play',
    app_store: 'Hämta i App Store',
    galaxy_store: 'Hämta i Galaxy Store',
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
      'Tackbok är en gratis tacksamhetsdagbok med öppen källkod för iPhone och Android. Spara ord, foton och röstanteckningar. Inget konto, inga annonser. Din dagbok stannar på din enhet.',
    introShort:
      'En gratis tacksamhetsdagbok för iPhone och Android. Det du skriver stannar på din enhet.',
    free: 'Helt gratis och med öppen källkod',
    source: 'Se källkoden på GitHub',
    screenshots: 'Skärmbilder från Tackbok',
    alt: 'Tackboks tidslinje med dagens anteckning till skrivfrågan ”Vilken familjetradition är du tacksam för?”, med en röstanteckning, en selfie på två leende personer och ett foto av samma två på en restaurang, under milstolpen ”100 dagar av tacksamhet”',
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
    story: 'Läs om hur 2.0 kom till (på engelska)',
  },
  journal: {
    title: 'Fler sätt att minnas det som betydde något.',
    copy: 'Håll det enkelt när du vill, och lägg till mer när ett minne förtjänar det.',
  },
  everywhere: {
    title: 'Din, var du än är.',
    copy: 'Använd dagboken på ditt eget språk och ge den en plats på hemskärmen som känns som du.',
  },

  cards: {
    welcome: {
      eyebrow: 'Första starten',
      title: 'Ett varmt välkomnande.',
      copy: 'Tackbok hälsar dig nu med ett tack på många språk. Sedan snurrar du dig fram bland temana och väljer det som passar dig.',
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
      title: 'Hitta dina första ord.',
      copy: 'Ett genomtänkt arbetsblad ger dig någonstans att börja. Gör mallen till din egen och ta en liten stund i taget.',
      alt: 'Arbetsblad för dagboken med frågor om tacksamhet, bekräftelser och små stunder, och möjlighet att redigera mallen',
    },
    insights: {
      eyebrow: 'Fina stunder, en gång till',
      title: 'Se tillbaka och återupplev.',
      copy: '”På denna dag” tar fram det du skrev för en månad eller flera år sedan, bredvid de små stunderna du har samlat längs vägen.',
      alt: 'Insikter med minnen under ”På denna dag” från en månad och fyra år sedan, tacksamhetspoäng, sviter och antal anteckningar, ord, foton och röstanteckningar',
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
      copy: 'Ställ in en daglig påminnelse om du vill, på en tid som passar dig. Tryck på den så får du en passande skrivfråga att börja med.',
      prompts: 'Se 90 skrivfrågor om tacksamhet (på engelska)',
    },
    history: {
      title: 'Ta med dig det du redan har skrivit',
      copy: 'Säkerhetskopiera och återställ din dagbok, eller importera anteckningar från Tackbok, Gratitude-appen och Presently.',
      presently: 'Flytta från Presently (på engelska)',
      gratitude: 'Flytta från Gratitude-appen (på engelska)',
    },
    search: {
      title: 'Hitta tillbaka till alla minnen',
      copy: 'Sök i dagboken, eller välj en dag i kalendern för att komma direkt till den.',
    },
  },

  setup: {
    title: 'Gör den till din.',
    titleEnd: 'Ändra när du vill.',
    copy: 'När du startar hjälper Tackbok dig att välja tema, typsnitt och fokusområden som känns rätt för dig. Varje steg går snabbt och kan hoppas över, och du kan ändra allt i inställningarna.',
    steps: [
      {
        title: 'Välj det som känns bekvämt',
        copy: 'Se språk, textstorlek och tema ändras direkt medan du väljer.',
      },
      {
        title: 'Välj vad du vill lägga märke till',
        copy: 'Dina fokusområden styr vilka skrivfrågor och påminnelser du får.',
      },
      {
        title: 'Börja med några exempel',
        copy: 'Exempelanteckningar visar hur dagboken fungerar, om du vill ha dem.',
      },
    ],
    themesTitle: 'Efter ditt humör',
    themesCopy: 'Fler än 20 teman. Lugna färger, illustrerade världar, ljust och mörkt.',
    themesAlt:
      'Tackboks temaväljare med Light, Dark och illustrerade teman som Shiro, Shadow, Helena och Poonam',
    themesEnd: 'En annan känsla, men samma välbekanta dagbok.',
  },

  privacy: {
    messageLabel: 'Ett meddelande från utvecklaren',
    message:
      '”Jag byggde Tackbok för att ingen ska behöva betala eller se reklam för att skriva dagbok. Det här är min gåva till samhället, gratis och med öppen källkod.”',
    why: 'Varför jag byggde Tackbok (på engelska)',
    policy: 'Läs integritetspolicyn (på engelska)',
    title: 'Dina tankar stannar nära dig.',
    copy: 'Tackbok sparar din dagbok på din egen enhet, utan Tackbok-konto och utan centrala servrar. Skydda dagboken med Face ID, Touch ID eller annan biometri, och säkerhetskopiera till din egen Google Drive om du vill.',
    points: [
      'Lokal lagring: dina anteckningar stannar på enheten, inte på centrala servrar.',
      'Statistik är avstängd tills du själv slår på den.',
      'Inget du skriver i dagboken samlas in för statistik.',
      'Applåset skyddar appen och döljer förhandsvisningen när du växlar mellan appar.',
    ],
    lockNote:
      'Applåset är ett lokalt skydd som använder enhetens egen säkerhet. Det krypterar inte Tackboks SQLite-databas.',
    more: 'Läs mer om lagring, säkerhetskopior och applås under',
    faq: 'Vanliga frågor (på engelska)',
  },

  openSource: {
    title: 'Byggd öppet. Fri att granska.',
    copy: 'Tackbok har licensen Apache License 2.0 och utvecklas öppet. Du kan läsa koden, följa förbättringarna, rapportera fel eller bygga din egen version.',
    link: 'Besök Tackbok på GitHub',
  },
  download: {
    title: 'Ge tacksamheten lite plats.',
    copy: 'Hämta Tackbok för iPhone och Android.',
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
