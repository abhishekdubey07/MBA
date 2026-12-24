import React, { useState } from 'react';
import { Product, SmartphoneBrand } from '../types';
import { SUPPORTED_BRANDS } from '../utils/models';
import { HERO_IMAGE } from '../data/products';
import { 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  ArrowRight, 
  Star, 
  Check, 
  Heart, 
  Layers, 
  ChevronRight, 
  Zap, 
  Camera 
} from 'lucide-react';

interface HomePageProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onOpenDesigner: () => void;
  onNavigateToShop: (brand?: SmartphoneBrand, category?: string) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  onSelectProduct,
  onOpenDesigner,
  onNavigateToShop,
  onToggleWishlist,
  wishlistIds,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const featuredCovers = products.filter((p) => p.isFeatured).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.includes('@')) {
      setNewsletterSubscribed(true);
    }
  };

  return (
    <div className="w-full">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-neutral-950 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headlines & CTA */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-950/60 border border-purple-800/80 text-purple-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Next-Gen Japanese UV Sublimation Printing</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
                Your Phone.<br />
                Your Style.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-300">
                  Your Design.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-neutral-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Discover premium mobile covers and create your own personalized phone case. Precision-machined for Apple iPhone, Samsung Galaxy, OnePlus, Google Pixel, and 16+ brands.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => onNavigateToShop()}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-xl shadow-purple-950/50 transition-all flex items-center justify-center gap-2 group"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={onOpenDesigner}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4 text-purple-400" />
                  Customize Your Cover
                </button>
              </div>

              {/* Trust metrics row */}
              <div className="pt-6 border-t border-neutral-900 grid grid-cols-3 gap-4 text-left">
                <div>
                  <strong className="text-xl font-bold text-white block tabular-nums">100K+</strong>
                  <span className="text-xs text-neutral-400">Covers Printed</span>
                </div>
                <div>
                  <strong className="text-xl font-bold text-white block tabular-nums">4.9/5.0</strong>
                  <span className="text-xs text-neutral-400">Customer Rating</span>
                </div>
                <div>
                  <strong className="text-xl font-bold text-white block tabular-nums">10ft Drop</strong>
                  <span className="text-xs text-neutral-400">Military Certified</span>
                </div>
              </div>
            </div>

            {/* Right Column: High-Res Hero Image Canvas */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl bg-neutral-900 group">
                <img
                  src={HERO_IMAGE}
                  alt="Aura Custom Smartphone Covers Showcase"
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-60" />

                <div className="absolute bottom-6 left-6 right-6 p-4 bg-neutral-950/80 backdrop-blur-md rounded-2xl border border-neutral-700/60 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-purple-400 uppercase font-bold tracking-widest block">
                      Featured Collection
                    </span>
                    <span className="text-xs font-semibold text-white">
                      Cyber Geometric & Luxury Carrara
                    </span>
                  </div>
                  <button
                    onClick={onOpenDesigner}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg"
                  >
                    Design Yours
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Smartphone Brand */}
      <section className="py-12 bg-neutral-950 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block mb-1">
                Compatibility First
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Shop by Smartphone Brand
              </h2>
            </div>
            <button
              onClick={() => onNavigateToShop()}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1 self-start sm:self-auto"
            >
              View all 16 brands <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {SUPPORTED_BRANDS.map((brand) => (
              <button
                key={brand.id}
                onClick={() => onNavigateToShop(brand.id)}
                className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-800 hover:border-purple-500/60 rounded-2xl p-4 text-center transition-all group flex flex-col items-center justify-center gap-1.5"
              >
                <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-xs font-bold text-purple-300 group-hover:scale-110 transition-transform">
                  {brand.logoText.slice(0, 3)}
                </div>
                <span className="text-xs font-semibold text-white mt-1 group-hover:text-purple-300">
                  {brand.name}
                </span>
                <span className="text-[10px] text-neutral-500">{brand.popularCount}+ models</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Promotional Banner: Create Your Own Custom Cover */}
      <section className="py-12 bg-neutral-950 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* High-contrast Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block mb-1">
                Custom Phone Case Studio
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Featured Collections & Personalization
              </h2>
            </div>
            <button
              onClick={onOpenDesigner}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1 self-start sm:self-auto"
            >
              Explore Studio <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-neutral-900 border border-purple-900/40 rounded-3xl p-8 lg:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-center md:text-left z-10">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-950 px-3 py-1 rounded-full border border-purple-800">
                Direct-To-Substrate UV
              </span>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Turn Your Favorite Memories Into a Phone Case
              </h3>
              <p className="text-sm text-neutral-300">
                Upload photos of your pets, family trips, wedding day, or custom illustrations. Preview directly on an exact 3D mobile mockup with raised camera bevels.
              </p>
              <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start pt-2">
                <button
                  onClick={onOpenDesigner}
                  className="px-6 py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-950/40 transition-colors"
                >
                  Start Customizing ($24.99)
                </button>
                <span className="text-xs text-neutral-400">
                  * 100% money back guarantee on print accuracy
                </span>
              </div>
            </div>

            {/* Visual Icon cluster */}
            <div className="flex items-center gap-4 z-10">
              <div className="w-40 sm:w-48 aspect-[1/2] rounded-3xl bg-neutral-950 border-2 border-purple-500/40 p-2 shadow-2xl relative overflow-hidden rotate-3 hover:rotate-0 transition-transform">
                <img
                  src={HERO_IMAGE}
                  alt="Custom preview"
                  className="w-full h-full object-cover rounded-2xl"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Best Sellers */}
      <section className="py-16 bg-neutral-950 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block mb-1">
                Most Loved by Customers
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Featured & Best-Selling Covers
              </h2>
            </div>
            <button
              onClick={() => onNavigateToShop()}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              See All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {featuredCovers.map((p) => {
              const isFav = wishlistIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-3xl p-3 sm:p-4 cursor-pointer transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-950 relative mb-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(p);
                        }}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center backdrop-blur-sm z-10"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-purple-500 text-purple-500' : ''}`} />
                      </button>
                    </div>

                    <span className="text-[10px] uppercase font-semibold text-purple-400 tracking-wider block">
                      {p.category}
                    </span>
                    <h3 className="text-xs sm:text-sm font-semibold text-white line-clamp-1 group-hover:text-purple-300 transition-colors mt-0.5">
                      {p.name}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-800/80">
                    <span className="text-sm sm:text-base font-bold text-white tabular-nums">
                      ${p.price.toFixed(2)}
                    </span>
                    <span className="text-xs font-semibold text-purple-400 group-hover:underline">
                      View Details →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Brand Trust & Engineering Craft Section */}
      <section className="py-16 bg-neutral-900/50 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block mb-1">
              Precision Engineering
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Why 100,000+ Customers Trust Aura Cases
            </h2>
            <p className="text-xs text-neutral-400 mt-2">
              Every case is crafted to survive real-world drops while preserving razor-thin ergonomics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-800 flex items-center justify-center mx-auto text-purple-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">10ft Military Drop Certified</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Dual-layer polymer chassis with air-cushion corner bumpers absorbs extreme impact.
              </p>
            </div>

            <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-800 flex items-center justify-center mx-auto text-purple-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">100% Fade-Proof Japanese UV</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                High-density 1200 DPI sublimation embedded directly into the substrate. Won't chip or peel.
              </p>
            </div>

            <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-800 flex items-center justify-center mx-auto text-purple-400">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">MagSafe & Qi Wireless Ready</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Ultra-thin magnetic array compatible with Apple MagSafe and Qi fast wireless charging pads.
              </p>
            </div>

            <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-800 flex items-center justify-center mx-auto text-purple-400">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">Guaranteed Exact Fit</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Laser-scanned 0.1mm cutout tolerances for buttons, speakers, and camera islands.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Newsletter Subscription */}
      <section className="py-16 bg-neutral-950">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block">
            Exclusive Deals & Drops
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Join the Aura Studio Club & Get 15% Off
          </h2>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            Subscribe to receive exclusive artist collaborations, new model drops, and secret flash discount codes.
          </p>

          {newsletterSubscribed ? (
            <div className="p-4 bg-emerald-950/80 border border-emerald-800/80 rounded-2xl text-emerald-400 text-xs font-semibold inline-flex items-center gap-2">
              <Check className="w-4 h-4" /> Welcome to Aura Club! Check your inbox for your 15% promo code.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="max-w-md mx-auto flex gap-2 pt-2">
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-lg shadow-purple-950/40"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
