const de = {
  meta: {
    title: "Jonathan Buso · 3D-Portfolio",
    description:
      "Eine 3D-Meeresstadt, komplett in Code gebaut: Webprojekte, Bogenschießen, Videospiele, Musikproduktion und Schreiben.",
    jobTitle: "Webentwickler",
  },
  profile: {
    role: "Webentwickler & Problemlöser",
    tagline: "Willkommen in meiner kleinen Meeresstadt. Jede Insel steht für etwas, das mir am Herzen liegt.",
  },
  ui: {
    controls: {
      title: "So erkunden Sie die Stadt",
      drag: "Ziehen",
      dragText: "Ansicht drehen",
      scroll: "Mausrad",
      pinch: "Zwei Finger",
      scrollText: "hinein- und herauszoomen",
      or: "oder",
      arrows: "Pfeiltasten",
      keysText: "frei herumlaufen",
      click: "Insel anklicken",
      tap: "Insel antippen",
      clickText: "über die Brücken hinlaufen",
      menu: "Menü-Schaltflächen",
      menuText: "direkt zu einer Insel springen",
    },
    overview: "Übersicht",
    links: { github: "GitHub", linkedin: "LinkedIn", email: "E-Mail" },
    language: "Sprache",
    nav: "Inseln",
    walking: "Unterwegs zu: {name} …",
    closePanel: "Bereich schließen",
    show: "{name} anzeigen",
    viewProject: "Projekt ansehen →",
    bookTag: "Im Selbstverlag erschienen",
    soundcloudTitle: "SoundCloud-Tracks",
    listenSoundcloud: "Auf SoundCloud anhören",
    hint: "Ziehen zum Drehen · Scrollen zum Zoomen · WASD zum Bewegen · Insel anklicken, um hinzugehen",
    loading: "Die Inseln steigen aus dem Meer …",
    webglError: "Ihr Browser kann die 3D-Welt (WebGL) nicht anzeigen. Hier ist die Textversion des Portfolios.",
    skip: "Zur Textversion springen",
    textVersion: "Portfolio als Textversion",
    backTo3d: "Zurück zur 3D-Welt",
    notFoundTitle: "Seite nicht gefunden",
    notFoundText: "Diese Insel gibt es nicht. Zurück in die Stadt:",
  },
  islands: {
    home: {
      name: "Basislager",
      short: "Über mich",
      title: "Hallo, ich bin Jonathan",
      intro:
        "Ich bin ein leidenschaftlicher, eigeninitiativer Webentwickler und Problemlöser. Ich arbeite gern an spannenden, sinnvollen Projekten und habe ein gutes Auge fürs Detail. Musikproduktion und Behaviorismus sind ebenfalls Leidenschaften von mir: Sie haben mich gelehrt, meine Zeit einzuteilen und Ideen in fertige Produkte zu verwandeln.",
      body: [
        "Diese Welt ist komplett in Code gebaut: Es wurden keine 3D-Modelle importiert. Jede Kuppel, jede Brücke und jedes Körperteil entsteht mit Three.js.",
      ],
    },
    projects: {
      name: "Werkstatt",
      short: "Projekte",
      title: "Webentwicklung",
      intro: "Websites und Apps, die ich zuletzt gebaut habe. Klicken Sie auf einen schwebenden Bildschirm auf der Insel oder auf eine Karte hier.",
      items: {
        altar: {
          tag: "Mehrseitige Website · 2023-09",
          description: "Eine mehrseitige Website in React für ein lokales Kartenspiel, inklusive Mehrsprachigkeit.",
        },
        chiro: {
          tag: "One-Page-Website · 2023-08",
          description: "Eine One-Page-Website in NuxtJS für eine Chiropraktik-Praxis.",
        },
        yuneo: {
          tag: "Agentur-Website · 2020-10",
          description: "Eine mehrseitige Website für eine Digitalagentur, gebaut mit ReactJS, inklusive Mehrsprachigkeit.",
        },
        votravo: {
          tag: "Mehrseitige Website · 2020-10",
          description: "Eine mehrseitige Website für ein führendes Renovierungsunternehmen in der französischsprachigen Schweiz.",
        },
        frog: {
          tag: "App zur Aufgabenverwaltung · 2020-06",
          description:
            "Eine mehrseitige App zur Aufgabenverwaltung mit PHP, jQuery und Ajax, auf Französisch. Die Demo ist nicht mehr online.",
        },
        quiz: {
          tag: "Quiz-App mit API · 2019",
          description: "Eine Quiz-App in HTML, CSS und JavaScript mit der Open Trivia API.",
        },
        aircreation: {
          tag: "Mehrseitige Website · 2018",
          description: "Eine animierte Website für einen Friseursalon.",
        },
        dyw: {
          tag: "One-Page-Website · 2017",
          description: "Eine One-Page-Website für ein Beratungsunternehmen in der Uhrenbranche.",
        },
        lowpoly: {
          tag: "3D-Website · Three.js",
          description:
            "Diese Website: eine kreisförmige Meeresstadt nach dem Vorbild von The Venus Project, eine Pixel-Art-Figur und ein eingebetteter SoundCloud-Player, ganz ohne importierte 3D-Modelle.",
        },
      },
    },
    archery: {
      name: "Bogenschießplatz",
      short: "Bogenschießen",
      title: "Bogenschießen",
      intro: "Atmen, ankern, lösen. Beim Bogenschießen übe ich Geduld und Konzentration.",
      highlights: [
        { label: "Was es mich lehrt", text: "Beständigkeit schlägt Intensität: dieselbe Technik, Schuss für Schuss." },
        { label: "Mein liebster Moment", text: "Die Stille zwischen vollem Auszug und dem Lösen." },
      ],
    },
    gaming: {
      name: "Spielecke",
      short: "Games",
      title: "Videospiele",
      intro:
        "Am meisten gespielt habe ich World of Warcraft und League of Legends. Was mich immer wieder zurückbringt, sind die Community und der Ehrgeiz, besser zu werden.",
      highlights: [
        {
          label: "World of Warcraft",
          text: "Die Community: Menschen kennenlernen, zusammenspielen und eine Welt teilen, die größer ist als jeder einzelne Spieler.",
        },
        {
          label: "League of Legends",
          text: "Fortschritt: aus jedem Match lernen, Entscheidungen schärfen und mit jedem Spiel ein bisschen besser werden.",
        },
        {
          label: "Was bleibt",
          text: "Teamarbeit, Kommunikation und Fehler als Feedback sehen, am Bildschirm und im Alltag.",
        },
      ],
    },
    music: {
      name: "Studio",
      short: "Musik",
      title: "Musikproduktion",
      intro:
        "Ich produziere Musik in FL Studio: vom ersten Loop im Step-Sequencer bis zum fertig gemischten Track. Hören Sie unten in meine Tracks hinein.",
      highlights: [
        { label: "DAW", text: "FL Studio: Channel Rack für den Groove, Piano Roll für Melodien, Mixer für den letzten Schliff." },
        { label: "Fertigstellen", text: "Durchs Produzieren habe ich gelernt, Ideen in fertige Produkte zu verwandeln, statt endlos 8-Takt-Loops zu bauen." },
        { label: "Artwork", text: "Die Cover meiner Songs gestalte ich auch selbst." },
      ],
    },
    writing: {
      name: "Bibliothek",
      short: "Schreiben",
      title: "Schreiben",
      intro: "Schreiben hilft mir, meine Gedanken zu ordnen. Mit 25 habe ich mein erstes Buch geschrieben und im Selbstverlag veröffentlicht.",
      book: {
        subtitle: "Über Urteile und Erwartungen",
        blurb: "Mein im Selbstverlag erschienenes Buch, geschrieben mit 25, darüber, wie Urteile und Erwartungen unsere Beziehungen prägen.",
        cta: "Auf Amazon ansehen",
      },
      highlights: [
        { label: "Selbstverlag", text: "Vom ersten Entwurf bis zum fertigen Buch: Schreiben, Überarbeiten und Veröffentlichen in eigener Regie." },
        { label: "Ritual", text: "Eine Kerze, eine leere Seite und keine Benachrichtigungen." },
      ],
    },
  },
};

export default de;
