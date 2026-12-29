import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  COLOR_OPTIONS,
  FAQS,
  FEATURE_UPGRADES,
  formatINR,
} from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import { ColorId, Language, Product, ReviewItem } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface ProductDetailPageProps {
  language: Language;
  product: Product;
  reviews: ReviewItem[];
  isWishlisted: boolean;
  isSignedIn: boolean;
  onBack: () => void;
  onAddConfigured: (product: Product, colorId: ColorId, upgradeIds: string[]) => void;
  onToggleWishlist: (productId: string) => void;
  onSubmitReview: (productId: string, rating: number, comment: string) => Promise<void>;
  onSignIn: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  language,
  product,
  reviews,
  isWishlisted,
  isSignedIn,
  onBack,
  onAddConfigured,
  onToggleWishlist,
  onSubmitReview,
  onSignIn,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedColor, setSelectedColor] = useState<ColorId>(product.defaultColorId);
  const [selectedUpgrades, setSelectedUpgrades] = useState<string[]>([]);
  const [activeInfoTab, setActiveInfoTab] = useState<'specs' | 'box' | 'safety'>('specs');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  const compatibleUpgrades = useMemo(
    () => FEATURE_UPGRADES.filter((u) => u.compatibleModels.includes(product.id)),
    [product.id]
  );

  const upgradeTotal = useMemo(
    () =>
      compatibleUpgrades
        .filter((u) => selectedUpgrades.includes(u.id))
        .reduce((sum, u) => sum + u.price, 0),
    [compatibleUpgrades, selectedUpgrades]
  );

  const subtotal = product.basePrice + upgradeTotal;
  const estimatedTax = Math.round(subtotal * 0.18);
  const totalWithTax = subtotal + estimatedTax;
  const activeColorObj = COLOR_OPTIONS.find((c) => c.id === selectedColor) || COLOR_OPTIONS[0];
  const productReviews = reviews.filter((r) => r.productId === product.id);

  const toggleUpgrade = (id: string, price: number) => {
    if (price === 0) return;
    setSelectedUpgrades((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 5) return;
    setReviewBusy(true);
    try {
      await onSubmitReview(product.id, reviewRating, reviewComment.trim());
      setReviewComment('');
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-[#52525B] hover:text-[#101010] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t.common.back}</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-black/10">
            <ProductVisual
              imageUrl={product.imageUrl}
              alt={`${product.name} in ${activeColorObj.name}`}
              colorId={selectedColor}
              darkBackdrop={product.darkBackdrop}
              aspectClass="aspect-[4/3]"
              showColorTint
            />
          </div>
          <div className="flex items-center justify-between text-xs text-[#52525B]">
            <span>
              {language === 'en' ? 'Selected finish:' : 'चुना गया रंग:'}{' '}
              <strong className="text-[#101010]">
                {language === 'en' ? activeColorObj.name : activeColorObj.nameHi}
              </strong>
            </span>
            <span>
              {language === 'en' ? 'Interactive studio preview' : 'इंटरैक्टिव स्टूडियो प्रीव्यू'}
            </span>
          </div>
        </div>

        {/* Right Customizer */}
        <div className="lg:col-span-6 space-y-8">
          <div className="space-y-3 pb-6 border-b border-black/10">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
              {product.hasVibeHear
                ? language === 'en' ? 'VIBE Hear Supported' : 'VIBE Hear समर्थित'
                : language === 'en' ? 'Everyday Wireless Audio' : 'रोज़मर्रा वायरलेस ऑडियो'}
            </p>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="w-10 h-10 rounded-lg border border-black/15 flex items-center justify-center hover:bg-[#F3F4F5] shrink-0 cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${isWishlisted ? 'fill-[#101010] text-[#101010]' : 'text-[#52525B]'}`}
                  aria-hidden="true"
                />
              </button>
            </div>
            <p className="text-sm text-[#52525B] leading-relaxed">
              {language === 'en' ? product.description : product.descriptionHi}
            </p>
            <div className="flex items-center gap-3 pt-1 text-xs text-[#71717A]">
              <span className={product.stock > 0 ? 'text-[#007A75] font-medium' : 'text-red-600 font-medium'}>
                {product.stock > 0
                  ? `${t.common.inStock} (${product.stock})`
                  : t.common.outOfStock}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.common.illustrativePrice}</span>
            </div>
          </div>

          {/* A. Colour Selection */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#101010]">
              {language === 'en' ? '1. Choose Finish' : '1. रंग चुनें'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {COLOR_OPTIONS.filter((c) => product.availableColors.includes(c.id)).map((c) => {
                const active = selectedColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.id)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-[#101010] bg-[#F3F4F5]'
                        : 'border-black/10 hover:border-black/30 bg-white'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-black/20"
                      style={{ backgroundColor: c.swatchHex }}
                    />
                    <span className="text-[11px] font-medium text-[#101010] leading-tight">
                      {language === 'en' ? c.name : c.nameHi}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* B. Optional Compatible Feature Upgrades */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#101010]">
              {language === 'en' ? '2. Customize Features' : '2. फ़ीचर कस्टमाइज़ करें'}
            </h2>
            <div className="space-y-2.5">
              {compatibleUpgrades.map((u) => {
                const included = u.price === 0;
                const checked = included || selectedUpgrades.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleUpgrade(u.id, u.price)}
                    className={`w-full text-left p-4 rounded-xl border flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#101010] bg-[#F3F4F5]'
                        : 'border-black/10 hover:border-black/25 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                          checked
                            ? 'bg-[#101010] border-[#101010] text-white'
                            : 'border-black/25 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#101010]">
                          {language === 'en' ? u.name : u.nameHi}
                        </div>
                        <div className="text-xs text-[#52525B] mt-0.5">
                          {language === 'en' ? u.description : u.descriptionHi}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#101010] tabular-nums whitespace-nowrap shrink-0">
                      {included
                        ? language === 'en' ? 'Included' : 'शामिल'
                        : `+${formatINR(u.price)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* C. Transparent Price Breakdown */}
          <div className="rounded-2xl bg-[#F3F4F5] border border-black/8 p-6 space-y-3">
            <h2 className="text-sm font-semibold text-[#101010]">
              {language === 'en' ? 'Transparent Price Breakdown' : 'पारदर्शी मूल्य विवरण'}
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>{product.name} ({language === 'en' ? 'Base' : 'बेस'})</span>
                <span className="tabular-nums">{formatINR(product.basePrice)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>{language === 'en' ? 'Selected Upgrades' : 'चुने गए अपग्रेड'}</span>
                <span className="tabular-nums">{formatINR(upgradeTotal)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.tax}</span>
                <span className="tabular-nums">{formatINR(estimatedTax)}</span>
              </div>
              <div className="pt-3 border-t border-black/10 flex justify-between items-baseline">
                <span className="font-semibold text-[#101010]">
                  {language === 'en' ? 'Estimated Total' : 'अनुमानित कुल'}
                </span>
                <span className="text-2xl font-bold text-[#101010] tabular-nums">
                  {formatINR(totalWithTax)}
                </span>
              </div>
            </div>
            <p className="text-xs text-[#71717A]">
              {language === 'en'
                ? 'Apply coupon VIBE10 at cart for 10% off subtotal before GST.'
                : 'GST से पहले 10% छूट के लिए कार्ट में कूपन VIBE10 लागू करें।'}
            </p>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onAddConfigured(product, selectedColor, selectedUpgrades)}
              className="w-full py-3.5 rounded-lg bg-[#101010] text-white text-sm font-semibold hover:bg-[#202124] disabled:opacity-40 transition-colors cursor-pointer"
            >
              {t.featured.addToCart} — {formatINR(subtotal)} + GST
            </button>
          </div>
        </div>
      </div>

      {/* Product Information Tabs */}
      <section className="mt-20 pt-12 border-t border-black/10">
        <div className="flex items-center gap-2 border-b border-black/10 overflow-x-auto">
          {[
            { id: 'specs' as const, label: language === 'en' ? 'Technical Specs' : 'तकनीकी विवरण' },
            { id: 'box' as const, label: language === 'en' ? 'In the Box' : 'बॉक्स में क्या है' },
            { id: 'safety' as const, label: language === 'en' ? 'Accessibility & Safety' : 'एक्सेसिबिलिटी और सुरक्षा' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveInfoTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeInfoTab === tab.id
                  ? 'border-[#101010] text-[#101010]'
                  : 'border-transparent text-[#71717A] hover:text-[#101010]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="py-8 max-w-3xl">
          {activeInfoTab === 'specs' && (
            <div className="divide-y divide-black/10">
              {product.specs.map((spec) => (
                <div key={spec.label} className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
                  <span className="text-[#71717A]">
                    {language === 'en' ? spec.label : spec.labelHi}
                  </span>
                  <span className="font-medium text-[#101010]">
                    {language === 'en' ? spec.value : spec.valueHi}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeInfoTab === 'box' && (
            <ul className="space-y-3">
              {(language === 'en' ? product.boxContents : product.boxContentsHi).map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-[#202124]">
                  <Check className="w-4 h-4 text-[#009B95]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {activeInfoTab === 'safety' && (
            <div className="space-y-4 text-sm text-[#3F3F46] leading-relaxed">
              <div className="flex items-start gap-3 p-5 rounded-xl bg-[#EAFBFA] border border-[#00D9D0]/30">
                <ShieldCheck className="w-5 h-5 text-[#007A75] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  {language === 'en'
                    ? 'VIBE is consumer audio technology and is not a clinically certified hearing aid. Suitability for assistive listening varies per individual. Consult a qualified audiologist if you experience persistent hearing difficulty.'
                    : 'VIBE उपभोक्ता ऑडियो तकनीक है और चिकित्सकीय रूप से प्रमाणित हियरिंग एड नहीं है। सुनने की लगातार समस्या के लिए कृपया किसी योग्य ऑडियोलॉजिस्ट से परामर्श करें।'}
                </p>
              </div>
              <p>
                {language === 'en'
                  ? 'Keep listening volumes comfortable over extended sessions. Environmental awareness features do not replace situational caution in traffic or high-noise industrial areas.'
                  : 'लंबे समय तक उपयोग के दौरान आवाज़ का स्तर आरामदायक रखें। ट्रैफिक या अधिक शोर वाले स्थानों में सावधानी बनाए रखें।'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Expandable FAQs */}
      <section className="mt-12 pt-12 border-t border-black/10 max-w-3xl">
        <h2 className="font-display text-2xl font-bold text-[#101010] mb-6">
          {language === 'en' ? 'Frequently Asked Questions' : 'अक्सर पूछे जाने वाले प्रश्न'}
        </h2>
        <div className="divide-y divide-black/10 border-y border-black/10">
          {FAQS.slice(0, 5).map((faq) => {
            const open = openFaqId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaqId(open ? null : faq.id)}
                  aria-expanded={open}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-medium text-[#101010] cursor-pointer"
                >
                  <span>{language === 'en' ? faq.qEn : faq.qHi}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#71717A] shrink-0 transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <p className="pb-4 text-sm text-[#52525B] leading-relaxed">
                    {language === 'en' ? faq.aEn : faq.aHi}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Reviews */}
      <section className="mt-16 pt-12 border-t border-black/10">
        <h2 className="font-display text-2xl font-bold text-[#101010] mb-6">
          {language === 'en' ? 'Product Experiences & Reviews' : 'समीक्षाएँ और अनुभव'}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-4">
            {productReviews.length === 0 ? (
              <p className="text-sm text-[#52525B]">
                {language === 'en' ? 'No reviews for this model yet.' : 'इस मॉडल के लिए अभी कोई समीक्षा नहीं है।'}
              </p>
            ) : (
              productReviews.map((rev) => (
                <article key={rev.id} className="p-5 rounded-xl bg-[#F3F4F5] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1" aria-label={`${rev.rating} out of 5`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#101010] text-[#101010]' : 'text-[#C5C9CE]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#71717A]">
                      {rev.isDemo ? (language === 'en' ? 'Demo entry' : 'डेमो') : language === 'en' ? 'Customer' : 'ग्राहक'}
                    </span>
                  </div>
                  <p className="text-sm text-[#202124]">{rev.comment}</p>
                  <p className="text-xs font-medium text-[#52525B]">{rev.authorName}</p>
                </article>
              ))
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="p-6 rounded-2xl border border-black/10 space-y-4">
              <h3 className="text-base font-semibold text-[#101010]">
                {language === 'en' ? 'Share a review' : 'समीक्षा लिखें'}
              </h3>
              {isSignedIn ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating ? 'fill-[#101010] text-[#101010]' : 'text-[#C5C9CE]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    required
                    minLength={5}
                    maxLength={600}
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={language === 'en' ? 'Share your experience…' : 'अपना अनुभव लिखें…'}
                    className="w-full p-3 rounded-lg border border-black/15 text-sm resize-none"
                  />
                  <button
                    type="submit"
                    disabled={reviewBusy}
                    className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-medium hover:bg-[#202124] disabled:opacity-50 cursor-pointer"
                  >
                    {reviewBusy
                      ? language === 'en' ? 'Submitting…' : 'जमा हो रहा है…'
                      : language === 'en' ? 'Submit review' : 'समीक्षा जमा करें'}
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-[#52525B]">
                    {language === 'en'
                      ? 'Sign in with Google to submit a verified account review.'
                      : 'समीक्षा जोड़ने के लिए Google से साइन इन करें।'}
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-4 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-medium cursor-pointer"
                  >
                    {t.common.signInGoogle}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
