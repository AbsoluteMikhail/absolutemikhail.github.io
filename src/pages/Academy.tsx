import type React from "react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Braces,
  BookOpen,
  Boxes,
  ChevronLeft,
  Code2,
  Compass,
  FileText,
  Gamepad2,
  GraduationCap,
  Layers,
  PlayCircle,
  Tag,
  Wrench,
} from "lucide-react";
import {
  recentAcademyCourses,
  academyTopics,
  countCourseLessons,
  getAcademyCoursesByTopic,
  getLessonAvailabilityLabel,
  getLessonStatus,
  groupLessonsByBlock,
  isLessonReady,
  sortAcademyCoursesByUpdated,
  type AcademyCourse,
  type AcademyLesson,
  type AcademyTopic,
} from "@/lib/academy";
import { MarkdownContent } from "@/components/academy/MarkdownContent";
import { SupportAuthor } from "@/components/academy/SupportAuthor";
import { YouTubeEmbed } from "@/components/academy/YouTubeEmbed";
import InstructorBadgeCard from "@/components/InstructorBadgeCard";
import InstructorBadgeNotice from "@/components/InstructorBadgeNotice";
import { cn } from "@/lib/utils";
import { AcademyNavigation } from "@/components/academy/AcademyNavigation";
import { Button } from "@/components/ui/button";
import { academyContent, type AcademyContent } from "@/lib/academyContent";
import { getAcademyRoute } from "@/lib/academyRoutes";
import { slugify } from "@/lib/academyMarkdown";
import { trailingPath } from "@/constants/routeMetadata.js";
import { publicImageSize } from "@/lib/publicImageMeta";
import LegalLinks from "@/components/LegalLinks";
import ScrollToTop from "@/components/ScrollToTop";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getCourseProgress, useAcademyProgress } from "@/lib/academyProgress";
import { ProgressLabel, SavedReadingProgress } from "@/components/academy/SavedReadingProgress";

const academyContainerClassName = "mx-auto w-full max-w-[1240px] px-6";
const readingTitleClassName = "mb-4 scroll-mt-24 font-display text-[clamp(1.875rem,8vw,2.25rem)] font-bold leading-tight hyphens-auto [overflow-wrap:anywhere] md:text-5xl";
const readingLayoutClassName = cn(academyContainerClassName, "grid gap-6 py-8 lg:grid-cols-[320px_minmax(0,760px)] lg:gap-12 lg:py-10 xl:grid-cols-[384px_minmax(0,760px)]");

const AcademyShell = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-background pt-16 text-foreground">
    <header className="fixed left-0 top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-xl">
      <div className={cn(academyContainerClassName, "flex h-16 items-center justify-between gap-6")}>
        <Link
          className="academy-brand-link"
          to="/academy/"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-display text-sm font-bold uppercase tracking-widest">
              Academy
            </span>
            <span className="block text-[11px] text-muted-foreground">Absolute Mikhail</span>
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <nav className="hidden items-center gap-4 xl:flex" aria-label="Направления Academy">
            {academyTopics.map((topic) => (
              <Link
                className="text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
                key={topic.slug}
                to={trailingPath(`/academy/topics/${topic.slug}`)}
              >
                {topic.title}
              </Link>
            ))}
          </nav>

          <ThemeToggle />

          <Link
            className="inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-primary sm:gap-2 sm:text-sm"
            to="/"
          >
            <ChevronLeft className="h-4 w-4" />
            На сайт
          </Link>
        </div>
      </div>
    </header>

    {children}
    <footer className="border-t border-border px-6 py-6">
      <InstructorBadgeNotice className="mx-auto mb-6 max-w-4xl" />
      <p className="mb-3 text-center text-sm leading-6 text-muted-foreground">
        Мой учебный код можно свободно использовать в своих проектах. Упоминание автора — по желанию.
        {" "}<a className="underline underline-offset-4" href="/terms/?from=academy#educational-code">Условия и лицензия 0BSD</a>
      </p>
      <LegalLinks />
    </footer>
  </div>
);

