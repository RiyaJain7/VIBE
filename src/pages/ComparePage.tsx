import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Minus } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { Language, Product } from '../types';

interface ComparePageProps {
  language: Language;
  products: Product[];
  onSelectProduct: (slug: string) => void;
}

export const ComparePage: React.FC<ComparePageProps> = ({
  language,
  products,
  onSelectProduct,
}) => {
  const [purpose, setPurpose] = useState<'music' | 'gaming' | 'calls' | 'everyday' | 'assistive'>('everyday');
  const [budget, setBudget] = useState<'under3500' | 'under5500' | 'any'>('any');
  const [priority, setPriority] = useState<'price' | 'vibe-hear' | 'anc'>('vibe-hear');

  const ordered = useMemo(
    () =>
      ['vibe-one', 'vibe-hear', 'vibe-pro']
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [products]
  );

  const recommendation = useMemo(() => {
    if (purpose === 'gaming' || priority === 'anc') {
      return budget === 'under3500' ? 'vibe-one' : 'vibe-pro';
    }
    if (purpose === 'assistive' || priority === 'vibe-hear') {
      if (budget === 'under3500') return 'vibe-one';
      if (budget === 'under5500') return 'vibe-hear';
      return 'vibe-pro';
    }
    if (budget === 'under3500' || priority === 'price') return 'vibe-one';
    if (budget === 'under5500') return 'vibe-hear';
    return 'vibe-pro';
  }, [purpose, budget, priority]);

  const recProduct = ordered.find((p) => p.id === recommendation) || ordered[0];

  const rows: {
    labelEn: string;
    labelHi: string;
    render: (p: Product) => React.ReactNode;
  }[] = [
    {
      labelEn: 'Base Demo Price',
      labelHi: 'बेस डेमो कीमत',
      render: (p) => <span className="font-bold tabular-nums">{formatINR(p.basePrice)}</span>,
    },
    {
      labelEn: 'Audio Profile',
      labelHi: 'ऑडियो क्वालिटी',
      render: (p) =>
        p.id === 'vibe-pro' ? 'Advanced DSP (sample)' : p.id === 'vibe-hear' ? 'Balanced + Speech focus' : 'Balanced everyday',
    },
    {
      labelEn: 'VIBE Hear Mode',
      labelHi: 'VIBE Hear मोड',
      render: (p) =>
        p.hasVibeHear ? <Check className="w-4 h-4 text-[#009B95] mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-[#C5C9CE] mx-auto" aria-label="Unavailable" />,
    },
    {
      labelEn: 'Speech Enhancement',
      labelHi: 'स्पीच एन्हांसमेंट',
      render: (p) =>
        p.hasVibeHear ? <Check className="w-4 h-4 text-[#009B95] mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-[#C5C9CE] mx-auto" aria-label="Unavailable" />,
    },
    {
      labelEn: 'Environmental Listening',
      labelHi: 'एनवायरनमेंटल लिसनिंग',
      render: (p) =>
        p.hasVibeHear ? <Check className="w-4 h-4 text-[#009B95] mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-[#C5C9CE] mx-auto" aria-label="Unavailable" />,
    },
    {
      labelEn: 'Noise Cancellation',
      labelHi: 'नॉइज़ कैंसिलेशन',
      render: (p) =>
        p.hasAnc ? <Check className="w-4 h-4 text-[#009B95] mx-auto" aria-label="Included" /> : <span className="text-xs text-[#71717A]">{p.id === 'vibe-hear' ? 'Optional upgrade' : '—'}</span>,
    },
    {
      labelEn: 'Bluetooth',
      labelHi: 'ब्लूटूथ',
      render: () => 'BT 5.3 (sample)',
    },
    {
      labelEn: 'Low-Latency Gaming Mode',
      labelHi: 'गेमिंग मोड',
      render: (p) =>
        p.hasGamingMode ? <Check className="w-4 h-4 text-[#009B95] mx-auto" aria-label="Included" /> : <Minus className="w-4 h-4 text-[#C5C9CE] mx-auto" aria-label="Unavailable" />,
    },
    {
      labelEn: 'Total Battery (sample)',
      labelHi: 'कुल बैटरी (सैंपल)',
      render: (p) => <span className="tabular-nums">{p.batteryHours} hrs w/ case</span>,
    },
    {
      labelEn: 'Charging Case',
      labelHi: 'चार्जिंग केस',
      render: (p) => (p.id === 'vibe-pro' ? 'Anodized Aluminum' : 'Matte Finish USB-C'),
    },
    {
      labelEn: 'Customization',
      labelHi: 'कस्टमाइज़ेशन',
      render: () => '5 finishes + upgrades',
    },
    {
      labelEn: 'Warranty',
      labelHi: 'वारंटी',
      render: () => 'Standard + optional 1 yr',
    },
  ];

  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8 space-y-20">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
          {language === 'en' ? 'Compare Lineup' : 'मॉडल्स की तुलना'}
        </p>
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
          {language === 'en' ? 'Side-by-side comparison.' : 'सभी तीन मॉडल की सीधी तुलना।'}
        </h1>
        <p className="text-sm text-[#52525B]">
          {language === 'en'
            ? 'Specifications and prices shown are configurable sample data.'
            : 'यहाँ दिखाए गए स्पेसिफिकेशन और कीमतें सैंपल डेटा हैं।'}
        </p>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-2xl border border-black/10">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="bg-[#F3F4F5] border-b border-black/10">
              <th className="text-left p-5 font-semibold text-[#52525B] w-1/4">
                {language === 'en' ? 'Specification' : 'विशेषता'}
              </th>
              {ordered.map((p) => (
                <th key={p.id} className="p-5 text-center">
                  <div className="font-display text-lg font-bold text-[#101010]">{p.name}</div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(p.slug)}
                    className="mt-1.5 text-xs font-semibold text-[#007A75] hover:underline cursor-pointer"
                  >
                    {language === 'en' ? 'Customize' : 'कस्टमाइज़ करें'}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/8">
            {rows.map((row) => (
              <tr key={row.labelEn} className="bg-white">
                <td className="p-4 pl-5 font-medium text-[#202124]">
                  {language === 'en' ? row.labelEn : row.labelHi}
                </td>
                {ordered.map((p) => (
                  <td key={p.id} className="p-4 text-center text-[#3F3F46]">
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Find Your VIBE Quiz */}
      <section className="rounded-2xl bg-[#101010] text-white p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#00D9D0] uppercase">
              {language === 'en' ? 'Model Finder' : 'सही मॉडल चुनें'}
            </p>
            <h2 className="font-display text-2xl lg:text-3xl font-bold">
              {language === 'en' ? 'Find your VIBE.' : 'अपना VIBE खोजें।'}
            </h2>
            <p className="text-xs text-[#C5C9CE]">
              {language === 'en'
                ? 'Feature-based guide only. This questionnaire does not make medical suitability recommendations.'
                : 'यह केवल फ़ीचर पर आधारित सुझाव है—कोई चिकित्सीय सलाह नहीं।'}
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs text-[#C5C9CE] mb-2">
                {language === 'en' ? '1. What is your main purpose?' : '1. आपका मुख्य उपयोग क्या है?'}
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'music' as const, label: language === 'en' ? 'Music' : 'संगीत' },
                  { id: 'gaming' as const, label: language === 'en' ? 'Gaming' : 'गेमिंग' },
                  { id: 'calls' as const, label: language === 'en' ? 'Calls' : 'कॉल' },
                  { id: 'everyday' as const, label: language === 'en' ? 'Everyday' : 'रोज़मर्रा' },
                  { id: 'assistive' as const, label: language === 'en' ? 'Assistive listening' : 'सहायक लिसनिंग' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPurpose(opt.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      purpose === opt.id ? 'bg-[#00D9D0] text-[#101010]' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#C5C9CE] mb-2">
                {language === 'en' ? '2. Budget range (illustrative base price)' : '2. बजट सीमा'}
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'under3500' as const, label: 'Under ₹3,500' },
                  { id: 'under5500' as const, label: 'Under ₹5,500' },
                  { id: 'any' as const, label: language === 'en' ? 'Flexible' : 'लचीला बजट' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBudget(opt.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      budget === opt.id ? 'bg-[#00D9D0] text-[#101010]' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#C5C9CE] mb-2">
                {language === 'en' ? '3. Priority feature' : '3. सबसे महत्वपूर्ण फ़ीचर'}
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'price' as const, label: language === 'en' ? 'Best value' : 'किफ़ायती' },
                  { id: 'vibe-hear' as const, label: 'VIBE Hear Mode' },
                  { id: 'anc' as const, label: language === 'en' ? 'ANC & Gaming' : 'ANC और गेमिंग' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPriority(opt.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      priority === opt.id ? 'bg-[#00D9D0] text-[#101010]' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {recProduct && (
          <div className="lg:col-span-5 rounded-2xl bg-[#202124] border border-white/10 p-7 space-y-4">
            <p className="text-xs font-mono text-[#00D9D0]">
              {language === 'en' ? 'Recommended match' : 'उपयुक्त सुझाव'}
            </p>
            <h3 className="font-display text-3xl font-bold text-white">
              {recProduct.name}
            </h3>
            <p className="text-sm text-[#C5C9CE]">
              {language === 'en' ? recProduct.tagline : recProduct.taglineHi}
            </p>
            <div className="text-2xl font-bold tabular-nums text-white pt-2">
              {formatINR(recProduct.basePrice)}
            </div>
            <button
              type="button"
              onClick={() => onSelectProduct(recProduct.slug)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#00D9D0] text-[#101010] text-sm font-semibold hover:bg-[#00c4bc] transition-colors cursor-pointer"
            >
              <span>{language === 'en' ? `Customize ${recProduct.name}` : `${recProduct.name} कस्टमाइज़ करें`}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
