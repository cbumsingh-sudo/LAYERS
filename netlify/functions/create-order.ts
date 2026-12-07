import crypto from 'node:crypto';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  getEffectiveServerCatalog,
  STANDARD_SHIPPING_FEE_INR,
} from './_catalog';
import { insertOrderRow, isDatabaseConfigured, StoredOrderItem } from './_db';

interface IncomingOrderItem {
  productId: string;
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

interface IncomingCustomer {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
}

interface CreateOrderBody {
  items: IncomingOrderItem[];
  customer: IncomingCustomer;
  paymentMethod: 'razorpay' | 'cod';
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

function normalizePhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(0, 10);
}

function validateCustomer(c: IncomingCustomer | undefined): string | null {
  if (!c || typeof c !== 'object') return 'Customer shipping details are required.';
  if (!c.fullName || c.fullName.trim().length < 2) return 'Valid full name is required.';
  const phone = normalizePhone(c.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) return 'Valid 10-digit Indian mobile number is required.';
  if (!c.addressLine1 || c.addressLine1.trim().length < 8) {
    return 'Complete street address is required.';
  }
  if (!c.city || c.city.trim().length < 2) return 'City is required.';
  if (!c.state || c.state.trim().length < 2) return 'State is required.';
  const pin = String(c.pincode || '').replace(/\D/g, '');
  if (!/^[1-9]\d{5}$/.test(pin)) return 'Valid 6-digit Indian pincode is required.';
  return null;
}

function sanitizeOriginalPhotoUrl(raw?: string): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed.length > 5_000_000) return undefined;
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }
  return undefined;
}

function generateOrderNumber(): string {
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `LC-2026-${code}`;
}

