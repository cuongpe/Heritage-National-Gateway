import {
  atlasBounds,
  featuredHubs,
  gatewayDestinationById,
  hubSpotlight,
  type HubId,
} from '../data/national/gateway';
import { discoveryAnchor } from '../data/national/map-graphic';
import type { AtlasState, createAtlas } from './interactive-atlas';
import { mapSpotlightPlacements } from '../data/national/map-spotlight';
import { translate } from '../data/national/locale';
import { destinationSearchIndex, type DestinationSearchEntry } from '../data/destinations/search-index';
import { featuredYouTubeEmbedUrl } from '../lib/destination-media';
import { bindMapSearch } from './national-map-search';

const gateway = document.querySelector<HTMLElement>('[data-discovery-gateway]');
if (gateway) initGateway(gateway);

function initGateway(root: HTMLElement) {
  const lang = root.dataset.lang === 'en' ? 'en' : 'vi';
  const t = (copy: Parameters<typeof translate>[0]) => translate(copy, lang);
  const selectAll = <T extends Element>(selector: string) => [...root.querySelectorAll<T>(selector)];
  const hubButtons = selectAll<HTMLButtonElement>('[data-gateway-hub]');
  const pins = selectAll<HTMLButtonElement>('[data-gateway-pin]');
  const leaders = selectAll<SVGLineElement>('[data-gateway-leader]');
  const lists = selectAll<HTMLElement>('[data-gateway-list]');
  const listButtons = selectAll<HTMLButtonElement>('[data-gateway-destination]');
  const templates = new Map(
    selectAll<HTMLTemplateElement>('[data-gateway-detail]').map((item) => [item.dataset.gatewayDetail, item])
  );
  const spotlight = root.querySelector<HTMLElement>('[data-gateway-spotlight]')!;
  const mapKey = root.querySelector<HTMLElement>('[data-gateway-map-key]')!;
  const status = root.querySelector<HTMLElement>('[data-gateway-status]')!;
  const placePin = root.querySelector<HTMLElement>('[data-gateway-place-pin]')!;
  const found = root.querySelector<HTMLElement>('[data-gateway-found]')!;
  const placeName = root.querySelector<HTMLElement>('[data-gateway-place-name]')!;
  const placeDescription = root.querySelector<HTMLElement>('[data-gateway-place-description]')!;
  const placeLink = root.querySelector<HTMLAnchorElement>('[data-gateway-place-link]')!;
  const videoDialog = root.querySelector<HTMLDialogElement>('[data-gateway-video-dialog]')!;

  const player = root.querySelector<HTMLElement>('[data-gateway-player]')!;
  const watchLink = root.querySelector<HTMLAnchorElement>('[data-gateway-watch-link]')!;
  const provinceSelect = root.querySelector<HTMLSelectElement>('[data-gateway-province-select]')!;
  const host = root.querySelector<HTMLElement>('[data-atlas]')!;
  const stage = host.querySelector<HTMLElement>('[data-atlas-stage]')!;
  const openMap = root.querySelector<HTMLElement>('[data-gateway-open-map]')!;
  const directory = root.querySelector<HTMLElement>('[data-directory]')!;
  const credit = root.querySelector<HTMLElement>('[data-atlas-credit]')!;
  const message = host.querySelector<HTMLElement>('[data-atlas-message]')!;
  let selected = gatewayDestinationById.get(hubSpotlight('ho-chi-minh').destination.id)!;
  let camera: AtlasState['camera'] = 'national';
  let mode: AtlasState['mode'] = 'atlas';
  let focus = selected.destinationId;
  let interactive = false;
  let engine: ReturnType<typeof createAtlas> | undefined;
  let loading: Promise<typeof import('./interactive-atlas')> | undefined;
  let request = 0;

  function sync() {
    host.dataset.mode = mode;
    host.dataset.camera = interactive ? camera : 'overview';
    stage.hidden = !interactive;
    openMap.hidden = interactive;
    directory.hidden = credit.hidden = !interactive;
    host.querySelector<HTMLElement>('.n-gateway-plane')!.inert = interactive;
    host.querySelector<HTMLElement>('[data-tools]')!.hidden = !interactive;
    for (const item of selectAll<HTMLElement>('[data-layer-credit]')) item.hidden = item.dataset.layerCredit !== mode;
    for (const item of selectAll<HTMLButtonElement>('[data-view]'))
      item.setAttribute('aria-pressed', String(item.dataset.view === mode));
  }

  async function explore(navigate: boolean) {
    const token = ++request;
    const state = { hub: selected.hubId, selected: selected.destinationId, focus, mode, camera };
    if (!engine) {
      message.hidden = false;
      message.textContent = t(['Đang mở bản đồ…', 'Opening map…']);
      try {
        loading ??= import('./interactive-atlas');
        const module = await loading;
        if (token !== request) return;
        interactive = true;
        sync();
        message.hidden = true;
        message.onclick = null;
        engine = module.createAtlas(host, state, choose, lang === 'en');
        navigate = camera !== 'national';
      } catch {
        if (token !== request) return;
        loading = undefined;
        mode = 'atlas';
        interactive = false;
        sync();
        message.hidden = false;
        message.textContent = t(['Chưa tải được bản đồ. Chạm để thử lại.', 'Map unavailable. Tap to retry.']);
        message.onclick = () => void explore(true);
        return;
      }
    }
    interactive = true;
    sync();
    engine.update(state, navigate);
  }

  function choose(id: string) {
    const entry = destinationSearchIndex.find((item) => item.id === id);
    if (!entry) return;
    resetSearch();
    selectDestination(gatewayDestinationById.has(id) ? id : entry.provinceId, entry);
  }

  function overview() {
    request++;
    resetSearch();
    engine?.reset();
    camera = 'national';
    mode = 'atlas';
    interactive = false;
    message.hidden = true;
    selectDestination(hubSpotlight('ho-chi-minh').destination.id, undefined, 'national');
    sync();
  }

  const resetSearch = bindMapSearch(root.querySelector<HTMLElement>('[data-map-search]')!, (entry) => {
    selectDestination(gatewayDestinationById.has(entry.id) ? entry.id : entry.provinceId, entry);
  });

  function selectDestination(
    id: string,
    entry?: DestinationSearchEntry,
    target: AtlasState['camera'] = 'destination'
  ) {
    const destination = gatewayDestinationById.get(id);
    const template = templates.get(id);
    if (!destination || !template) return;
    const hub = featuredHubs[destination.hubId];
    const changedHub = selected.hubId !== destination.hubId;
    const priority = hubSpotlight(hub.hubId);
    const sponsored = priority.placement;
    const preview =
      sponsored || (!destination.image && !destination.destinationUrl) ? priority.destination : destination;
    const campaign = sponsored
      ? root.querySelector<HTMLTemplateElement>('[data-campaign="' + mapSpotlightPlacements.indexOf(sponsored) + '"]')
      : null;
    const hero = campaign ?? templates.get(preview.destinationId)!;
    if (
      spotlight.firstElementChild?.getAttribute('data-spotlight-id') !== preview.destinationId ||
      Boolean(spotlight.querySelector('[data-sponsored]')) !== !!sponsored
    ) {
      spotlight.replaceChildren(hero.content.cloneNode(true));
    }
    selected = destination;
    camera = target;
    focus = entry?.id ?? id;
    provinceSelect.value = target === 'destination' ? destination.provinceId : '';
    root.dataset.selectedPlace = focus;
    root.dataset.selectedDestination = id;
    root.dataset.activeHub = hub.hubId;
    const visibleIds = new Set<string>([...hub.destinationList, id]);
    const detail = entry?.type !== 'destination' && entry?.id !== id ? entry : undefined;
    for (const button of hubButtons)
      button.setAttribute('aria-pressed', String(button.dataset.gatewayHub === hub.hubId));
    for (const pin of pins) {
      pin.hidden = !visibleIds.has(pin.dataset.gatewayPin!);
      pin.setAttribute('aria-pressed', String(pin.dataset.gatewayPin === id));
    }
    for (const leader of leaders) leader.dataset.visible = String(visibleIds.has(leader.dataset.gatewayLeader!));
    for (const list of lists) {
      list.hidden = list.dataset.gatewayList !== hub.hubId;
      if (changedHub) list.querySelector('details')!.open = false;
    }
    for (const button of listButtons) {
      const current = button.dataset.gatewayDestination === id;
      button.setAttribute('aria-pressed', String(current));
      if (current) {
        const more = button.closest('details');
        if (more instanceof HTMLDetailsElement) more.open = true;
      }
    }
    mapKey.textContent = t(hub.title);
    status.textContent = t(hub.title) + ' · ' + destination.title;
    found.hidden = !detail && preview.destinationId === id;
    if (!detail && !found.hidden) {
      placeName.textContent = destination.title;
      placeDescription.textContent = destination.description
        ? t(destination.description)
        : t(['Điểm đến đang được cập nhật.', 'Destination information coming soon.']);
      placeLink.hidden = !destination.destinationUrl;
      if (destination.destinationUrl) placeLink.href = destination.destinationUrl;
      else placeLink.removeAttribute('href');
    }
    placePin.hidden = !detail;
    if (detail) {
      const point = discoveryAnchor(detail.coordinates);
      placePin.style.left = ((point.x - atlasBounds.x) / atlasBounds.width) * 100 + '%';
      placePin.style.top = ((point.y - atlasBounds.y) / atlasBounds.height) * 100 + '%';
      placeName.textContent = lang === 'en' ? detail.nameEn : detail.nameVi;
      placeDescription.textContent = t(detail.description);
      placeLink.hidden = !detail.existingContentUrl;
      if (detail.existingContentUrl) placeLink.href = detail.existingContentUrl;
      else placeLink.removeAttribute('href');
    }
    if (target !== 'national') void explore(true);
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    if (!button) return;
    const hubId = button.dataset.gatewayHub as HubId | undefined;
    const destinationId = button.dataset.gatewayDestination ?? button.dataset.gatewayPin;
    if (hubId || destinationId) {
      resetSearch();
      if (hubId) selectDestination(hubSpotlight(hubId).destination.id, undefined, 'region');
      else selectDestination(destinationId!);
      if (
        destinationId &&
        button.hasAttribute('data-gateway-destination') &&
        matchMedia('(max-width:760px)').matches
      ) {
        host.scrollIntoView({
          block: 'center',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
      }
    }
    const video = button.dataset.gatewayVideo;
    if (video) {
      const embed = featuredYouTubeEmbedUrl(video);
      if (!embed) return;
      const iframe = document.createElement('iframe');
      iframe.src = embed.replace('mute=1', 'mute=0');
      iframe.title = t(['Phim Heritage về Hà Nội', 'Heritage film about Hanoi']);
      iframe.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      player.replaceChildren(iframe);
      watchLink.href = video;
      videoDialog.showModal();
    }
    if (button.dataset.view) {
      mode = button.dataset.view === 'satellite' ? 'satellite' : 'atlas';
      void explore(false);
    }
    const action = button.dataset.cameraAction;
    if (action === 'reset') overview();
    else if (action) engine?.adjust(action);
    if (button.hasAttribute('data-gateway-open-map')) void explore(false);
  });
  provinceSelect.addEventListener('change', () => {
    if (provinceSelect.value) choose(provinceSelect.value);
    else overview();
  });
  videoDialog.addEventListener('close', () => player.replaceChildren());
  // Re-evaluate placement validity against Vietnam time even on cached static pages.
  selectDestination(selected.destinationId, undefined, 'national');

  function handleHash() {
    const { hash } = location;
    if (hash.startsWith('#destination-')) {
      const id = hash.slice('#destination-'.length);
      if (!gatewayDestinationById.has(id)) return;
      selectDestination(id);
      root.scrollIntoView();
    } else if (hash.startsWith('#place-')) {
      const entry = destinationSearchIndex.find((item) => item.id === hash.slice('#place-'.length));
      if (!entry) return;
      selectDestination(gatewayDestinationById.has(entry.id) ? entry.id : entry.provinceId, entry);
      root.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();
}
