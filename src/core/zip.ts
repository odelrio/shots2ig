import JSZip from 'jszip';
import { sanitizeBundleName, resolveDuplicateName } from './sanitize';
import { renderCover, renderSlide, renderLandscapePanels } from './render';
import { countGeneratedSlides, MAX_SLIDES } from './geometry';
import type { ImageBundle } from './types';

function assertBundleExportable(bundle: ImageBundle): void {
  if (bundle.photos.length === 0) throw new Error('Cannot export an empty bundle');
  if (countGeneratedSlides(bundle.photos) > MAX_SLIDES) {
    throw new Error(`Bundle "${bundle.name}" exceeds ${MAX_SLIDES} slides`);
  }
}

async function addBundlePhotos(
  bundle: ImageBundle,
  zip: JSZip,
  folder: string,
): Promise<void> {
  assertBundleExportable(bundle);
  const sanitized = sanitizeBundleName(bundle.name, 0);
  const photos = bundle.photos;
  const folderPath = folder ? `${folder}/` : '';

  // Cover from first photo
  const coverPhoto = photos[0];
  const coverBlob = await renderCover(
    coverPhoto.objectUrl,
    coverPhoto.width,
    coverPhoto.height,
    coverPhoto.metadata,
  );
  zip.file(`${folderPath}${sanitized}-01-cover.jpg`, coverBlob);

  let fileIndex = 2;

  for (const photo of photos) {
    if (photo.width > photo.height) {
      // Landscape: two panels
      const [left, right] = await renderLandscapePanels(
        photo.objectUrl,
        photo.width,
        photo.height,
      );
      zip.file(`${folderPath}${sanitized}-${String(fileIndex++).padStart(2, '0')}.jpg`, left);
      zip.file(`${folderPath}${sanitized}-${String(fileIndex++).padStart(2, '0')}.jpg`, right);
    } else {
      // Portrait/square: single slide
      const blob = await renderSlide(
        photo.objectUrl,
        photo.width,
        photo.height,
      );
      zip.file(`${folderPath}${sanitized}-${String(fileIndex++).padStart(2, '0')}.jpg`, blob);
    }
  }
}

async function buildBundleZip(bundle: ImageBundle): Promise<Blob> {
  const zip = new JSZip();
  await addBundlePhotos(bundle, zip, '');
  return zip.generateAsync({ type: 'blob' });
}

export async function generateBundleZip(bundle: ImageBundle): Promise<Blob> {
  return buildBundleZip(bundle);
}

export async function generateMasterZip(bundles: ImageBundle[]): Promise<Blob> {
  if (bundles.length === 0) throw new Error('No bundles to export');
  const masterZip = new JSZip();
  const usedNames: string[] = [];

  for (const bundle of bundles) {
    const baseName = sanitizeBundleName(bundle.name, 0);
    const uniqueName = resolveDuplicateName(baseName, usedNames);
    usedNames.push(uniqueName);

    await addBundlePhotos(bundle, masterZip, uniqueName);
  }

  return masterZip.generateAsync({ type: 'blob' });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
