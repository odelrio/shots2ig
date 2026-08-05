import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  FOOTER_Y,
  coverSize,
  containOnSlide,
  containOnLandscape,
  landscapeSplitCoords,
} from './geometry';
import type { PhotoMetadata } from './types';
import { getMakerLogoPath } from './logos';

const JPEG_QUALITY = 0.95;
const SORA_FONT = '"Sora", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

async function ensureFontsReady(): Promise<void> {
  if (document.fonts?.ready) {
    await Promise.all([
      document.fonts.load(`400 27px ${SORA_FONT}`),
      document.fonts.load(`200 27.5px ${SORA_FONT}`),
    ]);
    await document.fonts.ready;
  }
}

function createCanvas(w: number = CANVAS_WIDTH, h: number = CANVAS_HEIGHT): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function fillWhite(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
}

async function loadImage(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = objectUrl;
  });
}

function drawImageOnCanvas(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  x: number, y: number, w: number, h: number,
): void {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, x, y, w, h);
}

function downsampleImage(img: HTMLImageElement, targetW: number, targetH: number): CanvasImageSource {
  let source: CanvasImageSource = img;
  let sourceW = img.naturalWidth;
  let sourceH = img.naturalHeight;

  while (sourceW / targetW > 2 || sourceH / targetH > 2) {
    sourceW = Math.max(targetW, Math.floor(sourceW / 2));
    sourceH = Math.max(targetH, Math.floor(sourceH / 2));
    const canvas = createCanvas(sourceW, sourceH);
    drawImageOnCanvas(canvas.getContext('2d')!, source, 0, 0, sourceW, sourceH);
    source = canvas;
  }

  return source;
}

const LOGO_MAX_HEIGHT = 56;
const LOGO_MAX_WIDTH = 120;
const FOOTER_PADDING = 28;
const FOOTER_PADDING_X = 38;
const FOOTER_PADDING_BOTTOM = 26;
const RIGHT_COLUMN_MAX_WIDTH = 370;
const LEFT_COLUMN_MAX_WIDTH = 520;
const COLUMN_GAP = 28;

