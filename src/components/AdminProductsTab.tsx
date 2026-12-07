import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import {
  compressProductImageFile,
  DbProductRow,
  DEFAULT_CUSTOM_COVER_PRICE,
} from '../utils/catalogSync';
import { ProductArtwork } from './ProductArtwork';

interface AdminProductsTabProps {
  adminToken: string;
  onUnauthorized: () => void;
  onCatalogUpdated: () => void;
}

interface UnifiedAdminProduct {
  id: string;
  slug: string;
  name: string;
  category: 'tshirts' | 'covers' | 'custom';
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  tag: string;
  isNew: boolean;
  releaseOrder: number;
  tagline: string;
  description: string;
  specs: string[];
  image?: string;
  artworkVariant: string;
  active: boolean;
  isBuiltIn: boolean;
  hasDbOverride: boolean;
}

interface ProductFormState {
  id?: string;
  slug?: string;
  name: string;
  category: 'tshirts' | 'covers' | 'custom';
  price: string;
  compareAtPrice: string;
  tag: string;
  isNew: boolean;
  releaseOrder: string;
  tagline: string;
  description: string;
  specsText: string;
  image: string;
  artworkVariant: string;
  active: boolean;
}

const PRODUCTS_TABLE_SQL = `create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null check (category in ('tshirts', 'covers', 'custom')),
  category_label text not null,
  price integer not null check (price > 0),
  compare_at_price integer,
  tag text not null default 'Drop 01',
  is_new boolean not null default false,
  release_order integer not null default 1,
  tagline text not null default '',
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  image text,
  artwork_variant text not null default 'photo',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_products_release_order on public.products (release_order desc);
alter table public.products enable row level security;`;

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'tshirts',
  price: '',
  compareAtPrice: '',
  tag: 'Drop 01',
  isNew: true,
  releaseOrder: '25',
  tagline: '',
  description: '',
  specsText: '240 GSM Super-Combed Cotton\nBoxy Drop-Shoulder Fit',
  image: '',
  artworkVariant: 'photo',
  active: true,
};

