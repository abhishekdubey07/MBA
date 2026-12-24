import { SmartphoneBrand, SmartphoneModelInfo } from '../types';

export const SUPPORTED_BRANDS: { id: SmartphoneBrand; name: string; popularCount: number; logoText: string }[] = [
  { id: 'Apple iPhone', name: 'Apple iPhone', popularCount: 18, logoText: 'Apple' },
  { id: 'Samsung Galaxy', name: 'Samsung Galaxy', popularCount: 22, logoText: 'Samsung' },
  { id: 'OnePlus', name: 'OnePlus', popularCount: 14, logoText: 'OnePlus' },
  { id: 'Google Pixel', name: 'Google Pixel', popularCount: 12, logoText: 'Google' },
  { id: 'Xiaomi', name: 'Xiaomi', popularCount: 10, logoText: 'Xiaomi' },
  { id: 'Redmi', name: 'Redmi', popularCount: 15, logoText: 'Redmi' },
  { id: 'Realme', name: 'Realme', popularCount: 14, logoText: 'Realme' },
  { id: 'Vivo', name: 'Vivo', popularCount: 12, logoText: 'Vivo' },
  { id: 'Oppo', name: 'Oppo', popularCount: 11, logoText: 'Oppo' },
  { id: 'Motorola', name: 'Motorola', popularCount: 10, logoText: 'Moto' },
  { id: 'Nothing', name: 'Nothing Phone', popularCount: 4, logoText: 'Nothing' },
  { id: 'Poco', name: 'Poco', popularCount: 9, logoText: 'Poco' },
  { id: 'iQOO', name: 'iQOO', popularCount: 8, logoText: 'iQOO' },
  { id: 'Infinix', name: 'Infinix', popularCount: 7, logoText: 'Infinix' },
  { id: 'Tecno', name: 'Tecno', popularCount: 6, logoText: 'Tecno' },
  { id: 'Asus', name: 'Asus ROG', popularCount: 5, logoText: 'Asus' },
];

