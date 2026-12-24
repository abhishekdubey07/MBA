import React, { useState, useRef } from 'react';
import { SmartphoneBrand, SmartphoneModelInfo, CoverMaterial, CustomDesignConfig, CartItem } from '../types';
import { SUPPORTED_BRANDS, ALL_MODELS, getModelsByBrand, ALL_COVER_MATERIALS } from '../utils/models';
import { PhoneCaseMockup } from './PhoneCaseMockup';
import { CYBER_GEOMETRIC_IMAGE, ANIME_WARRIOR_IMAGE, LUXURY_MARBLE_IMAGE, HERO_IMAGE } from '../data/products';
import { 
  Upload, 
  RotateCw, 
  ZoomIn, 
  Type, 
  Sparkles, 
  Layers, 
  Smartphone, 
  Check, 
  Eye, 
  ShoppingCart,
  Maximize2,
  RefreshCw,
  Palette
} from 'lucide-react';

interface CustomDesignerProps {
  onAddToCart: (item: CartItem) => void;
  initialBrand?: SmartphoneBrand;
  initialModelId?: string;
  onNavigateToShop?: () => void;
}

const PRESET_ARTWORKS = [
  { id: 'art-cyber', name: 'Cyber Polygon', url: CYBER_GEOMETRIC_IMAGE },
  { id: 'art-anime', name: 'Neo-Tokyo Warrior', url: ANIME_WARRIOR_IMAGE },
  { id: 'art-marble', name: 'Carrara Marble', url: LUXURY_MARBLE_IMAGE },
  { id: 'art-aura', name: 'Aura Studio Gradient', url: HERO_IMAGE },
];

const PRESET_FONTS: { id: CustomDesignConfig['textFont']; label: string }[] = [
  { id: 'Outfit', label: 'Outfit Bold' },
  { id: 'Plus Jakarta Sans', label: 'Clean Modern' },
  { id: 'serif', label: 'Luxury Serif' },
  { id: 'cursive', label: 'Signature Script' },
  { id: 'JetBrains Mono', label: 'Cyber Mono' },
];

const PRESET_COLORS = [
  { hex: '#ffffff', name: 'Pure White' },
  { hex: '#a855f7', name: 'Aura Purple' },
  { hex: '#38bdf8', name: 'Cyber Cyan' },
  { hex: '#facc15', name: 'Gold Foil' },
  { hex: '#f43f5e', name: 'Crimson' },
  { hex: '#10b981', name: 'Emerald' },
  { hex: '#171717', name: 'Obsidian Black' },
];

