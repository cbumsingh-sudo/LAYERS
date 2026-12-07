import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { STUDIO_IMAGES, TAGLINES } from '../config/brand';
import { ProductCategory } from '../types';

interface CategoriesSectionProps {
  onSelectCategory: (cat: ProductCategory) => void;
}

export function CategoriesSection({ onSelectCategory }: CategoriesSectionProps) {
  const handleSelect = (cat: ProductCategory) => {
    onSelectCategory(cat);
    const el = document.getElementById('shop');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-5 flex flex-col justify-between gap-2 border-b border-[var(--color-border)] pb-4 sm:mb-10 sm:flex-row sm:items-end sm:gap-4 sm:pb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-accent-bright)] sm:text-xs sm:tracking-[0.28em]">
            Core Collections
          </p>
          <h2 className="font-display mt-0.5 text-3xl text-[var(--color-cream)] sm:mt-1 sm:text-5xl">
            TWO LAYERS OF IDENTITY
          </h2>
        </div>
        <p className="font-serif-editorial text-xs italic text-[var(--color-cream-muted)] sm:text-base">
          {TAGLINES.carry}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8">
        {/* Category Card 1: Mobile Covers */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => handleSelect('covers')}
          className="group relative aspect-[4/5] w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] text-left sm:aspect-[4/3]"
        >
          <img
            src={STUDIO_IMAGES.categoryCovers}
            alt="LAYERSCART Matte Printed Mobile Covers"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {/* Base Scrim + Crimson Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent transition-opacity duration-300" />
          <div className="absolute inset-0 bg-[var(--color-accent)]/0 transition-colors duration-300 group-hover:bg-[var(--color-accent)]/35" />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-8">
            <div className="min-w-0">
              <p className="font-serif-editorial hidden text-sm italic text-[var(--color-cream)]/90 sm:block">
                {TAGLINES.covers}
              </p>
              <h3 className="font-display mt-0.5 text-2xl leading-[0.95] text-[var(--color-cream)] sm:mt-1 sm:text-4xl lg:text-5xl">
                MOBILE COVERS
              </h3>
              <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)] sm:mt-1.5 sm:text-xs sm:tracking-[0.22em]">
                Matte &amp; 9H Glass <span className="hidden sm:inline">· 12+ Models</span>
              </p>
            </div>
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--color-cream)]/40 bg-black/50 text-[var(--color-cream)] transition-colors duration-200 group-hover:border-[var(--color-cream)] group-hover:bg-[var(--color-accent-bright)] sm:h-11 sm:w-11">
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
            </span>
          </div>
        </motion.button>

        {/* Category Card 2: Oversized T-Shirts */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => handleSelect('tshirts')}
          className="group relative aspect-[4/5] w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] text-left sm:aspect-[4/3]"
        >
          <img
            src={STUDIO_IMAGES.categoryTees}
            alt="LAYERSCART 240GSM Graphic Oversized T-Shirts"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent transition-opacity duration-300" />
          <div className="absolute inset-0 bg-[var(--color-accent)]/0 transition-colors duration-300 group-hover:bg-[var(--color-accent)]/35" />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-8">
            <div className="min-w-0">
              <p className="font-serif-editorial hidden text-sm italic text-[var(--color-cream)]/90 sm:block">
                {TAGLINES.rare}
              </p>
              <h3 className="font-display mt-0.5 text-2xl leading-[0.95] text-[var(--color-cream)] sm:mt-1 sm:text-4xl lg:text-5xl">
                OVERSIZED TEES
              </h3>
              <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)] sm:mt-1.5 sm:text-xs sm:tracking-[0.22em]">
                240GSM Cotton <span className="hidden sm:inline">· S to XXL</span>
              </p>
            </div>
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--color-cream)]/40 bg-black/50 text-[var(--color-cream)] transition-colors duration-200 group-hover:border-[var(--color-cream)] group-hover:bg-[var(--color-accent-bright)] sm:h-11 sm:w-11">
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
            </span>
          </div>
        </motion.button>
      </div>
    </section>
  );
}
