import {useState, type FormEvent} from 'react';
import {ArrowUpRight, Check, Copy, Globe, Mail, Send} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {ScrollReveal} from './ScrollReveal';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const safeSubject = subject.trim() || `Portfolio inquiry from ${name.trim() || 'a visitor'}`;
    const bodyLines = [
      'Hi Laraib,',
      '',
      message.trim(),
      '',
      `— ${name.trim()}${email.trim() ? ` (${email.trim()})` : ''}`,
    ];
    const mailtoUrl = `mailto:${PROFILE.contact.email}?subject=${encodeURIComponent(
      safeSubject
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
    setFormNotice('Your default email app should open now with your message pre-filled.');
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-b border-[#0F172A]/10 py-20 sm:py-24 dark:border-white/[0.08]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0D9488] dark:text-[#2DD4BF]">
            08 / Contact
          </p>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F1F5F9]">
                {PROFILE.contact.heading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#0F172A]/74 sm:text-base dark:text-[#94A3B8]">
                {PROFILE.contact.description}
              </p>

              <div className="mt-8 space-y-3">
                {PROFILE.contact.links.map((link) => (
                  <div
                    key={link.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#0F172A]/10 bg-white/75 px-4 py-3.5 dark:border-white/[0.09] dark:bg-[#121A2B]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0D9488]/12 text-[#0D9488] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]">
                        {link.label === 'Email' ? (
                          <Mail className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Globe className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#0F172A]/55 dark:text-[#94A3B8]">
                          {link.label}
                        </p>
                        <a
                          href={link.href}
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                          className="block truncate text-sm font-medium text-[#0F172A] transition-colors hover:text-[#0D9488] dark:text-[#F1F5F9] dark:hover:text-[#2DD4BF]"
                        >
                          {link.value}
                        </a>
                      </div>
                    </div>

                    {link.label === 'Email' ? (
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#0F172A]/12 text-[#0F172A]/75 transition-colors hover:border-[#0D9488] hover:text-[#0D9488] dark:border-white/12 dark:text-[#94A3B8] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${link.label}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#0F172A]/50 transition-colors hover:text-[#0D9488] dark:text-[#94A3B8] dark:hover:text-[#2DD4BF]"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-[#0F172A]/10 bg-white/75 p-6 sm:p-8 dark:border-white/[0.09] dark:bg-[#121A2B]"
              >
                <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Send a message
                </h3>
                <p className="mt-1 text-xs text-[#0F172A]/62 dark:text-[#94A3B8]">
                  Opens your email app addressed to {PROFILE.contact.email}.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F172A]/72 dark:text-[#CBD5E1]">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ayesha Khan"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#0F172A]/14 bg-[#FAF7F2] px-3.5 text-sm text-[#0F172A] placeholder:text-[#0F172A]/40 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/30 dark:border-white/14 dark:bg-[#0B111E] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F172A]/72 dark:text-[#CBD5E1]">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#0F172A]/14 bg-[#FAF7F2] px-3.5 text-sm text-[#0F172A] placeholder:text-[#0F172A]/40 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/30 dark:border-white/14 dark:bg-[#0B111E] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="contact-subject" className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F172A]/72 dark:text-[#CBD5E1]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="AI/ML internship opportunity"
                    className="mt-1.5 h-11 w-full rounded-md border border-[#0F172A]/14 bg-[#FAF7F2] px-3.5 text-sm text-[#0F172A] placeholder:text-[#0F172A]/40 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/30 dark:border-white/14 dark:bg-[#0B111E] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B]"
                  />
                </div>

                <div className="mt-4">
                  <label htmlFor="contact-message" className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F172A]/72 dark:text-[#CBD5E1]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share details about the role, collaboration, or question..."
                    className="mt-1.5 w-full resize-y rounded-md border border-[#0F172A]/14 bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#0F172A] placeholder:text-[#0F172A]/40 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/30 dark:border-white/14 dark:bg-[#0B111E] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B]"
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#0D9488] px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] dark:bg-[#2DD4BF] dark:text-[#0B111E]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Open in email app
                  </button>
                  {formNotice && (
                    <p role="status" className="text-xs font-medium text-[#0D9488] dark:text-[#2DD4BF]">
                      {formNotice}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
