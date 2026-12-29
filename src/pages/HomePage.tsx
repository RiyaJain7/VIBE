import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Heart,
  Star,
} from 'lucide-react';
import { ASSETS, COLOR_OPTIONS, formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import { Language, PageRoute, Product, ReviewItem } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface HomePageProps {
  language: Language;
  products: Product[];
  reviews: ReviewItem[];
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onSelectProduct: (slug: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  products,
  reviews,
  wishlistIds,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const t = TRANSLATIONS[language];
  const [activeStep, setActiveStep] = useState(0);
  const demoReviews = reviews.filter((r) => r.isDemo).slice(0, 3);
  const visibleProducts = products.filter((p) => p.active).slice(0, 3);

  return (
    <div className="bg-white text-[#101010]">
      {/* SECTION A: JET-BLACK HERO BANNER */}
      <section className="relative bg-[#101010] text-white pt-32 pb-20 lg:pt-40 lg:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_45%,rgba(0,217,208,0.14),transparent_55%)] pointer-events-none"
        />
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-[0.14em] text-[#00D9D0] uppercase">
              {t.hero.eyebrow}
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.02em] text-white">
              {t.hero.headline}
            </h1>
            <p className="text-lg text-white/85 max-w-xl leading-relaxed">
              {t.hero.subheadline}
            </p>
            <p className="text-sm text-[#C5C9CE] max-w-lg leading-relaxed">
              {t.hero.body}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#00D9D0] text-[#101010] text-sm font-semibold hover:bg-[#00c4bc] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('vibe-hear')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.hero.secondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#101010] animate-vibe-float">
              <ProductVisual
                imageUrl={ASSETS.heroBlack}
                alt="VIBE smart TWS earbuds floating beside open obsidian charging case with concentric acoustic soundwave rings"
                darkBackdrop
                aspectClass="aspect-[16/9]"
              />
            </div>
            <p className="mt-4 text-xs text-[#C5C9CE] text-right">
              {t.hero.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION B: TWO EXPERIENCES */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-8 py-20 lg:py-24">
        <div className="max-w-2xl mb-12 space-y-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
            {t.experiences.eyebrow}
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-[#101010]">
            {t.experiences.headline}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 1: VIBE MODE (Light Minimalist Surface) */}
          <article className="rounded-2xl bg-[#F3F4F5] border border-black/8 p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-mono text-[#52525B]">
                {t.experiences.mode1Label} · VIBE MODE
              </p>
              <h3 className="font-display text-2xl lg:text-3xl font-bold text-[#101010]">
                {t.experiences.mode1Title}
              </h3>
              <p className="text-sm lg:text-base text-[#3F3F46] leading-relaxed">
                {t.experiences.mode1Desc}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {t.experiences.mode1Features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-sm text-[#202124]">
                    <Check className="w-4 h-4 text-[#101010] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#101010] text-white text-sm font-medium hover:bg-[#202124] transition-colors cursor-pointer"
              >
                <span>{t.experiences.mode1Cta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 2: VIBE HEAR MODE (Dark Futuristic Acoustic Surface) */}
          <article className="rounded-2xl bg-[#101010] text-white border border-white/10 overflow-hidden flex flex-col justify-between">
            <div className="p-8 lg:p-10 space-y-4">
              <p className="text-xs font-mono text-[#00D9D0]">
                {t.experiences.mode2Label} · VIBE HEAR MODE
              </p>
              <h3 className="font-display text-2xl lg:text-3xl font-bold text-white">
                {t.experiences.mode2Title}
              </h3>
              <p className="text-sm lg:text-base text-white/80 leading-relaxed">
                {t.experiences.mode2Desc}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {t.experiences.mode2Features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-sm text-white/90">
                    <Check className="w-4 h-4 text-[#00D9D0] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('vibe-hear')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#00D9D0] text-[#101010] text-sm font-semibold hover:bg-[#00c4bc] transition-colors cursor-pointer"
                >
                  <span>{t.experiences.mode2Cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <ProductVisual
              imageUrl={ASSETS.vibeHearLifestyle}
              alt="Friends talking comfortably in a sunlit cafe while wearing sleek wireless earbuds"
              darkBackdrop
              aspectClass="aspect-[16/7]"
            />
          </article>
        </div>
      </section>

      {/* FEATURED PRODUCT LINEUP (3-Column Grid) */}
      <section className="bg-[#F9FAFB] border-y border-black/8 py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
                {t.featured.eyebrow}
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-[#101010]">
                {t.featured.headline}
              </h2>
              <p className="text-xs text-[#71717A]">{t.featured.note}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#101010] hover:text-[#009B95] transition-colors cursor-pointer self-start md:self-auto"
            >
              <span>{t.featured.viewAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {visibleProducts.map((product) => {
              const wishlisted = wishlistIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl border border-black/8 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.slug)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      alt={product.name}
                      darkBackdrop={product.darkBackdrop}
                      aspectClass="aspect-[4/3]"
                      className="group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
                        <span className="uppercase tracking-wider font-medium">
                          {product.category === 'everyday'
                            ? language === 'en' ? 'Everyday' : 'रोज़मर्रा'
                            : product.category === 'inclusive'
                            ? language === 'en' ? 'Inclusive Listening' : 'समावेशी लिसनिंग'
                            : language === 'en' ? 'Flagship' : 'फ़्लैगशिप'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                          className="p-1.5 rounded-lg hover:bg-[#F3F4F5] transition-colors cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${wishlisted ? 'fill-[#101010] text-[#101010]' : 'text-[#71717A]'}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#101010]">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[#52525B] line-clamp-2">
                        {language === 'en' ? product.tagline : product.taglineHi}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1">
                        {product.availableColors.slice(0, 5).map((cid) => {
                          const c = COLOR_OPTIONS.find((x) => x.id === cid);
                          if (!c) return null;
                          return (
                            <span
                              key={cid}
                              title={language === 'en' ? c.name : c.nameHi}
                              className="w-3.5 h-3.5 rounded-full border border-black/20"
                              style={{ backgroundColor: c.swatchHex }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] text-[#71717A]">
                          {t.common.from}
                        </span>
                        <span className="text-lg font-bold text-[#101010] tabular-nums">
                          {formatINR(product.basePrice)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.slug)}
                          className="px-3.5 py-2 rounded-lg border border-black/15 text-xs font-semibold text-[#101010] hover:bg-[#F3F4F5] transition-colors cursor-pointer"
                        >
                          {t.featured.viewDetails}
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className="px-3.5 py-2 rounded-lg bg-[#101010] text-white text-xs font-semibold hover:bg-[#202124] transition-colors cursor-pointer"
                        >
                          {t.featured.addToCart}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION C: WHY VIBE IS DIFFERENT */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-8 py-20 lg:py-24">
        <div className="max-w-2xl mb-12 space-y-2">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
            {t.why.eyebrow}
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-[#101010]">
            {t.why.headline}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {t.why.items.map((item, idx) => (
            <div
              key={item.title}
              className="pt-6 border-t border-black/12 space-y-2"
            >
              <span className="font-mono text-xs text-[#71717A]">
                0{idx + 1}
              </span>
              <h3 className="font-display text-lg font-semibold text-[#101010]">
                {item.title}
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION D & E: HOW IT WORKS + DARK HARDWARE HIGHLIGHTS */}
      <section className="bg-[#101010] text-white py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 space-y-20">
          <div>
            <div className="max-w-2xl mb-12 space-y-2">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#00D9D0] uppercase">
                {t.how.eyebrow}
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-white">
                {t.how.headline}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.how.steps.map((step, i) => {
                const selected = activeStep === i;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveStep(i)}
                    className={`text-left p-7 rounded-2xl border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#202124] border-[#00D9D0]'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs ${
                        selected ? 'text-[#00D9D0]' : 'text-white/50'
                      }`}
                    >
                      {language === 'en' ? `Step ${step.num}` : `कदम ${step.num}`}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-white mt-3">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#C5C9CE] mt-2 leading-relaxed">
                      {step.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-10 border-t border-white/10">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <ProductVisual
                  imageUrl={ASSETS.soundProcessor}
                  alt="Acoustic processor and dual MEMS microphone render with concentric sound wave rings"
                  darkBackdrop
                  aspectClass="aspect-[16/9]"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#00D9D0] uppercase">
                {t.highlights.eyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold text-white leading-tight">
                {t.highlights.headline}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {t.highlights.items.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 text-sm text-white/90 py-1.5 border-b border-white/10"
                  >
                    <Check className="w-4 h-4 text-[#00D9D0] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#C5C9CE]">{t.highlights.disclaimer}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: DEMONSTRATION CUSTOMER EXPERIENCES */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-8 py-20 lg:py-24">
        <div className="max-w-2xl mb-12 space-y-2">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#71717A] uppercase">
            {t.testimonials.eyebrow}
          </p>
          <h2 className="font-display text-3xl font-bold text-[#101010]">
            {t.testimonials.headline}
          </h2>
          <p className="text-xs text-[#71717A]">{t.testimonials.disclaimer}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {demoReviews.map((review) => {
            const product = products.find((p) => p.id === review.productId);
            return (
              <article
                key={review.id}
                className="rounded-2xl bg-[#F3F4F5] p-7 border border-black/6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#71717A]">
                    <div className="flex items-center gap-0.5 text-[#101010]" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < review.rating ? 'fill-[#101010] text-[#101010]' : 'text-[#C5C9CE]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span>{product?.name || review.productId}</span>
                  </div>
                  <p className="text-sm text-[#202124] leading-relaxed">
                    “{review.comment}”
                  </p>
                </div>
                <div className="pt-4 border-t border-black/8">
                  <div className="text-sm font-semibold text-[#101010]">
                    {review.authorName}
                  </div>
                  <div className="text-xs text-[#71717A] mt-0.5">
                    {review.authorRole || (language === 'en' ? 'Demo review entry' : 'डेमो समीक्षा')}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Trust strip */}
        <div className="mt-16 pt-8 border-t border-black/10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-[#52525B]">
          {t.trust.map((item) => (
            <span key={item} className="whitespace-nowrap">
              {item}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};
