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
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--color-accent-bright)]">
            The Standard
          </p>
          <h2 className="font-display mt-1 text-4xl text-[var(--color-cream)] sm:text-5xl">
            WHY LAYERSCART
          </h2>
        </div>
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--color-cream-muted)]">
          Built to outlast seasons
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-7"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center border border-[var(--color-border-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent-bright)]">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <h3 className="font-display mt-5 text-2xl tracking-wider text-[var(--color-cream)]">
                {feat.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-cream-muted)]">
                {feat.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
