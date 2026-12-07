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
