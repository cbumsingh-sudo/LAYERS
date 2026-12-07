import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CategoriesSection } from './components/CategoriesSection';
import { CustomCoverPayload, CustomCoverSection } from './components/CustomCoverSection';
import {
  CustomerAuthModal,
  CustomerOrderSummary,
  CustomerProfile,
} from './components/CustomerAuthModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InstagramFeedSection } from './components/InstagramFeedSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { Navbar } from './components/Navbar';
import { NewsletterSection } from './components/NewsletterSection';
import { OurStorySection } from './components/OurStorySection';
import { POLICY_PAGE_TABS, PolicyPages, PolicyPageSlug } from './components/PolicyPages';
import { ProductDetailPage } from './components/ProductDetailPage';
import { QuickViewModal } from './components/QuickViewModal';
import { WhyLayerscartSection } from './components/WhyLayerscartSection';
import { PRODUCTS } from './data/products';
import { CartItem, Product, ProductCategory, SortOption } from './types';
import {
  DbProductRow,
  DEFAULT_CUSTOM_COVER_PRICE,
  mergeCatalogWithDbProducts,
} from './utils/catalogSync';
import {
  clearAllOriginalCoverAssets,
  deleteOriginalCoverAsset,
} from './utils/customCoverStorage';
import { CustomerShippingDetails } from './utils/checkoutValidation';

const CART_STORAGE_KEY = 'layerscart_cart_v1';
const CUSTOMER_TOKEN_STORAGE_KEY = 'layerscart_customer_token_v1';

