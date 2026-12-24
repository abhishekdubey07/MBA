import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotals, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './pricing';
import { CartItem } from '../types';

const mockItem1: CartItem = {
  id: 'cart-1',
  title: 'Cyber Geometric Shockproof Case',
  price: 24.99,
  originalPrice: 34.99,
  quantity: 1,
  image: '/test.jpg',
  brand: 'Apple iPhone',
  model: 'iPhone 16 Pro',
  material: 'Shockproof Armor',
};

const mockItem2: CartItem = {
  id: 'cart-2',
  title: 'Luxury Marble Case',
  price: 19.99,
  originalPrice: 29.99,
  quantity: 1,
  image: '/test2.jpg',
  brand: 'Samsung Galaxy',
  model: 'S24 Ultra',
  material: 'Matte Hard Polycarbonate',
};

test('calculates empty cart correctly', () => {
  const result = calculateCartTotals([]);
  assert.equal(result.subtotal, 0);
  assert.equal(result.discount, 0);
  assert.equal(result.shippingFee, 0);
  assert.equal(result.total, 0);
  assert.equal(result.amountNeededForFreeShipping, FREE_SHIPPING_THRESHOLD);
});

test('calculates standard shipping when below threshold', () => {
  const result = calculateCartTotals([mockItem1]); // 24.99 < 35
  assert.equal(result.subtotal, 24.99);
  assert.equal(result.shippingFee, STANDARD_SHIPPING_FEE);
  assert.equal(result.amountNeededForFreeShipping, 10.01);
  assert.ok(result.total > 24.99);
});

test('applies free shipping when exceeding threshold', () => {
  const result = calculateCartTotals([mockItem1, mockItem2]); // 24.99 + 19.99 = 44.98 >= 35
  assert.equal(result.subtotal, 44.98);
  assert.equal(result.shippingFee, 0);
  assert.equal(result.amountNeededForFreeShipping, 0);
  assert.equal(result.freeShippingProgress, 100);
});

test('applies percentage coupon AURA20 correctly', () => {
  const result = calculateCartTotals([mockItem1, mockItem2], 'AURA20');
  // subtotal 44.98, 20% discount = 8.996 -> 9.00
  assert.equal(result.appliedCoupon?.code, 'AURA20');
  assert.equal(result.discount, 9.00);
  assert.equal(result.couponError, null);
});

test('rejects coupon if minimum order value not met', () => {
  const cheapItem: CartItem = {
    ...mockItem1,
    price: 10,
    quantity: 1,
  };
  const result = calculateCartTotals([cheapItem], 'AURA20'); // requires 20
  assert.equal(result.discount, 0);
  assert.ok(result.couponError?.includes('minimum order value'));
});
