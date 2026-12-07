export type ProductCategory = 'tshirts' | 'covers';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type ArtworkVariant =
  | 'photo'
  | 'case-poem'
  | 'case-rare'
  | 'case-crimson-grid'
  | 'tee-bigger-dreams'
  | 'tee-carry-style';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  tag: string;
  isNew?: boolean;
  releaseOrder: number;
  tagline: string;
  description: string;
  specs: string[];
  /* SWAP WITH REAL PHOTO: Set `image` to '/images/your-product.jpg' to replace vector artwork or studio shot */
  image?: string;
  artworkVariant: ArtworkVariant;
  accentHex?: string;
}

export interface CustomCoverMeta {
  assetId: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  naturalWidth: number;
  naturalHeight: number;
  zoom: number;
  offsetX: number; // percentage -50 to 50
  offsetY: number; // percentage -50 to 50
  isUserUpload: boolean;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  slug: string;
  name: string;
  category: ProductCategory | 'custom';
  price: number;
  quantity: number;
  variant: string; // Size (S-XXL) or Phone Model
  image?: string;
  artworkVariant: ArtworkVariant | 'custom-upload';
  customPreviewUrl?: string;
  customFinish?: string;
  customCaption?: string;
  customAssetId?: string;
  customMeta?: CustomCoverMeta;
}

export interface InstagramPost {
  id: string;
  caption: string;
  tagline: string;
  image?: string;
  artworkVariant: ArtworkVariant | 'editorial-manifesto';
  aspectClass?: string;
}
