import React from 'react';
import { TRANSLATIONS } from '../data/translations';
import { Language, PageRoute } from '../types';

interface FooterProps {
  language: Language;
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];

  return (
    <footer className="bg-[#101010] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <div className="font-display text-2xl font-bold tracking-[0.22em]">
              VIBE
            </div>
            <p className="text-sm text-white/80 max-w-sm leading-relaxed">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-[#C5C9CE] max-w-sm leading-relaxed">
              {t.footer.disclaimer}
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-white/60 tracking-wider uppercase">
              {t.footer.shop}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button type="button" onClick={() => onNavigate('products')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.products}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('vibe-hear')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.vibeHear}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('compare')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.compare}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('track-order')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.trackOrder}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-white/60 tracking-wider uppercase">
              {t.footer.explore}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button type="button" onClick={() => onNavigate('technology')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.technology}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('support')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.support}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {t.nav.admin}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-white/60 tracking-wider uppercase">
              {t.footer.policies}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button type="button" onClick={() => onNavigate('policy-shipping')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {language === 'en' ? 'Shipping Policy' : 'शिपिंग नीति'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('policy-returns')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {language === 'en' ? 'Returns & Refunds' : 'रिटर्न और रिफंड'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('policy-warranty')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {language === 'en' ? 'Warranty' : 'वारंटी'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('policy-privacy')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {language === 'en' ? 'Privacy Policy' : 'गोपनीयता नीति'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('policy-terms')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  {language === 'en' ? 'Terms' : 'नियम व शर्तें'}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-white/60 tracking-wider uppercase">
              {t.footer.connect}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button type="button" onClick={() => onNavigate('support')} className="hover:text-[#00D9D0] transition-colors cursor-pointer">
                  support@vibe-audio.example
                </button>
              </li>
              <li className="text-[#C5C9CE]">Instagram · @vibeaudio.in</li>
              <li className="text-[#C5C9CE]">YouTube · VIBE Audio</li>
              <li className="text-[#C5C9CE]">X · @vibeaudio</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C5C9CE]">
          <span>{t.footer.rights}</span>
          <span>Hear Your World. Feel Your VIBE.</span>
        </div>
      </div>
    </footer>
  );
};
