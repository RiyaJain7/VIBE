import React, { useState } from 'react';
import { ArrowRight, Check, ShieldAlert } from 'lucide-react';
import { ASSETS } from '../data/catalog';
import { Language, PageRoute } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface VibeHearPageProps {
  language: Language;
  onNavigate: (route: PageRoute) => void;
  onSelectProduct: (slug: string) => void;
}

const ENVIRONMENTS = [
  { id: 'home', labelEn: 'Home', labelHi: 'घर', speech: 65, noise: 20, descEn: 'Natural warmth with gentle voice lift for family conversations and television.', descHi: 'परिवार से बातचीत और टीवी देखने के लिए स्वाभाविक व स्पष्ट आवाज़।' },
  { id: 'office', labelEn: 'Office', labelHi: 'ऑफ़िस', speech: 80, noise: 45, descEn: 'Softens steady AC and keyboard hum while keeping meeting voices clear.', descHi: 'AC और कीबोर्ड का हल्का शोर कम कर मीटिंग की आवाज़ स्पष्ट रखता है।' },
  { id: 'outdoor', labelEn: 'Outdoor', labelHi: 'बाहर', speech: 75, noise: 60, descEn: 'Maintains ambient safety cues while dialing back wind rumble.', descHi: 'हवा का शोर घटाते हुए आस-पास की ज़रूरी आवाज़ों की समझ बनाए रखता है।' },
  { id: 'public', labelEn: 'Public Spaces', labelHi: 'सार्वजनिक जगह', speech: 90, noise: 75, descEn: 'Directional focus toward speakers directly in front of you in cafés and transit.', descHi: 'कैफे और भीड़भाड़ में सामने बोलने वाले व्यक्ति की आवाज़ पर ध्यान।' },
  { id: 'conversation', labelEn: 'Conversations', labelHi: 'बातचीत', speech: 85, noise: 35, descEn: 'Prioritizes mid-range vocal frequencies with balanced left/right comfort.', descHi: 'बाएं व दाएं कान के आराम के साथ बातचीत की स्पष्टता को प्राथमिकता।' },
];

