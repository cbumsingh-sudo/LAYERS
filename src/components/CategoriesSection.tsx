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
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--color-accent-bright)]">
            Core Collections
          </p>
          <h2 className="font-display mt-1 text-4xl text-[var(--color-cream)] sm:text-5xl">
            TWO LAYERS OF IDENTITY
          </h2>
        </div>
        <p className="font-serif-editorial text-sm italic text-[var(--color-cream-muted)] sm:text-base">
          {TAGLINES.carry}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        {/* Category Card 1: Mobile Covers */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => handleSelect('covers')}
          className="group relative aspect-[4/3] w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] text-left"
        >
          <img
            src={STUDIO_IMAGES.categoryCovers}
            alt="LAYERSCART Matte Printed Mobile Covers"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {/* Base Scrim + Crimson Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent transition-opacity duration-300" />
          <div className="absolute inset-0 bg-[var(--color-accent)]/0 transition-colors duration-300 group-hover:bg-[var(--color-accent)]/35" />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 sm:p-8">
            <div>
              <p className="font-serif-editorial text-sm italic text-[var(--color-cream)]/90">
                {TAGLINES.covers}
              </p>
              <h3 className="font-display mt-1 text-4xl text-[var(--color-cream)] sm:text-5xl">
                MOBILE COVERS
              </h3>
              <p className="mt-1.5 text-xs uppercase tracking-[0.22em] text-[var(--color-cream-muted)]">
                Shockproof Matte &amp; 9H Glass <span aria-hidden="true">·</span> 12+ Models
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--color-cream)]/40 bg-black/50 text-[var(--color-cream)] transition-colors duration-200 group-hover:border-[var(--color-cream)] group-hover:bg-[var(--color-accent-bright)]">
              <ArrowUpRight className="h-5 w-5" />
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
          className="group relative aspect-[4/3] w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] text-left"
        >
          <img
            src={STUDIO_IMAGES.categoryTees}
            alt="LAYERSCART 240GSM Graphic Oversized T-Shirts"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent transition-opacity duration-300" />
          <div className="absolute inset-0 bg-[var(--color-accent)]/0 transition-colors duration-300 group-hover:bg-[var(--color-accent)]/35" />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 sm:p-8">
            <div>
              <p className="font-serif-editorial text-sm italic text-[var(--color-cream)]/90">
                {TAGLINES.rare}
              </p>
              <h3 className="font-display mt-1 text-4xl text-[var(--color-cream)] sm:text-5xl">
                OVERSIZED T-SHIRTS
              </h3>
              <p className="mt-1.5 text-xs uppercase tracking-[0.22em] text-[var(--color-cream-muted)]">
                240GSM Combed Cotton <span aria-hidden="true">·</span> S to XXL
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--color-cream)]/40 bg-black/50 text-[var(--color-cream)] transition-colors duration-200 group-hover:border-[var(--color-cream)] group-hover:bg-[var(--color-accent-bright)]">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </motion.button>
      </div>
    </section>
  );
}