export const ALL_MODELS: SmartphoneModelInfo[] = [
  // Apple iPhone
  { id: 'ip-16-pro-max', brand: 'Apple iPhone', name: 'iPhone 16 Pro Max', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'ip-16-pro', brand: 'Apple iPhone', name: 'iPhone 16 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'ip-16-plus', brand: 'Apple iPhone', name: 'iPhone 16 Plus', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'ip-16', brand: 'Apple iPhone', name: 'iPhone 16', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'ip-15-pro-max', brand: 'Apple iPhone', name: 'iPhone 15 Pro Max', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2023 },
  { id: 'ip-15-pro', brand: 'Apple iPhone', name: 'iPhone 15 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2023 },
  { id: 'ip-15', brand: 'Apple iPhone', name: 'iPhone 15', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2023 },
  { id: 'ip-14-pro-max', brand: 'Apple iPhone', name: 'iPhone 14 Pro Max', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2022 },
  { id: 'ip-14-pro', brand: 'Apple iPhone', name: 'iPhone 14 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2022 },
  { id: 'ip-14', brand: 'Apple iPhone', name: 'iPhone 14', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2022 },
  { id: 'ip-13-pro', brand: 'Apple iPhone', name: 'iPhone 13 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2021 },
  { id: 'ip-13', brand: 'Apple iPhone', name: 'iPhone 13', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2021 },

  // Samsung Galaxy
  { id: 'sam-s24-ultra', brand: 'Samsung Galaxy', name: 'Galaxy S24 Ultra', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'sam-s24-plus', brand: 'Samsung Galaxy', name: 'Galaxy S24+', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'sam-s24', brand: 'Samsung Galaxy', name: 'Galaxy S24', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'sam-s23-ultra', brand: 'Samsung Galaxy', name: 'Galaxy S23 Ultra', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.48, releaseYear: 2023 },
  { id: 'sam-s23', brand: 'Samsung Galaxy', name: 'Galaxy S23', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.49, releaseYear: 2023 },
  { id: 'sam-z-flip6', brand: 'Samsung Galaxy', name: 'Galaxy Z Flip 6', cameraCutoutType: 'iphone-dual', aspectRatio: 0.46, releaseYear: 2024 },
  { id: 'sam-z-fold6', brand: 'Samsung Galaxy', name: 'Galaxy Z Fold 6', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.52, releaseYear: 2024 },
  { id: 'sam-a55', brand: 'Samsung Galaxy', name: 'Galaxy A55 5G', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'sam-a35', brand: 'Samsung Galaxy', name: 'Galaxy A35 5G', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.49, releaseYear: 2024 },

  // OnePlus
  { id: 'op-13', brand: 'OnePlus', name: 'OnePlus 13', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'op-12', brand: 'OnePlus', name: 'OnePlus 12', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'op-12r', brand: 'OnePlus', name: 'OnePlus 12R', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'op-11', brand: 'OnePlus', name: 'OnePlus 11', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2023 },
  { id: 'op-nord-4', brand: 'OnePlus', name: 'OnePlus Nord 4', cameraCutoutType: 'iphone-dual', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'op-nord-ce4', brand: 'OnePlus', name: 'OnePlus Nord CE4', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.49, releaseYear: 2024 },

  // Google Pixel
  { id: 'pix-9-pro-xl', brand: 'Google Pixel', name: 'Pixel 9 Pro XL', cameraCutoutType: 'pixel-visor', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'pix-9-pro', brand: 'Google Pixel', name: 'Pixel 9 Pro', cameraCutoutType: 'pixel-visor', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'pix-9', brand: 'Google Pixel', name: 'Pixel 9', cameraCutoutType: 'pixel-visor', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'pix-8-pro', brand: 'Google Pixel', name: 'Pixel 8 Pro', cameraCutoutType: 'pixel-visor', aspectRatio: 0.48, releaseYear: 2023 },
  { id: 'pix-8a', brand: 'Google Pixel', name: 'Pixel 8a', cameraCutoutType: 'pixel-visor', aspectRatio: 0.49, releaseYear: 2024 },

  // Xiaomi & Redmi
  { id: 'mi-14-ultra', brand: 'Xiaomi', name: 'Xiaomi 14 Ultra', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'mi-14', brand: 'Xiaomi', name: 'Xiaomi 14', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'red-note-14-pro', brand: 'Redmi', name: 'Redmi Note 14 Pro+', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'red-note-13-pro', brand: 'Redmi', name: 'Redmi Note 13 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.49, releaseYear: 2023 },
  { id: 'red-13c', brand: 'Redmi', name: 'Redmi 13C', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2023 },

  // Realme
  { id: 'rea-gt-6', brand: 'Realme', name: 'Realme GT 6', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'rea-13-pro', brand: 'Realme', name: 'Realme 13 Pro+', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'rea-12-pro', brand: 'Realme', name: 'Realme 12 Pro+', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },

  // Vivo & iQOO
  { id: 'viv-x100-pro', brand: 'Vivo', name: 'Vivo X100 Pro', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'viv-v40-pro', brand: 'Vivo', name: 'Vivo V40 Pro', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'iqoo-12', brand: 'iQOO', name: 'iQOO 12', cameraCutoutType: 'iphone-triple', aspectRatio: 0.48, releaseYear: 2023 },
  { id: 'iqoo-neo-9', brand: 'iQOO', name: 'iQOO Neo 9 Pro', cameraCutoutType: 'iphone-dual', aspectRatio: 0.48, releaseYear: 2024 },

  // Oppo
  { id: 'opp-find-x7', brand: 'Oppo', name: 'Oppo Find X7 Ultra', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'opp-reno-12', brand: 'Oppo', name: 'Oppo Reno 12 Pro', cameraCutoutType: 'samsung-vertical', aspectRatio: 0.48, releaseYear: 2024 },

  // Motorola
  { id: 'mot-edge-50-ultra', brand: 'Motorola', name: 'Moto Edge 50 Ultra', cameraCutoutType: 'iphone-triple', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'mot-edge-50-pro', brand: 'Motorola', name: 'Moto Edge 50 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'mot-g85', brand: 'Motorola', name: 'Moto G85 5G', cameraCutoutType: 'iphone-dual', aspectRatio: 0.49, releaseYear: 2024 },

  // Nothing
  { id: 'not-phone-2a-plus', brand: 'Nothing', name: 'Nothing Phone (2a) Plus', cameraCutoutType: 'nothing-glyph', aspectRatio: 0.49, releaseYear: 2024 },
  { id: 'not-phone-2', brand: 'Nothing', name: 'Nothing Phone (2)', cameraCutoutType: 'nothing-glyph', aspectRatio: 0.49, releaseYear: 2023 },

  // Poco
  { id: 'poc-f6-pro', brand: 'Poco', name: 'Poco F6 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'poc-x6-pro', brand: 'Poco', name: 'Poco X6 Pro', cameraCutoutType: 'iphone-triple', aspectRatio: 0.48, releaseYear: 2024 },

  // Infinix & Tecno
  { id: 'inf-zero-40', brand: 'Infinix', name: 'Infinix Zero 40 5G', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'inf-gt-20-pro', brand: 'Infinix', name: 'Infinix GT 20 Pro', cameraCutoutType: 'centered-matrix', aspectRatio: 0.48, releaseYear: 2024 },
  { id: 'tec-camon-30', brand: 'Tecno', name: 'Tecno Camon 30 Premier', cameraCutoutType: 'oneplus-circle', aspectRatio: 0.48, releaseYear: 2024 },

  // Asus
  { id: 'asu-rog-8-pro', brand: 'Asus', name: 'Asus ROG Phone 8 Pro', cameraCutoutType: 'centered-matrix', aspectRatio: 0.47, releaseYear: 2024 },
];

export function getModelsByBrand(brand: SmartphoneBrand): SmartphoneModelInfo[] {
  return ALL_MODELS.filter((m) => m.brand === brand);
}

export function getModelById(id: string): SmartphoneModelInfo | undefined {
  return ALL_MODELS.find((m) => m.id === id);
}

export const ALL_COVER_MATERIALS: {
  id: string;
  name: string;
  priceModifier: number;
  description: string;
  features: string[];
}[] = [
  {
    id: 'Matte Hard Polycarbonate',
    name: 'Matte Hard Polycarbonate',
    priceModifier: 0,
    description: 'Ultra-thin, zero-glare, non-slippery satin touch finish with anti-fingerprint coating.',
    features: ['Slim 1.2mm Profile', 'Fade-Proof UV Cure', 'Wireless Charging Compatible'],
  },
  {
    id: 'Glossy Glass Finish',
    name: 'Glossy Glass Finish',
    priceModifier: 2.0,
    description: 'High-gloss tempered finish that amplifies vibrant contrast and color depth.',
    features: ['9H Scratch Resistant', 'Mirror-Like Sheen', 'Vibrant Color Pop'],
  },
  {
    id: 'Shockproof Armor',
    name: 'Shockproof Armor',
    priceModifier: 4.0,
    description: 'Dual-layer bumper with reinforced air-cushion corners for extreme drop impact.',
    features: ['10ft Military Drop Tested', 'Raised 1.5mm Screen Lip', 'Tactile Textured Grip'],
  },
  {
    id: 'Soft-Touch Silicone',
    name: 'Soft-Touch Silicone',
    priceModifier: 1.5,
    description: 'Silky smooth liquid silicone exterior lined with plush microfiber interior.',
    features: ['Plush Microfiber Lining', 'Dust Resistant Oleophobic', 'Ultra-Comfort Grip'],
  },
  {
    id: 'Clear MagSafe Hybrid',
    name: 'Clear MagSafe Hybrid',
    priceModifier: 3.5,
    description: 'Crystal clear back with anti-yellowing Bayer polymer and integrated MagSafe magnet ring.',
    features: ['Anti-Yellowing Formula', '38-Point N52 Neodymium Ring', 'Transparent Border'],
  },
];
