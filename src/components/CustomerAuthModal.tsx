import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { CustomerShippingDetails, normalizeIndianPhone } from '../utils/checkoutValidation';

export interface CustomerProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  savedAddress: Partial<CustomerShippingDetails>;
  createdAt?: string;
}

export interface CustomerOrderSummary {
  order_number: string;
  payment_method: 'razorpay' | 'cod';
  status: string;
  total_inr: number;
  tracking_note?: string | null;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    variant: string;
    unitPriceInr: number;
  }>;
  created_at: string;
}

interface CustomerAuthModalProps {
  isOpen: boolean;
  customer: CustomerProfile | null;
  orders: CustomerOrderSummary[];
  ordersLoading: boolean;
  onClose: () => void;
  onAuthenticated: (
    token: string,
    profile: CustomerProfile,
    orders: CustomerOrderSummary[]
  ) => void;
  onRefreshAccount: () => void;
  onLogout: () => void;
}

function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CustomerAuthModal({
  isOpen,
  customer,
  orders,
  ordersLoading,
  onClose,
  onAuthenticated,
  onRefreshAccount,
  onLogout,
}: CustomerAuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = normalizeIndianPhone(phone);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setError('Choose a password of at least 6 characters.');
        return;
      }
    } else if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/customer-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: mode,
          fullName: fullName.trim(),
          phone: cleanPhone,
          email: email.trim(),
          password,
        }),
      });

      const rawText = await res.text();
      let data: {
        ok?: boolean;
        token?: string;
        customer?: CustomerProfile;
        orders?: CustomerOrderSummary[];
        error?: string;
      } | null = null;

      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }

      if (!data) {
        throw new Error(
          'Customer Sign In API is active once deployed on Netlify with Supabase (run updated supabase/schema.sql).'
        );
      }

      if (!res.ok || !data.ok || !data.token || !data.customer) {
        throw new Error(data.error || 'Could not sign in.');
      }

      setPassword('');
      onAuthenticated(data.token, data.customer, data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={customer ? 'My Account' : 'Sign In or Create Account'}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col border border-[var(--color-border-strong)] bg-[#0B0B0B] text-[var(--color-cream)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <User className="h-4.5 w-4.5 text-[var(--color-accent-bright)]" />
            <h2 className="font-display text-2xl tracking-wider text-[var(--color-cream)]">
              {customer
                ? `HI, ${customer.fullName.split(' ')[0].toUpperCase()}`
                : mode === 'login'
                  ? 'SIGN IN'
                  : 'CREATE ACCOUNT'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border)] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]"
            aria-label="Close account modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {customer ? (
            <div className="space-y-5">
              {/* Profile Summary Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <p className="text-sm font-semibold text-[var(--color-cream)]">
                      {customer.fullName}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs tabular-nums text-[var(--color-cream-muted)]">
                    +91 {customer.phone}
                    {customer.email ? ` · ${customer.email}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--color-border-strong)] bg-[#121212] px-3 text-xs uppercase tracking-[0.14em] text-[var(--color-cream-muted)] hover:border-[var(--color-accent-bright)] hover:text-[var(--color-cream)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Saved Delivery Address */}
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs">
                <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-bright)]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Saved Delivery Address</span>
                </div>
                {customer.savedAddress?.addressLine1 ? (
                  <p className="mt-2 leading-relaxed text-[var(--color-cream-muted)]">
                    {customer.savedAddress.fullName || customer.fullName} · +91{' '}
                    {customer.savedAddress.phone || customer.phone}
                    <br />
                    {customer.savedAddress.addressLine1}
                    {customer.savedAddress.addressLine2
                      ? `, ${customer.savedAddress.addressLine2}`
                      : ''}
                    <br />
                    {customer.savedAddress.city}, {customer.savedAddress.state} —{' '}
                    {customer.savedAddress.pincode}
                  </p>
                ) : (
                  <p className="mt-2 text-[var(--color-cream-muted)]">
                    No saved address yet — your shipping address will automatically save here after
                    your next checkout.
                  </p>
                )}
              </div>

              {/* Customer Orders */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                    My Orders ({orders.length})
                  </h3>
                  <button
                    type="button"
                    disabled={ordersLoading}
                    onClick={onRefreshAccount}
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)] hover:text-[var(--color-accent-bright)] disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${ordersLoading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {ordersLoading && orders.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 border border-[var(--color-border)] bg-[var(--color-surface)] py-8 text-xs text-[var(--color-cream-muted)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--color-accent-bright)]" />
                    <span>Loading your orders...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-8 text-center">
                    <Package className="h-8 w-8 text-[var(--color-cream-muted)]/50" />
                    <p className="mt-2 text-xs text-[var(--color-cream-muted)]">
                      No orders found for +91 {customer.phone} yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.order_number}
                        className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-[var(--color-cream)]">
                            {order.order_number}
                          </span>
                          <span className="border border-[var(--color-accent-bright)]/50 bg-[#180A0C] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-cream)]">
                            {order.status.replace('_', ' ')}
                          </span>
                        </div>

                        <p className="mt-1 text-[11px] text-[var(--color-cream-muted)]">
                          {formatOrderDate(order.created_at)} ·{' '}
                          {order.payment_method === 'razorpay' ? 'Online Paid' : 'Cash on Delivery'}
                        </p>

                        <ul className="mt-2.5 space-y-1 border-t border-[var(--color-border)] pt-2 text-[var(--color-cream-muted)]">
                          {order.items?.map((item, idx) => (
                            <li
                              key={`${order.order_number}-${item.productId}-${idx}`}
                              className="flex justify-between gap-2"
                            >
                              <span>
                                {item.name} ({item.variant}) × {item.quantity}
                              </span>
                              <span className="tabular-nums text-[var(--color-cream)]">
                                ₹{(item.unitPriceInr * item.quantity).toLocaleString('en-IN')}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-2.5 flex items-center justify-between border-t border-[var(--color-border)] pt-2 font-semibold text-[var(--color-cream)]">
                          <span>Total Paid / Payable</span>
                          <span className="tabular-nums">
                            ₹{order.total_inr.toLocaleString('en-IN')}
                          </span>
                        </div>

                        {order.tracking_note && (
                          <p className="mt-2 border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-1.5 text-[11px] text-emerald-200">
                            Tracking: {order.tracking_note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Sign In / Create Account Switcher */}
              <div className="grid grid-cols-2 border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`min-h-[44px] text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                    mode === 'login'
                      ? 'bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`min-h-[44px] text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                    mode === 'signup'
                      ? 'bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <p className="text-xs leading-relaxed text-[var(--color-cream-muted)]">
                {mode === 'login'
                  ? 'Sign in with your 10-digit mobile number to view your orders and auto-fill checkout.'
                  : 'Create your LAYERSCART account for faster checkout and instant order history.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="cust-name"
                      className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="cust-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="cust-phone"
                    className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                  >
                    Mobile Number (10-digit) *
                  </label>
                  <div className="mt-1.5 flex">
                    <span className="inline-flex h-11 items-center border border-r-0 border-[var(--color-border-strong)] bg-[#181818] px-3 text-sm tabular-nums text-[var(--color-cream-muted)]">
                      +91
                    </span>
                    <input
                      id="cust-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(normalizeIndianPhone(e.target.value))}
                      placeholder="9876543210"
                      className="h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3.5 text-sm tabular-nums text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                    />
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="cust-email"
                      className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="cust-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="cust-password"
                    className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                  >
                    Password {mode === 'signup' ? '(Min 6 chars) *' : '*'}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="cust-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] pl-3.5 pr-11 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 border border-[var(--color-accent-bright)]/60 bg-[#1B0C0E] p-3 text-xs text-[var(--color-cream)]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Please Wait...</span>
                    </>
                  ) : (
                    <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
