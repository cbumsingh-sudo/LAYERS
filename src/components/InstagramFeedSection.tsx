import { ArrowUpRight, Instagram } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { INSTAGRAM_POSTS } from '../data/products';

export function InstagramFeedSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--color-accent-bright)]">
            Community &amp; Lookbook
          </p>
          <h2 className="font-display mt-1 text-4xl text-[var(--color-cream)] sm:text-5xl">
            SEEN ON {BRAND_CONFIG.instagramHandle.toUpperCase()}
          </h2>
        </div>

        <a
          href={BRAND_CONFIG.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2.5 border border-[var(--color-cream)]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] whitespace-nowrap shrink-0"
        >
          <Instagram className="h-4 w-4" />
          <span>Follow us</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
        {INSTAGRAM_POSTS.map((post) => (
          <a
            key={post.id}
            href={BRAND_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-[3/4] overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]"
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

            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <p className="font-serif-editorial text-xs italic leading-snug text-[var(--color-cream)]">
                “{post.tagline}”
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
