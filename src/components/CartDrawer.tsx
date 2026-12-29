import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import { CartItem, Language, PageRoute } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  language: Language;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  language,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onNavigate,
}) => {
  if (!open) return null;
  const t = TRANSLATIONS[language];
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.cart}
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-black/10 animate-vibe-fade-in">
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#101010]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#101010]">
              {t.nav.cart} ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#F3F4F5] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#C5C9CE]" aria-hidden="true" />
              <p className="text-sm text-[#52525B]">
                {language === 'en' ? 'Your cart is currently empty.' : 'आपकी कार्ट अभी खाली है।'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('products');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-medium hover:bg-[#202124] cursor-pointer"
              >
                {t.hero.primaryCta}
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-4 pb-4 border-b border-black/8 last:border-b-0"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <ProductVisual
                    imageUrl={item.imageUrl}
                    alt={item.name}
                    colorId={item.colorId}
                    darkBackdrop={item.darkBackdrop}
                    aspectClass="aspect-square"
                    showColorTint
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#101010] truncate">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemove(item.cartKey)}
                      aria-label={t.common.remove}
                      className="p-1 text-[#71717A] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-[#52525B] mt-0.5">{item.colorName}</p>
                  {item.selectedUpgradeNames.length > 0 && (
                    <p className="text-xs text-[#71717A] mt-0.5 line-clamp-2">
                      {item.selectedUpgradeNames.join(' · ')}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-black/15 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#F3F4F5] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#F3F4F5] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#101010] tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-black/10 bg-[#F9FAFB] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#52525B]">{t.common.subtotal}</span>
              <span className="font-semibold text-[#101010] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#71717A]">
              {language === 'en'
                ? 'Coupon VIBE10 and taxes calculated on the cart & checkout page.'
                : 'कूपन VIBE10 और GST कार्ट व चेकआउट पेज पर जोड़े जाएंगे।'}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('cart');
                }}
                className="py-2.5 px-4 rounded-lg border border-black/15 text-sm font-medium text-[#101010] hover:bg-white transition-colors cursor-pointer"
              >
                {language === 'en' ? 'View Cart' : 'कार्ट देखें'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('checkout');
                }}
                className="py-2.5 px-4 rounded-lg bg-[#101010] text-white text-sm font-medium hover:bg-[#202124] transition-colors cursor-pointer"
              >
                {language === 'en' ? 'Checkout' : 'चेकआउट'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
