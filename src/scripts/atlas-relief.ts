import { depth, elevation, verticalScale, tileURL, world } from '../lib/atlas-terrain';

type Tile = {
  height?: Float32Array;
  shade?: Int8Array;
  texture?: Uint8ClampedArray;
  busy?: boolean;
  retry?: number;
};

async function pixels(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error('Tile unavailable');
  const img = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none' });
  const buffer = document.createElement('canvas');
  buffer.width = buffer.height = 256;
  const ctx = buffer.getContext('2d')!;
  ctx.drawImage(img, 0, 0, 256, 256);
  img.close();
  return ctx.getImageData(0, 0, 256, 256).data;
}

function decode(data: Uint8ClampedArray, z: number) {
  const height = new Float32Array(65536);
  const shade = new Int8Array(65536);
  for (let i = 0; i < height.length; i++) height[i] = elevation(data[4 * i], data[4 * i + 1], data[4 * i + 2]);
  const gain = (230 * 256 * 2 ** z) / world;
  for (let i = 0; i < height.length; i++) {
    if (!height[i]) continue;
    const j = Math.min(254, Math.max(1, i >> 8)) * 256 + Math.min(254, Math.max(1, i & 255));
    const gradient = (height[j + 1] - height[j - 1] + height[j + 256] - height[j - 256]) * 0.5;
    shade[i] = Math.round(84 * Math.tanh((gradient * gain) / 84));
  }
  return { height, shade };
}

export interface Frame {
  x: number;
  y: number;
  zoom: number;
  latitude: number;
  rotation: number;
  width: number;
  height: number;
  moving: boolean;
  satellite: boolean;
}

// Orthographic height-field renderer. Sweep each line of sight from near to far,
// projecting DEM samples into screen columns. A per-column horizon hides slopes
// behind closer ridges. Pin anchors use the very same heights and projection.
export class AtlasRelief {
  private tiles = new Map<number, Tile>();
  private ctx: CanvasRenderingContext2D;
  private lastFrame?: ImageData;
  private remaining = 0;
  private pending = 0;
  private active = true;
  projectY = (_x: number, y: number) => y;
  constructor(
    canvas: HTMLCanvasElement,
    private refresh: () => void
  ) {
    this.ctx = canvas.getContext('2d')!;
  }
  setActive(on: boolean) {
    this.active = on;
  }

  private get(z: number, x: number, y: number, satellite: boolean) {
    const key = z * 2 ** 26 + x * 8192 + y;
    const tile = this.tiles.get(key) ?? {};
    this.tiles.delete(key);
    this.tiles.set(key, tile);
    if (this.tiles.size > 160) this.tiles.delete(this.tiles.keys().next().value!);
    if (
      !tile.busy &&
      (!tile.height || (satellite && !tile.texture)) &&
      (tile.retry ?? 0) < Date.now() &&
      this.pending < 10 &&
      this.remaining > 0
    ) {
      this.remaining--;
      tile.busy = true;
      this.pending++;
      const signal = AbortSignal.timeout(9000);
      const requests: Promise<void>[] = [];
      if (!tile.height)
        requests.push(
          pixels(tileURL(z, x, y, false), signal).then((data) => {
            Object.assign(tile, decode(data, z));
          })
        );
      if (satellite && !tile.texture)
        requests.push(
          pixels(tileURL(z, x, y, true), signal).then((data) => {
            tile.texture = data;
          })
        );
      void Promise.allSettled(requests).then((result) => {
        tile.busy = false;
        this.pending--;
        if (result.some((r) => r.status === 'rejected')) tile.retry = Date.now() + 30000;
        if (this.active) this.refresh();
      });
    }
    return tile;
  }

