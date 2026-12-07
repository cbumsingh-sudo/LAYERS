import { PRODUCTS } from '../data/products';
import { ArtworkVariant, Product } from '../types';

export interface DbProductRow {
  id: string;
  slug: string;
  name: string;
  category: 'tshirts' | 'covers' | 'custom';
  category_label: string;
  price: number;
  compare_at_price?: number | null;
  tag: string;
  is_new: boolean;
  release_order: number;
  tagline: string;
  description: string;
  specs: string[];
  image?: string | null;
  artwork_variant: string;
  active: boolean;
}

export const DEFAULT_CUSTOM_COVER_PRICE = 699;

const ALLOWED_ARTWORK_VARIANTS: ArtworkVariant[] = [
  'photo',
  'case-poem',
  'case-rare',
  'case-crimson-grid',
  'tee-bigger-dreams',
  'tee-carry-style',
];

function toSafeArtworkVariant(raw?: string, hasImage?: boolean): ArtworkVariant {
  if (hasImage) return 'photo';
  if (raw && ALLOWED_ARTWORK_VARIANTS.includes(raw as ArtworkVariant)) {
    return raw as ArtworkVariant;
  }
  return 'photo';
}

export function mergeCatalogWithDbProducts(dbRows: DbProductRow[]): {
  products: Product[];
  customCoverPrice: number;
} {
  const byId = new Map<string, Product>();
  for (const base of PRODUCTS) {
    byId.set(base.id, base);
  }

  let customCoverPrice = DEFAULT_CUSTOM_COVER_PRICE;

  for (const row of dbRows) {
    if (row.id === 'custom-cover' || row.category === 'custom') {
      if (row.active && Number.isFinite(row.price) && row.price > 0) {
        customCoverPrice = row.price;
      }
      continue;
    }

    if (!row.active) {
      byId.delete(row.id);
      continue;
    }

    const existing = byId.get(row.id);
    const hasImage = Boolean(row.image && row.image.trim());
    const merged: Product = {
      id: row.id,
      slug: row.slug || existing?.slug || row.id,
      name: row.name,
      category: row.category,
      categoryLabel:
        row.category_label ||
        existing?.categoryLabel ||
        (row.category === 'tshirts' ? 'Oversized T-Shirt' : 'Mobile Cover'),
      price: row.price,
      compareAtPrice:
        row.compare_at_price && row.compare_at_price > row.price
          ? row.compare_at_price
          : undefined,
      tag: row.tag || existing?.tag || 'Drop 01',
      isNew: typeof row.is_new === 'boolean' ? row.is_new : existing?.isNew,
      releaseOrder: Number.isFinite(row.release_order)
        ? row.release_order
        : existing?.releaseOrder ?? 10,
      tagline: row.tagline || existing?.tagline || '',
      description: row.description || existing?.description || '',
      specs:
        Array.isArray(row.specs) && row.specs.length > 0
          ? row.specs
          : existing?.specs ?? [],
      image: hasImage ? row.image! : existing?.image,
      artworkVariant: toSafeArtworkVariant(
        row.artwork_variant || existing?.artworkVariant,
        hasImage || Boolean(existing?.image)
      ),
    };

    byId.set(row.id, merged);
  }

  const products = Array.from(byId.values()).sort(
    (a, b) => b.releaseOrder - a.releaseOrder
  );

  return { products, customCoverPrice };
}

export function compressProductImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Invalid image file.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        try {
          const maxDim = 1000;
          const scale = Math.min(
            1,
            maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
          );
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
