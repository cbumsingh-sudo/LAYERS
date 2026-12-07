import crypto from 'node:crypto';

export const ALLOWED_ORDER_STATUSES = [
  'pending_payment',
  'confirmed_cod',
  'paid',
  'printing',
  'shipped',
  'delivered',
  'cancelled',
] as const;

export type OrderStatus = (typeof ALLOWED_ORDER_STATUSES)[number];

export interface StoredOrderItem {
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

export interface StoredOrderRow {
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
  items: StoredOrderItem[];
  created_at: string;
  updated_at: string;
}

function cleanEnv(name: string): string {
  return (process.env[name] || '').trim().replace(/^['"]|['"]$/g, '');
}

export function isDatabaseConfigured(): boolean {
  return Boolean(cleanEnv('SUPABASE_URL') && cleanEnv('SUPABASE_SERVICE_ROLE_KEY'));
}

function getSupabaseHeaders(): Record<string, string> {
  const serviceKey = cleanEnv('SUPABASE_SERVICE_ROLE_KEY');
  const headers: Record<string, string> = {
    apikey: serviceKey,
    'Content-Type': 'application/json',
    'User-Agent': 'Layerscart-Netlify-Server/1.0',
  };

  // Legacy Supabase service_role keys are JWTs (start with "eyJ") and use Bearer auth.
  // Modern Supabase secret keys ("sb_secret_...") are NOT JWTs and MUST only be sent via "apikey".
  if (serviceKey && !serviceKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }

  return headers;
}

function getSupabaseRestUrl(path: string): string {
  let base = cleanEnv('SUPABASE_URL').replace(/\/+$/, '');
  if (base && !/^https?:\/\//i.test(base)) {
    base = `https://${base}`;
  }
  return `${base}/rest/v1/${path}`;
}

function formatSupabaseError(action: string, status: number, errText: string): Error {
  const key = cleanEnv('SUPABASE_SERVICE_ROLE_KEY');
  if (key.startsWith('sb_publishable_')) {
    return new Error(
      'Netlify has a Supabase Publishable key (sb_publishable_...) in SUPABASE_SERVICE_ROLE_KEY. Replace it with the Secret key (sb_secret_... or service_role) and redeploy.'
    );
  }
  if (status === 401 || status === 403) {
    return new Error(
      `Supabase authorization failed (${status}): Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (use the secret / service_role key, not anon/publishable). Details: ${errText.slice(0, 180)}`
    );
  }
  if (status === 404 || errText.includes('PGRST205') || errText.includes('Could not find the table')) {
    return new Error(
      `Supabase table missing (${status}): Run supabase/schema.sql inside Supabase Dashboard -> SQL Editor first. Details: ${errText.slice(0, 180)}`
    );
  }
  return new Error(`Database ${action} failed (${status}): ${errText.slice(0, 260)}`);
}

export async function insertOrderRow(row: Omit<StoredOrderRow, 'created_at' | 'updated_at'>): Promise<StoredOrderRow> {
  const res = await fetch(getSupabaseRestUrl('orders'), {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'return=representation',
    },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('insert', res.status, errText);
  }

  const data = (await res.json()) as StoredOrderRow[];
  return data[0];
}

export async function updateOrderByNumber(
  orderNumber: string,
  patch: Partial<Pick<StoredOrderRow, 'status' | 'razorpay_payment_id' | 'tracking_note'>>
): Promise<StoredOrderRow | null> {
  const params = new URLSearchParams({
    order_number: `eq.${orderNumber}`,
  });
  const res = await fetch(getSupabaseRestUrl(`orders?${params.toString()}`), {
    method: 'PATCH',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      ...patch,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('update', res.status, errText);
  }

  const data = (await res.json()) as StoredOrderRow[];
  return data[0] ?? null;
}

export async function listAllOrders(): Promise<StoredOrderRow[]> {
  const params = new URLSearchParams({
    select: '*',
    order: 'created_at.desc',
    limit: '200',
  });
  const res = await fetch(getSupabaseRestUrl(`orders?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('query', res.status, errText);
  }

  return (await res.json()) as StoredOrderRow[];
}

export async function findOrderByNumberAndPhone(
  orderNumber: string,
  phone: string
): Promise<StoredOrderRow | null> {
  const params = new URLSearchParams({
    select:
      'order_number,customer_name,customer_phone,city,state,pincode,payment_method,status,subtotal_inr,shipping_fee_inr,discount_inr,total_inr,tracking_note,items,created_at,updated_at',
    order_number: `eq.${orderNumber}`,
    customer_phone: `eq.${phone}`,
    limit: '1',
  });
  const res = await fetch(getSupabaseRestUrl(`orders?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('query', res.status, errText);
  }

  const rows = (await res.json()) as StoredOrderRow[];
  return rows[0] ?? null;
}

export async function getClaimedAdminHash(): Promise<string | null> {
  const params = new URLSearchParams({
    select: 'password_hash',
    id: 'eq.primary_admin',
    limit: '1',
  });
  const res = await fetch(getSupabaseRestUrl(`admin_settings?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ password_hash: string }>;
  return rows[0]?.password_hash ?? null;
}

export async function saveClaimedAdminHash(passwordHash: string): Promise<boolean> {
  const res = await fetch(getSupabaseRestUrl('admin_settings'), {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      id: 'primary_admin',
      password_hash: passwordHash,
    }),
  });
  return res.ok;
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

// Ephemeral fallback key if neither ADMIN_SESSION_SECRET nor ADMIN_PASSWORD is configured
const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');

function getTokenSigningKey(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const adminPwd = process.env.ADMIN_PASSWORD?.trim();
  if (adminPwd) {
    return crypto.createHmac('sha256', 'layerscart-admin-session-v1').update(adminPwd).digest('hex');
  }
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceKey) {
    return crypto.createHmac('sha256', 'layerscart-admin-session-v1').update(serviceKey).digest('hex');
  }
  return EPHEMERAL_FALLBACK_KEY;
}

export function createAdminBearerToken(): string {
  const exp = Date.now() + 12 * 60 * 60 * 1000; // 12h session
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp }), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTokenSigningKey())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminBearerToken(req: Request): boolean {
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getTokenSigningKey())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export interface StoredProductRow {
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
  created_at?: string;
  updated_at?: string;
}

export async function listStoredProducts(): Promise<{
  products: StoredProductRow[];
  tableReady: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { products: [], tableReady: false };
  }

  const params = new URLSearchParams({
    select: '*',
    order: 'release_order.desc',
    limit: '250',
  });
  const res = await fetch(getSupabaseRestUrl(`products?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text();
    if (res.status === 404 || errText.includes('PGRST205') || errText.includes('Could not find the table')) {
      return { products: [], tableReady: false };
    }
    throw formatSupabaseError('query products', res.status, errText);
  }

  const rows = (await res.json()) as StoredProductRow[];
  return { products: Array.isArray(rows) ? rows : [], tableReady: true };
}

export async function upsertStoredProduct(
  row: Omit<StoredProductRow, 'created_at' | 'updated_at'>
): Promise<StoredProductRow> {
  const params = new URLSearchParams({ on_conflict: 'id' });
  const res = await fetch(getSupabaseRestUrl(`products?${params.toString()}`), {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify({
      ...row,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('upsert product', res.status, errText);
  }

  const data = (await res.json()) as StoredProductRow[];
  return data[0];
}

export async function deleteStoredProduct(id: string): Promise<boolean> {
  const params = new URLSearchParams({ id: `eq.${id}` });
  const res = await fetch(getSupabaseRestUrl(`products?${params.toString()}`), {
    method: 'DELETE',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'return=minimal',
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('delete product', res.status, errText);
  }

  return true;
}

export interface StoredCustomerAddress {
  fullName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface StoredCustomerRow {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  password_hash: string;
  saved_address: StoredCustomerAddress;
  created_at: string;
  updated_at: string;
}

export async function findCustomerByPhone(phone: string): Promise<StoredCustomerRow | null> {
  const params = new URLSearchParams({
    select: '*',
    phone: `eq.${phone}`,
    limit: '1',
  });
  const res = await fetch(getSupabaseRestUrl(`customers?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('query customer', res.status, errText);
  }

  const rows = (await res.json()) as StoredCustomerRow[];
  return rows[0] ?? null;
}

export async function findCustomerById(id: string): Promise<StoredCustomerRow | null> {
  const params = new URLSearchParams({
    select: '*',
    id: `eq.${id}`,
    limit: '1',
  });
  const res = await fetch(getSupabaseRestUrl(`customers?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('query customer', res.status, errText);
  }

  const rows = (await res.json()) as StoredCustomerRow[];
  return rows[0] ?? null;
}

export async function insertCustomerRow(input: {
  full_name: string;
  phone: string;
  email: string;
  password_hash: string;
}): Promise<StoredCustomerRow> {
  const res = await fetch(getSupabaseRestUrl('customers'), {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      ...input,
      saved_address: {},
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('create account', res.status, errText);
  }

  const rows = (await res.json()) as StoredCustomerRow[];
  return rows[0];
}

export async function updateCustomerById(
  id: string,
  patch: Partial<Pick<StoredCustomerRow, 'full_name' | 'email' | 'saved_address'>>
): Promise<StoredCustomerRow | null> {
  const params = new URLSearchParams({ id: `eq.${id}` });
  const res = await fetch(getSupabaseRestUrl(`customers?${params.toString()}`), {
    method: 'PATCH',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      ...patch,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('update account', res.status, errText);
  }

  const rows = (await res.json()) as StoredCustomerRow[];
  return rows[0] ?? null;
}

export async function listOrdersByPhone(phone: string): Promise<StoredOrderRow[]> {
  const params = new URLSearchParams({
    select:
      'order_number,customer_name,customer_phone,address_line1,address_line2,city,state,pincode,payment_method,status,subtotal_inr,shipping_fee_inr,discount_inr,total_inr,tracking_note,items,created_at,updated_at',
    customer_phone: `eq.${phone}`,
    order: 'created_at.desc',
    limit: '50',
  });
  const res = await fetch(getSupabaseRestUrl(`orders?${params.toString()}`), {
    method: 'GET',
    headers: getSupabaseHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw formatSupabaseError('query customer orders', res.status, errText);
  }

  return (await res.json()) as StoredOrderRow[];
}

export function createCustomerBearerToken(customerId: string, phone: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days session
  const payload = Buffer.from(
    JSON.stringify({ role: 'customer', sub: customerId, phone, exp }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTokenSigningKey())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyCustomerBearerToken(
  req: Request
): { customerId: string; phone: string } | null {
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getTokenSigningKey())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      sub?: string;
      phone?: string;
      exp?: number;
    };
    if (
      decoded.role === 'customer' &&
      typeof decoded.sub === 'string' &&
      typeof decoded.phone === 'string' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    ) {
      return { customerId: decoded.sub, phone: decoded.phone };
    }
    return null;
  } catch {
    return null;
  }
}
