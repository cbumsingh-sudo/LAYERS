import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address for early drop alerts.');
      return;
    }
    setError(null);
    try {
      const body = new URLSearchParams({
        'form-name': 'newsletter',
        email: trimmed,
      }).toString();
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
    } catch {
      // Ignore network errors outside Netlify hosting
    }
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-24 lg:px-8">
      <div className="relative overflow-hidden border border-[var(--color-border-strong)] bg-[#101010] px-4 py-7 sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-[110px]"
          style={{ background: 'rgba(215, 25, 31, 0.28)' }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-accent-bright)] sm:text-xs sm:tracking-[0.28em]">
              Inner Circle
            </p>
            <h2 className="font-display mt-0.5 text-3xl text-[var(--color-cream)] sm:mt-1 sm:text-5xl">
              GET EARLY ACCESS TO THE NEXT DROP.
            </h2>
            <p className="font-serif-editorial mt-1.5 text-xs italic text-[var(--color-cream-muted)] sm:mt-2 sm:text-base">
              First dibs on limited graphic runs, custom cover releases, and private Bengaluru &amp; Dhanbad pop-ups.
            </p>
          </div>

          <div className="w-full max-w-md">
            {submitted ? (
              <div className="flex items-center gap-3 border border-[var(--color-accent-bright)]/50 bg-[var(--color-accent)]/15 px-4 py-3 text-xs text-[var(--color-cream)] sm:px-5 sm:py-4 sm:text-sm">
                <Check className="h-5 w-5 shrink-0 text-[var(--color-accent-bright)]" />
                <span>You are on the Drop 02 early-access list. Watch your inbox.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="h-10 flex-1 border border-[var(--color-border-strong)] bg-[#0A0A0A] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/55 focus:border-[var(--color-accent-bright)] focus:outline-none sm:h-12 sm:px-4"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] whitespace-nowrap shrink-0 sm:h-12 sm:px-6 sm:tracking-[0.2em]"
                  >
                    <span>Notify Me</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                {error && (
                  <p className="mt-2 text-xs text-[var(--color-accent-bright)]">{error}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
