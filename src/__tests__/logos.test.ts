import { describe, expect, it } from 'vitest';
import { getMakerLogoPath } from '../core/logos';

const MAKERS = [
  'apple', 'canon', 'contax', 'dji', 'epson', 'fujifilm', 'goldstar',
  'hasselblad', 'leica', 'lg', 'lumix', 'mamiya', 'nikon', 'olympus',
  'om', 'pentax', 'phaseone', 'ricoh', 'samsung', 'sigma', 'sony',
];

describe('getMakerLogoPath', () => {
  it.each(MAKERS)('resolves %s', (maker) => {
    expect(getMakerLogoPath(maker)).toBe(`/img/logos/${maker}.png`);
  });

  it('resolves common EXIF make variants', () => {
    expect(getMakerLogoPath('Apple Inc.')).toBe('/img/logos/apple.png');
    expect(getMakerLogoPath('Panasonic Corporation')).toBe('/img/logos/lumix.png');
    expect(getMakerLogoPath('OM Digital Solutions')).toBe('/img/logos/om.png');
    expect(getMakerLogoPath('LG Electronics')).toBe('/img/logos/lg.png');
    expect(getMakerLogoPath('GoldStar Co.')).toBe('/img/logos/goldstar.png');
    expect(getMakerLogoPath('DJ Camera')).toBeNull();
  });
});
