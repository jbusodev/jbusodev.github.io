// All the words on the site live here. Edit freely: the 3D world reads the
// island list (ids, colours, angles) and the panels read the rest.

export const profile = {
  name: "Jonathan Buso",
  role: "Web Developer & Problem Solver",
  tagline: "Welcome to my little archipelago. Every island holds something I care about.",
  links: [
    { label: "GitHub", href: "https://github.com/jbusodev" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/jonathanbuso" },
    { label: "Email", href: "mailto:buso.jonathan@pm.me" },
  ],
};

// Island angles are measured around the hub (0 = toward the default camera).
export const islands = [
  {
    id: "home",
    name: "Home Camp",
    short: "About",
    color: "#f4a261",
    activity: "wave",
    title: "Hi, I'm Jonathan",
    intro:
      "A passionate, self-starting web developer and problem solver. I love contributing to exciting, meaningful projects and I have a strong eye for detail. Music production and behaviorism are passions too: they taught me to manage my time and turn ideas into finished products.",
    body: [
      "This world is hand-built in code: no 3D models were imported. Every tree, plank and limb is generated with Three.js.",
      "Walk across the bridges to visit each island, or use the buttons below. Drag to orbit, scroll to zoom, and use WASD or the arrow keys to roam.",
    ],
  },
  {
    id: "projects",
    name: "Workshop",
    short: "Projects",
    color: "#4cc9f0",
    angle: 108,
    activity: "coding",
    title: "Web Development Work",
    intro: "Recent sites and apps I've built. Click a floating screen on the island or a card here.",
    projects: [
      {
        title: "altarcg.com",
        tag: "Multi-page website · 2023-09",
        description: "A multi-page website built in React for a local card game, including localization.",
        stack: ["React", "i18n"],
        href: "https://altarcg.com/",
      },
      {
        title: "chiro-caves.ch",
        tag: "One-page website · 2023-08",
        description: "A one-page website built in NuxtJS for a chiropractor practice.",
        stack: ["NuxtJS"],
        href: "https://chiro-caves.vercel.app/",
      },
      {
        title: "yuneo-digital.com",
        tag: "Agency website · 2020-10",
        description: "A multi-page digital agency website built in ReactJS, including localization.",
        stack: ["ReactJS", "i18n"],
        href: "https://yuneo.netlify.app/",
      },
      {
        title: "votravo.ch",
        tag: "Multi-page website · 2020-10",
        description: "A multi-page website for a leading renovation company in the French-speaking part of Switzerland.",
        stack: [],
        href: "https://www.votravo.ch/",
      },
      {
        title: "Eat the Frog",
        tag: "Task management app · 2020-06",
        description:
          "A multi-page task management application built with PHP, jQuery and Ajax. App in French; image features are disabled on the Heroku demo.",
        stack: ["PHP", "jQuery", "Ajax"],
        href: "https://eat-the-frog.herokuapp.com/",
      },
      {
        title: "Quiz App",
        tag: "Quiz app with API · 2019",
        description: "A quiz app built in HTML, CSS and JavaScript using the Open Trivia API.",
        stack: ["HTML", "CSS", "JavaScript"],
        href: "https://quizapi-one.vercel.app/",
      },
      {
        title: "aircreation.ch",
        tag: "Multi-page website · 2018",
        description: "An animated website for a hair salon.",
        stack: [],
        href: "https://www.aircreation.ch/",
      },
      {
        title: "developyourwatch.ch",
        tag: "One-page website · 2017",
        description: "A one-page website for a consulting business in the watch industry.",
        stack: [],
        href: "https://www.developyourwatch.ch/",
      },
      {
        title: "Low-Poly Portfolio",
        tag: "3D website · Three.js",
        description: "This site: a procedural archipelago, a box-built character and an embedded SoundCloud player, with zero imported 3D models.",
        stack: ["Three.js", "Next.js"],
        href: "https://github.com/jbusodev/portfolio-threejs",
      },
    ],
  },
  {
    id: "archery",
    name: "Archery Range",
    short: "Archery",
    color: "#e63946",
    angle: 36,
    activity: "archery",
    title: "Archery",
    intro: "Breathe, anchor, release. Archery is where I practise patience and focus.",
    highlights: [
      { label: "What it teaches", text: "Consistency beats intensity: the same form, shot after shot." },
      { label: "Favourite part", text: "The quiet moment between full draw and release." },
    ],
  },
  {
    id: "gaming",
    name: "Game Den",
    short: "Games",
    color: "#06d6a0",
    angle: 180,
    activity: "gaming",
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
  {
    id: "music",
    name: "Studio",
    short: "Music",
    color: "#b5179e",
    angle: 252,
    activity: "music",
    title: "Music Production",
    intro:
      "I produce music in FL Studio: from the first loop in the step sequencer to a finished, mixed track. Listen to my tracks below.",
    highlights: [
      { label: "DAW", text: "FL Studio: Channel Rack for the groove, Piano Roll for melodies, Mixer to glue it together." },
      { label: "Finishing", text: "Producing taught me to turn ideas into finished products, not just endless 8-bar loops." },
      { label: "Artwork", text: "I also design the artwork for my songs." },
    ],
    soundcloud: "https://soundcloud.com/johnmind",
  },
  {
    id: "writing",
    name: "Library",
    short: "Writing",
    color: "#e9c46a",
    angle: 324,
    activity: "writing",
    title: "Writing",
    intro: "Writing is how I think things through. At 25, I wrote and self-published my first book.",
    book: {
      title: "Towards Relational Unity",
      // Shown under the title on the panel and on the 3D cover. Edit freely.
      subtitle: "On judgement and expectations",
      blurb: "My self-published book, written at 25, about how judgement and expectations shape our relationships.",
      href: "https://www.amazon.com/Towards-Relational-Unity-Judgement-Expectations/dp/B086PKQFTY",
      cta: "View on Amazon",
    },
    highlights: [
      { label: "Self-published", text: "From first draft to published book: writing, editing and releasing it myself." },
      { label: "Ritual", text: "A candle, a fresh page, and no notifications." },
    ],
  },
];
