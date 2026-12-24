import React, { useState } from 'react';
import { CartItem, Order, OrderItem } from '../types';
import { calculateCartTotals, DEFAULT_COUPONS } from '../utils/pricing';
import { 
  Trash2, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  QrCode, 
  Banknote, 
  CheckCircle2, 
  Tag, 
  ShoppingBag,
  ExternalLink,
  ChevronLeft
} from 'lucide-react';

interface CartCheckoutProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: Order) => void;
  onContinueShopping: () => void;
  onTrackOrder: (trackingNumber: string) => void;
}

export const CartCheckout: React.FC<CartCheckoutProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderPlaced,
  onContinueShopping,
  onTrackOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'shipping' | 'payment' | 'confirmation'>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');

  // Customer form state
  const [formData, setFormData] = useState({
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    street: '104 Skyview Apartments, MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'India',
  });

  // Card payment simulation state
  const [cardData, setCardData] = useState({
    number: '•••• •••• •••• 4242',
    name: 'AARAV SHARMA',
    expiry: '12/28',
    cvv: '•••',
  });

  // UPI simulation state
  const [upiId, setUpiId] = useState('aarav@okhdfcbank');

  // Completed order reference
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const pricing = calculateCartTotals(items, couponInput, shippingMethod);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    // pricing automatically updates via state
  };

  const handlePlaceOrder = () => {
    const trackingNum = `AC-TRK-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const orderId = `AUR-${Math.floor(10000 + Math.random() * 90000)}`;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + (shippingMethod === 'express' ? 2 : 4));

    const orderItems: OrderItem[] = items.map((i) => ({
      id: i.id,
      title: i.title,
      quantity: i.quantity,
      price: i.price,
      image: i.image,
      brand: i.brand,
      model: i.model,
      material: i.material,
      isCustom: i.isCustom,
      customDesign: i.customDesign,
    }));

    const newOrder: Order = {
      id: orderId,
      trackingNumber: trackingNum,
      createdAt: new Date().toISOString(),
      customerName: formData.name,
      email: formData.email,
      phone: formData.phone,
      shippingAddress: {
        street: formData.street,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
        country: formData.country,
      },
      items: orderItems,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      shippingFee: pricing.shippingFee,
      tax: pricing.tax,
      total: pricing.total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'COD_Unpaid' : 'Paid',
      status: 'Confirmed',
      estimatedDelivery: deliveryDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      notes: 'Order confirmed and sent to Aura Precision UV print queue.',
    };

    setCompletedOrder(newOrder);
    onOrderPlaced(newOrder);
    onClearCart();
    setStep('confirmation');
  };

  // 1. Order Confirmation Screen
  if (step === 'confirmation' && completedOrder) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-12">
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400 block mb-1">
              Payment Successful & Verified
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Thank You for Your Order!
            </h1>
            <p className="text-sm text-neutral-400 mt-2">
              We've received your order and our Japanese UV printing lab has begun preparation.
            </p>
          </div>

          {/* Key order pill */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-around gap-4 text-left">
            <div>
              <span className="text-xs text-neutral-500 block">Order Number</span>
              <strong className="text-white text-base">{completedOrder.id}</strong>
            </div>
            <div>
              <span className="text-xs text-neutral-500 block">Tracking Number</span>
              <strong className="text-purple-400 text-sm font-mono">{completedOrder.trackingNumber}</strong>
            </div>
            <div>
              <span className="text-xs text-neutral-500 block">Est. Delivery</span>
              <strong className="text-white text-sm">{completedOrder.estimatedDelivery}</strong>
            </div>
          </div>

          {/* Purchased items preview */}
          <div className="text-left space-y-3 pt-2">
            <h3 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Order Items ({completedOrder.items.length})
            </h3>
            <div className="space-y-2">
              {completedOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-neutral-950/50 rounded-xl border border-neutral-800/80"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-12 object-cover rounded-lg bg-neutral-900"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                      <p className="text-[11px] text-neutral-400">
                        {item.brand} {item.model} · {item.material} · Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white tabular-nums">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={() => onTrackOrder(completedOrder.trackingNumber)}
              className="flex-1 py-3 px-6 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4" /> Track Order Status
            </button>
            <button
              onClick={onContinueShopping}
              className="flex-1 py-3 px-6 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Empty Cart State
  if (items.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto text-neutral-500 mb-6">
          <ShoppingBag className="w-9 h-9" />
        </div>
        <h2 className="text-2xl font-bold text-white">Your Shopping Cart is Empty</h2>
        <p className="text-sm text-neutral-400 mt-2 max-w-md mx-auto">
          Explore our collection of designer mobile covers or customize your own unique case with personal photos.
        </p>
        <button
          onClick={onContinueShopping}
          className="mt-6 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-purple-950/40"
        >
          Explore Mobile Covers
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Checkout Steps Progress */}
      <div className="flex items-center justify-center gap-3 sm:gap-6 mb-8 text-xs font-semibold">
        <button
          onClick={() => setStep('cart')}
          className={`flex items-center gap-2 ${
            step === 'cart' ? 'text-purple-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <span className="w-6 h-6 rounded-full border flex items-center justify-center text-[11px] border-current">
            1
          </span>
          <span>Shopping Cart</span>
        </button>
        <div className="w-8 h-px bg-neutral-800" />
        <button
          onClick={() => setStep('shipping')}
          className={`flex items-center gap-2 ${
            step === 'shipping' ? 'text-purple-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <span className="w-6 h-6 rounded-full border flex items-center justify-center text-[11px] border-current">
            2
          </span>
          <span>Shipping Address</span>
        </button>
        <div className="w-8 h-px bg-neutral-800" />
        <button
          onClick={() => setStep('payment')}
          className={`flex items-center gap-2 ${
            step === 'payment' ? 'text-purple-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <span className="w-6 h-6 rounded-full border flex items-center justify-center text-[11px] border-current">
            3
          </span>
          <span>Payment</span>
        </button>
      </div>

      {/* Main Grid: Left is active step content, Right is Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: CART ITEMS */}
          {step === 'cart' && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                <h2 className="text-xl font-bold text-white">Cart Items ({items.length})</h2>
                <button
                  onClick={onClearCart}
                  className="text-xs text-neutral-400 hover:text-rose-400 transition-colors"
                >
                  Clear All
                </button>
              </div>

              {/* Free shipping bar */}
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-2xl p-4">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-neutral-300">
                    {pricing.amountNeededForFreeShipping === 0
                      ? '🎉 You unlocked Free Express Shipping!'
                      : `Add $${pricing.amountNeededForFreeShipping.toFixed(2)} more for Free Shipping!`}
                  </span>
                  <span className="text-purple-400 font-bold">{pricing.freeShippingProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full transition-all duration-300"
                    style={{ width: `${pricing.freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-neutral-950/60 border border-neutral-800 rounded-2xl gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-16 h-16 object-cover rounded-xl bg-neutral-900 shrink-0 border border-neutral-800"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                          {item.isCustom && (
                            <span className="text-[10px] text-purple-400 font-bold uppercase bg-purple-950/80 px-2 py-0.5 rounded-full border border-purple-800/60">
                              Custom
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {item.brand} · <span className="text-neutral-300">{item.model}</span>
                        </p>
                        <p className="text-[11px] text-neutral-500">{item.material}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-neutral-800/60 pt-3 sm:pt-0">
                      {/* Quantity stepper */}
                      <div className="flex items-center bg-neutral-900 border border-neutral-700 rounded-lg p-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="w-6 h-6 flex items-center justify-center text-neutral-400 hover:text-white"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-white tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="w-6 h-6 flex items-center justify-center text-neutral-400 hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-bold text-white tabular-nums w-16 text-right">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>

                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-neutral-500 hover:text-rose-400 transition-colors p-1"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  onClick={onContinueShopping}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Continue Shopping
                </button>
                <button
                  onClick={() => setStep('shipping')}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg transition-colors"
                >
                  Proceed to Shipping <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SHIPPING ADDRESS */}
          {step === 'shipping' && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-white pb-3 border-b border-neutral-800">
                Delivery Address & Contact
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    Phone Number (for Courier SMS updates)
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    Street Address & Flat / House No.
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    State / Region
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    Postal Code / Pincode
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-300 font-semibold block mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>
              </div>

              {/* Shipping Method Option */}
              <div className="pt-4 border-t border-neutral-800 space-y-3">
                <label className="text-xs text-neutral-300 font-semibold uppercase tracking-wider block">
                  Select Shipping Speed
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setShippingMethod('standard')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      shippingMethod === 'standard'
                        ? 'border-purple-500 bg-purple-950/30'
                        : 'border-neutral-800 bg-neutral-950'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-white">Standard Delivery</span>
                      <span className="text-xs font-bold text-white">
                        {pricing.subtotal >= 35 ? 'FREE' : '$4.99'}
                      </span>
                    </div>
                    <span className="text-[11px] text-neutral-400">3-5 business days delivery</span>
                  </div>

                  <div
                    onClick={() => setShippingMethod('express')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      shippingMethod === 'express'
                        ? 'border-purple-500 bg-purple-950/30'
                        : 'border-neutral-800 bg-neutral-950'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-white">Express Air Shipping</span>
                      <span className="text-xs font-bold text-purple-400">$9.99</span>
                    </div>
                    <span className="text-[11px] text-neutral-400">1-2 business days with priority dispatch</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-neutral-800">
                <button
                  onClick={() => setStep('cart')}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back to Cart
                </button>
                <button
                  onClick={() => setStep('payment')}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg transition-colors"
                >
                  Continue to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT METHOD */}
          {step === 'payment' && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-white pb-3 border-b border-neutral-800">
                Choose Secure Payment
              </h2>

              <div className="space-y-3">
                {/* UPI Option */}
                <div
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-purple-500 bg-purple-950/30 ring-1 ring-purple-500/40'
                      : 'border-neutral-800 bg-neutral-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-900/40 border border-purple-700/60 flex items-center justify-center text-purple-300">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-white">UPI / QR Code</h4>
                        <p className="text-[11px] text-neutral-400">Google Pay, PhonePe, Paytm, BHIM</p>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border ${
                        paymentMethod === 'upi' ? 'border-purple-500 bg-purple-600' : 'border-neutral-700'
                      }`}
                    />
                  </div>

                  {paymentMethod === 'upi' && (
                    <div className="mt-4 pt-3 border-t border-neutral-800/80 space-y-3">
                      <div>
                        <label className="text-[11px] text-neutral-300 block mb-1">Enter UPI VPA ID</label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@okaxis"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="text-[11px] text-neutral-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        Instant verification & digital receipt upon authorization
                      </div>
                    </div>
                  )}
                </div>

                {/* Credit / Debit Card Option */}
                <div
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'border-purple-500 bg-purple-950/30 ring-1 ring-purple-500/40'
                      : 'border-neutral-800 bg-neutral-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-900/40 border border-purple-700/60 flex items-center justify-center text-purple-300">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-white">Credit / Debit Card</h4>
                        <p className="text-[11px] text-neutral-400">Visa, Mastercard, RuPay, Amex</p>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border ${
                        paymentMethod === 'card' ? 'border-purple-500 bg-purple-600' : 'border-neutral-700'
                      }`}
                    />
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="mt-4 pt-3 border-t border-neutral-800/80 grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="text-[11px] text-neutral-300 block mb-1">Card Number</label>
                        <input
                          type="text"
                          value={cardData.number}
                          onChange={(e) => setCardData({ ...cardData, number: e.target.value })}
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-300 block mb-1">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          value={cardData.expiry}
                          onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-neutral-300 block mb-1">CVV</label>
                        <input
                          type="password"
                          value={cardData.cvv}
                          onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Cash on Delivery (COD) Option */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-purple-500 bg-purple-950/30 ring-1 ring-purple-500/40'
                      : 'border-neutral-800 bg-neutral-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-900/40 border border-purple-700/60 flex items-center justify-center text-purple-300">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-white">Cash on Delivery (COD)</h4>
                        <p className="text-[11px] text-neutral-400">Pay cash or scan QR when courier delivers</p>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border ${
                        paymentMethod === 'cod' ? 'border-purple-500 bg-purple-600' : 'border-neutral-700'
                      }`}
                    />
                  </div>

                  {paymentMethod === 'cod' && (
                    <div className="mt-3 pt-3 border-t border-neutral-800 text-[11px] text-neutral-400">
                      Please keep exact change ready upon delivery. An OTP confirmation will be sent to {formData.phone}.
                    </div>
                  )}
                </div>
              </div>

              {/* Complete Purchase Button */}
              <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
                <button
                  onClick={() => setStep('shipping')}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back to Shipping
                </button>

                <button
                  onClick={handlePlaceOrder}
                  className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-xl shadow-emerald-950/40 transition-colors"
                >
                  Authorize & Place Order · ${pricing.total.toFixed(2)}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Order Summary (Sticky) */}
        <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h3 className="text-lg font-bold text-white pb-3 border-b border-neutral-800">
            Order Summary
          </h3>

          {/* Coupon Code Input */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Promo code (e.g. AURA20)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="flex-1 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-xl transition-colors"
              >
                Apply
              </button>
            </div>

            {/* Quick coupon suggestions */}
            <div className="flex gap-2 text-[10px] text-neutral-400">
              <span>Try:</span>
              <button
                type="button"
                onClick={() => setCouponInput('AURA20')}
                className="text-purple-400 underline hover:text-purple-300"
              >
                AURA20 (20% off)
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setCouponInput('FREESHIP')}
                className="text-purple-400 underline hover:text-purple-300"
              >
                FREESHIP
              </button>
            </div>

            {pricing.couponError && (
              <p className="text-[11px] text-rose-400">{pricing.couponError}</p>
            )}
            {pricing.appliedCoupon && (
              <p className="text-[11px] text-emerald-400 font-medium">
                ✓ Coupon '{pricing.appliedCoupon.code}' applied: {pricing.appliedCoupon.description}
              </p>
            )}
          </form>

          {/* Price Breakdown */}
          <div className="space-y-2 text-xs text-neutral-300 pt-3 border-t border-neutral-800">
            <div className="flex justify-between">
              <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-semibold text-white tabular-nums">${pricing.subtotal.toFixed(2)}</span>
            </div>

            {pricing.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount ({pricing.appliedCoupon?.code})</span>
                <span className="font-semibold tabular-nums">-${pricing.discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Estimated Shipping</span>
              <span className="font-semibold text-white tabular-nums">
                {pricing.shippingFee === 0 ? (
                  <span className="text-emerald-400 uppercase font-bold text-[11px]">Free</span>
                ) : (
                  `$${pricing.shippingFee.toFixed(2)}`
                )}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Taxes (5%)</span>
              <span className="font-semibold text-white tabular-nums">${pricing.tax.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-base font-bold text-white pt-3 border-t border-neutral-800">
              <span>Total Amount</span>
              <span className="tabular-nums text-purple-400">${pricing.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800/80 space-y-2 text-[11px] text-neutral-400">
            <div className="flex items-center gap-2 text-neutral-300 font-medium">
              <ShieldCheck className="w-4 h-4 text-purple-400" /> 100% Secure Encrypted Checkout
            </div>
            <p>
              Free replacement if received defective or incorrect model. 100% money back guarantee.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
