export type Language = 'en' | 'hi';

export type PageRoute =
  | 'home'
  | 'products'
  | 'product-detail'
  | 'technology'
  | 'vibe-hear'
  | 'compare'
  | 'about'
  | 'support'
  | 'cart'
  | 'checkout'
  | 'track-order'
  | 'account'
  | 'wishlist'
  | 'admin'
  | 'policy-shipping'
  | 'policy-returns'
  | 'policy-warranty'
  | 'policy-privacy'
  | 'policy-terms';

export type ProductCategory = 'everyday' | 'inclusive' | 'flagship';

export type ColorId = 'midnight-black' | 'pearl-white' | 'metallic-silver' | 'electric-blue' | 'rose-gold';

export interface ColorOption {
  id: ColorId;
  name: string;
  nameHi: string;
  swatchHex: string;
  tintOverlay: string;
  imageFilter: string;
  borderHex: string;
}

export interface FeatureUpgrade {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  price: number;
  compatibleModels: string[];
}

export interface ProductSpecItem {
  label: string;
  labelHi: string;
  value: string;
  valueHi: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  taglineHi: string;
  description: string;
  descriptionHi: string;
  category: ProductCategory;
  basePrice: number;
  stock: number;
  imageUrl: string;
  darkBackdrop: boolean;
  hasVibeHear: boolean;
  hasAnc: boolean;
  hasGamingMode: boolean;
  batteryHours: number;
  active: boolean;
  features: string[];
  featuresHi: string[];
  defaultColorId: ColorId;
  availableColors: ColorId[];
  specs: ProductSpecItem[];
  boxContents: string[];
  boxContentsHi: string[];
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  imageUrl: string;
  darkBackdrop: boolean;
  colorId: ColorId;
  colorName: string;
  selectedUpgradeIds: string[];
  selectedUpgradeNames: string[];
  unitBasePrice: number;
  unitUpgradeTotal: number;
  unitPrice: number;
  quantity: number;
}

export interface Address {
  id: string;
  label: string;
  house: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';
export type PaymentStatus = 'demo_paid' | 'paid' | 'pending_cod' | 'failed' | 'refunded';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  ownerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  couponCode?: string;
  deliveryMethod: 'standard' | 'express';
  address: Omit<Address, 'id' | 'label'>;
  items: {
    productId: string;
    name: string;
    colorName: string;
    upgrades: string[];
    quantity: number;
    unitPrice: number;
  }[];
  courierName?: string;
  trackingNumber?: string;
  isDemo: boolean;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  active: boolean;
  expiresAt: string;
}

export interface ReviewItem {
  id: string;
  productId: string;
  authorId: string;
  authorName: string;
  authorRole?: string;
  rating: number;
  comment: string;
  isDemo: boolean;
  createdAtIso: string;
}

export interface SupportTicket {
  id: string;
  ownerId: string;
  name: string;
  email: string;
  topic: 'product' | 'vibe_hear' | 'order' | 'warranty' | 'return' | 'other';
  orderNumber?: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAtIso: string;
}

export interface SiteConfig {
  bannerEnabled: boolean;
  bannerTextEn: string;
  bannerTextHi: string;
  expressShippingFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  language: Language;
  addresses: Address[];
}