async function loadLogoImage(make: string): Promise<HTMLImageElement | null> {
  const path = getMakerLogoPath(make);
  if (!path) return null;
  try {
    const img = new Image();
    img.src = path;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Logo load failed: ${path}`));
    });
    return img;
  } catch {
    return null;
  }
}

function drawLogoImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  rightX: number,
  centerY: number,
): void {
  let w = img.naturalWidth;
  let h = img.naturalHeight;

  if (h > LOGO_MAX_HEIGHT) {
    const scale = LOGO_MAX_HEIGHT / h;
    w = Math.round(w * scale);
    h = LOGO_MAX_HEIGHT;
  }
  if (w > LOGO_MAX_WIDTH) {
    const scale = LOGO_MAX_WIDTH / w;
    w = LOGO_MAX_WIDTH;
    h = Math.round(h * scale);
  }

  drawImageOnCanvas(ctx, downsampleImage(img, w, h), Math.round(rightX - w), Math.round(centerY - h / 2), w, h);
}

async function drawFooter(ctx: CanvasRenderingContext2D, metadata: PhotoMetadata): Promise<void> {
  const footerH = CANVAS_HEIGHT - FOOTER_Y;
  const pad = FOOTER_PADDING;

  // White footer background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, FOOTER_Y, CANVAS_WIDTH, footerH);

  const fontSizeSecondary = 22;
  const fontSizeValue = 27;
  const yTop = FOOTER_Y + pad;
  const ySecondaryBaseline = CANVAS_HEIGHT - FOOTER_PADDING_BOTTOM;
  const grayColor = '#999999';

  ctx.font = `400 ${fontSizeValue}px ${SORA_FONT}`;
  ctx.fillStyle = '#000000';
  ctx.textBaseline = 'top';

  // Left column: exposure info
  const leftX = FOOTER_PADDING_X;
  const parts: string[] = [];
  if (metadata.iso) parts.push(metadata.iso);
  if (metadata.focalLength) parts.push(metadata.focalLength);
  if (metadata.aperture) parts.push(metadata.aperture);
  if (metadata.shutterSpeed) parts.push(metadata.shutterSpeed);

  ctx.font = `400 ${fontSizeValue}px ${SORA_FONT}`;
  ctx.fillStyle = '#000000';
  ctx.fillText(fitText(ctx, parts.join(' '), LEFT_COLUMN_MAX_WIDTH), leftX, yTop);

  // Date below left column
  ctx.font = `200 ${fontSizeSecondary}px ${SORA_FONT}`;
  ctx.fillStyle = grayColor;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(fitText(ctx, metadata.takenAt || '', LEFT_COLUMN_MAX_WIDTH), leftX, ySecondaryBaseline);
  ctx.textBaseline = 'top';

  const canvasRightX = CANVAS_WIDTH - FOOTER_PADDING_X;
  ctx.font = `400 ${fontSizeValue}px ${SORA_FONT}`;
  const modelText = fitText(ctx, metadata.model || '', RIGHT_COLUMN_MAX_WIDTH);
  const modelWidth = ctx.measureText(modelText).width;
  ctx.font = `200 ${fontSizeSecondary}px ${SORA_FONT}`;
  const lensText = fitText(ctx, metadata.lensModel || '', RIGHT_COLUMN_MAX_WIDTH);
  const lensWidth = ctx.measureText(lensText).width;
  const rightX = canvasRightX;
  const rightColumnLeftX = rightX - Math.max(modelWidth, lensWidth);
  const dividerX = rightColumnLeftX - COLUMN_GAP;
  const centerY = FOOTER_Y + footerH / 2;
  const logoRightX = dividerX - COLUMN_GAP;
  const logoImg = await loadLogoImage(metadata.make);
  if (logoImg) {
    drawLogoImage(ctx, logoImg, logoRightX, centerY);
  } else {
    ctx.font = `400 ${fontSizeValue}px ${SORA_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#000000';
    ctx.fillText(fitText(ctx, metadata.make || '', LOGO_MAX_WIDTH), logoRightX, yTop);
    ctx.textAlign = 'start';
  }

  ctx.fillStyle = grayColor;
  ctx.fillRect(dividerX, yTop, 1, CANVAS_HEIGHT - FOOTER_PADDING_BOTTOM - yTop);

  // Right column: camera model + lens
  ctx.textAlign = 'right';

  ctx.font = `400 ${fontSizeValue}px ${SORA_FONT}`;
  ctx.fillStyle = '#000000';
  ctx.fillText(modelText, rightX, yTop);

  ctx.font = `200 ${fontSizeSecondary}px ${SORA_FONT}`;
  ctx.fillStyle = grayColor;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(lensText, rightX, ySecondaryBaseline);

  ctx.textAlign = 'start';
  ctx.textBaseline = 'top';
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  while (text.length > 3 && ctx.measureText(text + '...').width > maxWidth) {
    text = text.slice(0, -1);
  }
  return text + '...';
}

/** Render a cover image from the given photo. */
export async function renderCover(
  objectUrl: string,
  imgW: number, imgH: number,
  metadata: PhotoMetadata,
): Promise<Blob> {
  await ensureFontsReady();
  const img = await loadImage(objectUrl);
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  fillWhite(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);

  const size = coverSize(imgW, imgH);
  drawImageOnCanvas(ctx, downsampleImage(img, size.width, size.height), size.x, size.y, size.width, size.height);

  await drawFooter(ctx, metadata);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', JPEG_QUALITY));
}

/** Render a portrait/square image contained on a 1080x1350 canvas. */
export async function renderSlide(
  objectUrl: string,
  imgW: number, imgH: number,
): Promise<Blob> {
  const img = await loadImage(objectUrl);
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  fillWhite(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);

  const size = containOnSlide(imgW, imgH);
  drawImageOnCanvas(ctx, downsampleImage(img, size.width, size.height), size.x, size.y, size.width, size.height);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', JPEG_QUALITY));
}

/** Render a landscape image: contained on 2160x1350 virtual canvas, split into two panels. */
export async function renderLandscapePanels(
  objectUrl: string,
  imgW: number, imgH: number,
): Promise<[Blob, Blob]> {
  const img = await loadImage(objectUrl);
  const virtualCanvas = document.createElement('canvas');
  virtualCanvas.width = 2160;
  virtualCanvas.height = CANVAS_HEIGHT;
  const vctx = virtualCanvas.getContext('2d')!;
  fillWhite(vctx, 2160, CANVAS_HEIGHT);

  const size = containOnLandscape(imgW, imgH);
  drawImageOnCanvas(vctx, downsampleImage(img, size.width, size.height), size.x, size.y, size.width, size.height);

  const coords = landscapeSplitCoords();

  // Left panel
  const leftCanvas = createCanvas();
  const lctx = leftCanvas.getContext('2d')!;
  lctx.drawImage(virtualCanvas, coords.left.sx, coords.left.sy, coords.left.sw, coords.left.sh, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Right panel
  const rightCanvas = createCanvas();
  const rctx = rightCanvas.getContext('2d')!;
  rctx.drawImage(virtualCanvas, coords.right.sx, coords.right.sy, coords.right.sw, coords.right.sh, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const [left, right] = await Promise.all([
    new Promise<Blob>((resolve) => leftCanvas.toBlob((b) => resolve(b!), 'image/jpeg', JPEG_QUALITY)),
    new Promise<Blob>((resolve) => rightCanvas.toBlob((b) => resolve(b!), 'image/jpeg', JPEG_QUALITY)),
  ]);

  return [left, right];
}
