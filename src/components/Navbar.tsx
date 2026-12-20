import {useState} from 'react';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {PROFILE} from '../data/profile';

interface NavbarProps {
  activeSection: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenChat: () => void;
}

export function Navbar({
  activeSection,
  isDark,
  onToggleTheme,
  onOpenChat,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#0F172A]/10 bg-[#FAF7F2]/85 backdrop-blur-md transition-colors dark:border-white/[0.09] dark:bg-[#0B111E]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6">
        <a
          href="#hero"
          className="shrink-0 whitespace-nowrap text-base font-semibold tracking-tight text-[#0F172A] transition-colors hover:text-[#0D9488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] dark:text-[#F1F5F9] dark:hover:text-[#2DD4BF]"
        >
          {PROFILE.brandName}
          <span className="text-[#0D9488] dark:text-[#2DD4BF]">.</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-5"
        >
          {PROFILE.navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'true' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                  isActive
                    ? 'text-[#0D9488] dark:text-[#2DD4BF]'
                    : 'text-[#0F172A]/62 hover:text-[#0D9488] dark:text-[#94A3B8] dark:hover:text-[#2DD4BF]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-[#0D9488] transition-transform duration-200 dark:bg-[#2DD4BF] ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="https://github.com/laraibsajjad2026"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 whitespace-nowrap rounded-md border border-[#0F172A]/12 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0F172A]/72 transition-colors hover:border-[#0D9488] hover:text-[#0D9488] sm:inline-block dark:border-white/12 dark:text-[#94A3B8] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
          >
            GitHub
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#0F172A]/12 text-[#0F172A] transition-colors hover:border-[#0D9488] hover:text-[#0D9488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] dark:border-white/12 dark:text-[#F1F5F9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="hidden h-9 shrink-0 whitespace-nowrap items-center justify-center rounded-md bg-[#0D9488] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] sm:inline-flex dark:bg-[#2DD4BF] dark:text-[#0B111E]"
          >
            Ask AI
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#0F172A]/12 text-[#0F172A] transition-colors hover:border-[#0D9488] lg:hidden dark:border-white/12 dark:text-[#F1F5F9] dark:hover:border-[#2DD4BF]"
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#0F172A]/10 bg-[#FAF7F2] px-4 pb-5 pt-3 lg:hidden dark:border-white/[0.09] dark:bg-[#0B111E]"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {PROFILE.navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={`flex h-10 items-center rounded-md px-3 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? 'bg-[#0D9488]/12 text-[#0D9488] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                      : 'text-[#0F172A]/75 hover:bg-[#0F172A]/5 dark:text-[#CBD5E1] dark:hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenChat();
            }}
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-md bg-[#0D9488] px-4 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0B111E]"
          >
            Chat with my AI
          </button>
        </nav>
      )}
    </header>
  );
}