export const VibeHearPage: React.FC<VibeHearPageProps> = ({
  language,
  onNavigate,
  onSelectProduct,
}) => {
  const [envId, setEnvId] = useState('conversation');
  const [leftGain, setLeftGain] = useState(55);
  const [rightGain, setRightGain] = useState(60);

  const activeEnv = ENVIRONMENTS.find((e) => e.id === envId) || ENVIRONMENTS[0];

  const signalFlow = [
    language === 'en' ? 'Environment' : 'वातावरण',
    language === 'en' ? 'Microphones' : 'माइक्रोफ़ोन',
    language === 'en' ? 'Sound Processing' : 'साउंड प्रोसेसिंग',
    language === 'en' ? 'Earbuds' : 'ईयरबड्स',
    language === 'en' ? 'User' : 'उपयोगकर्ता',
  ];

  const pillars = [
    {
      title: language === 'en' ? '01. Environmental Listening' : '01. एनवायरनमेंटल लिसनिंग',
      body: language === 'en'
        ? 'External microphones capture surrounding sound and deliver processed, user-controlled playback through compatible VIBE earbuds.'
        : 'बाहरी माइक्रोफ़ोन आस-पास की ध्वनि ग्रहण कर समर्थित ईयरबड्स के माध्यम से नियंत्रित आवाज़ पहुँचाते हैं।',
    },
    {
      title: language === 'en' ? '02. Speech Enhancement' : '02. स्पीच एन्हांसमेंट',
      body: language === 'en'
        ? 'Focuses processing on vocal frequencies while dialing down steady background noise where technically supported.'
        : 'लगातार बैकग्राउंड शोर को कम करते हुए बातचीत की आवाज़ को स्पष्ट बनाने का प्रयास करता है।',
    },
    {
      title: language === 'en' ? '03. Personalized Sound Profile' : '03. पर्सनलाइज्ड साउंड प्रोफ़ाइल',
      body: language === 'en'
        ? 'Configure left and right earbud listening levels independently so comfort feels balanced for your ears.'
        : 'बाएं और दाएं ईयरबड के साउंड स्तर को अलग-अलग सेट करें।',
    },
    {
      title: language === 'en' ? '04. Adaptive Listening Presets' : '04. एडैप्टिव लिसनिंग प्रीसेट्स',
      body: language === 'en'
        ? 'Switch smoothly between Home, Office, Outdoor, Public Spaces, and Conversation modes.'
        : 'घर, ऑफ़िस, बाहर, सार्वजनिक जगह और बातचीत मोड के बीच आसानी से बदलें।',
    },
    {
      title: language === 'en' ? '05. Seamless Entertainment Switch' : '05. मनोरंजन के साथ आसान स्विच',
      body: language === 'en'
        ? 'Move back to everyday music, movies, games, and Bluetooth calls in a single tap.'
        : 'एक टैप में फिर से संगीत, फिल्मों, गेम और कॉल पर लौटें।',
    },
    {
      title: language === 'en' ? '06. Companion App Controls' : '06. कम्पैनियन ऐप नियंत्रण',
      body: language === 'en'
        ? 'Clear high-contrast controls on your smartphone keep tuning intuitive and accessible.'
        : 'स्मार्टफ़ोन पर स्पष्ट और हाई-कॉन्ट्रास्ट कंट्रोल से सेटिंग बदलना आसान रहता है।',
    },
  ];

  return (
    <div className="bg-white text-[#101010]">
      {/* Dark Innovation Hero */}
      <section className="bg-[#101010] text-white pt-32 pb-20 lg:pt-36 lg:pb-24">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#00D9D0] uppercase">
              VIBE Hear · {language === 'en' ? 'Accessibility Innovation' : 'एक्सेसिबिलिटी नवाचार'}
            </p>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.02em]">
              {language === 'en'
                ? 'Hearing technology should move with everyone.'
                : 'सुनने की तकनीक हर किसी के साथ आगे बढ़नी चाहिए।'}
            </h1>
            <p className="text-lg text-white/80 max-w-xl leading-relaxed">
              {language === 'en'
                ? 'Making everyday audio experiences more inclusive through intelligent, user-controlled assistive listening.'
                : 'स्मार्ट और उपयोगकर्ता-नियंत्रित असिस्टिव लिसनिंग के माध्यम से रोज़मर्रा के ऑडियो अनुभव को अधिक समावेशी बनाना।'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSelectProduct('vibe-hear')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#00D9D0] text-[#101010] text-sm font-semibold hover:bg-[#00c4bc] transition-colors cursor-pointer"
              >
                <span>{language === 'en' ? 'Explore VIBE HEAR' : 'VIBE HEAR देखें'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('compare')}
                className="px-6 py-3.5 rounded-lg border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
              >
                {language === 'en' ? 'Compare Models' : 'मॉडल्स की तुलना करें'}
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-white/10">
              <ProductVisual
                imageUrl={ASSETS.vibeHearLifestyle}
                alt="Two people sharing a relaxed conversation in a sunlit cafe while wearing minimalist earbuds"
                darkBackdrop
                aspectClass="aspect-[16/10]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visual Signal Flow */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-8 py-16 border-b border-black/10">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase mb-6">
          {language === 'en' ? 'How Sound Travels' : 'ध्वनि प्रक्रिया'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {signalFlow.map((step, i) => (
            <React.Fragment key={step}>
              <div className="px-5 py-3 rounded-xl bg-[#F3F4F5] border border-black/8 text-sm font-semibold text-[#101010]">
                {step}
              </div>
              {i < signalFlow.length - 1 && (
                <ArrowRight className="w-4 h-4 text-[#009B95]" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* 6 Feature Pillars */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pillars.map((p) => (
            <article key={p.title} className="pt-6 border-t border-black/12 space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-[#101010]">{p.title}</h2>
              <p className="text-sm text-[#52525B] leading-relaxed">{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Profile Preview */}
      <section className="bg-[#F3F4F5] py-20 border-y border-black/8">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
              {language === 'en' ? 'Interactive Concept Preview' : 'इंटरैक्टिव कॉन्सेप्ट प्रीव्यू'}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#101010]">
              {language === 'en' ? 'Environment presets & independent ear balance.' : 'माहौल प्रीसेट्स और अलग-अलग कान बैलेंस।'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {ENVIRONMENTS.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => setEnvId(env.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    envId === env.id
                      ? 'bg-[#101010] text-white'
                      : 'bg-white border border-black/10 text-[#202124] hover:border-black/30'
                  }`}
                >
                  {language === 'en' ? env.labelEn : env.labelHi}
                </button>
              ))}
            </div>
            <p className="text-sm text-[#3F3F46] leading-relaxed">
              {language === 'en' ? activeEnv.descEn : activeEnv.descHi}
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <div className="flex justify-between text-xs text-[#52525B] mb-1">
                  <span>{language === 'en' ? 'Speech Focus Emphasis' : 'आवाज़ स्पष्टता'}</span>
                  <span className="tabular-nums font-semibold text-[#101010]">{activeEnv.speech}%</span>
                </div>
                <div className="h-2 rounded-full bg-black/10 overflow-hidden">
                  <div className="h-full bg-[#009B95] rounded-full transition-all" style={{ width: `${activeEnv.speech}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-[#52525B] mb-1">
                  <span>{language === 'en' ? 'Background Noise Reduction' : 'बैकग्राउंड शोर में कमी'}</span>
                  <span className="tabular-nums font-semibold text-[#101010]">{activeEnv.noise}%</span>
                </div>
                <div className="h-2 rounded-full bg-black/10 overflow-hidden">
                  <div className="h-full bg-[#101010] rounded-full transition-all" style={{ width: `${activeEnv.noise}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-black/10 p-8 space-y-6">
            <h3 className="font-display text-xl font-bold text-[#101010]">
              {language === 'en' ? 'Left & Right Balance Illustration' : 'बायां व दायां बैलेंस उदाहरण'}
            </h3>
            <p className="text-xs text-[#71717A]">
              {language === 'en'
                ? 'Illustrative companion-app control showing independent tuning (does not output audio or calibrate hearing medically).'
                : 'यह केवल ऐप नियंत्रण का उदाहरण है—कोई चिकित्सीय परीक्षण नहीं।'}
            </p>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>{language === 'en' ? 'Left Earbud (L)' : 'बायां ईयरबड (L)'}</span>
                  <span className="font-mono tabular-nums">{leftGain}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={leftGain}
                  onChange={(e) => setLeftGain(Number(e.target.value))}
                  aria-label="Left earbud level preview"
                  className="w-full accent-[#009B95]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>{language === 'en' ? 'Right Earbud (R)' : 'दायां ईयरबड (R)'}</span>
                  <span className="font-mono tabular-nums">{rightGain}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={rightGain}
                  onChange={(e) => setRightGain(Number(e.target.value))}
                  aria-label="Right earbud level preview"
                  className="w-full accent-[#009B95]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who It Is Designed For + Safety Guidance */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-display text-3xl font-bold text-[#101010]">
            {language === 'en' ? 'Who is VIBE Hear designed for?' : 'VIBE Hear किसके लिए बनाया गया है?'}
          </h2>
          <p className="text-sm text-[#3F3F46] leading-relaxed">
            {language === 'en'
              ? 'VIBE Hear is designed for listeners seeking extra convenience and clarity in everyday conversations and ambient awareness—while continuing to enjoy music, videos, and calls in one familiar form factor.'
              : 'VIBE Hear उन लोगों के लिए डिज़ाइन किया गया है जो रोज़मर्रा की बातचीत और आस-पास की आवाज़ों को थोड़ा अधिक स्पष्ट रूप से सुनना चाहते हैं—और साथ ही संगीत व कॉल का आनंद भी लेना चाहते हैं।'}
          </p>
          <ul className="space-y-2.5 text-sm text-[#202124]">
            {[
              language === 'en' ? 'Not suitable for every type or degree of hearing difficulty.' : 'हर प्रकार या स्तर की सुनने की समस्या के लिए उपयुक्त नहीं है।',
              language === 'en' ? 'Does not restore hearing or replace prescribed medical devices.' : 'यह सुनने की क्षमता वापस नहीं लाता और मेडिकल हियरिंग एड का विकल्प नहीं है।',
              language === 'en' ? 'Built for local processing concepts—no ambient audio recording to cloud.' : 'गोपनीयता-प्रथम डिज़ाइन—आस-पास की आवाज़ क्लाउड पर सेव नहीं की जाती।',
              language === 'en' ? 'Compatible with standard Bluetooth smartphones and laptops.' : 'मानक ब्लूटूथ स्मार्टफ़ोन और लैपटॉप के साथ समर्थित।',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#009B95] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[#EAFBFA] border border-[#00D9D0]/35 p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-[#007A75]">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#101010]">
              {language === 'en' ? 'Important Safety & Medical Notice' : 'महत्वपूर्ण सुरक्षा व चिकित्सा सूचना'}
            </h3>
          </div>
          <p className="text-sm text-[#202124] leading-relaxed">
            {language === 'en'
              ? 'VIBE products are not clinically certified hearing aids and are not intended to diagnose, treat, cure, or prevent hearing loss. Always consult a qualified audiologist or ENT specialist for personalized medical assessment.'
              : 'VIBE उत्पाद चिकित्सकीय रूप से प्रमाणित हियरिंग एड नहीं हैं। किसी भी चिकित्सीय मूल्यांकन के लिए कृपया हमेशा एक योग्य ऑडियोलॉजिस्ट या ENT विशेषज्ञ से परामर्श करें।'}
          </p>
          <p className="text-xs text-[#52525B]">
            {language === 'en'
              ? 'If sudden changes in hearing, ear pain, or ringing occur, discontinue earbud use and seek professional care promptly.'
              : 'यदि अचानक सुनने में बदलाव या कान में दर्द महसूस हो तो उपयोग बंद करें और डॉक्टर से संपर्क करें।'}
          </p>
        </div>
      </section>
    </div>
  );
};
