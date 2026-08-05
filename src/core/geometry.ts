const CANVAS_W = 1080;
const CANVAS_H = 1350;
const LANDSCAPE_VIRTUAL_W = 2160;

export interface RenderSize {
  width: number;
  height: number;
  x: number;
  y: number;
}

/** Calculate contained size for a portrait/square image on the 1080x1350 canvas. */
export function containOnSlide(imgW: number, imgH: number): RenderSize {
  const scale = Math.min(CANVAS_W / imgW, CANVAS_H / imgH);
  const width = Math.round(imgW * scale);
  const height = Math.round(imgH * scale);
  return {
    width,
    height,
    x: Math.round((CANVAS_W - width) / 2),
    y: Math.round((CANVAS_H - height) / 2),
  };
}

/** Calculate the cover image size. Square photos fill the canvas; others retain their existing width fit. */
export function coverSize(imgW: number, imgH: number): RenderSize {
  const scale = imgW === imgH ? CANVAS_H / imgH : CANVAS_W / imgW;
  const width = Math.round(imgW * scale);
  const height = Math.round(imgH * scale);
  return {
    width,
    height,
    x: Math.round((CANVAS_W - width) / 2),
    y: Math.round((CANVAS_H - height) / 2),
  };
}

/** Calculate contained size on the virtual 2160x1350 landscape canvas. */
export function containOnLandscape(imgW: number, imgH: number): RenderSize {
  const scale = Math.min(LANDSCAPE_VIRTUAL_W / imgW, CANVAS_H / imgH);
  const width = Math.round(imgW * scale);
  const height = Math.round(imgH * scale);
  return {
    width,
    height,
    x: Math.round((LANDSCAPE_VIRTUAL_W - width) / 2),
    y: Math.round((CANVAS_H - height) / 2),
  };
}

/** Split coordinates for landscape panels. */
export interface SplitCoords {
  left: { sx: number; sy: number; sw: number; sh: number };
  right: { sx: number; sy: number; sw: number; sh: number };
}

export function landscapeSplitCoords(): SplitCoords {
  return {
    left: { sx: 0, sy: 0, sw: CANVAS_W, sh: CANVAS_H },
    right: { sx: CANVAS_W, sy: 0, sw: CANVAS_W, sh: CANVAS_H },
  };
}

/** Count generated slides for a bundle: 1 cover + 1 per portrait/square + 2 per landscape */
export function countGeneratedSlides(photos: { width: number; height: number }[]): number {
  if (photos.length === 0) return 0;
  return 1 + photos.reduce((sum, p) => sum + (p.width > p.height ? 2 : 1), 0);
}

export const MAX_SLIDES = 20;
export const CANVAS_WIDTH = CANVAS_W;
export const CANVAS_HEIGHT = CANVAS_H;
export const FOOTER_Y = 1232;
