import crypto from 'node:crypto';
import { isDatabaseConfigured, updateOrderByNumber } from './_db';

interface VerifyPaymentBody {
  orderNumber: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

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
  try {
    if (req.method !== 'POST') {
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim().replace(/^['"]|['"]$/g, '');
    if (!keySecret) {
      return jsonResponse(
        { ok: false, error: 'RAZORPAY_KEY_SECRET is not configured on the server.' },
        503
      );
    }

    let body: VerifyPaymentBody;
    try {
      body = (await req.json()) as VerifyPaymentBody;
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
    }

    const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (
      !orderNumber ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      typeof orderNumber !== 'string' ||
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string'
    ) {
      return jsonResponse(
        { ok: false, verified: false, error: 'Missing Razorpay verification fields.' },
        400
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const providedBuffer = Buffer.from(razorpay_signature.trim(), 'utf8');

    const isValid =
      expectedBuffer.length === providedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, providedBuffer);

    if (!isValid) {
      return jsonResponse(
        { ok: false, verified: false, error: 'Payment signature verification failed.' },
        400
      );
    }

    if (isDatabaseConfigured()) {
      await updateOrderByNumber(orderNumber.trim(), {
        status: 'paid',
        razorpay_payment_id: razorpay_payment_id.trim(),
      });
    }

    return jsonResponse({
      ok: true,
      verified: true,
      orderNumber: orderNumber.trim(),
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      status: 'paid',
      verifiedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        verified: false,
        error:
          err instanceof Error
            ? `Payment verification error: ${err.message}`
            : 'Unexpected error verifying payment.',
      },
      500
    );
  }
}
