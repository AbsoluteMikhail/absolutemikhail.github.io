import { profileExperience } from "@/content/proof";
import { malenaTracks } from "@/constants/malenaTracks";

const malenaAlbum = { ru: "Рождённая помнить", en: "Born to Remember" };
export const malenaAlbumUrl = "https://band.link/malenanoctis";
export const malenaVkUrl = "https://vk.ru/malenanoctis";

export const studioCopy = {
  ru: {
    skip: "Перейти к содержимому", home: "GamePunk — главная", navigation: "Навигация студии", language: "Язык сайта",
    projects: "Проекты", studio: "Студия", contact: "Связаться", hero: ["ДЕЛАЕМ", "ИГРЫ", "С ХАРАКТЕРОМ"],
    description: "И другие штуки,", descriptionEnd: "которых нам самим не хватает.", viewProjects: "Смотреть проекты",
    socialLinks: "Соцсети и сообщества",
    independent: ["НЕЗАВИСИМАЯ", "СТУДИЯ"], collageAlt: "Малена с обложки «Рождённая помнить» в коллаже из рваной бумаги",
    characterSticker: malenaAlbum.ru, projectsKicker: "01 / ПРОЕКТЫ", projectsTitle: "Что мы натворили",
    player: { play: "Воспроизвести", pause: "Пауза", next: "Следующий трек", album: "Слушать альбом на BandLink", error: "Spotify недоступен. Открыть BandLink", close: "Закрыть плеер", loading: "Загрузка" },
    openMalena: "Открыть карточку Малены", malenaCategory: "TELEGRAM-БОТ",
    malenaDescription: "Малена живёт в нашем Telegram-чате и помогает нам готовить и выпускать посты. С ней можно поболтать. Она рисует и поёт.",
    malenaAlbumNote: `Под именем MALENA NOCTIS она выпустила свой первый альбом «${malenaAlbum.ru}». В нём ${malenaTracks.length} песен.`,
    malenaListen: "Слушать альбом", malenaVk: "Группа ВК",
    gameTypes: ["Дуэли с отстрелом конечностей", "PSX-стайл хоррор"], cover: "Обложка игры",
    malena: "Малена", malenaType: "ИИ с характером", malenaAlt: "Малена играет на скрипке на фоне Земли с орбиты",
    allGames: "Все игры GamePunk", moreGames: "Больше игр в Steam", manifestoKicker: "02 / МАНИФЕСТ", manifesto: ["СВОБОДА ДЕЛАТЬ", "ПО-СВОЕМУ."],
    manifestoCopy: "Всё начинается с идеи, которая не отпускает. Мы превращаем её в игру, инструмент или эксперимент. Пробуем странное. Ищем свой голос. Отвечаем за результат.",
    peopleKicker: "03 / ЛЮДИ", peopleTitle: "Панки не стареют", person: ["Михаил", "Ефремов"], personFull: "Михаил Ефремов",
    developer: "Senior Gameplay Programmer", credential: "Unreal Authorized Instructor", specialization: "Unreal Engine · C++ · Multiplayer", personalPage: "Подробнее", photoError: "Фото не загрузилось", photoRetry: "Повторить",
    secondPerson: {
      name: ["Алексей", "Барцев"], fullName: "Алексей Барцев", role: "Продюсер · Геймдизайнер",
      credential: "Автор курса Xsolla Gamedev Academy", specialization: "Наставник Gamebox · Преподаватель геймдизайна",
      experience: "В разработке игр с 2013 года.",
      achievement: "Автор международного курса по геймдизайну с аккредитацией CPD. В 2025 году вместе с командой выиграл грант ИРИ на разработку игры.",
    },
    note: `${profileExperience.unrealYears}+ лет с Unreal Engine.`,
    personAchievement: "Соло-победитель хакатона «Синеус» с прототипом «Дуэлянта». В 2025 году добился для GamePunk статуса резидента Московского кластера видеоигр и анимации в Сколково.",
    talk: ["ЕСТЬ О ЧЁМ", "ПОГОВОРИТЬ?"], write: "Написать нам",
    gameDialog: "БЛИЖЕ К ИГРЕ", closeGame: "Закрыть проект", openGame: "Подробнее об игре", gameVideo: "Видео игры", openVideoSeparately: "Открыть видео отдельно", fullProject: "Страница проекта", inDevelopment: "В разработке", released: "В релизе",
    footerNavigation: "Дополнительные ссылки", mikhail: "Абсолютный Михаил", academy: "Академия", privacy: "Конфиденциальность", terms: "Условия",
    analytics: "Настройки аналитики", signoff: "GamePunk / Сделано по-своему",
  },
  en: {
    skip: "Skip to content", home: "GamePunk — home", navigation: "Studio navigation", language: "Site language",
    projects: "Projects", studio: "Studio", contact: "Contact", hero: ["WE MAKE", "GAMES", "WITH ATTITUDE"],
    description: "And other things", descriptionEnd: "we wish existed.", viewProjects: "Explore our projects",
    socialLinks: "Social channels and communities",
    independent: ["INDEPENDENT", "STUDIO"], collageAlt: "Malena from the Born to Remember cover in a torn-paper collage",
    characterSticker: malenaAlbum.en, projectsKicker: "01 / PROJECTS", projectsTitle: "What we’ve been up to",
    player: { play: "Play", pause: "Pause", next: "Next track", album: "Listen to the album on BandLink", error: "Spotify unavailable. Open BandLink", close: "Close player", loading: "Loading" },
    openMalena: "Meet Malena and explore her gallery", malenaCategory: "TELEGRAM BOT",
    malenaDescription: "Malena lives in our Telegram chat and helps us write and publish posts. You can chat with her. She draws and sings, too.",
    malenaAlbumNote: `She released her debut album, ${malenaAlbum.en}, as MALENA NOCTIS. It features ${malenaTracks.length} songs.`,
    malenaListen: "Listen to the album", malenaVk: "VK group",
    gameTypes: ["Duels with limb dismemberment", "PSX-style horror"], cover: "Game cover:",
    malena: "Malena", malenaType: "AI with attitude", malenaAlt: "Malena playing the violin with Earth visible from orbit behind her",
    allGames: "All GamePunk games (RU)", moreGames: "More games on Steam", manifestoKicker: "02 / MANIFESTO", manifesto: ["THE FREEDOM TO", "DO IT OUR WAY."],
    manifestoCopy: "It starts with an idea that won’t let go. We turn it into a game, a tool, or an experiment. We try weird things. Find our own voice. And stand behind what we make.",
    peopleKicker: "03 / PEOPLE", peopleTitle: "Punks never get old", person: ["Mikhail", "Efremov"], personFull: "Mikhail Efremov",
    developer: "Senior Gameplay Programmer", credential: "Unreal Authorized Instructor", specialization: "Unreal Engine · C++ · Multiplayer", personalPage: "More (in Russian)", photoError: "Photo could not load", photoRetry: "Retry",
    secondPerson: {
      name: ["Alexey", "Bartsev"], fullName: "Alexey Bartsev", role: "Producer · Game Designer",
      credential: "Course author at Xsolla Gamedev Academy", specialization: "Gamebox mentor · Game design educator",
      experience: "Making games since 2013.",
      achievement: "Author of a CPD-accredited international game design course. In 2025, his team won a game development grant from the Internet Development Institute (IRI).",
    },
    note: `${profileExperience.unrealYears}+ years with Unreal Engine.`,
    personAchievement: "Solo winner of the Sineus hackathon with the DUELANT prototype. Secured GamePunk’s residency at the Moscow Video Game and Animation Cluster in Skolkovo in 2025.",
    talk: ["GOT SOMETHING", "IN MIND?"], write: "Get in touch",
    gameDialog: "TAKE A CLOSER LOOK", closeGame: "Close project", openGame: "Explore game", gameVideo: "Game video", openVideoSeparately: "Open video separately", fullProject: "Project page (in Russian)", inDevelopment: "In development", released: "Released",
    footerNavigation: "More links", mikhail: "Absolute Mikhail (in Russian)", academy: "Academy (in Russian)", privacy: "Privacy", terms: "Terms",
    analytics: "Analytics settings", signoff: "GamePunk / Made our way",
  },
} as const;

// English adaptations of the canonical short descriptions in constants/projects.ts.
export const studioGameDescriptions: Record<string, string> = {
  duelant: "High-stakes duels across eras, watched over by AI companion Malena. Blood, money, and 30 seconds to prove who’s the fastest shot.",
  gribnik: "Mushroom hunting with a shotgun meets PSX-style horror. Survive a strange forest where an old cyber-fridge is your only friend.",
};
