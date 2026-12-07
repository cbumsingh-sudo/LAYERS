/**
 * LAYERSCART Brand Configuration
 * Update WHATSAPP_PHONE (include country code without '+') before going live.
 */
export const BRAND_CONFIG = {
  name: 'LAYERSCART',
  established: 'EST. 2026',
  whatsappPhone: '916209192780',
  whatsappDisplay: '+91 62091 92780',
  instagramHandle: '@layerscart',
  instagramUrl: 'https://www.instagram.com/layerscart/',
  email: 'layerscart@gmail.com',
  city: 'Bengaluru · Dhanbad, India',
  offices: [
    'Hosakote, Bengaluru, Karnataka 562114',
    'Dhanbad, Jharkhand 828203',
  ],
  freeShippingThreshold: 1499,
} as const;

/**
 * BUSINESS & LEGAL DETAILS (Used on Contact Us, Privacy Policy, Terms, Refund & Shipping pages)
 */
export const BUSINESS_LEGAL_PLACEHOLDERS = {
  legalEntityName: 'LAYERCART PVT. LTD',
  brandDisplayName: 'LAYERSCART',
  ownerOrGrievanceOfficer: 'Shivam Kumar (Founder)',
  registeredAddress: 'Hosakote, Bengaluru, Karnataka - 562114, India',
  secondOfficeAddress: 'Dhanbad, Jharkhand - 828203, India',
  dispatchAddress: 'Hosakote, Bengaluru (562114) & Dhanbad, Jharkhand (828203)',
  supportEmail: 'layerscart@gmail.com',
  supportPhone: '+91 62091 92780',
  supportHours: 'Mon–Sat, 10:00 AM – 6:00 PM IST',
  websiteUrl: 'https://www.layerscart.in',
  jurisdictionCity: 'Bengaluru, Karnataka',
  lastUpdated: 'April 2026',
} as const;

export const TAGLINES = {
  hero: 'Everyday fits, bigger dreams.',
  covers: 'Your style. Every call.',
  carry: 'Carry your style.',
  rare: 'Rare deserves.',
  poem: 'Be a poem, even if no one knows how to read you.',
} as const;

export const TSHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export const PHONE_MODELS = [
  'iPhone 16 Pro Max',
  'iPhone 16 Pro',
  'iPhone 16 / 15',
  'iPhone 15 Pro Max',
  'iPhone 14 / 13',
  'Samsung Galaxy S24 Ultra',
  'Samsung Galaxy S24',
  'OnePlus 12 / 12R',
  'OnePlus Nord 4',
  'Realme GT 6 / 13 Pro+',
  'Nothing Phone (2a) / (2)',
  'Google Pixel 9 / 8',
] as const;

/**
 * Generated studio photography paths.
 * SWAP WITH REAL PHOTOS: Replace these URL strings with your own product photo paths
 * (e.g., '/images/my-photo.jpg') whenever you upload real shoot photography.
 */
export const STUDIO_IMAGES = {
  heroCampaign: '/src/assets/images/hero_layerscart_campaign_1796279748838.jpg',
  categoryCovers: '/src/assets/images/category_covers_studio_1796279748438.jpg',
  categoryTees: '/src/assets/images/category_tees_studio_1796279748558.jpg',
  teeCrimsonDrop: '/src/assets/images/product_tee_crimson_drop_1796279748843.jpg',
  teeCreamPoem: '/src/assets/images/product_tee_cream_poem_1796279750374.jpg',
  caseObsidianArt: '/src/assets/images/product_case_obsidian_art_1796279749872.jpg',
} as const;
