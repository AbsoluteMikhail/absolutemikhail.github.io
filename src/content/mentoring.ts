export type MentoringFormat = "consultation" | "project" | "architecture";

export interface MentoringPackage {
  id: MentoringFormat;
  title: string;
  price: string;
  duration: string;
  preparation: string;
  result: string;
  description: string;
  exampleTask: string;
  features: string[];
  buttonText: string;
  telegramMessage: string;
  recommended: boolean;
}

export const mentoringPackages: MentoringPackage[] = [
  {
    id: "consultation",
    title: "Консультация",
    price: "2 000 ₽",
    duration: "60 минут созвона",
    description: "Если нужен совет по разработке, учёбе или поиску первой работы в геймдеве.",
    preparation: "Пришлите цель встречи и до трёх вопросов.",
    result: "Ответы на ваши вопросы и список следующих шагов.",
    features: [
      "Разберём сложную тему в Unreal Engine, C++ или Blueprint.",
      "Обсудим, как реализовать вашу игровую идею.",
      "Посмотрим портфолио или разберём вопросы с собеседования.",
    ],
    exampleTask: "«Уже год работаю с Blueprint. С чего начать переход на C++?»",
    buttonText: "Записаться на консультацию",
    telegramMessage: "Привет! Хочу записаться на консультацию по Unreal Engine.",
    recommended: false,
  },
  {
    id: "project",
    title: "Разбор проекта",
    price: "5 000 ₽",
    duration: "60 минут созвона + до 1 часа аудита",
    description: "Если вы уже делаете игру и застряли на конкретной задаче в своём проекте.",
    preparation: "Пришлите код, Blueprint-графы или нужную часть проекта. Я заранее изучу их и отмечу проблемные места.",
    result: "Запись встречи, конспект и план правок в порядке приоритета.",
    features: [
      "Посмотрим, как устроена проблемная часть игры.",
      "Разберём код и Blueprint-графы, найдём лишние зависимости.",
      "Решим, что стоит переписать, что оптимизировать, а что оставить как есть.",
    ],
    exampleTask: "«Каждая новая механика ломает предыдущую. Как навести порядок, не переписывая всю игру?»",
    buttonText: "Разобрать мой проект",
    telegramMessage: "Привет! Хочу записаться на разбор проекта.",
    recommended: true,
  },
  {
    id: "architecture",
    title: "Архитектурная сессия",
    price: "10 000 ₽",
    duration: "60 минут созвона + до 2 часов аудита",
    description: "Для разработчиков и команд, которым предстоит выбрать архитектуру игровой системы.",
    preparation: "Опишите задачу и ограничения проекта. Если есть схема, приложите её. Я заранее изучу материалы и подготовлю варианты решения.",
    result: "Запись встречи, схема системы, обоснование решения и карта рисков.",
    features: [
      "Определим, за что отвечает каждая часть системы и как они связаны.",
      "Сравним варианты по сложности разработки и затратам на поддержку.",
      "Учтём планы на сетевую игру и расширение системы. По задаче разберём GAS, Gameplay Framework, Mass или плагины.",
    ],
    exampleTask: "«Делаем кооперативную RPG. Как спроектировать способности, чтобы потом добавлять новые классы героев?»",
    buttonText: "Обсудить архитектуру",
    telegramMessage: "Привет! Хочу записаться на архитектурную сессию.",
    recommended: false,
  },
];

export const mentoringHelpMessage = "Привет! Хочу обсудить задачу и понять, какой формат встречи подойдёт.";
