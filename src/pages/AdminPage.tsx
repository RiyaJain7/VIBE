import React, { useMemo, useState } from 'react';
import { Database, Lock, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '../data/catalog';
import {
  Coupon,
  Language,
  OrderRecord,
  OrderStatus,
  Product,
  SiteConfig,
  SupportTicket,
} from '../types';

interface AdminPageProps {
  language: Language;
  isAdmin: boolean;
  isSignedIn: boolean;
  products: Product[];
  orders: OrderRecord[];
  coupons: Coupon[];
  tickets: SupportTicket[];
  siteConfig: SiteConfig;
  onSignIn: () => Promise<void>;
  onSeedDatabase: () => Promise<void>;
  onUpdateProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, courier?: string, tracking?: string) => Promise<void>;
  onSaveCoupon: (coupon: Coupon) => Promise<void>;
  onDeleteCoupon: (code: string) => Promise<void>;
  onUpdateTicketStatus: (ticketId: string, status: SupportTicket['status']) => Promise<void>;
  onSaveSiteConfig: (cfg: SiteConfig) => Promise<void>;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  language,
  isAdmin,
  isSignedIn,
  products,
  orders,
  coupons,
  tickets,
  siteConfig,
  onSignIn,
  onSeedDatabase,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSaveCoupon,
  onDeleteCoupon,
  onUpdateTicketStatus,
  onSaveSiteConfig,
}) => {
  const [tab, setTab] = useState<'analytics' | 'products' | 'orders' | 'coupons' | 'tickets' | 'site'>('analytics');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPercent, setNewCouponPercent] = useState(15);
  const [newCouponExpiry, setNewCouponExpiry] = useState('2027-12-31');
  const [cfgDraft, setCfgDraft] = useState<SiteConfig>(siteConfig);
  const [busy, setBusy] = useState(false);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalSales = validOrders.reduce((s, o) => s + o.total, 0);
    const pending = orders.filter((o) => ['placed', 'confirmed', 'processing', 'packed'].includes(o.status)).length;
    const cancelled = orders.filter((o) => o.status === 'cancelled').length;
    const aov = validOrders.length > 0 ? totalSales / validOrders.length : 0;

    const revByProduct: Record<string, number> = {};
    validOrders.forEach((o) =>
      o.items.forEach((item) => {
        revByProduct[item.name] = (revByProduct[item.name] || 0) + item.unitPrice * item.quantity;
      })
    );
    const maxRev = Math.max(1, ...Object.values(revByProduct));

    return { totalSales, totalOrders: orders.length, aov, pending, cancelled, revByProduct, maxRev };
  }, [orders]);

  if (!isAdmin) {
    return (
      <div className="pt-32 pb-24 max-w-lg mx-auto px-6 text-center space-y-5">
        <div className="w-12 h-12 rounded-full bg-[#F3F4F5] mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6 text-[#101010]" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#101010]">
          {language === 'en' ? 'Administrator Access Required' : 'एडमिन अनुमति आवश्यक'}
        </h1>
        <p className="text-sm text-[#52525B]">
          {isSignedIn
            ? 'Your signed-in account does not have administrator privileges in Firestore security rules.'
            : 'Sign in with the verified store administrator Google account to manage products, pricing, orders, coupons, tickets, and site settings.'}
        </p>
        {!isSignedIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 rounded-lg bg-[#101010] text-white text-sm font-semibold cursor-pointer"
          >
            Sign in with Google
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 max-w-[1280px] mx-auto px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/10">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-[#009B95] uppercase">
            VIBE Store Operations
          </p>
          <h1 className="font-display text-3xl font-bold text-[#101010]">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onSeedDatabase();
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-black/15 text-xs font-semibold hover:bg-[#F3F4F5] cursor-pointer"
        >
          <Database className="w-4 h-4" aria-hidden="true" />
          <span>Sync Default Catalogue to Firestore</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#F3F4F5] rounded-xl overflow-x-auto">
        {(
          [
            { id: 'analytics', label: 'Analytics' },
            { id: 'products', label: `Products (${products.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'coupons', label: `Coupons (${coupons.length})` },
            { id: 'tickets', label: `Tickets (${tickets.length})` },
            { id: 'site', label: 'Site Settings' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === item.id ? 'bg-white text-[#101010] shadow-xs' : 'text-[#52525B] hover:text-[#101010]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Sales', value: formatINR(metrics.totalSales) },
              { label: 'Total Orders', value: String(metrics.totalOrders) },
              { label: 'Avg. Order Value', value: formatINR(metrics.aov) },
              { label: 'Pending Orders', value: String(metrics.pending) },
              { label: 'Cancelled Orders', value: String(metrics.cancelled) },
            ].map((k) => (
              <div key={k.label} className="p-5 rounded-2xl border border-black/10 bg-white space-y-1">
                <span className="text-xs text-[#71717A]">{k.label}</span>
                <div className="font-display text-2xl font-bold text-[#101010] tabular-nums">
                  {k.value}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl border border-black/10 bg-white space-y-4">
            <h2 className="font-display text-lg font-bold">Revenue by Product</h2>
            {Object.keys(metrics.revByProduct).length === 0 ? (
              <p className="text-sm text-[#71717A]">No sales data yet.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(metrics.revByProduct).map(([name, val]) => (
                  <div key={name} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span>{name}</span>
                      <span className="tabular-nums">{formatINR(val)}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F3F4F5] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#009B95]"
                        style={{ width: `${Math.round((val / metrics.maxRev) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          {products.map((p) => (
            <div key={p.id} className="p-5 rounded-2xl border border-black/10 bg-white grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-4">
                <div className="font-display text-lg font-bold text-[#101010]">{p.name}</div>
                <div className="text-xs text-[#71717A]">{p.category} · ID: {p.id}</div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] text-[#71717A] mb-1">Price (INR)</label>
                <input
                  type="number"
                  min={0}
                  defaultValue={p.basePrice}
                  onBlur={(e) => {
                    const nextPrice = Math.max(0, Number(e.target.value) || 0);
                    if (nextPrice !== p.basePrice) onUpdateProduct({ ...p, basePrice: nextPrice });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-black/15 text-sm tabular-nums"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] text-[#71717A] mb-1">Stock</label>
                <input
                  type="number"
                  min={0}
                  defaultValue={p.stock}
                  onBlur={(e) => {
                    const nextStock = Math.max(0, Number(e.target.value) || 0);
                    if (nextStock !== p.stock) onUpdateProduct({ ...p, stock: nextStock });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-black/15 text-sm tabular-nums"
                />
              </div>
              <div className="md:col-span-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onUpdateProduct({ ...p, active: !p.active })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    p.active ? 'bg-[#EAFBFA] text-[#007A75]' : 'bg-[#F3F4F5] text-[#71717A]'
                  }`}
                >
                  {p.active ? 'Active' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProduct(p.id)}
                  aria-label={`Delete ${p.name}`}
                  className="p-2 text-[#71717A] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-[#52525B]">No orders recorded yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="p-5 rounded-2xl border border-black/10 bg-white flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono font-bold text-sm">{o.orderNumber}</div>
                  <div className="text-xs text-[#52525B]">
                    {o.customerName} ({o.customerEmail}) · {o.paymentStatus} ·{' '}
                    <strong className="tabular-nums">{formatINR(o.total)}</strong>
                  </div>
                </div>
                <select
                  aria-label={`Order status for ${o.orderNumber}`}
                  value={o.status}
                  onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                  className="h-9 px-3 rounded-lg border border-black/15 text-xs bg-white font-medium"
                >
                  {['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'return_requested'].map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const clean = newCouponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
              if (clean.length < 3) return;
              await onSaveCoupon({
                code: clean,
                discountPercent: Math.min(80, Math.max(1, newCouponPercent)),
                active: true,
                expiresAt: newCouponExpiry,
              });
              setNewCouponCode('');
            }}
            className="p-5 rounded-2xl border border-black/10 bg-[#F3F4F5] grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input placeholder="Code (e.g. VIBE20)" value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())} className="h-10 px-3 rounded-lg border border-black/15 bg-white text-sm font-mono uppercase" />
            <input type="number" min={1} max={80} value={newCouponPercent} onChange={(e) => setNewCouponPercent(Number(e.target.value))} className="h-10 px-3 rounded-lg border border-black/15 bg-white text-sm tabular-nums" />
            <input type="date" value={newCouponExpiry} onChange={(e) => setNewCouponExpiry(e.target.value)} className="h-10 px-3 rounded-lg border border-black/15 bg-white text-sm" />
            <button type="submit" className="h-10 rounded-lg bg-[#101010] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save Coupon</span>
            </button>
          </form>

          <div className="divide-y divide-black/10 border border-black/10 rounded-2xl bg-white">
            {coupons.map((c) => (
              <div key={c.code} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <span className="font-mono font-bold">{c.code}</span>
                  <span className="text-xs text-[#71717A] ml-2">
                    {c.discountPercent}% off · expires {c.expiresAt}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSaveCoupon({ ...c, active: !c.active })}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      c.active ? 'bg-[#EAFBFA] text-[#007A75]' : 'bg-[#F3F4F5] text-[#71717A]'
                    }`}
                  >
                    {c.active ? 'Active' : 'Disabled'}
                  </button>
                  <button type="button" onClick={() => onDeleteCoupon(c.code)} aria-label={`Delete ${c.code}`} className="p-1.5 text-[#71717A] hover:text-red-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <p className="text-sm text-[#52525B]">No support requests yet.</p>
          ) : (
            tickets.map((tk) => (
              <div key={tk.id} className="p-5 rounded-2xl border border-black/10 bg-white space-y-2">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <strong className="text-sm">{tk.name}</strong>
                    <span className="text-xs text-[#71717A] ml-2">{tk.email} · {tk.topic}</span>
                  </div>
                  <select
                    value={tk.status}
                    onChange={(e) => onUpdateTicketStatus(tk.id, e.target.value as SupportTicket['status'])}
                    className="h-8 px-2.5 rounded-lg border border-black/15 text-xs bg-white"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <p className="text-sm text-[#3F3F46]">{tk.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'site' && (
        <div className="max-w-2xl p-6 rounded-2xl border border-black/10 bg-white space-y-4">
          <h2 className="font-display text-lg font-bold">Storefront Banner & Checkout Rules</h2>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={cfgDraft.bannerEnabled}
              onChange={(e) => setCfgDraft({ ...cfgDraft, bannerEnabled: e.target.checked })}
            />
            <span>Show top announcement banner</span>
          </label>
          <input
            value={cfgDraft.bannerTextEn}
            onChange={(e) => setCfgDraft({ ...cfgDraft, bannerTextEn: e.target.value })}
            placeholder="Banner text (English)"
            className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm"
          />
          <input
            value={cfgDraft.bannerTextHi}
            onChange={(e) => setCfgDraft({ ...cfgDraft, bannerTextHi: e.target.value })}
            placeholder="Banner text (Hindi)"
            className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#71717A] mb-1">Free Shipping Threshold (₹)</label>
              <input
                type="number"
                value={cfgDraft.freeShippingThreshold}
                onChange={(e) => setCfgDraft({ ...cfgDraft, freeShippingThreshold: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#71717A] mb-1">Express Shipping Fee (₹)</label>
              <input
                type="number"
                value={cfgDraft.expressShippingFee}
                onChange={(e) => setCfgDraft({ ...cfgDraft, expressShippingFee: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-lg border border-black/15 text-sm tabular-nums"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={cfgDraft.codEnabled}
              onChange={(e) => setCfgDraft({ ...cfgDraft, codEnabled: e.target.checked })}
            />
            <span>Enable Cash on Delivery (COD)</span>
          </label>
          <button
            type="button"
            onClick={() => onSaveSiteConfig(cfgDraft)}
            className="px-5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-semibold cursor-pointer"
          >
            Save Storefront Settings
          </button>
        </div>
      )}
    </div>
  );
};
