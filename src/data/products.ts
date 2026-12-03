import { STUDIO_IMAGES, TAGLINES } from '../config/brand';
import { InstagramPost, Product } from '../types';

/**
 * 8 Featured Products (4 Heavyweight Oversized T-Shirts + 4 Printed Mobile Covers).
 *
 * HOW TO SWAP PRODUCT IMAGES WITH REAL PHOTOS:
 * Add or replace the `image` property on any item below with your local image path
 * (e.g. `image: '/images/products/tee-01.jpg'`), and set `artworkVariant: 'photo'`.
 */
export const PRODUCTS: Product[] = [
  {
    id: 'lc-tee-01',
    slug: 'crimson-tribe-oversized-tee',
    name: 'Crimson Tribe 240GSM Tee',
    category: 'tshirts',
    categoryLabel: 'Oversized T-Shirt',
    price: 1299,
    compareAtPrice: 1599,
    tag: 'Drop 01',
    isNew: true,
    releaseOrder: 8,
    tagline: TAGLINES.hero,
    description:
      'Cut in a boxy drop-shoulder silhouette from 240GSM combed Indian French terry cotton. Finished with puff-ink crimson back typography that ages like vintage tour merch.',
    specs: [
      '240 GSM 100% Super-Combed Cotton',
      'Relaxed Boxy Drop-Shoulder Fit',
      'High-Density Crimson & Cream Puff Print',
      'Pre-Shrunk · Bio-Washed',
    ],
    image: STUDIO_IMAGES.teeCrimsonDrop, // <-- SWAP WITH REAL PHOTO
    artworkVariant: 'photo',
  },
  {
    id: 'lc-case-01',
    slug: 'street-architect-impact-case',
    name: 'Street Architect Impact Case',
    category: 'covers',
    categoryLabel: 'Mobile Cover',
    price: 699,
    compareAtPrice: 899,
    tag: 'Bestseller',
    isNew: true,
    releaseOrder: 7,
    tagline: TAGLINES.covers,
    description:
      'Matte-black polycarbonate shell fused with raised shock-absorbing TPU bumpers. UV-cured crimson and warm cream streetwear graphics sealed under an anti-scratch coat.',
    specs: [
      'Dual-Layer Shockproof TPU + Polycarbonate',
      'Raised 1.8mm Camera & Screen Lip',
      'Fade-Proof Matte UV Art Print',
      'Wireless Charging Compatible',
    ],
    image: STUDIO_IMAGES.caseObsidianArt, // <-- SWAP WITH REAL PHOTO
    artworkVariant: 'photo',
  },
  {
    id: 'lc-tee-02',
    slug: 'silence-poem-cream-tee',
    name: 'Silence Poem Cream Tee',
    category: 'tshirts',
    categoryLabel: 'Oversized T-Shirt',
    price: 1199,
    tag: 'Limited Run',
    isNew: true,
    releaseOrder: 6,
    tagline: TAGLINES.poem,
    description:
      'Warm unbleached cream jersey with restrained crimson chest poetry. Engineered for clean layering under overshirts or standalone monochrome streetwear statements.',
    specs: [
      '240 GSM Unbleached Cream Jersey',
      'Ribbed 1.2-inch Crew Collar',
      'Water-Based Soft Hand-Feel Print',
      'Made in Tiruppur, India',
    ],
    image: STUDIO_IMAGES.teeCreamPoem, // <-- SWAP WITH REAL PHOTO
    artworkVariant: 'photo',
  },
  {
    id: 'lc-case-02',
    slug: 'noir-sessions-trio-edition',
    name: 'Noir Sessions Matte Case',
    category: 'covers',
    categoryLabel: 'Mobile Cover',
    price: 649,
    tag: 'Drop 01',
    isNew: true,
    releaseOrder: 5,
    tagline: TAGLINES.carry,
    description:
      'Precision-molded matte obsidian cover with deep oxblood geometric layers. Grippy micro-textured sides built for everyday hustle from metro rides to late-night sets.',
    specs: [
      'Anti-Fingerprint Velvet Matte Finish',
      'Microfiber Inner Cushion Lining',
      'Tactile Metal-Feel Side Buttons',
      '6ft Drop Tested',
    ],
    image: STUDIO_IMAGES.categoryCovers, // <-- SWAP WITH REAL PHOTO
    artworkVariant: 'photo',
  },
  {
    id: 'lc-tee-03',
    slug: 'bigger-dreams-heavy-tee',
    name: 'Bigger Dreams Heavy Tee',
    category: 'tshirts',
    categoryLabel: 'Oversized T-Shirt',
    price: 1349,
    tag: 'Archive 26',
    isNew: false,
    releaseOrder: 4,
    tagline: TAGLINES.hero,
    description:
      'Jet-black heavyweight boxy tee featuring our signature editorial back manifesto: "Everyday fits, bigger dreams." Built to hold its architectural drape wash after wash.',
    specs: [
      '260 GSM Heavyweight Loopback Knit',
      'Dropped Shoulders & Wide Sleeves',
      'Crack-Resistant Screen Print',
      'Woven Hem Brand Label',
    ],
    // <-- SWAP WITH REAL PHOTO: add `image: '/images/bigger-dreams-tee.jpg'` and set `artworkVariant: 'photo'`
    artworkVariant: 'tee-bigger-dreams',
  },
  {
    id: 'lc-case-03',
    slug: 'be-a-poem-glass-case',
    name: 'Be A Poem Editorial Case',
    category: 'covers',
    categoryLabel: 'Mobile Cover',
    price: 599,
    tag: 'Signature',
    isNew: false,
    releaseOrder: 3,
    tagline: TAGLINES.poem,
    description:
      'Tempered 9H gloss-back cover framed in matte black bumper walls, pairing serif poetry with crimson editorial accents.',
    specs: [
      '9H Scratch-Resistant Tempered Glass Back',
      'Shock-Absorbing Matte Black Perimeter',
      'Precision Speaker & Port Cutouts',
      'Slim 1.9mm Profile',
    ],
    // <-- SWAP WITH REAL PHOTO: add `image: '/images/be-a-poem-case.jpg'` and set `artworkVariant: 'photo'`
    artworkVariant: 'case-poem',
  },
  {
    id: 'lc-tee-04',
    slug: 'carry-your-style-washed-tee',
    name: 'Carry Your Style Acid Tee',
    category: 'tshirts',
    categoryLabel: 'Oversized T-Shirt',
    price: 1399,
    compareAtPrice: 1699,
    tag: 'Signature',
    isNew: false,
    releaseOrder: 2,
    tagline: TAGLINES.carry,
    description:
      'Charcoal enzyme-washed oversized tee accented with crisp cream chest script and crimson coordinate grid artwork on the reverse.',
    specs: [
      '240 GSM Enzyme-Washed Charcoal Cotton',
      'Vintage Sun-Faded Hand Feel',
      'Reinforced Neck Tape',
      'Unisex Streetwear Fit',
    ],
    // <-- SWAP WITH REAL PHOTO: add `image: '/images/carry-style-tee.jpg'` and set `artworkVariant: 'photo'`
    artworkVariant: 'tee-carry-style',
  },
  {
    id: 'lc-case-04',
    slug: 'rare-deserves-crimson-case',
    name: 'Rare Deserves Crimson Case',
    category: 'covers',
    categoryLabel: 'Mobile Cover',
    price: 749,
    tag: 'Limited Run',
    isNew: true,
    releaseOrder: 1,
    tagline: TAGLINES.rare,
    description:
      'Deep crimson-on-obsidian layered case crafted for collectors who treat everyday carry as an extension of their wardrobe.',
    specs: [
      'MagSafe Ring-Compatible Slim Core',
      'Raised Camera Guard Frame',
      'Ultra-Crisp UV Layered Print',
      'Anti-Yellowing Side Bumper',
    ],
    // <-- SWAP WITH REAL PHOTO: add `image: '/images/rare-deserves-case.jpg'` and set `artworkVariant: 'photo'`
    artworkVariant: 'case-rare',
  },
];

