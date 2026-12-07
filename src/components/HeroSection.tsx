import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { STUDIO_IMAGES, TAGLINES } from '../config/brand';
import { ProductCategory } from '../types';

interface HeroSectionProps {
  onShopCategory: (category: ProductCategory) => void;
}

export function HeroSection({ onShopCategory }: HeroSectionProps) {
  const scrollToCatalog = (category: ProductCategory) => {
    onShopCategory(category);
    const el = document.getElementById('shop');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[68vh] w-full items-center overflow-hidden bg-[var(--color-bg)] pt-20 pb-10 sm:min-h-[92vh] sm:pb-16"
    >
      {/* Editorial Campaign Backdrop Image */}
      <div className="absolute inset-0">
        <img
          src={STUDIO_IMAGES.heroCampaign}
          alt="LAYERSCART Indian streetwear lookbook featuring oversized graphic tee and printed mobile case"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-55 sm:opacity-65"
        />
        {/* High-contrast cinematic scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.82) 45%, rgba(10,10,10,0.38) 100%), linear-gradient(180deg, rgba(10,10,10,0.6) 0%, rgba(10,10,10,0.15) 45%, rgba(10,10,10,0.98) 100%)',
          }}
        />
      </div>

      {/* Subtle Animated Crimson Ambient Glow behind Headline */}
      <div
        aria-hidden="true"
        className="animate-crimson-glow pointer-events-none absolute -left-24 top-1/4 h-[340px] w-[340px] rounded-full blur-[110px] sm:h-[560px] sm:w-[560px] sm:blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(215, 25, 31, 0.36) 0%, rgba(179, 20, 27, 0.14) 50%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="mb-2.5 text-[11px] uppercase tracking-[0.28em] text-[var(--color-cream-muted)] sm:mb-4 sm:text-xs sm:tracking-[0.34em]">
            Bengaluru · Dhanbad <span aria-hidden="true">·</span> Est. 2026
          </p>

          <h1
            className="font-display text-[clamp(3.15rem,13vw,7.75rem)] leading-[0.88] tracking-[0.02em] text-[var(--color-cream)]"
            style={{ textWrap: 'balance' }}
          >
            WEAR YOUR{' '}
            <span className="text-[var(--color-accent-bright)]">STORY.</span>
          </h1>

          <p className="font-serif-editorial mt-3 text-lg italic text-[var(--color-cream)]/90 sm:mt-5 sm:text-2xl">
            {TAGLINES.hero}
          </p>

          <p className="mt-2.5 max-w-lg text-xs leading-relaxed text-[var(--color-cream-muted)] sm:mt-4 sm:text-base">
            Heavyweight 240GSM boxy tees and impact-built matte mobile covers crafted for
            streets that never pause.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <button
              type="button"
              onClick={() => scrollToCatalog('tshirts')}
              className="inline-flex min-h-[42px] items-center gap-2 bg-[var(--color-accent-bright)] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors duration-150 hover:bg-[var(--color-accent)] whitespace-nowrap shrink-0 sm:min-h-[46px] sm:gap-2.5 sm:px-7 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
            >
              <span>Shop T-Shirts</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToCatalog('covers')}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[var(--color-cream)]/65 bg-black/35 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors duration-150 hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)]/15 whitespace-nowrap shrink-0 sm:min-h-[46px] sm:gap-2.5 sm:px-7 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
            >
              <span>Shop Mobile Covers</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
