import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ASSETS, POLICY_CONTENT } from '../data/catalog';
import { Language, PageRoute } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface InfoPageProps {
  language: Language;
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export const InfoPage: React.FC<InfoPageProps> = ({ language, route, onNavigate }) => {
  if (route === 'technology') {
    return (
      <div className="bg-[#101010] text-white pt-32 pb-24">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#00D9D0] uppercase">
                {language === 'en' ? 'Acoustic Architecture' : 'ऑडियो आर्किटेक्चर'}
              </p>
              <h1 className="font-display text-4xl lg:text-5xl font-bold leading-tight">
                {language === 'en'
                  ? 'Dual-mode sound engineering built for real life.'
                  : 'वास्तविक जीवन के लिए ड्यूल-मोड साउंड इंजीनियरिंग।'}
              </h1>
              <p className="text-base text-[#C5C9CE] leading-relaxed">
                {language === 'en'
                  ? 'VIBE pairs everyday entertainment acoustics with low-latency DSP concepts aimed at making conversations clearer in dynamic rooms—without compromising minimalist comfort.'
                  : 'VIBE रोज़मर्रा के मनोरंजन ऑडियो को स्मार्ट DSP तकनीक के साथ जोड़ता है ताकि बातचीत अधिक स्पष्ट और आरामदायक महसूस हो।'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('vibe-hear')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#00D9D0] text-[#101010] text-sm font-semibold cursor-pointer"
              >
                <span>{language === 'en' ? 'Explore VIBE Hear' : 'VIBE Hear जानें'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-white/10">
              <ProductVisual
                imageUrl={ASSETS.soundProcessor}
                alt="VIBE acoustic processor and MEMS microphone concept render"
                darkBackdrop
                aspectClass="aspect-[16/9]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-white/10">
            {[
              {
                title: language === 'en' ? 'Dual Beamforming Mics' : 'ड्यूल बीमफॉर्मिंग माइक्रोफ़ोन',
                desc: language === 'en'
                  ? 'Designed to distinguish vocal sources ahead of you from steady room noise (configurable sample architecture).'
                  : 'आस-पास के शोर से सामने की आवाज़ को अलग पहचानने के लिए डिज़ाइन।',
              },
              {
                title: language === 'en' ? 'Adaptive EQ & Profiles' : 'एडैप्टिव EQ और प्रोफ़ाइल',
                desc: language === 'en'
                  ? 'Separate presets for music, cinema, gaming, and assistive conversation comfort.'
                  : 'संगीत, फिल्मों, गेमिंग और बातचीत के लिए अलग प्रीसेट्स।',
              },
              {
                title: language === 'en' ? 'Local Privacy Processing' : 'स्थानीय गोपनीयता प्रोसेसिंग',
                desc: language === 'en'
                  ? 'Ambient sound processing is designed to remain on-device with no cloud recording.'
                  : 'आस-पास की आवाज़ डिवाइस पर ही प्रोसेस होती है—क्लाउड पर रिकॉर्ड नहीं।',
              },
            ].map((item) => (
              <div key={item.title} className="space-y-2.5">
                <h2 className="font-display text-xl font-semibold text-white">{item.title}</h2>
                <p className="text-sm text-[#C5C9CE] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (route === 'about') {
    return (
      <div className="pt-28 pb-24 max-w-[1160px] mx-auto px-6 lg:px-8 space-y-12">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
            {language === 'en' ? 'About VIBE' : 'VIBE के बारे में'}
          </p>
          <h1 className="font-display text-3xl lg:text-5xl font-bold text-[#101010] leading-tight">
            {language === 'en'
              ? 'Because technology should not leave anyone out.'
              : 'क्योंकि तकनीक में कोई पीछे नहीं छूटना चाहिए।'}
          </h1>
          <p className="text-base text-[#3F3F46] leading-relaxed">
            {language === 'en'
              ? 'VIBE was conceived around one simple idea: everyday wireless earbuds should not divide people into separate worlds. By combining immersive entertainment audio with thoughtfully engineered assistive listening concepts, VIBE aims to help everyone stay connected to music, movies, games, and everyday conversations.'
              : 'VIBE एक सरल विचार पर बना है: रोज़मर्रा के वायरलेस ईयरबड्स को संगीत, मनोरंजन और समावेशी बातचीत—तीनों को एक ही सहज अनुभव में जोड़ना चाहिए।'}
          </p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-black/10">
          <ProductVisual
            imageUrl={ASSETS.vibeHearLifestyle}
            alt="Inclusive everyday conversation using sleek minimalist earbuds"
            aspectClass="aspect-[16/8]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-black/10">
          <div>
            <h2 className="font-display text-lg font-bold text-[#101010]">
              {language === 'en' ? 'Design Simplicity' : 'सरल डिज़ाइन'}
            </h2>
            <p className="text-sm text-[#52525B] mt-2">
              {language === 'en'
                ? 'Uncluttered hardware and accessible high-contrast interfaces built for effortless daily wear.'
                : 'आरामदायक हार्डवेयर और आसान हाई-कॉन्ट्रास्ट इंटरफ़ेस।'}
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#101010]">
              {language === 'en' ? 'Honest Transparency' : 'ईमानदार पारदर्शिता'}
            </h2>
            <p className="text-sm text-[#52525B] mt-2">
              {language === 'en'
                ? 'We clearly distinguish assistive consumer audio features from certified medical hearing aids.'
                : 'हम सहायक उपभोक्ता ऑडियो और प्रमाणित मेडिकल हियरिंग एड के बीच स्पष्ट अंतर रखते हैं।'}
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#101010]">
              {language === 'en' ? 'Everyone Included' : 'हर कोई शामिल'}
            </h2>
            <p className="text-sm text-[#52525B] mt-2">
              {language === 'en'
                ? 'One device. Two experiences. Built with bilingual support and keyboard-friendly accessibility.'
                : 'एक डिवाइस। दो अनुभव। हिंदी व अंग्रेजी दोनों भाषाओं में सुलभ।'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const keyMap: Record<string, keyof typeof POLICY_CONTENT> = {
    'policy-shipping': 'shipping',
    'policy-returns': 'returns',
    'policy-warranty': 'warranty',
    'policy-privacy': 'privacy',
    'policy-terms': 'terms',
  };
  const policyKey = keyMap[route] || 'terms';
  const docContent = POLICY_CONTENT[policyKey];

  return (
    <div className="pt-28 pb-24 max-w-3xl mx-auto px-6 lg:px-8 space-y-10">
      <div className="pb-6 border-b border-black/10">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase mb-2">
          {language === 'en' ? 'Policy' : 'नीति'}
        </p>
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
          {language === 'en' ? docContent.titleEn : docContent.titleHi}
        </h1>
      </div>
      <div className="space-y-8">
        {docContent.sections.map((s) => (
          <section key={s.headingEn} className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101010]">
              {language === 'en' ? s.headingEn : s.headingHi}
            </h2>
            <p className="text-sm text-[#3F3F46] leading-relaxed">
              {language === 'en' ? s.bodyEn : s.bodyHi}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
};
