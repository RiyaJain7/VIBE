import React, { useMemo, useState } from 'react';
import { Heart, Search } from 'lucide-react';
import { COLOR_OPTIONS, formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import { ColorId, Language, Product } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface ProductsPageProps {
  language: Language;
  products: Product[];
  wishlistIds: string[];
  onSelectProduct: (slug: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  language,
  products,
  wishlistIds,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const t = TRANSLATIONS[language];
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'everyday' | 'inclusive' | 'flagship'>('all');
  const [featureFilter, setFeatureFilter] = useState<'all' | 'vibe-hear' | 'anc' | 'gaming'>('all');
  const [colorFilter, setColorFilter] = useState<'all' | ColorId>('all');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [minBattery, setMinBattery] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.active) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (featureFilter === 'vibe-hear' && !p.hasVibeHear) return false;
      if (featureFilter === 'anc' && !p.hasAnc) return false;
      if (featureFilter === 'gaming' && !p.hasGamingMode) return false;
      if (colorFilter !== 'all' && !p.availableColors.includes(colorFilter)) return false;
      if (p.basePrice > maxPrice) return false;
      if (p.batteryHours < minBattery) return false;
      if (q) {
        const hay = `${p.name} ${p.tagline} ${p.taglineHi} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.basePrice - b.basePrice);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.basePrice - a.basePrice);
    if (sortBy === 'newest') sorted.reverse();
    return sorted;
  }, [products, search, categoryFilter, featureFilter, colorFilter, maxPrice, minBattery, sortBy]);

  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-black/10">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
            {language === 'en' ? 'Catalogue' : 'कैटलॉग'}
          </p>
          <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
            {language === 'en' ? 'Explore VIBE Earbuds' : 'VIBE ईयरबड्स देखें'}
          </h1>
          <p className="text-sm text-[#52525B]">
            {language === 'en'
              ? 'Prices shown are illustrative demo prices editable from the Admin Dashboard.'
              : 'यहाँ दिखाई गई कीमतें एडमिन डैशबोर्ड से बदलने योग्य डेमो कीमतें हैं।'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-xs text-[#71717A] whitespace-nowrap">
            {language === 'en' ? 'Sort by' : 'क्रम'}
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-10 px-3 rounded-lg border border-black/15 text-sm bg-white text-[#101010]"
          >
            <option value="popular">{language === 'en' ? 'Popular' : 'लोकप्रिय'}</option>
            <option value="price-asc">{language === 'en' ? 'Price: Low to High' : 'कीमत: कम से अधिक'}</option>
            <option value="price-desc">{language === 'en' ? 'Price: High to Low' : 'कीमत: अधिक से कम'}</option>
            <option value="newest">{language === 'en' ? 'New Arrivals' : 'नए मॉडल'}</option>
          </select>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="py-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 border-b border-black/10">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'en' ? 'Search models or features…' : 'मॉडल या फ़ीचर खोजें…'}
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-black/15 text-sm bg-white text-[#101010]"
          />
        </div>

        <select
          aria-label="Category filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
          className="h-10 px-3 rounded-lg border border-black/15 text-sm bg-white text-[#101010]"
        >
          <option value="all">{language === 'en' ? 'All Usage' : 'सभी उपयोग'}</option>
          <option value="everyday">{language === 'en' ? 'Everyday' : 'रोज़मर्रा'}</option>
          <option value="inclusive">{language === 'en' ? 'Assistive Listening' : 'सहायक लिसनिंग'}</option>
          <option value="flagship">{language === 'en' ? 'Flagship Pro' : 'फ़्लैगशिप प्रो'}</option>
        </select>

        <select
          aria-label="Feature filter"
          value={featureFilter}
          onChange={(e) => setFeatureFilter(e.target.value as typeof featureFilter)}
          className="h-10 px-3 rounded-lg border border-black/15 text-sm bg-white text-[#101010]"
        >
          <option value="all">{language === 'en' ? 'All Features' : 'सभी फ़ीचर'}</option>
          <option value="vibe-hear">VIBE Hear Mode</option>
          <option value="anc">{language === 'en' ? 'ANC Supported' : 'ANC समर्थित'}</option>
          <option value="gaming">{language === 'en' ? 'Gaming Mode' : 'गेमिंग मोड'}</option>
        </select>

        <select
          aria-label="Color filter"
          value={colorFilter}
          onChange={(e) => setColorFilter(e.target.value as typeof colorFilter)}
          className="h-10 px-3 rounded-lg border border-black/15 text-sm bg-white text-[#101010]"
        >
          <option value="all">{language === 'en' ? 'All Colours' : 'सभी रंग'}</option>
          {COLOR_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {language === 'en' ? c.name : c.nameHi}
            </option>
          ))}
        </select>

        <select
          aria-label="Battery filter"
          value={minBattery}
          onChange={(e) => setMinBattery(Number(e.target.value))}
          className="h-10 px-3 rounded-lg border border-black/15 text-sm bg-white text-[#101010]"
        >
          <option value={0}>{language === 'en' ? 'Any Battery' : 'कोई भी बैटरी'}</option>
          <option value={28}>28h+ (sample)</option>
          <option value={32}>32h+ (sample)</option>
          <option value={40}>40h+ (sample)</option>
        </select>

        <div className="lg:col-span-6 flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 text-xs text-[#52525B]">
            <label htmlFor="price-range" className="whitespace-nowrap">
              {language === 'en' ? 'Max price:' : 'अधिकतम कीमत:'}{' '}
              <strong className="text-[#101010] tabular-nums">{formatINR(maxPrice)}</strong>
            </label>
            <input
              id="price-range"
              type="range"
              min={2999}
              max={10000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-40 accent-[#101010]"
            />
          </div>
          <span className="text-xs text-[#71717A] tabular-nums">
            {filtered.length} {language === 'en' ? 'models shown' : 'मॉडल उपलब्ध'}
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <p className="text-base text-[#52525B]">{t.common.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('all');
              setFeatureFilter('all');
              setColorFilter('all');
              setMaxPrice(10000);
              setMinBattery(0);
            }}
            className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-medium cursor-pointer"
          >
            {language === 'en' ? 'Reset filters' : 'फ़िल्टर रीसेट करें'}
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filtered.map((product) => {
            const wishlisted = wishlistIds.includes(product.id);
            return (
              <article
                key={product.id}
                className="group bg-white rounded-2xl border border-black/10 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.slug)}
                    className="block w-full cursor-pointer"
                  >
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      alt={product.name}
                      darkBackdrop={product.darkBackdrop}
                      aspectClass="aspect-[4/3]"
                      className="group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </button>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#71717A]">
                      <span>
                        {product.hasVibeHear
                          ? language === 'en' ? 'VIBE Hear included' : 'VIBE Hear शामिल'
                          : language === 'en' ? 'Everyday audio' : 'रोज़मर्रा ऑडियो'}
                        {' · '}
                        <span className="tabular-nums">{product.batteryHours}h</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                        className="p-1.5 rounded-lg hover:bg-[#F3F4F5] cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${wishlisted ? 'fill-[#101010] text-[#101010]' : 'text-[#71717A]'}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#101010]">
                      {product.name}
                    </h2>
                    <p className="text-sm text-[#52525B]">
                      {language === 'en' ? product.tagline : product.taglineHi}
                    </p>
                    <ul className="space-y-1 pt-1">
                      {(language === 'en' ? product.features : product.featuresHi)
                        .slice(0, 3)
                        .map((feat) => (
                          <li key={feat} className="text-xs text-[#3F3F46]">
                            · {feat}
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-black/8 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] text-[#71717A]">
                      {t.common.illustrativePrice}
                    </span>
                    <span className="text-lg font-bold text-[#101010] tabular-nums">
                      {formatINR(product.basePrice)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.slug)}
                      className="px-3.5 py-2 rounded-lg border border-black/15 text-xs font-semibold text-[#101010] hover:bg-[#F3F4F5] cursor-pointer"
                    >
                      {t.featured.viewDetails}
                    </button>
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => onQuickAdd(product)}
                      className="px-3.5 py-2 rounded-lg bg-[#101010] text-white text-xs font-semibold hover:bg-[#202124] disabled:opacity-40 cursor-pointer"
                    >
                      {t.featured.addToCart}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
