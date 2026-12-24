import React, { useState } from 'react';
import { Product, CoverCategory, SmartphoneBrand, CoverMaterial } from '../types';
import { SUPPORTED_BRANDS } from '../utils/models';
import { Search, Filter, Star, Heart, ArrowUpDown, Smartphone, Check } from 'lucide-react';

interface ShopAllProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
  initialCategory?: CoverCategory | 'all';
  initialBrand?: SmartphoneBrand | 'all';
  onOpenDesigner: () => void;
}

export const ALL_CATEGORIES: (CoverCategory | 'all')[] = [
  'all',
  'Custom Photo Mobile Covers',
  'iPhone Designer Covers',
  'Android Mobile Covers',
  'Anime Mobile Covers',
  'Gaming Mobile Covers',
  'Luxury Aesthetic Covers',
  'Car & Automobile Covers',
  'Marvel & Superhero Inspired Covers',
  'Cricket & Sports Covers',
  'Minimalist Covers',
  'Transparent Mobile Covers',
  'Silicone Mobile Covers',
  'Shockproof & Protective Cases',
  'Matte Finish Covers',
  'Premium Printed Covers',
  'Couple Photo Covers',
  'Name Printed Covers',
  '3D Printed Mobile Covers',
];

export const ShopAll: React.FC<ShopAllProps> = ({
  products,
  onSelectProduct,
  onToggleWishlist,
  wishlistIds,
  initialCategory = 'all',
  initialBrand = 'all',
  onOpenDesigner,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CoverCategory | 'all'>(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState<SmartphoneBrand | 'all'>(initialBrand);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [onlyInStock, setOnlyInStock] = useState(false);

  // Filter products
  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'iPhone Designer Covers') {
        if (!p.compatibleBrands.includes('Apple iPhone') && p.category !== 'iPhone Designer Covers') {
          return false;
        }
      } else if (selectedCategory === 'Android Mobile Covers') {
        const hasAndroid = p.compatibleBrands.some((b) => b !== 'Apple iPhone');
        if (!hasAndroid) return false;
      } else if (p.category !== selectedCategory) {
        return false;
      }
    }

    if (selectedBrand !== 'all') {
      if (!p.compatibleBrands.includes(selectedBrand)) return false;
    }

    if (selectedMaterial !== 'all') {
      if (!p.materialsAvailable.includes(selectedMaterial as CoverMaterial)) return false;
    }

    if (onlyInStock && !p.inStock) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      const matchTag = p.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchName && !matchCat && !matchTag) return false;
    }

    return true;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return (b.trendingScore || 0) - (a.trendingScore || 0);
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title & Search bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-neutral-800 gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold block mb-1">
            Browse Catalog
          </span>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Mobile Covers & Accessories
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Showing {sortedProducts.length} high-durability cases tailored for your exact device.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search anime, marble, gaming, carbon..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Brand Horizontal Filter Carousel */}
      <div className="mb-6">
        <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-2">
          Filter by Smartphone Brand
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedBrand('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedBrand === 'all'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >
            All Brands
          </button>
          {SUPPORTED_BRANDS.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBrand(b.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedBrand === b.id
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Categories Horizontal Tabs */}
      <div className="mb-8">
        <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-2">
          Explore Categories ({ALL_CATEGORIES.length - 1})
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-neutral-200 text-neutral-950 font-semibold'
                  : 'text-neutral-400 hover:text-white bg-neutral-900/60 border border-neutral-800'
              }`}
            >
              {cat === 'all' ? 'All Collections' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Filter Bar: Sort & In Stock toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-neutral-800/80 gap-4 mb-6">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="accent-purple-500 rounded"
            />
            <span>In Stock Only</span>
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
          >
            <option value="popular">Best Selling & Trending</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {sortedProducts.length === 0 ? (
        <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-neutral-800">
          <Smartphone className="w-12 h-12 mx-auto text-neutral-600 mb-3" />
          <h3 className="text-base font-bold text-white">No Phone Covers Found</h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
            Try adjusting your brand filter or search term, or design your own custom cover from scratch!
          </p>
          <button
            onClick={onOpenDesigner}
            className="mt-4 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
          >
            Open Custom Designer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {sortedProducts.map((p) => {
            const isFav = wishlistIds.includes(p.id);
            return (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-3xl p-3 sm:p-4 cursor-pointer transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  {/* Image container */}
                  <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-950 relative mb-3">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />

                    {/* Wishlist button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(p);
                      }}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center backdrop-blur-sm transition-colors z-10"
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? 'fill-purple-500 text-purple-500' : ''}`}
                      />
                    </button>

                    {/* Rating badge */}
                    <div className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-0.5 flex items-center gap-1 text-[10px] text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span className="font-semibold text-white">{p.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <span className="text-[10px] uppercase font-semibold text-purple-400 tracking-wider block">
                    {p.category}
                  </span>
                  <h3 className="text-xs sm:text-sm font-semibold text-white line-clamp-1 group-hover:text-purple-300 transition-colors mt-0.5">
                    {p.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400 mt-1 line-clamp-1">
                    {p.materialsAvailable[0]}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-800/80">
                  <div>
                    <span className="text-sm sm:text-base font-bold text-white tabular-nums">
                      ${p.price.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-neutral-500 line-through ml-1.5 tabular-nums">
                      ${p.originalPrice.toFixed(2)}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-400 group-hover:underline">
                    Customize →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
