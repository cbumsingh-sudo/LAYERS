import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { CartItem } from '../types';
import {
  CustomerShippingDetails,
  INDIAN_STATES,
  normalizeIndianPhone,
  normalizePincode,
  ShippingValidationErrors,
  validateShippingDetails,
} from '../utils/checkoutValidation';
import { prepareOriginalPhotoForOrder } from '../utils/customCoverStorage';
import { loadRazorpayCheckoutScript } from '../utils/razorpayLoader';

export interface ConfirmedOrderReceipt {
  orderNumber: string;
  paymentMethod: 'razorpay' | 'cod';
  status: string;
  subtotalInr: number;
  shippingFeeInr: number;
  totalInr: number;
  razorpayPaymentId?: string;
  customer: CustomerShippingDetails;
  createdAt: string;
}

interface CheckoutFormProps {
  items: CartItem[];
  shipping: CustomerShippingDetails;
  subtotal: number;
  freeShipping: boolean;
  onChangeShipping: (next: CustomerShippingDetails) => void;
  onBackToBag: () => void;
  onBuildWhatsAppUrl: (validated: CustomerShippingDetails) => string;
  onOrderConfirmed: (receipt: ConfirmedOrderReceipt) => void;
}

const STANDARD_SHIPPING_FEE = 79;

