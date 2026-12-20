import {
  Bot,
  Brain,
  Code2,
  Database,
  Gamepad2,
  GitBranch,
  Globe,
  Smartphone,
  Wrench,
} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {ScrollReveal} from './ScrollReveal';

const SKILL_ICONS = [
  Brain,
  Code2,
  Globe,
  Smartphone,
  Gamepad2,
  Wrench,
  Bot,
  Database,
  GitBranch,
];

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            02 / Technical Skills
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
            Tools, models &amp; technologies I build with
          </h2>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROFILE.skillGroups.map((group, idx) => {
            const Icon = SKILL_ICONS[idx % SKILL_ICONS.length];
            return (
              <ScrollReveal key={group.name} delayMs={(idx % 3) * 50}>
                <div className="flex h-full flex-col rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 transition-colors hover:border-[#0D9488]/45 dark:border-white/[0.09] dark:bg-[#121A2B] dark:hover:border-[#2DD4BF]/45">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0D9488]/12 text-[#0D9488] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {group.name}
                    </h3>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#0F172A]/62 dark:text-[#94A3B8]">
                    {group.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded border border-[#0F172A]/10 bg-[#FAF7F2] px-2.5 py-1 font-mono text-[11px] text-[#0F172A]/85 transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#0D9488]/60 dark:border-white/10 dark:bg-[#0B111E] dark:text-[#CBD5E1] dark:hover:border-[#2DD4BF]/60"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function EducationSection() {
  return (
    <section
      id="education"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            05 / Education
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
            Academic timeline
          </h2>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PROFILE.education.map((edu, index) => (
            <ScrollReveal key={edu.title} delayMs={index * 60}>
              <article className="flex h-full flex-col rounded-xl border border-[#0F172A]/10 bg-white/75 p-6 dark:border-white/[0.09] dark:bg-[#121A2B]">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <span className="tabular-nums text-[#0F172A]/60 dark:text-[#94A3B8]">
                    {edu.period}
                  </span>
                  <span className="text-[#0D9488] dark:text-[#2DD4BF]">{edu.status}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {edu.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#6366F1] dark:text-[#818CF8]">
                  {edu.institution}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#0F172A]/75 dark:text-[#94A3B8]">
                  {edu.summary}
                </p>
                <p className="mt-auto pt-5 font-mono text-[11px] text-[#0F172A]/60 dark:text-[#94A3B8]">
                  {edu.highlights.join(' · ')}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
