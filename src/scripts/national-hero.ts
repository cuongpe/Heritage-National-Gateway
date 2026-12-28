const hero = document.querySelector<HTMLElement>('[data-national-hero]');
if (hero) {
  const slides = [...hero.querySelectorAll<HTMLElement>('[data-slide]')];
  const indicators = [...hero.querySelectorAll<HTMLButtonElement>('[data-slide-to]')];
  const controls = hero.querySelector<HTMLElement>('[data-slide-controls]')!;
  const images = hero.querySelector<HTMLElement>('.n-hero-images')!;
  const download = hero.querySelector<HTMLAnchorElement>('.n-hero-download');
  if (download) {
    const ua = navigator.userAgent;
    const appleMobile = /iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const store = /Android/i.test(ua) ? download.dataset.android : appleMobile ? download.dataset.ios : undefined;
    if (store) download.href = store;
  }

  let index = 0;
  let requested = 0;

  async function select(target: number) {
    const request = ++requested;
    index = (target + slides.length) % slides.length;
    const slide = slides[index]!;
    const template = slide.querySelector('template');
    if (template) {
      const img = template.content.querySelector('img')!;
      img.loading = 'eager';
      template.replaceWith(img);
    }
    try { await slide.querySelector('img')?.decode(); } catch { /* Keep navigation usable if an image fails. */ }
    if (request !== requested) return;
    slides.forEach((element, i) => {
      element.classList.toggle('is-current', i === index);
      element.inert = i !== index;
      element.setAttribute('aria-hidden', String(i !== index));
    });
    indicators.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  controls.hidden = false;
  hero.querySelector('[data-slide-prev]')?.addEventListener('click', () => void select(index - 1));
  hero.querySelector('[data-slide-next]')?.addEventListener('click', () => void select(index + 1));
  indicators.forEach((button, i) => button.addEventListener('click', () => void select(i)));

  let start: { id: number; x: number; y: number } | undefined;
  let dragged = false;
  images.addEventListener('dragstart', event => event.preventDefault());
  images.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    // Capture on the original link so a normal tap still follows its destination.
    if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId);
  });
  images.addEventListener('pointercancel', () => { start = undefined; });
  images.addEventListener('pointerup', event => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = undefined;
    dragged = Math.hypot(dx, dy) > 10;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      void select(index + (dx < 0 ? 1 : -1));
    }
  });
  images.addEventListener('click', event => {
    if (dragged && event.detail !== 0) event.preventDefault();
  }, true);
}
