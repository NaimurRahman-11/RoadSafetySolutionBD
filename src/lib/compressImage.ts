import imageCompression from 'browser-image-compression';

export interface CompressedImageResult {
  fullBlob: Blob;
  thumbBlob: Blob;
  previewUrl: string;
  originalSizeKb: number;
  compressedSizeKb: number;
  thumbSizeKb: number;
  savingsPercent: number;
  width: number;
  height: number;
  mimeType: string;
}

function getDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0 });
    };
    img.src = url;
  });
}

function supportsWebP(): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}

export function formatBytes(kb: number): string {
  if (kb >= 1024) {
    return `${(kb / 1024).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(kb))} KB`;
}

/**
 * Dual-size browser-side compression:
 * - Full image: max 1600px, quality ~0.80 (~100-220 KB WebP)
 * - Thumbnail: max 640px, quality ~0.75 (~25-55 KB WebP)
 * Slashes 4-8 MB phone photos before upload/local storage.
 */
export async function compressProjectImage(file: File): Promise<CompressedImageResult> {
  const originalSizeKb = Math.max(1, file.size / 1024);
  const fileType = supportsWebP() ? 'image/webp' : 'image/jpeg';

  const fullBlob = await imageCompression(file, {
    maxWidthOrHeight: 1600,
    maxSizeMB: 0.35,
    initialQuality: 0.8,
    useWebWorker: true,
    fileType,
  });

  const thumbBlob = await imageCompression(file, {
    maxWidthOrHeight: 640,
    maxSizeMB: 0.08,
    initialQuality: 0.75,
    useWebWorker: true,
    fileType,
  });

  const { width, height } = await getDimensions(fullBlob);
  const compressedSizeKb = Math.max(1, fullBlob.size / 1024);
  const thumbSizeKb = Math.max(1, thumbBlob.size / 1024);
  const savingsPercent = Math.max(
    0,
    Math.min(99, Math.round((1 - compressedSizeKb / originalSizeKb) * 100))
  );

  return {
    fullBlob,
    thumbBlob,
    previewUrl: URL.createObjectURL(fullBlob),
    originalSizeKb: Math.round(originalSizeKb),
    compressedSizeKb: Math.round(compressedSizeKb),
    thumbSizeKb: Math.round(thumbSizeKb),
    savingsPercent,
    width,
    height,
    mimeType: fileType,
  };
}
