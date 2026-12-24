export type SmartphoneBrand = 
  | 'Apple iPhone'
  | 'Samsung Galaxy'
  | 'OnePlus'
  | 'Xiaomi'
  | 'Redmi'
  | 'Realme'
  | 'Vivo'
  | 'Oppo'
  | 'Google Pixel'
  | 'Motorola'
  | 'Nothing'
  | 'Poco'
  | 'iQOO'
  | 'Infinix'
  | 'Tecno'
  | 'Asus';

export type CoverMaterial = 
  | 'Matte Hard Polycarbonate'
  | 'Glossy Glass Finish'
  | 'Shockproof Armor'
  | 'Soft-Touch Silicone'
  | 'Clear MagSafe Hybrid';

export type CoverCategory =
  | 'Custom Photo Mobile Covers'
  | 'iPhone Designer Covers'
  | 'Android Mobile Covers'
  | 'Anime Mobile Covers'
  | 'Gaming Mobile Covers'
  | 'Luxury Aesthetic Covers'
  | 'Car & Automobile Covers'
  | 'Marvel & Superhero Inspired Covers'
  | 'Cricket & Sports Covers'
  | 'Minimalist Covers'
  | 'Transparent Mobile Covers'
  | 'Silicone Mobile Covers'
  | 'Shockproof & Protective Cases'
  | 'Matte Finish Covers'
  | 'Premium Printed Covers'
  | 'Couple Photo Covers'
  | 'Name Printed Covers'
  | '3D Printed Mobile Covers';

export interface SmartphoneModelInfo {
  id: string;
  brand: SmartphoneBrand;
  name: string;
  cameraCutoutType: 'iphone-triple' | 'iphone-dual' | 'samsung-vertical' | 'pixel-visor' | 'oneplus-circle' | 'nothing-glyph' | 'centered-matrix';
  aspectRatio: number; // width / height approx 0.48 - 0.52
  releaseYear: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CoverCategory;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  image: string;
  galleryImages: string[];
  description: string;
  features: string[];
  materialsAvailable: CoverMaterial[];
  defaultMaterial: CoverMaterial;
  compatibleBrands: SmartphoneBrand[];
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  trendingScore?: number;
  inStock: boolean;
  stockCount: number;
  tags: string[];
}

export interface CustomDesignConfig {
  brand: SmartphoneBrand;
  model: string;
  material: CoverMaterial;
  uploadedImageUrl?: string;
  presetPattern?: string;
  imageTransform: {
    scale: number;
    rotation: number;
    x: number;
    y: number;
    fit: 'cover' | 'contain';
  };
  customText?: string;
  textColor?: string;
  textFont?: 'Outfit' | 'Plus Jakarta Sans' | 'serif' | 'cursive' | 'JetBrains Mono';
  textSize?: number;
  textPosition?: 'center' | 'top' | 'bottom' | 'custom';
  textCoords?: { x: number; y: number };
  baseColor?: string;
  previewThumbnail?: string;
}

export interface CartItem {
  id: string;
  productId?: string;
  title: string;
  price: number;
  originalPrice: number;
  quantity: number;
  image: string;
  brand: SmartphoneBrand;
  model: string;
  material: CoverMaterial;
  isCustom?: boolean;
  customDesign?: CustomDesignConfig;
}

export type OrderStatus = 'Confirmed' | 'Processing' | 'In Production' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  id: string;
  title: string;
  quantity: number;
  price: number;
  image: string;
  brand: string;
  model: string;
  material: string;
  isCustom?: boolean;
  customDesign?: CustomDesignConfig;
}

export interface Order {
  id: string;
  trackingNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  paymentMethod: 'upi' | 'card' | 'cod' | 'netbanking';
  paymentStatus: 'Paid' | 'Pending' | 'COD_Unpaid';
  status: OrderStatus;
  estimatedDelivery: string;
  notes?: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  modelUsed?: string;
}

export interface Coupon {
  code: string;
  discountPercentage?: number;
  discountFixed?: number;
  minOrderValue?: number;
  freeShipping?: boolean;
  description: string;
  active: boolean;
}
