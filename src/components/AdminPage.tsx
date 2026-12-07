import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Image as ImageIcon,
  Loader2,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { AdminProductsTab } from './AdminProductsTab';

type AuthMode = 'loading' | 'env' | 'claimed' | 'setup_required' | 'db_missing' | 'offline_preview';

type OrderStatus =
  | 'pending_payment'
  | 'confirmed_cod'
  | 'paid'
  | 'printing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

interface AdminOrderItem {
  productId: string;
  name: string;
  unitPriceInr: number;
  quantity: number;
  variant: string;
  customFinish?: string;
  customCaption?: string;
  customZoom?: number;
  customOffsetX?: number;
  customOffsetY?: number;
  customFileName?: string;
  customOriginalPhoto?: string;
}

interface AdminOrderRow {
  order_number: string;
  customer_name: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: 'razorpay' | 'cod';
  status: OrderStatus;
  subtotal_inr: number;
  shipping_fee_inr: number;
  discount_inr: number;
  total_inr: number;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  tracking_note?: string | null;
  items: AdminOrderItem[];
  created_at: string;
  updated_at: string;
}

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'pending_payment', label: 'Pending Payment' },
  { value: 'confirmed_cod', label: 'Confirmed (COD)' },
  { value: 'paid', label: 'Paid (Online)' },
  { value: 'printing', label: 'Printing / Packing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  pending_payment: 'border-amber-500/40 bg-amber-950/30 text-amber-200',
  confirmed_cod: 'border-sky-500/40 bg-sky-950/30 text-sky-200',
  paid: 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200',
  printing: 'border-purple-500/40 bg-purple-950/30 text-purple-200',
  shipped: 'border-indigo-500/40 bg-indigo-950/30 text-indigo-200',
  delivered: 'border-emerald-400/60 bg-emerald-950/50 text-emerald-100',
  cancelled: 'border-red-500/50 bg-red-950/40 text-red-200',
};

