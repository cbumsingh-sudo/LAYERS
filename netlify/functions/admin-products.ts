import {
  deleteStoredProduct,
  isDatabaseConfigured,
  listStoredProducts,
  StoredProductRow,
  upsertStoredProduct,
  verifyAdminBearerToken,
} from './_db';

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

function sanitizeImageInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > 2_000_000) return null;
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return null;
}

interface IncomingProductPayload {
  id?: string;
  slug?: string;
  name?: string;
  category?: 'tshirts' | 'covers' | 'custom';
  categoryLabel?: string;
  price?: number;
  compareAtPrice?: number | null;
  tag?: string;
  isNew?: boolean;
  releaseOrder?: number;
  tagline?: string;
  description?: string;
  specs?: string[];
  image?: string | null;
  artworkVariant?: string;
  active?: boolean;
}

export default async function handler(req: Request): Promise<Response> {
  try {
    if (!verifyAdminBearerToken(req)) {
      return jsonResponse({ ok: false, error: 'Unauthorized. Please sign in again.' }, 401);
    }

    if (!isDatabaseConfigured()) {
      return jsonResponse({ ok: false, error: 'Database is not configured.' }, 503);
    }

    if (req.method === 'GET') {
      const result = await listStoredProducts();
      return jsonResponse({ ok: true, ...result });
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      let body: IncomingProductPayload;
      try {
        body = (await req.json()) as IncomingProductPayload;
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
      }

      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      if (name.length < 2) {
        return jsonResponse({ ok: false, error: 'Product name must be at least 2 characters.' }, 400);
      }

      const category = body.category;
      if (category !== 'tshirts' && category !== 'covers' && category !== 'custom') {
        return jsonResponse({ ok: false, error: 'Invalid category.' }, 400);
      }

      const price = Math.round(Number(body.price));
      if (!Number.isFinite(price) || price < 1 || price > 100_000) {
        return jsonResponse({ ok: false, error: 'Price must be between ₹1 and ₹1,00,000.' }, 400);
      }

      let compareAtPrice: number | null = null;
      if (body.compareAtPrice !== null && body.compareAtPrice !== undefined && String(body.compareAtPrice) !== '') {
        const parsedCompare = Math.round(Number(body.compareAtPrice));
        if (!Number.isFinite(parsedCompare) || parsedCompare <= price || parsedCompare > 200_000) {
          return jsonResponse(
            { ok: false, error: 'Compare-at MRP must be greater than selling price.' },
            400
          );
        }
        compareAtPrice = parsedCompare;
      }

      const cleanId =
        typeof body.id === 'string' && body.id.trim()
          ? toSlug(body.id)
          : `lc-${category === 'tshirts' ? 'tee' : 'case'}-${Date.now().toString(36)}`;

      const cleanSlug =
        typeof body.slug === 'string' && body.slug.trim()
          ? toSlug(body.slug)
          : `${toSlug(name) || cleanId}-${Date.now().toString(36).slice(-4)}`;

      const defaultLabel =
        category === 'tshirts'
          ? 'Oversized T-Shirt'
          : category === 'covers'
            ? 'Mobile Cover'
            : 'Custom Cover';

      const specs = Array.isArray(body.specs)
        ? body.specs
            .map((s) => String(s || '').trim().slice(0, 100))
            .filter(Boolean)
            .slice(0, 8)
        : [];

      const safeImage = sanitizeImageInput(body.image);
      const artworkVariant =
        safeImage
          ? 'photo'
          : typeof body.artworkVariant === 'string' && body.artworkVariant.trim()
            ? body.artworkVariant.trim().slice(0, 40)
            : 'photo';

      const row: Omit<StoredProductRow, 'created_at' | 'updated_at'> = {
        id: cleanId,
        slug: cleanSlug,
        name,
        category,
        category_label:
          typeof body.categoryLabel === 'string' && body.categoryLabel.trim()
            ? body.categoryLabel.trim().slice(0, 50)
            : defaultLabel,
        price,
        compare_at_price: compareAtPrice,
        tag:
          typeof body.tag === 'string' && body.tag.trim()
            ? body.tag.trim().slice(0, 30)
            : 'Drop 01',
        is_new: Boolean(body.isNew),
        release_order: Number.isFinite(Number(body.releaseOrder))
          ? Math.round(Number(body.releaseOrder))
          : 20,
        tagline: typeof body.tagline === 'string' ? body.tagline.trim().slice(0, 140) : '',
        description:
          typeof body.description === 'string' ? body.description.trim().slice(0, 800) : '',
        specs,
        image: safeImage,
        artwork_variant: artworkVariant,
        active: body.active !== false,
      };

      const saved = await upsertStoredProduct(row);
      return jsonResponse({ ok: true, product: saved });
    }

    if (req.method === 'DELETE') {
      const url = new URL(req.url);
      let id = url.searchParams.get('id')?.trim() || '';
      if (!id) {
        try {
          const body = (await req.json()) as { id?: string };
          id = typeof body.id === 'string' ? body.id.trim() : '';
        } catch {
          // ignore
        }
      }
      if (!id) {
        return jsonResponse({ ok: false, error: 'Product id is required.' }, 400);
      }

      await deleteStoredProduct(id);
      return jsonResponse({ ok: true, deletedId: id });
    }

    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected server error in admin-products.',
      },
      500
    );
  }
}
