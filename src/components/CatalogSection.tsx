import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronDown, ChevronUp, Eye, Plus, SearchX } from 'lucide-react';
import { Product, ProductCategory, SortOption } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface CatalogSectionProps {
  products: Product[];
  activeCategory: 'all' | ProductCategory;
  onCategoryChange: (cat: 'all' | ProductCategory) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  searchQuery: string;
  onClearSearch: () => void;
  onQuickView: (product: Product) => void;
  onOpenProductPage: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function CatalogSection({
  products,
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  searchQuery,
  onClearSearch,
  onQuickView,
  onOpenProductPage,
  onQuickAdd,
}: CatalogSectionProps) {
  const [showAllMobile, setShowAllMobile] = useState(false);

  const isFiltering = Boolean(searchQuery.trim());
  const canCollapseOnMobile = !isFiltering && products.length > 4;

  return (
    <section id="shop" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-24 lg:px-8">
      {/* Header & Controls */}
      <div className="mb-5 flex flex-col gap-3.5 border-b border-[var(--color-border)] pb-4 sm:mb-10 sm:gap-6 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-accent-bright)] sm:text-xs sm:tracking-[0.28em]">
            Featured Collection
          </p>
          <h2 className="font-display mt-0.5 text-3xl text-[var(--color-cream)] sm:mt-1 sm:text-5xl">
            DROP 01 <span className="text-[var(--color-cream-muted)]">/ 2026</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          {/* Category Filter Buttons */}
          <div
            className="inline-flex items-center border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 sm:p-1"
            role="tablist"
            aria-label="Filter products by category"
          >
            {(
              [
                { id: 'all', label: 'All Drops' },
                { id: 'tshirts', label: 'T-Shirts' },
                { id: 'covers', label: 'Covers' },
              ] as const
            ).map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(tab.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 sm:px-3.5 sm:py-2 sm:text-xs sm:tracking-[0.16em] ${
                    active
                      ? 'bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                      : 'text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="hidden text-xs uppercase tracking-[0.18em] text-[var(--color-cream-muted)] whitespace-nowrap sm:inline"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-9 border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[11px] uppercase tracking-[0.12em] text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none sm:h-10 sm:px-3 sm:text-xs sm:tracking-[0.14em]"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Search Indicator */}
      {searchQuery.trim() && (
        <div className="mb-5 flex items-center justify-between border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs sm:mb-8 sm:py-3 sm:text-sm">
          <p className="text-[var(--color-cream-muted)]">
            Showing results for{' '}
            <span className="font-medium text-[var(--color-cream)]">“{searchQuery}”</span> (
            {products.length})
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="text-xs uppercase tracking-[0.18em] text-[var(--color-accent-bright)] hover:underline"
          >
            Reset Search
          </button>
        </div>
      )}

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center sm:py-20">
          <SearchX className="h-9 w-9 text-[var(--color-cream-muted)]" strokeWidth={1.4} />
          <h3 className="font-display mt-4 text-3xl text-[var(--color-cream)]">
            NO PIECES MATCH YOUR FILTER
          </h3>
          <p className="mt-2 max-w-md text-sm text-[var(--color-cream-muted)]">
            Try switching back to All Drops or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all');
              onClearSearch();
            }}
            className="mt-6 bg-[var(--color-accent-bright)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] hover:bg-[var(--color-accent)]"
          >
            View All Drops
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {products.map((product, index) => {
              const hiddenOnMobile = canCollapseOnMobile && !showAllMobile && index >= 4;
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.04, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`${
                    hiddenOnMobile ? 'hidden sm:flex' : 'flex'
                  } group flex-col border border-[var(--color-border)] bg-[var(--color-surface)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)]`}
                >
                  {/* Image / Visual Frame */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E0E0E]">
                    <button
                      type="button"
                      onClick={() => onOpenProductPage(product)}
                      className="block h-full w-full text-left"
                      aria-label={`View ${product.name} product page`}
                    >
                      <ProductArtwork
                        image={product.image}
                        artworkVariant={product.artworkVariant}
                        alt={product.name}
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </button>

                    {/* Hover Quick-View Action */}
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center border border-[var(--color-cream)]/25 bg-[#0A0A0A]/80 text-[var(--color-cream)] opacity-100 backdrop-blur-sm transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] sm:right-3 sm:top-3 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                      aria-label={`Quick view ${product.name}`}
                      title="Quick View"
                    >
                      <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                  </div>

                  {/* Uniform Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-5">
                    <div>
                      {/* Clean unboxed metadata (Zero-pill discipline) */}
                      <div className="flex items-center gap-1.5 truncate text-[9px] uppercase tracking-[0.12em] text-[var(--color-cream-muted)] sm:gap-2 sm:text-[11px] sm:tracking-[0.16em]">
                        <span className="truncate">{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0 text-[var(--color-accent-bright)]">{product.tag}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenProductPage(product)}
                        className="mt-1 flex w-full items-start justify-between gap-1.5 text-left group/title sm:mt-2 sm:gap-2"
                      >
                        <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--color-cream)] transition-colors group-hover/title:text-[var(--color-accent-bright)] sm:text-base">
                          {product.name}
                        </h3>
                        <ArrowUpRight className="mt-0.5 hidden h-4 w-4 shrink-0 text-[var(--color-cream-muted)] opacity-0 transition-opacity group-hover/title:opacity-100 sm:block" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex flex-col gap-2 border-t border-[var(--color-border)] pt-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
                      <div className="flex items-baseline gap-1.5 tabular-nums sm:gap-2">
                        <span className="text-sm font-semibold text-[var(--color-cream)] sm:text-base">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.compareAtPrice && (
                          <span className="text-[11px] text-[var(--color-cream-muted)]/70 line-through sm:text-xs">
                            ₹{product.compareAtPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          product.category === 'tshirts' || product.category === 'covers'
                            ? onQuickView(product)
                            : onQuickAdd(product)
                        }
                        className="inline-flex min-h-[34px] w-full items-center justify-center gap-1 border border-[var(--color-border-strong)] bg-[#181818] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:bg-[var(--color-accent-bright)] whitespace-nowrap shrink-0 sm:min-h-[38px] sm:w-auto sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] sm:tracking-[0.15em]"
                      >
                        <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {canCollapseOnMobile && (
            <div className="mt-4 flex justify-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllMobile((prev) => !prev)}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:text-[var(--color-accent-bright)]"
              >
                {showAllMobile ? (
                  <>
                    <span>Show Less Drops</span>
                    <ChevronUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    <span>View All {products.length} Drops</span>
                    <ChevronDown className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
