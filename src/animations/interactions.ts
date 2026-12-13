import { animate, onScroll, stagger, utils } from 'animejs';
import { $, $$, isTouch } from '../lib/dom';

export function setupInteractions(reduced: boolean) {
  navIndicator(reduced);
  pointerGlare();
  copyEmail();
  dotGrid(reduced);
  if (!reduced && !isTouch()) magnetic();
  const year = $('.year');
  if (year) year.textContent = String(new Date().getFullYear());
}

/* ---------- indicador "píldora" que sigue a la sección activa ---------- */
function navIndicator(reduced: boolean) {
  const pill = $('.nav-pill')!;
  const indicator = $('.nav-indicator', pill)!;
  const links = $$<HTMLAnchorElement>('.nav-link', pill);
  const map: Record<string, string> = { enfoque: 'trabajo', trabajo: 'trabajo', info: 'info', contacto: 'contacto' };
  let current = '';

  const moveTo = (key: string) => {
    if (key === current) return;
    current = key;
    links.forEach((l) => l.classList.toggle('is-active', l.dataset.section === key));
    const link = links.find((l) => l.dataset.section === key);
    if (!link) {
      animate(indicator, { opacity: 0, duration: reduced ? 0 : 400, ease: 'outQuad' });
      return;
    }
    animate(indicator, {
      translateX: link.offsetLeft - 5,
      width: link.offsetWidth,
      opacity: 1,
      duration: reduced ? 0 : 700,
      ease: 'outElastic(1, .85)',
    });
  };

  const sections = ['enfoque', 'trabajo', 'info', 'contacto']
    .map((id) => document.getElementById(id))
    .filter(Boolean) as HTMLElement[];

  const io = new IntersectionObserver(
    () => {
      const mid = window.innerHeight * 0.5;
      let active = '';
      sections.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) active = map[s.id];
      });
      moveTo(active);
    },
    { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
  );
  sections.forEach((s) => io.observe(s));
  window.addEventListener('resize', () => {
    const k = current;
    current = '';
    moveTo(k);
  });
}

/* ---------- brillo que sigue al cursor en tarjetas ---------- */
function pointerGlare() {
  $$('.project-card, .focus-card, .data-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ---------- botones magnéticos ---------- */
function magnetic() {
  $$('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      animate(btn, { translateX: x * 0.25, translateY: y * 0.4, duration: 500, ease: 'outExpo' });
    });
    btn.addEventListener('pointerleave', () => {
      animate(btn, { translateX: 0, translateY: 0, duration: 900, ease: 'outElastic(1, .4)' });
    });
  });
}

/* ---------- copiar email con micro-animación ---------- */
function copyEmail() {
  const btn = $<HTMLButtonElement>('[data-email]');
  if (!btn) return;
  const label = $('.btn-label', btn)!;
  const original = label.textContent ?? '';
  const email = btn.dataset.email ?? '';

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    await animate(label, { translateY: [0, -14], opacity: [1, 0], duration: 200, ease: 'inQuad' });
    label.textContent = '¡Copiado!';
    animate(label, { translateY: [14, 0], opacity: [0, 1], duration: 500, ease: 'outExpo' });
    setTimeout(() => {
      label.textContent = original;
      animate(label, { opacity: [0, 1], duration: 400 });
    }, 2000);
  });
}

/* ---------- cuadrícula interactiva estilo animejs.com ---------- */
function dotGrid(reduced: boolean) {
  const host = $('.dot-grid');
  if (!host) return;
  const section = host.parentElement!;
  const CELL = 32;
  let cols = 0;
  let rows = 0;
  let dots: HTMLElement[] = [];

  const build = () => {
    const w = section.clientWidth;
    const h = section.clientHeight;
    const c = Math.min(Math.ceil(w / CELL), 60);
    const r = Math.min(Math.ceil(h / CELL), 34);
    if (c === cols && r === rows) return;
    cols = c;
    rows = r;
    host.style.gridTemplateColumns = `repeat(${cols}, ${CELL}px)`;
    host.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < cols * rows; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.i = String(i);
      cell.appendChild(document.createElement('span'));
      frag.appendChild(cell);
    }
    host.appendChild(frag);
    dots = $$('.cell span', host);
  };

  const ripple = (from: number | 'center') => {
    if (reduced) return;
    animate(dots, {
      scale: [
        { to: 2.6, duration: 260, ease: 'outSine' },
        { to: 1, duration: 900, ease: 'outElastic(1, .5)' },
      ],
      backgroundColor: [
        { to: 'rgba(242,242,242,0.9)', duration: 260 },
        { to: 'rgba(242,242,242,0.22)', duration: 900 },
      ],
      translateY: [
        { to: -6, duration: 260, ease: 'outSine' },
        { to: 0, duration: 900, ease: 'outElastic(1, .5)' },
      ],
      delay: stagger(38, { grid: [cols, rows], from }),
    });
  };

  build();
  window.addEventListener('resize', () => build());

  if (!reduced) {
    utils.set(dots, { scale: 0 });
    animate(dots, {
      scale: 1,
      duration: 700,
      delay: stagger(26, { grid: [cols, rows], from: 'center' }),
      ease: 'outExpo',
      autoplay: onScroll({ target: section, enter: 'bottom-=20% top', repeat: false }),
      onComplete: () => ripple('center'),
    });
  }

  host.addEventListener('click', (e) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>('.cell');
    if (cell) ripple(Number(cell.dataset.i));
  });
}
