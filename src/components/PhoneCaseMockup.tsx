import React from 'react';
import { SmartphoneModelInfo, CoverMaterial, CustomDesignConfig } from '../types';

interface PhoneCaseMockupProps {
  model: SmartphoneModelInfo;
  material: CoverMaterial;
  imageSrc?: string;
  customDesign?: Partial<CustomDesignConfig>;
  className?: string;
  showBackdropShadow?: boolean;
  interactive?: boolean;
  onImageDrag?: (dx: number, dy: number) => void;
  aspectHeight?: string;
}

export const PhoneCaseMockup: React.FC<PhoneCaseMockupProps> = ({
  model,
  material,
  imageSrc,
  customDesign,
  className = '',
  showBackdropShadow = true,
  interactive = false,
  onImageDrag,
}) => {
  const isShockproof = material === 'Shockproof Armor';
  const isClear = material === 'Clear MagSafe Hybrid';
  const isGlossy = material === 'Glossy Glass Finish';
  const isSilicone = material === 'Soft-Touch Silicone';

  const currentImage = customDesign?.uploadedImageUrl || customDesign?.presetPattern || imageSrc;
  const imageTransform = customDesign?.imageTransform || { scale: 1, rotation: 0, x: 0, y: 0, fit: 'cover' };
  const customText = customDesign?.customText;
  const textColor = customDesign?.textColor || '#ffffff';
  const textFont = customDesign?.textFont || 'Outfit';
  const textPosition = customDesign?.textPosition || 'bottom';

  // Render authentic camera cutouts
  const renderCameraCutout = () => {
    switch (model.cameraCutoutType) {
      case 'iphone-triple':
        return (
          <div className="absolute top-4 left-4 w-24 h-24 bg-neutral-900/95 backdrop-blur-sm rounded-3xl p-2.5 shadow-2xl border border-neutral-700/80 z-20 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div className="w-8 h-8 rounded-full bg-black border-2 border-neutral-600 flex items-center justify-center shadow-inner">
                <div className="w-4 h-4 rounded-full bg-blue-950/80 border border-blue-400/30" />
              </div>
              <div className="w-8 h-8 rounded-full bg-black border-2 border-neutral-600 flex items-center justify-center shadow-inner">
                <div className="w-4 h-4 rounded-full bg-blue-950/80 border border-blue-400/30" />
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="w-8 h-8 rounded-full bg-black border-2 border-neutral-600 flex items-center justify-center shadow-inner">
                <div className="w-4 h-4 rounded-full bg-blue-950/80 border border-blue-400/30" />
              </div>
              <div className="flex flex-col items-center justify-center w-8 gap-1.5">
                <div className="w-3 h-3 rounded-full bg-amber-100 border border-amber-300 shadow-sm" />
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-800 border border-neutral-600" />
              </div>
            </div>
          </div>
        );

      case 'iphone-dual':
        return (
          <div className="absolute top-4 left-4 w-12 h-24 bg-neutral-900/95 rounded-full p-1.5 shadow-2xl border border-neutral-700/80 z-20 flex flex-col justify-between items-center">
            <div className="w-8 h-8 rounded-full bg-black border-2 border-neutral-600 flex items-center justify-center shadow-inner">
              <div className="w-4 h-4 rounded-full bg-blue-950/80 border border-blue-400/30" />
            </div>
            <div className="w-8 h-8 rounded-full bg-black border-2 border-neutral-600 flex items-center justify-center shadow-inner">
              <div className="w-4 h-4 rounded-full bg-blue-950/80 border border-blue-400/30" />
            </div>
          </div>
        );

      case 'samsung-vertical':
        return (
          <div className="absolute top-5 left-4 flex flex-col gap-2 z-20">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-7 h-7 rounded-full bg-neutral-900/90 border-2 border-neutral-700 flex items-center justify-center shadow-lg">
                <div className="w-4 h-4 rounded-full bg-black border border-neutral-600 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-blue-900/80" />
                </div>
              </div>
            ))}
            <div className="w-4 h-4 rounded-full bg-amber-100 border border-amber-400 ml-1.5 shadow-sm" />
          </div>
        );

      case 'pixel-visor':
        return (
          <div className="absolute top-6 inset-x-2 h-14 bg-neutral-900/95 rounded-2xl shadow-xl border border-neutral-700/80 z-20 flex items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-black border border-neutral-600 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-blue-950" />
              </div>
              <div className="w-7 h-7 rounded-full bg-black border border-neutral-600 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-blue-950" />
              </div>
            </div>
            <div className="w-3.5 h-3.5 rounded-full bg-amber-100 border border-amber-300" />
          </div>
        );

      case 'oneplus-circle':
        return (
          <div className="absolute top-5 left-5 w-24 h-24 rounded-full bg-neutral-900/95 border-2 border-neutral-700 shadow-2xl z-20 flex flex-wrap items-center justify-center p-2 gap-1">
            <div className="w-8 h-8 rounded-full bg-black border border-neutral-600 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-blue-950" />
            </div>
            <div className="w-8 h-8 rounded-full bg-black border border-neutral-600 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-blue-950" />
            </div>
            <div className="w-8 h-8 rounded-full bg-black border border-neutral-600 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-blue-950" />
            </div>
            <div className="w-4 h-4 rounded-full bg-amber-100 border border-amber-300" />
          </div>
        );

      case 'nothing-glyph':
        return (
          <div className="absolute top-5 left-5 z-20 flex flex-col gap-2">
            <div className="w-16 h-8 rounded-full bg-neutral-900/90 border border-neutral-700 flex items-center justify-around px-1 shadow-md">
              <div className="w-5 h-5 rounded-full bg-black border border-neutral-600" />
              <div className="w-5 h-5 rounded-full bg-black border border-neutral-600" />
            </div>
            {/* Glyph strip graphic */}
            <div className="w-20 h-0.5 bg-white/40 shadow-[0_0_8px_rgba(255,255,255,0.8)] rounded-full mt-2" />
          </div>
        );

      default:
        return (
          <div className="absolute top-5 inset-x-0 mx-auto w-16 h-20 bg-neutral-900/95 rounded-2xl border border-neutral-700 shadow-xl z-20 flex flex-col items-center justify-center gap-2">
            <div className="w-6 h-6 rounded-full bg-black border border-neutral-600" />
            <div className="w-6 h-6 rounded-full bg-black border border-neutral-600" />
          </div>
        );
    }
  };

  return (
    <div
      className={`relative select-none flex items-center justify-center ${className}`}
      style={{
        aspectRatio: `${model.aspectRatio || 0.49}`,
        maxWidth: '100%',
      }}
    >
      {/* Dynamic 3D ambient shadow */}
      {showBackdropShadow && (
        <div className="absolute inset-x-8 -bottom-6 h-10 bg-black/60 blur-xl rounded-full pointer-events-none" />
      )}

      {/* Outer Case Chassis */}
      <div
        className={`relative w-full h-full overflow-hidden transition-all duration-300 ${
          isShockproof
            ? 'rounded-[44px] p-2 bg-neutral-900 border-4 border-neutral-800 shadow-2xl ring-1 ring-purple-900/40'
            : isClear
            ? 'rounded-[40px] p-1.5 bg-gradient-to-b from-white/20 to-neutral-900/80 border-2 border-white/30 backdrop-blur-md shadow-2xl'
            : isSilicone
            ? 'rounded-[38px] p-1.5 bg-neutral-800 border-2 border-neutral-700 shadow-xl'
            : 'rounded-[38px] p-1 bg-neutral-900 border border-neutral-700/80 shadow-2xl'
        }`}
      >
        {/* Shockproof Corner Armor Bumper Cushions */}
        {isShockproof && (
          <>
            <div className="absolute -top-1 -left-1 w-6 h-6 bg-purple-600 rounded-br-xl rounded-tl-[16px] shadow-sm z-30 opacity-80" />
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-purple-600 rounded-bl-xl rounded-tr-[16px] shadow-sm z-30 opacity-80" />
            <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-purple-600 rounded-tr-xl rounded-bl-[16px] shadow-sm z-30 opacity-80" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-purple-600 rounded-tl-xl rounded-br-[16px] shadow-sm z-30 opacity-80" />
          </>
        )}

        {/* Inner Phone Case Surface */}
        <div
          className={`relative w-full h-full overflow-hidden ${
            isShockproof ? 'rounded-[36px]' : 'rounded-[34px]'
          } bg-neutral-950 flex flex-col justify-between`}
        >
          {/* Base Background / User Image Layer */}
          {currentImage ? (
            <div
              className="absolute inset-0 z-10 transition-transform duration-75"
              style={{
                transform: `translate(${imageTransform.x}px, ${imageTransform.y}px) rotate(${imageTransform.rotation}deg) scale(${imageTransform.scale})`,
                transformOrigin: 'center center',
              }}
            >
              <img
                src={currentImage}
                alt={`${model.name} case artwork`}
                className={`w-full h-full ${
                  imageTransform.fit === 'contain' ? 'object-contain' : 'object-cover'
                }`}
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <div className="absolute inset-0 z-10 bg-gradient-to-tr from-neutral-950 via-purple-950/40 to-neutral-900 flex items-center justify-center p-6 text-center">
              <div className="text-neutral-500 text-xs">
                <span className="block font-semibold text-neutral-300 mb-1">Blank Canvas</span>
                Upload your photo or choose a design
              </div>
            </div>
          )}

          {/* MagSafe Magnet Ring Overlay (if Clear MagSafe or MagSafe option) */}
          {isClear && (
            <div className="absolute inset-0 z-15 flex items-center justify-center pointer-events-none">
              <div className="w-32 h-32 rounded-full border-4 border-white/60 shadow-[0_0_12px_rgba(255,255,255,0.4)] flex flex-col items-center justify-end pb-3">
                <div className="w-1.5 h-6 bg-white/70 rounded-full" />
              </div>
            </div>
          )}

          {/* Camera Cutout */}
          {renderCameraCutout()}

          {/* Glossy Specular Diagonal Light Sheen */}
          {isGlossy && (
            <div className="absolute inset-0 z-25 pointer-events-none bg-gradient-to-tr from-transparent via-white/15 to-transparent transform -skew-x-12 translate-x-4" />
          )}

          {/* Matte Satin Subtle Vignette */}
          {!isGlossy && (
            <div className="absolute inset-0 z-25 pointer-events-none shadow-[inset_0_0_24px_rgba(0,0,0,0.6)]" />
          )}

          {/* Inner Protective Raised Edge Bezel */}
          <div className="absolute inset-0 z-25 pointer-events-none border border-black/40 rounded-[34px]" />

          {/* Custom Text Overlay */}
          {customText && customText.trim().length > 0 && (
            <div
              className={`absolute inset-x-4 z-20 text-center pointer-events-none transition-all ${
                textPosition === 'top'
                  ? 'top-28'
                  : textPosition === 'center'
                  ? 'top-1/2 -translate-y-1/2'
                  : 'bottom-8'
              }`}
            >
              <span
                style={{
                  fontFamily: textFont === 'serif' ? 'serif' : textFont === 'cursive' ? 'cursive' : textFont === 'JetBrains Mono' ? 'JetBrains Mono, monospace' : 'Outfit, sans-serif',
                  color: textColor,
                  textShadow: '0 2px 10px rgba(0,0,0,0.9), 0 0 2px #000',
                  fontSize: `${customDesign?.textSize || 20}px`,
                  letterSpacing: '0.08em',
                  fontWeight: 700,
                  display: 'inline-block',
                }}
                className="px-2 py-0.5 uppercase tracking-wider"
              >
                {customText}
              </span>
            </div>
          )}

          {/* Subtle Aura Branding Logo in bottom center */}
          <div className="absolute bottom-2 inset-x-0 z-20 flex justify-center pointer-events-none">
            <span className="text-[9px] tracking-[0.25em] font-medium text-white/30 uppercase">
              AURA
            </span>
          </div>
        </div>
      </div>

      {/* Side Hardware Buttons Silhouette (Power & Volume) */}
      <div className="absolute -left-1 top-24 w-1 h-8 bg-neutral-700 rounded-l-sm" />
      <div className="absolute -left-1 top-36 w-1 h-8 bg-neutral-700 rounded-l-sm" />
      <div className="absolute -right-1 top-28 w-1 h-12 bg-neutral-700 rounded-r-sm" />
    </div>
  );
};