function loadStoredCustomerToken(): string | null {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function parsePolicyHash(hash: string): PolicyPageSlug | null {
  const clean = hash.replace(/^#/, '');
  const found = POLICY_PAGE_TABS.find((t) => t.slug === clean);
  return found ? found.slug : null;
}

function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [customCoverPrice, setCustomCoverPrice] = useState<number>(DEFAULT_CUSTOM_COVER_PRICE);
  const [cart, setCart] = useState<CartItem[]>(loadCartFromStorage);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [customerToken, setCustomerToken] = useState<string | null>(loadStoredCustomerToken);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrderSummary[]>([]);
  const [customerOrdersLoading, setCustomerOrdersLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isAdminView, setIsAdminView] = useState<boolean>(
    () => window.location.hash === '#admin'
  );
  const [activePolicyPage, setActivePolicyPage] = useState<PolicyPageSlug | null>(() =>
    parsePolicyHash(window.location.hash)
  );
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#product/')) {
      return hash.replace('#product/', '');
    }
    return null;
  });

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues for large custom data URLs
    }
  }, [cart]);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) return;
      const data = (await res.json()) as { ok?: boolean; products?: DbProductRow[] };
      if (data.ok && Array.isArray(data.products) && data.products.length > 0) {
        const merged = mergeCatalogWithDbProducts(data.products);
        setCatalogProducts(merged.products);
        setCustomCoverPrice(merged.customCoverPrice);
      } else if (data.ok && Array.isArray(data.products) && data.products.length === 0) {
        setCatalogProducts(PRODUCTS);
        setCustomCoverPrice(DEFAULT_CUSTOM_COVER_PRICE);
      }
    } catch {
      // Keep default catalog if offline / preview
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const fetchCustomerAccount = useCallback(async (token: string) => {
    setCustomerOrdersLoading(true);
    try {
      const res = await fetch('/api/customer-auth', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setCustomerToken(null);
        setCustomerProfile(null);
        setCustomerOrders([]);
        try {
          localStorage.removeItem(CUSTOMER_TOKEN_STORAGE_KEY);
        } catch {
          // ignore
        }
        return;
      }
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) return;
      const data = (await res.json()) as {
        ok?: boolean;
        customer?: CustomerProfile;
        orders?: CustomerOrderSummary[];
      };
      if (data.ok && data.customer) {
        setCustomerProfile(data.customer);
        setCustomerOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } catch {
      // Ignore network errors
    } finally {
      setCustomerOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (customerToken) {
      void fetchCustomerAccount(customerToken);
    }
  }, [customerToken, fetchCustomerAccount]);

  const handleCustomerAuthenticated = (
    token: string,
    profile: CustomerProfile,
    orders: CustomerOrderSummary[]
  ) => {
    setCustomerToken(token);
    setCustomerProfile(profile);
    setCustomerOrders(orders);
    try {
      localStorage.setItem(CUSTOMER_TOKEN_STORAGE_KEY, token);
    } catch {
      // ignore
    }
  };

  const handleCustomerLogout = () => {
    setCustomerToken(null);
    setCustomerProfile(null);
    setCustomerOrders([]);
    try {
      localStorage.removeItem(CUSTOMER_TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleSaveCustomerAddress = async (addr: CustomerShippingDetails) => {
    if (!customerToken) return;
    try {
      const res = await fetch('/api/customer-auth', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({ savedAddress: addr }),
      });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; customer?: CustomerProfile };
        if (data.ok && data.customer) {
          setCustomerProfile(data.customer);
        }
        void fetchCustomerAccount(customerToken);
      }
    } catch {
      // Ignore background address sync failure
    }
  };

  // Sync browser back/forward navigation for product, policy & admin pages
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      setIsAdminView(hash === '#admin');
      setActivePolicyPage(parsePolicyHash(hash));
      if (hash.startsWith('#product/')) {
        setActiveProductSlug(hash.replace('#product/', ''));
      } else {
        setActiveProductSlug(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openProductPage = (product: Product) => {
    setIsAdminView(false);
    setActivePolicyPage(null);
    setActiveProductSlug(product.slug);
    window.history.pushState(null, '', `#product/${product.slug}`);
  };

  const openAdminPage = () => {
    setActiveProductSlug(null);
    setActivePolicyPage(null);
    setIsAdminView(true);
    window.history.pushState(null, '', '#admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPolicyPage = (page: PolicyPageSlug) => {
    setActiveProductSlug(null);
    setIsAdminView(false);
    setActivePolicyPage(page);
    window.history.pushState(null, '', `#${page}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = () => {
    if (activeProductSlug || isAdminView || activePolicyPage) {
      setActiveProductSlug(null);
      setIsAdminView(false);
      setActivePolicyPage(null);
      window.history.pushState(null, '', '#top');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const activeProduct = useMemo(
    () =>
      activeProductSlug
        ? catalogProducts.find((p) => p.slug === activeProductSlug) ?? null
        : null,
    [activeProductSlug, catalogProducts]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = catalogProducts.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query) ||
        item.tagline.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return b.releaseOrder - a.releaseOrder;
    });
  }, [activeCategory, searchQuery, sortBy, catalogProducts]);

  const handleAddToCart = (product: Product, variant: string, quantity = 1) => {
    const cartItemId = `${product.id}__${variant}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          price: product.price,
          quantity,
          variant,
          image: product.image,
          artworkVariant: product.artworkVariant,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const handleAddCustomCover = (payload: CustomCoverPayload) => {
    const customId = `custom__${payload.phoneModel}__${payload.finish}__${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        cartItemId: customId,
        productId: 'custom-cover',
        slug: 'custom-cover',
        name: 'Custom Printed Cover',
        category: 'custom',
        price: customCoverPrice,
        quantity: 1,
        variant: payload.phoneModel,
        artworkVariant: 'custom-upload',
        customPreviewUrl: payload.previewUrl,
        customFinish: payload.finish,
        customCaption: payload.caption || undefined,
        customAssetId: payload.customAssetId,
        customMeta: payload.customMeta,
      },
    ]);
    setIsCartOpen(true);
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) => {
      const target = prev.find((i) => i.cartItemId === cartItemId);
      if (target && target.quantity + delta <= 0 && target.customAssetId) {
        void deleteOriginalCoverAsset(target.customAssetId);
      }
      return prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => {
      const target = prev.find((i) => i.cartItemId === cartItemId);
      if (target?.customAssetId) {
        void deleteOriginalCoverAsset(target.customAssetId);
      }
      return prev.filter((item) => item.cartItemId !== cartItemId);
    });
  };

  const handleClearCart = () => {
    void clearAllOriginalCoverAssets();
    setCart([]);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-cream)]">
      {/* Subtle Film Grain Texture */}
      <div className="grain-overlay fixed inset-0 z-30" aria-hidden="true" />

      <Navbar
        cartCount={totalCartCount}
        searchQuery={searchQuery}
        customerName={customerProfile?.fullName ?? null}
        onSearchChange={setSearchQuery}
        onSelectCategory={setActiveCategory}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onNavigateHome={navigateHome}
      />

      {isAdminView ? (
        <AdminPage
          onBackToStore={navigateHome}
          onCatalogUpdated={() => void refreshCatalog()}
        />
      ) : activePolicyPage ? (
        <PolicyPages
          activePage={activePolicyPage}
          onSelectPage={openPolicyPage}
          onBackToStore={navigateHome}
        />
      ) : activeProduct ? (
        <ProductDetailPage
          product={activeProduct}
          relatedProducts={catalogProducts.filter((p) => p.id !== activeProduct.id)}
          onBack={navigateHome}
          onAddToCart={handleAddToCart}
          onSelectProduct={openProductPage}
        />
      ) : (
        <main>
          <HeroSection onShopCategory={(cat) => setActiveCategory(cat)} />
          <MarqueeStrip />
          <CategoriesSection onSelectCategory={(cat) => setActiveCategory(cat)} />
          <CatalogSection
            products={filteredProducts}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            sortBy={sortBy}
            onSortChange={setSortBy}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            onQuickView={(product) => setQuickViewProduct(product)}
            onOpenProductPage={openProductPage}
            onQuickAdd={(product) =>
              handleAddToCart(
                product,
                product.category === 'tshirts' ? 'Size L' : 'iPhone 16 Pro Max',
                1
              )
            }
          />
          <CustomCoverSection
            customCoverPrice={customCoverPrice}
            onAddCustomCover={handleAddCustomCover}
          />
          <WhyLayerscartSection />
          <InstagramFeedSection />
          <OurStorySection />
          <NewsletterSection />
        </main>
      )}

      <Footer
        onSelectCategory={setActiveCategory}
        onNavigateHome={navigateHome}
        onOpenAdmin={openAdminPage}
        onOpenPolicyPage={openPolicyPage}
      />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenFullPage={openProductPage}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        customerProfile={customerProfile}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onSaveCustomerAddress={(addr) => void handleSaveCustomerAddress(addr)}
      />

      <CustomerAuthModal
        isOpen={isAccountOpen}
        customer={customerProfile}
        orders={customerOrders}
        ordersLoading={customerOrdersLoading}
        onClose={() => setIsAccountOpen(false)}
        onAuthenticated={handleCustomerAuthenticated}
        onRefreshAccount={() => {
          if (customerToken) void fetchCustomerAccount(customerToken);
        }}
        onLogout={handleCustomerLogout}
      />
    </div>
  );
}
