import { load, Tags } from 'exifreader';
import type { PhotoMetadata } from './types';

export function parseExifDate(raw: string): string {
  if (!raw) return '';
  const parts = raw.split(' ');
  const datePart = (parts[0] || '').replace(/:/g, '-');
  const timePart = parts[1] || '';
  const joined = `${datePart} ${timePart}`.trim();
  if (!joined) return '';
  const date = new Date(joined);
  if (isNaN(date.getTime())) return '';
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function extractMetadata(tags: Tags): PhotoMetadata {
  const make = tags?.Make?.description ?? '';
  const model = tags?.Model?.description ?? '';
  const lensModelRaw = tags?.LensModel?.description ?? '';
  const lensModel = model && lensModelRaw?.startsWith(model)
    ? lensModelRaw.slice(model.length).trim()
    : lensModelRaw;

  const focalLengthRaw = tags?.FocalLength?.description ?? '';
  const focalLengthValue = Number.parseFloat(focalLengthRaw);
  const focalLength = Number.isFinite(focalLengthValue)
    ? `${Number(focalLengthValue.toFixed(2))} mm`
    : focalLengthRaw;
  const aperture = tags?.FNumber?.description ?? '';
  const isoRaw = tags?.ISOSpeedRatings?.value;
  const iso = isoRaw != null ? `ISO ${isoRaw}` : '';

  const exposureRaw = tags?.ExposureTime?.description ?? '';
  const shutterSpeed = exposureRaw ? `${exposureRaw}s` : '';

  const dateRaw = tags?.DateTimeOriginal?.description ?? '';
  const takenAt = parseExifDate(dateRaw);

  return { iso, focalLength, aperture, shutterSpeed, takenAt, make, model, lensModel };
}

export async function loadExifTags(file: File): Promise<Tags> {
  return load(file);
}
