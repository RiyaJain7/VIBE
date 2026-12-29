import React, { useState } from 'react';
import { ChevronDown, Mail, MessageSquare, Phone, Send } from 'lucide-react';
import { FAQS } from '../data/catalog';
import { Language, SupportTicket } from '../types';

interface SupportPageProps {
  language: Language;
  defaultName?: string;
  defaultEmail?: string;
  onSubmitTicket: (
    draft: Omit<SupportTicket, 'id' | 'ownerId' | 'status' | 'createdAtIso'>
  ) => Promise<void>;
}

const QUICK_PROMPTS = [
  { id: 'vibe_hear', en: 'Is VIBE Hear a hearing aid?', hi: 'क्या VIBE Hear हियरिंग एड है?' },
  { id: 'pairing', en: 'Pairing & compatibility', hi: 'पेयरिंग और कम्पैटिबिलिटी' },
  { id: 'battery', en: 'Battery & charging', hi: 'बैटरी और चार्जिंग' },
  { id: 'coupon', en: 'Demo coupon & orders', hi: 'कूपन और ऑर्डर' },
  { id: 'returns', en: 'Warranty & returns', hi: 'वारंटी और रिटर्न' },
];

export const SupportPage: React.FC<SupportPageProps> = ({
  language,
  defaultName = '',
  defaultEmail = '',
  onSubmitTicket,
}) => {
  const [openFaq, setOpenFaq] = useState<string | null>(FAQS[0].id);
  const [assistantInput, setAssistantInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'bot' | 'user'; text: string }[]>([
    {
      role: 'bot',
      text:
        language === 'en'
          ? 'Hi! Ask me about VIBE features, VIBE Hear Mode, pairing, charging, demo coupons, returns, or warranty. For hearing-health questions, please consult a qualified audiologist.'
          : 'नमस्ते! VIBE फ़ीचर्स, VIBE Hear मोड, पेयरिंग, चार्जिंग, कूपन, रिटर्न या वारंटी के बारे में पूछें। स्वास्थ्य संबंधी सवालों के लिए कृपया ऑडियोलॉजिस्ट से संपर्क करें।',
    },
  ]);

  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [topic, setTopic] = useState<SupportTicket['topic']>('product');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const answerQuestion = (raw: string) => {
    const q = raw.toLowerCase();
    let reply = '';

    if (
      q.includes('cure') ||
      q.includes('treat') ||
      q.includes('diagnos') ||
      q.includes('deaf') ||
      q.includes('doctor') ||
      q.includes('pain') ||
      q.includes('इलाज') ||
      q.includes('डॉक्टर')
    ) {
      reply =
        language === 'en'
          ? 'I cannot diagnose hearing conditions or recommend medical treatment. VIBE is not a clinically certified hearing aid. Please consult a qualified audiologist or ENT specialist.'
          : 'मैं चिकित्सकीय सलाह नहीं दे सकता। VIBE प्रमाणित हियरिंग एड नहीं है। कृपया किसी योग्य ऑडियोलॉजिस्ट या ENT विशेषज्ञ से परामर्श करें।';
    } else if (q.includes('hearing aid') || q.includes('vibe hear') || q.includes('हियरिंग')) {
      reply = language === 'en' ? FAQS[0].aEn : FAQS[0].aHi;
    } else if (q.includes('pair') || q.includes('bluetooth') || q.includes('compat') || q.includes('पेयर')) {
      reply = language === 'en' ? FAQS[2].aEn : FAQS[2].aHi;
    } else if (q.includes('battery') || q.includes('charg') || q.includes('बैटरी')) {
      reply = language === 'en' ? FAQS[6].aEn : FAQS[6].aHi;
    } else if (q.includes('coupon') || q.includes('order') || q.includes('pay') || q.includes('कूपन')) {
      reply = language === 'en' ? `${FAQS[4].aEn} ${FAQS[5].aEn}` : `${FAQS[4].aHi} ${FAQS[5].aHi}`;
    } else if (q.includes('warranty') || q.includes('return') || q.includes('refund') || q.includes('वारंटी')) {
      reply = language === 'en' ? FAQS[7].aEn : FAQS[7].aHi;
    } else {
      reply =
        language === 'en'
          ? 'I can help with VIBE Hear Mode, Bluetooth pairing, battery, demo coupon VIBE10, orders, returns, and warranty. You can also submit a ticket using the contact form below.'
          : 'मैं VIBE Hear मोड, ब्लूटूथ पेयरिंग, बैटरी, कूपन VIBE10, ऑर्डर, रिटर्न और वारंटी में मदद कर सकता हूँ। नीचे संपर्क फ़ॉर्म से टिकट भी भेज सकते हैं।';
    }

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: raw },
      { role: 'bot', text: reply },
    ]);
  };

  const handleAssistantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantInput.trim()) return;
    answerQuestion(assistantInput.trim());
    setAssistantInput('');
  };

  const handleTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) return;
    setBusy(true);
    try {
      await onSubmitTicket({
        name: name.trim(),
        email: email.trim(),
        topic,
        orderNumber: orderNumber.trim() || undefined,
        message: message.trim(),
      });
      setTicketSent(true);
      setMessage('');
      setOrderNumber('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8 space-y-16">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
          {language === 'en' ? 'Customer Support' : 'ग्राहक सहायता'}
        </p>
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
          {language === 'en' ? 'How can we help?' : 'हम आपकी क्या मदद कर सकते हैं?'}
        </h1>
      </div>

      {/* Direct contact strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#F3F4F5] space-y-2">
          <Mail className="w-5 h-5 text-[#101010]" aria-hidden="true" />
          <h2 className="font-semibold text-sm">{language === 'en' ? 'Email Support' : 'ईमेल सहायता'}</h2>
          <p className="text-sm text-[#52525B]">support@vibe-audio.example</p>
        </div>
        <div className="p-6 rounded-2xl bg-[#F3F4F5] space-y-2">
          <Phone className="w-5 h-5 text-[#101010]" aria-hidden="true" />
          <h2 className="font-semibold text-sm">{language === 'en' ? 'Phone Support (Demo)' : 'फ़ोन सहायता (डेमो)'}</h2>
          <p className="text-sm text-[#52525B]">+91 1800-000-VIBE (sample)</p>
        </div>
        <div className="p-6 rounded-2xl bg-[#F3F4F5] space-y-2">
          <MessageSquare className="w-5 h-5 text-[#101010]" aria-hidden="true" />
          <h2 className="font-semibold text-sm">{language === 'en' ? 'WhatsApp Channel' : 'WhatsApp सहायता'}</h2>
          <p className="text-sm text-[#52525B]">wa.me/910000000000 (configure on launch)</p>
        </div>
      </div>

      {/* Smart FAQ Assistant + Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <section className="lg:col-span-6 rounded-2xl border border-black/10 overflow-hidden bg-white">
          <div className="px-6 py-4 bg-[#101010] text-white">
            <h2 className="font-display text-lg font-bold">
              {language === 'en' ? 'Quick FAQ Assistant' : 'त्वरित FAQ सहायक'}
            </h2>
            <p className="text-xs text-[#C5C9CE]">
              {language === 'en'
                ? 'Rule-based instant answers · Health questions referred to professionals'
                : 'तुरंत उत्तर · स्वास्थ्य संबंधी सवालों के लिए विशेषज्ञ की सलाह'}
            </p>
          </div>
          <div className="p-5 h-72 overflow-y-auto space-y-3 bg-[#F9FAFB]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl text-sm max-w-[88%] leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#101010] text-white'
                    : 'bg-white border border-black/10 text-[#202124]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-black/10 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp.id}
                  type="button"
                  onClick={() => answerQuestion(language === 'en' ? qp.en : qp.hi)}
                  className="px-2.5 py-1.5 rounded-md bg-[#F3F4F5] hover:bg-[#E5E7EB] text-xs font-medium text-[#202124] cursor-pointer"
                >
                  {language === 'en' ? qp.en : qp.hi}
                </button>
              ))}
            </div>
            <form onSubmit={handleAssistantSubmit} className="flex gap-2">
              <input
                type="text"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder={language === 'en' ? 'Type a question…' : 'अपना सवाल लिखें…'}
                className="flex-1 h-10 px-3 rounded-lg border border-black/15 text-sm"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="w-10 h-10 rounded-lg bg-[#101010] text-white flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-black/10 p-6 lg:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#101010]">
            {language === 'en' ? 'Send a Support Request' : 'सहायता अनुरोध भेजें'}
          </h2>
          {ticketSent && (
            <p className="p-3 rounded-lg bg-[#EAFBFA] text-[#007A75] text-xs font-medium">
              {language === 'en'
                ? 'Request recorded. Our team can review it from the Admin Support tab.'
                : 'आपका अनुरोध दर्ज हो गया है।'}
            </p>
          )}
          <form onSubmit={handleTicket} className="space-y-3">
            <input required placeholder={language === 'en' ? 'Your name' : 'आपका नाम'} value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-black/15 text-sm" />
            <input required type="email" placeholder={language === 'en' ? 'Email address' : 'ईमेल पता'} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-black/15 text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={topic} onChange={(e) => setTopic(e.target.value as SupportTicket['topic'])} className="h-11 px-3 rounded-lg border border-black/15 text-sm bg-white">
                <option value="product">Product Features</option>
                <option value="vibe_hear">VIBE Hear Mode</option>
                <option value="order">Order / Shipping</option>
                <option value="warranty">Warranty</option>
                <option value="return">Returns & Refunds</option>
                <option value="other">Other</option>
              </select>
              <input placeholder={language === 'en' ? 'Order ID (optional)' : 'ऑर्डर ID (वैकल्पिक)'} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm font-mono" />
            </div>
            <textarea required minLength={10} rows={4} placeholder={language === 'en' ? 'Describe how we can help…' : 'अपनी समस्या लिखें…'} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full p-3 rounded-lg border border-black/15 text-sm resize-none" />
            <button type="submit" disabled={busy} className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
              {busy ? (language === 'en' ? 'Sending…' : 'भेजा जा रहा है…') : language === 'en' ? 'Submit request' : 'अनुरोध भेजें'}
            </button>
          </form>
        </section>
      </div>

      {/* Expandable FAQs */}
      <section className="max-w-3xl">
        <h2 className="font-display text-2xl font-bold text-[#101010] mb-6">
          {language === 'en' ? 'Frequently Asked Questions' : 'सामान्य प्रश्न'}
        </h2>
        <div className="divide-y divide-black/10 border-y border-black/10">
          {FAQS.map((faq) => {
            const open = openFaq === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : faq.id)}
                  aria-expanded={open}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-medium text-[#101010] cursor-pointer"
                >
                  <span>{language === 'en' ? faq.qEn : faq.qHi}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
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
    </div>
  );
};
