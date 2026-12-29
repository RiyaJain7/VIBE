import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import {
  Address,
  CartItem,
  Coupon,
  Language,
  OrderRecord,
  PageRoute,
  PaymentMethod,
  SiteConfig,
  UserProfile,
} from '../types';

interface CheckoutPageProps {
  language: Language;
  items: CartItem[];
  appliedCoupon: Coupon | null;
  siteConfig: SiteConfig;
  profile: UserProfile | null;
  onPlaceOrder: (orderDraft: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAtIso' | 'updatedAtIso'>) => Promise<OrderRecord>;
  onNavigate: (route: PageRoute) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  language,
  items,
  appliedCoupon,
  siteConfig,
  profile,
  onPlaceOrder,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [customerName, setCustomerName] = useState(profile?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [house, setHouse] = useState(profile?.addresses?.[0]?.house || '');
  const [street, setStreet] = useState(profile?.addresses?.[0]?.street || '');
  const [area, setArea] = useState(profile?.addresses?.[0]?.area || '');
  const [city, setCity] = useState(profile?.addresses?.[0]?.city || '');
  const [stateName, setStateName] = useState(profile?.addresses?.[0]?.state || '');
  const [pinCode, setPinCode] = useState(profile?.addresses?.[0]?.pinCode || '');
  const [country] = useState('India');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const baseShipping = taxable >= siteConfig.freeShippingThreshold ? 0 : 99;
  const shippingFee = deliveryMethod === 'express' ? siteConfig.expressShippingFee : baseShipping;
  const tax = Math.round(taxable * 0.18);
  const total = taxable + shippingFee + tax;

  const applySavedAddress = (addr: Address) => {
    setHouse(addr.house);
    setStreet(addr.street);
    setArea(addr.area);
    setCity(addr.city);
    setStateName(addr.state);
    setPinCode(addr.pinCode);
  };

  if (items.length === 0 && !confirmedOrder) {
    return (
      <div className="pt-32 pb-24 max-w-xl mx-auto px-6 text-center space-y-5">
        <h1 className="font-display text-2xl font-bold text-[#101010]">
          {language === 'en' ? 'Your cart is empty' : 'आपकी कार्ट खाली है'}
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-medium cursor-pointer"
        >
          {t.common.continueShopping}
        </button>
      </div>
    );
  }

  const validateStep1 = () => {
    if (customerName.trim().length < 2) {
      setErrorMsg(language === 'en' ? 'Please enter your full name.' : 'कृपया अपना पूरा नाम लिखें।');
      return false;
    }
    if (!customerEmail.includes('@')) {
      setErrorMsg(language === 'en' ? 'Please enter a valid email address.' : 'कृपया सही ईमेल पता लिखें।');
      return false;
    }
    if (customerPhone.trim().length < 8) {
      setErrorMsg(language === 'en' ? 'Please enter a valid mobile number.' : 'कृपया सही मोबाइल नंबर लिखें।');
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const validateStep2 = () => {
    if (!house.trim() || !street.trim() || !city.trim() || !stateName.trim() || pinCode.trim().length < 6) {
      setErrorMsg(
        language === 'en'
          ? 'Please complete your delivery address including a 6-digit PIN code.'
          : 'कृपया 6-अंकों के पिन कोड सहित पूरा डिलीवरी पता भरें।'
      );
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleConfirmOrder = async () => {
    setErrorMsg(null);
    if (paymentMethod !== 'cod' && simulateFailure) {
      setErrorMsg(
        language === 'en'
          ? 'Simulated payment failure: transaction declined. No order was confirmed and you can retry safely.'
          : 'सिमुलेटेड भुगतान विफल: कोई ऑर्डर कन्फर्म नहीं हुआ। कृपया पुनः प्रयास करें।'
      );
      return;
    }
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        ownerId: profile?.uid || 'guest-demo',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        status: 'placed',
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'demo_paid',
        subtotal,
        discount,
        shippingFee,
        tax,
        total,
        couponCode: appliedCoupon?.code,
        deliveryMethod,
        address: { house, street, area, city, state: stateName, pinCode, country },
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          colorName: i.colorName,
          upgrades: i.selectedUpgradeNames,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        isDemo: true,
      });
      setConfirmedOrder(order);
      setStep(5);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : language === 'en'
          ? 'Unable to place order right now.'
          : 'अभी ऑर्डर पूरा नहीं हो सका।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    language === 'en' ? 'Customer' : 'ग्राहक',
    language === 'en' ? 'Address' : 'पता',
    language === 'en' ? 'Delivery' : 'डिलीवरी',
    language === 'en' ? 'Payment' : 'भुगतान',
    language === 'en' ? 'Done' : 'पूर्ण',
  ];

  return (
    <div className="pt-28 pb-24 max-w-[1160px] mx-auto px-6 lg:px-8">
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#101010]">
            {language === 'en' ? 'Checkout' : 'चेकआउट'}
          </h1>
          <p className="text-xs text-[#007A75] mt-1 font-medium">
            {language === 'en'
              ? 'Demo / Test Mode active — Razorpay credentials are not configured, so no real payment will be charged.'
              : 'डेमो/टेस्ट मोड सक्रिय — कोई वास्तविक पैसा नहीं काटा जाएगा।'}
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2 mb-10">
        {stepLabels.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <div key={label} className="space-y-1.5">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  done || active ? 'bg-[#101010]' : 'bg-black/10'
                }`}
              />
              <span
                className={`block text-[11px] font-medium truncate ${
                  active ? 'text-[#101010]' : 'text-[#71717A]'
                }`}
              >
                {num}. {label}
              </span>
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {step === 5 && confirmedOrder ? (
        <div className="rounded-2xl bg-[#F3F4F5] border border-black/10 p-8 lg:p-12 space-y-6">
          <div className="flex items-center gap-3 text-[#007A75]">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#101010]">
              {language === 'en' ? 'Demo Order Placed' : 'डेमो ऑर्डर दर्ज हो गया'}
            </h2>
          </div>
          <p className="text-sm text-[#52525B]">
            {language === 'en'
              ? 'This is a demonstration order confirmation. No real payment or email/SMS dispatch occurred.'
              : 'यह डेमो ऑर्डर पुष्टि है। कोई वास्तविक भुगतान या ईमेल/SMS नहीं भेजा गया।'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-y border-black/10 text-sm">
            <div>
              <span className="block text-xs text-[#71717A]">{language === 'en' ? 'Order Number' : 'ऑर्डर नंबर'}</span>
              <span className="font-mono font-semibold text-[#101010]">{confirmedOrder.orderNumber}</span>
            </div>
            <div>
              <span className="block text-xs text-[#71717A]">{language === 'en' ? 'Payment Status' : 'भुगतान स्थिति'}</span>
              <span className="font-semibold text-[#101010]">{confirmedOrder.paymentStatus}</span>
            </div>
            <div>
              <span className="block text-xs text-[#71717A]">{t.common.total}</span>
              <span className="font-bold text-[#101010] tabular-nums">{formatINR(confirmedOrder.total)}</span>
            </div>
            <div>
              <span className="block text-xs text-[#71717A]">{language === 'en' ? 'Estimated Delivery' : 'अनुमानित डिलीवरी'}</span>
              <span className="font-medium text-[#101010]">
                {confirmedOrder.deliveryMethod === 'express' ? '2–3 business days (est.)' : '4–6 business days (est.)'}
              </span>
            </div>
          </div>

          <div className="text-sm text-[#3F3F46] space-y-1">
            <p className="font-semibold text-[#101010]">{confirmedOrder.customerName}</p>
            <p>
              {confirmedOrder.address.house}, {confirmedOrder.address.street}, {confirmedOrder.address.city},{' '}
              {confirmedOrder.address.state} — {confirmedOrder.address.pinCode}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('track-order')}
              className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-medium cursor-pointer"
            >
              {t.nav.trackOrder}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="px-6 py-3 rounded-lg border border-black/15 text-sm font-medium cursor-pointer"
            >
              {t.common.continueShopping}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-black/10 p-6 lg:p-8 space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#101010]">
                  {language === 'en' ? 'Step 1: Customer Information' : 'कदम 1: ग्राहक जानकारी'}
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      {language === 'en' ? 'Full name' : 'पूरा नाम'}
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-black/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      {language === 'en' ? 'Email address' : 'ईमेल पता'}
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-black/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      {language === 'en' ? 'Mobile number' : 'मोबाइल नंबर'}
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-black/15 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => validateStep1() && setStep(2)}
                  className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold cursor-pointer"
                >
                  {language === 'en' ? 'Continue to address' : 'पते पर आगे बढ़ें'}
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#101010]">
                  {language === 'en' ? 'Step 2: Delivery Address' : 'कदम 2: डिलीवरी पता'}
                </h2>
                {profile?.addresses && profile.addresses.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {profile.addresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="px-3 py-1.5 rounded-lg border border-black/15 text-xs font-medium hover:bg-[#F3F4F5] cursor-pointer"
                      >
                        {language === 'en' ? 'Use' : 'उपयोग करें'}: {addr.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input placeholder={language === 'en' ? 'House / Flat no.' : 'मकान / फ्लैट नं.'} value={house} onChange={(e) => setHouse(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm" />
                  <input placeholder={language === 'en' ? 'Street / Road' : 'गली / सड़क'} value={street} onChange={(e) => setStreet(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm" />
                  <input placeholder={language === 'en' ? 'Area / Locality' : 'क्षेत्र'} value={area} onChange={(e) => setArea(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm" />
                  <input placeholder={language === 'en' ? 'City' : 'शहर'} value={city} onChange={(e) => setCity(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm" />
                  <input placeholder={language === 'en' ? 'State' : 'राज्य'} value={stateName} onChange={(e) => setStateName(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm" />
                  <input placeholder={language === 'en' ? 'PIN code' : 'पिन कोड'} value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="h-11 px-3 rounded-lg border border-black/15 text-sm" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(1)} className="px-5 py-3 rounded-lg border border-black/15 text-sm font-medium cursor-pointer">
                    {t.common.back}
                  </button>
                  <button type="button" onClick={() => validateStep2() && setStep(3)} className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold cursor-pointer">
                    {language === 'en' ? 'Continue to delivery' : 'डिलीवरी चुनें'}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#101010]">
                  {language === 'en' ? 'Step 3: Delivery Options' : 'कदम 3: डिलीवरी विकल्प'}
                </h2>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('standard')}
                    className={`w-full text-left p-4 rounded-xl border flex justify-between items-center cursor-pointer ${
                      deliveryMethod === 'standard' ? 'border-[#101010] bg-[#F3F4F5]' : 'border-black/10'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#101010]">
                        {language === 'en' ? 'Standard Delivery' : 'स्टैंडर्ड डिलीवरी'}
                      </div>
                      <div className="text-xs text-[#52525B]">4–6 business days (configurable estimate)</div>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {baseShipping === 0 ? t.common.free : formatINR(baseShipping)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('express')}
                    className={`w-full text-left p-4 rounded-xl border flex justify-between items-center cursor-pointer ${
                      deliveryMethod === 'express' ? 'border-[#101010] bg-[#F3F4F5]' : 'border-black/10'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#101010]">
                        {language === 'en' ? 'Express Delivery' : 'एक्सप्रेस डिलीवरी'}
                      </div>
                      <div className="text-xs text-[#52525B]">2–3 business days (where serviceable)</div>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatINR(siteConfig.expressShippingFee)}
                    </span>
                  </button>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(2)} className="px-5 py-3 rounded-lg border border-black/15 text-sm font-medium cursor-pointer">
                    {t.common.back}
                  </button>
                  <button type="button" onClick={() => setStep(4)} className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold cursor-pointer">
                    {language === 'en' ? 'Continue to payment' : 'भुगतान पर आगे बढ़ें'}
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-[#101010]">
                  {language === 'en' ? 'Step 4: Payment (Demo Test Mode)' : 'कदम 4: भुगतान (डेमो टेस्ट मोड)'}
                </h2>
                <p className="text-xs text-[#52525B] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#009B95] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {language === 'en'
                      ? 'VIBE never collects or stores raw card numbers directly. Live payments require Razorpay server keys.'
                      : 'VIBE कभी कार्ड नंबर सीधे स्टोर नहीं करता। लाइव भुगतान के लिए सर्वर में Razorpay कुंजी जोड़ें।'}
                  </span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'upi' as const, label: 'UPI (Demo Test)' },
                    { id: 'card' as const, label: 'Credit / Debit Card (Demo Test)' },
                    { id: 'netbanking' as const, label: 'Net Banking (Demo Test)' },
                    ...(siteConfig.codEnabled ? [{ id: 'cod' as const, label: language === 'en' ? 'Cash on Delivery' : 'कैश ऑन डिलीवरी' }] : []),
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`p-4 rounded-xl border text-left text-sm font-medium cursor-pointer ${
                        paymentMethod === m.id ? 'border-[#101010] bg-[#F3F4F5]' : 'border-black/10'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {paymentMethod !== 'cod' && (
                  <label className="flex items-center gap-2 text-xs text-[#52525B] pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateFailure}
                      onChange={(e) => setSimulateFailure(e.target.checked)}
                    />
                    <span>
                      {language === 'en'
                        ? 'Test payment failure recovery (decline this demo transaction)'
                        : 'भुगतान विफलता परीक्षण (इस डेमो भुगतान को अस्वीकार करें)'}
                    </span>
                  </label>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(3)} className="px-5 py-3 rounded-lg border border-black/15 text-sm font-medium cursor-pointer">
                    {t.common.back}
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmOrder}
                    className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold hover:bg-[#202124] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting
                      ? language === 'en' ? 'Processing…' : 'प्रोसेस हो रहा है…'
                      : paymentMethod === 'cod'
                      ? language === 'en' ? `Place COD Order (${formatINR(total)})` : `COD ऑर्डर करें (${formatINR(total)})`
                      : language === 'en' ? `Confirm Demo Order (${formatINR(total)})` : `डेमो ऑर्डर कन्फर्म करें (${formatINR(total)})`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 rounded-2xl bg-[#F3F4F5] border border-black/8 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#101010]">
              {language === 'en' ? 'Items & Total' : 'सामान व कुल राशि'}
            </h2>
            <div className="divide-y divide-black/8 text-sm">
              {items.map((item) => (
                <div key={item.cartKey} className="py-2.5 flex justify-between gap-3">
                  <span className="text-[#202124]">
                    {item.name} × {item.quantity} ({item.colorName})
                  </span>
                  <span className="font-medium tabular-nums shrink-0">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-sm pt-3 border-t border-black/10">
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.subtotal}</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#007A75]">
                  <span>{t.common.discount} ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.shipping}</span>
                <span className="tabular-nums">{shippingFee === 0 ? t.common.free : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>{t.common.tax}</span>
                <span className="tabular-nums">{formatINR(tax)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-black/10">
                <span className="font-semibold text-[#101010]">{t.common.total}</span>
                <span className="text-xl font-bold tabular-nums">{formatINR(total)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
