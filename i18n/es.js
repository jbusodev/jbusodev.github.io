const es = {
  meta: {
    title: "Jonathan Buso · Portafolio 3D",
    description:
      "Una ciudad marina en 3D construida íntegramente con código: proyectos web, tiro con arco, videojuegos, producción musical y escritura.",
    jobTitle: "Desarrollador web",
  },
  profile: {
    role: "Desarrollador web y solucionador de problemas",
    tagline: "Bienvenido a mi pequeña ciudad marina. Cada isla guarda algo que me importa.",
  },
  ui: {
    controls: {
      title: "Cómo explorar",
      drag: "Arrastrar",
      dragText: "girar la vista",
      scroll: "Rueda",
      pinch: "Pellizcar",
      scrollText: "acercar y alejar",
      or: "o",
      arrows: "flechas",
      keysText: "moverte libremente",
      click: "Clic en una isla",
      tap: "Toca una isla",
      clickText: "ir caminando por los puentes",
      menu: "Botones del menú",
      menuText: "saltar directamente a una isla",
    },
    overview: "Vista general",
    links: { github: "GitHub", linkedin: "LinkedIn", email: "Correo" },
    language: "Idioma",
    nav: "Islas",
    walking: "Caminando hacia {name}…",
    closePanel: "Cerrar panel",
    show: "Mostrar {name}",
    viewProject: "Ver proyecto →",
    bookTag: "Libro autopublicado",
    soundcloudTitle: "Temas en SoundCloud",
    listenSoundcloud: "Escuchar en SoundCloud",
    hint: "Arrastra para girar · Rueda para hacer zoom · WASD para moverte · Haz clic en una isla para ir",
    loading: "Las islas emergen del mar…",
    webglError: "Tu navegador no puede mostrar el mundo en 3D (WebGL). Aquí tienes la versión de texto del portafolio.",
    skip: "Ir a la versión de texto",
    textVersion: "Portafolio, versión de texto",
    backTo3d: "Volver al mundo 3D",
    notFoundTitle: "Página no encontrada",
    notFoundText: "Esta isla no existe. Vuelve a la ciudad:",
  },
  islands: {
    home: {
      name: "Campamento base",
      short: "Sobre mí",
      title: "Hola, soy Jonathan",
      intro:
        "Soy un desarrollador web apasionado y proactivo, y me encanta resolver problemas. Disfruto contribuyendo a proyectos interesantes y con sentido, y tengo buen ojo para los detalles. La producción musical y el conductismo también son pasiones mías: me enseñaron a gestionar mi tiempo y a convertir ideas en productos terminados.",
      body: [
        "Este mundo está construido íntegramente con código: no se importó ningún modelo 3D. Cada cúpula, cada puente y cada extremidad se genera con Three.js.",
      ],
    },
    projects: {
      name: "Taller",
      short: "Proyectos",
      title: "Desarrollo web",
      intro: "Sitios y aplicaciones que he creado recientemente. Haz clic en una pantalla flotante de la isla o en una tarjeta aquí.",
      items: {
        altar: {
          tag: "Sitio de varias páginas · 2023-09",
          description: "Un sitio de varias páginas hecho en React para un juego de cartas local, con soporte multilingüe.",
        },
        chiro: {
          tag: "Sitio de una página · 2023-08",
          description: "Un sitio de una sola página hecho en NuxtJS para una consulta de quiropráctica.",
        },
        yuneo: {
          tag: "Sitio de agencia · 2020-10",
          description: "El sitio de varias páginas de una agencia digital, hecho en ReactJS con soporte multilingüe.",
        },
        votravo: {
          tag: "Sitio de varias páginas · 2020-10",
          description: "Un sitio de varias páginas para una empresa líder en reformas de la Suiza francófona.",
        },
        frog: {
          tag: "App de gestión de tareas · 2020-06",
          description:
            "Una aplicación de gestión de tareas de varias páginas hecha con PHP, jQuery y Ajax, en francés. La demo ya no está en línea.",
        },
        quiz: {
          tag: "App de preguntas con API · 2019",
          description: "Una app de preguntas hecha en HTML, CSS y JavaScript con la API de Open Trivia.",
        },
        aircreation: {
          tag: "Sitio de varias páginas · 2018",
          description: "Un sitio animado para una peluquería.",
        },
        dyw: {
          tag: "Sitio de una página · 2017",
          description: "Un sitio de una sola página para una consultora del sector relojero.",
        },
        lowpoly: {
          tag: "Sitio 3D · Three.js",
          description:
            "Este sitio: una ciudad marina circular inspirada en The Venus Project, un personaje en pixel art y un reproductor de SoundCloud integrado, sin ningún modelo 3D importado.",
        },
      },
    },
    archery: {
      name: "Campo de tiro",
      short: "Tiro con arco",
      title: "Tiro con arco",
      intro: "Respirar, anclar, soltar. El tiro con arco es donde practico la paciencia y la concentración.",
      highlights: [
        { label: "Lo que me enseña", text: "La constancia vence a la intensidad: el mismo gesto, flecha tras flecha." },
        { label: "Mi momento favorito", text: "El silencio entre la apertura completa y la suelta." },
      ],
    },
    gaming: {
      name: "Rincón gamer",
      short: "Juegos",
      title: "Videojuegos",
      intro:
        "Los juegos a los que más he jugado son World of Warcraft y League of Legends. Lo que me hace volver es la comunidad y las ganas de mejorar.",
      highlights: [
        {
          label: "World of Warcraft",
          text: "La comunidad: conocer gente, formar equipo y compartir un mundo más grande que cualquier jugador.",
        },
        {
          label: "League of Legends",
          text: "La mejora: aprender de cada partida, afinar las decisiones y ser un poco mejor en cada juego.",
        },
        {
          label: "Lo que me llevo",
          text: "Trabajo en equipo, comunicación y ver los errores como aprendizaje, frente al teclado y fuera de él.",
        },
      ],
    },
    music: {
      name: "Estudio",
      short: "Música",
      title: "Producción musical",
      intro:
        "Produzco música en FL Studio: desde el primer loop en el secuenciador hasta el tema terminado y mezclado. Escucha mis temas aquí abajo.",
      highlights: [
        { label: "DAW", text: "FL Studio: el Channel Rack para el groove, el Piano Roll para las melodías y el Mixer para unirlo todo." },
        { label: "Terminar", text: "Producir me enseñó a convertir ideas en productos terminados, no en loops infinitos de 8 compases." },
        { label: "Portadas", text: "También diseño las portadas de mis canciones." },
      ],
    },
    writing: {
      name: "Biblioteca",
      short: "Escritura",
      title: "Escritura",
      intro: "Escribir es mi forma de ordenar las ideas. A los 25 años escribí y autopubliqué mi primer libro.",
      book: {
        subtitle: "Sobre el juicio y las expectativas",
        blurb: "Mi libro autopublicado, escrito a los 25 años, sobre cómo el juicio y las expectativas moldean nuestras relaciones.",
        cta: "Ver en Amazon",
      },
      highlights: [
        { label: "Autopublicación", text: "Del primer borrador al libro publicado: escribirlo, corregirlo y publicarlo por mi cuenta." },
        { label: "Ritual", text: "Una vela, una página en blanco y ninguna notificación." },
      ],
    },
  },
};

export default es;
