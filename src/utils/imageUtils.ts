export interface CompressedImageResult {
  file: File;
  dataUrl: string;
  sizeKb: number;
  width: number;
  height: number;
}

const DEFAULT_MAX_DIMENSION = 960;
const DEFAULT_MAX_DATA_URL_CHARS = 240_000;

/**
 * Validates whether a URL is safe and renderable inside an <img> tag.
 */
export function isDisplayableImageUrl(url?: string | null): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)
  );
}

/**
 * Loads an image File/Blob into an HTMLImageElement cleanly.
 */
function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('This file could not be read as an image. Please choose a JPG, PNG, or WebP photo.'));
    };
    img.src = objectUrl;
  });
}

function dataUrlToFile(dataUrl: string, baseName: string): File {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/data:(.*?);base64/);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const binary = atob(parts[1] || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const safeName = baseName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 48) || 'civic_photo';
  return new File([bytes], `${safeName}.jpg`, { type: mime });
}

/**
 * Compresses any supported image File/Blob into a crisp, browser-safe JPEG data URL and File.
 * Ensures the resulting data URL fits well below Firestore's document limit as a reliable fallback
 * when Firebase Storage is unavailable.
 */
export async function compressImageToJpeg(
  input: File | Blob,
  options?: {
    fileName?: string;
    maxDimension?: number;
    maxDataUrlChars?: number;
  }
): Promise<CompressedImageResult> {
  const maxDimStart = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const maxChars = options?.maxDataUrlChars ?? DEFAULT_MAX_DATA_URL_CHARS;
  const fileName = options?.fileName || (input instanceof File ? input.name : `civic_photo_${Date.now()}.jpg`);

  const img = await loadImageFromBlob(input);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  if (!srcW || !srcH) {
    throw new Error('Selected image has invalid dimensions. Please try another photo.');
  }

  const attempts: { maxDim: number; quality: number }[] = [
    { maxDim: maxDimStart, quality: 0.78 },
    { maxDim: Math.min(maxDimStart, 840), quality: 0.68 },
    { maxDim: Math.min(maxDimStart, 720), quality: 0.58 },
    { maxDim: 600, quality: 0.5 },
  ];

  let chosenDataUrl = '';
  let outW = srcW;
  let outH = srcH;

  for (const step of attempts) {
    const scale = Math.min(1, step.maxDim / Math.max(srcW, srcH));
    outW = Math.max(1, Math.round(srcW * scale));
    outH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to process image in this browser.');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, 0, 0, outW, outH);

    const dataUrl = canvas.toDataURL('image/jpeg', step.quality);
    chosenDataUrl = dataUrl;
    if (dataUrl.length <= maxChars) {
      break;
    }
  }

  const file = dataUrlToFile(chosenDataUrl, fileName);
  return {
    file,
    dataUrl: chosenDataUrl,
    sizeKb: Math.max(1, Math.round(file.size / 1024)),
    width: outW,
    height: outH,
  };
}
