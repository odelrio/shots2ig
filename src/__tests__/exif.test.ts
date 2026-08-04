import { describe, it, expect } from 'vitest';
import type { Tags } from 'exifreader';
import { extractMetadata, parseExifDate } from '../core/exif';

describe('parseExifDate', () => {
  it('formats a valid EXIF date', () => {
    const result = parseExifDate('2021:06:15 14:30:00');
    expect(result).toBe('June 15, 2021');
  });

  it('returns empty for missing date', () => {
    expect(parseExifDate('')).toBe('');
  });

  it('returns empty for invalid date', () => {
    expect(parseExifDate('not:a:date')).toBe('');
  });
});

describe('extractMetadata', () => {
  it('formats cover metadata like the reference output', () => {
    const tags = {
      ISOSpeedRatings: { value: 64 },
      FocalLength: { description: '5.960000038146973 mm' },
      FNumber: { description: 'f/1.6' },
      ExposureTime: { description: '1/1150' },
      DateTimeOriginal: { description: '2026:01:11 12:00:00' },
      Make: { description: 'Apple' },
      Model: { description: 'iPhone 17' },
      LensModel: { description: 'back camera 5.96mm f/1.6' },
    } as unknown as Tags;

    expect(extractMetadata(tags)).toEqual({
      iso: 'ISO 64',
      focalLength: '5.96 mm',
      aperture: 'f/1.6',
      shutterSpeed: '1/1150s',
      takenAt: 'January 11, 2026',
      make: 'Apple',
      model: 'iPhone 17',
      lensModel: 'back camera 5.96mm f/1.6',
    });
  });
});
