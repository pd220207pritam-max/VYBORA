import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Men', to: '/shop?category=Men' },
  { label: 'Women', to: '/shop?category=Women' },
  { label: 'Shoes', to: '/shop?category=Shoes' },
  { label: 'Accessories', to: '/shop?category=Accessories' },
  { label: 'New Arrivals', to: '/shop?newArrival=true' },
];

export default function Navbar() {
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(`/shop?search=${encodeURIComponent(q)}`);
  };

  return (
    <>
      {/* Subtle announcement bar */}
      <div className="bg-[#111111] text-[#FAF9F7] text-[11px] tracking-[0.14em] uppercase text-center py-2 px-4">
        Complimentary shipping on orders over ₹2,999 &nbsp;·&nbsp; Use code{' '}
        <span className="font-semibold text-[#D9CFC1]">VYBORA10</span> for 10% off
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#FAF9F7]/95 backdrop-blur-md border-[#E5E2DC] shadow-[0_2px_18px_rgba(0,0,0,0.03)]'
            : 'bg-[#FAF9F7] border-[#E5E2DC]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20 gap-4">
            {/* Left: Mobile toggle + Logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 -ml-2 text-[#111111] hover:text-[#6B665F] transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                to="/"
                className="font-display text-xl md:text-2xl font-bold tracking-[0.26em] text-[#111111] uppercase whitespace-nowrap"
              >
                VYBORA
              </Link>
            </div>

            {/* Center: Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#262626] hover:text-[#111111] relative group py-1 transition-colors"
                >
                  {link.label}
                  <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-[#111111] transition-all duration-300 group-hover:w-full" />
                </NavLink>
              ))}
            </nav>

            {/* Right: Search, Wishlist, Account, Cart */}
            <div className="flex items-center gap-1 sm:gap-2.5">
              {/* Inline desktop search bar trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="flex items-center gap-2 px-2.5 py-2 text-[#262626] hover:text-[#111111] transition-colors"
                aria-label="Search products"
              >
                <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
                <span className="hidden xl:inline text-xs tracking-[0.1em] uppercase text-[#6B665F]">
                  Search
                </span>
              </button>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-[#FAF9F7] transition-colors"
                  title="Admin Dashboard"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Admin</span>
                </Link>
              )}

              <Link
                to="/wishlist"
                className="relative p-2 text-[#262626] hover:text-[#111111] transition-colors"
                aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#111111] text-[#FAF9F7] text-[10px] font-medium flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to={user ? '/profile' : '/login'}
                className="p-2 text-[#262626] hover:text-[#111111] transition-colors flex items-center gap-1.5"
                aria-label={user ? 'Account profile' : 'Sign in'}
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
              </Link>

              <Link
                to="/cart"
                className="relative p-2 text-[#262626] hover:text-[#111111] transition-colors"
                aria-label={`Shopping bag (${itemCount} items)`}
              >
                <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
                {itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#111111] text-[#FAF9F7] text-[10px] font-medium flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E5E2DC] bg-[#FAF9F7] animate-fade-up">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#111111] pb-2.5">
                <Search className="w-4 h-4 text-[#6B665F] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search coats, blazers, sneakers, leather totes..."
                  className="w-full bg-transparent text-sm sm:text-base text-[#111111] placeholder:text-[#8E857A] focus:outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="text-[#8E857A] hover:text-[#111111]"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.14em] hover:bg-[#262626] transition-colors whitespace-nowrap"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1 text-[#6B665F] hover:text-[#111111]"
                  aria-label="Close search bar"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>
              <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-[#6B665F]">
                <span className="uppercase tracking-[0.12em] text-[10px]">Popular:</span>
                {['Overcoat', 'Blazer', 'Loafers', 'Sneakers', 'Tote'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(`/shop?search=${encodeURIComponent(term)}`);
                    }}
                    className="px-2.5 py-1 bg-[#EDE8E0] text-[#262626] hover:bg-[#D9CFC1] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[82%] max-w-xs bg-[#FAF9F7] h-full flex flex-col justify-between p-6 shadow-2xl animate-slide-in">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#E5E2DC]">
                <span className="font-display text-xl font-bold tracking-[0.26em] uppercase">
                  VYBORA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-1 text-[#111111]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="mt-5 mb-6 flex items-center border-b border-[#111111] pb-2">
                <Search className="w-4 h-4 text-[#6B665F] mr-2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search pieces..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </form>

              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-sm uppercase tracking-[0.14em] text-[#111111] border-b border-[#E5E2DC]/60 hover:pl-2 transition-all"
                  >
                    {link.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-sm uppercase tracking-[0.14em] text-[#111111] font-medium flex items-center gap-2 border-b border-[#E5E2DC]/60"
                  >
                    <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                  </Link>
                )}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E5E2DC] flex flex-col gap-3">
              <Link
                to={user ? '/profile' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="w-full py-3 text-center bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em]"
              >
                {user ? `Hi, ${user.name.split(' ')[0]}` : 'Sign In / Register'}
              </Link>
              <p className="text-[11px] text-[#8E857A] text-center tracking-[0.1em]">
                Wear Your Identity.
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
