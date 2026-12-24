import React, { useState } from 'react';
import { Order, Product, CartItem } from '../types';
import { 
  User, 
  Package, 
  Heart, 
  MapPin, 
  LogOut, 
  Clock, 
  ChevronRight, 
  Truck, 
  Trash2,
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface UserAccountProps {
  orders: Order[];
  wishlist: Product[];
  onRemoveFromWishlist: (product: Product) => void;
  onAddToCart: (item: CartItem) => void;
  onTrackOrder: (trackingNumber: string) => void;
  onOpenDesigner: () => void;
}

export const UserAccount: React.FC<UserAccountProps> = ({
  orders,
  wishlist,
  onRemoveFromWishlist,
  onAddToCart,
  onTrackOrder,
  onOpenDesigner,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'addresses' | 'profile'>('orders');

  const [profile, setProfile] = useState({
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    primaryDevice: 'Galaxy S24 Ultra',
  });

  const [addresses, setAddresses] = useState([
    {
      id: 'addr-1',
      title: 'Home Address',
      street: '104 Skyview Apartments, MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      isDefault: true,
    },
    {
      id: 'addr-2',
      title: 'Work / Studio',
      street: 'Tower B, Tech Innovation Hub, Outer Ring Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560103',
      isDefault: false,
    },
  ]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Profile Summary */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-800 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-xl shadow-purple-950/40">
            {profile.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{profile.name}</h1>
            <p className="text-xs text-neutral-400 mt-1">{profile.email} · {profile.phone}</p>
            <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
              <span className="text-[11px] font-medium text-purple-300 bg-purple-950/60 border border-purple-800/60 px-3 py-1 rounded-full">
                Primary Phone: {profile.primaryDevice}
              </span>
              <span className="text-[11px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> VIP Member
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onOpenDesigner}
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg transition-colors"
        >
          Open Custom Designer
        </button>
      </div>

      {/* Main Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 bg-neutral-900 border border-neutral-800 rounded-2xl p-2 space-y-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'orders'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Package className="w-4 h-4" /> My Orders
            </span>
            <span className="text-[11px] bg-black/40 px-2 py-0.5 rounded-full">{orders.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'wishlist'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Heart className="w-4 h-4" /> Wishlist
            </span>
            <span className="text-[11px] bg-black/40 px-2 py-0.5 rounded-full">{wishlist.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'addresses'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            <MapPin className="w-4 h-4" /> Saved Addresses
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-purple-600 text-white'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            <User className="w-4 h-4" /> Profile Settings
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="lg:col-span-9 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8">
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                <h2 className="text-lg font-bold text-white">Order History & Tracking</h2>
                <span className="text-xs text-neutral-400">{orders.length} orders placed</span>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-12 text-neutral-400">
                  <Package className="w-12 h-12 mx-auto text-neutral-600 mb-2" />
                  <p className="text-sm">No orders yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-800 gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{ord.id}</span>
                            <span className="text-xs text-neutral-400 font-mono">
                              ({ord.trackingNumber})
                            </span>
                          </div>
                          <span className="text-[11px] text-neutral-500">
                            Placed on {new Date(ord.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                              ord.status === 'Delivered'
                                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40'
                                : ord.status === 'Dispatched'
                                ? 'bg-blue-950/60 text-blue-400 border-blue-800/40'
                                : 'bg-purple-950/60 text-purple-300 border-purple-800/40'
                            }`}
                          >
                            {ord.status}
                          </span>
                          <button
                            onClick={() => onTrackOrder(ord.trackingNumber)}
                            className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
                          >
                            <Truck className="w-3.5 h-3.5" /> Track
                          </button>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-2">
                        {ord.items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-10 h-10 object-cover rounded-lg bg-neutral-900 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <span className="font-semibold text-white block">{item.title}</span>
                                <span className="text-neutral-400 text-[11px]">
                                  {item.brand} {item.model} · {item.material} · Qty: {item.quantity}
                                </span>
                              </div>
                            </div>
                            <span className="font-semibold text-white tabular-nums">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Total and Notes */}
                      <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs">
                        <span className="text-neutral-400">
                          Est. Delivery: <strong className="text-white">{ord.estimatedDelivery}</strong>
                        </span>
                        <div>
                          <span className="text-neutral-400 mr-2">Paid via {ord.paymentMethod.toUpperCase()}:</span>
                          <span className="text-sm font-bold text-white tabular-nums">
                            ${ord.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                <h2 className="text-lg font-bold text-white">Saved to Wishlist</h2>
                <span className="text-xs text-neutral-400">{wishlist.length} saved</span>
              </div>

              {wishlist.length === 0 ? (
                <div className="text-center py-12 text-neutral-400">
                  <Heart className="w-12 h-12 mx-auto text-neutral-600 mb-2" />
                  <p className="text-sm">Your wishlist is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlist.map((prod) => (
                    <div
                      key={prod.id}
                      className="p-4 bg-neutral-950/70 border border-neutral-800 rounded-2xl flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-16 h-16 object-cover rounded-xl bg-neutral-900 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <span className="text-[10px] text-purple-400 font-semibold uppercase">
                            {prod.category}
                          </span>
                          <h4 className="text-xs font-semibold text-white line-clamp-1">{prod.name}</h4>
                          <span className="text-xs font-bold text-white tabular-nums mt-1 block">
                            ${prod.price.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => {
                            onAddToCart({
                              id: `cart-${prod.id}-${Date.now()}`,
                              productId: prod.id,
                              title: prod.name,
                              price: prod.price,
                              originalPrice: prod.originalPrice,
                              quantity: 1,
                              image: prod.image,
                              brand: prod.compatibleBrands[0] || 'Apple iPhone',
                              model: 'iPhone 16 Pro',
                              material: prod.defaultMaterial,
                            });
                          }}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold whitespace-nowrap"
                        >
                          Add to Cart
                        </button>
                        <button
                          onClick={() => onRemoveFromWishlist(prod)}
                          className="text-neutral-500 hover:text-rose-400 text-[11px] text-center"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                <h2 className="text-lg font-bold text-white">Saved Delivery Addresses</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-5 bg-neutral-950/70 border border-neutral-800 rounded-2xl relative"
                  >
                    {addr.isDefault && (
                      <span className="text-[10px] text-purple-400 bg-purple-950/80 border border-purple-800/60 px-2 py-0.5 rounded-full font-semibold uppercase absolute top-4 right-4">
                        Default
                      </span>
                    )}
                    <h3 className="text-sm font-bold text-white mb-2">{addr.title}</h3>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {addr.street}<br />
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <div className="space-y-6 max-w-lg">
              <div className="pb-4 border-b border-neutral-800">
                <h2 className="text-lg font-bold text-white">Profile Details</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Default Smartphone Model</label>
                  <input
                    type="text"
                    value={profile.primaryDevice}
                    onChange={(e) => setProfile({ ...profile, primaryDevice: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  />
                </div>

                <button
                  onClick={() => alert('Profile updated successfully!')}
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white rounded-xl shadow-lg transition-colors"
                >
                  Save Profile Changes
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