export const CustomDesigner: React.FC<CustomDesignerProps> = ({
  onAddToCart,
  initialBrand = 'Apple iPhone',
  initialModelId,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<SmartphoneBrand>(initialBrand);
  
  const brandModels = getModelsByBrand(selectedBrand);
  const [selectedModel, setSelectedModel] = useState<SmartphoneModelInfo>(() => {
    if (initialModelId) {
      const found = ALL_MODELS.find(m => m.id === initialModelId);
      if (found) return found;
    }
    return brandModels[0] || ALL_MODELS[0];
  });

  const [selectedMaterial, setSelectedMaterial] = useState<CoverMaterial>('Matte Hard Polycarbonate');
  const [uploadedImage, setUploadedImage] = useState<string | null>(CYBER_GEOMETRIC_IMAGE);
  const [activeTab, setActiveTab] = useState<'device' | 'photo' | 'text' | 'finish'>('photo');

  // Image transform controls
  const [scale, setScale] = useState<number>(1.0);
  const [rotation, setRotation] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');

  // Text controls
  const [customText, setCustomText] = useState<string>('AURA');
  const [textFont, setTextFont] = useState<CustomDesignConfig['textFont']>('Outfit');
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [textSize, setTextSize] = useState<number>(22);
  const [textPosition, setTextPosition] = useState<'top' | 'center' | 'bottom'>('bottom');

  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBrandChange = (brand: SmartphoneBrand) => {
    setSelectedBrand(brand);
    const models = getModelsByBrand(brand);
    if (models.length > 0) {
      setSelectedModel(models[0]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedImage(event.target.result as string);
          // reset scale & offsets
          setScale(1.0);
          setOffsetX(0);
          setOffsetY(0);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const currentMaterialInfo = ALL_COVER_MATERIALS.find(m => m.id === selectedMaterial) || ALL_COVER_MATERIALS[0];
  const basePrice = 24.99;
  const totalPrice = Number((basePrice + currentMaterialInfo.priceModifier).toFixed(2));

  const handleAddToCart = () => {
    const customConfig: CustomDesignConfig = {
      brand: selectedBrand,
      model: selectedModel.name,
      material: selectedMaterial,
      uploadedImageUrl: uploadedImage || undefined,
      imageTransform: {
        scale,
        rotation,
        x: offsetX,
        y: offsetY,
        fit: fitMode,
      },
      customText: customText.trim() || undefined,
      textColor,
      textFont,
      textSize,
      textPosition,
    };

    const cartItem: CartItem = {
      id: `custom-${Date.now()}`,
      title: `Custom Design Case - ${selectedModel.name}`,
      price: totalPrice,
      originalPrice: totalPrice + 10,
      quantity: 1,
      image: uploadedImage || HERO_IMAGE,
      brand: selectedBrand,
      model: selectedModel.name,
      material: selectedMaterial,
      isCustom: true,
      customDesign: customConfig,
    };

    onAddToCart(cartItem);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2500);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header section */}
      <div className="mb-8 border-b border-neutral-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
            Interactive Design Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mt-1">
            Personalize Your Smartphone Cover
          </h1>
          <p className="text-sm text-neutral-400 mt-2 max-w-2xl">
            Choose your device model, upload custom photos or pick from curated artwork, customize typography, and inspect the real-time realistic 3D case mockup before printing.
          </p>
        </div>

        {/* Pricing badge */}
        <div className="flex items-center gap-4 bg-neutral-900 border border-neutral-800 px-5 py-3 rounded-2xl self-start md:self-auto">
          <div>
            <span className="text-xs text-neutral-400 block">Custom Print Price</span>
            <span className="text-2xl font-bold text-white tabular-nums">${totalPrice.toFixed(2)}</span>
          </div>
          <button
            onClick={handleAddToCart}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg ${
              addedSuccess
                ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/40'
            }`}
          >
            {addedSuccess ? (
              <>
                <Check className="w-4 h-4" /> Added to Cart!
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Designer Grid: Left is Mockup Preview, Right is Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Phone Mockup (Sticky) */}
        <div className="lg:col-span-5 flex flex-col items-center bg-neutral-900/70 border border-neutral-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-sm lg:sticky lg:top-24">
          <div className="w-full flex items-center justify-between mb-4 text-xs text-neutral-400">
            <span className="font-medium text-white">{selectedModel.name}</span>
            <span>{selectedMaterial}</span>
          </div>

          {/* Central Mockup Container */}
          <div className="w-64 sm:w-72 my-2 relative">
            <PhoneCaseMockup
              model={selectedModel}
              material={selectedMaterial}
              customDesign={{
                uploadedImageUrl: uploadedImage || undefined,
                imageTransform: { scale, rotation, x: offsetX, y: offsetY, fit: fitMode },
                customText,
                textColor,
                textFont,
                textSize,
                textPosition,
              }}
            />
          </div>

          {/* Quick Mockup Actions */}
          <div className="flex items-center gap-3 mt-6 pt-4 border-t border-neutral-800/80 w-full justify-center">
            <button
              onClick={() => setIsPreviewModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-purple-400" /> Full Preview
            </button>
            <button
              onClick={() => {
                setScale(1);
                setRotation(0);
                setOffsetX(0);
                setOffsetY(0);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-neutral-400" /> Reset Framing
            </button>
          </div>

          <p className="text-[11px] text-neutral-500 text-center mt-3">
            * 300+ DPI Japanese sublimation print. Anti-yellowing and 10ft drop tested.
          </p>
        </div>

        {/* Right Column: Multi-tab Customization Controls */}
        <div className="lg:col-span-7 bg-neutral-900/50 border border-neutral-800 rounded-3xl p-6 sm:p-8">
          {/* Studio Navigation Tabs */}
          <div className="flex items-center gap-2 p-1.5 bg-neutral-950 rounded-2xl border border-neutral-800 mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('photo')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                activeTab === 'photo'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Upload className="w-4 h-4" /> 1. Upload Photo / Art
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                activeTab === 'text'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Type className="w-4 h-4" /> 2. Add Name / Text
            </button>
            <button
              onClick={() => setActiveTab('device')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                activeTab === 'device'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-4 h-4" /> 3. Select Smartphone
            </button>
            <button
              onClick={() => setActiveTab('finish')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                activeTab === 'finish'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" /> 4. Cover Material
            </button>
          </div>

          {/* Tab 1: Upload Photo / Artwork */}
          {activeTab === 'photo' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-semibold text-white mb-1">Upload Your Image or Photo</h3>
                <p className="text-xs text-neutral-400">
                  Upload high-resolution PNG, JPG, or SVG files. Family memories, pet portraits, artwork, or logos.
                </p>
              </div>

              {/* Upload Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-neutral-700 hover:border-purple-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-neutral-950/60 flex flex-col items-center justify-center gap-3"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-full bg-purple-950/60 border border-purple-800/80 flex items-center justify-center text-purple-400">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-sm font-medium text-white block">
                    Click to browse or drop image here
                  </span>
                  <span className="text-xs text-neutral-400">Supports JPG, PNG, WEBP (Max 25MB)</span>
                </div>
              </div>

              {/* Or Select from Presets */}
              <div>
                <span className="text-xs font-semibold text-neutral-300 block mb-3 uppercase tracking-wider">
                  Or pick from curated studio artwork
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PRESET_ARTWORKS.map((art) => (
                    <button
                      key={art.id}
                      onClick={() => setUploadedImage(art.url)}
                      className={`relative rounded-xl overflow-hidden border-2 text-left p-1 transition-all ${
                        uploadedImage === art.url
                          ? 'border-purple-500 ring-2 ring-purple-500/30'
                          : 'border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <img
                        src={art.url}
                        alt={art.name}
                        className="w-full h-20 object-cover rounded-lg"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[11px] font-medium text-neutral-200 mt-1 block truncate">
                        {art.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Transform Fine-Tuning */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
                <span className="text-xs font-semibold text-neutral-200 uppercase tracking-wider block">
                  Framing & Scaling Adjustments
                </span>

                {/* Scale slider */}
                <div>
                  <div className="flex justify-between text-xs text-neutral-400 mb-1">
                    <span>Zoom Scale</span>
                    <span>{scale.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.05"
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                {/* Rotation slider */}
                <div>
                  <div className="flex justify-between text-xs text-neutral-400 mb-1">
                    <span>Rotation</span>
                    <span>{rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="5"
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                {/* Offset sliders */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-xs text-neutral-400 mb-1">
                      <span>Horizontal (X)</span>
                      <span>{offsetX}px</span>
                    </div>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      step="2"
                      value={offsetX}
                      onChange={(e) => setOffsetX(parseInt(e.target.value))}
                      className="w-full accent-purple-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-neutral-400 mb-1">
                      <span>Vertical (Y)</span>
                      <span>{offsetY}px</span>
                    </div>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      step="2"
                      value={offsetY}
                      onChange={(e) => setOffsetY(parseInt(e.target.value))}
                      className="w-full accent-purple-500"
                    />
                  </div>
                </div>

                {/* Fit Mode */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-neutral-300">Image Fit Mode</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFitMode('cover')}
                      className={`px-3 py-1 text-xs rounded-lg border ${
                        fitMode === 'cover'
                          ? 'border-purple-500 bg-purple-950/50 text-white'
                          : 'border-neutral-800 text-neutral-400'
                      }`}
                    >
                      Fill Cover
                    </button>
                    <button
                      onClick={() => setFitMode('contain')}
                      className={`px-3 py-1 text-xs rounded-lg border ${
                        fitMode === 'contain'
                          ? 'border-purple-500 bg-purple-950/50 text-white'
                          : 'border-neutral-800 text-neutral-400'
                      }`}
                    >
                      Fit Whole
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Custom Text / Name Typography */}
          {activeTab === 'text' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-semibold text-white mb-1">Add Name, Monogram, or Quote</h3>
                <p className="text-xs text-neutral-400">
                  Custom high-relief dimensional text rendered across your phone cover.
                </p>
              </div>

              {/* Input text */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-1">
                  Custom Text (Up to 24 characters)
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="e.g. YOUR NAME or INITIALS"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Font picker */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Typography Style
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESET_FONTS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setTextFont(f.id)}
                      className={`p-2.5 rounded-xl border text-xs font-medium text-center transition-all ${
                        textFont === f.id
                          ? 'border-purple-500 bg-purple-950/60 text-white'
                          : 'border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color picker */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Text Color
                </label>
                <div className="flex items-center gap-3 flex-wrap">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      onClick={() => setTextColor(c.hex)}
                      title={c.name}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        textColor === c.hex ? 'scale-110 border-purple-500' : 'border-neutral-700'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Position & Size */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-300 block mb-2">
                    Vertical Position
                  </label>
                  <div className="flex gap-2">
                    {(['top', 'center', 'bottom'] as const).map((pos) => (
                      <button
                        key={pos}
                        onClick={() => setTextPosition(pos)}
                        className={`flex-1 py-1.5 text-xs rounded-lg capitalize border ${
                          textPosition === pos
                            ? 'border-purple-500 bg-purple-950/50 text-white'
                            : 'border-neutral-800 text-neutral-400'
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-neutral-400 mb-1">
                    <span className="font-semibold text-neutral-300">Text Size</span>
                    <span>{textSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="14"
                    max="36"
                    value={textSize}
                    onChange={(e) => setTextSize(parseInt(e.target.value))}
                    className="w-full accent-purple-500 mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Select Smartphone Brand & Model */}
          {activeTab === 'device' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-semibold text-white mb-1">Select Your Smartphone Brand</h3>
                <p className="text-xs text-neutral-400">
                  Precision laser cutouts tailored to each phone's exact camera bump and buttons.
                </p>
              </div>

              {/* Brand Pills Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUPPORTED_BRANDS.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => handleBrandChange(b.id)}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      selectedBrand === b.id
                        ? 'border-purple-500 bg-purple-950/40 text-white font-semibold'
                        : 'border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="block text-white font-medium">{b.name}</span>
                    <span className="text-[10px] text-neutral-500">{b.popularCount} models</span>
                  </button>
                ))}
              </div>

              {/* Exact Model Dropdown / Grid */}
              <div className="mt-4">
                <label className="text-xs font-semibold text-neutral-300 block mb-2">
                  Select {selectedBrand} Model
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-2">
                  {brandModels.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedModel(m)}
                      className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                        selectedModel.id === m.id
                          ? 'border-purple-500 bg-purple-950/60 text-white font-semibold'
                          : 'border-neutral-800 text-neutral-300 hover:border-neutral-700'
                      }`}
                    >
                      <div>
                        <span className="block font-medium">{m.name}</span>
                        <span className="text-[10px] text-neutral-400">
                          Released {m.releaseYear} · Cutout: {m.cameraCutoutType}
                        </span>
                      </div>
                      {selectedModel.id === m.id && (
                        <Check className="w-4 h-4 text-purple-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Cover Material Finish */}
          {activeTab === 'finish' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-white mb-1">Choose Material & Finish</h3>
                <p className="text-xs text-neutral-400">
                  Select the structural protection level and tactile texture.
                </p>
              </div>

              <div className="space-y-3">
                {ALL_COVER_MATERIALS.map((mat) => {
                  const isSelected = selectedMaterial === mat.id;
                  return (
                    <div
                      key={mat.id}
                      onClick={() => setSelectedMaterial(mat.id as CoverMaterial)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-purple-500 bg-purple-950/30 ring-1 ring-purple-500/40'
                          : 'border-neutral-800 hover:border-neutral-700 bg-neutral-950/40'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">{mat.name}</span>
                            {mat.priceModifier === 0 ? (
                              <span className="text-[10px] text-emerald-400 font-medium bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
                                Included
                              </span>
                            ) : (
                              <span className="text-[10px] text-purple-300 font-medium bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-800/40">
                                +${mat.priceModifier.toFixed(2)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-400 mt-1">{mat.description}</p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'border-purple-500 bg-purple-600 text-white'
                              : 'border-neutral-700'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                      </div>

                      {/* Feature specs */}
                      <div className="flex items-center gap-3 mt-3 text-[11px] text-neutral-400 flex-wrap">
                        {mat.features.map((feat, idx) => (
                          <span key={idx} className="flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-purple-400" />
                            {feat}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Next / Add to Cart CTA */}
          <div className="mt-8 pt-6 border-t border-neutral-800 flex items-center justify-between">
            <div className="text-xs text-neutral-400">
              Selected: <strong className="text-white">{selectedModel.name}</strong> ·{' '}
              <span className="text-neutral-300">{selectedMaterial}</span>
            </div>

            <button
              onClick={handleAddToCart}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-xl ${
                addedSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-purple-600 hover:bg-purple-500 text-white'
              }`}
            >
              {addedSuccess ? (
                <>
                  <Check className="w-4 h-4" /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" /> Add Custom Cover (${totalPrice.toFixed(2)})
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full Preview Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 max-w-md w-full relative">
            <button
              onClick={() => setIsPreviewModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-2 rounded-full hover:bg-neutral-800"
            >
              ✕
            </button>

            <h3 className="text-lg font-bold text-white text-center mb-1">Final Design Preview</h3>
            <p className="text-xs text-neutral-400 text-center mb-6">
              {selectedBrand} {selectedModel.name} · {selectedMaterial}
            </p>

            <div className="w-64 mx-auto my-4">
              <PhoneCaseMockup
                model={selectedModel}
                material={selectedMaterial}
                customDesign={{
                  uploadedImageUrl: uploadedImage || undefined,
                  imageTransform: { scale, rotation, x: offsetX, y: offsetY, fit: fitMode },
                  customText,
                  textColor,
                  textFont,
                  textSize,
                  textPosition,
                }}
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsPreviewModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-neutral-700 text-xs font-semibold text-neutral-300 hover:bg-neutral-800"
              >
                Continue Editing
              </button>
              <button
                onClick={() => {
                  handleAddToCart();
                  setIsPreviewModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white"
              >
                Add to Cart (${totalPrice.toFixed(2)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
