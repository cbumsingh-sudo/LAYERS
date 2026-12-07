import { useState } from 'react';
import { Check, Instagram, Mail, MessageCircle, Send } from 'lucide-react';
import { BRAND_CONFIG, TAGLINES } from '../config/brand';
import { ProductCategory } from '../types';
import { BrandLogo } from './BrandLogo';
import { POLICY_PAGE_TABS, PolicyPageSlug } from './PolicyPages';

interface FooterProps {
  onSelectCategory: (cat: 'all' | ProductCategory) => void;
  onNavigateHome: () => void;
  onOpenAdmin: () => void;
  onOpenPolicyPage: (page: PolicyPageSlug) => void;
}

export function Footer({
  onSelectCategory,
  onNavigateHome,
  onOpenAdmin,
  onOpenPolicyPage,
}: FooterProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLink = (sectionId: string, cat?: 'all' | ProductCategory) => {
    onNavigateHome();
    if (cat) onSelectCategory(cat);
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Please fill in your name, phone number, and message.');
      return;
    }
    setError(null);
    try {
      const body = new URLSearchParams({
        'form-name': 'contact',
        name: name.trim(),
        phone: phone.trim(),
        message: message.trim(),
      }).toString();
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
    } catch {
      // Ignore network errors outside Netlify hosting
    }
    setSent(true);
  };

  const contactWhatsAppHref = `https://wa.me/${BRAND_CONFIG.whatsappPhone}?text=${encodeURIComponent(
    `Hi LAYERSCART, I'm ${name || 'a customer'} (${phone}). ${message}`
  )}`;

  return (
    <footer
      id="contact"
      className="border-t border-[var(--color-border)] bg-[#070707] pt-10 pb-8 text-[var(--color-cream)] sm:pt-16 sm:pb-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-3">
            <BrandLogo />
            <p className="font-serif-editorial mt-3 max-w-xs text-xs italic leading-relaxed text-[var(--color-cream-muted)] sm:mt-5 sm:text-sm">
              {TAGLINES.hero} Printed mobile covers &amp; heavyweight oversized graphic tees
              crafted in India.
            </p>

            <div className="mt-4 flex items-center gap-3 sm:mt-6">
              <a
                href={BRAND_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-strong)] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] sm:h-10 sm:w-10"
                aria-label="LAYERSCART on Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${BRAND_CONFIG.whatsappPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-strong)] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] sm:h-10 sm:w-10"
                aria-label="Chat on WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${BRAND_CONFIG.email}`}
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-strong)] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] sm:h-10 sm:w-10"
                aria-label="Email LAYERSCART"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links + Policies */}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-8 lg:col-span-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-cream)]">
                Shop
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-[var(--color-cream-muted)] sm:mt-4 sm:space-y-3 sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('shop', 'all')}
                    className="hover:text-[var(--color-accent-bright)] transition-colors"
                  >
                    All Drops
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('shop', 'tshirts')}
                    className="hover:text-[var(--color-accent-bright)] transition-colors"
                  >
                    Oversized T-Shirts
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('shop', 'covers')}
                    className="hover:text-[var(--color-accent-bright)] transition-colors"
                  >
                    Mobile Covers
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('custom-design')}
                    className="hover:text-[var(--color-accent-bright)] transition-colors"
                  >
                    Custom Cover Lab
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-cream)]">
                Brand
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-[var(--color-cream-muted)] sm:mt-4 sm:space-y-3 sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('our-story')}
                    className="hover:text-[var(--color-accent-bright)] transition-colors"
                  >
                    Our Story
                  </button>
                </li>
                <li>
                  <a
                    href={BRAND_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--color-accent-bright)] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    className="hover:text-[var(--color-accent-bright)] transition-colors break-all"
                  >
                    {BRAND_CONFIG.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${BRAND_CONFIG.whatsappPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--color-accent-bright)] transition-colors tabular-nums"
                  >
                    {BRAND_CONFIG.whatsappDisplay}
                  </a>
                </li>
                <li className="pt-0.5 text-[11px] leading-relaxed text-[var(--color-cream-muted)]/80 sm:pt-1 sm:text-xs">
                  <span className="block uppercase tracking-[0.16em] text-[var(--color-cream)]/75">
                    Offices
                  </span>
                  {BRAND_CONFIG.offices.map((office) => (
                    <span key={office} className="block">
                      {office}
                    </span>
                  ))}
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-cream)]">
                Policies
              </h3>
              <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[var(--color-cream-muted)] sm:mt-4 sm:block sm:space-y-3 sm:text-sm">
                {POLICY_PAGE_TABS.map((item) => (
                  <li key={item.slug}>
                    <button
                      type="button"
                      onClick={() => onOpenPolicyPage(item.slug)}
                      className="text-left transition-colors hover:text-[var(--color-accent-bright)]"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-cream)]">
              Reach Out / Custom Bulk Orders
            </h3>

            {sent ? (
              <div className="mt-3 border border-[var(--color-accent-bright)]/45 bg-[var(--color-surface)] p-4 sm:mt-4 sm:p-5">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--color-cream)]">
                  <Check className="h-4 w-4 text-[var(--color-accent-bright)]" />
                  <span>Message received, {name}.</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-cream-muted)]">
                  We usually reply within a few hours. Need instant support? Send this directly on
                  WhatsApp.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={contactWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[var(--color-accent-bright)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Open in WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="border border-[var(--color-border-strong)] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
                  >
                    New Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3" noValidate>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div>
                    <label htmlFor="contact-name" className="sr-only">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="h-10 w-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/55 focus:border-[var(--color-accent-bright)] focus:outline-none sm:h-11 sm:px-3.5 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="sr-only">
                      Phone Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone (+91)"
                      className="h-10 w-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/55 focus:border-[var(--color-accent-bright)] focus:outline-none sm:h-11 sm:px-3.5 sm:text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="sr-only">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about sizing, phone models, or custom drops..."
                    className="w-full border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/55 focus:border-[var(--color-accent-bright)] focus:outline-none sm:p-3.5 sm:text-sm"
                  />
                </div>
                {error && (
                  <p className="text-xs text-[var(--color-accent-bright)]">{error}</p>
                )}
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 bg-[var(--color-accent-bright)] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] sm:h-11 sm:px-6 sm:tracking-[0.2em]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2.5 border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-cream-muted)] sm:mt-14 sm:flex-row sm:gap-3 sm:pt-6">
          <div className="flex items-center gap-4">
            <p>© 2026 Layerscart. All rights reserved.</p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]/70 transition-colors hover:text-[var(--color-accent-bright)]"
            >
              Admin
            </button>
          </div>
          <p className="font-serif-editorial italic">{TAGLINES.rare}</p>
        </div>
      </div>
    </footer>
  );
}
