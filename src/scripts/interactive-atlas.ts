import MapView from 'ol/Map.js';
import View from 'ol/View.js';
import { fromLonLat, toLonLat } from 'ol/proj.js';
import { boundingExtent } from 'ol/extent.js';
import { defaults } from 'ol/interaction/defaults.js';
import PinchRotate from 'ol/interaction/PinchRotate.js';
import DragRotate from 'ol/interaction/DragRotate.js';
import { easeIn, easeOut, inAndOut } from 'ol/easing.js';
import 'ol/ol.css';
import { gatewayDestinationById, type HubId } from '../data/national/gateway';
import { provinceDestinations } from '../data/national/map';
import { itineraries } from '../data/national/itineraries';
import { destinationSearchIndex } from '../data/destinations/search-index';
import { AtlasRelief } from './atlas-relief';
import { countryLayer, localDetails } from './atlas-layers';

type Coordinates = readonly [number, number];
export type CameraTarget = 'national' | 'region' | 'destination';
export interface AtlasState {
  hub: HubId;
  selected: string;
  focus: string;
  camera: CameraTarget;
  mode: 'atlas' | 'satellite';
}
const project = ([lat, lng]: Coordinates) => fromLonLat([lng, lat]);
const national = boundingExtent([project([8.35, 101.9]), project([23.55, 110.3])]);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fromDirectory = new Map(provinceDestinations.map((item) => [item.id, item.pinImage]));

