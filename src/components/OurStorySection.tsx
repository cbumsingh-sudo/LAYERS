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

        <div className="font-serif-editorial mx-auto mt-8 max-w-2xl space-y-5 text-base leading-relaxed text-[var(--color-cream-muted)] sm:text-lg sm:leading-loose">
          <p>
            I’m Shivam Kumar, and when I started Layerscart in 2026, I didn’t have a fashion degree
            in my pocket—just a relentless eye for craft, and a refusal to settle for ordinary.
          </p>
          <p>
            Coming from an industrial background, two things always bothered me deeply: t-shirts
            that fade and lose their soul after just a few washes, and mobile covers whose prints
            peel away or whose grip gives up too soon. When I decided Layerscart would bring
            together crisp prints and heavyweight embroidered tees alongside precision-crafted
            mobile covers, vendor after vendor walked away—because holding both worlds to the
            highest standard meant double the time, double the patience, and twice the effort.
          </p>
          <p>
            Through closed doors, rejections, and boxes of failed samples, I refused to cut a
            single corner. After months of testing, tearing down, and refining every detail,
            Layerscart was born—built for people who care deeply about originality and lasting
            quality in everything they carry, from the shirt on their back to the phone in their
            hand.
          </p>
          <p className="pt-2 text-base italic text-[var(--color-cream)] sm:text-lg">
            — Shivam Kumar, Founder, Layerscart
          </p>
        </div>

        <p className="mt-8 text-xs uppercase tracking-[0.3em] text-[var(--color-accent-bright)]">
          {TAGLINES.hero} <span aria-hidden="true">·</span> {TAGLINES.carry}
        </p>
      </motion.div>
    </section>
  );
}
