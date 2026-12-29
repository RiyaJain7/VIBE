import React, { useState } from 'react';
import { Heart, LogOut, Plus, Trash2, User } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { TRANSLATIONS } from '../data/translations';
import {
  Address,
  Language,
  OrderRecord,
  PageRoute,
  Product,
  UserProfile,
} from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface AccountPageProps {
  language: Language;
  mode: 'account' | 'wishlist';
  profile: UserProfile | null;
  isAdmin: boolean;
  products: Product[];
  wishlistIds: string[];
  orders: OrderRecord[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (next: Partial<UserProfile>) => Promise<void>;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (slug: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  language,
  mode,
  profile,
  isAdmin,
  products,
  wishlistIds,
  orders,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onToggleWishlist,
  onSelectProduct,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const [phoneInput, setPhoneInput] = useState(profile?.phone || '');
  const [nameInput, setNameInput] = useState(profile?.displayName || '');
  const [addrLabel, setAddrLabel] = useState('Home');
  const [house, setHouse] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [saving, setSaving] = useState(false);

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (mode === 'wishlist') {
    return (
      <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8 space-y-10">
        <div className="space-y-2 pb-6 border-b border-black/10">
          <h1 className="font-display text-3xl font-bold text-[#101010]">
            {t.nav.wishlist} ({wishlistedProducts.length})
          </h1>
          <p className="text-sm text-[#52525B]">
            {profile
              ? language === 'en' ? 'Synced to your VIBE account.' : 'आपके खाते में सुरक्षित।'
              : language === 'en' ? 'Sign in to sync your wishlist across devices.' : 'विशलिस्ट सिंक करने के लिए साइन इन करें।'}
          </p>
        </div>

        {wishlistedProducts.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <Heart className="w-10 h-10 text-[#C5C9CE] mx-auto" aria-hidden="true" />
            <p className="text-sm text-[#52525B]">
              {language === 'en' ? 'No saved earbuds yet.' : 'अभी कोई प्रोडक्ट सेव नहीं है।'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-medium cursor-pointer"
            >
              {t.nav.products}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {wishlistedProducts.map((p) => (
              <article key={p.id} className="rounded-2xl border border-black/10 overflow-hidden bg-white">
                <button type="button" onClick={() => onSelectProduct(p.slug)} className="block w-full cursor-pointer">
                  <ProductVisual imageUrl={p.imageUrl} alt={p.name} darkBackdrop={p.darkBackdrop} aspectClass="aspect-[4/3]" />
                </button>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">{p.name}</h2>
                    <button type="button" onClick={() => onToggleWishlist(p.id)} aria-label="Remove" className="p-1.5 text-[#71717A] hover:text-red-600 cursor-pointer">
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold tabular-nums">{formatINR(p.basePrice)}</span>
                    <button type="button" onClick={() => onSelectProduct(p.slug)} className="px-3.5 py-2 rounded-lg bg-[#101010] text-white text-xs font-semibold cursor-pointer">
                      {t.featured.viewDetails}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 max-w-[1160px] mx-auto px-6 lg:px-8 space-y-10">
      {!profile ? (
        <div className="max-w-lg mx-auto rounded-2xl border border-black/10 p-8 lg:p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#F3F4F5] mx-auto flex items-center justify-center">
            <User className="w-6 h-6 text-[#101010]" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#101010]">
            {language === 'en' ? 'Your VIBE Account' : 'आपका VIBE खाता'}
          </h1>
          <p className="text-sm text-[#52525B] leading-relaxed">
            {language === 'en'
              ? 'Sign in with Google to save addresses, sync your wishlist, submit reviews, and view your order history. Guest browsing and demo checkout remain open without signing in.'
              : 'पते सेव करने, विशलिस्ट सिंक करने और ऑर्डर देखने के लिए Google से साइन इन करें।'}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="w-full py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold hover:bg-[#202124] cursor-pointer"
          >
            {t.common.signInGoogle}
          </button>
          <p className="text-xs text-[#71717A]">
            {language === 'en'
              ? 'Note: Google Sign-In is enabled by default. Email/password login can be enabled separately in your Firebase Console.'
              : 'Google साइन-इन डिफ़ॉल्ट रूप से चालू है। ईमेल/पासवर्ड लॉगिन Firebase Console से अलग से चालू किया जा सकता है।'}
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/10">
            <div>
              <h1 className="font-display text-3xl font-bold text-[#101010]">
                {profile.displayName}
              </h1>
              <p className="text-sm text-[#52525B]">
                {profile.email} {isAdmin ? '· Administrator' : ''}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-2 rounded-lg bg-[#00D9D0] text-[#101010] text-xs font-semibold cursor-pointer"
                >
                  {t.nav.admin}
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-black/15 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.common.signOut}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 rounded-2xl border border-black/10 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">
                {language === 'en' ? 'Profile Details' : 'प्रोफ़ाइल जानकारी'}
              </h2>
              <input
                type="text"
                value={nameInput || profile.displayName}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={language === 'en' ? 'Display name' : 'नाम'}
                className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm"
              />
              <input
                type="tel"
                value={phoneInput || profile.phone}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder={language === 'en' ? 'Phone number' : 'फ़ोन नंबर'}
                className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm"
              />
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  try {
                    await onSaveProfile({
                      displayName: (nameInput || profile.displayName).trim(),
                      phone: (phoneInput || profile.phone).trim(),
                    });
                  } finally {
                    setSaving(false);
                  }
                }}
                className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-xs font-semibold cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-black/10 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">
                {language === 'en' ? 'Saved Addresses' : 'सेव किए गए पते'}
              </h2>
              <div className="space-y-2">
                {profile.addresses.map((addr) => (
                  <div key={addr.id} className="p-3 rounded-xl bg-[#F3F4F5] flex justify-between gap-3 text-xs">
                    <div>
                      <strong className="text-[#101010]">{addr.label}</strong>
                      <p className="text-[#52525B]">{addr.house}, {addr.street}, {addr.city}, {addr.state} {addr.pinCode}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveProfile({
                          addresses: profile.addresses.filter((a) => a.id !== addr.id),
                        })
                      }
                      aria-label="Delete address"
                      className="text-[#71717A] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
              {profile.addresses.length < 5 && (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <input placeholder="Label" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} className="h-9 px-2.5 rounded-lg border border-black/15 text-xs" />
                  <input placeholder="House" value={house} onChange={(e) => setHouse(e.target.value)} className="h-9 px-2.5 rounded-lg border border-black/15 text-xs" />
                  <input placeholder="Street" value={street} onChange={(e) => setStreet(e.target.value)} className="h-9 px-2.5 rounded-lg border border-black/15 text-xs" />
                  <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="h-9 px-2.5 rounded-lg border border-black/15 text-xs" />
                  <input placeholder="State" value={stateName} onChange={(e) => setStateName(e.target.value)} className="h-9 px-2.5 rounded-lg border border-black/15 text-xs" />
                  <input placeholder="PIN" value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="h-9 px-2.5 rounded-lg border border-black/15 text-xs" />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!house || !street || !city || !pinCode) return;
                      const newAddr: Address = {
                        id: `addr-${Date.now()}`,
                        label: addrLabel || 'Address',
                        house,
                        street,
                        area: '',
                        city,
                        state: stateName || 'India',
                        pinCode,
                        country: 'India',
                      };
                      await onSaveProfile({ addresses: [...profile.addresses, newAddr] });
                      setHouse(''); setStreet(''); setCity(''); setStateName(''); setPinCode('');
                    }}
                    className="col-span-2 h-9 rounded-lg border border-black/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{language === 'en' ? 'Add address' : 'पता जोड़ें'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">
              {language === 'en' ? 'Order History' : 'ऑर्डर इतिहास'}
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#52525B]">
                {language === 'en' ? 'No orders placed yet.' : 'अभी कोई ऑर्डर नहीं है।'}
              </p>
            ) : (
              <div className="divide-y divide-black/10 border border-black/10 rounded-2xl overflow-hidden bg-white">
                {orders.map((o) => (
                  <div key={o.id} className="p-5 flex flex-wrap items-center justify-between gap-4 text-sm">
                    <div>
                      <div className="font-mono font-semibold text-[#101010]">{o.orderNumber}</div>
                      <div className="text-xs text-[#71717A]">{o.items.length} item(s) · {o.status.replace(/_/g, ' ')}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold tabular-nums">{formatINR(o.total)}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate('track-order')}
                        className="text-xs font-semibold text-[#007A75] hover:underline cursor-pointer"
                      >
                        {t.nav.trackOrder}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
