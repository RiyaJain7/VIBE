import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  COLOR_OPTIONS,
  DEFAULT_COUPONS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONFIG,
  DEMO_REVIEWS,
  DEMO_TRACKING_ORDERS,
  FEATURE_UPGRADES,
} from './data/catalog';
import {
  CartItem,
  ColorId,
  Coupon,
  Language,
  OrderRecord,
  OrderStatus,
  PageRoute,
  Product,
  ReviewItem,
  SiteConfig,
  SupportTicket,
  UserProfile,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { VibeHearPage } from './pages/VibeHearPage';
import { ComparePage } from './pages/ComparePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AccountPage } from './pages/AccountPage';
import { SupportPage } from './pages/SupportPage';
import { InfoPage } from './pages/InfoPage';
import { AdminPage } from './pages/AdminPage';

const LS_CART = 'vibe_cart_v1';
const LS_LANG = 'vibe_lang_v1';
const LS_WISHLIST = 'vibe_wishlist_v1';
const LS_DEMO_ORDERS = 'vibe_demo_orders_v1';

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedSlug, setSelectedSlug] = useState<string>('vibe-hear');
  const [language, setLanguage] = useState<Language>(() => readLS<Language>(LS_LANG, 'en'));
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [coupons, setCoupons] = useState<Coupon[]>(DEFAULT_COUPONS);
  const [reviews, setReviews] = useState<ReviewItem[]>(DEMO_REVIEWS);
  const [orders, setOrders] = useState<OrderRecord[]>(() => [
    ...readLS<OrderRecord[]>(LS_DEMO_ORDERS, []),
    ...DEMO_TRACKING_ORDERS,
  ]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => readLS<CartItem[]>(LS_CART, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readLS<string[]>(LS_WISHLIST, []));
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  // Persist local guest preferences
  useEffect(() => {
    localStorage.setItem(LS_CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(LS_LANG, JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(LS_WISHLIST, JSON.stringify(wishlistIds));
    }
  }, [wishlistIds, user]);

  // Initial Firestore connectivity probe
  useEffect(() => {
    void testConnection();
  }, []);

  // Public catalogue hydration (one-time bounded reads with default fallback)
  const loadPublicData = useCallback(async () => {
    try {
      const prodSnap = await getDocs(
        query(collection(db, 'products'), where('active', '==', true), limit(50))
      );
      if (!prodSnap.empty) {
        const remoteMap = new Map<string, Partial<Product>>();
        prodSnap.forEach((d) => remoteMap.set(d.id, d.data() as Partial<Product>));
        setProducts((prev) =>
          prev.map((base) => {
            const remote = remoteMap.get(base.id);
            if (!remote) return base;
            return {
              ...base,
              ...remote,
              basePrice: typeof remote.basePrice === 'number' ? remote.basePrice : base.basePrice,
              stock: typeof remote.stock === 'number' ? remote.stock : base.stock,
              active: typeof remote.active === 'boolean' ? remote.active : base.active,
            };
          })
        );
      }
    } catch {
      // Keep default illustrative catalog when unseeded or offline
    }

    try {
      const cfgSnap = await getDoc(doc(db, 'siteConfig', 'global'));
      if (cfgSnap.exists()) {
        const data = cfgSnap.data() as Partial<SiteConfig>;
        setSiteConfig((prev) => ({ ...prev, ...data }));
      }
    } catch {
      // Keep default site config
    }

    try {
      const revSnap = await getDocs(
        query(
          collection(db, 'reviews'),
          where('productId', 'in', ['vibe-one', 'vibe-hear', 'vibe-pro']),
          limit(50)
        )
      );
      if (!revSnap.empty) {
        const remoteReviews: ReviewItem[] = [];
        revSnap.forEach((d) => {
          const data = d.data();
          remoteReviews.push({
            id: d.id,
            productId: String(data.productId || ''),
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || 'Customer'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            isDemo: Boolean(data.isDemo),
            createdAtIso: toIso(data.createdAt),
          });
        });
        setReviews([...remoteReviews, ...DEMO_REVIEWS]);
      }
    } catch {
      // Keep demo reviews
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  // Auth listener & user/admin data loader
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setIsAdmin(false);
        setProfile(null);
        setOrders([...readLS<OrderRecord[]>(LS_DEMO_ORDERS, []), ...DEMO_TRACKING_ORDERS]);
        setTickets([]);
        setWishlistIds(readLS<string[]>(LS_WISHLIST, []));
        return;
      }

      const verifiedEmail = fbUser.emailVerified ? fbUser.email : null;
      let adminFlag = verifiedEmail === ADMIN_EMAIL;
      if (!adminFlag) {
        try {
          const admSnap = await getDoc(doc(db, 'admins', fbUser.uid));
          adminFlag = admSnap.exists();
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);

      // Load or bootstrap user profile
      try {
        const uRef = doc(db, 'users', fbUser.uid);
        const uSnap = await getDoc(uRef);
        if (uSnap.exists()) {
          const d = uSnap.data();
          setProfile({
            uid: fbUser.uid,
            displayName: String(d.displayName || fbUser.displayName || 'VIBE Customer'),
            email: String(d.email || fbUser.email || ''),
            phone: String(d.phone || ''),
            language: d.language === 'hi' ? 'hi' : 'en',
            addresses: Array.isArray(d.addresses) ? d.addresses : [],
          });
        } else {
          const nextProfile: UserProfile = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'VIBE Customer',
            email: fbUser.email || '',
            phone: '',
            language: readLS<Language>(LS_LANG, 'en'),
            addresses: [],
          };
          if (fbUser.emailVerified) {
            await setDoc(uRef, {
              uid: fbUser.uid,
              displayName: nextProfile.displayName.slice(0, 120),
              email: nextProfile.email.slice(0, 200),
              phone: '',
              language: nextProfile.language,
              addresses: [],
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          setProfile(nextProfile);
        }
      } catch {
        setProfile({
          uid: fbUser.uid,
          displayName: fbUser.displayName || 'VIBE Customer',
          email: fbUser.email || '',
          phone: '',
          language: readLS<Language>(LS_LANG, 'en'),
          addresses: [],
        });
      }

      // Load wishlist
      try {
        const wlSnap = await getDocs(query(collection(db, 'users', fbUser.uid, 'wishlist'), limit(50)));
        const ids: string[] = [];
        wlSnap.forEach((d) => ids.push(d.id));
        setWishlistIds(ids);
      } catch {
        // Keep local fallback
      }

      // Load orders (admin loads all, customer loads own)
      try {
        const ordQuery = adminFlag
          ? query(collection(db, 'orders'), limit(100))
          : query(collection(db, 'orders'), where('ownerId', '==', fbUser.uid), limit(50));
        const ordSnap = await getDocs(ordQuery);
        const remoteOrders: OrderRecord[] = [];
        ordSnap.forEach((d) => {
          const data = d.data();
          remoteOrders.push({
            id: d.id,
            orderNumber: String(data.orderNumber || d.id),
            ownerId: String(data.ownerId || ''),
            customerName: String(data.customerName || ''),
            customerEmail: String(data.customerEmail || ''),
            customerPhone: String(data.customerPhone || ''),
            status: (data.status as OrderStatus) || 'placed',
            paymentMethod: data.paymentMethod || 'upi',
            paymentStatus: data.paymentStatus || 'demo_paid',
            subtotal: Number(data.subtotal || 0),
            discount: Number(data.discount || 0),
            shippingFee: Number(data.shippingFee || 0),
            tax: Number(data.tax || 0),
            total: Number(data.total || 0),
            couponCode: data.couponCode ? String(data.couponCode) : undefined,
            deliveryMethod: data.deliveryMethod === 'express' ? 'express' : 'standard',
            address: data.address || { house: '', street: '', area: '', city: '', state: '', pinCode: '', country: 'India' },
            items: Array.isArray(data.items) ? data.items : [],
            courierName: data.courierName ? String(data.courierName) : undefined,
            trackingNumber: data.trackingNumber ? String(data.trackingNumber) : undefined,
            isDemo: Boolean(data.isDemo),
            createdAtIso: toIso(data.createdAt),
            updatedAtIso: toIso(data.updatedAt),
          });
        });
        const localGuest = readLS<OrderRecord[]>(LS_DEMO_ORDERS, []);
        setOrders([...remoteOrders, ...localGuest, ...DEMO_TRACKING_ORDERS]);
      } catch {
        setOrders([...readLS<OrderRecord[]>(LS_DEMO_ORDERS, []), ...DEMO_TRACKING_ORDERS]);
      }

      if (adminFlag) {
        try {
          const allProdSnap = await getDocs(query(collection(db, 'products'), limit(50)));
          if (!allProdSnap.empty) {
            const remoteMap = new Map<string, Partial<Product>>();
            allProdSnap.forEach((d) => remoteMap.set(d.id, d.data() as Partial<Product>));
            setProducts((prev) =>
              prev.map((base) => {
                const remote = remoteMap.get(base.id);
                return remote ? { ...base, ...remote } : base;
              })
            );
          }
        } catch {
          // ignore
        }
        try {
          const coupSnap = await getDocs(query(collection(db, 'coupons'), limit(50)));
          if (!coupSnap.empty) {
            const list: Coupon[] = [];
            coupSnap.forEach((d) => {
              const data = d.data();
              list.push({
                code: String(data.code || d.id),
                discountPercent: Number(data.discountPercent || 10),
                active: Boolean(data.active),
                expiresAt: String(data.expiresAt || '2027-12-31'),
              });
            });
            setCoupons(list);
          }
        } catch {
          // ignore
        }
        try {
          const tkSnap = await getDocs(query(collection(db, 'supportTickets'), limit(50)));
          const list: SupportTicket[] = [];
          tkSnap.forEach((d) => {
            const data = d.data();
            list.push({
              id: d.id,
              ownerId: String(data.ownerId || ''),
              name: String(data.name || ''),
              email: String(data.email || ''),
              topic: data.topic || 'other',
              orderNumber: data.orderNumber ? String(data.orderNumber) : undefined,
              message: String(data.message || ''),
              status: data.status || 'open',
              createdAtIso: toIso(data.createdAt),
            });
          });
          setTickets(list);
        } catch {
          // ignore
        }
      }
    });
    return unsub;
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectProduct = useCallback((slug: string) => {
    setSelectedSlug(slug);
    setRoute('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (product: Product, colorId: ColorId, upgradeIds: string[]) => {
      const color = COLOR_OPTIONS.find((c) => c.id === colorId) || COLOR_OPTIONS[0];
      const upgrades = FEATURE_UPGRADES.filter(
        (u) => upgradeIds.includes(u.id) && u.compatibleModels.includes(product.id) && u.price > 0
      );
      const unitUpgradeTotal = upgrades.reduce((s, u) => s + u.price, 0);
      const cartKey = `${product.id}__${color.id}__${upgrades.map((u) => u.id).sort().join(',')}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.cartKey === cartKey);
        if (existing) {
          return prev.map((i) =>
            i.cartKey === cartKey ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
            darkBackdrop: product.darkBackdrop,
            colorId: color.id,
            colorName: language === 'en' ? color.name : color.nameHi,
            selectedUpgradeIds: upgrades.map((u) => u.id),
            selectedUpgradeNames: upgrades.map((u) => (language === 'en' ? u.name : u.nameHi)),
            unitBasePrice: product.basePrice,
            unitUpgradeTotal,
            unitPrice: product.basePrice + unitUpgradeTotal,
            quantity: 1,
          },
        ];
      });
      showToast(language === 'en' ? `${product.name} added to cart` : `${product.name} कार्ट में जोड़ा गया`);
      setCartDrawerOpen(true);
    },
    [language, showToast]
  );

  const handleToggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      if (user && user.emailVerified) {
        const path = `users/${user.uid}/wishlist/${productId}`;
        try {
          if (exists) {
            await deleteDoc(doc(db, 'users', user.uid, 'wishlist', productId));
          } else {
            const p = products.find((x) => x.id === productId);
            await setDoc(doc(db, 'users', user.uid, 'wishlist', productId), {
              productId,
              colorId: p?.defaultColorId || 'midnight-black',
              ownerId: user.uid,
              addedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, exists ? OperationType.DELETE : OperationType.CREATE, path);
        }
      }
      showToast(
        exists
          ? language === 'en' ? 'Removed from wishlist' : 'विशलिस्ट से हटाया गया'
          : language === 'en' ? 'Saved to wishlist' : 'विशलिस्ट में सेव किया गया'
      );
    },
    [wishlistIds, user, products, language, showToast]
  );

  const handleApplyCoupon = useCallback(
    async (code: string): Promise<{ ok: boolean; message: string }> => {
      const clean = code.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const localMatch = coupons.find((c) => c.code === clean && c.active);
      if (localMatch) {
        setAppliedCoupon(localMatch);
        return {
          ok: true,
          message:
            language === 'en'
              ? `Coupon ${localMatch.code} applied (${localMatch.discountPercent}% off).`
              : `कूपन ${localMatch.code} लागू (${localMatch.discountPercent}% छूट)।`,
        };
      }
      try {
        const snap = await getDoc(doc(db, 'coupons', clean));
        if (snap.exists() && snap.data().active === true) {
          const found: Coupon = {
            code: String(snap.data().code),
            discountPercent: Number(snap.data().discountPercent),
            active: true,
            expiresAt: String(snap.data().expiresAt),
          };
          setAppliedCoupon(found);
          return {
            ok: true,
            message: `Coupon ${found.code} applied (${found.discountPercent}% off).`,
          };
        }
      } catch {
        // invalid or denied
      }
      return {
        ok: false,
        message: language === 'en' ? 'Coupon code is invalid or expired.' : 'कूपन कोड अमान्य है।',
      };
    },
    [coupons, language]
  );

  const handlePlaceOrder = useCallback(
    async (draft: Omit<OrderRecord, 'id' | 'orderNumber' | 'createdAtIso' | 'updatedAtIso'>) => {
      const orderNumber = `VIBE-${Math.floor(100000 + Math.random() * 899999)}`;
      const id = `ord-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const record: OrderRecord = {
        ...draft,
        id,
        orderNumber,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'orders', id), {
            orderNumber,
            ownerId: user.uid,
            customerName: draft.customerName.slice(0, 120),
            customerEmail: draft.customerEmail.slice(0, 200),
            customerPhone: draft.customerPhone.slice(0, 24),
            status: 'placed',
            paymentMethod: draft.paymentMethod,
            paymentStatus: draft.paymentMethod === 'cod' ? 'pending_cod' : 'demo_paid',
            subtotal: draft.subtotal,
            discount: draft.discount,
            shippingFee: draft.shippingFee,
            tax: draft.tax,
            total: draft.total,
            ...(draft.couponCode ? { couponCode: draft.couponCode.slice(0, 32) } : {}),
            deliveryMethod: draft.deliveryMethod,
            address: draft.address,
            items: draft.items.slice(0, 20),
            isDemo: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
        }
      } else {
        const nextLocal = [record, ...readLS<OrderRecord[]>(LS_DEMO_ORDERS, [])];
        localStorage.setItem(LS_DEMO_ORDERS, JSON.stringify(nextLocal));
      }

      setOrders((prev) => [record, ...prev]);
      setCart([]);
      setAppliedCoupon(null);
      return record;
    },
    [user]
  );

  const handleCancelOrder = useCallback(
    async (orderId: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
      if (user && !orderId.startsWith('demo-')) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: 'cancelled',
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Local demo order only
        }
      }
      showToast(language === 'en' ? 'Order cancelled' : 'ऑर्डर रद्द किया गया');
    },
    [user, language, showToast]
  );

  const handleRequestReturn = useCallback(
    async (orderId: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'return_requested' } : o))
      );
      if (user && !orderId.startsWith('demo-')) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: 'return_requested',
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Local demo order only
        }
      }
      showToast(language === 'en' ? 'Return request recorded' : 'रिटर्न अनुरोध दर्ज हुआ');
    },
    [user, language, showToast]
  );

  const handleSubmitReview = useCallback(
    async (productId: string, rating: number, comment: string) => {
      if (!user || !user.emailVerified) return;
      const id = `rev-${Date.now()}`;
      const newReview: ReviewItem = {
        id,
        productId,
        authorId: user.uid,
        authorName: user.displayName || 'Customer',
        rating,
        comment,
        isDemo: false,
        createdAtIso: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'reviews', id), {
          productId,
          authorId: user.uid,
          authorName: newReview.authorName.slice(0, 80),
          rating,
          comment: comment.slice(0, 600),
          isDemo: false,
          createdAt: serverTimestamp(),
        });
        setReviews((prev) => [newReview, ...prev]);
        showToast(language === 'en' ? 'Review submitted' : 'समीक्षा जोड़ी गई');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
      }
    },
    [user, language, showToast]
  );

  const handleSubmitTicket = useCallback(
    async (draft: Omit<SupportTicket, 'id' | 'ownerId' | 'status' | 'createdAtIso'>) => {
      const id = `tkt-${Date.now()}`;
      const item: SupportTicket = {
        ...draft,
        id,
        ownerId: user?.uid || 'guest-demo',
        status: 'open',
        createdAtIso: new Date().toISOString(),
      };
      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'supportTickets', id), {
            ownerId: user.uid,
            name: draft.name.slice(0, 120),
            email: draft.email.slice(0, 200),
            topic: draft.topic,
            ...(draft.orderNumber ? { orderNumber: draft.orderNumber.slice(0, 40) } : {}),
            message: draft.message.slice(0, 1500),
            status: 'open',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `supportTickets/${id}`);
        }
      }
      setTickets((prev) => [item, ...prev]);
      showToast(language === 'en' ? 'Support request sent' : 'सहायता अनुरोध भेजा गया');
    },
    [user, language, showToast]
  );

  const handleSaveProfile = useCallback(
    async (next: Partial<UserProfile>) => {
      if (!profile) return;
      const merged: UserProfile = { ...profile, ...next };
      setProfile(merged);
      if (user && user.emailVerified) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: merged.displayName.slice(0, 120),
            phone: merged.phone.slice(0, 24),
            language: merged.language,
            addresses: merged.addresses.slice(0, 5),
            updatedAt: serverTimestamp(),
          });
          showToast(language === 'en' ? 'Profile saved' : 'प्रोफ़ाइल सेव की गई');
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      }
    },
    [profile, user, language, showToast]
  );

  // Admin actions
  const handleSeedDatabase = useCallback(async () => {
    if (!isAdmin) return;
    try {
      for (const p of DEFAULT_PRODUCTS) {
        await setDoc(doc(db, 'products', p.id), {
          id: p.id,
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          taglineHi: p.taglineHi,
          description: p.description,
          descriptionHi: p.descriptionHi,
          category: p.category,
          basePrice: p.basePrice,
          stock: p.stock,
          imageUrl: p.imageUrl,
          darkBackdrop: p.darkBackdrop,
          hasVibeHear: p.hasVibeHear,
          hasAnc: p.hasAnc,
          hasGamingMode: p.hasGamingMode,
          batteryHours: p.batteryHours,
          active: p.active,
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'coupons', 'VIBE10'), {
        code: 'VIBE10',
        discountPercent: 10,
        active: true,
        expiresAt: '2027-12-31',
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'siteConfig', 'global'), {
        ...DEFAULT_SITE_CONFIG,
        updatedAt: serverTimestamp(),
      });
      await loadPublicData();
      showToast('Default catalogue, VIBE10 coupon, and settings synced to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [isAdmin, loadPublicData, showToast]);

  const handleUpdateProduct = useCallback(
    async (product: Product) => {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'products', product.id), {
          id: product.id,
          slug: product.slug,
          name: product.name,
          tagline: product.tagline,
          taglineHi: product.taglineHi,
          description: product.description,
          descriptionHi: product.descriptionHi,
          category: product.category,
          basePrice: product.basePrice,
          stock: product.stock,
          imageUrl: product.imageUrl,
          darkBackdrop: product.darkBackdrop,
          hasVibeHear: product.hasVibeHear,
          hasAnc: product.hasAnc,
          hasGamingMode: product.hasGamingMode,
          batteryHours: product.batteryHours,
          active: product.active,
          updatedAt: serverTimestamp(),
        });
        showToast(`${product.name} updated`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
      }
    },
    [isAdmin, showToast]
  );

  const handleDeleteProduct = useCallback(
    async (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'products', productId));
        showToast('Product removed');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    },
    [isAdmin, showToast]
  );

  const handleUpdateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      if (!isAdmin || orderId.startsWith('demo-')) return;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: serverTimestamp(),
        });
        showToast(`Order status set to ${status}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [isAdmin, showToast]
  );

  const handleSaveCoupon = useCallback(
    async (coupon: Coupon) => {
      setCoupons((prev) => {
        const exists = prev.some((c) => c.code === coupon.code);
        return exists ? prev.map((c) => (c.code === coupon.code ? coupon : c)) : [coupon, ...prev];
      });
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'coupons', coupon.code), {
          ...coupon,
          updatedAt: serverTimestamp(),
        });
        showToast(`Coupon ${coupon.code} saved`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `coupons/${coupon.code}`);
      }
    },
    [isAdmin, showToast]
  );

  const handleDeleteCoupon = useCallback(
    async (code: string) => {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'coupons', code));
        showToast(`Coupon ${code} deleted`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `coupons/${code}`);
      }
    },
    [isAdmin, showToast]
  );

  const handleUpdateTicketStatus = useCallback(
    async (ticketId: string, status: SupportTicket['status']) => {
      setTickets((prev) => prev.map((tk) => (tk.id === ticketId ? { ...tk, status } : tk)));
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'supportTickets', ticketId), {
          status,
          updatedAt: serverTimestamp(),
        });
        showToast('Ticket updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `supportTickets/${ticketId}`);
      }
    },
    [isAdmin, showToast]
  );

  const handleSaveSiteConfig = useCallback(
    async (cfg: SiteConfig) => {
      setSiteConfig(cfg);
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'siteConfig', 'global'), {
          ...cfg,
          updatedAt: serverTimestamp(),
        });
        showToast('Storefront settings saved');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/global');
      }
    },
    [isAdmin, showToast]
  );

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const selectedProduct = useMemo(
    () => products.find((p) => p.slug === selectedSlug) || products[0] || DEFAULT_PRODUCTS[0],
    [products, selectedSlug]
  );

  const bannerText =
    siteConfig.bannerEnabled && !bannerDismissed
      ? language === 'en'
        ? siteConfig.bannerTextEn
        : siteConfig.bannerTextHi
      : null;

  const signInHandler = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sign-in cancelled');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#101010] text-white flex items-center justify-center">
        <span className="font-display text-2xl font-bold tracking-[0.28em]">VIBE</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101010]">
      <Header
        route={route}
        language={language}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        isAdmin={isAdmin}
        isSignedIn={Boolean(user)}
        onNavigate={navigate}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCartDrawer={() => setCartDrawerOpen(true)}
        bannerText={bannerText}
        onDismissBanner={() => setBannerDismissed(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            language={language}
            products={products}
            reviews={reviews}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onSelectProduct={selectProduct}
            onQuickAdd={(p) => addToCart(p, p.defaultColorId, [])}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route === 'products' && (
          <ProductsPage
            language={language}
            products={products}
            wishlistIds={wishlistIds}
            onSelectProduct={selectProduct}
            onQuickAdd={(p) => addToCart(p, p.defaultColorId, [])}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {route === 'product-detail' && selectedProduct && (
          <ProductDetailPage
            language={language}
            product={selectedProduct}
            reviews={reviews}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            isSignedIn={Boolean(user)}
            onBack={() => navigate('products')}
            onAddConfigured={addToCart}
            onToggleWishlist={handleToggleWishlist}
            onSubmitReview={handleSubmitReview}
            onSignIn={signInHandler}
          />
        )}

        {route === 'vibe-hear' && (
          <VibeHearPage
            language={language}
            onNavigate={navigate}
            onSelectProduct={selectProduct}
          />
        )}

        {route === 'compare' && (
          <ComparePage
            language={language}
            products={products}
            onSelectProduct={selectProduct}
          />
        )}

        {route === 'cart' && (
          <CartPage
            language={language}
            items={cart}
            appliedCoupon={appliedCoupon}
            siteConfig={siteConfig}
            onUpdateQty={(key, delta) =>
              setCart((prev) =>
                prev
                  .map((i) => (i.cartKey === key ? { ...i, quantity: i.quantity + delta } : i))
                  .filter((i) => i.quantity > 0)
              )
            }
            onRemove={(key) => setCart((prev) => prev.filter((i) => i.cartKey !== key))}
            onApplyCoupon={handleApplyCoupon}
            onClearCoupon={() => setAppliedCoupon(null)}
            onNavigate={navigate}
          />
        )}

        {route === 'checkout' && (
          <CheckoutPage
            language={language}
            items={cart}
            appliedCoupon={appliedCoupon}
            siteConfig={siteConfig}
            profile={profile}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
          />
        )}

        {route === 'track-order' && (
          <TrackOrderPage
            language={language}
            orders={orders}
            onCancelOrder={handleCancelOrder}
            onRequestReturn={handleRequestReturn}
          />
        )}

        {(route === 'account' || route === 'wishlist') && (
          <AccountPage
            language={language}
            mode={route}
            profile={profile}
            isAdmin={isAdmin}
            products={products}
            wishlistIds={wishlistIds}
            orders={orders.filter((o) => (user ? o.ownerId === user.uid || o.isDemo : o.isDemo))}
            onSignIn={signInHandler}
            onSignOut={async () => {
              await signOutUser();
              showToast(language === 'en' ? 'Signed out' : 'साइन आउट हो गए');
            }}
            onSaveProfile={handleSaveProfile}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={selectProduct}
            onNavigate={navigate}
          />
        )}

        {route === 'support' && (
          <SupportPage
            language={language}
            defaultName={profile?.displayName}
            defaultEmail={profile?.email}
            onSubmitTicket={handleSubmitTicket}
          />
        )}

        {(route === 'technology' ||
          route === 'about' ||
          route.startsWith('policy-')) && (
          <InfoPage language={language} route={route} onNavigate={navigate} />
        )}

        {route === 'admin' && (
          <AdminPage
            language={language}
            isAdmin={isAdmin}
            isSignedIn={Boolean(user)}
            products={products}
            orders={orders}
            coupons={coupons}
            tickets={tickets}
            siteConfig={siteConfig}
            onSignIn={signInHandler}
            onSeedDatabase={handleSeedDatabase}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSaveCoupon={handleSaveCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            onUpdateTicketStatus={handleUpdateTicketStatus}
            onSaveSiteConfig={handleSaveSiteConfig}
          />
        )}
      </main>

      <Footer language={language} onNavigate={navigate} />

      <CartDrawer
        open={cartDrawerOpen}
        language={language}
        items={cart}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQty={(key, delta) =>
          setCart((prev) =>
            prev
              .map((i) => (i.cartKey === key ? { ...i, quantity: i.quantity + delta } : i))
              .filter((i) => i.quantity > 0)
          )
        }
        onRemove={(key) => setCart((prev) => prev.filter((i) => i.cartKey !== key))}
        onNavigate={navigate}
      />

      <SearchModal
        open={searchOpen}
        language={language}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={selectProduct}
        onNavigate={navigate}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#101010] text-white text-sm font-medium border border-white/10 shadow-lg animate-vibe-fade-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
