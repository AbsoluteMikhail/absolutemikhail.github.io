import { useEffect, useRef } from "react";
import { trackAnalytics, type ContactPlacement } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { EntranceDiv } from "@/components/ui/entrance-motion";
import { SectionTitle } from "@/components/ui/section-title";
import { SectionBadge } from "@/components/ui/section-badge";
import { ArrowDown, ArrowRight, Check, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { ContactMessenger } from "@/components/ContactMessenger";
import { buttonStyles, mentoringButtonStyles } from "@/components/ui/button";
import { mentoringHelpMessage, mentoringPackages } from "@/content/mentoring";

const Layers = ({ count }: { count: number }) => (
  <svg aria-hidden="true" width="70" height="66" viewBox="0 0 70 66" fill="none" stroke="currentColor">
    {Array.from({ length: count }, (_, i) => (
      <g key={i} transform={`translate(0 ${-i * 12})`}>
        <path d="M3 42 35 26 67 42V49L35 65 3 49Z" fill="hsl(var(--card))" />
        <path d="M3 42 35 26 67 42 35 58Z" fill="currentColor" fillOpacity={i === count - 1 ? .35 : .15} />
        <path d="M3 42 35 58V65L3 49Z" fill="currentColor" fillOpacity=".55" />
        <path d="M19 34 51 50M19 50 51 34" strokeOpacity=".7" />
      </g>
    ))}
  </svg>
);

const MentoringPrice = ({ price, placement, compact }: { price: string; placement: ContactPlacement; compact?: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.intersectionRatio === 1)) return;
      observer.disconnect();
      trackAnalytics("mentoring_price_view", { placement });
    }, { threshold: 1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [placement]);

  return <span ref={ref} className={cn("whitespace-nowrap font-bold", compact ? "text-lg md:text-xl" : "font-display text-3xl")}>{price}</span>;
};

export const MentoringIntro = () => (
  <section id="mentoring" className="exhibition-section scroll-mt-20">
    <div className="container mx-auto grid items-center gap-10 px-6 lg:grid-cols-2 lg:gap-20">
      <div>
        <SectionBadge>Индивидуальные встречи</SectionBadge>
        <SectionTitle>Менторинг по <span className="gradient-text">Unreal Engine</span></SectionTitle>
        <p className="my-6 max-w-lg leading-7 text-muted-foreground">
          Хотите перейти с Blueprint на C++, разобраться в чужом коде или выбрать архитектуру для игры?
          На созвоне разберём вашу задачу и решим, как двигаться дальше.
        </p>
        <Link className={buttonStyles({ className: "px-5 text-xs" })} to="/mentoring/">
          Как проходит менторинг <ArrowRight aria-hidden="true" size={17} />
        </Link>
      </div>
      <div className="divide-y divide-border border-y border-border">
        {mentoringPackages.map(pkg => (
          <div className="flex items-center justify-between gap-3 py-5" key={pkg.id}>
            <div>
              <h3 className="font-semibold">{pkg.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{pkg.duration}</p>
            </div>
            <MentoringPrice compact price={pkg.price} placement={`mentoring_${pkg.id}`} />
          </div>
        ))}
      </div>
    </div>
  </section>
);

const MentoringSection = () => {
  return (
    <section id="mentoring" className="exhibition-section relative scroll-mt-20 overflow-hidden bg-background">
      {/* Background glow decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-accent/10 rounded-full blur-[100px]" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <EntranceDiv
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 max-w-4xl"
        >
          <SectionBadge>Работа со мной</SectionBadge>
          <SectionTitle>Форматы и цены</SectionTitle>
          <a href="#mentee-reviews" className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline">
            Отзывы учеников <ArrowDown aria-hidden="true" className="h-4 w-4" />
          </a>
        </EntranceDiv>

        <div className="grid gap-6 lg:grid-cols-3 lg:gap-y-0">
          {mentoringPackages.map((pkg, index) => {
            const placement = `mentoring_${pkg.id}` as const;
            return (
              <EntranceDiv
                key={pkg.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={cn(
                  "flex flex-col rounded-xl border p-6 lg:row-span-6 lg:grid lg:grid-rows-subgrid xl:p-7",
                  pkg.recommended
                    ? "border-primary bg-gradient-to-b from-primary/10 to-card/35"
                    : "border-border bg-card/70",
                )}
              >
                <div className="mb-5">
                  <div className="mb-6 flex items-center justify-between gap-2 text-primary">
                    <Layers count={index + 1} />
                    {pkg.recommended && (
                      <span className="font-display text-xs font-bold uppercase tracking-wider">Рекомендую</span>
                    )}
                  </div>
                  <h3 className="mb-3 font-display text-xl font-bold xl:text-2xl">{pkg.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{pkg.description}</p>
                </div>

                <div className="mb-4 flex flex-col items-start gap-2">
                  <MentoringPrice price={pkg.price} placement={placement} />
                  <span className="text-balance text-sm font-medium leading-6">{pkg.duration}</span>
                </div>

                <p className="mb-5 border-b border-border/50 pb-5 text-sm leading-6">
                  <span className="block font-semibold text-accent">После встречи</span>
                  {pkg.result}
                </p>

                <ul aria-label="Что разберём" className="space-y-3 mb-6">
                  {pkg.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm leading-6 text-muted-foreground"
                    >
                      <div className="w-4 h-5 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>

                <details className="group mb-5 border-y border-border/70 text-sm leading-6">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
                    <span>До встречи</span><ChevronDown size={16} aria-hidden="true" className="group-open:rotate-180" />
                  </summary>
                  <p className="pb-3 text-muted-foreground">{pkg.preparation}</p>
                  <p className="mb-5 border-l-2 border-primary/50 pl-3">{pkg.exampleTask}</p>
                </details>
                <ContactMessenger
                  analyticsPlacement={placement}
                  message={pkg.telegramMessage}
                  variant="unstyled"
                  className={mentoringButtonStyles(pkg.recommended)}
                >
                  {pkg.buttonText}
                </ContactMessenger>
              </EntranceDiv>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-5 border-t border-border pt-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h3 className="font-display text-xl font-bold">Не знаете, какой формат выбрать?</h3>
            <p className="mt-2 leading-7 text-muted-foreground">
              Опишите задачу в двух словах. Подскажу, какой формат подойдёт и нужна ли вам платная встреча.
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              В стоимость разбора проекта и архитектурной сессии входит подготовка по вашей задаче.
              Полный аудит проекта обсуждаем отдельно.
            </p>
          </div>
          <ContactMessenger analyticsPlacement="mentoring_help" message={mentoringHelpMessage} variant="outline" className="shrink-0 self-start lg:self-center">
            Обсудить задачу
          </ContactMessenger>
        </div>
      </div>
    </section>
  );
};

export default MentoringSection;
