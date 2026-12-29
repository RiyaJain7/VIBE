import React, { useState } from 'react';
import { Check, Package, Search } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { Language, OrderRecord, OrderStatus } from '../types';

interface TrackOrderPageProps {
  language: Language;
  orders: OrderRecord[];
  onCancelOrder: (orderId: string) => Promise<void>;
  onRequestReturn: (orderId: string) => Promise<void>;
}

const TIMELINE: { status: OrderStatus; en: string; hi: string }[] = [
  { status: 'placed', en: 'Order Placed', hi: 'ऑर्डर दर्ज' },
  { status: 'confirmed', en: 'Payment Confirmed', hi: 'भुगतान पुष्टि' },
  { status: 'processing', en: 'Order Processing', hi: 'प्रोसेसिंग' },
  { status: 'packed', en: 'Packed', hi: 'पैक किया गया' },
  { status: 'shipped', en: 'Shipped', hi: 'शिप्ड' },
  { status: 'out_for_delivery', en: 'Out for Delivery', hi: 'डिलीवरी हेतु निकला' },
  { status: 'delivered', en: 'Delivered', hi: 'डिलीवर' },
];

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({
  language,
  orders,
  onCancelOrder,
  onRequestReturn,
}) => {
  const [orderInput, setOrderInput] = useState('VIBE-DEMO-1042');
  const [contactInput, setContactInput] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id || null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const target = orderInput.trim().toUpperCase();
    const contact = contactInput.trim().toLowerCase();
    const match = orders.find((o) => {
      if (o.orderNumber.toUpperCase() !== target) return false;
      if (!contact) return true;
      return (
        o.customerEmail.toLowerCase() === contact ||
        o.customerPhone.toLowerCase().includes(contact)
      );
    });
    if (!match) {
      setErrorMsg(
        language === 'en'
          ? 'No matching order found. Try VIBE-DEMO-1042 or sign in to view your account orders.'
          : 'कोई मिलता-जुलता ऑर्डर नहीं मिला। VIBE-DEMO-1042 आज़माएँ।'
      );
      setSelectedOrderId(null);
      return;
    }
    setErrorMsg(null);
    setSelectedOrderId(match.id);
  };

  const activeIdx = selectedOrder
    ? TIMELINE.findIndex((t) => t.status === selectedOrder.status)
    : -1;

  return (
    <div className="pt-28 pb-24 max-w-[1160px] mx-auto px-6 lg:px-8 space-y-12">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
          {language === 'en' ? 'Order Tracking' : 'ऑर्डर ट्रैकिंग'}
        </p>
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#101010]">
          {language === 'en' ? 'Track my order.' : 'अपना ऑर्डर ट्रैक करें।'}
        </h1>
        <p className="text-sm text-[#52525B]">
          {language === 'en'
            ? 'Enter your Order ID (try VIBE-DEMO-1042 for simulated demo tracking).'
            : 'अपना ऑर्डर आईडी डालें (डेमो के लिए VIBE-DEMO-1042 आज़माएँ)।'}
        </p>
      </div>

      <form onSubmit={handleLookup} className="grid grid-cols-1 md:grid-cols-12 gap-3 max-w-3xl">
        <input
          type="text"
          value={orderInput}
          onChange={(e) => setOrderInput(e.target.value)}
          placeholder="Order ID (e.g. VIBE-DEMO-1042)"
          className="md:col-span-5 h-11 px-4 rounded-lg border border-black/15 text-sm font-mono uppercase"
        />
        <input
          type="text"
          value={contactInput}
          onChange={(e) => setContactInput(e.target.value)}
          placeholder={language === 'en' ? 'Email or phone (optional for demo)' : 'ईमेल या फ़ोन'}
          className="md:col-span-5 h-11 px-4 rounded-lg border border-black/15 text-sm"
        />
        <button
          type="submit"
          className="md:col-span-2 h-11 rounded-lg bg-[#101010] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>{language === 'en' ? 'Track' : 'खोजें'}</span>
        </button>
      </form>

      {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}

      {orders.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {orders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setSelectedOrderId(o.id);
                setOrderInput(o.orderNumber);
                setErrorMsg(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                selectedOrderId === o.id
                  ? 'bg-[#101010] text-white border-[#101010]'
                  : 'bg-white text-[#202124] border-black/15'
              }`}
            >
              {o.orderNumber}
            </button>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="rounded-2xl border border-black/10 bg-white p-6 lg:p-10 space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-black/10">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#71717A]">
                <Package className="w-4 h-4" aria-hidden="true" />
                <span>{selectedOrder.isDemo ? 'Simulated demo tracking' : 'Account order'}</span>
              </div>
              <h2 className="font-mono text-2xl font-bold text-[#101010]">
                {selectedOrder.orderNumber}
              </h2>
              <p className="text-xs text-[#52525B]">
                {selectedOrder.courierName || 'Courier pending assignment'}
                {selectedOrder.trackingNumber ? ` · ${selectedOrder.trackingNumber}` : ''}
              </p>
            </div>
            <div className="text-right">
              <span className="block text-xs text-[#71717A]">
                {language === 'en' ? 'Current Status' : 'वर्तमान स्थिति'}
              </span>
              <span className="text-sm font-bold text-[#007A75] uppercase">
                {selectedOrder.status.replace(/_/g, ' ')}
              </span>
              <div className="text-lg font-bold text-[#101010] tabular-nums mt-1">
                {formatINR(selectedOrder.total)}
              </div>
            </div>
          </div>

          {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'return_requested' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {TIMELINE.map((stage, i) => {
                const completed = activeIdx >= i;
                return (
                  <div key={stage.status} className="space-y-2">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                        completed
                          ? 'bg-[#00D9D0] text-[#101010]'
                          : 'bg-[#F3F4F5] text-[#71717A] border border-black/10'
                      }`}
                    >
                      {completed ? <Check className="w-4 h-4" aria-hidden="true" /> : i + 1}
                    </div>
                    <div
                      className={`text-xs font-medium leading-tight ${
                        completed ? 'text-[#101010]' : 'text-[#71717A]'
                      }`}
                    >
                      {language === 'en' ? stage.en : stage.hi}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-black/10 text-sm">
            <div>
              <h3 className="text-xs font-semibold text-[#71717A] mb-2">
                {language === 'en' ? 'Items' : 'ऑर्डर सामान'}
              </h3>
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between py-1">
                  <span>{item.name} × {item.quantity} ({item.colorName})</span>
                  <span className="tabular-nums font-medium">{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[#71717A] mb-2">
                {language === 'en' ? 'Shipping Address' : 'शिपिंग पता'}
              </h3>
              <p className="text-[#3F3F46]">
                {selectedOrder.customerName} — {selectedOrder.address.house}, {selectedOrder.address.street},{' '}
                {selectedOrder.address.city}, {selectedOrder.address.state} {selectedOrder.address.pinCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {['placed', 'confirmed', 'processing'].includes(selectedOrder.status) && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onCancelOrder(selectedOrder.id);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
              >
                {language === 'en' ? 'Cancel Order' : 'ऑर्डर रद्द करें'}
              </button>
            )}
            {selectedOrder.status === 'delivered' && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onRequestReturn(selectedOrder.id);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="px-4 py-2 rounded-lg border border-black/20 text-[#101010] text-xs font-semibold hover:bg-[#F3F4F5] cursor-pointer"
              >
                {language === 'en' ? 'Request Return / Replacement' : 'रिटर्न / रिप्लेसमेंट अनुरोध'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
