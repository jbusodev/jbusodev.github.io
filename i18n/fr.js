const fr = {
  meta: {
    title: "Jonathan Buso · Portfolio 3D",
    description:
      "Une ville marine en 3D construite entièrement en code : projets web, tir à l'arc, jeux vidéo, production musicale et écriture.",
    jobTitle: "Développeur web",
  },
  profile: {
    role: "Développeur web & résolveur de problèmes",
    tagline: "Bienvenue dans ma petite ville marine. Chaque île abrite quelque chose qui me tient à cœur.",
  },
  ui: {
    controls: {
      title: "Comment explorer",
      drag: "Glisser",
      dragText: "faire pivoter la vue",
      scroll: "Molette",
      pinch: "Pincer",
      scrollText: "zoomer et dézoomer",
      or: "ou",
      arrows: "flèches",
      keysText: "se déplacer librement",
      click: "Cliquer sur une île",
      tap: "Toucher une île",
      clickText: "s'y rendre en traversant les ponts",
      menu: "Boutons du menu",
      menuText: "se téléporter directement sur une île",
    },
    overview: "Vue d'ensemble",
    links: { github: "GitHub", linkedin: "LinkedIn", email: "E-mail" },
    language: "Langue",
    nav: "Îles",
    walking: "En route vers {name}…",
    closePanel: "Fermer le panneau",
    show: "Afficher {name}",
    viewProject: "Voir le projet →",
    bookTag: "Livre autopublié",
    soundcloudTitle: "Morceaux SoundCloud",
    listenSoundcloud: "Écouter sur SoundCloud",
    hint: "Glisser pour pivoter · Molette pour zoomer · WASD pour se déplacer · Cliquer sur une île pour s'y rendre",
    loading: "Les îles émergent de la mer…",
    webglError: "Votre navigateur ne peut pas afficher le monde en 3D (WebGL). Voici la version texte du portfolio.",
    skip: "Aller à la version texte",
    textVersion: "Portfolio, version texte",
    backTo3d: "Retour au monde 3D",
    notFoundTitle: "Page introuvable",
    notFoundText: "Cette île n'existe pas. Retour à la ville :",
  },
  islands: {
    home: {
      name: "Camp de base",
      short: "À propos",
      title: "Salut, moi c'est Jonathan",
      intro:
        "Développeur web passionné et autonome, j'aime résoudre des problèmes et contribuer à des projets stimulants qui ont du sens, avec un vrai souci du détail. La production musicale et le behaviorisme sont aussi des passions : ils m'ont appris à gérer mon temps et à transformer des idées en produits finis.",
      body: [
        "Ce monde est entièrement construit en code : aucun modèle 3D n'a été importé. Chaque dôme, chaque pont et chaque membre est généré avec Three.js.",
      ],
    },
    projects: {
      name: "Atelier",
      short: "Projets",
      title: "Développement web",
      intro: "Les sites et applications que j'ai réalisés récemment. Cliquez sur un écran flottant de l'île ou sur une carte ici.",
      items: {
        altar: {
          tag: "Site multipage · 2023-09",
          description: "Un site multipage réalisé en React pour un jeu de cartes local, avec gestion multilingue.",
        },
        chiro: {
          tag: "Site one-page · 2023-08",
          description: "Un site one-page réalisé en NuxtJS pour un cabinet de chiropratique.",
        },
        yuneo: {
          tag: "Site d'agence · 2020-10",
          description: "Le site multipage d'une agence digitale, réalisé en ReactJS avec gestion multilingue.",
        },
        votravo: {
          tag: "Site multipage · 2020-10",
          description: "Un site multipage pour une entreprise de rénovation de premier plan en Suisse romande.",
        },
        frog: {
          tag: "Application de gestion de tâches · 2020-06",
          description:
            "Une application de gestion de tâches multipage en PHP, jQuery et Ajax, en français. La démo n'est plus en ligne.",
        },
        quiz: {
          tag: "Quiz avec API · 2019",
          description: "Un quiz réalisé en HTML, CSS et JavaScript avec l'API Open Trivia.",
        },
        aircreation: {
          tag: "Site multipage · 2018",
          description: "Un site animé pour un salon de coiffure.",
        },
        dyw: {
          tag: "Site one-page · 2017",
          description: "Un site one-page pour une société de conseil dans l'horlogerie.",
        },
        lowpoly: {
          tag: "Site 3D · Three.js",
          description:
            "Ce site : une ville marine circulaire inspirée du Venus Project, un personnage en pixel art et un lecteur SoundCloud intégré, sans aucun modèle 3D importé.",
        },
      },
    },
    archery: {
      name: "Pas de tir",
      short: "Tir à l'arc",
      title: "Tir à l'arc",
      intro: "Respirer, ancrer, lâcher. C'est au tir à l'arc que j'exerce ma patience et ma concentration.",
      highlights: [
        { label: "Ce qu'il m'apprend", text: "La régularité l'emporte sur l'intensité : le même geste, flèche après flèche." },
        { label: "Mon moment préféré", text: "Le silence entre la pleine allonge et le lâcher." },
      ],
    },
    gaming: {
      name: "Salle de jeux",
      short: "Jeux",
      title: "Jeux vidéo",
      intro:
        "Les jeux auxquels j'ai le plus joué sont World of Warcraft et League of Legends. Ce qui me fait revenir, c'est la communauté et l'envie de progresser.",
      highlights: [
        {
          label: "World of Warcraft",
          text: "La communauté : rencontrer des gens, faire équipe et partager un monde plus grand que n'importe quel joueur.",
        },
        {
          label: "League of Legends",
          text: "La progression : apprendre de chaque partie, affiner mes décisions et m'améliorer un peu à chaque match.",
        },
        {
          label: "Ce que j'en retire",
          text: "L'esprit d'équipe, la communication et voir les erreurs comme des retours, devant le clavier comme ailleurs.",
        },
      ],
    },
    music: {
      name: "Studio",
      short: "Musique",
      title: "Production musicale",
      intro:
        "Je produis ma musique dans FL Studio : de la première boucle dans le séquenceur jusqu'au morceau fini et mixé. Écoutez mes morceaux ci-dessous.",
      highlights: [
        { label: "DAW", text: "FL Studio : le Channel Rack pour le groove, le Piano Roll pour les mélodies et le Mixer pour lier le tout." },
        { label: "Finaliser", text: "La production m'a appris à transformer des idées en produits finis, pas en boucles de 8 mesures sans fin." },
        { label: "Visuels", text: "Je crée aussi les pochettes de mes morceaux." },
      ],
    },
    writing: {
      name: "Bibliothèque",
      short: "Écriture",
      title: "Écriture",
      intro: "Écrire, c'est ma façon de mettre de l'ordre dans mes idées. À 25 ans, j'ai écrit et autopublié mon premier livre.",
      book: {
        subtitle: "Sur le jugement et les attentes",
        blurb: "Mon livre autopublié, écrit à 25 ans, sur la façon dont le jugement et les attentes façonnent nos relations.",
        cta: "Voir sur Amazon",
      },
      highlights: [
        { label: "Autoédition", text: "Du premier jet au livre publié : écriture, relecture et publication, par moi-même." },
        { label: "Rituel", text: "Une bougie, une page blanche et aucune notification." },
      ],
    },
  },
};

export default fr;
