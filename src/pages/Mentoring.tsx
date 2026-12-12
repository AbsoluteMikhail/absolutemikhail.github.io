import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ScrollToTop from "@/components/ScrollToTop";
import FAQSection from "@/components/FAQSection";
import MentoringSection from "@/components/MentoringSection";
import { ContactMessenger } from "@/components/ContactMessenger";
import { IconButton } from "@/components/ui/icon-button";
import { SectionTitle } from "@/components/ui/section-title";
import { SectionBadge } from "@/components/ui/section-badge";
import { buttonStyles } from "@/components/ui/button";
import { mentoredProjects } from "@/constants/mentoredProjects";
import { instructorCredentialUrl } from "@/constants/instructorBadge";
import { mentoringHelpMessage } from "@/content/mentoring";
import { menteeReviews } from "@/content/reviews";
import { profileExperience } from "@/content/proof";
import portrait from "@/assets/hero-photo.webp";
import summit from "@/assets/mentoring-summit.webp";

const studentGames = mentoredProjects.filter(({ slug }) => ["silent-observer", "relsu", "any-world"].includes(slug));

const DiscussTask = () => (
  <ContactMessenger analyticsPlacement="mentoring_help" message={mentoringHelpMessage} className="mentor-cta">
    Обсудить задачу <ArrowUpRight aria-hidden="true" size={19} />
  </ContactMessenger>
);

const MentoringHero = () => (
  <header className="mentor-hero">
    <img alt="" width="2560" height="1328" src={summit} className="mentor-summit" {...{ fetchpriority: "high" }} />
    <div className="container relative mx-auto px-6">
      <Link to="/mikhail/" className="mentor-author">
        <img src={portrait} width="52" height="52" alt="" />
        <span><strong>Михаил Ефремов</strong>Senior Gameplay Programmer</span>
      </Link>
      <h1>Менторинг по <span>Unreal Engine</span></h1>
      <p className="mentor-lead">Помогу найти ошибку в Blueprint, перейти на C++ или спроектировать игровую систему. Разберём вашу задачу вместе на созвоне.</p>
      <div className="mentor-actions">
        <DiscussTask />
        <a href="#mentoring" className={buttonStyles({ variant: "text", size: "none", className: "mentor-prices" })}>
          Форматы и цены <ArrowDown aria-hidden="true" size={17} />
        </a>
      </div>
    </div>
  </header>
);

const Experience = () => (
  <div className="border-y border-border bg-card/40">
    <div className="mentor-facts container mx-auto px-6">
      <p><strong>{profileExperience.unrealYears} лет</strong>с Unreal Engine</p>
      <p><strong>{profileExperience.commercialYears}+ лет</strong>в коммерческой разработке</p>
      <a href={instructorCredentialUrl} rel="noopener noreferrer" target="_blank">
        <span>Unreal Authorized Instructor</span>Проверить статус <ArrowUpRight aria-hidden="true" size={16} />
      </a>
    </div>
  </div>
);

const StudentGames = () => (
  <section id="student-games" className="exhibition-section scroll-mt-14 border-t border-border">
    <div className="container mx-auto grid items-center gap-9 px-6 lg:grid-cols-[1fr_2fr] lg:gap-12">
      <div>
        <SectionBadge>Практика</SectionBadge>
        <SectionTitle>Игры моих подопечных</SectionTitle>
        <p className="mb-5 mt-5 max-w-lg leading-7 text-muted-foreground">
          Эти игры сделали команды, которым я помогал с архитектурой, техническими вопросами и сборкой проекта.
        </p>
        <Link className="exhibition-link" to="/projects/#mentored">Все проекты подопечных <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {studentGames.map(game => (
          <a className="group grid min-w-0 grid-cols-[30%_1fr] items-center gap-5 sm:block" key={game.slug} href={game.url} target="_blank" rel="noopener noreferrer">
            <div className="overflow-hidden rounded-lg bg-card">
              <img src={game.cover} alt="" width="300" height="450" loading="lazy"
                className="h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <div>
              <h3 className="mb-1 flex items-center justify-between gap-2 font-display text-base font-bold group-hover:text-primary sm:mt-5 xl:text-xl">
                {game.title}<ArrowUpRight aria-hidden="true" className="shrink-0" size={20} />
              </h3>
              <p className="text-sm text-muted-foreground">{game.contribution}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  </section>
);

const StudentVoices = () => {
  const [index, setIndex] = useState(0);
  const review = menteeReviews[index];
  const move = (delta: number) => setIndex(current => (current + delta + menteeReviews.length) % menteeReviews.length);
  return (
    <section id="mentee-reviews" className="mentor-voices exhibition-section scroll-mt-14 border-y border-border">
      <div className="container mx-auto grid gap-8 px-6 lg:grid-cols-[1fr_2fr]">
        <div>
          <SectionBadge>Отзывы учеников</SectionBadge>
          <SectionTitle size="compact">После занятий</SectionTitle>
          <Link className="exhibition-link mt-2" to="/mikhail/#mentee-reviews">Читать целиком <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div>
          <div aria-live="polite" aria-atomic="true">
            <Quote className="mb-5 text-accent" aria-hidden="true" size={36} />
            <blockquote className="text-xl font-medium leading-snug tracking-tight md:text-3xl md:leading-snug">{review.paragraphs[1] ?? review.paragraphs[0]}</blockquote>
            <p className="mt-6 font-display text-sm font-bold">{review.name}</p>
          </div>
          <div className="mt-7 flex items-center gap-4">
            <IconButton variant="outline" aria-label="Предыдущий отзыв" onClick={() => move(-1)}><ArrowLeft size={18} /></IconButton>
            <span className="font-display text-xs tabular-nums">{index + 1} / {menteeReviews.length}</span>
            <IconButton variant="outline" aria-label="Следующий отзыв" onClick={() => move(1)}><ArrowRight size={18} /></IconButton>
          </div>
        </div>
      </div>
    </section>
  );
};

export default function Mentoring() {
  return (
    <div className="mentor-page">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-[76px] outline-none">
        <MentoringHero />
        <Experience />
        <MentoringSection />
        <StudentGames />
        <StudentVoices />
        <FAQSection />
        <section className="mentor-outro">
          <div className="container relative mx-auto px-6">
            <SectionTitle>На чём вы застряли?</SectionTitle>
            <p className="mb-7 mt-4 max-w-md text-base leading-7 text-white/80">Напишите, что хотите сделать и что уже пробовали. Подскажу, с чего начать и нужна ли встреча.</p>
            <DiscussTask />
          </div>
        </section>
      </main>
      <SiteFooter projectsPage />
      <ScrollToTop label="Наверх" className="bottom-4 right-3 p-3" />
    </div>
  );
}
