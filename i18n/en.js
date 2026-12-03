const en = {
  meta: {
    title: "Jonathan Buso · 3D portfolio",
    description:
      "A 3D sea city built entirely in code: web projects, archery, video games, music production and writing.",
    jobTitle: "Web Developer",
  },
  profile: {
    role: "Web Developer & Problem Solver",
    tagline: "Welcome to my little sea city. Every island holds something I care about.",
  },
  ui: {
    controls: {
      title: "How to explore",
      drag: "Drag",
      dragText: "rotate the view",
      scroll: "Scroll",
      pinch: "Pinch",
      scrollText: "zoom in and out",
      or: "or",
      arrows: "arrow keys",
      keysText: "walk around freely",
      click: "Click an island",
      tap: "Tap an island",
      clickText: "walk there across the bridges",
      menu: "Menu buttons",
      menuText: "jump straight to an island",
    },
    overview: "Overview",
    links: { github: "GitHub", linkedin: "LinkedIn", email: "Email" },
    language: "Language",
    nav: "Islands",
    walking: "Walking to {name}…",
    closePanel: "Close panel",
    show: "Show {name}",
    viewProject: "View project →",
    bookTag: "Self-published book",
    soundcloudTitle: "SoundCloud tracks",
    listenSoundcloud: "Listen on SoundCloud",
    hint: "Drag to orbit · Scroll to zoom · WASD to roam · Click an island to travel",
    loading: "Raising islands from the sea…",
    webglError: "Your browser can't display the 3D world (WebGL). Here is the text version of the portfolio.",
    skip: "Skip to the text version",
    textVersion: "Portfolio, text version",
    backTo3d: "Back to the 3D world",
    notFoundTitle: "Page not found",
    notFoundText: "This island doesn't exist. Head back to the city:",
  },
  islands: {
    home: {
      name: "Home Camp",
      short: "About",
      title: "Hi, I'm Jonathan",
      intro:
        "A passionate, self-starting web developer and problem solver. I love contributing to exciting, meaningful projects and I have a strong eye for detail. Music production and behaviorism are passions too: they taught me to manage my time and turn ideas into finished products.",
      body: [
        "This world is built entirely in code: no 3D models were imported. Every dome, bridge and limb is generated with Three.js.",
      ],
    },
    projects: {
      name: "Workshop",
      short: "Projects",
      title: "Web Development Work",
      intro: "Recent sites and apps I've built. Click a floating screen on the island or a card here.",
      items: {
        altar: {
          tag: "Multi-page website · 2023-09",
          description: "A multi-page website built in React for a local card game, including localization.",
        },
        chiro: {
          tag: "One-page website · 2023-08",
          description: "A one-page website built in NuxtJS for a chiropractor practice.",
        },
        yuneo: {
          tag: "Agency website · 2020-10",
          description: "A multi-page digital agency website built in ReactJS, including localization.",
        },
        votravo: {
          tag: "Multi-page website · 2020-10",
          description:
            "A multi-page website for a leading renovation company in the French-speaking part of Switzerland.",
        },
        frog: {
          tag: "Task management app · 2020-06",
          description:
            "A multi-page task management application built with PHP, jQuery and Ajax, in French. The demo is no longer online.",
        },
        quiz: {
          tag: "Quiz app with API · 2019",
          description: "A quiz app built in HTML, CSS and JavaScript using the Open Trivia API.",
        },
        aircreation: {
          tag: "Multi-page website · 2018",
          description: "An animated website for a hair salon.",
        },
        dyw: {
          tag: "One-page website · 2017",
          description: "A one-page website for a consulting business in the watch industry.",
        },
        lowpoly: {
          tag: "3D website · Three.js",
          description:
            "This site: a circular sea city inspired by The Venus Project, a pixel-art character and an embedded SoundCloud player, with zero imported 3D models.",
        },
      },
    },
    archery: {
      name: "Archery Range",
      short: "Archery",
      title: "Archery",
      intro: "Breathe, anchor, release. Archery is where I practise patience and focus.",
      highlights: [
        { label: "What it teaches", text: "Consistency beats intensity: the same form, shot after shot." },
        { label: "Favourite part", text: "The quiet moment between full draw and release." },
      ],
    },
    gaming: {
      name: "Game Den",
      short: "Games",
      title: "Video Games",
      intro:
        "The games I've played most are World of Warcraft and League of Legends. What keeps me coming back is the community and the drive to keep improving.",
      highlights: [
        {
          label: "World of Warcraft",
          text: "The community: meeting people, teaming up and sharing a world that's bigger than any one player.",
        },
        {
          label: "League of Legends",
          text: "Improvement: learning from every match, sharpening decisions and getting a little better each game.",
        },
        {
          label: "What carries over",
          text: "Teamwork, communication and treating mistakes as feedback, at the keyboard and away from it.",
        },
      ],
    },
    music: {
      name: "Studio",
      short: "Music",
      title: "Music Production",
      intro:
        "I produce music in FL Studio: from the first loop in the step sequencer to a finished, mixed track. Listen to my tracks below.",
      highlights: [
        { label: "DAW", text: "FL Studio: Channel Rack for the groove, Piano Roll for melodies, Mixer to glue it together." },
        { label: "Finishing", text: "Producing taught me to turn ideas into finished products, not just endless 8-bar loops." },
        { label: "Artwork", text: "I also design the artwork for my songs." },
      ],
    },
    writing: {
      name: "Library",
      short: "Writing",
      title: "Writing",
      intro: "Writing is how I think things through. At 25, I wrote and self-published my first book.",
      book: {
        subtitle: "On judgement and expectations",
        blurb: "My self-published book, written at 25, about how judgement and expectations shape our relationships.",
        cta: "View on Amazon",
      },
      highlights: [
        { label: "Self-published", text: "From first draft to published book: writing, editing and releasing it myself." },
        { label: "Ritual", text: "A candle, a fresh page, and no notifications." },
      ],
    },
  },
};

export default en;