export function CheckoutForm({
  items,
  shipping,
  subtotal,
  freeShipping,
  onChangeShipping,
  onBackToBag,
  onBuildWhatsAppUrl,
  onOrderConfirmed,
}: CheckoutFormProps) {
  const [errors, setErrors] = useState<ShippingValidationErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CustomerShippingDetails, boolean>>>({});
  const [verifiedAddress, setVerifiedAddress] = useState<CustomerShippingDetails | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const shippingFee = freeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const totalPayable = subtotal + shippingFee;

  const updateField = (field: keyof CustomerShippingDetails, value: string) => {
    const nextValue =
      field === 'phone'
        ? normalizeIndianPhone(value)
        : field === 'pincode'
          ? normalizePincode(value)
          : value;

    const next = { ...shipping, [field]: nextValue };
    onChangeShipping(next);
    setVerifiedAddress(null);
    setPaymentError(null);

    if (touched[field]) {
      const nextErrors = validateShippingDetails(next);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field: keyof CustomerShippingDetails) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateShippingDetails(shipping);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleValidateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const allErrors = validateShippingDetails(shipping);
    setErrors(allErrors);
    setTouched({
      fullName: true,
      phone: true,
      addressLine1: true,
      city: true,
      state: true,
      pincode: true,
    });

    if (Object.keys(allErrors).length > 0) {
      setVerifiedAddress(null);
      return;
    }

    const cleaned: CustomerShippingDetails = {
      ...shipping,
      fullName: shipping.fullName.trim(),
      phone: normalizeIndianPhone(shipping.phone),
      addressLine1: shipping.addressLine1.trim(),
      addressLine2: shipping.addressLine2.trim(),
      city: shipping.city.trim(),
      state: shipping.state.trim(),
      pincode: normalizePincode(shipping.pincode),
    };
    onChangeShipping(cleaned);
    setVerifiedAddress(cleaned);
    setPaymentError(null);
  };

  const parseApiJsonResponse = async <T extends { ok?: boolean; error?: string; message?: string; code?: string }>(
    res: Response,
    endpoint: string
  ): Promise<T> => {
    const rawText = await res.text();
    const contentType = res.headers.get('content-type') || 'unknown';

    let parsed: T | null = null;
    try {
      parsed = JSON.parse(rawText) as T;
    } catch {
      parsed = null;
    }

    if (parsed && typeof parsed === 'object') {
      if (!res.ok || parsed.ok === false) {
        const msg = parsed.error || parsed.message || `Request failed at ${endpoint}`;
        const codeTag = parsed.code ? ` [${parsed.code}]` : '';
        throw new Error(`${msg} (HTTP ${res.status}${codeTag})`);
      }
      return parsed;
    }

    const trimmed = rawText.trim();
    const looksLikeHtml =
      contentType.includes('text/html') ||
      /^<!doctype\s+html/i.test(trimmed) ||
      /^<html/i.test(trimmed);

    if (looksLikeHtml) {
      throw new Error(
        `${endpoint} returned HTML instead of JSON (HTTP ${res.status}, ${contentType}). Ensure Netlify Functions are deployed and /api/* routes before SPA fallback.`
      );
    }

    const snippet = trimmed.replace(/\s+/g, ' ').slice(0, 220);
    throw new Error(
      `${endpoint} failed (HTTP ${res.status}, ${contentType}): ${snippet || 'Empty response'}`
    );
  };

  const handlePlaceOrder = async () => {
    if (!verifiedAddress || processing) return;
    setProcessing(true);
    setPaymentError(null);

    try {
      const preparedItems = await Promise.all(
        items.map(async (item) => {
          if (item.productId !== 'custom-cover') {
            return {
              productId: item.productId,
              quantity: item.quantity,
              variant: item.variant,
            };
          }

          const { photoUrl, fileName } = await prepareOriginalPhotoForOrder(
            item.customAssetId,
            item.customPreviewUrl
          );

          return {
            productId: item.productId,
            quantity: item.quantity,
            variant: item.variant,
            customFinish: item.customFinish,
            customCaption: item.customCaption,
            customZoom: item.customMeta?.zoom,
            customOffsetX: item.customMeta?.offsetX,
            customOffsetY: item.customMeta?.offsetY,
            customFileName: item.customMeta?.fileName || fileName,
            customOriginalPhoto: photoUrl,
          };
        })
      );

      const createRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod,
          customer: verifiedAddress,
          items: preparedItems,
        }),
      });

      const createData = await parseApiJsonResponse<{
        ok?: boolean;
        error?: string;
        message?: string;
        code?: string;
        orderNumber?: string;
        status?: string;
        subtotalInr?: number;
        shippingFeeInr?: number;
        totalInr?: number;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        createdAt?: string;
      }>(createRes, '/api/create-order');

      if (!createData.orderNumber) {
        throw new Error('Server did not return an orderNumber from /api/create-order.');
      }

      // Cash on Delivery flow
      if (paymentMethod === 'cod') {
        onOrderConfirmed({
          orderNumber: createData.orderNumber,
          paymentMethod: 'cod',
          status: createData.status || 'confirmed_cod',
          subtotalInr: createData.subtotalInr ?? subtotal,
          shippingFeeInr: createData.shippingFeeInr ?? shippingFee,
          totalInr: createData.totalInr ?? totalPayable,
          customer: verifiedAddress,
          createdAt: createData.createdAt || new Date().toISOString(),
        });
        setProcessing(false);
        return;
      }

      // Razorpay UPI / Card flow
      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay || !createData.keyId || !createData.razorpayOrderId) {
        throw new Error(
          !loaded || !window.Razorpay
            ? 'Could not load Razorpay checkout script. Check internet/CSP.'
            : 'Server response missing Razorpay keyId or razorpayOrderId.'
        );
      }

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountPaise ?? totalPayable * 100,
        currency: createData.currency || 'INR',
        name: BRAND_CONFIG.name,
        description: `Order ${createData.orderNumber}`,
        order_id: createData.razorpayOrderId,
        prefill: {
          name: verifiedAddress.fullName,
          contact: `+91${verifiedAddress.phone}`,
        },
        notes: {
          order_number: createData.orderNumber,
          pincode: verifiedAddress.pincode,
        },
        theme: {
          color: '#D7191F',
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
        handler: async (rzpResponse) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderNumber: createData.orderNumber,
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              }),
            });

            const verifyData = await parseApiJsonResponse<{
              ok?: boolean;
              verified?: boolean;
              error?: string;
              message?: string;
              code?: string;
              razorpayPaymentId?: string;
              verifiedAt?: string;
            }>(verifyRes, '/api/verify-payment');

            if (!verifyData.verified) {
              throw new Error(
                verifyData.error || 'Payment verification failed. Contact support if debited.'
              );
            }

            onOrderConfirmed({
              orderNumber: createData.orderNumber!,
              paymentMethod: 'razorpay',
              status: 'paid',
              subtotalInr: createData.subtotalInr ?? subtotal,
              shippingFeeInr: createData.shippingFeeInr ?? shippingFee,
              totalInr: createData.totalInr ?? totalPayable,
              razorpayPaymentId: verifyData.razorpayPaymentId || rzpResponse.razorpay_payment_id,
              customer: verifiedAddress,
              createdAt: verifyData.verifiedAt || new Date().toISOString(),
            });
          } catch (err) {
            setPaymentError(
              err instanceof Error ? err.message : 'Payment verification failed.'
            );
          } finally {
            setProcessing(false);
          }
        },
      });

      rzp.on?.('payment.failed', (failureResp) => {
        const desc = failureResp?.error?.description || 'Razorpay payment failed.';
        const reason = failureResp?.error?.reason ? ` (${failureResp.error.reason})` : '';
        setPaymentError(`${desc}${reason}`);
        setProcessing(false);
      });

      rzp.open();
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'Something went wrong while creating your order.'
      );
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-5 py-5">
      <button
        type="button"
        onClick={onBackToBag}
        className="mb-4 inline-flex items-center gap-1.5 self-start text-xs uppercase tracking-[0.18em] text-[var(--color-cream-muted)] hover:text-[var(--color-accent-bright)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Bag</span>
      </button>

      <div className="mb-5 border-b border-[var(--color-border)] pb-4">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-bright)]">
          {verifiedAddress ? 'Step 2 of 2 · Payment' : 'Step 1 of 2 · Delivery Details'}
        </p>
        <h3 className="font-display mt-1 text-3xl text-[var(--color-cream)]">
          {verifiedAddress ? 'PAYMENT METHOD' : 'SHIPPING ADDRESS'}
        </h3>
      </div>

      {verifiedAddress ? (
        <div className="space-y-5">
          {/* Verified Address Card */}
          <div className="border border-[var(--color-border)] bg-[#121212] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-accent-bright)]" />
                <span>Deliver To</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerifiedAddress(null);
                  setPaymentError(null);
                }}
                className="text-xs uppercase tracking-[0.16em] text-[var(--color-accent-bright)] hover:underline"
              >
                Edit
              </button>
            </div>

            <div className="mt-2.5 space-y-0.5 text-xs leading-relaxed text-[var(--color-cream-muted)]">
              <p className="text-sm font-semibold text-[var(--color-cream)]">
                {verifiedAddress.fullName}{' '}
                <span className="font-normal tabular-nums text-[var(--color-cream-muted)]">
                  · +91 {verifiedAddress.phone}
                </span>
              </p>
              <p>
                {verifiedAddress.addressLine1}
                {verifiedAddress.addressLine2 ? `, ${verifiedAddress.addressLine2}` : ''}
              </p>
              <p>
                {verifiedAddress.city}, {verifiedAddress.state} —{' '}
                <span className="tabular-nums text-[var(--color-cream)]">
                  {verifiedAddress.pincode}
                </span>
              </p>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2.5" role="radiogroup" aria-label="Choose payment method">
            <button
              type="button"
              role="radio"
              aria-checked={paymentMethod === 'razorpay'}
              onClick={() => {
                setPaymentMethod('razorpay');
                setPaymentError(null);
              }}
              className={`flex w-full items-start gap-3.5 border p-4 text-left transition-colors ${
                paymentMethod === 'razorpay'
                  ? 'border-[var(--color-accent-bright)] bg-[#160B0C]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
              }`}
            >
              <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-bright)]" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--color-cream)]">
                  Pay Online (Razorpay)
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-cream-muted)]">
                  UPI (GPay, PhonePe, Paytm), Credit / Debit Cards &amp; NetBanking
                </p>
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={paymentMethod === 'cod'}
              onClick={() => {
                setPaymentMethod('cod');
                setPaymentError(null);
              }}
              className={`flex w-full items-start gap-3.5 border p-4 text-left transition-colors ${
                paymentMethod === 'cod'
                  ? 'border-[var(--color-accent-bright)] bg-[#160B0C]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
              }`}
            >
              <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-bright)]" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--color-cream)]">
                  Cash on Delivery (COD)
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-cream-muted)]">
                  Pay cash or UPI at your doorstep upon delivery
                </p>
              </div>
            </button>
          </div>

          {/* Totals Breakdown */}
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm">
            <div className="flex items-center justify-between text-xs text-[var(--color-cream-muted)]">
              <span>Items Subtotal</span>
              <span className="tabular-nums text-[var(--color-cream)]">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[var(--color-cream-muted)]">
              <span>Pan-India Shipping</span>
              <span className="tabular-nums text-[var(--color-cream)]">
                {freeShipping ? 'FREE' : `₹${shippingFee}`}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                Total Payable
              </span>
              <span className="text-lg font-semibold tabular-nums text-[var(--color-cream)]">
                ₹{totalPayable.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {paymentError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-[var(--color-accent-bright)]/60 bg-[#1B0C0E] p-3.5 text-xs leading-relaxed text-[var(--color-cream)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
              <span>{paymentError}</span>
            </div>
          )}

          {/* Primary Payment / Confirm CTA */}
          <button
            type="button"
            disabled={processing}
            onClick={handlePlaceOrder}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] disabled:opacity-65"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : paymentMethod === 'razorpay' ? (
              <span>Pay ₹{totalPayable.toLocaleString('en-IN')} via Razorpay</span>
            ) : (
              <span>Confirm COD Order — ₹{totalPayable.toLocaleString('en-IN')}</span>
            )}
          </button>

          {/* Optional WhatsApp Fallback */}
          <a
            href={onBuildWhatsAppUrl(verifiedAddress)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[42px] w-full items-center justify-center gap-2 border border-[var(--color-border-strong)] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)] transition-colors hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Or Order on WhatsApp</span>
          </a>

          <p className="flex items-center gap-2 text-[11px] text-[var(--color-cream-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-bright)]" />
            <span>Prices &amp; signatures verified server-side via Netlify Functions.</span>
          </p>
        </div>
      ) : (
        <form onSubmit={handleValidateAddress} className="space-y-4" noValidate>
          {/* Full Name */}
          <div>
            <label
              htmlFor="checkout-name"
              className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
            >
              Full Name *
            </label>
            <input
              id="checkout-name"
              type="text"
              autoComplete="name"
              value={shipping.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              onBlur={() => handleBlur('fullName')}
              placeholder="e.g. Aarav Sharma"
              className={`mt-1.5 h-11 w-full border bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:outline-none ${
                errors.fullName
                  ? 'border-[var(--color-accent-bright)]'
                  : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent-bright)]'
              }`}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[var(--color-accent-bright)]">{errors.fullName}</p>
            )}
          </div>

          {/* 10-Digit Mobile Phone */}
          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
            >
              Mobile Number (10-digit) *
            </label>
            <div className="mt-1.5 flex">
              <span className="inline-flex h-11 items-center border border-r-0 border-[var(--color-border-strong)] bg-[#181818] px-3 text-sm tabular-nums text-[var(--color-cream-muted)]">
                +91
              </span>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={shipping.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                placeholder="9876543210"
                className={`h-11 w-full border bg-[#121212] px-3.5 text-sm tabular-nums text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:outline-none ${
                  errors.phone
                    ? 'border-[var(--color-accent-bright)]'
                    : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent-bright)]'
                }`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-[var(--color-accent-bright)]">{errors.phone}</p>
            )}
          </div>

          {/* Address Line 1 */}
          <div>
            <label
              htmlFor="checkout-addr1"
              className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
            >
              House / Flat, Street &amp; Area *
            </label>
            <input
              id="checkout-addr1"
              type="text"
              autoComplete="street-address"
              value={shipping.addressLine1}
              onChange={(e) => updateField('addressLine1', e.target.value)}
              onBlur={() => handleBlur('addressLine1')}
              placeholder="Flat 204, MG Road, Near Metro Station"
              className={`mt-1.5 h-11 w-full border bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:outline-none ${
                errors.addressLine1
                  ? 'border-[var(--color-accent-bright)]'
                  : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent-bright)]'
              }`}
            />
            {errors.addressLine1 && (
              <p className="mt-1 text-xs text-[var(--color-accent-bright)]">
                {errors.addressLine1}
              </p>
            )}
          </div>

          {/* Address Line 2 */}
          <div>
            <label
              htmlFor="checkout-addr2"
              className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
            >
              Landmark (Optional)
            </label>
            <input
              id="checkout-addr2"
              type="text"
              value={shipping.addressLine2}
              onChange={(e) => updateField('addressLine2', e.target.value)}
              placeholder="Opposite Central Mall"
              className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
            />
          </div>

          {/* City & Pincode */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-city"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
              >
                City *
              </label>
              <input
                id="checkout-city"
                type="text"
                autoComplete="address-level2"
                value={shipping.city}
                onChange={(e) => updateField('city', e.target.value)}
                onBlur={() => handleBlur('city')}
                placeholder="Bengaluru"
                className={`mt-1.5 h-11 w-full border bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:outline-none ${
                  errors.city
                    ? 'border-[var(--color-accent-bright)]'
                    : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent-bright)]'
                }`}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-[var(--color-accent-bright)]">{errors.city}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-pincode"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
              >
                Pincode (6-digit) *
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-cream-muted)]" />
                <input
                  id="checkout-pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={shipping.pincode}
                  onChange={(e) => updateField('pincode', e.target.value)}
                  onBlur={() => handleBlur('pincode')}
                  placeholder="562114"
                  className={`h-11 w-full border bg-[#121212] pl-9 pr-3 text-sm tabular-nums text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:outline-none ${
                    errors.pincode
                      ? 'border-[var(--color-accent-bright)]'
                      : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent-bright)]'
                  }`}
                />
              </div>
              {errors.pincode && (
                <p className="mt-1 text-xs text-[var(--color-accent-bright)]">{errors.pincode}</p>
              )}
            </div>
          </div>

          {/* State */}
          <div>
            <label
              htmlFor="checkout-state"
              className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
            >
              State / UT *
            </label>
            <select
              id="checkout-state"
              value={shipping.state}
              onChange={(e) => updateField('state', e.target.value)}
              onBlur={() => handleBlur('state')}
              className={`mt-1.5 h-11 w-full border bg-[#121212] px-3 text-sm text-[var(--color-cream)] focus:outline-none ${
                errors.state
                  ? 'border-[var(--color-accent-bright)]'
                  : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent-bright)]'
              }`}
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.state && (
              <p className="mt-1 text-xs text-[var(--color-accent-bright)]">{errors.state}</p>
            )}
          </div>

          <button
            type="submit"
            className="mt-2 flex min-h-[48px] w-full items-center justify-center bg-[var(--color-accent-bright)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)]"
          >
            Continue to Payment
          </button>
        </form>
      )}
    </div>
  );
}