const formatLessonCount = (count: number) => {
  if (count % 10 === 1 && count % 100 !== 11) return `${count} урок`;
  if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) {
    return `${count} урока`;
  }
  return `${count} уроков`;
};

const hasOnlyLessonPlans = (course: AcademyCourse) =>
  course.lessons.length > 0 && course.lessons.every((lesson) => getLessonStatus(lesson) === "Программа занятия");

const CourseMeta = ({ course }: { course: AcademyCourse }) => {
  const { planned, available } = countCourseLessons(course);
  const plansOnly = hasOnlyLessonPlans(course);
  const showSplitCounts = !plansOnly && available !== planned;

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-lg border border-border bg-card/40 p-4">
        <BookOpen className="mb-3 h-5 w-5 text-primary" />
        {showSplitCounts ? (
          <>
            <p className="text-2xl font-display font-bold">{available} / {planned}</p>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              доступно / в каталоге
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-display font-bold">{planned || 1}</p>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {plansOnly ? "занятий в программе" : planned ? formatLessonCount(planned).replace(/^\d+\s/, "") : "материал"}
            </p>
          </>
        )}
      </div>
      <div className="rounded-lg border border-border bg-card/40 p-4">
        <Boxes className="mb-3 h-5 w-5 text-accent" />
        <p className="text-lg font-display font-bold">{course.project || course.format}</p>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          {course.project ? "сквозной проект" : "формат"}
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card/40 p-4">
        <Compass className="academy-status-icon mb-3 h-5 w-5" />
        <p className="text-lg font-display font-bold">{course.status || "В работе"}</p>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">статус курса</p>
      </div>
    </div>
  );
};

const TopicIcon = ({ slug, className = "h-5 w-5" }: { slug: string; className?: string }) => {
  if (slug === "cpp") return <Braces className={className} />;
  if (slug === "unreal-engine") return <Gamepad2 className={className} />;
  if (slug === "ai") return <BrainCircuit className={className} />;
  if (slug === "tools") return <Wrench className={className} />;
  return <Code2 className={className} />;
};

const formatMaterialCount = (count: number) => {
  if (count % 10 === 1 && count % 100 !== 11) return `${count} материал`;
  if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) {
    return `${count} материала`;
  }
  return `${count} материалов`;
};

const AcademyCover = ({
  alt,
  className = "",
  loading = "lazy",
  sizes = "(min-width: 1024px) 760px, calc(100vw - 3rem)",
  src,
}: {
  alt?: string;
  className?: string;
  loading?: "eager" | "lazy";
  sizes?: string;
  src?: string;
}) => {
  if (!src) return null;
  const image = publicImageSize(src);

  return (
    <div className={`overflow-hidden bg-secondary/30 ${className}`}>
      <img
        alt={alt || "Обложка материала"}
        className="h-full w-full object-cover"
        decoding="async"
        loading={loading}
        sizes={"srcSet" in image ? sizes : undefined}
        src={src}
        {...image}
      />
    </div>
  );
};

const TopicCard = ({ topic }: { topic: AcademyTopic }) => {
  const materialCount = getAcademyCoursesByTopic(topic.slug).length;

  return (
    <Link
      className="academy-topic-card group flex min-h-56 flex-col rounded-lg border border-border bg-card/45 p-5"
      to={trailingPath(`/academy/topics/${topic.slug}`)}
    >
      <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <TopicIcon slug={topic.slug} />
      </div>
      <h2 className="mb-3 font-display text-2xl font-bold transition-colors group-hover:text-primary">
        {topic.title}
      </h2>
      <p className="text-sm leading-6 text-muted-foreground">{topic.description}</p>
      <p className="mt-auto pt-6 text-xs font-bold uppercase tracking-[0.18em] text-primary">
        {formatMaterialCount(materialCount)}
      </p>
    </Link>
  );
};

const updatedDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const CourseCard = ({ course }: { course: AcademyCourse }) => {
  const progress = getCourseProgress(course, useAcademyProgress());
  return (
  <Link
    data-cursor="read"
    className={cn(
      "group grid items-start gap-5 rounded-lg border border-border bg-card/35 p-5 transition-colors hover:border-primary/45 hover:bg-card/60 md:gap-8 md:p-6",
      course.cover && "md:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]",
    )}
    to={trailingPath(progress.href)}
  >
    <AcademyCover alt={course.coverAlt} className="aspect-video rounded-md" sizes="(min-width: 1280px) 300px, (min-width: 768px) 240px, calc(100vw - 3rem)" src={course.cover} />

    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        <span className="font-semibold uppercase tracking-widest text-primary">
          {course.format}
        </span>
        {course.updated ? (
          <time className="text-muted-foreground" dateTime={course.updated}>
            Обновлено {updatedDateFormatter.format(new Date(`${course.updated}T00:00:00Z`))}
          </time>
        ) : null}
      </div>

      <h3 className="mb-3 font-display text-xl font-bold leading-snug transition-colors group-hover:text-primary xl:text-2xl">
        {course.title}
      </h3>
      <p className="mb-5 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base md:leading-7">{course.description}</p>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5" />
          {(() => {
            const { planned, available } = countCourseLessons(course);
            if (!planned) return "материалы";
            if (hasOnlyLessonPlans(course)) return `В программе ${formatLessonCount(planned)}`;
            if (available !== planned) {
              return `${available} доступно · ${formatLessonCount(planned)} в каталоге`;
            }
            return formatLessonCount(planned);
          })()}
        </span>
        {course.status ? (
          <span className="inline-flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" />
            {course.status}
          </span>
        ) : null}
        {course.tags.map((tag) => (
          <span className="inline-flex items-center gap-1.5" key={tag}>
            <Tag className="h-3.5 w-3.5" />
            {tag}
          </span>
        ))}
      </div>
      {progress.started && <>
        <ProgressLabel percent={progress.percent} />
        {progress.percent < 100 && <span className="mt-3 inline-flex items-center gap-2 text-sm text-accent">Продолжить чтение <ArrowRight aria-hidden="true" className="h-4 w-4" /></span>}
      </>}
    </div>
  </Link>
  );
};

const AcademyHome = () => (
  <AcademyShell>
    <main className={cn(academyContainerClassName, "py-10 lg:py-14")}>
      <section className="mb-12 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_460px]">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-primary">База знаний</p>
          <h1 className="mb-6 font-display text-4xl font-bold leading-tight md:text-6xl">
            Absolute Academy
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            <span className="block">Практические материалы о разработке, Unreal Engine, C++,</span>
            <span className="block">нейросетях и инструментах.</span>
          </p>
          <blockquote className="mt-8 max-w-2xl rounded-lg border-l-4 border-primary bg-card/45 px-5 py-4">
            <p className="text-xl font-display font-bold leading-8">
              "Нормально делай, нормально будет!"
            </p>
            <footer className="mt-3 text-sm text-muted-foreground">Абсолютный Михаил</footer>
          </blockquote>
        </div>

        <InstructorBadgeCard className="w-full max-w-[460px] justify-self-start lg:justify-self-end" />
      </section>

      <section aria-labelledby="academy-topics" className="mb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-primary">О чём</p>
            <h2 className="font-display text-3xl font-bold" id="academy-topics">Направления</h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {academyTopics.map((topic) => (
            <TopicCard key={topic.slug} topic={topic} />
          ))}
        </div>
      </section>

      <section aria-labelledby="academy-materials">
        <div className="mb-6">
          <h2 className="scroll-mt-24 font-display text-3xl font-bold" id="academy-materials">Свежее</h2>
          <p className="mt-3 text-sm text-muted-foreground">Курсы, разборы и подборки — сначала недавно обновлённые.</p>
        </div>
        <div className="grid gap-4">
          {recentAcademyCourses.map((course) => (
            <CourseCard course={course} key={course.slug} />
          ))}
        </div>
      </section>
    </main>
  </AcademyShell>
);

