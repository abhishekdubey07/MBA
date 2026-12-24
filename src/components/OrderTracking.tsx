import React, { useState } from 'react';
import { Order } from '../types';
import { 
  Search, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Package, 
  MapPin, 
  Layers, 
  ShieldCheck,
  ChevronRight 
} from 'lucide-react';

interface OrderTrackingProps {
  orders: Order[];
  initialTrackingQuery?: string;
  onExploreMore?: () => void;
}

export const OrderTracking: React.FC<OrderTrackingProps> = ({
  orders,
  initialTrackingQuery = '',
  onExploreMore,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialTrackingQuery);
  const [activeOrder, setActiveOrder] = useState<Order | null>(() => {
    if (initialTrackingQuery) {
      const found = orders.find(
        (o) =>
          o.trackingNumber.toLowerCase() === initialTrackingQuery.toLowerCase() ||
          o.id.toLowerCase() === initialTrackingQuery.toLowerCase()
      );
      if (found) return found;
    }
    return orders[0] || null;
  });

  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    const match = orders.find(
      (o) =>
        o.trackingNumber.toLowerCase() === q ||
        o.id.toLowerCase() === q ||
        o.email.toLowerCase() === q
    );

    setActiveOrder(match || null);
  };

  const getTimelineSteps = (status: Order['status']) => {
    const steps = [
      { key: 'Confirmed', label: 'Order Confirmed', desc: 'Payment verified & order queued' },
      { key: 'In Production', label: 'UV Sublimation Printing', desc: 'Japanese 1200 DPI edge-to-edge print' },
      { key: 'Quality Checked', label: 'Quality & Drop Check', desc: 'Anti-scratch inspection & packing' },
      { key: 'Dispatched', label: 'Dispatched via Courier', desc: 'In transit with tracking updates' },
      { key: 'Delivered', label: 'Delivered to Customer', desc: 'Package safely handed over' },
    ];

    let currentStepIndex = 1; // default Confirmed
    if (status === 'In Production' || status === 'Processing') currentStepIndex = 2;
    if (status === 'Dispatched') currentStepIndex = 4;
    if (status === 'Delivered') currentStepIndex = 5;

    return { steps, currentStepIndex };
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-10">
      {/* Title */}
      <div className="text-center mb-8">
        <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block mb-1">
          Real-Time Tracking
        </span>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Track Your Mobile Cover Order
        </h1>
        <p className="text-xs text-neutral-400 mt-2">
          Enter your Order ID (e.g. AUR-89241) or Tracking Number to inspect printing & courier status.
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="max-w-md mx-auto mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="e.g. AUR-89241 or AC-TRK-78491294"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-colors"
          >
            Track
          </button>
        </form>

        {/* Quick test pills */}
        <div className="flex items-center justify-center gap-2 mt-3 text-[11px] text-neutral-500">
          <span>Sample Orders:</span>
          {orders.slice(0, 2).map((o) => (
            <button
              key={o.id}
              onClick={() => {
                setSearchQuery(o.trackingNumber);
                setActiveOrder(o);
              }}
              className="text-purple-400 underline hover:text-purple-300"
            >
              {o.id}
            </button>
          ))}
        </div>
      </div>

      {/* Result Display */}
      {activeOrder ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-8">
          {/* Top Status Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-neutral-800 gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-white">{activeOrder.id}</span>
                <span className="text-xs text-purple-400 bg-purple-950/80 border border-purple-800/80 px-2.5 py-1 rounded-full font-mono">
                  {activeOrder.trackingNumber}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Recipient: <strong className="text-white">{activeOrder.customerName}</strong> · Placed{' '}
                {new Date(activeOrder.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="text-right sm:text-right">
              <span className="text-xs text-neutral-400 block">Expected Arrival</span>
              <strong className="text-base text-emerald-400 font-bold">
                {activeOrder.estimatedDelivery}
              </strong>
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h3 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-6">
              Production & Shipment Journey
            </h3>
            {(() => {
              const { steps, currentStepIndex } = getTimelineSteps(activeOrder.status);
              return (
                <div className="space-y-6 sm:space-y-0 sm:grid sm:grid-cols-5 relative">
                  {steps.map((step, idx) => {
                    const stepNumber = idx + 1;
                    const isCompleted = stepNumber <= currentStepIndex;
                    const isCurrent = stepNumber === currentStepIndex;

                    return (
                      <div key={idx} className="flex sm:flex-col items-start sm:items-center gap-4 sm:gap-2 text-left sm:text-center relative">
                        {/* Connecting Line for desktop */}
                        {idx < steps.length - 1 && (
                          <div
                            className={`hidden sm:block absolute top-4 left-1/2 w-full h-0.5 z-0 ${
                              stepNumber < currentStepIndex ? 'bg-purple-600' : 'bg-neutral-800'
                            }`}
                          />
                        )}

                        {/* Step Circle */}
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold relative z-10 ${
                            isCompleted
                              ? 'bg-purple-600 border-purple-400 text-white'
                              : 'bg-neutral-900 border-neutral-700 text-neutral-500'
                          } ${isCurrent ? 'ring-4 ring-purple-600/30' : ''}`}
                        >
                          {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stepNumber}
                        </div>

                        <div>
                          <span
                            className={`text-xs font-semibold block ${
                              isCompleted ? 'text-white' : 'text-neutral-500'
                            }`}
                          >
                            {step.label}
                          </span>
                          <span className="text-[10px] text-neutral-400 mt-0.5 block max-w-[140px] mx-auto">
                            {step.desc}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          {/* Order Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-neutral-800">
            {/* Delivery Destination */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
                <MapPin className="w-4 h-4 text-purple-400" /> Delivery Address
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {activeOrder.customerName}<br />
                {activeOrder.shippingAddress.street}<br />
                {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.state} -{' '}
                {activeOrder.shippingAddress.postalCode}<br />
                Phone: {activeOrder.phone}
              </p>
            </div>

            {/* Packaging & Inspection note */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
                <ShieldCheck className="w-4 h-4 text-purple-400" /> Lab Status & Notes
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {activeOrder.notes || 'Processing normally in high precision production.'}
              </p>
              <div className="text-[10px] text-emerald-400 font-medium">
                ✓ 100% Quality checked for precision cutout tolerance.
              </div>
            </div>
          </div>

          {/* Items breakdown */}
          <div className="pt-4 border-t border-neutral-800 space-y-3">
            <h4 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Items in this Package
            </h4>
            <div className="space-y-2">
              {activeOrder.items.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between p-3 bg-neutral-950 rounded-xl border border-neutral-800"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={it.image}
                      alt={it.title}
                      className="w-12 h-12 object-cover rounded-lg bg-neutral-900 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h5 className="text-xs font-semibold text-white">{it.title}</h5>
                      <p className="text-[11px] text-neutral-400">
                        {it.brand} {it.model} · {it.material} · Qty: {it.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white tabular-nums">
                    ${(it.price * it.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : hasSearched ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-10 text-center text-neutral-400">
          <p className="text-sm text-neutral-300 font-medium">No order found matching "{searchQuery}"</p>
          <p className="text-xs mt-1">Please double-check your Order ID or tracking code.</p>
        </div>
      ) : null}
    </div>
  );
};
