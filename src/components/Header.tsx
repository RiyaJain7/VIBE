import React, { useEffect, useState } from 'react';
import {
  Globe,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../data/translations';
import { Language, PageRoute } from '../types';

interface HeaderProps {
  route: PageRoute;
  language: Language;
  cartCount: number;
  wishlistCount: number;
  isAdmin: boolean;
  isSignedIn: boolean;
  onNavigate: (route: PageRoute) => void;
  onToggleLanguage: () => void;
  onOpenSearch: () => void;
  onOpenCartDrawer: () => void;
  bannerText?: string | null;
  onDismissBanner?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  language,
  cartCount,
  wishlistCount,
  isAdmin,
  isSignedIn,
  onNavigate,
  onToggleLanguage,
  onOpenSearch,
  onOpenCartDrawer,
  bannerText,
  onDismissBanner,
}) => {
  const t = TRANSLATIONS[language].nav;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkHero = route === 'home' || route === 'technology';
  const solidHeader = scrolled || !isDarkHero || mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const primaryLinks: { id: PageRoute; label: string }[] = [
    { id: 'products', label: t.products },
    { id: 'vibe-hear', label: t.vibeHear },
    { id: 'technology', label: t.technology },
    { id: 'compare', label: t.compare },
    { id: 'support', label: t.support },
  ];

  const handleNav = (id: PageRoute) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <div className="fixed top-0 inset-x-0 z-50">
      {bannerText && (
        <div className="bg-[#101010] text-white border-b border-white/10 h-9 px-4 flex items-center justify-center relative text-xs">
          <p className="truncate pr-8 text-white/90">{bannerText}</p>
          {onDismissBanner && (
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss announcement"
              className="absolute right-3 p-1 text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <header
        className={`transition-colors duration-200 ${
          solidHeader
            ? 'bg-white/95 backdrop-blur-md border-b border-black/10 text-[#101010]'
            : 'bg-transparent border-b border-white/10 text-white'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single text brand wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl font-bold tracking-[0.22em] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="VIBE Home"
          >
            VIBE
          </button>

          {/* Zone 2: Clean single-line text navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {primaryLinks.map((link) => {
              const active = route === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#00D9D0]'
                      : 'border-transparent opacity-80 hover:opacity-100 hover:border-current/40'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact functional icon controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={language === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 opacity-85 hover:opacity-100 hover:bg-current/5 transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={t.search}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg opacity-85 hover:opacity-100 hover:bg-current/5 transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleNav('wishlist')}
              aria-label={`${t.wishlist} (${wishlistCount})`}
              className="relative hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg opacity-85 hover:opacity-100 hover:bg-current/5 transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#101010] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav('account')}
              aria-label={t.account}
              className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg opacity-85 hover:opacity-100 hover:bg-current/5 transition-colors cursor-pointer ${
                isSignedIn ? 'ring-1 ring-[#00D9D0]/60' : ''
              }`}
            >
              <User className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenCartDrawer}
              aria-label={`${t.cart} (${cartCount})`}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg opacity-90 hover:opacity-100 hover:bg-current/5 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#00D9D0] text-[#101010] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-lg opacity-90 hover:opacity-100 hover:bg-current/5 transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white text-[#101010] border-t border-black/10 px-6 py-5 space-y-4">
            <nav aria-label="Mobile" className="grid grid-cols-1 gap-1">
              {[
                { id: 'home' as PageRoute, label: t.home },
                { id: 'products' as PageRoute, label: t.products },
                { id: 'vibe-hear' as PageRoute, label: t.vibeHear },
                { id: 'technology' as PageRoute, label: t.technology },
                { id: 'compare' as PageRoute, label: t.compare },
                { id: 'about' as PageRoute, label: t.about },
                { id: 'track-order' as PageRoute, label: t.trackOrder },
                { id: 'support' as PageRoute, label: t.support },
                { id: 'wishlist' as PageRoute, label: `${t.wishlist} (${wishlistCount})` },
                { id: 'account' as PageRoute, label: t.account },
                ...(isAdmin ? [{ id: 'admin' as PageRoute, label: t.admin }] : [{ id: 'admin' as PageRoute, label: t.admin }]),
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    route === item.id
                      ? 'bg-[#EAFBFA] text-[#101010]'
                      : 'text-[#202124] hover:bg-[#F3F4F5]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="pt-3 border-t border-black/10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onToggleLanguage();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F3F4F5] text-xs font-medium text-[#101010] cursor-pointer"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'en' ? 'Switch to हिन्दी' : 'Switch to English'}</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