export function AdminProductsTab({
  adminToken,
  onUnauthorized,
  onCatalogUpdated,
}: AdminProductsTabProps) {
  const [dbRows, setDbRows] = useState<DbProductRow[]>([]);
  const [tableReady, setTableReady] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formSaving, setFormSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const fetchAdminProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin-products', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        tableReady?: boolean;
        products?: DbProductRow[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to load products.');
      }
      setTableReady(data.tableReady !== false);
      setDbRows(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load products.');
    } finally {
      setLoading(false);
    }
  }, [adminToken, onUnauthorized]);

  useEffect(() => {
    void fetchAdminProducts();
  }, [fetchAdminProducts]);

  const unifiedList = useMemo<UnifiedAdminProduct[]>(() => {
    const dbMap = new Map<string, DbProductRow>();
    for (const row of dbRows) {
      dbMap.set(row.id, row);
    }

    const builtInDefaults: UnifiedAdminProduct[] = [
      {
        id: 'custom-cover',
        slug: 'custom-cover',
        name: 'Custom Printed Cover (Studio)',
        category: 'custom',
        categoryLabel: 'Custom Cover Studio',
        price: DEFAULT_CUSTOM_COVER_PRICE,
        tag: 'Custom Lab',
        isNew: true,
        releaseOrder: 99,
        tagline: 'Your style. Every call.',
        description: 'Upload your own photo with live zoom & position preview.',
        specs: ['Hard Polycarbonate / TPU', 'UV Fade-Proof Print'],
        artworkVariant: 'photo',
        active: true,
        isBuiltIn: true,
        hasDbOverride: false,
      },
      ...PRODUCTS.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        categoryLabel: p.categoryLabel,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        tag: p.tag,
        isNew: Boolean(p.isNew),
        releaseOrder: p.releaseOrder,
        tagline: p.tagline,
        description: p.description,
        specs: p.specs,
        image: p.image,
        artworkVariant: p.artworkVariant,
        active: true,
        isBuiltIn: true,
        hasDbOverride: false,
      })),
    ];

    const result: UnifiedAdminProduct[] = [];
    const seen = new Set<string>();

    for (const def of builtInDefaults) {
      seen.add(def.id);
      const ov = dbMap.get(def.id);
      if (ov) {
        result.push({
          ...def,
          slug: ov.slug || def.slug,
          name: ov.name,
          category: ov.category,
          categoryLabel: ov.category_label || def.categoryLabel,
          price: ov.price,
          compareAtPrice: ov.compare_at_price ?? undefined,
          tag: ov.tag,
          isNew: ov.is_new,
          releaseOrder: ov.release_order,
          tagline: ov.tagline || def.tagline,
          description: ov.description || def.description,
          specs: Array.isArray(ov.specs) && ov.specs.length > 0 ? ov.specs : def.specs,
          image: ov.image ?? def.image,
          artworkVariant: ov.artwork_variant || def.artworkVariant,
          active: ov.active,
          isBuiltIn: true,
          hasDbOverride: true,
        });
      } else {
        result.push(def);
      }
    }

    for (const row of dbRows) {
      if (seen.has(row.id)) continue;
      result.push({
        id: row.id,
        slug: row.slug,
        name: row.name,
        category: row.category,
        categoryLabel: row.category_label,
        price: row.price,
        compareAtPrice: row.compare_at_price ?? undefined,
        tag: row.tag,
        isNew: row.is_new,
        releaseOrder: row.release_order,
        tagline: row.tagline,
        description: row.description,
        specs: Array.isArray(row.specs) ? row.specs : [],
        image: row.image ?? undefined,
        artworkVariant: row.artwork_variant || 'photo',
        active: row.active,
        isBuiltIn: false,
        hasDbOverride: true,
      });
    }

    return result.sort((a, b) => b.releaseOrder - a.releaseOrder);
  }, [dbRows]);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const item of unifiedList) {
      next[item.id] = String(item.price);
    }
    setQuickPrices(next);
  }, [unifiedList]);

  const saveProductToApi = async (payload: Record<string, unknown>, successMsg: string) => {
    setError(null);
    setBanner(null);
    const res = await fetch('/api/admin-products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      onUnauthorized();
      return false;
    }
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not save product.');
    }
    await fetchAdminProducts();
    onCatalogUpdated();
    setBanner(successMsg);
    return true;
  };

  const handleQuickPriceSave = async (item: UnifiedAdminProduct) => {
    const parsedPrice = Math.round(Number(quickPrices[item.id]));
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setError(`Enter a valid price for ${item.name}.`);
      return;
    }
    setSavingId(item.id);
    try {
      await saveProductToApi(
        {
          id: item.id,
          slug: item.slug,
          name: item.name,
          category: item.category,
          categoryLabel: item.categoryLabel,
          price: parsedPrice,
          compareAtPrice:
            item.compareAtPrice && item.compareAtPrice > parsedPrice ? item.compareAtPrice : null,
          tag: item.tag,
          isNew: item.isNew,
          releaseOrder: item.releaseOrder,
          tagline: item.tagline,
          description: item.description,
          specs: item.specs,
          image: item.image ?? null,
          artworkVariant: item.artworkVariant,
          active: item.active,
        },
        `Updated price for "${item.name}" to ₹${parsedPrice.toLocaleString('en-IN')}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update price.');
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleActive = async (item: UnifiedAdminProduct) => {
    setSavingId(item.id);
    try {
      const nextActive = !item.active;
      await saveProductToApi(
        {
          id: item.id,
          slug: item.slug,
          name: item.name,
          category: item.category,
          categoryLabel: item.categoryLabel,
          price: item.price,
          compareAtPrice: item.compareAtPrice ?? null,
          tag: item.tag,
          isNew: item.isNew,
          releaseOrder: item.releaseOrder,
          tagline: item.tagline,
          description: item.description,
          specs: item.specs,
          image: item.image ?? null,
          artworkVariant: item.artworkVariant,
          active: nextActive,
        },
        nextActive ? `"${item.name}" is now visible in store` : `"${item.name}" hidden from store`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle visibility.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteOrReset = async (item: UnifiedAdminProduct) => {
    setSavingId(item.id);
    setError(null);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin-products?id=${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not remove product.');
      }
      await fetchAdminProducts();
      onCatalogUpdated();
      setBanner(
        item.isBuiltIn
          ? `Restored "${item.name}" to default settings.`
          : `Deleted "${item.name}" from store.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setSavingId(null);
    }
  };

  const openAddNew = () => {
    const maxOrder = unifiedList
      .filter((p) => p.id !== 'custom-cover')
      .reduce((m, p) => Math.max(m, p.releaseOrder), 8);
    setForm({
      ...EMPTY_FORM,
      releaseOrder: String(maxOrder + 1),
    });
    setEditorOpen(true);
    setError(null);
    setBanner(null);
  };

  const openEditProduct = (item: UnifiedAdminProduct) => {
    setForm({
      id: item.id,
      slug: item.slug,
      name: item.name,
      category: item.category,
      price: String(item.price),
      compareAtPrice: item.compareAtPrice ? String(item.compareAtPrice) : '',
      tag: item.tag,
      isNew: item.isNew,
      releaseOrder: String(item.releaseOrder),
      tagline: item.tagline,
      description: item.description,
      specsText: item.specs.join('\n'),
      image: item.image || '',
      artworkVariant: item.artworkVariant,
      active: item.active,
    });
    setEditorOpen(true);
    setError(null);
    setBanner(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    setError(null);
    try {
      const compressed = await compressProductImageFile(file);
      setForm((prev) => ({
        ...prev,
        image: compressed,
        artworkVariant: 'photo',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setImageUploading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.round(Number(form.price));
    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Product name is required (min 2 chars).');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setError('Enter a valid selling price (₹).');
      return;
    }

    const parsedCompare = form.compareAtPrice.trim()
      ? Math.round(Number(form.compareAtPrice))
      : null;
    if (parsedCompare !== null && (!Number.isFinite(parsedCompare) || parsedCompare <= parsedPrice)) {
      setError('Compare-at MRP must be higher than the selling price.');
      return;
    }

    setFormSaving(true);
    try {
      const specs = form.specsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const categoryLabel =
        form.category === 'tshirts'
          ? 'Oversized T-Shirt'
          : form.category === 'covers'
            ? 'Mobile Cover'
            : 'Custom Cover Studio';

      const ok = await saveProductToApi(
        {
          id: form.id,
          slug: form.slug,
          name: form.name.trim(),
          category: form.category,
          categoryLabel,
          price: parsedPrice,
          compareAtPrice: parsedCompare,
          tag: form.tag.trim() || 'Drop 01',
          isNew: form.isNew,
          releaseOrder: Number(form.releaseOrder) || 20,
          tagline: form.tagline.trim(),
          description: form.description.trim(),
          specs,
          image: form.image.trim() || null,
          artworkVariant: form.image.trim() ? 'photo' : form.artworkVariant || 'photo',
          active: form.active,
        },
        form.id ? `Saved changes to "${form.name.trim()}"` : `Added new product "${form.name.trim()}"`
      );
      if (ok) {
        setEditorOpen(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(PRODUCTS_TABLE_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-[var(--color-cream)]">
            CATALOG &amp; PRICING MANAGER
          </h2>
          <p className="text-xs text-[var(--color-cream-muted)]">
            Edit prices, update product details/images, hide items, or add new tees &amp; mobile covers.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddNew}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)]"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Missing SQL Table Notice */}
      {!tableReady && (
        <div className="border border-amber-500/50 bg-amber-950/25 p-4 text-xs leading-relaxed text-amber-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold uppercase tracking-[0.16em] text-amber-200">
              One-Time Supabase Table Setup Required
            </p>
            <button
              type="button"
              onClick={() => void handleCopySql()}
              className="inline-flex min-h-[34px] items-center gap-1.5 border border-amber-400/50 bg-black/40 px-3 text-[11px] uppercase tracking-[0.14em] text-amber-100 hover:bg-black/70"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL'}</span>
            </button>
          </div>
          <p className="mt-1.5 text-amber-100/85">
            To save product edits &amp; new products, run the updated{' '}
            <code className="text-white">supabase/schema.sql</code> (or click Copy SQL above and run
            it in Supabase Dashboard → SQL Editor).
          </p>
        </div>
      )}

      {banner && (
        <div className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-100">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{banner}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-[var(--color-accent-bright)]/60 bg-[#1B0C0E] p-3.5 text-xs text-[var(--color-cream)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
          <span>{error}</span>
        </div>
      )}

      {/* Add / Edit Product Form */}
      {editorOpen && (
        <form
          onSubmit={handleFormSubmit}
          className="space-y-4 border border-[var(--color-accent-bright)]/60 bg-[#121212] p-5 sm:p-6"
          noValidate
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <h3 className="font-display text-2xl text-[var(--color-cream)]">
              {form.id ? `EDIT: ${form.name}` : 'ADD NEW PRODUCT'}
            </h3>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border)] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
              aria-label="Close product editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="prod-name"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
              >
                Product Name *
              </label>
              <input
                id="prod-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Midnight Tribe 240GSM Tee"
                className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#0A0A0A] px-3.5 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
              >
                Category *
              </label>
              <select
                id="prod-category"
                disabled={form.id === 'custom-cover'}
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    category: e.target.value as 'tshirts' | 'covers' | 'custom',
                  }))
                }
                className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#0A0A0A] px-3 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none disabled:opacity-60"
              >
                <option value="tshirts">Oversized T-Shirt</option>
                <option value="covers">Mobile Cover</option>
                {form.id === 'custom-cover' && <option value="custom">Custom Cover Studio</option>}
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
              >
                Selling Price (₹) *
              </label>
              <input
                id="prod-price"
                type="number"
                min={1}
                inputMode="numeric"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="1299"
                className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#0A0A0A] px-3.5 text-sm tabular-nums text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-compare"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
              >
                MRP / Strikethrough (₹ Optional)
              </label>
              <input
                id="prod-compare"
                type="number"
                min={1}
                inputMode="numeric"
                value={form.compareAtPrice}
                onChange={(e) => setForm((p) => ({ ...p, compareAtPrice: e.target.value }))}
                placeholder="1599"
                className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#0A0A0A] px-3.5 text-sm tabular-nums text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-tag"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
              >
                Badge Tag
              </label>
              <input
                id="prod-tag"
                type="text"
                value={form.tag}
                onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                placeholder="Drop 01 / Bestseller"
                className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#0A0A0A] px-3.5 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prod-tagline"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
              >
                Short Tagline
              </label>
              <input
                id="prod-tagline"
                type="text"
                value={form.tagline}
                onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                placeholder="Everyday fits, bigger dreams."
                className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#0A0A0A] px-3.5 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-order"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
              >
                Display Priority (Higher shows first)
              </label>
              <input
                id="prod-order"
                type="number"
                inputMode="numeric"
                value={form.releaseOrder}
                onChange={(e) => setForm((p) => ({ ...p, releaseOrder: e.target.value }))}
                className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#0A0A0A] px-3.5 text-sm tabular-nums text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prod-desc"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
              >
                Description
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Fabric GSM, fit, and print details..."
                className="mt-1.5 w-full border border-[var(--color-border)] bg-[#0A0A0A] p-3 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-specs"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
              >
                Specifications (One per line)
              </label>
              <textarea
                id="prod-specs"
                rows={3}
                value={form.specsText}
                onChange={(e) => setForm((p) => ({ ...p, specsText: e.target.value }))}
                placeholder={'240 GSM Combed Cotton\nDrop-Shoulder Fit'}
                className="mt-1.5 w-full border border-[var(--color-border)] bg-[#0A0A0A] p-3 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
              />
            </div>
          </div>

          {/* Product Image URL or Photo Upload */}
          {form.id !== 'custom-cover' && (
            <div className="border border-[var(--color-border)] bg-[#0A0A0A] p-4">
              <label
                htmlFor="prod-image-url"
                className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
              >
                Product Photo (Paste Image URL or Upload Photo)
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  id="prod-image-url"
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://... or /images/product.jpg"
                  className="h-11 flex-1 border border-[var(--color-border-strong)] bg-[#121212] px-3 text-xs text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
                />
                <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-xs uppercase tracking-[0.16em] text-[var(--color-cream)] hover:border-[var(--color-accent-bright)]">
                  {imageUploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5 text-[var(--color-accent-bright)]" />
                  )}
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
              {form.image && (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={form.image}
                    alt="Product preview"
                    className="h-16 w-14 border border-[var(--color-border)] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, image: '' }))}
                    className="text-xs uppercase tracking-[0.14em] text-[var(--color-cream-muted)] hover:text-[var(--color-accent-bright)]"
                  >
                    Remove Photo
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--color-cream)]">
              <input
                type="checkbox"
                checked={form.isNew}
                onChange={(e) => setForm((p) => ({ ...p, isNew: e.target.checked }))}
                className="h-4 w-4 accent-[#D7191F]"
              />
              <span>Mark as &ldquo;New Drop&rdquo;</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--color-cream)]">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                className="h-4 w-4 accent-[#D7191F]"
              />
              <span>Visible in Store</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={formSaving}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] hover:bg-[var(--color-accent)] disabled:opacity-60"
            >
              {formSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{form.id ? 'Save Product Changes' : 'Create Product'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[46px] border border-[var(--color-border-strong)] px-5 text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Products List */}
      {loading && unifiedList.length === 0 ? (
        <div className="flex items-center justify-center gap-3 border border-[var(--color-border)] bg-[var(--color-surface)] py-14 text-sm text-[var(--color-cream-muted)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent-bright)]" />
          <span>Loading catalog...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {unifiedList.map((item) => {
            const isSaving = savingId === item.id;
            return (
              <div
                key={item.id}
                className={`border bg-[var(--color-surface)] p-4 ${
                  item.active
                    ? 'border-[var(--color-border)]'
                    : 'border-[var(--color-border)]/50 opacity-65'
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left: Thumbnail + Info */}
                  <div className="flex items-start gap-3.5">
                    <div className="h-20 w-16 shrink-0 overflow-hidden border border-[var(--color-border)] bg-[#0A0A0A]">
                      {item.id === 'custom-cover' ? (
                        <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wider text-[var(--color-accent-bright)]">
                          Custom
                        </div>
                      ) : (
                        <ProductArtwork
                          image={item.image}
                          artworkVariant={
                            item.artworkVariant as
                              | 'photo'
                              | 'case-poem'
                              | 'case-rare'
                              | 'case-crimson-grid'
                              | 'tee-bigger-dreams'
                              | 'tee-carry-style'
                          }
                          alt={item.name}
                        />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[var(--color-cream)]">
                          {item.name}
                        </h3>
                        <span className="border border-[var(--color-border)] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)]">
                          {item.categoryLabel}
                        </span>
                        {item.hasDbOverride && (
                          <span className="border border-emerald-500/40 bg-emerald-950/30 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-emerald-200">
                            {item.isBuiltIn ? 'Edited' : 'Custom Added'}
                          </span>
                        )}
                        {!item.active && (
                          <span className="border border-red-500/50 bg-red-950/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-red-200">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[var(--color-cream-muted)]">
                        ID: {item.id} · Tag: {item.tag}
                        {item.compareAtPrice ? ` · MRP ₹${item.compareAtPrice}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Right: Quick Price Update + Edit / Hide / Delete */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center">
                      <span className="inline-flex h-10 items-center border border-r-0 border-[var(--color-border-strong)] bg-[#141414] px-2.5 text-xs text-[var(--color-cream-muted)]">
                        ₹
                      </span>
                      <input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        aria-label={`Price for ${item.name}`}
                        value={quickPrices[item.id] ?? String(item.price)}
                        onChange={(e) =>
                          setQuickPrices((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        className="h-10 w-24 border border-[var(--color-border-strong)] bg-[#0A0A0A] px-2.5 text-sm tabular-nums text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleQuickPriceSave(item)}
                        className="inline-flex h-10 items-center gap-1.5 border border-l-0 border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-cream)] hover:bg-[var(--color-accent)] disabled:opacity-60"
                      >
                        {isSaving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        <span>Save ₹</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditProduct(item)}
                      className="inline-flex h-10 items-center gap-1.5 border border-[var(--color-border-strong)] bg-[#121212] px-3 text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream)] hover:border-[var(--color-accent-bright)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    {item.id !== 'custom-cover' && (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleToggleActive(item)}
                        className="inline-flex h-10 items-center gap-1.5 border border-[var(--color-border)] bg-[#121212] px-3 text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)] disabled:opacity-60"
                        title={item.active ? 'Hide from store' : 'Show in store'}
                      >
                        {item.active ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Show</span>
                          </>
                        )}
                      </button>
                    )}

                    {item.hasDbOverride && (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleDeleteOrReset(item)}
                        className="inline-flex h-10 items-center gap-1.5 border border-red-500/40 bg-red-950/20 px-3 text-[11px] uppercase tracking-[0.14em] text-red-200 hover:bg-red-950/50 disabled:opacity-60"
                      >
                        {item.isBuiltIn ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset</span>
                          </>
                        ) : (
                          <>
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
