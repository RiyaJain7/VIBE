import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import { CartItem, Coupon, Language, PageRoute, SiteConfig } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface CartPageProps {
  language: Language;
  items: CartItem[];
  appliedCoupon: Coupon | null;
  siteConfig: SiteConfig;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onApplyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  onClearCoupon: () => void;
  onNavigate: (route: PageRoute) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  language,
  items,
  appliedCoupon,
  siteConfig,
  onUpdateQty,
  onRemove,
  onApplyCoupon,
  onClearCoupon,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const shipping = taxable >= siteConfig.freeShippingThreshold || items.length === 0 ? 0 : 99;
  const tax = Math.round(taxable * 0.18);
  const total = taxable + shipping + tax;

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setBusy(true);
    try {
      const res = await onApplyCoupon(couponInput.trim().toUpperCase());
      setCouponMsg({ ok: res.ok, text: res.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8">
      <div className="pb-8 border-b border-black/10">
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
          {t.nav.cart}
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center space-y-5">
          <ShoppingBag className="w-12 h-12 text-[#C5C9CE] mx-auto" aria-hidden="true" />
          <p className="text-base text-[#52525B]">
            {language === 'en' ? 'Your cart is empty.' : 'आपकी कार्ट खाली है।'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-medium cursor-pointer"
          >
            {t.common.continueShopping}
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-6">
            {items.map((item) => (
              <article
                key={item.cartKey}
                className="flex flex-col sm:flex-row gap-5 p-5 rounded-2xl border border-black/10 bg-white"
              >
                <div className="w-full sm:w-32 shrink-0 rounded-xl overflow-hidden">
                  <ProductVisual
                    imageUrl={item.imageUrl}
                    alt={item.name}
                    colorId={item.colorId}
                    darkBackdrop={item.darkBackdrop}
                    aspectClass="aspect-[4/3]"
                    showColorTint
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#101010]">
                        {item.name}
                      </h2>
                      <p className="text-xs text-[#52525B] mt-0.5">{item.colorName}</p>
                      {item.selectedUpgradeNames.length > 0 && (
                        <p className="text-xs text-[#71717A] mt-1">
                          {item.selectedUpgradeNames.join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.cartKey)}
                      aria-label={t.common.remove}
                      className="p-2 text-[#71717A] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex items-center border border-black/15 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, -1)}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-[#F3F4F5] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-[#F3F4F5] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#71717A] tabular-nums">
                        {formatINR(item.unitPrice)} × {item.quantity}
                      </div>
                      <div className="text-base font-bold text-[#101010] tabular-nums">
                        {formatINR(item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}

            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-sm font-medium text-[#52525B] hover:text-[#101010] cursor-pointer"
            >
              ← {t.common.continueShopping}
            </button>
          </div>

          <aside className="lg:col-span-4 rounded-2xl bg-[#F3F4F5] border border-black/8 p-6 space-y-6 lg:sticky lg:top-28">
            <h2 className="font-display text-lg font-bold text-[#101010]">
              {language === 'en' ? 'Order Summary' : 'ऑर्डर सारांश'}
            </h2>

            <form onSubmit={handleCoupon} className="space-y-2">
              <label htmlFor="coupon-code" className="flex items-center gap-1.5 text-xs font-medium text-[#52525B]">
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language === 'en' ? 'Coupon code (try VIBE10)' : 'कूपन कोड (उदाहरण: VIBE10)'}</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="coupon-code"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="VIBE10"
                  className="flex-1 h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-mono uppercase"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 h-10 rounded-lg bg-[#101010] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.common.apply}
                </button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-[#007A75] pt-1">
                  <span>
                    {appliedCoupon.code} (-{appliedCoupon.discountPercent}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCoupon();
                      setCouponInput('');
                      setCouponMsg(null);
                    }}
                    className="underline cursor-pointer"
                  >
                    {t.common.remove}
                  </button>
                </div>
              )}
              {couponMsg && (
                <p className={`text-xs ${couponMsg.ok ? 'text-[#007A75]' : 'text-red-600'}`}>
                  {couponMsg.text}
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-sm pt-4 border-t border-black/10">
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.subtotal}</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#007A75]">
                  <span>{t.common.discount}</span>
                  <span className="tabular-nums">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.shipping}</span>
                <span className="tabular-nums">
                  {shipping === 0 ? t.common.free : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.tax}</span>
                <span className="tabular-nums">{formatINR(tax)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-black/10">
                <span className="font-semibold text-[#101010]">{t.common.total}</span>
                <span className="text-xl font-bold text-[#101010] tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="w-full py-3.5 rounded-lg bg-[#101010] text-white text-sm font-semibold hover:bg-[#202124] transition-colors cursor-pointer"
            >
              {t.common.proceedCheckout}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
