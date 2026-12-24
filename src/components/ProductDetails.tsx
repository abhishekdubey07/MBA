import React, { useState } from 'react';
import { Product, SmartphoneBrand, SmartphoneModelInfo, CoverMaterial, CartItem, Review } from '../types';
import { SUPPORTED_BRANDS, ALL_MODELS, getModelsByBrand, ALL_COVER_MATERIALS } from '../utils/models';
import { PhoneCaseMockup } from './PhoneCaseMockup';
import { 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Sparkles, 
  Star, 
  Heart, 
  Share2, 
  Check, 
  ShoppingCart, 
  Zap, 
  Layers,
  ChevronRight,
  ThumbsUp
} from 'lucide-react';

interface ProductDetailsProps {
  product: Product;
  allProducts: Product[];
  reviews: Review[];
  onAddToCart: (item: CartItem) => void;
  onBuyNow: (item: CartItem) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted?: boolean;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  product,
  allProducts,
  reviews,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
  onToggleWishlist,
  isWishlisted = false,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<SmartphoneBrand>(
    product.compatibleBrands[0] || 'Apple iPhone'
  );

  const brandModels = getModelsByBrand(selectedBrand);
  const [selectedModel, setSelectedModel] = useState<SmartphoneModelInfo>(
    brandModels[0] || ALL_MODELS[0]
  );

  const [selectedMaterial, setSelectedMaterial] = useState<CoverMaterial>(product.defaultMaterial);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [pincode, setPincode] = useState<string>('');
  const [deliveryEstimated, setDeliveryEstimated] = useState<string | null>(null);
  const [addedNotice, setAddedNotice] = useState<boolean>(false);

  // New review state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userReviewRating, setUserReviewRating] = useState(5);
  const [userReviewTitle, setUserReviewTitle] = useState('');
  const [userReviewComment, setUserReviewComment] = useState('');
  const [userReviewName, setUserReviewName] = useState('');
  const [productReviews, setProductReviews] = useState<Review[]>(reviews);

  const handleBrandChange = (brand: SmartphoneBrand) => {
    setSelectedBrand(brand);
    const models = getModelsByBrand(brand);
    if (models.length > 0) {
      setSelectedModel(models[0]);
    }
  };

  const currentMaterialInfo = ALL_COVER_MATERIALS.find(m => m.id === selectedMaterial) || ALL_COVER_MATERIALS[0];
  const unitPrice = Number((product.price + currentMaterialInfo.priceModifier).toFixed(2));
  const originalUnitPrice = Number((product.originalPrice + currentMaterialInfo.priceModifier).toFixed(2));
  const discountPercent = Math.round(((originalUnitPrice - unitPrice) / originalUnitPrice) * 100);

