import { motion } from 'motion/react';
import { Flame, Palette, Ruler, ShieldCheck } from 'lucide-react';

const FEATURES = [
  {
    title: 'Custom Designs',
    description:
      'Upload your own artwork or pick from limited-run drops printed in fade-proof UV crimson & obsidian.',
    icon: Palette,
  },
  {
    title: 'Perfect Fit',
    description:
      'True boxy drop-shoulder 240GSM tees (S–XXL) and precision-molded cases for iPhone, Samsung, OnePlus & Realme.',
    icon: Ruler,
  },
  {
    title: 'Trendy Styles',
    description:
      'Designed in Bengaluru & Dhanbad for late-night commutes, studio sessions, and everyday street culture.',
    icon: Flame,
  },
  {
    title: 'Premium Quality',
    description:
      'Bio-washed combed Indian cotton and dual-layer shockproof TPU shells tested for daily durability.',
    icon: ShieldCheck,
  },
];

export function WhyLayerscartSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-5 flex flex-col justify-between gap-2 border-b border-[var(--color-border)] pb-4 sm:mb-12 sm:flex-row sm:items-end sm:gap-4 sm:pb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-accent-bright)] sm:text-xs sm:tracking-[0.28em]">
            The Standard
          </p>
          <h2 className="font-display mt-0.5 text-3xl text-[var(--color-cream)] sm:mt-1 sm:text-5xl">
            WHY LAYERSCART
          </h2>
        </div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-cream-muted)] sm:text-xs sm:tracking-[0.22em]">
          Built to outlast seasons
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
        {FEATURES.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 sm:p-7"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent-bright)] sm:h-11 sm:w-11">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.6} />
              </div>
              <h3 className="font-display mt-3 text-xl tracking-wider text-[var(--color-cream)] sm:mt-5 sm:text-2xl">
                {feat.title}
              </h3>
              <p className="mt-1.5 text-xs leading-snug text-[var(--color-cream-muted)] sm:mt-2.5 sm:text-sm sm:leading-relaxed">
                {feat.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
