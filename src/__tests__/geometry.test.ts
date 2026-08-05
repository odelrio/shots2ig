import { describe, it, expect } from 'vitest';
import { countGeneratedSlides, MAX_SLIDES, containOnSlide, containOnLandscape, coverSize, CANVAS_WIDTH, CANVAS_HEIGHT, FOOTER_Y } from '../core/geometry';

describe('countGeneratedSlides', () => {
  it('returns 0 for an empty bundle', () => {
    expect(countGeneratedSlides([])).toBe(0);
  });

  it('counts portrait photos as 1 slide each (plus cover)', () => {
    const photos = [
      { width: 800, height: 1200 },
      { width: 1000, height: 1200 },
    ];
    expect(countGeneratedSlides(photos)).toBe(3); // 1 cover + 2 portrait
  });

  it('counts landscape photos as 2 slides each (plus cover)', () => {
    const photos = [
      { width: 1200, height: 800 },
      { width: 1920, height: 1080 },
    ];
    expect(countGeneratedSlides(photos)).toBe(5); // 1 cover + 2*2 landscape
  });

  it('counts square photos as 1 slide', () => {
    const photos = [{ width: 1000, height: 1000 }];
    expect(countGeneratedSlides(photos)).toBe(2);
  });

  it('handles mixed bundle', () => {
    const photos = [
      { width: 1200, height: 800 },  // landscape: 2
      { width: 800, height: 1200 },  // portrait: 1
      { width: 500, height: 500 },   // square: 1
    ];
    expect(countGeneratedSlides(photos)).toBe(5); // 1 cover + 2 + 1 + 1
  });

  it('MAX_SLIDES is 20', () => {
    expect(MAX_SLIDES).toBe(20);
  });

  it('rejects bundles exceeding 20 slides', () => {
    const photos = Array.from({ length: 10 }, () => ({ width: 1200, height: 800 }));
    expect(countGeneratedSlides(photos)).toBe(21); // 1 cover + 10*2
    expect(countGeneratedSlides(photos) > MAX_SLIDES).toBe(true);
  });

  it('accepts bundles at exactly 20 slides', () => {
    const photos = Array.from({ length: 9 }, () => ({ width: 1200, height: 800 }));
    // 1 cover + 9*2 = 19
    photos.push({ width: 500, height: 700 }); // + 1 more
    expect(countGeneratedSlides(photos)).toBe(20);
  });
});

describe('containOnSlide', () => {
  it('contains a tall portrait with side margins', () => {
    const result = containOnSlide(800, 1200);
    expect(result.width).toBeLessThanOrEqual(CANVAS_WIDTH);
    expect(result.height).toBe(CANVAS_HEIGHT);
    // 2:3 aspect on 4:5 canvas should be 1080 wide... no, 900 wide
    const scale = CANVAS_HEIGHT / 1200;
    expect(result.width).toBe(Math.round(800 * scale));
    expect(result.x).toBeGreaterThan(0); // centered
  });

  it('contains a landscape photo with top/bottom margins', () => {
    const result = containOnSlide(1200, 800);
    expect(result.width).toBe(CANVAS_WIDTH);
    expect(result.height).toBeLessThan(CANVAS_HEIGHT);
    expect(result.y).toBeGreaterThan(0); // centered
  });

  it('contains a square photo', () => {
    const result = containOnSlide(1000, 1000);
    // Square first hits width constraint: 1080x1080 with 135px top/bottom margins
    expect(result.width).toBe(CANVAS_WIDTH);
    expect(result.height).toBe(CANVAS_WIDTH);
    expect(result.x).toBe(0);
    expect(result.y).toBeGreaterThan(0);
  });
});

describe('containOnLandscape', () => {
  it('contains a 3:2 landscape on virtual 2160x1350 canvas', () => {
    const result = containOnLandscape(1200, 800);
    expect(result.width).toBeGreaterThan(0);
    expect(result.height).toBe(CANVAS_HEIGHT);
    expect(result.x).toBeGreaterThan(0); // centered with margins
  });
});

describe('coverSize', () => {
  it('preserves the landscape cover layout', () => {
    const result = coverSize(1920, 1280);
    expect(result.width).toBe(CANVAS_WIDTH);
    expect(result.height).toBe(Math.round(1280 * CANVAS_WIDTH / 1920));
    expect(result.x).toBe(0);
    const expectedY = Math.round((CANVAS_HEIGHT - result.height) / 2);
    expect(result.y).toBe(expectedY);
  });

  it('preserves the portrait cover layout', () => {
    const result = coverSize(800, 1200);
    expect(result.width).toBe(CANVAS_WIDTH);
    expect(result.height).toBe(1620);
    expect(result.x).toBe(0);
    expect(result.y).toBe(-135);
  });

  it('fills the cover with a centered square photo', () => {
    const result = coverSize(3000, 3000);
    expect(result.width).toBe(CANVAS_HEIGHT);
    expect(result.height).toBe(CANVAS_HEIGHT);
    expect(result.x).toBe(-135);
    expect(result.y).toBe(0);
  });
});

describe('FOOTER_Y', () => {
  it('is at 1232', () => {
    expect(FOOTER_Y).toBe(1232);
  });
});