export default async function handler(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') {
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

  if (!isDatabaseConfigured()) {
    return jsonResponse(
      {
        ok: false,
        code: 'DB_NOT_CONFIGURED',
        error:
          'Orders database (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) is not configured on Netlify yet.',
      },
      503
    );
  }

  let body: CreateOrderBody;
  try {
    body = (await req.json()) as CreateOrderBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const customerError = validateCustomer(body.customer);
  if (customerError) {
    return jsonResponse({ ok: false, error: customerError }, 400);
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return jsonResponse({ ok: false, error: 'Your cart is empty.' }, 400);
  }

  if (body.paymentMethod !== 'razorpay' && body.paymentMethod !== 'cod') {
    return jsonResponse({ ok: false, error: 'Select Razorpay or Cash on Delivery.' }, 400);
  }

  const activeCatalog = await getEffectiveServerCatalog();
  let subtotalInr = 0;
  const verifiedItems: StoredOrderItem[] = [];

  for (const item of body.items) {
    if (!item || typeof item.productId !== 'string') {
      return jsonResponse({ ok: false, error: 'Invalid cart item.' }, 400);
    }
    const catalogItem = activeCatalog[item.productId];
    if (!catalogItem) {
      return jsonResponse({ ok: false, error: `Unknown or unavailable product: ${item.productId}` }, 400);
    }
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      return jsonResponse({ ok: false, error: 'Quantity must be between 1 and 20.' }, 400);
    }

    subtotalInr += catalogItem.priceInr * qty;
    verifiedItems.push({
      productId: catalogItem.id,
      name: catalogItem.name,
      unitPriceInr: catalogItem.priceInr,
      quantity: qty,
      variant: String(item.variant || '').slice(0, 80),
      customFinish: item.customFinish ? String(item.customFinish).slice(0, 40) : undefined,
      customCaption: item.customCaption ? String(item.customCaption).slice(0, 40) : undefined,
      customZoom: typeof item.customZoom === 'number' ? Math.round(item.customZoom) : undefined,
      customOffsetX:
        typeof item.customOffsetX === 'number' ? Math.round(item.customOffsetX) : undefined,
      customOffsetY:
        typeof item.customOffsetY === 'number' ? Math.round(item.customOffsetY) : undefined,
      customFileName: item.customFileName ? String(item.customFileName).slice(0, 120) : undefined,
      customOriginalPhoto: sanitizeOriginalPhotoUrl(item.customOriginalPhoto),
    });
  }

  const shippingFeeInr =
    subtotalInr >= FREE_SHIPPING_THRESHOLD_INR ? 0 : STANDARD_SHIPPING_FEE_INR;
  const totalInr = subtotalInr + shippingFeeInr;
  const amountPaise = totalInr * 100;
  const orderNumber = generateOrderNumber();
  const normalizedPhone = normalizePhone(body.customer.phone);
  const cleanPincode = String(body.customer.pincode).replace(/\D/g, '');

  if (body.paymentMethod === 'cod') {
    try {
      const saved = await insertOrderRow({
        order_number: orderNumber,
        customer_name: body.customer.fullName.trim().slice(0, 100),
        customer_phone: normalizedPhone,
        address_line1: body.customer.addressLine1.trim().slice(0, 200),
        address_line2: (body.customer.addressLine2 || '').trim().slice(0, 150),
        city: body.customer.city.trim().slice(0, 80),
        state: body.customer.state.trim().slice(0, 80),
        pincode: cleanPincode,
        payment_method: 'cod',
        status: 'confirmed_cod',
        subtotal_inr: subtotalInr,
        shipping_fee_inr: shippingFeeInr,
        discount_inr: 0,
        total_inr: totalInr,
        items: verifiedItems,
      });

      return jsonResponse({
        ok: true,
        paymentMethod: 'cod',
        orderNumber: saved.order_number,
        status: saved.status,
        subtotalInr,
        shippingFeeInr,
        totalInr,
        customerPhone: normalizedPhone,
        createdAt: saved.created_at,
      });
    } catch (err) {
      return jsonResponse(
        { ok: false, error: err instanceof Error ? err.message : 'Failed to save COD order.' },
        502
      );
    }
  }

  // Razorpay order creation
  const keyId = process.env.RAZORPAY_KEY_ID?.trim().replace(/^['"]|['"]$/g, '');
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim().replace(/^['"]|['"]$/g, '');

  if (!keyId || !keySecret) {
    return jsonResponse(
      {
        ok: false,
        code: 'RAZORPAY_NOT_CONFIGURED',
        error:
          'Razorpay keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on Netlify yet.',
      },
      503
    );
  }

  if (!keyId.startsWith('rzp_test_') && !keyId.startsWith('rzp_live_')) {
    return jsonResponse(
      {
        ok: false,
        code: 'INVALID_RAZORPAY_KEY_ID',
        error:
          'RAZORPAY_KEY_ID must start with rzp_test_ or rzp_live_. Check Netlify Environment Variables (make sure Key ID and Key Secret are not swapped).',
      },
      503
    );
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  try {
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          order_number: orderNumber,
          customer_name: body.customer.fullName.trim().slice(0, 60),
          customer_phone: normalizedPhone,
          pincode: cleanPincode,
        },
      }),
    });

    const rzpData = (await rzpRes.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string; code?: string };
    };

    if (!rzpRes.ok || !rzpData.id) {
      if (rzpRes.status === 401) {
        return jsonResponse(
          {
            ok: false,
            code: 'RAZORPAY_AUTH_FAILED',
            error:
              'Razorpay Authorization Failed (401): RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is wrong or Test/Live mode mismatched. Regenerate/copy matching pair in Razorpay Dashboard -> Netlify Env Vars and redeploy.',
          },
          502
        );
      }

      return jsonResponse(
        {
          ok: false,
          code: rzpData.error?.code || 'RAZORPAY_ORDER_FAILED',
          error: rzpData.error?.description || 'Failed to initialize Razorpay order.',
        },
        502
      );
    }

    await insertOrderRow({
      order_number: orderNumber,
      customer_name: body.customer.fullName.trim().slice(0, 100),
      customer_phone: normalizedPhone,
      address_line1: body.customer.addressLine1.trim().slice(0, 200),
      address_line2: (body.customer.addressLine2 || '').trim().slice(0, 150),
      city: body.customer.city.trim().slice(0, 80),
      state: body.customer.state.trim().slice(0, 80),
      pincode: cleanPincode,
      payment_method: 'razorpay',
      status: 'pending_payment',
      subtotal_inr: subtotalInr,
      shipping_fee_inr: shippingFeeInr,
      discount_inr: 0,
      total_inr: totalInr,
      razorpay_order_id: rzpData.id,
      items: verifiedItems,
    });

    return jsonResponse({
      ok: true,
      paymentMethod: 'razorpay',
      orderNumber,
      razorpayOrderId: rzpData.id,
      amountPaise: rzpData.amount ?? amountPaise,
      currency: rzpData.currency ?? 'INR',
      keyId,
      subtotalInr,
      shippingFeeInr,
      totalInr,
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : 'Unable to create Razorpay order right now.',
      },
      502
    );
  }
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error:
          err instanceof Error
            ? `Unexpected server error in create-order: ${err.message}`
            : 'Unexpected server error in create-order.',
      },
      500
    );
  }
}
