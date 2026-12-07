import { listStoredProducts } from './_db';

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  try {
    const { products, tableReady } = await listStoredProducts();
    return jsonResponse({
      ok: true,
      tableReady,
      products,
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        products: [],
        error: err instanceof Error ? err.message : 'Failed to fetch store products.',
      },
      500
    );
  }
}
