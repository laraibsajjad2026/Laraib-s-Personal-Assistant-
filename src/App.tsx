import {useCallback, useEffect, useRef, useState} from 'react';
import {MessageSquareText, Plug} from 'lucide-react';
import {PROFILE} from './data/profile';
import {Navbar} from './components/Navbar';
import {HeroSection} from './components/HeroSection';
import {AboutSection} from './components/AboutSection';
import {EducationSection, SkillsSection} from './components/EducationSkillsSection';
import {ExperienceSection, ProjectsSection} from './components/ExperienceProjectsSection';
import {AwardsSection, LeadershipSection} from './components/AchievementsSection';
import {ContactSection} from './components/ContactSection';
import {
  ChatPanel,
  type ChatConnectionMode,
  type ChatMessage,
  type McpToolInfo,
} from './components/ChatPanel';
import {Footer} from './components/Footer';
import {ScrollReveal} from './components/ScrollReveal';

const SESSION_STORAGE_KEY = 'laraib-chat-session-id';
const THEME_STORAGE_KEY = 'laraib-theme';

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,128}$/.test(existing)) {
      return existing;
    }
    const fresh = generateSessionId();
    localStorage.setItem(SESSION_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return generateSessionId();
  }
}

function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'welcome',
      role: 'assistant',
      content: PROFILE.chatbot.welcome,
    },
  ];
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return document.documentElement.classList.contains('dark');
    } catch {
      return true;
    }
  });
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState<boolean>(false);

  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>(() => createInitialMessages());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [chatMode, setChatMode] = useState<ChatConnectionMode>('demo');
  const [mcpTools, setMcpTools] = useState<McpToolInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const lastFailedMessageRef = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const sectionIds = ['hero', ...PROFILE.navItems.map((n) => n.id), 'assistant'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6]}
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const refreshMcpStatus = useCallback(() => {
    fetch('/api/mcp/status')
      .then((res) => res.json())
      .then((data: {mode?: ChatConnectionMode; tools?: McpToolInfo[]}) => {
        if (data.mode) setChatMode(data.mode);
        if (Array.isArray(data.tools)) setMcpTools(data.tools);
      })
      .catch(() => {
        // Keep current mode indicator on transient error
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/chat/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {mode?: ChatConnectionMode; tools?: McpToolInfo[]} | null) => {
        if (cancelled || !data) return;
        if (data.mode) setChatMode(data.mode);
        if (Array.isArray(data.tools)) setMcpTools(data.tools);
      })
      .catch(() => {
        // Default safely to demo mode
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isChatDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsChatDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isChatDrawerOpen]);

  const sendMessage = useCallback(
    async (rawText: string, skipAppendUser = false) => {
      const text = rawText.trim();
      if (!text || text.length > PROFILE.chatbot.maxMessageLength) {
        setErrorMessage(`Please enter a message under ${PROFILE.chatbot.maxMessageLength} characters.`);
        return;
      }

      setErrorMessage(null);
      lastFailedMessageRef.current = null;

      if (!skipAppendUser) {
        setMessages((prev) => [
          ...prev,
          {id: `u-${Date.now()}`, role: 'user', content: text},
        ]);
      }

      setIsLoading(true);
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({sessionId, message: text}),
        });

        const payload = (await response.json().catch(() => null)) as {
          output?: string;
          mode?: ChatConnectionMode;
          toolUsed?: string;
          error?: string;
        } | null;

        if (!response.ok || !payload?.output) {
          lastFailedMessageRef.current = text;
          setErrorMessage(
            payload?.error || 'Could not get a reply right now. Please try again.'
          );
          return;
        }

        if (payload.mode) {
          setChatMode(payload.mode);
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: payload.output as string,
            toolUsed: payload.toolUsed,
          },
        ]);
      } catch {
        lastFailedMessageRef.current = text;
        setErrorMessage('Connection error. Please check your network and retry.');
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId]
  );

  const handleRetry = useCallback(() => {
    if (lastFailedMessageRef.current) {
      void sendMessage(lastFailedMessageRef.current, true);
    }
  }, [sendMessage]);

  const handleNewChat = useCallback(() => {
    const fresh = generateSessionId();
    setSessionId(fresh);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, fresh);
    } catch {
      // Ignore storage errors
    }
    setMessages(createInitialMessages());
    setErrorMessage(null);
    lastFailedMessageRef.current = null;
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#0F172A] transition-colors dark:bg-[#0B111E] dark:text-[#F1F5F9]">
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0D9488] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenChat={() => setIsChatDrawerOpen(true)}
      />

      <main>
        <HeroSection onOpenChat={() => setIsChatDrawerOpen(true)} />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <EducationSection />
        <AwardsSection />
        <LeadershipSection />
        <ContactSection />

        <section
          id="assistant"
          className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ScrollReveal>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
                09 / Ask Laraib&apos;s AI (n8n MCP)
              </p>

              <div className="mt-6 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
                    {PROFILE.chatbot.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#0F172A]/74 sm:text-base dark:text-[#94A3B8]">
                    Ask anything about Laraib&apos;s projects, ML skills, certifications, leadership, or contact links in English, Urdu, or Roman Urdu.
                  </p>

                  <div className="mt-6 rounded-xl border border-[#0F172A]/10 bg-white/75 p-5 dark:border-white/[0.09] dark:bg-[#121A2B]">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D9488] dark:text-[#2DD4BF]">
                      <Plug className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>n8n MCP Integration</span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#0F172A]/74 dark:text-[#94A3B8]">
                      Connected via server-side Model Context Protocol (JSON-RPC 2.0) to your n8n MCP Server Trigger node, with automatic webhook fallback and Demo mode.
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-[#0F172A]/62 dark:text-[#CBD5E1]">
                      Mode:{' '}
                      <span className="text-[#0D9488] dark:text-[#2DD4BF]">
                        {chatMode === 'mcp'
                          ? 'MCP Live'
                          : chatMode === 'webhook'
                            ? 'n8n Webhook'
                            : 'Demo mode'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <ChatPanel
                    messages={messages}
                    isLoading={isLoading}
                    mode={chatMode}
                    mcpTools={mcpTools}
                    errorMessage={errorMessage}
                    onSend={(text) => void sendMessage(text)}
                    onRetry={handleRetry}
                    onNewChat={handleNewChat}
                    onCheckMcp={refreshMcpStatus}
                  />
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer />

      {!isChatDrawerOpen && (
        <button
          type="button"
          onClick={() => setIsChatDrawerOpen(true)}
          aria-label="Open Ask Laraib's AI chatbot"
          className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#0D9488] px-5 text-sm font-medium text-white shadow-[0_12px_32px_-8px_rgba(45,212,191,0.55)] transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] sm:bottom-6 sm:right-6 dark:bg-[#2DD4BF] dark:text-[#0B111E]"
        >
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Ask Laraib&apos;s AI</span>
        </button>
      )}

      {isChatDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-[#0B111E]/55 p-3 backdrop-blur-[2px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={PROFILE.chatbot.title}
          onClick={() => setIsChatDrawerOpen(false)}
        >
          <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <ChatPanel
              messages={messages}
              isLoading={isLoading}
              mode={chatMode}
              mcpTools={mcpTools}
              errorMessage={errorMessage}
              onSend={(text) => void sendMessage(text)}
              onRetry={handleRetry}
              onNewChat={handleNewChat}
              onCheckMcp={refreshMcpStatus}
              onClose={() => setIsChatDrawerOpen(false)}
              compact
            />
          </div>
        </div>
      )}
    </div>
  );
}
