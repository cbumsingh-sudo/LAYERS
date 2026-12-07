import { listStoredProducts } from './_db';

export interface ServerProductEntry {
  id: string;
  name: string;
  priceInr: number;
  category: 'tshirts' | 'covers' | 'custom';
}

export const SERVER_PRODUCT_CATALOG: Record<string, ServerProductEntry> = {
  'lc-tee-01': {
    id: 'lc-tee-01',
    name: 'Crimson Tribe 240GSM Tee',
    priceInr: 1299,
    category: 'tshirts',
  },
  'lc-case-01': {
    id: 'lc-case-01',
    name: 'Street Architect Impact Case',
    priceInr: 699,
    category: 'covers',
  },
  'lc-tee-02': {
    id: 'lc-tee-02',
    name: 'Silence Poem Cream Tee',
    priceInr: 1199,
    category: 'tshirts',
  },
  'lc-case-02': {
    id: 'lc-case-02',
    name: 'Noir Sessions Matte Case',
    priceInr: 649,
    category: 'covers',
  },
  'lc-tee-03': {
    id: 'lc-tee-03',
    name: 'Bigger Dreams Heavy Tee',
    priceInr: 1349,
    category: 'tshirts',
  },
  'lc-case-03': {
    id: 'lc-case-03',
    name: 'Be A Poem Editorial Case',
    priceInr: 599,
    category: 'covers',
  },
  'lc-tee-04': {
    id: 'lc-tee-04',
    name: 'Carry Your Style Acid Tee',
    priceInr: 1399,
    category: 'tshirts',
  },
  'lc-case-04': {
    id: 'lc-case-04',
    name: 'Rare Deserves Crimson Case',
    priceInr: 749,
    category: 'covers',
  },
  'custom-cover': {
    id: 'custom-cover',
    name: 'Custom Printed Cover',
    priceInr: 699,
    category: 'custom',
  },
};

export const FREE_SHIPPING_THRESHOLD_INR = 1499;
export const STANDARD_SHIPPING_FEE_INR = 79;

export async function getEffectiveServerCatalog(): Promise<Record<string, ServerProductEntry>> {
  const merged: Record<string, ServerProductEntry> = { ...SERVER_PRODUCT_CATALOG };

  try {
    const { products } = await listStoredProducts();
    for (const row of products) {
      if (!row.active) {
        delete merged[row.id];
        continue;
      }
      merged[row.id] = {
        id: row.id,
        name: row.name,
        priceInr: row.price,
        category: row.category,
      };
    }
  } catch {
    // Fall back to default built-in catalog if DB query fails
  }

  return merged;
}
