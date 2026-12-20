import {useEffect, useRef, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  MessageSquareText,
  Plug,
  RotateCcw,
  Send,
  SquarePen,
  X,
} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {MarkdownMessage} from './MarkdownMessage';

export type ChatConnectionMode = 'mcp' | 'webhook' | 'demo';

export interface McpToolInfo {
  name: string;
  description: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  toolUsed?: string;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  isLoading: boolean;
  mode: ChatConnectionMode;
  mcpTools: McpToolInfo[];
  errorMessage: string | null;
  onSend: (text: string) => void;
  onRetry: () => void;
  onNewChat: () => void;
  onCheckMcp?: () => void;
  onClose?: () => void;
  compact?: boolean;
}

export function ChatPanel({
  messages,
  isLoading,
  mode,
  mcpTools,
  errorMessage,
  onSend,
  onRetry,
  onNewChat,
  onCheckMcp,
  onClose,
  compact = false,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [showTools, setShowTools] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({behavior: 'smooth', block: 'end'});
  }, [messages, isLoading, errorMessage]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput('');
  };

  const handleSuggestion = (question: string) => {
    if (isLoading) return;
    onSend(question);
    inputRef.current?.focus();
  };

  const remaining = PROFILE.chatbot.maxMessageLength - input.length;

  const badgeLabel =
    mode === 'mcp' ? 'MCP Live' : mode === 'webhook' ? 'n8n Webhook' : 'Demo mode';

  const badgeStyle =
    mode === 'mcp'
      ? 'border-[#2DD4BF]/55 bg-[#2DD4BF]/18 text-[#2DD4BF]'
      : mode === 'webhook'
        ? 'border-[#818CF8]/55 bg-[#818CF8]/18 text-[#A5B4FC]'
        : 'border-[#F97362]/50 bg-[#F97362]/15 text-[#FDA497]';

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-[#0F172A]/12 bg-white dark:border-white/[0.12] dark:bg-[#121A2B] ${
        compact ? 'h-[min(640px,82vh)] shadow-2xl' : 'h-[560px]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B111E] px-4 py-3.5 text-[#F1F5F9] sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2DD4BF]/15 text-[#2DD4BF]">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-[#F1F5F9] sm:text-base">
                {PROFILE.chatbot.title}
              </h3>
              <span className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] ${badgeStyle}`}>
                {badgeLabel}
              </span>
            </div>
            <p className="truncate font-mono text-[10px] text-[#94A3B8]">
              {PROFILE.chatbot.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {mode === 'mcp' && (
            <button
              type="button"
              onClick={() => {
                setShowTools((prev) => !prev);
                if (!showTools && onCheckMcp) onCheckMcp();
              }}
              title="Inspect connected n8n MCP tools"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-white/15 px-2 font-mono text-[10px] text-[#CBD5E1] transition-colors hover:border-[#2DD4BF] hover:text-[#2DD4BF]"
            >
              <Plug className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">MCP</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            title="Start a new conversation"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-white/15 px-2.5 font-mono text-[10px] text-[#F1F5F9] transition-colors hover:border-[#2DD4BF] hover:text-[#2DD4BF]"
          >
            <SquarePen className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">New chat</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat panel"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {showTools && mode === 'mcp' && (
        <div className="border-b border-white/[0.08] bg-[#0B111E]/95 px-4 py-3 text-xs text-[#CBD5E1]">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2DD4BF]">
            Discovered n8n MCP Tools ({mcpTools.length})
          </p>
          {mcpTools.length === 0 ? (
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              Waiting for first handshake or no tools listed yet.
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1">
              {mcpTools.map((tool) => (
                <li key={tool.name} className="font-mono text-[11px]">
                  <span className="text-[#F1F5F9]">{tool.name}</span>
                  {tool.description ? (
                    <span className="text-[#94A3B8]"> — {tool.description}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div
        className="chat-scroll flex-1 space-y-4 overflow-y-auto bg-[#FAF7F2]/60 px-4 py-5 sm:px-5 dark:bg-[#0B111E]/60"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'rounded-br-sm bg-[#0D9488] text-sm text-white dark:bg-[#2DD4BF] dark:text-[#0B111E]'
                  : 'rounded-bl-sm border border-[#0F172A]/10 bg-white dark:border-white/[0.09] dark:bg-[#121A2B]'
              }`}
            >
              {msg.role === 'user' ? (
                <p dir="auto" className="whitespace-pre-wrap break-words leading-relaxed">
                  {msg.content}
                </p>
              ) : (
                <MarkdownMessage content={msg.content} />
              )}
            </div>
            {msg.toolUsed && (
              <span className="mt-1 font-mono text-[10px] text-[#0F172A]/50 dark:text-[#64748B]">
                via MCP tool: {msg.toolUsed}
              </span>
            )}
          </div>
        ))}

        {messages.length === 1 && !isLoading && (
          <div className="pt-1">
            <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0F172A]/55 dark:text-[#94A3B8]">
              Suggested questions
            </p>
            <div className="flex flex-wrap gap-2">
              {PROFILE.chatbot.suggestedQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => handleSuggestion(question)}
                  className="rounded-md border border-[#0F172A]/14 bg-white px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] transition-colors hover:border-[#0D9488] hover:text-[#0D9488] dark:border-white/12 dark:bg-[#121A2B] dark:text-[#CBD5E1] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex justify-start" aria-label="Assistant is typing">
            <div className="inline-flex items-center gap-1.5 rounded-xl rounded-bl-sm border border-[#0F172A]/10 bg-white px-4 py-3.5 dark:border-white/[0.09] dark:bg-[#121A2B]">
              <span className="typing-dot h-2 w-2 rounded-full bg-[#0D9488] dark:bg-[#2DD4BF]" />
              <span className="typing-dot h-2 w-2 rounded-full bg-[#0D9488] dark:bg-[#2DD4BF]" />
              <span className="typing-dot h-2 w-2 rounded-full bg-[#0D9488] dark:bg-[#2DD4BF]" />
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F97362]/45 bg-[#F97362]/12 px-4 py-3 text-xs text-[#991B1B] dark:text-[#FECACA]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#F97362]/45 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] dark:bg-[#0B111E] dark:text-[#FCA5A5]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <div className="border-t border-[#0F172A]/10 bg-white px-4 py-3.5 sm:px-5 dark:border-white/[0.09] dark:bg-[#121A2B]">
        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <label htmlFor={compact ? 'chat-input-drawer' : 'chat-input-inline'} className="sr-only">
            Message Laraib&apos;s AI assistant
          </label>
          <input
            ref={inputRef}
            id={compact ? 'chat-input-drawer' : 'chat-input-inline'}
            dir="auto"
            type="text"
            maxLength={PROFILE.chatbot.maxMessageLength}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={PROFILE.chatbot.inputPlaceholder}
            className="h-11 flex-1 rounded-md border border-[#0F172A]/14 bg-[#FAF7F2] px-3.5 text-sm text-[#0F172A] placeholder:text-[#0F172A]/45 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/30 dark:border-white/14 dark:bg-[#0B111E] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B]"
          />
          <button
            type="submit"
            disabled={isLoading || input.trim().length === 0}
            aria-label="Send message"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#0D9488] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#2DD4BF] dark:text-[#0B111E]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-2 flex items-start justify-between gap-3">
          <p className="text-[11px] leading-snug text-[#0F172A]/58 dark:text-[#94A3B8]">
            {PROFILE.chatbot.disclaimer}
          </p>
          {remaining < 200 && (
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#D95443] dark:text-[#F97362]">
              {remaining}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
