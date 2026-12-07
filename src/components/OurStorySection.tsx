import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { TAGLINES } from '../config/brand';

export function OurStorySection() {
  const [expandedMobile, setExpandedMobile] = useState(false);

  return (
    <section
      id="our-story"
      className="relative overflow-hidden border-y border-[var(--color-border)] bg-[var(--color-surface)] py-10 sm:py-28"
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
        <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--color-cream-muted)] sm:text-xs sm:tracking-[0.32em]">
          Our Story · Est. 2026
        </p>

        {/* Horizontal Crimson Accent Rule */}
        <div className="mx-auto my-3.5 h-[2px] w-16 bg-[var(--color-accent-bright)] sm:my-6 sm:w-20" />

        <blockquote
          className="font-serif-editorial text-xl italic leading-relaxed text-[var(--color-cream)] sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          “{TAGLINES.poem}”
        </blockquote>

        <div className="font-serif-editorial mx-auto mt-5 max-w-2xl space-y-3.5 text-sm leading-relaxed text-[var(--color-cream-muted)] sm:mt-8 sm:space-y-5 sm:text-lg sm:leading-loose">
          <p>
            I’m Shivam Kumar, and when I started Layerscart in 2026, I didn’t have a fashion degree
            in my pocket—just a relentless eye for craft, and a refusal to settle for ordinary.
          </p>
          <p className={expandedMobile ? 'block' : 'hidden sm:block'}>
            Coming from an industrial background, two things always bothered me deeply: t-shirts
            that fade and lose their soul after just a few washes, and mobile covers whose prints
            peel away or whose grip gives up too soon. When I decided Layerscart would bring
            together crisp prints and heavyweight embroidered tees alongside precision-crafted
            mobile covers, vendor after vendor walked away—because holding both worlds to the
            highest standard meant double the time, double the patience, and twice the effort.
          </p>
          <p className={expandedMobile ? 'block' : 'hidden sm:block'}>
            Through closed doors, rejections, and boxes of failed samples, I refused to cut a
            single corner. After months of testing, tearing down, and refining every detail,
            Layerscart was born—built for people who care deeply about originality and lasting
            quality in everything they carry, from the shirt on their back to the phone in their
            hand.
          </p>
          <p className="pt-1 text-sm italic text-[var(--color-cream)] sm:pt-2 sm:text-lg">
            — Shivam Kumar, Founder, Layerscart
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpandedMobile((prev) => !prev)}
          className="mt-4 inline-flex items-center gap-1.5 border border-[var(--color-border-strong)] px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:text-[var(--color-accent-bright)] sm:hidden"
        >
          <span>{expandedMobile ? 'Show Less' : 'Read Full Story'}</span>
          {expandedMobile ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-[var(--color-accent-bright)] sm:mt-8 sm:text-xs sm:tracking-[0.3em]">
          {TAGLINES.hero} <span aria-hidden="true">·</span> {TAGLINES.carry}
        </p>
      </motion.div>
    </section>
  );
}
