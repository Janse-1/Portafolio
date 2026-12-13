import { animate, createTimer, onScroll, stagger, svg, utils } from 'animejs';
import { $, $$, formatNumber, gridColumns } from '../lib/dom';
import type { Splits } from './split';

/** Animación "una sola vez" cuando el elemento entra en pantalla. */
const once = (target: Element, enter = 'bottom-=12% top') =>
  onScroll({ target: target as HTMLElement, enter, repeat: false });

/** Animación ligada al scroll (scrubbing suavizado). */
const scrub = (target: Element, enter: string, leave: string, sync: number | string = 0.25) =>
  onScroll({ target: target as HTMLElement, enter, leave, sync });

export function setupScroll(splits: Splits) {
  progressBar();
  heroExit();
  headings(splits);
  reveals();
  focusCards();
  projects();
  marquee();
  info();
  stackGrid();
  footer();
}

/* ---------- barra de progreso ---------- */
function progressBar() {
  animate('.scroll-progress span', {
    scaleX: [0, 1],
    ease: 'linear',
    autoplay: onScroll({
      target: document.documentElement,
      enter: 'top top',
      leave: 'bottom bottom',
      sync: true,
    }),
  });
}

/* ---------- hero: se aleja al hacer scroll ---------- */
function heroExit() {
  const hero = $('.section-hero')!;
  animate('.hero-window-wrap', {
    scale: [1, 0.9],
    translateY: [0, 80],
    opacity: [1, 0.25],
    ease: 'linear',
    autoplay: scrub(hero, 'top top', 'top bottom', 0.2),
  });
}

/* ---------- titulares palabra por palabra ---------- */
function headings(splits: Splits) {
  splits.headings.forEach(({ el, words }) => {
    animate(words, {
      translateY: '0%',
      duration: 1200,
      delay: stagger(70),
      ease: 'outExpo',
      autoplay: once(el),
    });
  });
}

/* ---------- reveals genéricos ---------- */
function reveals() {
  $$('.reveal').forEach((el) => {
    utils.set(el, { opacity: 0, translateY: 40 });
    animate(el, {
      opacity: 1,
      translateY: 0,
      duration: 1100,
      ease: 'outExpo',
      autoplay: once(el, 'bottom-=8% top'),
    });
  });

  // contadores
  $$('.count').forEach((el) => {
    const to = Number(el.dataset.to ?? 0);
    const obj = { v: 0 };
    animate(obj, {
      v: to,
      duration: 2000,
      ease: 'outExpo',
      onUpdate: () => (el.textContent = formatNumber(obj.v)),
      autoplay: once(el, 'bottom-=10% top'),
    });
  });
}

/* ---------- áreas de enfoque ---------- */
function focusCards() {
  const grid = $('.focus-grid')!;
  const cards = $$('.reveal-card', grid);
  utils.set(cards, { opacity: 0, translateY: 80, rotateX: -12 });

  animate(cards, {
    opacity: 1,
    translateY: 0,
    rotateX: 0,
    duration: 1400,
    delay: stagger(120),
    ease: 'outExpo',
    autoplay: once(grid),
  });

  // iconos que se dibujan siguiendo el scroll
  cards.forEach((card) => {
    animate(svg.createDrawable($$('.draw-scroll', card)), {
      draw: ['0 0', '0 1'],
      ease: 'inOutQuad',
      delay: stagger(120),
      autoplay: scrub(card, 'bottom top', 'center center', 0.3),
    });
  });
}

/* ---------- proyectos ---------- */
function projects() {
  $$('.project-outline').forEach((outline) => {
    // la tarjeta "se levanta" con el scroll
    animate(outline, {
      scale: [0.88, 1],
      rotateX: [18, 0],
      translateY: [80, 0],
      opacity: [0.3, 1],
      ease: 'outQuad',
      autoplay: scrub(outline, 'bottom top', 'center top', 0.2),
    });

    // el mockup sube con parallax dentro de la tarjeta
    const thumb = $('.thumb', outline)!;
    animate(thumb, {
      translateY: [140, 0],
      ease: 'outQuad',
      autoplay: scrub(outline, 'bottom top', 'top top', 0.2),
    });

    mockup(outline);
  });
  // tarjetas de ingeniería y análisis de datos
  const dataGrid = $('.data-grid');
  if (dataGrid) {
    const cards = $$('.reveal-data', dataGrid);
    utils.set(cards, { opacity: 0, translateY: 60 });
    animate(cards, {
      opacity: 1,
      translateY: 0,
      duration: 1200,
      delay: stagger(140),
      ease: 'outExpo',
      autoplay: once(dataGrid),
    });
  }
}

