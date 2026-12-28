// Mapzen Terrarium encodes metres above sea level in three colour channels.
export function elevation(r: number, g: number, b: number) {
  return Math.max(0, r * 256 + g + b / 256 - 32768);
}

export const world = 40075016.68557849;
export const pitch = (48 * Math.PI) / 180;
export const depth = Math.cos(pitch);
export function verticalScale(zoom: number, latitude: number) {
  // Emphasise relief at regional scales. Mercator metres shrink towards the poles.
  const exaggeration = Math.max(1.25, Math.min(5, 9 - zoom * 0.64));
  return (Math.sin(pitch) * exaggeration * 256 * 2 ** zoom) / (world * Math.cos((latitude * Math.PI) / 180));
}

export function tileURL(z: number, x: number, y: number, satellite: boolean) {
  const ranges: Record<number, number[]> = { 5: [24, 26, 13, 15], 6: [49, 52, 27, 30], 7: [99, 105, 54, 61] };
  const r = ranges[z];
  if (r && x >= r[0] && x <= r[1] && y >= r[2] && y <= r[3])
    return '/atlas/' + [z, x, y].join('-') + (satellite ? '.jpg' : '.png');
  if (!satellite) return 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/' + [z, x, y].join('/') + '.png';
  const product =
    z <= 8
      ? 'BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8'
      : 'Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual/default/1999-12-01/GoogleMapsCompatible_Level12';
  return 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/' + product + '/' + [z, y, x].join('/') + '.jpeg';
}
