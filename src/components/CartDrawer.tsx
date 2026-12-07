import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  MessageCircle,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { CartItem } from '../types';
import { CustomerShippingDetails } from '../utils/checkoutValidation';
import { getOriginalCoverAsset, OriginalCoverAssetRecord } from '../utils/customCoverStorage';
import { CheckoutForm, ConfirmedOrderReceipt } from './CheckoutForm';
import { CustomerProfile } from './CustomerAuthModal';
import { ProductArtwork } from './ProductArtwork';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  customerProfile?: CustomerProfile | null;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onSaveCustomerAddress?: (addr: CustomerShippingDetails) => void;
}

const SHIPPING_STORAGE_KEY = 'layerscart_shipping_v1';

const DEFAULT_SHIPPING: CustomerShippingDetails = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
};

function loadShippingFromStorage(): CustomerShippingDetails {
  try {
    const raw = localStorage.getItem(SHIPPING_STORAGE_KEY);
    if (!raw) return DEFAULT_SHIPPING;
    return { ...DEFAULT_SHIPPING, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SHIPPING;
  }
}

export function CartDrawer({
  isOpen,
  items,
  customerProfile,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSaveCustomerAddress,
}: CartDrawerProps) {
  const [inspectAsset, setInspectAsset] = useState<OriginalCoverAssetRecord | null>(null);
  const [drawerStep, setDrawerStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [shipping, setShipping] = useState<CustomerShippingDetails>(loadShippingFromStorage);
  const [confirmedReceipt, setConfirmedReceipt] = useState<ConfirmedOrderReceipt | null>(null);

  useEffect(() => {
    if (!customerProfile) return;
    setShipping((prev) => ({
      fullName: prev.fullName || customerProfile.savedAddress?.fullName || customerProfile.fullName || '',
      phone: prev.phone || customerProfile.savedAddress?.phone || customerProfile.phone || '',
      addressLine1: prev.addressLine1 || customerProfile.savedAddress?.addressLine1 || '',
      addressLine2: prev.addressLine2 || customerProfile.savedAddress?.addressLine2 || '',
      city: prev.city || customerProfile.savedAddress?.city || '',
      state: prev.state || customerProfile.savedAddress?.state || '',
      pincode: prev.pincode || customerProfile.savedAddress?.pincode || '',
    }));
  }, [customerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(shipping));
    } catch {
      // Ignore storage errors
    }
  }, [shipping]);

  useEffect(() => {
    if (!isOpen) {
      setInspectAsset(null);
      setDrawerStep('bag');
      setConfirmedReceipt(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (inspectAsset) {
          setInspectAsset(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, inspectAsset, onClose]);

  useEffect(() => {
    if (items.length === 0 && drawerStep === 'checkout') {
      setDrawerStep('bag');
    }
  }, [items.length, drawerStep]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingRemaining = Math.max(0, BRAND_CONFIG.freeShippingThreshold - subtotal);

  const handleViewOriginal = async (assetId: string) => {
    const asset = await getOriginalCoverAsset(assetId);
    if (asset) {
      setInspectAsset(asset);
    }
  };

  const handleOrderConfirmed = (receipt: ConfirmedOrderReceipt) => {
    setConfirmedReceipt(receipt);
    setDrawerStep('confirmed');
    onSaveCustomerAddress?.(receipt.customer);
    onClearCart();
  };

  const buildWhatsAppCheckoutUrl = (validatedAddress?: CustomerShippingDetails) => {
    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.variant}${
          item.customFinish ? `, ${item.customFinish}` : ''
        }${item.customCaption ? `, Stamp: "${item.customCaption}"` : ''}${
          item.customMeta
            ? `, Zoom ${item.customMeta.zoom}% (${item.customMeta.offsetX}%, ${item.customMeta.offsetY}%)`
            : ''
        }) × ${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}`
    );

    const addressBlock = validatedAddress
      ? [
          '',
          'Delivery Address:',
          `${validatedAddress.fullName} (+91 ${validatedAddress.phone})`,
          `${validatedAddress.addressLine1}${
            validatedAddress.addressLine2 ? `, ${validatedAddress.addressLine2}` : ''
          }`,
          `${validatedAddress.city}, ${validatedAddress.state} - ${validatedAddress.pincode}`,
        ]
      : [];

    const message = [
      'Hello LAYERSCART! I would like to place an order:',
      '',
      ...lines,
      '',
      `Subtotal: ₹${subtotal.toLocaleString('en-IN')}`,
      freeShippingRemaining === 0
        ? 'Shipping: FREE'
        : 'Shipping: ₹79 (Standard Pan-India)',
      ...addressBlock,
      '',
      'Please confirm availability & UPI/COD payment details.',
    ].join('\n');

    return `https://wa.me/${BRAND_CONFIG.whatsappPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--color-border-strong)] bg-[#0B0B0B] text-[var(--color-cream)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4.5 w-4.5 text-[var(--color-accent-bright)]" />
            <h2 className="font-display text-2xl tracking-wider text-[var(--color-cream)]">
              {drawerStep === 'confirmed'
                ? 'ORDER CONFIRMED'
                : drawerStep === 'checkout'
                  ? 'CHECKOUT'
                  : `YOUR BAG (${items.reduce((acc, i) => acc + i.quantity, 0)})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border)] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]"
            aria-label="Close shopping bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {drawerStep === 'confirmed' && confirmedReceipt ? (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-5 py-6">
            <div className="space-y-5">
              <div className="border border-[var(--color-border-accent)] bg-[#140B0C] p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--color-accent-bright)]" />
                <p className="mt-3 text-xs uppercase tracking-[0.24em] text-[var(--color-cream-muted)]">
                  Thank You, {confirmedReceipt.customer.fullName}
                </p>
                <h3 className="font-display mt-1 text-3xl text-[var(--color-cream)]">
                  ORDER #{confirmedReceipt.orderNumber}
                </h3>
                <p className="mt-2 text-xs text-[var(--color-cream-muted)]">
                  {confirmedReceipt.paymentMethod === 'razorpay'
                    ? 'Online payment verified securely via Razorpay.'
                    : 'Cash on Delivery confirmed — preparing your dispatch.'}
                </p>
              </div>

              <div className="space-y-2.5 border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--color-cream-muted)]">Payment Method</span>
                  <span className="font-semibold uppercase text-[var(--color-cream)]">
                    {confirmedReceipt.paymentMethod === 'razorpay'
                      ? 'Razorpay (Paid)'
                      : 'Cash on Delivery'}
                  </span>
                </div>
                {confirmedReceipt.razorpayPaymentId && (
                  <div className="flex justify-between">
                    <span className="text-[var(--color-cream-muted)]">Payment ID</span>
                    <span className="tabular-nums text-[var(--color-cream)]">
                      {confirmedReceipt.razorpayPaymentId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--color-border)] pt-2.5">
                  <span className="text-[var(--color-cream-muted)]">Total Amount</span>
                  <span className="text-sm font-semibold tabular-nums text-[var(--color-cream)]">
                    ₹{confirmedReceipt.totalInr.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs leading-relaxed text-[var(--color-cream-muted)]">
                <p className="font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)]">
                  Shipping Address
                </p>
                <p className="mt-1.5">
                  {confirmedReceipt.customer.fullName} · +91 {confirmedReceipt.customer.phone}
                </p>
                <p>
                  {confirmedReceipt.customer.addressLine1}
                  {confirmedReceipt.customer.addressLine2
                    ? `, ${confirmedReceipt.customer.addressLine2}`
                    : ''}
                </p>
                <p>
                  {confirmedReceipt.customer.city}, {confirmedReceipt.customer.state} —{' '}
                  {confirmedReceipt.customer.pincode}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[48px] w-full bg-[var(--color-accent-bright)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] hover:bg-[var(--color-accent)]"
            >
              Continue Shopping
            </button>
          </div>
        ) : drawerStep === 'checkout' && items.length > 0 ? (
          <CheckoutForm
            items={items}
            shipping={shipping}
            subtotal={subtotal}
            freeShipping={freeShippingRemaining === 0}
            onChangeShipping={setShipping}
            onBackToBag={() => setDrawerStep('bag')}
            onBuildWhatsAppUrl={(validated) => buildWhatsAppCheckoutUrl(validated)}
            onOrderConfirmed={handleOrderConfirmed}
          />
        ) : (
          <>
            {/* Shipping Notice */}
            {items.length > 0 && (
              <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-xs text-[var(--color-cream-muted)]">
                {freeShippingRemaining === 0 ? (
                  <span className="text-[var(--color-cream)]">
                    Complimentary Pan-India shipping unlocked.
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="tabular-nums text-[var(--color-cream)]">
                      ₹{freeShippingRemaining.toLocaleString('en-IN')}
                    </strong>{' '}
                    more for free Pan-India delivery.
                  </span>
                )}
              </div>
            )}

            {/* Original Photo Inspector Preview */}
            {inspectAsset && (
              <div className="border-b border-[var(--color-border-accent)] bg-[#140B0C] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)]">
                    Saved Original: {inspectAsset.fileName}
                  </p>
                  <button
                    type="button"
                    onClick={() => setInspectAsset(null)}
                    className="text-xs uppercase tracking-wider text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={inspectAsset.originalDataUrl}
                    alt="Saved original upload"
                    className="h-20 w-20 border border-[var(--color-border)] bg-black object-contain"
                  />
                  <div className="flex-1 text-xs text-[var(--color-cream-muted)]">
                    {inspectAsset.naturalWidth > 0 && (
                      <p className="tabular-nums">
                        Resolution: {inspectAsset.naturalWidth}×{inspectAsset.naturalHeight}px
                      </p>
                    )}
                    <a
                      href={inspectAsset.originalDataUrl}
                      download={inspectAsset.fileName || 'layerscart-original.png'}
                      className="mt-2 inline-flex items-center gap-1.5 border border-[var(--color-border-strong)] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream)] hover:border-[var(--color-accent-bright)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Original</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag
                    className="h-10 w-10 text-[var(--color-cream-muted)]/50"
                    strokeWidth={1.3}
                  />
                  <p className="font-display mt-4 text-3xl text-[var(--color-cream)]">
                    YOUR BAG IS EMPTY
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[var(--color-cream-muted)]">
                    Explore Drop 01 oversized tees or design a custom printed cover for your phone.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 bg-[var(--color-accent-bright)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] hover:bg-[var(--color-accent)]"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.cartItemId}
                      className="flex gap-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
                    >
                      <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#0A0A0A]">
                        <ProductArtwork
                          image={item.image}
                          artworkVariant={item.artworkVariant}
                          customPreviewUrl={item.customPreviewUrl}
                          alt={item.name}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold leading-snug text-[var(--color-cream)]">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartItemId)}
                              className="text-[var(--color-cream-muted)] hover:text-[var(--color-accent-bright)]"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--color-cream-muted)]">
                            {item.variant}
                            {item.customFinish ? ` · ${item.customFinish}` : ''}
                          </p>
                          {item.customCaption && (
                            <p className="mt-0.5 text-[11px] italic text-[var(--color-cream-muted)]">
                              Stamp: “{item.customCaption}”
                            </p>
                          )}
                          {item.customMeta && (
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--color-cream-muted)]">
                              <span className="tabular-nums">
                                Zoom {item.customMeta.zoom}% · ({item.customMeta.offsetX}%,{' '}
                                {item.customMeta.offsetY}%)
                              </span>
                              {item.customAssetId && (
                                <button
                                  type="button"
                                  onClick={() => handleViewOriginal(item.customAssetId!)}
                                  className="text-[var(--color-accent-bright)] underline-offset-2 hover:underline"
                                >
                                  Original Photo Saved
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[var(--color-border-strong)] bg-[#0A0A0A]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartItemId, -1)}
                              className="h-7 w-7 text-xs text-[var(--color-cream)] hover:bg-[#191919]"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="w-7 text-center text-xs tabular-nums text-[var(--color-cream)]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartItemId, 1)}
                              className="h-7 w-7 text-xs text-[var(--color-cream)] hover:bg-[#191919]"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-sm font-semibold tabular-nums text-[var(--color-cream)]">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer / Checkout & WhatsApp */}
            {items.length > 0 && (
              <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--color-cream-muted)]">
                    Subtotal
                  </span>
                  <span className="text-xl font-semibold tabular-nums text-[var(--color-cream)]">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--color-cream-muted)]">
                  Pay via Razorpay (UPI / Card), Cash on Delivery, or WhatsApp.
                </p>

                <button
                  type="button"
                  onClick={() => setDrawerStep('checkout')}
                  className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href={buildWhatsAppCheckoutUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 border border-[var(--color-border-strong)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] hover:text-[var(--color-accent-bright)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Quick Order via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={onClearCart}
                  className="mt-2.5 w-full py-1.5 text-[11px] uppercase tracking-[0.18em] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
                >
                  Clear Bag
                </button>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
