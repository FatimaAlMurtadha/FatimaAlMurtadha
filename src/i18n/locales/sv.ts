import type { Messages } from "../types";

export const sv: Messages = {
  meta: {
    title: "Fatima Al‑Murtadha | Fullstackutvecklare med fokus på AI",
  },
  header: {
    skipToContent: "Hoppa till huvudinnehållet",
    brandName: "FATIMA",
    mainNavigation: "Huvudnavigering",
    languageSwitcher: "Språk",
    darkTheme: "Mörkt tema",
    qamariyaDesign: "Qamariya-design",
    openMenu: "Öppna menyn",
    closeMenu: "Stäng menyn",
    menuTitle: "Meny",
    menuFooterText: "Låt oss skapa något fantastiskt tillsammans",
  },
  nav: {
    hero: "Hem",
    about: "Om mig",
    skills: "Kompetenser",
    projects: "Projekt",
    career: "Erfarenhet",
    documents: "Intyg",
    contact: "Kontakt",
  },
  common: {
    opensInNewTab: "(öppnas i en ny flik)",
  },
  socialLinks: {
    email: "E‑post",
    linkedin: "LinkedIn",
    github: "GitHub",
  },
  hero: {
    name: "Fatima Al‑Murtadha",
    role: "Fullstackutvecklare med fokus på AI",
    subtitle: "En bro mellan juridik, utbildning, AI och teknik",
    tagline: "Engagerad, kreativ och driven av utveckling.",
    quote:
      "“Jag kombinerar analytiskt tänkande, pedagogisk tydlighet och teknisk precision. Min resa från juridik och utbildning till systemutveckling har format en utvecklare som förstår både mänskliga och tekniska system – och som trivs i samarbetande miljöer där struktur, nyfikenhet och gemensam problemlösning driver arbetet framåt.”",
    callToAction: "Se min portfolio",
    portraitAlt: "Porträtt av Fatima Al‑Murtadha",
    portraitCaption: "AI, juridik, mjukvara och utbildning i en resa",
  },
  about: {
    title: "Om mig",
    paragraphs: [
      "Jag är en analytisk, strukturerad och nyfiken blivande fullstackutvecklare med fokus på AI. Jag har en stark grund inom backend, databaser och systemarkitektur, och bygger nu vidare med frontendutveckling (JavaScript, React).",
      "Jag lär mig snabbt, anpassar mig lätt och trivs i team där man samarbetar, kommunicerar och bygger smarta lösningar tillsammans.",
    ],
    noteTitle: "Personlig reflektion",
    noteText:
      "“Min resa genom olika länder, roller och områden har lärt mig uthållighet, anpassningsförmåga och värdet av livslångt lärande.”",
  },
  skills: {
    title: "Kompetensprofil",
    groups: {
      backend: {
        title: "Programmering & Backend",
        items: [
          "C#, ASP.NET, Java, Python",
          "API‑design: .NET Minimal API, REST API:er, SignalR, SSE",
          "Systemarkitektur",
          "Objektorienterad programmering",
        ],
      },
      databases: {
        title: "Databaser & SQL",
        items: ["SQL Server", "ER‑modellering", "Normalisering", "SQL‑frågor", "Datamodellering"],
      },
      frontend: {
        title: "Frontend",
        items: ["React", "TypeScript, JavaScript", "HTML, CSS, SCSS", "UI/UX‑förståelse"],
      },
      testing: {
        title: "Testning & kvalitet",
        items: ["xUnit, TDD", "Postman/Newman", "Playwright E2E, BDD", "Integrationstestning"],
      },
      tools: {
        title: "DevOps & verktyg",
        items: [
          "VS Code",
          "Rider",
          "Postman",
          "NetBeans",
          "PyCharm",
          "Git & GitHub",
          "GitHub Actions & CI/CD & Docker",
        ],
      },
      agile: {
        title: "Agilt arbetssätt",
        items: ["SCRUM", "Kanban", "Dokumentation"],
      },
    },
  },
  projects: {
    title: "Projekt",
    contributionsHeading: "Viktigaste bidrag",
    technologiesHeading: "Tekniskt fokus",
    repositoryLink: "GitHub",
    items: {
      "ecommerce-purchase-prediction": {
        title: "Customer Purchase Prediction — ML-system för e-handel",
        summary:
          "Ett end-to-end-system för maskininlärning som analyserar händelser i användarsessioner inom e-handel, såsom produktklick, varukorgsaktivitet och beställningar, för att uppskatta köpavsikt. Projektet kombinerar dataförberedelse, explorativ dataanalys, feature engineering, modellträning och utvärdering samt integration av den tränade modellen i ett Streamlit-gränssnitt som är kopplat till ett API.",
        contributions: [
          "Dataförberedelse & feature engineering: Analyserade OTTO Recommender Systems Dataset och skapade en hanterbar delmängd. Genomförde explorativ dataanalys och omvandlade rå händelsedata till features på sessionsnivå som lämpar sig för maskininlärning.",
          "Modellutveckling & utvärdering: Undersökte risker för dataläckage, förbättrade separationen av målinformation och datatransformationer samt jämförde kandidatmodeller. Valde en modell utifrån valideringsresultat och analyserade feature importance, förväxlingsmatriser och enskilda prediktioner.",
          "Arkitektur för ML-pipeline: Refaktorerade ett stort träningsskript till modulära komponenter för konfiguration, databearbetning, modellträning, utvärdering och hantering av modellartefakter, vilket förbättrade läsbarhet, testbarhet och underhållbarhet.",
          "Experimentspårning: Förbättrade modellloggningen så att tränade modeller, hyperparametrar, utvärderingsmått och tidsstämplar registreras, vilket gjorde experimenten mer spårbara och modelljämförelserna mer systematiska.",
          "Integration av frontend & backend: Omstrukturerade Streamlit-frontenden till dedikerade moduler och kopplade den till det faktiska backend-API:et. Ersatte hårdkodad modellinformation med verkliga prediktioner och metadata från det körande systemet.",
          "Testning & kvalitetssäkring: Utvecklade tester för konfiguration, modellflöde och API-integration för att verifiera inläsning av modellen, prediktionsbeteende, formatering av utdata och kommunikationen mellan systemkomponenterna. Integrerade testningen i CI/CD-flödet.",
          "Förklaringar av prediktioner: Implementerade ett förklaringslager som presenterar risknivåer, sammanfattningar och observerbara sessionssignaler tillsammans med prediktionerna. Utformade utdata så att användare kan tolka modellens resultat utan att korrelationer framställs som bevisade orsaker till kunders beteende.",
          "Docker & CI/CD: Arbetade med Docker-baserad driftsättning och GitHub Actions för att stödja enhetliga utvecklingsmiljöer, reproducerbar körning, automatiserad testning och mer tillförlitlig integration.",
        ],
      },
      filmvisarna: {
        title: "Filmvisarna AB — Bokningssystem för bio i realtid",
        summary:
          "En fullstackapplikation för biobokning byggd med React, TypeScript, C#, .NET Minimal API och SQL Server. Systemet stöder synkronisering av platser i realtid, dynamisk rendering av platser, flöden för bokning och avbokning, hantering av bekräftelser via e-post samt administratörsfunktioner.",
        contributions: [
          "Implementerade synkronisering av platser i realtid med Server-Sent Events (SSE)",
          "Utformade dynamisk rendering av platser baserad på salongslayouter från databasen",
          "Förbättrade API-strukturen, valideringen och synkroniseringen mellan frontend och backend",
          "Arbetade med SQL-normalisering, optimering av JOIN-frågor och databasvyer",
          "Utvecklade arbetsflöden för bokning och avbokning med logik för bekräftelse via e-post",
          "Minskade onödiga fetch-anrop och förbättrade konsekvensen i dataflödet",
          "Byggde ett GDPR-anpassat system för hantering av cookies",
          "Deltog aktivt i arkitekturdiskussioner och sprintplanering",
        ],
      },
      wordmaster: {
        title: "WordMaster — Ordspel för flera spelare i realtid",
        summary:
          "Ett ordspel för flera spelare utvecklat med React, TypeScript, ASP.NET och SignalR, med starkt fokus på testbarhet, synkronisering i realtid, CI/CD och skalbar frontendarkitektur.",
        contributions: [
          "Refaktorerade en stor frontendkomponent till modulära hooks och tjänstelager",
          "Byggde återanvändbar logik för spelorkestrering med egna React-hooks",
          "Strukturerade realtidskommunikationen med SignalR-providers",
          "Utvecklade teststrategier för enhets-, integrations-, API- och E2E-tester",
          "Implementerade BDD-arbetsflöden med Playwright-BDD",
          "Byggde CI/CD-pipelines med GitHub Actions",
          "Förbättrade stabiliteten i driftsättningen och de automatiserade testflödena",
          "Löste komplexa problem med synkronisering och tillståndshantering i flerspelarläge",
        ],
      },
      "trading-platform": {
        title: "Trading Platform (C#)",
        summary: "En handelsplattform med lagring av data och tydlig systemlogik.",
      },
      "travel-agency": {
        title: "Travel Agency – Grupprojekt (C#)",
        summary: "Ett bokningssystem där användare kan skapa och kombinera egna resepaket.",
      },
      "patient-journal-db": {
        title: "Patient Journal DB (SQL)",
        summary: "Ett journalsystem med rollbaserad åtkomst för läkare och sjuksköterskor.",
      },
      "healthcare-system": {
        title: "Healthcare System – Grupprojekt (C#)",
        summary: "Ett vårdsystem med fokus på datamodellering och informationshantering.",
      },
    },
  },
  career: {
    title: "Arbetslivserfarenhet",
    entries: {
      "studentlitteratur-intern": {
        period: "2026",
        role: "LIA‑praktikant, mjukvaruutveckling",
        description:
          "LIA‑praktik på Studentlitteratur AB i Lund med arbete i företagets webbapplikationer, både frontend och backend.",
        highlights: [
          "Vidareutvecklade och förbättrade befintliga webbapplikationer med React, TypeScript och CSS.",
          "Arbetade med backend i Go genom ändringar i API:er och dataflöden.",
          "Arbetade med tillgänglighet, regressionstester och användarupplevelse.",
          "Samarbetade i ett Scrum‑team med Git, Docker och kodgranskningar.",
          "Tog initiativ till en teknisk förstudie av en fristående Design Playground för företagets designsystem.",
        ],
      },
      "nbi-student": {
        period: "2025 – Nuvarande",
        role: "Mjukvaruutvecklare (AI‑inriktning), student",
        description:
          "Studerar programmering, databaser, agilt arbete och AI med Python på NBI Handelsakademin i Malmö. Inkluderar två LIA‑perioder.",
      },
      "sanaa-lecturer": {
        period: "2020 – 2022",
        role: "Universitetslärare",
        description:
          "Höll föreläsningar, skapade strukturerat undervisningsmaterial och byggde en trygg och engagerande lärmiljö vid Sana’a University i Jemen.",
      },
      "cambridge-teacher": {
        period: "2016 – 2018",
        role: "Lärare",
        description:
          "Undervisade och stöttade elever på Cambridge International School, anpassade undervisningen efter olika behov.",
      },
      "volunteer-teacher": {
        period: "2012 – 2013",
        role: "Volontärlärare",
        description: "Bidrog med undervisning och stöd på Khoolah Bent Alazwar School i Amran.",
      },
    },
  },
  documents: {
    title: "Intyg & dokument",
    cardTitles: {
      cv: "CV",
      recommendations: "Rekommendationer",
      sweden: "Dokument från Sverige",
      yemen: "Dokument från Jemen",
    },
    groupTitles: {
      "sweden-recognition": "Utlåtande om erkännande",
      "sweden-languages": "Språk",
      "sweden-request": "Fler kurser i Sverige",
      "yemen-experience": "Erfarenheter",
      "yemen-languages": "Språk",
      "yemen-request": "Mer / Universitet / Skola",
    },
    fileLabels: {
      "cv-english": "Engelska",
      "cv-swedish": "Svenska",
      "recommendation-english": "Engelska",
      "recommendation-arabic": "Arabiska",
      "recognition-university": "Universitet",
      "recognition-high-school": "Gymnasium",
      "swedish-sva3": "Svenska som andraspråk SVA3",
      "english-6": "Engelska 6",
      "cambridge-english": "Engelska",
      "cambridge-arabic": "Arabiska",
      "arabic-academic": "Arabiska som modersmål ”Akademisk”",
    },
    requestButton: "Begär privata dokument",
    requestEmailSubject: "Begäran om dokument",
  },
  contact: {
    title: "Kontakt & Språk",
    contactTitle: "Kontakt",
    addressLabel: "Adress:",
    address: "Malmö, Sverige",
    emailLabel: "E‑post:",
    languagesTitle: "Språk",
    languages: ["Arabiska — Modersmål", "Engelska — Flytande", "Svenska — Avancerad"],
    connectTitle: "Länkar",
  },
  footer: {
    copyrightName: "Fatima Al-Murtadha",
  },
  assistant: {
    launcherLabel: "Fråga AI-assistenten",
    title: "AI-assistent",
    subtitle: "Frågor om Fatimas kompetenser, projekt och erfarenhet",
    welcome:
      "Hej! Jag är en AI-assistent. Fråga mig vad du vill om Fatimas bakgrund, kompetenser eller projekt – eller be mig hjälpa dig att skriva ett mejl till henne.",
    suggestions: [
      "Vilka är Fatimas starkaste kompetenser?",
      "Vilka projekt visar hennes arbete med AI och maskininlärning?",
      "Jag vill kontakta Fatima om en tjänst.",
    ],
    inputLabel: "Din fråga",
    inputPlaceholder: "Ställ en fråga…",
    inputHint: "Tryck Enter för att skicka, Skift+Enter för ny rad.",
    send: "Skicka",
    expand: "Större chattfönster",
    close: "Stäng assistenten",
    newConversation: "Starta en ny konversation",
    jumpToLatest: "Gå till senaste meddelandet",
    typing: "Assistenten skriver…",
    visitorLabel: "Du:",
    assistantLabel: "Assistenten:",
    truncated: "Svaret blev avkortat – be mig fortsätta.",
    disclaimer: "AI-svar kan innehålla fel. Bekräfta viktiga uppgifter med Fatima.",
    retry: "Försök igen",
    errors: {
      invalid_request: "Meddelandet kunde inte skickas. Korta ner det och försök igen.",
      forbidden_origin: "Assistenten är inte tillgänglig på den här webbplatsen.",
      rate_limited: "Många frågor just nu. Vänta en minut och försök igen.",
      not_configured: "Assistenten är inte tillgänglig ännu. Du kan mejla Fatima i stället.",
      unavailable: "Assistenten är tillfälligt otillgänglig. Försök igen om en stund.",
      refused: "Det kan jag inte hjälpa till med. Fråga gärna om Fatimas arbete i stället.",
      internal: "Något gick fel. Försök igen.",
      network: "Kunde inte nå assistenten. Kontrollera din anslutning och försök igen.",
    },
    emailDraft: {
      title: "Utkast till mejl",
      intro: "Här är ett utkast som du kan granska.",
      to: "Till",
      subject: "Ämne",
      message: "Meddelande",
      openEmailApp: "Öppna i mitt mejlprogram",
      note: "Inget skickas förrän du skickar det från ditt eget mejlprogram.",
    },
  },
};
