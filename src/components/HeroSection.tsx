import {useEffect, useState} from 'react';
import {ArrowDown, MessageSquareText} from 'lucide-react';
import {PROFILE} from '../data/profile';

interface HeroSectionProps {
  onOpenChat: () => void;
}

export function HeroSection({onOpenChat}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const roles = PROFILE.hero.typewriterRoles;
    const current = roles[roleIndex % roles.length];

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedText(current);
      return;
    }

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (typedText.length < current.length) {
            setTypedText(current.slice(0, typedText.length + 1));
          } else {
            setIsDeleting(true);
          }
        } else if (typedText.length > 0) {
          setTypedText(current.slice(0, typedText.length - 1));
        } else {
          setIsDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
        }
      },
      isDeleting
        ? 38
        : typedText.length === current.length
          ? 1700
          : 65
    );

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, roleIndex]);

  const letters = Array.from(PROFILE.hero.greeting);

  return (
    <section
      id="hero"
      className="hero-glow relative scroll-mt-20 overflow-hidden border-b border-[#0F172A]/10 bg-[#FAF7F2] dark:border-white/[0.08] dark:bg-[#0B111E]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)]"
      />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-20 lg:pt-24">
        <div className="float-slow">
          <div className="size-36 overflow-hidden rounded-full border border-[#0D9488]/35 bg-[#121A2B] shadow-[0_24px_60px_-24px_rgba(45,212,191,0.45)] sm:size-44 md:size-52 dark:border-[#2DD4BF]/35">
            {!imgFailed ? (
              <img
                src={PROFILE.hero.portrait}
                alt={PROFILE.hero.portraitAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-[50%_18%]"
                loading="eager"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#0D9488] text-4xl font-semibold text-[#F1F5F9]">
                LS
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center">
          <div className="animate-rise inline-flex items-center rounded-full border border-[#0D9488]/30 bg-[#0D9488]/10 px-3.5 py-1 backdrop-blur-sm dark:border-[#2DD4BF]/30 dark:bg-[#2DD4BF]/10">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#0F766E] dark:text-[#2DD4BF]">
              {PROFILE.hero.badge}
            </span>
          </div>

          <h1 className="mt-7 text-5xl font-semibold leading-[0.98] tracking-tight text-[#0F172A] [perspective:800px] sm:text-6xl md:text-8xl dark:text-[#F1F5F9]">
            {letters.map((char, index) => (
              <span
                key={`${char}-${index}`}
                className="letter-reveal"
                style={{animationDelay: `${120 + index * 38}ms`}}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
            <span
              className="letter-reveal text-[#0D9488] dark:text-[#2DD4BF]"
              style={{animationDelay: `${140 + letters.length * 38}ms`}}
            >
              .
            </span>
          </h1>

          <p
            className="animate-rise mt-5 h-7 font-mono text-base font-medium text-[#0D9488] sm:text-lg md:text-xl dark:text-[#2DD4BF]"
            style={{animationDelay: '420ms'}}
          >
            {typedText}
            <span aria-hidden="true" className="cursor-blink ms-0.5 text-[#0D9488] dark:text-[#2DD4BF]">
              ▌
            </span>
          </p>

          <p
            className="animate-rise mt-5 max-w-2xl text-base leading-relaxed text-[#0F172A]/74 sm:text-lg md:text-xl dark:text-[#94A3B8]"
            style={{animationDelay: '520ms'}}
          >
            Professional developer working across{' '}
            <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              AI &amp; machine learning
            </span>
            ,{' '}
            <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              AI agents (n8n + MCP)
            </span>{' '}
            and{' '}
            <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              frontend engineering
            </span>
            , turning research ideas into interfaces people can actually use.
          </p>

          <div
            className="animate-rise mt-9 flex flex-wrap items-center justify-center gap-3"
            style={{animationDelay: '620ms'}}
          >
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#0D9488] px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] dark:bg-[#2DD4BF] dark:text-[#0B111E]"
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              {PROFILE.hero.primaryCta}
            </button>

            <a
              href="#work"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#0F172A]/16 bg-white/50 px-5 text-sm font-medium text-[#0F172A] backdrop-blur-sm transition-colors hover:border-[#0D9488] hover:text-[#0D9488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] dark:border-white/15 dark:bg-[#0B111E]/50 dark:text-[#F1F5F9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
            >
              {PROFILE.hero.secondaryCta}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="https://www.linkedin.com/in/laraib-s-ls002005"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#0F172A]/14 px-4 font-mono text-xs uppercase tracking-[0.12em] text-[#0F172A]/75 transition-colors hover:border-[#0D9488] hover:text-[#0D9488] dark:border-white/12 dark:text-[#94A3B8] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
            >
              LinkedIn
            </a>
          </div>
        </div>

        <div className="mt-16 grid w-full grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#0F172A]/10 bg-[#0F172A]/10 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/[0.09] dark:bg-white/[0.09]">
          {PROFILE.hero.quickHighlights.map((item) => (
            <div
              key={item.label}
              className="bg-[#FAF7F2] px-5 py-4 text-left dark:bg-[#121A2B]"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0F172A]/55 dark:text-[#94A3B8]">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
