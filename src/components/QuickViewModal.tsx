import { useEffect, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { PHONE_MODELS, TSHIRT_SIZES } from '../config/brand';
import { Product } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onOpenFullPage: (product: Product) => void;
}

export function QuickViewModal({
  product,
  onClose,
  onAddToCart,
  onOpenFullPage,
}: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [selectedModel, setSelectedModel] = useState<string>(PHONE_MODELS[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
    setSelectedSize('L');
    setSelectedModel(PHONE_MODELS[0]);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isTee = product.category === 'tshirts';
  const activeVariant = isTee ? `Size ${selectedSize}` : selectedModel;

  const handleAdd = () => {
    onAddToCart(product, activeVariant, quantity);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-[var(--color-border-strong)] bg-[var(--color-surface)] md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center border border-[var(--color-border)] bg-[#0A0A0A]/85 text-[var(--color-cream)] hover:border-[var(--color-accent-bright)] hover:text-[var(--color-accent-bright)]"
          aria-label="Close quick view"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Product Visual */}
        <div className="aspect-[3/4] w-full bg-[#0A0A0A] md:h-full">
          <ProductArtwork
            image={product.image}
            artworkVariant={product.artworkVariant}
            alt={product.name}
          />
        </div>

        {/* Purchase Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--color-cream-muted)]">
              {product.categoryLabel} <span aria-hidden="true">·</span>{' '}
              <span className="text-[var(--color-accent-bright)]">{product.tag}</span>
            </p>

            <h2
              id="quick-view-title"
              className="font-display mt-2 text-4xl leading-none text-[var(--color-cream)]"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[var(--color-cream)]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-[var(--color-cream-muted)] line-through">
                  ₹{product.compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs text-[var(--color-cream-muted)]">Incl. all taxes</span>
            </div>

            <p className="font-serif-editorial mt-4 text-sm italic text-[var(--color-cream)]/85">
              “{product.tagline}”
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[var(--color-cream-muted)]">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mt-6">
              {isTee ? (
                <div>
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                    <span className="text-[var(--color-cream)]">Select Oversized Size</span>
                    <span className="text-[var(--color-cream-muted)]">Boxy Drop-Shoulder</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-5 gap-2">
                    {TSHIRT_SIZES.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-h-[42px] border text-xs font-semibold uppercase tracking-widest transition-colors ${
                            active
                              ? 'border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                              : 'border-[var(--color-border-strong)] bg-[#0E0E0E] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]'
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
                    htmlFor="qv-phone-model"
                    className="block text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]"
                  >
                    Select Phone Model
                  </label>
                  <select
                    id="qv-phone-model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="mt-2.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#0E0E0E] px-3 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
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

            {/* Quantity Stepper */}
            <div className="mt-5 flex items-center gap-4">
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--color-cream-muted)]">
                Qty
              </span>
              <div className="inline-flex items-center border border-[var(--color-border-strong)] bg-[#0E0E0E]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-10 w-10 text-sm text-[var(--color-cream)] hover:bg-[#1C1C1C]"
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
                  className="h-10 w-10 text-sm text-[var(--color-cream)] hover:bg-[#1C1C1C]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 border-t border-[var(--color-border)] pt-5">
            <button
              type="button"
              onClick={handleAdd}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)]"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>
                  Add to Bag — ₹{(product.price * quantity).toLocaleString('en-IN')}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullPage(product);
              }}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 border border-[var(--color-border-strong)] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[var(--color-cream-muted)] transition-colors hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]"
            >
              <span>View Full Product Page</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