function isSafeImageSrc(src?: string): boolean {
  if (!src) return false;
  return src.startsWith('data:image/') || src.startsWith('/assets/') || src.startsWith('/src/assets/');
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface AdminPageProps {
  onBackToStore: () => void;
  onCatalogUpdated: () => void;
}

export function AdminPage({ onBackToStore, onCatalogUpdated }: AdminPageProps) {
  // Keep admin token strictly in React memory (never persisted to localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const [draftStatuses, setDraftStatuses] = useState<Record<string, OrderStatus>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingOrder, setSavingOrder] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const checkAuthMode = useCallback(async () => {
    setAuthMode('loading');
    setAuthError(null);
    try {
      const res = await fetch('/api/admin-auth');
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        setAuthMode('offline_preview');
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        mode?: 'env' | 'claimed' | 'setup_required' | 'db_missing';
      };
      if (data.mode) {
        setAuthMode(data.mode);
      } else {
        setAuthMode('db_missing');
      }
    } catch {
      setAuthMode('offline_preview');
    }
  }, []);

  useEffect(() => {
    void checkAuthMode();
  }, [checkAuthMode]);

  const fetchOrders = useCallback(async (token: string) => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await fetch('/api/admin-orders', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        orders?: AdminOrderRow[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not load orders.');
      }
      const list = Array.isArray(data.orders) ? data.orders : [];
      setOrders(list);

      const nextStatuses: Record<string, OrderStatus> = {};
      const nextNotes: Record<string, string> = {};
      for (const order of list) {
        nextStatuses[order.order_number] = order.status;
        nextNotes[order.order_number] = order.tracking_note || '';
      }
      setDraftStatuses(nextStatuses);
      setDraftNotes(nextNotes);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'setup_required') {
      if (password.length < 8) {
        setAuthError('Choose a password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setAuthError('Enter your admin password.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: authMode === 'setup_required' ? 'setup' : 'login',
          password,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setPassword('');
      setConfirmPassword('');
      setAdminToken(data.token);
      if (authMode === 'setup_required') {
        setAuthMode('claimed');
      }
      await fetchOrders(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveOrderUpdate = async (orderNumber: string) => {
    if (!adminToken || savingOrder) return;
    setSavingOrder(orderNumber);
    setOrdersError(null);
    setSavedBanner(null);

    try {
      const res = await fetch('/api/admin-orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          orderNumber,
          status: draftStatuses[orderNumber],
          trackingNote: draftNotes[orderNumber] ?? '',
        }),
      });

      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        order?: AdminOrderRow;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.order) {
        throw new Error(data.error || 'Could not update order.');
      }

      setOrders((prev) =>
        prev.map((row) => (row.order_number === orderNumber ? data.order! : row))
      );
      setSavedBanner(`Updated ${orderNumber}`);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Failed to update order.');
    } finally {
      setSavingOrder(null);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setOrders([]);
    setExpandedOrder(null);
  };

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const confirmedRevenue = orders
      .filter((o) => o.status !== 'cancelled' && o.status !== 'pending_payment')
      .reduce((sum, o) => sum + (o.total_inr || 0), 0);
    const pendingDispatch = orders.filter(
      (o) => o.status === 'confirmed_cod' || o.status === 'paid' || o.status === 'printing'
    ).length;
    const customCoverOrders = orders.filter((o) =>
      o.items?.some((item) => item.productId === 'custom-cover')
    ).length;
    return { totalOrders, confirmedRevenue, pendingDispatch, customCoverOrders };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q) ||
        order.pincode.toLowerCase().includes(q)
      );
    });
  }, [orders, searchTerm, statusFilter]);

  return (
    <main className="min-h-[85vh] bg-[var(--color-bg)] pt-24 pb-20 text-[var(--color-cream)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div>
            <button
              type="button"
              onClick={onBackToStore}
              className="mb-2 inline-flex min-h-[36px] items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[var(--color-cream-muted)] transition-colors hover:text-[var(--color-accent-bright)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Store</span>
            </button>
            <h1 className="font-display text-4xl tracking-wide text-[var(--color-cream)] sm:text-5xl">
              STORE ADMIN
            </h1>
          </div>

          {adminToken && (
            <div className="flex flex-wrap items-center gap-2.5">
              {activeTab === 'orders' && (
                <button
                  type="button"
                  onClick={() => void fetchOrders(adminToken)}
                  disabled={ordersLoading}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-xs uppercase tracking-[0.16em] text-[var(--color-cream)] transition-colors hover:border-[var(--color-accent-bright)] disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)] transition-colors hover:border-[var(--color-accent-bright)] hover:text-[var(--color-cream)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Unauthenticated Views */}
        {!adminToken ? (
          <div className="mx-auto max-w-md border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
            {authMode === 'loading' && (
              <div className="flex items-center justify-center gap-3 py-10 text-sm text-[var(--color-cream-muted)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent-bright)]" />
                <span>Checking admin access...</span>
              </div>
            )}

            {authMode === 'offline_preview' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-[var(--color-accent-bright)]">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em]">
                    Netlify Functions Required
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-cream-muted)]">
                  The Admin API (<code className="text-[var(--color-cream)]">/api/admin-auth</code>{' '}
                  &amp; <code className="text-[var(--color-cream)]">/api/admin-orders</code>) runs
                  on Netlify Functions with your Supabase PostgreSQL database. Once deployed on
                  Netlify (or running locally via <code className="text-[var(--color-cream)]">netlify dev</code>),
                  you can sign in here to manage orders and download custom cover photos.
                </p>
              </div>
            )}

            {authMode === 'db_missing' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-[var(--color-accent-bright)]">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em]">
                    Connect Supabase Database First
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-cream-muted)]">
                  Set <code className="text-[var(--color-cream)]">SUPABASE_URL</code> and{' '}
                  <code className="text-[var(--color-cream)]">SUPABASE_SERVICE_ROLE_KEY</code> in
                  Netlify Environment Variables, and execute{' '}
                  <code className="text-[var(--color-cream)]">supabase/schema.sql</code> in your
                  Supabase SQL Editor.
                </p>
                <button
                  type="button"
                  onClick={() => void checkAuthMode()}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-border-strong)] px-4 text-xs uppercase tracking-[0.18em] text-[var(--color-cream)] hover:border-[var(--color-accent-bright)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Recheck Connection</span>
                </button>
              </div>
            )}

            {(authMode === 'env' || authMode === 'claimed' || authMode === 'setup_required') && (
              <form onSubmit={handleAuthSubmit} className="space-y-5" noValidate>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center border border-[var(--color-accent-bright)]/40 bg-[#180A0C]">
                    <Lock className="h-4 w-4 text-[var(--color-accent-bright)]" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl text-[var(--color-cream)]">
                      {authMode === 'setup_required' ? 'SET ADMIN PASSWORD' : 'ADMIN SIGN IN'}
                    </h2>
                    <p className="text-xs text-[var(--color-cream-muted)]">
                      {authMode === 'setup_required'
                        ? 'First-time setup: claim your store admin password.'
                        : 'Protected store order & custom print queue.'}
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                  >
                    {authMode === 'setup_required' ? 'Create Password (min 8 chars)' : 'Password'}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete={
                      authMode === 'setup_required' ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                  />
                </div>

                {authMode === 'setup_required' && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="admin-password-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                    />
                  </div>
                )}

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 border border-[var(--color-accent-bright)]/60 bg-[#1B0C0E] p-3 text-xs text-[var(--color-cream)]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] disabled:opacity-65"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>
                        {authMode === 'setup_required' ? 'Save Password & Enter' : 'Unlock Admin'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Admin Section Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-4">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`inline-flex min-h-[44px] items-center gap-2 border px-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                  activeTab === 'orders'
                    ? 'border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                    : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                }`}
              >
                <Package className="h-4 w-4" />
                <span>Orders ({orders.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex min-h-[44px] items-center gap-2 border px-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                  activeTab === 'products'
                    ? 'border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                    : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                }`}
              >
                <Tag className="h-4 w-4" />
                <span>Products &amp; Pricing</span>
              </button>
            </div>

            {activeTab === 'products' ? (
              <AdminProductsTab
                adminToken={adminToken}
                onUnauthorized={() => {
                  setAdminToken(null);
                  setAuthError('Session expired. Please sign in again.');
                }}
                onCatalogUpdated={onCatalogUpdated}
              />
            ) : (
              <>
            {/* KPI Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-cream-muted)]">
                  Total Orders
                </p>
                <p className="font-display mt-1 text-3xl tabular-nums text-[var(--color-cream)]">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-cream-muted)]">
                  Confirmed Revenue
                </p>
                <p className="font-display mt-1 text-3xl tabular-nums text-[var(--color-cream)]">
                  ₹{stats.confirmedRevenue.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-cream-muted)]">
                  Pending Dispatch
                </p>
                <p className="font-display mt-1 text-3xl tabular-nums text-[var(--color-accent-bright)]">
                  {stats.pendingDispatch}
                </p>
              </div>
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-cream-muted)]">
                  Custom Covers
                </p>
                <p className="font-display mt-1 text-3xl tabular-nums text-[var(--color-cream)]">
                  {stats.customCoverOrders}
                </p>
              </div>
            </div>

            {/* Search + Status Filter */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-cream-muted)]" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search order #, phone, name, city or pincode..."
                  className="h-11 w-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] pl-10 pr-4 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter orders by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
                className="h-11 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none sm:w-56"
              >
                <option value="all">All Statuses</option>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {savedBanner && (
              <div className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-100">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{savedBanner}</span>
              </div>
            )}

            {ordersError && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-[var(--color-accent-bright)]/60 bg-[#1B0C0E] p-3.5 text-xs text-[var(--color-cream)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                <span>{ordersError}</span>
              </div>
            )}

            {/* Orders List */}
            {ordersLoading && orders.length === 0 ? (
              <div className="flex items-center justify-center gap-3 border border-[var(--color-border)] bg-[var(--color-surface)] py-16 text-sm text-[var(--color-cream-muted)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent-bright)]" />
                <span>Loading orders...</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center">
                <Package className="h-10 w-10 text-[var(--color-cream-muted)]/50" />
                <p className="mt-3 text-sm text-[var(--color-cream)]">
                  {orders.length === 0 ? 'No orders placed yet.' : 'No orders match your filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrder === order.order_number;
                  const itemCount = order.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

                  return (
                    <div
                      key={order.order_number}
                      className="border border-[var(--color-border)] bg-[var(--color-surface)]"
                    >
                      {/* Summary Row */}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOrder(isExpanded ? null : order.order_number)
                        }
                        className="flex w-full flex-col gap-3 p-4 text-left transition-colors hover:bg-[#141414] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-sm font-semibold tracking-wider text-[var(--color-cream)]">
                              {order.order_number}
                            </span>
                            <span
                              className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                                STATUS_BADGE_CLASSES[order.status] ||
                                'border-[var(--color-border)] text-[var(--color-cream)]'
                              }`}
                            >
                              {order.status.replace('_', ' ')}
                            </span>
                            <span className="border border-[var(--color-border)] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)]">
                              {order.payment_method === 'razorpay' ? 'Online' : 'COD'}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--color-cream-muted)]">
                            <span className="text-[var(--color-cream)]">{order.customer_name}</span>{' '}
                            · +91 {order.customer_phone} · {order.city} ({order.pincode})
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="text-sm font-semibold tabular-nums text-[var(--color-cream)]">
                              ₹{order.total_inr.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11px] text-[var(--color-cream-muted)]">
                              {itemCount} item{itemCount === 1 ? '' : 's'} ·{' '}
                              {formatDateTime(order.created_at)}
                            </p>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-cream-muted)]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-cream-muted)]" />
                          )}
                        </div>
                      </button>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="border-t border-[var(--color-border)] bg-[#0E0E0E] p-4 sm:p-5">
                          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            {/* Shipping + Payment Info */}
                            <div className="space-y-4 lg:col-span-5">
                              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-bright)]">
                                  Shipping Address
                                </p>
                                <p className="mt-2 text-sm font-semibold text-[var(--color-cream)]">
                                  {order.customer_name}
                                </p>
                                <p className="text-xs tabular-nums text-[var(--color-cream-muted)]">
                                  +91 {order.customer_phone}
                                </p>
                                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-cream-muted)]">
                                  {order.address_line1}
                                  {order.address_line2 ? `, ${order.address_line2}` : ''}
                                  <br />
                                  {order.city}, {order.state} — {order.pincode}
                                </p>
                              </div>

                              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-bright)]">
                                  Payment Breakdown
                                </p>
                                <div className="mt-2 space-y-1 text-[var(--color-cream-muted)]">
                                  <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span className="tabular-nums text-[var(--color-cream)]">
                                      ₹{order.subtotal_inr.toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Shipping</span>
                                    <span className="tabular-nums text-[var(--color-cream)]">
                                      {order.shipping_fee_inr === 0
                                        ? 'FREE'
                                        : `₹${order.shipping_fee_inr}`}
                                    </span>
                                  </div>
                                  {order.discount_inr > 0 && (
                                    <div className="flex justify-between text-emerald-300">
                                      <span>Discount</span>
                                      <span className="tabular-nums">
                                        -₹{order.discount_inr.toLocaleString('en-IN')}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex justify-between border-t border-[var(--color-border)] pt-1.5 font-semibold text-[var(--color-cream)]">
                                    <span>Total</span>
                                    <span className="tabular-nums">
                                      ₹{order.total_inr.toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                </div>
                                {order.razorpay_order_id && (
                                  <p className="mt-2 break-all font-mono text-[11px] text-[var(--color-cream-muted)]">
                                    RZP Order: {order.razorpay_order_id}
                                  </p>
                                )}
                                {order.razorpay_payment_id && (
                                  <p className="mt-0.5 break-all font-mono text-[11px] text-emerald-300">
                                    RZP Payment: {order.razorpay_payment_id}
                                  </p>
                                )}
                              </div>

                              {/* Status & Tracking Update Controls */}
                              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-bright)]">
                                  Update Fulfillment
                                </p>
                                <div>
                                  <label
                                    htmlFor={`status-${order.order_number}`}
                                    className="block text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)]"
                                  >
                                    Order Status
                                  </label>
                                  <select
                                    id={`status-${order.order_number}`}
                                    value={draftStatuses[order.order_number] ?? order.status}
                                    onChange={(e) =>
                                      setDraftStatuses((prev) => ({
                                        ...prev,
                                        [order.order_number]: e.target.value as OrderStatus,
                                      }))
                                    }
                                    className="mt-1 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
                                  >
                                    {ORDER_STATUS_OPTIONS.map((opt) => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label
                                    htmlFor={`note-${order.order_number}`}
                                    className="block text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)]"
                                  >
                                    Tracking Note / Courier AWB
                                  </label>
                                  <input
                                    id={`note-${order.order_number}`}
                                    type="text"
                                    value={draftNotes[order.order_number] ?? ''}
                                    onChange={(e) =>
                                      setDraftNotes((prev) => ({
                                        ...prev,
                                        [order.order_number]: e.target.value,
                                      }))
                                    }
                                    placeholder="e.g. Delhivery AWB 482910384"
                                    className="mt-1 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                                  />
                                </div>

                                <button
                                  type="button"
                                  disabled={savingOrder === order.order_number}
                                  onClick={() => void handleSaveOrderUpdate(order.order_number)}
                                  className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] disabled:opacity-60"
                                >
                                  {savingOrder === order.order_number ? (
                                    <>
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      <span>Saving...</span>
                                    </>
                                  ) : (
                                    <span>Save Order Update</span>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Items & Custom Cover Originals */}
                            <div className="space-y-3 lg:col-span-7">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-bright)]">
                                Items in Order
                              </p>

                              {order.items?.map((item, idx) => {
                                const hasSafePhoto = isSafeImageSrc(item.customOriginalPhoto);
                                return (
                                  <div
                                    key={`${order.order_number}-${item.productId}-${idx}`}
                                    className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div>
                                        <p className="text-sm font-semibold text-[var(--color-cream)]">
                                          {item.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-[var(--color-cream-muted)]">
                                          Variant: <span className="text-[var(--color-cream)]">{item.variant}</span> · Qty:{' '}
                                          <span className="tabular-nums text-[var(--color-cream)]">{item.quantity}</span>
                                        </p>
                                      </div>
                                      <p className="text-sm font-semibold tabular-nums text-[var(--color-cream)]">
                                        ₹{(item.unitPriceInr * item.quantity).toLocaleString('en-IN')}
                                      </p>
                                    </div>

                                    {item.productId === 'custom-cover' && (
                                      <div className="mt-3 border-t border-[var(--color-border)] pt-3">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                          {hasSafePhoto ? (
                                            <div className="h-28 w-24 shrink-0 overflow-hidden border border-[var(--color-border-strong)] bg-[#0A0A0A]">
                                              <img
                                                src={item.customOriginalPhoto}
                                                alt={item.customFileName || 'Customer uploaded photo'}
                                                className="h-full w-full object-cover"
                                              />
                                            </div>
                                          ) : (
                                            <div className="flex h-28 w-24 shrink-0 flex-col items-center justify-center border border-[var(--color-border)] bg-[#0A0A0A] p-2 text-center text-[10px] text-[var(--color-cream-muted)]">
                                              <ImageIcon className="mb-1 h-4 w-4" />
                                              <span>No image attached</span>
                                            </div>
                                          )}

                                          <div className="flex-1 space-y-1 text-xs text-[var(--color-cream-muted)]">
                                            {item.customFinish && (
                                              <p>
                                                Finish:{' '}
                                                <span className="text-[var(--color-cream)]">
                                                  {item.customFinish}
                                                </span>
                                              </p>
                                            )}
                                            {item.customCaption && (
                                              <p>
                                                Stamp Text:{' '}
                                                <span className="text-[var(--color-cream)]">
                                                  {item.customCaption}
                                                </span>
                                              </p>
                                            )}
                                            {(item.customZoom !== undefined ||
                                              item.customOffsetX !== undefined ||
                                              item.customOffsetY !== undefined) && (
                                              <p className="tabular-nums">
                                                Crop Specs: Zoom {item.customZoom ?? 100}% · X{' '}
                                                {item.customOffsetX ?? 0}% · Y {item.customOffsetY ?? 0}%
                                              </p>
                                            )}
                                            {item.customFileName && (
                                              <p className="truncate">File: {item.customFileName}</p>
                                            )}

                                            {hasSafePhoto && (
                                              <a
                                                href={item.customOriginalPhoto}
                                                download={
                                                  item.customFileName ||
                                                  `${order.order_number}-custom-cover.jpg`
                                                }
                                                className="mt-2 inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--color-accent-bright)]/60 bg-[#1B0C0E] px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--color-cream)] hover:bg-[var(--color-accent-bright)]"
                                              >
                                                <Download className="h-3.5 w-3.5" />
                                                <span>Download Original Photo</span>
                                              </a>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