  draw(frame: Frame) {
    const { width, height, x, y, zoom, latitude, rotation, satellite, moving } = frame;
    const z = Math.max(5, Math.min(12, Math.round(zoom)));
    const count = 2 ** z,
      cx = (x / world + 0.5) * count,
      cy = (0.5 - y / world) * count;
    const size = 256 * 2 ** (zoom - z);
    const pitchFactor = satellite ? depth : 1;
    const rise = satellite ? verticalScale(zoom, latitude) : 0;
    const c = Math.cos(rotation),
      s = Math.sin(rotation);
    const bleed = rise * 3250;
    const dx = ((Math.abs(c) * width) / 2 + (Math.abs(s) * (height / 2 + bleed)) / pitchFactor) / size;
    const dy = ((Math.abs(s) * width) / 2 + (Math.abs(c) * (height / 2 + bleed)) / pitchFactor) / size;
    const left = Math.floor(cx - dx),
      top = Math.floor(cy - dy);
    const cols = Math.floor(cx + dx) - left + 1,
      rows = Math.floor(cy + dy) - top + 1;
    const grid: { tile: Tile; factor: number; ox: number; oy: number }[] = [];
    this.remaining = moving ? 3 : 10;
    const cells = Array.from({ length: cols * rows }, (_, i) => i);
    const distance = (i: number) =>
      Math.abs((i % cols) + left + 0.5 - cx) + Math.abs(Math.floor(i / cols) + top + 0.5 - cy);
    cells.sort((a, b) => distance(a) - distance(b));
    let loaded = 0;
    for (const i of cells) {
      const tx = (i % cols) + left,
        ty = Math.floor(i / cols) + top;
      const base = Math.min(z, 7),
        scale = 2 ** (z - base);
      let tile = this.get(base, Math.floor(tx / scale), Math.floor(ty / scale), satellite);
      let factor = scale;
      if (z > base) {
        const fine = moving ? this.tiles.get(z * 2 ** 26 + tx * 8192 + ty) : this.get(z, tx, ty, satellite);
        if (fine?.height && (!satellite || fine.texture)) {
          tile = fine;
          factor = 1;
        }
      }
      grid[i] = { tile, factor, ox: tx % factor, oy: ty % factor };
      if (tile.height && (!satellite || tile.texture)) loaded++;
    }
    const sample = (u: number, v: number) => {
      const tx = cx + (c * u + s * v) / size,
        ty = cy + (-s * u + c * v) / size;
      const cell = grid[(Math.floor(ty) - top) * cols + Math.floor(tx) - left];
      if (!cell?.tile.height) return 0;
      return cell.tile.height[
        (Math.floor((ty * 256) / cell.factor) & 255) * 256 + (Math.floor((tx * 256) / cell.factor) & 255)
      ];
    };
    const centerHeight = sample(0, 0);
    this.projectY = (_x, py) => {
      const v = py - height / 2;
      return height / 2 + v * pitchFactor - (sample(_x - width / 2, v) - centerHeight) * rise;
    };
    const ratio = moving ? 0.65 : Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (this.lastFrame?.width !== w || this.lastFrame.height !== h) {
      this.ctx.canvas.width = w;
      this.ctx.canvas.height = h;
      this.lastFrame = this.ctx.createImageData(w, h);
    }
    const image = this.lastFrame,
      buf = image.data;
    buf.fill(0);
    const horizon = new Int32Array(w).fill(h);
    const step = 1 / (ratio * size);
    const margin = Math.ceil(bleed * ratio) + 1;
    for (let row = h + margin; row >= -margin; row--) {
      const v = (row - h / 2) / (ratio * pitchFactor);
      let tx = cx + (s * v - (c * width) / 2) / size,
        ty = cy + (c * v + (s * width) / 2) / size;
      for (let col = 0; col < w; col++, tx += c * step, ty -= s * step) {
        const ix = Math.floor(tx),
          iy = Math.floor(ty);
        const cell = grid[(iy - top) * cols + ix - left];
        if (!cell?.tile.height) continue;
        const tile = cell.tile;
        const px = ((tx - ix + cell.ox) * 256) / cell.factor,
          py = ((ty - iy + cell.oy) * 256) / cell.factor;
        const a = px | 0,
          b = py | 0,
          idx = b * 256 + a;
        const light = tile.shade![idx];
        let elev = tile.height![idx];
        if (!satellite) {
          if (row < 0 || row >= h || !elev) continue;
          const j = (row * w + col) * 4;
          const bright = light > 0;
          buf[j] = bright ? 255 : 70;
          buf[j + 1] = bright ? 251 : 91;
          buf[j + 2] = bright ? 216 : 60;
          buf[j + 3] = Math.abs(light) * 0.84 + Math.min(32, elev * 0.025);
          continue;
        }
        const tex = tile.texture;
        if (!tex) continue;
        if (a < 255 && b < 255) {
          const v0 = elev + (tile.height![idx + 1] - elev) * (px - a);
          const v1 = tile.height![idx + 256] * (1 - px + a) + tile.height![idx + 257] * (px - a);
          elev = v0 + (v1 - v0) * (py - b);
        }
        const projected = Math.max(0, Math.round(row - (elev - centerHeight) * rise * ratio));
        if (projected >= horizon[col]) continue;
        const tone = 1.06 + light / 160;
        for (let line = projected; line < horizon[col]; line++) {
          const j = (line * w + col) * 4;
          buf[j] = tex[idx * 4] * tone;
          buf[j + 1] = tex[idx * 4 + 1] * tone;
          buf[j + 2] = tex[idx * 4 + 2] * tone;
          buf[j + 3] = 255;
        }
        horizon[col] = projected;
      }
    }
    this.ctx.putImageData(image, 0, 0);
    return { ready: loaded > 0, pending: this.pending > 0 };
  }
}
