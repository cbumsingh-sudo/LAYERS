import {
  ALLOWED_ORDER_STATUSES,
  isDatabaseConfigured,
  listAllOrders,
  OrderStatus,
  updateOrderByNumber,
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

export default async function handler(req: Request): Promise<Response> {
  if (!verifyAdminBearerToken(req)) {
    return jsonResponse({ ok: false, error: 'Unauthorized. Please sign in again.' }, 401);
  }

  if (!isDatabaseConfigured()) {
    return jsonResponse({ ok: false, error: 'Database is not configured.' }, 503);
  }

  if (req.method === 'GET') {
    try {
      const orders = await listAllOrders();
      return jsonResponse({ ok: true, orders });
    } catch (err) {
      return jsonResponse(
        { ok: false, error: err instanceof Error ? err.message : 'Failed to fetch orders.' },
        502
      );
    }
  }

  if (req.method === 'PATCH') {
    let body: { orderNumber?: string; status?: string; trackingNote?: string };
    try {
      body = (await req.json()) as {
        orderNumber?: string;
        status?: string;
        trackingNote?: string;
      };
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
    }

    const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim() : '';
    if (!orderNumber) {
      return jsonResponse({ ok: false, error: 'Order number is required.' }, 400);
    }

    const patch: { status?: OrderStatus; tracking_note?: string } = {};

    if (typeof body.status === 'string') {
      if (!ALLOWED_ORDER_STATUSES.includes(body.status as OrderStatus)) {
        return jsonResponse({ ok: false, error: 'Invalid order status.' }, 400);
      }
      patch.status = body.status as OrderStatus;
    }

    if (typeof body.trackingNote === 'string') {
      patch.tracking_note = body.trackingNote.trim().slice(0, 240);
    }

    if (Object.keys(patch).length === 0) {
      return jsonResponse({ ok: false, error: 'Nothing to update.' }, 400);
    }

    try {
      const updated = await updateOrderByNumber(orderNumber, patch);
      if (!updated) {
        return jsonResponse({ ok: false, error: 'Order not found.' }, 404);
      }
      return jsonResponse({ ok: true, order: updated });
    } catch (err) {
      return jsonResponse(
        { ok: false, error: err instanceof Error ? err.message : 'Failed to update order.' },
        502
      );
    }
  }

  return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
}