  const handleCheckDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.trim().length >= 4) {
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 3);
      setDeliveryEstimated(
        `Estimated Delivery by ${deliveryDate.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })} (Express Shipping)`
      );
    }
  };

  const createCartItem = (): CartItem => ({
    id: `${product.id}-${selectedModel.id}-${selectedMaterial}-${Date.now()}`,
    productId: product.id,
    title: product.name,
    price: unitPrice,
    originalPrice: originalUnitPrice,
    quantity,
    image: product.image,
    brand: selectedBrand,
    model: selectedModel.name,
    material: selectedMaterial,
    isCustom: false,
  });

  const handleAdd = () => {
    onAddToCart(createCartItem());
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  const handleDirectBuy = () => {
    onBuyNow(createCartItem());
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userReviewTitle || !userReviewComment || !userReviewName) return;

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      productId: product.id,
      userName: userReviewName,
      rating: userReviewRating,
      date: 'Just now',
      title: userReviewTitle,
      comment: userReviewComment,
      verifiedPurchase: true,
      helpfulCount: 0,
      modelUsed: selectedModel.name,
    };

    setProductReviews([newRev, ...productReviews]);
    setShowReviewForm(false);
    setUserReviewTitle('');
    setUserReviewComment('');
  };

  const relatedProducts = allProducts.filter(p => p.id !== product.id).slice(0, 4);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-neutral-400 mb-6">
        <button onClick={() => window.history.back()} className="hover:text-white">Shop</button>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
        <span className="text-neutral-500">{product.category}</span>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
        <span className="text-neutral-200 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main PDP Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Gallery & Realistic Mockup View */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
          {/* Main Visual Display */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-10 flex flex-col items-center justify-center relative overflow-hidden group">
            {/* Discount Badge */}
            <div className="absolute top-4 left-4 z-30 bg-purple-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
              Save {discountPercent}%
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => onToggleWishlist(product)}
              className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 hover:text-white flex items-center justify-center backdrop-blur-sm transition-colors"
              title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-purple-500 text-purple-500' : ''}`} />
            </button>

            {/* Dynamic Realistic Phone Case Mockup */}
            <div className="w-64 sm:w-72 my-4">
              <PhoneCaseMockup
                model={selectedModel}
                material={selectedMaterial}
                imageSrc={product.galleryImages[activeImageIndex] || product.image}
              />
            </div>

            <div className="text-center mt-3 text-xs text-neutral-400">
              Showing preview on: <strong className="text-white">{selectedBrand} {selectedModel.name}</strong>
            </div>
          </div>

          {/* Thumbnail Selector */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {product.galleryImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                  activeImageIndex === idx ? 'border-purple-500 ring-2 ring-purple-500/20' : 'border-neutral-800 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="Product view" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-neutral-800 text-center">
            <div className="p-3 bg-neutral-900/50 rounded-2xl border border-neutral-800/60">
              <ShieldCheck className="w-5 h-5 text-purple-400 mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-white block">10ft Drop Tested</span>
              <span className="text-[10px] text-neutral-400">Military grade</span>
            </div>
            <div className="p-3 bg-neutral-900/50 rounded-2xl border border-neutral-800/60">
              <Sparkles className="w-5 h-5 text-purple-400 mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-white block">100% Fade Proof</span>
              <span className="text-[10px] text-neutral-400">UV cured print</span>
            </div>
            <div className="p-3 bg-neutral-900/50 rounded-2xl border border-neutral-800/60">
              <RotateCcw className="w-5 h-5 text-purple-400 mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-white block">Easy 7-Day Returns</span>
              <span className="text-[10px] text-neutral-400">Zero hassle</span>
            </div>
          </div>
        </div>

        {/* Right Column: Product Specs, Device Selector & Buying Module */}
        <div className="lg:col-span-6 space-y-6">
          {/* Title & Price */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-purple-400">
                {product.category}
              </span>
              <span className="text-neutral-600">·</span>
              <div className="flex items-center gap-1 text-xs text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="font-semibold text-white">{product.rating.toFixed(1)}</span>
                <span className="text-neutral-400">({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mt-3">
              <span className="text-3xl font-bold text-white tabular-nums">
                ${unitPrice.toFixed(2)}
              </span>
              <span className="text-base text-neutral-500 line-through tabular-nums">
                ${originalUnitPrice.toFixed(2)}
              </span>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full">
                Save ${(originalUnitPrice - unitPrice).toFixed(2)}
              </span>
            </div>

            <p className="text-sm text-neutral-400 mt-4 leading-relaxed">
              {product.description}
            </p>
          </div>

          <hr className="border-neutral-800" />

          {/* 1. Device Selection: Brand & Model */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-neutral-200 uppercase tracking-wider block mb-2">
                1. Select Smartphone Brand
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {SUPPORTED_BRANDS.slice(0, 8).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => handleBrandChange(b.id)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium text-center transition-all ${
                      selectedBrand === b.id
                        ? 'border-purple-500 bg-purple-950/40 text-white shadow-sm'
                        : 'border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Selector Dropdown */}
            <div>
              <label className="text-xs font-semibold text-neutral-200 uppercase tracking-wider block mb-2">
                2. Select {selectedBrand} Model
              </label>
              <select
                value={selectedModel.id}
                onChange={(e) => {
                  const m = ALL_MODELS.find(item => item.id === e.target.value);
                  if (m) setSelectedModel(m);
                }}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500 cursor-pointer"
              >
                {brandModels.map((m) => (
                  <option key={m.id} value={m.id} className="bg-neutral-900 text-white">
                    {m.name} ({m.releaseYear})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Cover Material & Finish Selection */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-neutral-200 uppercase tracking-wider block">
              3. Choose Finish & Protection Level
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALL_COVER_MATERIALS.map((mat) => {
                const isSelected = selectedMaterial === mat.id;
                return (
                  <button
                    key={mat.id}
                    onClick={() => setSelectedMaterial(mat.id as CoverMaterial)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'border-purple-500 bg-purple-950/30 ring-1 ring-purple-500/30'
                        : 'border-neutral-800 hover:border-neutral-700 bg-neutral-950/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-white">{mat.name}</span>
                      {mat.priceModifier > 0 && (
                        <span className="text-[10px] text-purple-300">
                          +${mat.priceModifier.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-400 line-clamp-1 block">
                      {mat.features[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Quantity & CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              {/* Quantity Stepper */}
              <div className="flex items-center bg-neutral-900 border border-neutral-700 rounded-xl p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-semibold text-white tabular-nums">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                >
                  +
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={handleAdd}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-sm transition-all shadow-lg ${
                  addedNotice
                    ? 'bg-emerald-600 text-white'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700'
                }`}
              >
                {addedNotice ? (
                  <>
                    <Check className="w-4 h-4" /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" /> Add to Cart · ${(unitPrice * quantity).toFixed(2)}
                  </>
                )}
              </button>
            </div>

            {/* Direct Buy Now Button */}
            <button
              onClick={handleDirectBuy}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-sm bg-purple-600 hover:bg-purple-500 text-white shadow-xl shadow-purple-950/40 transition-all"
            >
              <Zap className="w-4 h-4" /> Buy Now with 1-Click Checkout
            </button>
          </div>

          {/* Delivery Estimator */}
          <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300 mb-2">
              <Truck className="w-4 h-4 text-purple-400" /> Check Estimated Delivery to Your Pincode
            </div>
            <form onSubmit={handleCheckDelivery} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter postal code / pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-1 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-xl transition-colors"
              >
                Check
              </button>
            </form>
            {deliveryEstimated && (
              <p className="text-xs text-emerald-400 mt-2 font-medium flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> {deliveryEstimated}
              </p>
            )}
          </div>

          {/* Bulleted Specifications */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Core Protection Specifications
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-400">
              {product.features.map((feat, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="mt-16 pt-12 border-t border-neutral-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Customer Reviews</h2>
            <div className="flex items-center gap-2 mt-1 text-sm text-neutral-400">
              <div className="flex items-center text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <span className="font-semibold text-white">4.9 out of 5</span>
              <span>· Based on {productReviews.length + 120} verified purchases</span>
            </div>
          </div>

          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-xl transition-colors self-start sm:self-auto"
          >
            {showReviewForm ? 'Cancel Review' : 'Write a Review'}
          </button>
        </div>

        {/* Review Form Modal/Drawer */}
        {showReviewForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 mb-8 max-w-xl space-y-4"
          >
            <h3 className="text-base font-bold text-white">Share Your Experience</h3>
            <div>
              <label className="text-xs text-neutral-400 block mb-1">Your Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setUserReviewRating(star)}
                    className="p-1 text-amber-400"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= userReviewRating ? 'fill-amber-400' : 'text-neutral-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-neutral-400 block mb-1">Your Name</label>
              <input
                type="text"
                required
                value={userReviewName}
                onChange={(e) => setUserReviewName(e.target.value)}
                placeholder="e.g. Alex M."
                className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-400 block mb-1">Headline / Title</label>
              <input
                type="text"
                required
                value={userReviewTitle}
                onChange={(e) => setUserReviewTitle(e.target.value)}
                placeholder="e.g. Fits my phone like a glove!"
                className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-400 block mb-1">Review Comments</label>
              <textarea
                required
                rows={3}
                value={userReviewComment}
                onChange={(e) => setUserReviewComment(e.target.value)}
                placeholder="Tell us about the texture, drop protection, and print quality..."
                className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white rounded-xl"
            >
              Submit Review
            </button>
          </form>
        )}

        {/* Reviews List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {productReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">{rev.userName}</span>
                  {rev.verifiedPurchase && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
                      Verified Purchase
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-neutral-500">{rev.date}</span>
              </div>

              <div className="flex items-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= rev.rating ? 'fill-amber-400' : 'text-neutral-700'
                    }`}
                  />
                ))}
              </div>

              <h4 className="text-sm font-semibold text-white">{rev.title}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">{rev.comment}</p>

              {rev.modelUsed && (
                <div className="text-[10px] text-neutral-500 pt-1">
                  Model verified: <span className="text-neutral-300">{rev.modelUsed}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Related Products Carousel */}
      <div className="mt-16 pt-12 border-t border-neutral-800">
        <h2 className="text-xl font-bold text-white mb-6">You May Also Like</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {relatedProducts.map((rel) => (
            <div
              key={rel.id}
              onClick={() => onSelectProduct(rel)}
              className="bg-neutral-900/40 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-3 cursor-pointer transition-all group"
            >
              <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-neutral-950">
                <img
                  src={rel.image}
                  alt={rel.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-[10px] uppercase font-semibold text-purple-400 block mb-1">
                {rel.category}
              </span>
              <h3 className="text-xs font-semibold text-white truncate mb-1">{rel.name}</h3>
              <span className="text-xs font-bold text-white tabular-nums">${rel.price.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
