import type { CompressionMode } from '../types/site';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB per source image

export interface CompressionOptions {
  mode: CompressionMode;
  maxWidth?: number;
  quality?: number; // 0.3 - 0.98
}

export interface CompressedImageResult {
  dataUrl: string;
  mimeType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  compressionRatio: number; // percentage saved, e.g. 64
  mode: CompressionMode;
}

export const COMPRESSION_PRESETS: Record<
  CompressionMode,
  { label: string; desc: string; maxWidth: number; quality: number }
> = {
  hd: {
    label: '高清优先',
    desc: '最大宽 1920px，质量 90%，适合大图 Banner 与作品集',
    maxWidth: 1920,
    quality: 0.9,
  },
  balanced: {
    label: '平衡模式',
    desc: '最大宽 1280px，质量 80%，兼顾清晰度与 HTML 体积',
    maxWidth: 1280,
    quality: 0.8,
  },
  compact: {
    label: '小体积优先',
    desc: '最大宽 880px，质量 68%，适合多图图库与快速分享',
    maxWidth: 880,
    quality: 0.68,
  },
};

export function validateImageFile(file: File): string | null {
  const mime = file.type.toLowerCase();
  const extOk = /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!ALLOWED_IMAGE_TYPES.includes(mime) && !extOk) {
    return `不支持的图片格式：${file.name}（仅支持 JPG / JPEG / PNG / WebP）`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `图片过大：${file.name}（单张不能超过 15MB）`;
  }
  return null;
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const header = dataUrl.slice(0, commaIdx);
  const body = dataUrl.slice(commaIdx + 1);
  if (header.includes(';base64')) {
    return Math.ceil((body.length * 3) / 4);
  }
  return new Blob([body]).size;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片解码失败，请确认图片文件未损坏'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取本地图片失败'));
    reader.readAsDataURL(file);
  });
}

export async function compressImageFile(
  file: File,
  options: CompressionOptions
): Promise<CompressedImageResult> {
  const err = validateImageFile(file);
  if (err) throw new Error(err);

  const preset = COMPRESSION_PRESETS[options.mode];
  const maxWidth = options.maxWidth ?? preset.maxWidth;
  const quality = options.quality ?? preset.quality;

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('当前浏览器不支持 Canvas 压缩');
  }

  // Preserve transparency for PNG/WebP if needed; fill white only when outputting JPEG
  const isPng = file.type === 'image/png';
  const outputMime = isPng ? 'image/webp' : 'image/jpeg';

  if (outputMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let dataUrl = canvas.toDataURL(outputMime, quality);
  let actualMime = outputMime;

  // Fallback if browser doesn't support webp encoding
  if (outputMime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
    actualMime = 'image/png';
    dataUrl = canvas.toDataURL('image/png');
  }

  let compressedSize = estimateDataUrlBytes(dataUrl);
  // If compression unexpectedly inflated a tiny image, keep original
  if (compressedSize > file.size && scale === 1) {
    dataUrl = rawDataUrl;
    compressedSize = file.size;
    actualMime = file.type || actualMime;
  }

  const ratio = file.size > 0 ? Math.max(0, Math.round((1 - compressedSize / file.size) * 100)) : 0;

  return {
    dataUrl,
    mimeType: actualMime,
    originalSize: file.size,
    compressedSize,
    width: targetWidth,
    height: targetHeight,
    compressionRatio: ratio,
    mode: options.mode,
  };
}

export async function recompressDataUrl(
  sourceDataUrl: string,
  originalSize: number,
  options: CompressionOptions
): Promise<CompressedImageResult> {
  const preset = COMPRESSION_PRESETS[options.mode];
  const maxWidth = options.maxWidth ?? preset.maxWidth;
  const quality = options.quality ?? preset.quality;

  if (sourceDataUrl.startsWith('data:image/svg+xml')) {
    const sz = estimateDataUrlBytes(sourceDataUrl);
    return {
      dataUrl: sourceDataUrl,
      mimeType: 'image/svg+xml',
      originalSize: originalSize || sz,
      compressedSize: sz,
      width: 1200,
      height: 800,
      compressionRatio: 0,
      mode: options.mode,
    };
  }

  const img = await loadImage(sourceDataUrl);
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 不可用');

  const isAlphaCandidate = sourceDataUrl.startsWith('data:image/png') || sourceDataUrl.startsWith('data:image/webp');
  const outputMime = isAlphaCandidate ? 'image/webp' : 'image/jpeg';
  if (outputMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let dataUrl = canvas.toDataURL(outputMime, quality);
  let actualMime = outputMime;
  if (outputMime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
    actualMime = 'image/jpeg';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  const compressedSize = estimateDataUrlBytes(dataUrl);
  const baseSize = originalSize || estimateDataUrlBytes(sourceDataUrl);
  const ratio = baseSize > 0 ? Math.max(0, Math.round((1 - compressedSize / baseSize) * 100)) : 0;

  return {
    dataUrl,
    mimeType: actualMime,
    originalSize: baseSize,
    compressedSize,
    width: targetWidth,
    height: targetHeight,
    compressionRatio: ratio,
    mode: options.mode,
  };
}
