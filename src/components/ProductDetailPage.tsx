import { useEffect, useState } from 'react';
import { ArrowLeft, Check, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { BRAND_CONFIG, PHONE_MODELS, TSHIRT_SIZES } from '../config/brand';
import { Product } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  onBack,
  onAddToCart,
  onSelectProduct,
}: ProductDetailPageProps) {
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [selectedModel, setSelectedModel] = useState<string>(PHONE_MODELS[0]);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setQuantity(1);
    setJustAdded(false);
  }, [product.id]);

  const isTee = product.category === 'tshirts';
  const activeVariant = isTee ? `Size ${selectedSize}` : selectedModel;

  const handleAdd = () => {
    onAddToCart(product, activeVariant, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const whatsappDirectUrl = (() => {
    const text = encodeURIComponent(
      `Hi LAYERSCART! I'd like to order:\n• ${product.name} (${activeVariant}) × ${quantity} — ₹${(
        product.price * quantity
      ).toLocaleString('en-IN')}\nPlease share payment & dispatch details.`
    );
    return `https://wa.me/${BRAND_CONFIG.whatsappPhone}?text=${text}`;
  })();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-28 pt-24 sm:px-6 sm:pb-24 lg:px-8">
      {/* Back Breadcrumb */}
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[var(--color-cream-muted)] transition-colors hover:text-[var(--color-accent-bright)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Collection</span>
      </button>

      {/* Main Contiguous PDP Split */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Gallery */}
        <div className="lg:sticky lg:top-24 lg:col-span-7">
          <div className="aspect-[3/4] w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
            <ProductArtwork
              image={product.image}
              artworkVariant={product.artworkVariant}
              alt={product.name}
            />
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-5">
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--color-cream-muted)]">
              {product.categoryLabel} <span aria-hidden="true">·</span>{' '}
              <span className="text-[var(--color-accent-bright)]">{product.tag}</span>
            </p>

            <h1 className="font-display mt-2 text-4xl leading-[0.95] text-[var(--color-cream)] sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[var(--color-cream)]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-[var(--color-cream-muted)] line-through">
                  ₹{product.compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs text-[var(--color-cream-muted)]">MRP · Incl. GST</span>
            </div>

            <p className="font-serif-editorial mt-5 border-t border-[var(--color-border)] pt-5 text-base italic text-[var(--color-cream)]">
              “{product.tagline}”
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[var(--color-cream-muted)]">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mt-7">
              {isTee ? (
                <div>
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                    <span className="font-medium text-[var(--color-cream)]">Size (Oversized)</span>
                    <span className="text-[var(--color-cream-muted)]">True Indian Street Fit</span>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {TSHIRT_SIZES.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-h-[44px] border text-xs font-semibold uppercase tracking-widest transition-colors ${
                            active
                              ? 'border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                              : 'border-[var(--color-border-strong)] bg-[#0B0B0B] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="pdp-phone-model"
                    className="block text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-cream)]"
                  >
                    Phone Model
                  </label>
                  <select
                    id="pdp-phone-model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="mt-2.5 h-12 w-full border border-[var(--color-border-strong)] bg-[#0B0B0B] px-3.5 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
                  >
                    {PHONE_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Quantity & CTA */}
            <div className="mt-6 flex items-center gap-3">
              <div className="inline-flex h-12 items-center border border-[var(--color-border-strong)] bg-[#0B0B0B]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-full w-11 text-base text-[var(--color-cream)] hover:bg-[#191919]"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm tabular-nums text-[var(--color-cream)]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="h-full w-11 text-base text-[var(--color-cream)] hover:bg-[#191919]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)]"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>
                    Add to Bag · ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </span>
                )}
              </button>
            </div>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-12 w-full items-center justify-center gap-2 border border-[var(--color-border-strong)] bg-transparent px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:text-[var(--color-accent-bright)]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Instant Order via WhatsApp</span>
            </a>

            {/* Specifications */}
            <div className="mt-8 border-t border-[var(--color-border)] pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-cream)]">
                Craft &amp; Specifications
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-cream-muted)]">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 bg-[var(--color-accent-bright)]" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-cream-muted)]">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                <span>Free delivery over ₹1,499</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                <span>Pan-India 4–6 day dispatch</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Drops */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[var(--color-border)] pt-14">
          <h2 className="font-display text-3xl text-[var(--color-cream)] sm:text-4xl">
            PAIR IT WITH
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className="group flex flex-col border border-[var(--color-border)] bg-[var(--color-surface)] text-left transition-colors hover:border-[var(--color-border-strong)]"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#0E0E0E]">
                  <ProductArtwork
                    image={item.image}
                    artworkVariant={item.artworkVariant}
                    alt={item.name}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                    {item.categoryLabel}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-cream)]">
                    {item.name}
                  </p>
                  <p className="mt-1.5 text-sm tabular-nums text-[var(--color-cream-muted)]">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-[var(--color-border-strong)] bg-[#0A0A0A]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div>
          <p className="truncate text-xs font-medium text-[var(--color-cream)]">{product.name}</p>
          <p className="text-sm font-semibold tabular-nums text-[var(--color-accent-bright)]">
            ₹{(product.price * quantity).toLocaleString('en-IN')}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="bg-[var(--color-accent-bright)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] whitespace-nowrap shrink-0"
        >
          {justAdded ? 'Added' : 'Add to Bag'}
        </button>
      </div>
    </main>
  );
}
