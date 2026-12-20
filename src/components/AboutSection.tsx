import {Compass, Globe2, GraduationCap} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {ScrollReveal} from './ScrollReveal';

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            01 / Overview
          </p>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
                Creative and technically skilled BSCS student building practical AI products.
              </h2>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-[#0F172A]/78 dark:text-[#94A3B8]">
                {PROFILE.about.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 dark:border-white/[0.09] dark:bg-[#121A2B]">
                <div className="flex items-start gap-3.5">
                  <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#0D9488] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {PROFILE.about.focusCard.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]/74 dark:text-[#94A3B8]">
                      {PROFILE.about.focusCard.text}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 dark:border-white/[0.09] dark:bg-[#121A2B]">
                <div className="flex items-start gap-3.5">
                  <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#6366F1] dark:text-[#818CF8]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Current Focus
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]/74 dark:text-[#94A3B8]">
                      BSCS at Rawalpindi Women University · 3-month PSEB AI course (28 Nov 2026 – 28 Feb 2027)
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 dark:border-white/[0.09] dark:bg-[#121A2B]">
                <div className="flex items-start gap-3.5">
                  <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D95443] dark:text-[#F97362]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Languages
                    </h3>
                    <p className="mt-1.5 text-sm text-[#0F172A]/74 dark:text-[#94A3B8]">
                      {PROFILE.about.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
