import { CartItem, Coupon } from '../types';

export const FREE_SHIPPING_THRESHOLD = 35; // $35
export const STANDARD_SHIPPING_FEE = 4.99;
export const EXPRESS_SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.05; // 5%

export const DEFAULT_COUPONS: Record<string, Coupon> = {
  AURA20: {
    code: 'AURA20',
    discountPercentage: 20,
    minOrderValue: 20,
    description: '20% off on orders above $20',
    active: true,
  },
  FIRST10: {
    code: 'FIRST10',
    discountPercentage: 10,
    minOrderValue: 15,
    description: '10% off on your first order',
    active: true,
  },
  FREESHIP: {
    code: 'FREESHIP',
    freeShipping: true,
    minOrderValue: 10,
    description: 'Free standard shipping on orders above $10',
    active: true,
  },
  SAVE5: {
    code: 'SAVE5',
    discountFixed: 5,
    minOrderValue: 25,
    description: '$5 off on orders above $25',
    active: true,
  },
};

export interface PricingResult {
  subtotal: number;
  discount: number;
  appliedCoupon: Coupon | null;
  couponError: string | null;
  shippingFee: number;
  tax: number;
  total: number;
  freeShippingProgress: number; // 0 to 100
  amountNeededForFreeShipping: number;
}

export function calculateCartTotals(
  items: CartItem[],
  couponCodeInput?: string,
  shippingMethod: 'standard' | 'express' = 'standard',
  availableCoupons: Record<string, Coupon> = DEFAULT_COUPONS
): PricingResult {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  let appliedCoupon: Coupon | null = null;
  let couponError: string | null = null;

  const normalizedCode = couponCodeInput ? couponCodeInput.trim().toUpperCase() : '';

  if (normalizedCode) {
    const coupon = availableCoupons[normalizedCode];
    if (!coupon || !coupon.active) {
      couponError = `Invalid or expired coupon code "${couponCodeInput}"`;
    } else if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
      couponError = `Coupon requires a minimum order value of $${coupon.minOrderValue.toFixed(2)}`;
    } else {
      appliedCoupon = coupon;
      if (coupon.discountPercentage) {
        discount = (subtotal * coupon.discountPercentage) / 100;
      } else if (coupon.discountFixed) {
        discount = Math.min(coupon.discountFixed, subtotal);
      }
    }
  }

  // Shipping calculation
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || (appliedCoupon?.freeShipping && subtotal >= (appliedCoupon.minOrderValue || 0));
  let shippingFee = 0;

  if (shippingMethod === 'express') {
    shippingFee = EXPRESS_SHIPPING_FEE;
  } else if (!qualifiesForFreeShipping && items.length > 0) {
    shippingFee = STANDARD_SHIPPING_FEE;
  }

  // Discount cannot exceed subtotal
  discount = Math.min(discount, subtotal);
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Number((taxableAmount * TAX_RATE).toFixed(2));
  const total = Number((taxableAmount + shippingFee + tax).toFixed(2));

  const amountNeededForFreeShipping = Math.max(0, Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)));
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    appliedCoupon,
    couponError,
    shippingFee: Number(shippingFee.toFixed(2)),
    tax,
    total,
    freeShippingProgress,
    amountNeededForFreeShipping,
  };
}
