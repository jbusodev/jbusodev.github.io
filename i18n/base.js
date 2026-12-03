// Language-neutral data: ids, colours, positions, links and tech stacks.
// Every visible string lives in the per-language files (en.js, fr.js, ...).

export const profile = {
  name: "Jonathan Buso",
  links: [
    { id: "github", href: "https://github.com/jbusodev" },
    { id: "linkedin", href: "https://www.linkedin.com/in/jonathanbuso" },
    { id: "email", href: "mailto:buso.jonathan@pm.me" },
  ],
  sameAs: ["https://github.com/jbusodev", "https://www.linkedin.com/in/jonathanbuso", "https://soundcloud.com/johnmind"],
};

// Island angles are measured around the hub (0 = toward the default camera).
export const islands = [
  { id: "home", color: "#f4a261", activity: "wave" },
  {
    id: "projects",
    color: "#4cc9f0",
    angle: 108,
    activity: "coding",
    projects: [
      { id: "altar", title: "altarcg.com", stack: ["React", "i18n"], href: "https://altarcg.com/" },
      { id: "chiro", title: "chiro-caves.ch", stack: ["NuxtJS"], href: "https://chiro-caves.vercel.app/" },
      { id: "yuneo", title: "yuneo-digital.com", stack: ["ReactJS", "i18n"], href: "https://yuneo.netlify.app/" },
      { id: "votravo", title: "votravo.ch", stack: [], href: "https://www.votravo.ch/" },
      // The Heroku demo went offline when Heroku ended its free tier.
      { id: "frog", title: "Eat the Frog", stack: ["PHP", "jQuery", "Ajax"] },
      { id: "quiz", title: "Quiz App", stack: ["HTML", "CSS", "JavaScript"], href: "https://quizapi-one.vercel.app/" },
      { id: "aircreation", title: "aircreation.ch", stack: [], href: "https://www.aircreation.ch/" },
      { id: "dyw", title: "developyourwatch.ch", stack: [], href: "https://www.developyourwatch.ch/" },
      { id: "lowpoly", title: "Low-Poly Portfolio", stack: ["Three.js", "Next.js"], href: "https://github.com/jbusodev/jbusodev.github.io" },
    ],
  },
  { id: "archery", color: "#e63946", angle: 36, activity: "archery" },
  { id: "gaming", color: "#06d6a0", angle: 180, activity: "gaming" },
  { id: "music", color: "#b5179e", angle: 252, activity: "music", soundcloud: "https://soundcloud.com/johnmind" },
  {
    id: "writing",
    color: "#e9c46a",
    angle: 324,
    activity: "writing",
    book: {
      title: "Towards Relational Unity",
      href: "https://www.amazon.com/Towards-Relational-Unity-Judgement-Expectations/dp/B086PKQFTY",
    },
  },
];
