import VectorSource from 'ol/source/Vector.js';
import VectorLayer from 'ol/layer/Vector.js';
import VectorTile from 'ol/layer/VectorTile.js';
import VectorTileSource from 'ol/source/VectorTile.js';
import GeoJSON from 'ol/format/GeoJSON.js';
import MVT from 'ol/format/MVT.js';
import { Fill, Stroke, Style } from 'ol/style.js';

function style(fill?: string, color?: string, width = 1, zIndex = 0) {
  return new Style({
    fill: fill ? new Fill({ color: fill }) : undefined,
    stroke: color ? new Stroke({ color, width }) : undefined,
    zIndex,
  });
}
const paper: Record<string, Style> = {
  country: style('#eee9d7', '#c8c1a7', 0.7),
  vietnam: style('#dde4c5', '#90ab92', 1.4, 1),
  river: style(undefined, '#8eb9b4', 1.25, 3),
  lake: style('#bad6ce', '#8eb9b4', 0.7, 3),
  road: style(undefined, '#c4a571aa', 0.95, 2),
};
export function countryLayer() {
  return new VectorLayer({
    source: new VectorSource({ url: '/atlas/heritage.geojson', format: new GeoJSON(), wrapX: false }),
    style: (feature, resolution) => {
      const kind = feature.get('kind');
      if (kind === 'road' && (resolution > 1950 || resolution < 350)) return;
      return paper[kind];
    },
  });
}

const park = style('#c3d4ad', undefined, 0, 1),
  urban = style('#eee6d3', undefined, 0, 1);
const water = style('#b5d4cf', undefined, 0, 2),
  river = style(undefined, '#9abdb7', 1, 2);
const street = style(undefined, '#fffdf4', 1.45, 3),
  highway = style(undefined, '#c6a268', 2, 4);
const block = style('#d6cfb9', '#f4f0e5', 0.4, 2);
export async function localDetails() {
  const res = await fetch('https://tiles.openfreemap.org/planet', { signal: AbortSignal.timeout(8000) });
  const { tiles } = await res.json();
  if (!tiles?.[0]?.startsWith('https://tiles.openfreemap.org/')) throw Error('Missing vector tiles');
  return new VectorTile({
    minZoom: 8,
    declutter: true,
    source: new VectorTileSource({ format: new MVT(), url: tiles[0], maxZoom: 14, wrapX: false }),
    style: (f, resolution) => {
      const kind = f.get('class');
      switch (f.get('layer')) {
        case 'park':
          return park;
        case 'landcover':
          return ['wood', 'grass', 'forest', 'scrub'].includes(kind) ? park : undefined;
        case 'landuse':
          return kind === 'residential' ? urban : undefined;
        case 'water':
          return water;
        case 'waterway':
          return river;
        case 'building':
          return block;
        case 'transportation':
          if (['trunk', 'primary', 'motorway'].includes(kind)) return highway;
          if (resolution < 70 && ['secondary', 'tertiary', 'minor', 'service'].includes(kind)) return street;
      }
    },
  });
}
