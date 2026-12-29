import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { FAQS, formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import { Language, PageRoute, Product } from '../types';

interface SearchModalProps {
  open: boolean;
  language: Language;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (slug: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  language,
  products,
  onClose,
  onSelectProduct,
  onNavigate,
}) => {
  const [queryText, setQueryText] = useState('');
  const t = TRANSLATIONS[language];

  const matchedProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.taglineHi.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.hasVibeHear && 'vibe hear assistive listening'.includes(q))
    );
  }, [products, queryText]);

  const matchedFaqs = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return FAQS.slice(0, 3);
    return FAQS.filter(
      (f) =>
        f.qEn.toLowerCase().includes(q) ||
        f.qHi.toLowerCase().includes(q) ||
        f.aEn.toLowerCase().includes(q)
    ).slice(0, 3);
  }, [queryText]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.search}
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl border border-black/10 overflow-hidden animate-vibe-fade-in">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-black/10">
          <Search className="w-5 h-5 text-[#71717A] shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            autoFocus
            className="w-full text-sm text-[#101010] placeholder:text-[#71717A] focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F3F4F5] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-[#71717A] mb-3">
              {t.nav.products}
            </h3>
            {matchedProducts.length === 0 ? (
              <p className="text-sm text-[#52525B]">{t.common.noResults}</p>
            ) : (
              <div className="space-y-2">
                {matchedProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product.slug);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-4 p-3 rounded-xl hover:bg-[#F3F4F5] transition-colors text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#101010]">
                        {product.name}
                      </div>
                      <div className="text-xs text-[#52525B] line-clamp-1">
                        {language === 'en' ? product.tagline : product.taglineHi}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-[#101010] tabular-nums">
                        {formatINR(product.basePrice)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#71717A]" aria-hidden="true" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {matchedFaqs.length > 0 && (
            <div className="pt-4 border-t border-black/10">
              <h3 className="text-xs font-semibold text-[#71717A] mb-3">
                {language === 'en' ? 'Help & FAQs' : 'सहायता व प्रश्न'}
              </h3>
              <div className="space-y-2">
                {matchedFaqs.map((faq) => (
                  <button
                    key={faq.id}
                    type="button"
                    onClick={() => {
                      onNavigate('support');
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-[#F3F4F5] transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-medium text-[#101010]">
                      {language === 'en' ? faq.qEn : faq.qHi}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
