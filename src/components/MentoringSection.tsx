import { useEffect, useRef } from "react";
import { trackAnalytics, type ContactPlacement } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { EntranceDiv } from "@/components/ui/entrance-motion";
import { SectionTitle } from "@/components/ui/section-title";
import { SectionBadge } from "@/components/ui/section-badge";
import { ArrowDown, Check, MessageCircle, SearchCode, Network } from "lucide-react";
import { ContactMessenger } from "@/components/ContactMessenger";
import { mentoringButtonStyles } from "@/components/ui/button";
import { mentoringHelpMessage, mentoringPackages, type MentoringFormat } from "@/content/mentoring";

const packageIcons: Record<MentoringFormat, typeof MessageCircle> = {
  consultation: MessageCircle,
  project: SearchCode,
  architecture: Network,
};

const MentoringPrice = ({ price, placement }: { price: string; placement: ContactPlacement }) => {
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

  return <span ref={ref} className="whitespace-nowrap font-display text-3xl font-bold">{price}</span>;
};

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
          <SectionBadge>Unreal Authorized Instructor · 2026</SectionBadge>
          <SectionTitle className="mb-6">
            Менторинг по <span className="gradient-text">Unreal Engine</span>
          </SectionTitle>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground md:text-lg">
            Хотите перейти с Blueprint на C++, разобраться в чужом коде или выбрать архитектуру для своей игры?
            Помогу и начинающим разработчикам, и командам. На созвоне разберём вашу задачу и решим, как двигаться дальше.
          </p>
          <a href="#mentee-reviews" className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline">
            Отзывы учеников <ArrowDown aria-hidden="true" className="h-4 w-4" />
          </a>
        </EntranceDiv>

        <div className="grid gap-6 lg:grid-cols-3 lg:gap-y-0">
          {mentoringPackages.map((pkg, index) => {
            const Icon = packageIcons[pkg.id];
            const placement = `mentoring_${pkg.id}` as const;
            return (
              <EntranceDiv
                key={pkg.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={cn(
                  "flex flex-col rounded-xl border-t-2 p-6 lg:row-span-7 lg:grid lg:grid-rows-subgrid xl:p-7",
                  pkg.recommended
                    ? "border-primary bg-gradient-to-b from-primary/10 to-card/35"
                    : "border-border bg-card/30",
                )}
              >
                <div className="mb-5">
                  <div className="mb-4 flex items-center justify-between gap-2 text-primary">
                    <Icon aria-hidden="true" className="h-7 w-7" />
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

                <p className="mb-6 border-l-2 border-primary/40 pl-4 text-sm leading-6 text-foreground/90">
                  <span className="mb-1 block text-xs text-muted-foreground">Например</span>
                  {pkg.exampleTask}
                </p>

                <p className="border-t border-border/50 py-5 text-sm leading-6 text-muted-foreground">
                  <span className="block font-semibold text-foreground">До встречи</span>
                  {pkg.preparation}
                </p>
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
