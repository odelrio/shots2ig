// Manufacturer logo resolution.
// Known camera makers get a PNG brand logo; unknown makers get their make string rendered as plain text.
// Logo PNGs are sourced from the upstream exif-frame project:
//   https://github.com/jeonghyeon-net/exif-frame/tree/main/web/public/maker/light

const BRAND_KEYS = [
  'apple',
  'canon',
  'contax',
  'dji',
  'epson',
  'fujifilm',
  'goldstar',
  'hasselblad',
  'leica',
  'lg',
  'lumix',
  'mamiya',
  'nikon',
  'olympus',
  'om',
  'pentax',
  'phaseone',
  'ricoh',
  'samsung',
  'sigma',
  'sony',
] as const;

export type BrandKey = (typeof BRAND_KEYS)[number];

function normalizeMaker(make: string): BrandKey | null {
  const lower = make.trim().toLowerCase();
  if (lower === '') return null;

  // Direct brand name matching
  for (const key of BRAND_KEYS) {
    if (lower === key) return key;
  }

  // Substring matching for cases where the EXIF make string contains the brand name
  if (lower.includes('apple')) return 'apple';
  if (lower.includes('canon')) return 'canon';
  if (lower.includes('contax') || lower.includes('kyocera')) return 'contax';
  if (lower.includes('dji')) return 'dji';
  if (lower.includes('epson')) return 'epson';
  if (lower.includes('fujifilm') || lower.includes('fuji')) return 'fujifilm';
  if (lower.includes('goldstar') || lower.includes('gold star')) return 'goldstar';
  if (lower.includes('hasselblad')) return 'hasselblad';
  if (lower.includes('leica')) return 'leica';
  if (lower.includes('lg electronics') || lower.includes('lg')) return 'lg';
  if (lower.includes('lumix') || lower.includes('panasonic')) return 'lumix';
  if (lower.includes('mamiya')) return 'mamiya';
  if (lower.includes('nikon')) return 'nikon';
  if (lower.includes('olympus')) return 'olympus';
  if (lower.includes('om system') || lower.includes('om digital')) return 'om';
  if (lower.includes('pentax')) return 'pentax';
  if (lower.includes('phase one') || lower.includes('phaseone')) return 'phaseone';
  if (lower.includes('ricoh')) return 'ricoh';
  if (lower.includes('samsung')) return 'samsung';
  if (lower.includes('sigma')) return 'sigma';
  if (lower.includes('sony')) return 'sony';

  return null;
}

export function getMakerLogoPath(make: string): string | null {
  const key = normalizeMaker(make);
  if (!key) return null;
  return `/img/logos/${key}.png`;
}

export function isBrandKnown(make: string): boolean {
  return normalizeMaker(make) !== null;
}
