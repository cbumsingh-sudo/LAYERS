import { ArrowUpRight, Instagram } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { INSTAGRAM_POSTS } from '../data/products';

export function InstagramFeedSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-5 flex flex-row items-end justify-between gap-3 border-b border-[var(--color-border)] pb-4 sm:mb-10 sm:gap-5 sm:pb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-accent-bright)] sm:text-xs sm:tracking-[0.28em]">
            Community &amp; Lookbook
          </p>
          <h2 className="font-display mt-0.5 text-3xl text-[var(--color-cream)] sm:mt-1 sm:text-5xl">
            SEEN ON {BRAND_CONFIG.instagramHandle.toUpperCase()}
          </h2>
        </div>

        <a
          href={BRAND_CONFIG.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--color-cream)]/45 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] whitespace-nowrap shrink-0 sm:min-h-[44px] sm:gap-2.5 sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.2em]"
        >
          <Instagram className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>Follow us</span>
          <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </a>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:pb-0 lg:grid-cols-6">
        {INSTAGRAM_POSTS.map((post) => (
          <a
            key={post.id}
            href={BRAND_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-[3/4] w-[42vw] max-w-[168px] shrink-0 snap-start overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] sm:w-auto sm:max-w-none"
            aria-label={`View Instagram post: ${post.caption}`}
          >
            {post.image && (
              <img
                src={post.image}
                alt={post.caption}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-100" />
            <div className="absolute inset-0 bg-[var(--color-accent)]/0 transition-colors duration-300 group-hover:bg-[var(--color-accent)]/25" />

            <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3.5">
              <p className="font-serif-editorial text-[11px] italic leading-snug text-[var(--color-cream)] sm:text-xs">
                “{post.tagline}”
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
