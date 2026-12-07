import {
  createCustomerBearerToken,
  findCustomerById,
  findCustomerByPhone,
  hashPasswordScrypt,
  insertCustomerRow,
  isDatabaseConfigured,
  listOrdersByPhone,
  StoredCustomerAddress,
  StoredCustomerRow,
  updateCustomerById,
  verifyCustomerBearerToken,
  verifyPasswordScrypt,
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

function normalizePhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(0, 10);
}

function sanitizeCustomerProfile(row: StoredCustomerRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || '',
    savedAddress: row.saved_address || {},
    createdAt: row.created_at,
  };
}

export default async function handler(req: Request): Promise<Response> {
  try {
    if (!isDatabaseConfigured()) {
      return jsonResponse(
        {
          ok: false,
          code: 'DB_NOT_CONFIGURED',
          error:
            'Customer accounts require Supabase configuration (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).',
        },
        503
      );
    }

    if (req.method === 'GET') {
      const session = verifyCustomerBearerToken(req);
      if (!session) {
        return jsonResponse({ ok: false, error: 'Please sign in to view your account.' }, 401);
      }

      const customer = await findCustomerById(session.customerId);
      if (!customer) {
        return jsonResponse({ ok: false, error: 'Account not found. Please sign in again.' }, 401);
      }

      const orders = await listOrdersByPhone(customer.phone);
      return jsonResponse({
        ok: true,
        customer: sanitizeCustomerProfile(customer),
        orders,
      });
    }

    if (req.method === 'PATCH') {
      const session = verifyCustomerBearerToken(req);
      if (!session) {
        return jsonResponse({ ok: false, error: 'Unauthorized. Please sign in.' }, 401);
      }

      let body: {
        fullName?: string;
        email?: string;
        savedAddress?: StoredCustomerAddress;
      };
      try {
        body = (await req.json()) as {
          fullName?: string;
          email?: string;
          savedAddress?: StoredCustomerAddress;
        };
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
      }

      const patch: Partial<Pick<StoredCustomerRow, 'full_name' | 'email' | 'saved_address'>> = {};

      if (typeof body.fullName === 'string' && body.fullName.trim().length >= 2) {
        patch.full_name = body.fullName.trim().slice(0, 100);
      }
      if (typeof body.email === 'string') {
        patch.email = body.email.trim().slice(0, 140);
      }
      if (body.savedAddress && typeof body.savedAddress === 'object') {
        const addr = body.savedAddress;
        patch.saved_address = {
          fullName: typeof addr.fullName === 'string' ? addr.fullName.trim().slice(0, 100) : '',
          phone: typeof addr.phone === 'string' ? normalizePhone(addr.phone) : session.phone,
          addressLine1:
            typeof addr.addressLine1 === 'string' ? addr.addressLine1.trim().slice(0, 200) : '',
          addressLine2:
            typeof addr.addressLine2 === 'string' ? addr.addressLine2.trim().slice(0, 150) : '',
          city: typeof addr.city === 'string' ? addr.city.trim().slice(0, 80) : '',
          state: typeof addr.state === 'string' ? addr.state.trim().slice(0, 80) : '',
          pincode:
            typeof addr.pincode === 'string'
              ? addr.pincode.replace(/\D/g, '').slice(0, 6)
              : '',
        };
      }

      const updated = await updateCustomerById(session.customerId, patch);
      if (!updated) {
        return jsonResponse({ ok: false, error: 'Account not found.' }, 404);
      }

      return jsonResponse({
        ok: true,
        customer: sanitizeCustomerProfile(updated),
      });
    }

    if (req.method !== 'POST') {
      return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
    }

    let body: {
      action?: string;
      fullName?: string;
      phone?: string;
      email?: string;
      password?: string;
    };
    try {
      body = (await req.json()) as {
        action?: string;
        fullName?: string;
        phone?: string;
        email?: string;
        password?: string;
      };
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
    }

    const phone = normalizePhone(body.phone || '');
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return jsonResponse(
        { ok: false, error: 'Enter a valid 10-digit Indian mobile number.' },
        400
      );
    }

    const password = typeof body.password === 'string' ? body.password : '';

    if (body.action === 'signup') {
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      if (fullName.length < 2) {
        return jsonResponse({ ok: false, error: 'Enter your full name (min 2 characters).' }, 400);
      }
      if (password.length < 6) {
        return jsonResponse(
          { ok: false, error: 'Password must be at least 6 characters.' },
          400
        );
      }

      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 140) : '';
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ ok: false, error: 'Enter a valid email address.' }, 400);
      }

      const existing = await findCustomerByPhone(phone);
      if (existing) {
        return jsonResponse(
          {
            ok: false,
            error: 'An account with this mobile number already exists. Please sign in.',
          },
          409
        );
      }

      const created = await insertCustomerRow({
        full_name: fullName.slice(0, 100),
        phone,
        email,
        password_hash: hashPasswordScrypt(password),
      });

      const token = createCustomerBearerToken(created.id, created.phone);
      return jsonResponse({
        ok: true,
        token,
        customer: sanitizeCustomerProfile(created),
        orders: [],
      });
    }

    // Standard customer login
    if (!password) {
      return jsonResponse({ ok: false, error: 'Enter your password.' }, 400);
    }

    const existing = await findCustomerByPhone(phone);
    if (!existing || !verifyPasswordScrypt(password, existing.password_hash)) {
      return jsonResponse(
        { ok: false, error: 'Invalid mobile number or password.' },
        401
      );
    }

    const token = createCustomerBearerToken(existing.id, existing.phone);
    const orders = await listOrdersByPhone(existing.phone);

    return jsonResponse({
      ok: true,
      token,
      customer: sanitizeCustomerProfile(existing),
      orders,
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : 'Unexpected server error in customer-auth.',
      },
      500
    );
  }
}
