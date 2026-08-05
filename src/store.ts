import { create } from 'zustand';
import type { ImageBundle, BundlePhoto, PhotoMetadata } from './core/types';

interface Store {
  bundles: ImageBundle[];
  bundleCounter: number;

  addBundle: (photos: BundlePhoto[]) => void;
  removeBundle: (bundleId: string) => void;
  clearAll: () => void;
  updateBundleName: (bundleId: string, name: string) => void;
  addPhotosToBundle: (bundleId: string, photos: BundlePhoto[]) => void;
  removePhoto: (bundleId: string, photoId: string) => void;
  reorderPhotos: (bundleId: string, fromIndex: number, toIndex: number) => void;
  updatePhotoMetadata: (bundleId: string, photoId: string, metadata: Partial<PhotoMetadata>) => void;
}

export const useStore = create<Store>((set) => ({
  bundles: [],
  bundleCounter: 0,

  addBundle: (photos: BundlePhoto[]) => {
    set((state) => {
      const nextCounter = state.bundleCounter + 1;
      const bundle: ImageBundle = {
        id: crypto.randomUUID(),
        name: `bundle-${String(nextCounter).padStart(2, '0')}`,
        photos,
      };
      return {
        bundles: [...state.bundles, bundle],
        bundleCounter: nextCounter,
      };
    });
  },

  removeBundle: (bundleId: string) => {
    set((state) => {
      const bundle = state.bundles.find((b) => b.id === bundleId);
      // Revoke object URLs
      bundle?.photos.forEach((p) => URL.revokeObjectURL(p.objectUrl));
      return { bundles: state.bundles.filter((b) => b.id !== bundleId) };
    });
  },

  clearAll: () => {
    set((state) => {
      for (const bundle of state.bundles) {
        bundle.photos.forEach((p) => URL.revokeObjectURL(p.objectUrl));
      }
      return { bundles: [], bundleCounter: 0 };
    });
  },

  updateBundleName: (bundleId: string, name: string) => {
    set((state) => ({
      bundles: state.bundles.map((b) =>
        b.id === bundleId ? { ...b, name } : b,
      ),
    }));
  },

  addPhotosToBundle: (bundleId: string, photos: BundlePhoto[]) => {
    set((state) => ({
      bundles: state.bundles.map((b) =>
        b.id === bundleId ? { ...b, photos: [...b.photos, ...photos] } : b,
      ),
    }));
  },

  removePhoto: (bundleId: string, photoId: string) => {
    set((state) => ({
      bundles: state.bundles.flatMap((b) => {
        if (b.id !== bundleId) return [b];
        const photo = b.photos.find((p) => p.id === photoId);
        if (photo) URL.revokeObjectURL(photo.objectUrl);
        const photos = b.photos.filter((p) => p.id !== photoId);
        return photos.length > 0 ? [{ ...b, photos }] : [];
      }),
    }));
  },

  reorderPhotos: (bundleId: string, fromIndex: number, toIndex: number) => {
    set((state) => ({
      bundles: state.bundles.map((b) => {
        if (b.id !== bundleId) return b;
        const photos = [...b.photos];
        const [moved] = photos.splice(fromIndex, 1);
        photos.splice(toIndex, 0, moved);
        return { ...b, photos };
      }),
    }));
  },

  updatePhotoMetadata: (bundleId: string, photoId: string, metadata: Partial<PhotoMetadata>) => {
    set((state) => ({
      bundles: state.bundles.map((b) => {
        if (b.id !== bundleId) return b;
        return {
          ...b,
          photos: b.photos.map((p) =>
            p.id === photoId ? { ...p, metadata: { ...p.metadata, ...metadata } } : p,
          ),
        };
      }),
    }));
  },
}));