export function createAtlas(host: HTMLElement, initial: AtlasState, choose: (id: string) => void, english: boolean) {
  const surface = host.querySelector<HTMLElement>('[data-surface]')!;
  const pins = host.querySelector<HTMLElement>('[data-atlas-pins]')!;
  const note = host.querySelector<HTMLElement>('[data-atlas-message]')!;
  let state = initial;
  let active = true;
  const view = new View({
    center: project([16, 106]),
    zoom: 5,
    minZoom: 4.1,
    maxZoom: 13,
    extent: boundingExtent([project([6.8, 100]), project([24.5, 116.2])]),
    constrainOnlyCenter: true,
  });
  const land = countryLayer();
  const map = new MapView({
    target: surface,
    view,
    controls: [],
    layers: [land],
    pixelRatio: Math.min(1.5, devicePixelRatio),
    interactions: defaults({ zoomDuration: reduced() ? 0 : 250, shiftDragZoom: false }),
  });
  const relief = new AtlasRelief(host.querySelector('canvas[data-relief]')!, () => map.render());
  let details: Awaited<ReturnType<typeof localDetails>> | undefined;
  let requested = false;
  const entries = destinationSearchIndex.map((e) => {
    const dest = gatewayDestinationById.get(e.id);
    const parent = dest ?? gatewayDestinationById.get(e.provinceId)!;
    const title = (e.id === 'quang-ninh' ? 'Hạ Long' : dest?.label) ?? (english ? e.nameEn : e.nameVi);
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'ha-pin';
    el.title = title;
    el.dataset.landmark = e.id;
    el.setAttribute('aria-label', title);
    const icon = document.createElement('span');
    const image = fromDirectory.get(e.id) ?? dest?.image?.small;
    if (e.id === 'hai-phong') icon.style.backgroundPosition = '67% 50%';
    const label = document.createElement('strong');
    label.textContent = title;
    const leader = document.createElement('i');
    leader.setAttribute('aria-hidden', 'true');
    el.append(leader, icon, label);
    el.addEventListener('click', () => choose(e.id));
    pins.append(el);
    return {
      id: e.id,
      point: project(e.coordinates),
      el,
      leader,
      label,
      icon,
      image,
      hub: parent.hubId,
      province: dest?.province,
      stop: itineraries[parent.hubId].includes(e.id),
      width: Math.min(142, title.length * 7.1 + 18),
    };
  });
  const offshore = (
    [
      ['QĐ. Hoàng Sa', [16.55, 112.15]],
      ['QĐ. Trường Sa', [9.65, 113.75]],
    ] as const
  ).map(([title, coords]) => {
    const el = document.createElement('span');
    el.className = 'ha-sea';
    el.textContent = title;
    pins.append(el);
    return { el, point: project(coords) };
  });
  let ranked = entries.slice();
  function rank() {
    const score = (e: (typeof entries)[number]) =>
      e.id === state.focus
        ? 100
        : (e.hub === state.hub ? 20 : 0) + (e.stop ? 10 : 0) + (e.image ? 5 : 0) + (e.province ? 2 : 0);
    ranked = entries.slice().sort((a, b) => score(b) - score(a));
  }
  rank();
  function pinLayout(width: number, height: number, zoom: number) {
    const boxes: number[][] = [];
    const fits = (x: number, y: number, w: number, h: number) =>
      x >= 1 &&
      y >= 1 &&
      x + w <= width - 1 &&
      y + h <= height - 1 &&
      !(y < 55 && x + w > width - 211) &&
      !(x + w > width - 53 && y < (state.mode === 'satellite' ? 257 : 179)) &&
      !boxes.some(([a, b, r, d]) => x < r && x + w > a && y < d && y + h > b);
    let photos = 0;
    for (const p of ranked) {
      const current = p.id === state.focus;
      const nearby = p.hub === state.hub;
      if (
        !current &&
        ((zoom < 8.4 && state.camera !== 'national' && !nearby) ||
          (!p.province && !p.stop && zoom < 9) ||
          (state.camera === 'national' && zoom < 7 && !p.province))
      ) {
        p.el.hidden = true;
        continue;
      }
      const [anchorX, v] = map.getPixelFromCoordinate(p.point);
      const anchorY = relief.projectY(anchorX, v);
      if (anchorX < 0 || anchorX > width || anchorY < 0 || anchorY > height) {
        p.el.hidden = true;
        continue;
      }
      let x = anchorX,
        y = anchorY;
      const radius = current ? 11 : 8;
      // At regional zoom, keep nearby stops tappable with a fine leader to the actual anchor.
      const isStop = state.camera === 'region' && p.stop && nearby;
      if (!current && isStop && !fits(x - radius, y - radius, radius * 2, radius * 2)) {
        const offsets = [
          [0, 23],
          [22, 0],
          [-22, 0],
          [0, -23],
          [23, 23],
          [-23, 23],
          [29, -22],
          [-29, -22],
          [0, 41],
          [42, 0],
          [-42, 0],
          [36, 32],
          [-36, 32],
        ];
        const offset = offsets.find(([dx, dy]) => fits(x + dx - 11, y + dy - 11, 22, 22));
        if (offset) {
          x += offset[0];
          y += offset[1];
        }
      }
      const distance = Math.hypot(anchorX - x, anchorY - y);
      p.leader.hidden = !distance;
      if (distance) {
        p.leader.style.width = distance + 'px';
        p.leader.style.transform = 'rotate(' + Math.atan2(anchorY - y, anchorX - x) + 'rad)';
      }
      if (!fits(x - radius, y - radius, 2 * radius, 2 * radius)) {
        p.el.hidden = true;
        continue;
      }
      const photo =
        !!p.image &&
        !distance &&
        ((current && fits(x - 25, y - 51, 50, 60)) ||
          (p.stop && photos < (width < 430 ? 3 : 5) && zoom >= 6.15 && fits(x - 22, y - 45, 44, 54)));
      const start = photo ? y - 44 : y - radius;
      const side = photo ? 21 : radius;
      boxes.push([x - side, start, x + side, y + radius]);
      if (photo) {
        photos++;
        if (!p.icon.style.backgroundImage) p.icon.style.backgroundImage = 'url("' + p.image + '")';
      }
      p.el.hidden = false;
      p.el.style.left = x + 'px';
      p.el.style.top = y + 'px';
      p.el.setAttribute('aria-pressed', String(current));
      p.el.classList.toggle('ha-photo', photo);
      const w = p.width;
      const positions = [
        [x - w / 2, y + 11],
        [x + side + 4, y - 13],
        [x - side - 4 - w, y - 13],
        [x - w / 2, start - 28],
        [x - w + 10, y + 12],
        [x - 10, y + 12],
        [x - w + 10, start - 28],
        [x - 10, start - 28],
      ];
      const spot =
        (photo || current || (p.stop && (isStop || zoom >= 6.1)) || zoom > 8) &&
        positions.find(([a, b]) => fits(a, b, w, 24));
      p.el.classList.toggle('ha-named', !!spot);
      if (spot) {
        const [a, b] = spot;
        p.label.style.left = a - x + 12 + 'px';
        p.label.style.top = b - y + 12 + 'px';
        boxes.push([a, b, a + w, b + 24]);
      }
    }
    for (const sea of offshore) {
      const [x, v] = map.getPixelFromCoordinate(sea.point);
      const y = relief.projectY(x, v);
      sea.el.hidden = zoom > 7.7 || !fits(x - 48, y - 10, 96, 20);
      sea.el.style.left = x + 'px';
      sea.el.style.top = y + 'px';
    }
  }

  let lastDraw = '';
  map.on('postrender', (event) => {
    if (!active || !event.frameState) return;
    const {
      size: [width, height],
      viewState: { center, rotation, zoom },
    } = event.frameState;
    if (!width || !height) return;
    const satellite = state.mode === 'satellite';
    const moving = view.getAnimating() || view.getInteracting();
    if (!moving && zoom > 8 && !requested && !satellite) {
      requested = true;
      void localDetails()
        .then((layer) => {
          details = layer;
          layer.setVisible(state.mode === 'atlas');
          map.addLayer(layer);
        })
        .catch(() => {
          requested = false;
        });
    }
    const stamp = [...center, rotation, zoom, width, height, satellite, moving, state.focus, state.camera].join('/');
    if (stamp === lastDraw) return;
    lastDraw = stamp;
    const { ready, pending } = relief.draw({
      width,
      height,
      x: center[0],
      y: center[1],
      latitude: toLonLat(center)[1],
      rotation,
      zoom,
      moving,
      satellite,
    });
    if (pending) lastDraw = '';
    host.dataset.terrain = satellite && ready ? 'ready' : 'off';
    note.hidden = !satellite || ready;
    if (!note.hidden)
      note.textContent = pending
        ? english
          ? 'Loading terrain…'
          : 'Đang tải địa hình…'
        : english
          ? 'Terrain unavailable. Return to Atlas 2D.'
          : 'Chưa tải được địa hình. Hãy chọn Atlas 2D.';
    pinLayout(width, height, zoom);
  });
  const tools = host.querySelector<HTMLElement>('[data-tools]')!;
  function mode() {
    const satellite = state.mode === 'satellite';
    land.setVisible(!satellite);
    details?.setVisible(!satellite);
    tools
      .querySelectorAll<HTMLElement>('[data-camera-action=left],[data-camera-action=right]')
      .forEach((el) => (el.hidden = !satellite));
    for (const i of map.getInteractions().getArray()) {
      if (i instanceof PinchRotate || i instanceof DragRotate) i.setActive(satellite);
    }
    if (!satellite && view.getRotation() !== 0) {
      view.cancelAnimations();
      view.setRotation(0);
    }
    map.render();
  }
  function frame(target: CameraTarget, duration: number) {
    const [width, height] = map.getSize()!;
    const padding = [Math.min(92, height * 0.23), Math.min(85, width * 0.23), 56, Math.min(66, width * 0.19)];
    view.cancelAnimations();
    if (!duration) view.setRotation(0);
    if (target === 'destination') {
      const location = destinationSearchIndex.find((e) => e.id === state.focus)!;
      view.animate({
        center: project(location.coordinates),
        zoom: location.type === 'destination' ? 10 : Math.min(location.zoom ?? 11, 13),
        duration,
        easing: inAndOut,
      });
      return;
    }
    const area =
      target === 'national'
        ? national
        : boundingExtent(
            [...itineraries[state.hub], state.selected].map((id) =>
              project(gatewayDestinationById.get(id)!.coordinates)
            )
          );
    // Fit with the existing camera. A brief widening of the field keeps long flights legible.
    const res = view.getResolutionForExtent(area, [
      width - padding[1] - padding[3],
      height - padding[0] - padding[2],
    ]);
    const endZoom = view.getZoomForResolution(res);
    const startZoom = view.getZoom()!;
    const dest = [
      (area[0] + area[2] + (padding[1] - padding[3]) * res) / 2,
      (area[1] + area[3] + (padding[0] - padding[2]) * res) / 2,
    ];
    const travel = Math.hypot(...dest.map((n, i) => n - view.getCenter()![i])) / view.getResolution()!;
    if (duration && travel > height * 0.75 && endZoom !== undefined && target === 'region') {
      const via = Math.max(4.25, Math.min(startZoom, endZoom) - 0.86);
      view.animate({ center: dest, rotation: 0, duration, easing: inAndOut });
      view.animate(
        { zoom: via, duration: duration * 0.43, easing: easeOut },
        { zoom: endZoom, duration: duration * 0.57, easing: easeIn }
      );
    } else if (duration && view.getRotation() !== 0) {
      view.animate({ center: dest, zoom: endZoom, rotation: 0, duration, easing: inAndOut });
    } else {
      view.fit(area, { padding, duration, easing: inAndOut });
    }
  }
  function stop() {
    view.cancelAnimations();
  }
  surface.addEventListener('pointerdown', stop, { capture: true });
  surface.addEventListener('wheel', stop, { passive: true });
  const resize = new ResizeObserver(() => {
    if (!active) return;
    const old = map.getSize();
    map.updateSize();
    if (old && old[0] !== map.getSize()?.[0] && state.camera !== 'destination' && !manual) frame(state.camera, 0);
  });
  let manual = false;
  surface.addEventListener('pointerdown', () => {
    manual = true;
  });
  surface.addEventListener(
    'wheel',
    () => {
      manual = true;
    },
    { passive: true }
  );
  resize.observe(surface);
  map.updateSize();
  mode();
  frame('national', 0);
  map.renderSync();

  return {
    update(next: AtlasState, navigate: boolean) {
      const resume = !active;
      state = next;
      active = true;
      relief.setActive(true);
      map.updateSize();
      lastDraw = '';
      rank();
      mode();
      if (resume) frame('national', 0);
      if (navigate) {
        manual = false;
        frame(next.camera, reduced() ? 0 : surface.clientWidth < 430 ? 950 : 1250);
      }
    },
    adjust(action: string) {
      manual = true;
      stop();
      const duration = reduced() ? 0 : 320;
      if (action === 'in' || action === 'out')
        view.animate({ zoom: view.getZoom()! + (action === 'in' ? 1 : -1), duration });
      else view.animate({ rotation: view.getRotation() + ((action === 'left' ? -1 : 1) * Math.PI) / 6, duration });
    },
    reset() {
      stop();
      view.setRotation(0);
      frame('national', 0);
      manual = false;
      active = false;
      relief.setActive(false);
      host.dataset.terrain = 'off';
    },
  };
}