/** Micro-animaciones internas de cada mockup, disparadas una vez. */
function mockup(outline: HTMLElement) {
  const thumb = $('.thumb', outline)!;

  // ParLIA: barras de evaluación + módulos en cascada
  const fills = $$('.mp-fill', outline);
  if (fills.length) {
    const mods = $$('.mp-mod', outline);
    utils.set(fills, { scaleX: 0 });
    utils.set(mods, { opacity: 0, translateX: 20 });

    animate(fills, {
      scaleX: 1,
      duration: 1200,
      delay: stagger(140, { start: 220 }),
      ease: 'outExpo',
      autoplay: once(thumb, 'bottom-=15% top'),
    });
    animate(mods, {
      opacity: 1,
      translateX: 0,
      duration: 900,
      delay: stagger(100, { start: 260 }),
      ease: 'outExpo',
      autoplay: once(thumb, 'bottom-=15% top'),
    });
  }

  // Voxel: cubo 3D LED (nodos con stagger desde el centro + flujo vectorial dibujado)
  const flows = $$<SVGPathElement>('.vx-flow', outline);
  if (flows.length) {
    const leds = $$('.vx-leds circle', outline);
    const frame = $$('.vx-frame *', outline);
    utils.set(frame, { opacity: 0 });
    utils.set(leds, { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    const drawFlows = svg.createDrawable(flows);
    utils.set(drawFlows, { draw: '0 0' });

    animate(frame, {
      opacity: 1,
      duration: 700,
      delay: stagger(50),
      ease: 'outQuad',
      autoplay: once(thumb, 'bottom-=20% top'),
    });
    animate(leds, {
      scale: 1,
      duration: 900,
      delay: stagger(35, { from: 'center', start: 180 }),
      ease: 'outElastic(1, .6)',
      autoplay: once(thumb, 'bottom-=20% top'),
    });
    animate(drawFlows, {
      draw: ['0 0', '0 1'],
      duration: 1700,
      delay: stagger(160, { start: 550 }),
      ease: 'inOutQuart',
      autoplay: once(thumb, 'bottom-=20% top'),
    });
  }

  // Cactours: hilo de oferta → contraoferta → acuerdo en cascada
  const bids = $$('.mc-bid', outline);
  if (bids.length) {
    const tour = $('.mc-tour', outline);
    if (tour) {
      utils.set(tour, { opacity: 0, translateY: 24 });
      animate(tour, {
        opacity: 1,
        translateY: 0,
        duration: 950,
        ease: 'outExpo',
        autoplay: once(thumb, 'bottom-=15% top'),
      });
    }
    utils.set(bids, { opacity: 0, translateX: 28, scale: 0.96 });
    animate(bids, {
      opacity: 1,
      translateX: 0,
      scale: 1,
      duration: 950,
      delay: stagger(180, { start: 240 }),
      ease: 'outBack(1.3)',
      autoplay: once(thumb, 'bottom-=15% top'),
    });
  }
}

/* ---------- marquee con velocidad reactiva al scroll ---------- */
function marquee() {
  const track = $('.marquee-track')!;
  const loop = animate(track, {
    translateX: ['0%', '-50%'],
    duration: 38000,
    ease: 'linear',
    loop: true,
  });

  let lastY = window.scrollY;
  let boost = 0;
  createTimer({
    onUpdate: () => {
      const y = window.scrollY;
      const v = Math.abs(y - lastY);
      lastY = y;
      boost = Math.max(boost * 0.92, Math.min(v * 0.35, 9));
      loop.speed = 1 + boost;
    },
  });
}

/* ---------- info ---------- */
function info() {
  const portrait = $('.portrait-window')!;
  utils.set(portrait, { opacity: 0, scale: 0.9, rotate: -3 });
  animate(portrait, {
    opacity: 1,
    scale: 1,
    rotate: 0,
    duration: 1600,
    ease: 'outExpo',
    autoplay: once(portrait),
  });

  // parallax del retrato dentro de su ventana
  animate('.portrait-img img', {
    translateY: [40, -10],
    scale: [1.08, 1],
    ease: 'linear',
    autoplay: scrub(portrait, 'bottom top', 'top top', 0.2),
  });

  // trayectoria: experiencia y educación en cascada por columna
  $$('.timeline-list').forEach((list) => {
    const items = $$('.timeline-item', list);
    utils.set(items, { opacity: 0, translateY: 32 });
    animate(items, {
      opacity: 1,
      translateY: 0,
      duration: 1000,
      delay: stagger(110),
      ease: 'outExpo',
      autoplay: once(list, 'bottom-=10% top'),
    });
  });
}

/* ---------- stack: stagger en cuadrícula desde el centro ---------- */
function stackGrid() {
  const grid = $('.stack-grid')!;
  const items = $$('.stack-item', grid);
  const cols = gridColumns(grid);
  const rows = Math.ceil(items.length / cols);
  utils.set(items, { opacity: 0, scale: 0.6, translateY: 30 });

  animate(items, {
    opacity: 1,
    scale: 1,
    translateY: 0,
    duration: 1200,
    delay: stagger(70, { grid: [cols, rows], from: 'center' }),
    ease: 'outElastic(1, .7)',
    autoplay: once(grid),
  });
}

/* ---------- footer: logo dibujándose ---------- */
function footer() {
  const mark = $('.footer-mark')!;
  animate(svg.createDrawable($$('rect, path', mark)), {
    draw: ['0 0', '0 1'],
    duration: 1600,
    delay: stagger(150),
    ease: 'inOutQuart',
    autoplay: once(mark, 'bottom-=5% top'),
  });
}
