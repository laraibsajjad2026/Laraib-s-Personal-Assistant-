import {
  Award,
  BookOpen,
  Heart,
  Lightbulb,
  Palette,
  Puzzle,
  Ribbon,
  Trophy,
  Users,
} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {AnimatedCounter} from './AnimatedCounter';
import {ScrollReveal} from './ScrollReveal';

const INTEREST_ICONS = [BookOpen, Heart, Lightbulb, Puzzle, Palette];

export function AwardsSection() {
  return (
    <section
      id="awards"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            06 / Certifications &amp; Awards
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
            Milestones &amp; recognition
          </h2>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#0F172A]/10 bg-[#0F172A]/10 lg:grid-cols-4 dark:border-white/[0.09] dark:bg-white/[0.09]">
          {PROFILE.achievementStats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white/80 px-5 py-6 dark:bg-[#121A2B]"
            >
              <p className="text-3xl font-semibold text-[#0D9488] sm:text-4xl dark:text-[#2DD4BF]">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F172A]/62 dark:text-[#94A3B8]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <ScrollReveal>
            <div className="flex h-full flex-col rounded-xl border border-[#0F172A]/10 bg-white/75 p-6 dark:border-white/[0.09] dark:bg-[#121A2B]">
              <div className="flex items-center gap-3 border-b border-[#0F172A]/10 pb-4 dark:border-white/[0.08]">
                <Ribbon className="h-4 w-4 text-[#0D9488] dark:text-[#2DD4BF]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Certifications
                </h3>
              </div>
              <ul className="mt-5 space-y-4">
                {PROFILE.certifications.map((cert) => (
                  <li key={cert.title} className="flex items-start justify-between gap-4">
                    <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      {cert.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[#0F172A]/55 dark:text-[#94A3B8]">
                      {cert.meta}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={60}>
            <div className="flex h-full flex-col rounded-xl border border-[#0F172A]/10 bg-white/75 p-6 dark:border-white/[0.09] dark:bg-[#121A2B]">
              <div className="flex items-center gap-3 border-b border-[#0F172A]/10 pb-4 dark:border-white/[0.08]">
                <Trophy className="h-4 w-4 text-[#6366F1] dark:text-[#818CF8]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Awards
                </h3>
              </div>
              <ul className="mt-5 space-y-3.5">
                {PROFILE.awards.map((award) => (
                  <li key={award.title} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                    <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      {award.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[#0F172A]/55 dark:text-[#94A3B8]">
                      {award.meta}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export function LeadershipSection() {
  return (
    <section
      id="strengths"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            07 / Leadership &amp; Activities
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
            Communities, events &amp; interests
          </h2>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PROFILE.leadership.map((item, idx) => (
            <ScrollReveal key={`${item.role}-${item.org}`} delayMs={(idx % 2) * 50}>
              <div className="flex h-full items-start gap-3.5 rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 dark:border-white/[0.09] dark:bg-[#121A2B]">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#6366F1]/12 text-[#6366F1] dark:bg-[#818CF8]/15 dark:text-[#818CF8]">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#0F172A]/70 dark:text-[#94A3B8]">
                    {item.org}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delayMs={80}>
          <div className="mt-8 flex flex-col gap-4 rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.09] dark:bg-[#121A2B]">
            <div className="flex items-center gap-2.5">
              <Award className="h-4 w-4 text-[#D95443] dark:text-[#F97362]" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F172A]/75 dark:text-[#CBD5E1]">
                Interests
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFILE.interests.map((interest, idx) => {
                const Icon = INTEREST_ICONS[idx % INTEREST_ICONS.length];
                return (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-1.5 rounded border border-[#0F172A]/10 bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:border-white/10 dark:bg-[#0B111E] dark:text-[#CBD5E1]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#0D9488] dark:text-[#2DD4BF]" aria-hidden="true" />
                    {interest}
                  </span>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
