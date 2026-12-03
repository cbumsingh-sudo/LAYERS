import { motion } from 'motion/react';
import { TAGLINES } from '../config/brand';

export function OurStorySection() {
  return (
    <section
      id="our-story"
      className="relative overflow-hidden border-y border-[var(--color-border)] bg-[var(--color-surface)] py-20 sm:py-28"
    >
      {/* Subtle radial crimson warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full blur-[140px]"
        style={{ background: 'rgba(179, 20, 27, 0.16)' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8"
      >
        <p className="text-xs uppercase tracking-[0.32em] text-[var(--color-cream-muted)]">
          Our Story · Est. 2026
        </p>

        {/* Horizontal Crimson Accent Rule */}
        <div className="mx-auto my-6 h-[2px] w-20 bg-[var(--color-accent-bright)]" />

        <blockquote
          className="font-serif-editorial text-2xl italic leading-relaxed text-[var(--color-cream)] sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          “{TAGLINES.poem}”
        </blockquote>

        <p className="font-serif-editorial mx-auto mt-8 max-w-2xl text-base leading-loose text-[var(--color-cream-muted)] sm:text-lg">
          Born in 2026 out of late-night sketchbooks and India’s underground street aesthetic,
          LAYERSCART turns the two things you carry everywhere—your fit and your phone—into
          wearable poetry. From heavyweight 240GSM boxy silhouettes to matte-armored mobile art,
          every piece is crafted in small batches because{' '}
          <span className="italic text-[var(--color-cream)]">{TAGLINES.rare}</span>
        </p>

        <p className="mt-8 text-xs uppercase tracking-[0.3em] text-[var(--color-accent-bright)]">
          {TAGLINES.hero} <span aria-hidden="true">·</span> {TAGLINES.carry}
        </p>
      </motion.div>
    </section>
  );
}
