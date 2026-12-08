import { telegramCommunityUrl } from "@/constants/contactLinks";

export type TimelineIcon = "award" | "rocket" | "trophy" | "star";

export interface TimelineLink {
  label: string;
  href: string;
}

export interface Milestone {
  year: string;
  anchor?: string;
  title: string;
  description: string;
  icon: TimelineIcon;
  links?: TimelineLink[];
  singleLineDescription?: boolean;
}

export const milestones: Milestone[] = [
  {
    year: "2026",
    title: "Unreal Authorized Instructor",
    description:
      "Получил статус Unreal Authorized Instructor. А G.R.I.B.N.I.K. получила награду «Лучший геймдизайн».",
    icon: "award",
    links: [{ label: "Открыть проект", href: "/projects" }],
  },
  {
    year: "2025",
    title: "«Золотой орёл» и Сколково",
    description:
      "Студии XOVP и «Аламбик» получили «Золотого орла» за визуальные эффекты в фильме «Воздух», над которым я работал. В том же году наш игровой проект стал резидентом игрового кластера «Сколково».",
    icon: "award",
    links: [
      { label: "О визуальных эффектах", href: "https://xovp.ru/vozduh" },
      {
        label: "Награда фильма",
        href: "https://www.kinopoisk.ru/media/news/4010661/",
      },
      {
        label: "Резидентство в Сколково",
        href: `${telegramCommunityUrl}/482`,
      },
    ],
  },
  {
    year: "2024",
    anchor: "production",
    title: "GamePunk Studio и авторский курс",
    description:
      "В GamePunk я занялся механиками для кооператива и PvP на Unreal Engine 5. Подключил облачные сохранения и таблицы лидеров Steam. В том же году выпустил курс «Разработчик игр на Unreal Engine 5 с нуля».",
    icon: "rocket",
    links: [
      {
        label: "Подробнее о курсе",
        href: "https://l.skbx.pro/4TR7gF",
      },
    ],
  },
  {
    year: "2023",
    title: "Соло-победа на «Синеус»",
    description: "Выступил соло на офлайн-хакатоне «Синеус» и занял первое место, получив главный приз за игровой проект.",
    icon: "trophy",
    links: [
      {
        label: "История и награды",
        href: "https://skillbox.ru/media/gamedev/story-mihail-efremov/",
      },
    ],
  },
  {
    year: "2022",
    title: "Виртуальные съёмки и мир StepApp",
    description:
      "В XOVP работал над виртуальными съёмками фильма «Воздух» и интерактивными трансляциями. Написал плагин для синхронизации камеры и виртуального освещения. В StepApp настроил подгрузку мира по секторам, чтобы уложиться в ограничения по памяти.",
    icon: "star",
    links: [
      { label: "Производство фильма", href: "https://xovp.ru/vozduh" },
      {
        label: "Выпускной ВКонтакте",
        href: "https://vkvideo.ru/video-22079806_456239422",
      },
    ],
  },
  {
    year: "2021",
    title: "Победа на Gamebox Hack",
    description: "Победил на Gamebox Hack и получил «Выбор tinyBuild» на Unreal Engine Dev Contest.",
    icon: "trophy",
    links: [
      {
        label: "Gamebox Hack",
        href: "https://www.youtube.com/watch?v=Bb_tg1Rl10Y&t=8400s",
      },
      {
        label: "Выбор tinyBuild",
        href: "https://unrealcontest.ru/2021/winners/",
      },
    ],
  },
  {
    year: "2020",
    title: "Unreal становится профессией",
    description:
      "Начал зарабатывать разработкой на Unreal Engine. Делал игровые механики, работал с ИИ и виртуальной реальностью.",
    icon: "rocket",
  },
  {
    year: "2017",
    anchor: "foundation",
    title: "Инженер днём, разработчик ночью",
    description:
      "В «Тензоре» я руководил командой из трёх инженеров и автоматизировал обработку данных на Python. Четыре года подряд становился лучшим инженером компании.",
    icon: "star",
  },
  {
    year: "2015",
    title: "Начало пути в Unreal Engine",
    description:
      "Самостоятельно осваивал движок, C++ и игровые системы, собирал первые собственные прототипы.",
    icon: "star",
  },
  {
    year: "2011",
    title: "Первая работа в IT",
    description:
      "Начинал системным администратором. Настраивал рабочие места и сети. В 2014 году перешёл в MAYKOR, где обслуживал инфраструктуру банков, торговых сетей и операторов связи.",
    icon: "star",
  },
];