const TopicPage = ({ topic }: { topic: AcademyTopic }) => {
  const courses = sortAcademyCoursesByUpdated(getAcademyCoursesByTopic(topic.slug));
  const starters = topic.starters?.filter(item => {
    const course = courses.find(candidate => candidate.slug === item.course);
    const lesson = course?.lessons.find(candidate => candidate.slug === item.lesson);
    return course && lesson && isLessonReady(course, lesson);
  });

  return (
    <AcademyShell>
      <main className={cn(academyContainerClassName, "py-10 lg:py-14")}>
        <Link
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          to="/academy/"
        >
          <ArrowLeft className="h-4 w-4" />
          Все направления
        </Link>

        <section className="mb-12 max-w-3xl">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
            <TopicIcon className="h-7 w-7" slug={topic.slug} />
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-primary">Направление</p>
          <h1 className="mb-5 font-display text-4xl font-bold leading-tight md:text-6xl">{topic.title}</h1>
          <p className="text-lg leading-8 text-muted-foreground">{topic.description}</p>
          {topic.introduction && <p className="mt-5 border-l-2 border-primary pl-5 leading-7 text-muted-foreground">{topic.introduction}</p>}
        </section>

        {starters && starters.length > 0 && (
          <section aria-labelledby="topic-start" className="mb-12">
            <h2 className="mb-4 font-display text-2xl font-bold" id="topic-start">С чего начать</h2>
            <ul className="max-w-3xl divide-y divide-border border-y border-border">
              {starters.map(({ course, lesson, label }) => (
                <li key={`${course}/${lesson}`}>
                  <Link className="group flex items-center justify-between gap-4 py-3 font-medium hover:text-primary" to={`/academy/${course}/${lesson}/`}>
                    {label}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-accent group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="topic-materials">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold" id="topic-materials">Материалы</h2>
            <span className="text-sm text-muted-foreground">{formatMaterialCount(courses.length)}</span>
          </div>

          {courses.length ? (
            <div className="grid gap-4">
              {courses.map((course) => (
                <CourseCard course={course} key={course.slug} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-card/25 px-6 py-12">
              <p className="mb-2 font-display text-xl font-bold">Раздел готов к новым материалам</p>
              <p className="max-w-2xl leading-7 text-muted-foreground">{topic.emptyState}</p>
            </div>
          )}
        </section>
      </main>
    </AcademyShell>
  );
};

const CoursePage = ({ course, content }: { course: AcademyCourse; content: AcademyContent }) => (
  <AcademyShell>
    <main className={readingLayoutClassName}>
      <AcademyNavigation course={course} headings={content.headings} />

      <article data-academy-reading className="min-w-0">
        <AcademyCover
          alt={course.coverAlt}
          className="mb-6 aspect-video rounded-lg border border-border"
          loading="eager"
          src={course.cover}
        />
        <div className="mb-8 rounded-lg border border-border bg-card/30 p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-primary">{course.format}</p>
          <h1 id={slugify(course.title)} tabIndex={-1} className={readingTitleClassName}>{course.title}</h1>
          <p className="text-lg leading-8 text-muted-foreground">{course.description}</p>
        </div>

        <CourseMeta course={course} />

        <MarkdownContent className="mt-10" content={content.body} />

        {(!course.lessons.length || course.lessons.some((lesson) => isLessonReady(course, lesson))) && <SupportAuthor />}

        {course.lessons.length ? (
          <section className="mt-14">
            <h2 className="mb-6 font-display text-2xl font-bold">Уроки курса</h2>
            <div className="space-y-8">
              {groupLessonsByBlock(course.lessons).map((block) => (
                <div key={block.title}>
                  <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">
                    {block.title}
                  </p>
                  <div className="grid gap-3">
                    {block.lessons.map((lesson) => (
                      <Link
                        data-cursor="read"
                        className="group rounded-lg border border-border bg-card/35 p-4 transition-colors hover:border-primary/45 hover:bg-card/60"
                        key={lesson.slug}
                        to={trailingPath(`/academy/${course.slug}/${lesson.slug}`)}
                      >
                        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-primary">
                          {lesson.meta.youtube ? <PlayCircle className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                          Урок {lesson.order}
                          <span className="text-muted-foreground">· {getLessonAvailabilityLabel(course, lesson)}</span>
                        </div>
                        <h3 className="mb-2 font-display text-xl font-bold transition-colors group-hover:text-primary">
                          {lesson.meta.title}
                        </h3>
                        <p className="text-sm leading-6 text-muted-foreground">{lesson.meta.description}</p>
                        <SavedReadingProgress path={`/academy/${course.slug}/${lesson.slug}`} />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </main>
  </AcademyShell>
);

const LessonPager = ({
  course,
  lesson,
}: {
  course: AcademyCourse;
  lesson: AcademyLesson;
}) => {
  const lessonIndex = course.lessons.findIndex((item) => item.slug === lesson.slug);
  const previousLesson = lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null;
  const nextLesson = lessonIndex < course.lessons.length - 1 ? course.lessons[lessonIndex + 1] : null;

  return (
    <nav className="mt-14 grid gap-3 border-t border-border pt-8 md:grid-cols-2">
      {previousLesson ? (
        <Link
          data-cursor="read"
          className="rounded-lg border border-border bg-card/35 p-4 transition-colors hover:border-primary/45 hover:bg-card/60"
          to={trailingPath(`/academy/${course.slug}/${previousLesson.slug}`)}
        >
          <span className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
            Предыдущий урок
          </span>
          <span className="font-display font-bold">{previousLesson.meta.title}</span>
        </Link>
      ) : (
        <span />
      )}

      {nextLesson ? (
        <Link
          data-cursor="read"
          className="rounded-lg border border-border bg-card/35 p-4 text-right transition-colors hover:border-primary/45 hover:bg-card/60"
          to={trailingPath(`/academy/${course.slug}/${nextLesson.slug}`)}
        >
          <span className="mb-2 flex items-center justify-end gap-2 text-xs uppercase tracking-widest text-muted-foreground">
            Следующий урок
            <ArrowRight className="h-4 w-4" />
          </span>
          <span className="font-display font-bold">{nextLesson.meta.title}</span>
        </Link>
      ) : null}
    </nav>
  );
};

const LessonPage = ({ course, lesson, content }: { course: AcademyCourse; lesson: AcademyLesson; content: AcademyContent }) => (
  <AcademyShell>
    <main className={readingLayoutClassName}>
      <AcademyNavigation activeLessonSlug={lesson.slug} course={course} headings={content.headings} />

      <article data-academy-reading className="min-w-0">
        <AcademyCover
          alt={lesson.coverAlt}
          className="mb-6 aspect-video rounded-lg border border-border"
          src={lesson.cover}
        />
        <div className="mb-8 rounded-lg border border-border bg-card/30 p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs text-primary">
              {lesson.meta.youtube ? <PlayCircle className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
              {getLessonAvailabilityLabel(course, lesson)}
            </span>
            {lesson.meta.youtube ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground">
                С видео
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground">
              <Layers className="h-3.5 w-3.5" />
              {lesson.meta.block}
            </span>
            {course.status ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground">
                Курс: {course.status}
              </span>
            ) : null}
          </div>
          <h1 id={slugify(lesson.meta.title)} tabIndex={-1} className={readingTitleClassName}>{lesson.meta.title}</h1>
          <p className="text-lg leading-8 text-muted-foreground">{lesson.meta.description}</p>
        </div>

        <div className="mb-8 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card/35 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <AlertIcon />
              Главная боль
            </p>
            <p className="leading-7">{lesson.meta.pain}</p>
          </div>
          <div className="rounded-lg border border-border bg-card/35 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <FileText className="h-4 w-4 text-primary" />
              Главная мысль
            </p>
            <p className="leading-7">{lesson.meta.mainIdea}</p>
          </div>
        </div>

        {lesson.meta.youtube ? (
          <div className="mb-10">
            {lesson.meta.videoIntro ? (
              <p className="mb-4 rounded-lg border border-primary/25 bg-primary/10 px-4 py-3 leading-7 text-muted-foreground">
                {lesson.meta.videoIntro}
              </p>
            ) : null}
            <YouTubeEmbed title={lesson.meta.title} url={lesson.meta.youtube} />
          </div>
        ) : null}

        <MarkdownContent content={content.body} />
        {isLessonReady(course, lesson) && <SupportAuthor />}
        <LessonPager course={course} lesson={lesson} />
      </article>
    </main>
  </AcademyShell>
);

const AlertIcon = () => <span className="academy-alert-dot" />;

const AcademyNotFound = () => (
  <AcademyShell>
    <main className={cn(academyContainerClassName, "flex min-h-[70vh] items-center py-16")}>
      <div>
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-primary">Academy 404</p>
        <h1 className="mb-4 font-display text-4xl font-bold">Материал не найден</h1>
        <p className="mb-8 max-w-xl text-muted-foreground">
          Такого курса или урока пока нет. Проверь адрес или вернись на главную Academy.
        </p>
        <Link className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground" to="/academy/">
          <ArrowLeft className="h-4 w-4" />
          В Academy
        </Link>
      </div>
    </main>
  </AcademyShell>
);

const AcademyDocumentPage = ({ course, lesson }: { course: AcademyCourse; lesson?: AcademyLesson }) => {
  const material = lesson || course;
  const { hash, pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const [content, setContent] = useState(() => academyContent.peek(material.path));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    academyContent.load(material.path).then(
      (loaded) => { if (active) setContent(loaded); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [material.path, attempt]);

  if (content) return (
    <>
      {lesson ? <LessonPage course={course} lesson={lesson} content={content} /> : <CoursePage course={course} content={content} />}
      <ScrollToTop
        className="academy-scroll-top bottom-4 right-4 z-30 bg-background p-3 hover:bg-secondary sm:bottom-6 sm:right-6"
        label="Наверх"
        onScrollToTop={() => {
          document.getElementById(slugify(lesson?.meta.title ?? course.title))?.focus({ preventScroll: true });
          if (hash) navigate({ pathname, search }, { replace: true, state });
        }}
      />
    </>
  );
  return <AcademyShell>
    <main className={cn(academyContainerClassName, "py-12")}>
      <h1 className="mb-6 font-display text-2xl font-bold">{material.meta.title}</h1>
      {failed ? <div role="alert">
        <p className="mb-5 text-muted-foreground">Не удалось загрузить материал. Попробуйте ещё раз.</p>
        <Button onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>Повторить загрузку</Button>
      </div> : <p role="status" className="text-muted-foreground">Загрузка материала…</p>}
    </main>
  </AcademyShell>;
};

const Academy = () => {
  const { pathname } = useLocation();
  const route = getAcademyRoute(pathname);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (route.type === "home") return <AcademyHome />;
  if (route.type === "topic") return <TopicPage topic={route.topic} />;
  if (route.type === "course") return <AcademyDocumentPage key={route.course.path} course={route.course} />;
  if (route.type === "lesson") return <AcademyDocumentPage key={route.lesson.path} course={route.course} lesson={route.lesson} />;
  return <AcademyNotFound />;
};

export default Academy;
