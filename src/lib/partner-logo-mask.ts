import sharp from 'sharp';
import { bank } from '../data/national/financial-partner';

// The supplied proof has a printed checkerboard. Build just the opacity stencil
// for its viewBox once. The visible SVG image always points to the original file.
// Remove the stencil when a transparent master replaces the proof.
async function stencil() {
  const width = 384, height = 186;
  const rgb = await sharp('public' + bank.logo)
    .extract({ left: 136, top: 148, width, height }).removeAlpha().raw().toBuffer();
  const coverage = Buffer.alloc(width * height);
  for (let i = 0; i < coverage.length; i++) {
    const contrast = Math.abs(rgb[3*i] - rgb[3*i + 2]);
    coverage[i] = Math.min(255, Math.max(0, (contrast - 8) * 4));
  }
  const mask = await sharp(coverage, {raw: {width, height, channels: 1}})
    .toColourspace('b-w').png().toBuffer();
  return 'data:image/png;base64,' + mask.toString('base64');
}
export const paperMask = stencil();
