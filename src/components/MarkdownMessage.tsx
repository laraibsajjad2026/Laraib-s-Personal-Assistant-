import type {ReactNode} from 'react';

function isSafeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenPattern =
    /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|mailto:)[^)\s]+\)|`[^`]+`|https?:\/\/[^\s)]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-[#0F172A]/8 px-1.5 py-0.5 font-mono text-[0.85em] text-[#0D9488] dark:bg-white/10 dark:text-[#2DD4BF]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const safeHref = isSafeUrl(linkMatch[2]);
        if (safeHref) {
          const isExternal = !safeHref.startsWith('mailto:');
          nodes.push(
            <a
              key={key}
              href={safeHref}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className="font-medium text-[#0D9488] underline decoration-[#2DD4BF]/50 underline-offset-2 transition-colors hover:text-[#6366F1] dark:text-[#2DD4BF] dark:hover:text-[#A5B4FC]"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          nodes.push(linkMatch[1]);
        }
      } else {
        nodes.push(token);
      }
    } else {
      const safeHref = isSafeUrl(token);
      if (safeHref) {
        nodes.push(
          <a
            key={key}
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all font-medium text-[#0D9488] underline decoration-[#2DD4BF]/50 underline-offset-2 transition-colors hover:text-[#6366F1] dark:text-[#2DD4BF] dark:hover:text-[#A5B4FC]"
          >
            {token}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface MarkdownMessageProps {
  content: string;
}

export function MarkdownMessage({content}: MarkdownMessageProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keySuffix: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keySuffix}`} className="my-2 list-disc space-y-1.5 ps-5">
        {listItems.map((item, idx) => (
          <li key={`li-${keySuffix}-${idx}`} className="leading-relaxed">
            {renderInline(item, `li-${keySuffix}-${idx}`)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    const bulletMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
      return;
    }

    flushList(index);
    if (line.length === 0) return;

    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed [&:not(:first-child)]:mt-2">
        {renderInline(line, `p-${index}`)}
      </p>
    );
  });

  flushList(lines.length);

  return (
    <div dir="auto" className="text-sm text-[#0F172A]/88 dark:text-[#CBD5E1]">
      {blocks}
    </div>
  );
}
