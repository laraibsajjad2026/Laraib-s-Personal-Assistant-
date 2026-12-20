import {ArrowUp} from 'lucide-react';
import {PROFILE} from '../data/profile';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <footer className="py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <p className="font-mono text-xs text-[#0F172A]/62 dark:text-[#94A3B8]">
          © 2026 {PROFILE.brandName}
        </p>

        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[#0F172A]/14 px-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F172A] transition-colors hover:border-[#0D9488] hover:text-[#0D9488] dark:border-white/14 dark:text-[#CBD5E1] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
