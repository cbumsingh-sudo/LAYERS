import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ProductCategory } from '../types';

interface NavbarProps {
  cartCount: number;
  searchQuery: string;
  customerName?: string | null;
  onSearchChange: (q: string) => void;
  onSelectCategory: (cat: 'all' | ProductCategory) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onNavigateHome: () => void;
}

export function Navbar({
  cartCount,
  searchQuery,
  customerName,
  onSearchChange,
  onSelectCategory,
  onOpenCart,
  onOpenAccount,
  onNavigateHome,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string, category?: 'all' | ProductCategory) => {
    onNavigateHome();
    if (category) {
      onSelectCategory(category);
    }
    setMobileMenuOpen(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateHome();
    const el = document.getElementById('shop');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
        scrolled || mobileMenuOpen || searchOpen
          ? 'bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[var(--color-border)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Lockup */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-[var(--color-cream)] hover:text-[var(--color-accent-bright)] lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="focus-visible:outline-none"
            aria-label="LAYERSCART Home"
          >
            <BrandLogo compact />
          </a>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.22em] text-[var(--color-cream)]/85"
          aria-label="Primary Navigation"
        >
          <a
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('shop', 'all');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--color-accent-bright)] transition-colors"
          >
            Shop
          </a>
          <a
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('shop', 'covers');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--color-accent-bright)] transition-colors"
          >
            Mobile Covers
          </a>
          <a
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('shop', 'tshirts');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--color-accent-bright)] transition-colors"
          >
            T-Shirts
          </a>
          <a
            href="#our-story"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('our-story');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--color-accent-bright)] transition-colors"
          >
            Our Story
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--color-accent-bright)] transition-colors"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Search, Account & Cart Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-[var(--color-cream)] hover:text-[var(--color-accent-bright)] transition-colors"
            aria-label="Toggle product search"
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X className="h-4.5 w-4.5" /> : <Search className="h-4.5 w-4.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex h-10 items-center gap-1.5 border border-[var(--color-border)] bg-[#111111]/70 px-3 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-cream)] hover:border-[var(--color-accent-bright)] transition-colors whitespace-nowrap shrink-0"
            aria-label={customerName ? `Account: ${customerName}` : 'Sign In or Create Account'}
          >
            <User className="h-4 w-4 text-[var(--color-accent-bright)]" />
            <span className="hidden sm:inline">
              {customerName ? customerName.split(' ')[0] : 'Login'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex h-10 items-center gap-2 border border-[var(--color-border-strong)] bg-[#111111]/80 px-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-cream)] hover:border-[var(--color-accent-bright)] hover:text-white transition-colors whitespace-nowrap shrink-0"
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4 text-[var(--color-accent-bright)]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums font-semibold text-[var(--color-cream)]">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[var(--color-border)] bg-[#0A0A0A] px-4 py-3 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-3xl items-center gap-3">
            <Search className="h-4 w-4 shrink-0 text-[var(--color-cream-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                onNavigateHome();
              }}
              placeholder="Search oversized tees, mobile covers, drops..."
              autoFocus
              className="w-full bg-transparent py-1.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs uppercase tracking-widest text-[var(--color-cream-muted)] hover:text-[var(--color-cream)] whitespace-nowrap"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="bg-[var(--color-accent-bright)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)] hover:bg-[var(--color-accent)] whitespace-nowrap"
            >
              Find
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-[var(--color-border)] bg-[#0A0A0A] px-6 py-5 lg:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="flex flex-col gap-4 text-sm font-medium uppercase tracking-[0.22em]">
            <a
              href="#shop"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('shop', 'all');
              }}
              className="py-1.5 text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
            >
              Shop All
            </a>
            <a
              href="#shop"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('shop', 'covers');
              }}
              className="py-1.5 text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
            >
              Mobile Covers
            </a>
            <a
              href="#shop"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('shop', 'tshirts');
              }}
              className="py-1.5 text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
            >
              T-Shirts
            </a>
            <a
              href="#custom-design"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('custom-design');
              }}
              className="py-1.5 text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
            >
              Custom Cover Studio
            </a>
            <a
              href="#our-story"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('our-story');
              }}
              className="py-1.5 text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
            >
              Our Story
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
              className="py-1.5 text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount();
              }}
              className="border-t border-[var(--color-border)] pt-3 text-left text-[var(--color-accent-bright)]"
            >
              {customerName ? `My Account (${customerName.split(' ')[0]})` : 'Sign In / Sign Up'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