export const INSTAGRAM_POSTS: InstagramPost[] = [
  {
    id: 'ig-1',
    caption: 'Everyday fits, bigger dreams. Drop 01 live now.',
    tagline: TAGLINES.hero,
    image: STUDIO_IMAGES.heroCampaign,
    artworkVariant: 'photo',
  },
  {
    id: 'ig-2',
    caption: 'Your style. Every call. Precision matte covers.',
    tagline: TAGLINES.covers,
    image: STUDIO_IMAGES.categoryCovers,
    artworkVariant: 'photo',
  },
  {
    id: 'ig-3',
    caption: 'Be a poem, even if no one knows how to read you.',
    tagline: TAGLINES.poem,
    image: STUDIO_IMAGES.teeCreamPoem,
    artworkVariant: 'photo',
  },
  {
    id: 'ig-4',
    caption: '240GSM boxy drape in obsidian & crimson.',
    tagline: TAGLINES.rare,
    image: STUDIO_IMAGES.teeCrimsonDrop,
    artworkVariant: 'photo',
  },
  {
    id: 'ig-5',
    caption: 'Carry your style from studio to midnight streets.',
    tagline: TAGLINES.carry,
    image: STUDIO_IMAGES.caseObsidianArt,
    artworkVariant: 'photo',
  },
  {
    id: 'ig-6',
    caption: 'Heavyweight cotton meets architectural concrete.',
    tagline: 'EST. 2026 · INDIA',
    image: STUDIO_IMAGES.categoryTees,
    artworkVariant: 'photo',
  },
];
