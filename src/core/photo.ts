import { loadExifTags, extractMetadata } from './exif';
import type { BundlePhoto } from './types';

const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 100 * 1024 * 1024;
const MAX_PIXELS = 200_000_000; // 200 MP upper sanity bound

export function isValidImageFile(file: File): boolean {
  return VALID_TYPES.includes(file.type);
}

export async function loadPhoto(file: File): Promise<BundlePhoto> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`File too large: ${file.name} (maximum 100 MB)`);
  }

  const tags = await loadExifTags(file);
  const metadata = extractMetadata(tags);

  const objectUrl = URL.createObjectURL(file);
  try {
    const { width, height } = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const { naturalWidth, naturalHeight } = img;
        const orientation = tags?.Orientation?.value;
        if (orientation && orientation >= 5 && orientation <= 8) {
          resolve({ width: naturalHeight, height: naturalWidth });
        } else {
          resolve({ width: naturalWidth, height: naturalHeight });
        }
      };
      img.onerror = () => reject(new Error(`Failed to load image: ${file.name}`));
      img.src = objectUrl;
    });

    if (width * height > MAX_PIXELS) {
      throw new Error(`Image too large: ${file.name} (${width}x${height})`);
    }

    return {
      id: crypto.randomUUID(),
      file,
      objectUrl,
      width,
      height,
      metadata,
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}
