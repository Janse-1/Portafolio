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
}

/** Micro-animaciones internas de cada mockup, disparadas una vez. */
function mockup(outline: HTMLElement) {
  const thumb = $('.thumb', outline)!;

  // Kanban: tarjetas que caen en cascada por columnas
  const kanbanCards = $$('.mk-card', outline);
  if (kanbanCards.length) {
    utils.set(kanbanCards, { opacity: 0, translateY: 30, scale: 0.94 });
    animate(kanbanCards, {
      opacity: (el: unknown) => ((el as HTMLElement).classList.contains('done') ? 0.55 : 1),
      translateY: 0,
      scale: 1,
      duration: 900,
      delay: stagger(70, { start: 200 }),
      ease: 'outBack(1.4)',
      autoplay: once(thumb, 'bottom-=15% top'),
    });
  }

  // Grafo: aristas, nodos y luego el camino óptimo dibujándose
  const path = $<SVGPathElement>('.g-path', outline);
  if (path) {
    const edges = $$('.g-edges line', outline);
    const nodes = $$('.g-nodes circle', outline);
    utils.set(nodes, { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    utils.set(edges, { opacity: 0 });
    const [drawPath] = svg.createDrawable(path);
    utils.set(drawPath, { draw: '0 0' });

    const trigger = once(thumb, 'bottom-=20% top');
    animate(edges, { opacity: 1, duration: 600, delay: stagger(40), ease: 'outQuad', autoplay: trigger });
    animate(nodes, {
      scale: 1,
      duration: 800,
      delay: stagger(60, { start: 200 }),
      ease: 'outElastic(1, .6)',
      autoplay: once(thumb, 'bottom-=20% top'),
    });
    animate(drawPath, {
      draw: ['0 0', '0 1'],
      duration: 1800,
      delay: 900,
      ease: 'inOutQuart',
      autoplay: once(thumb, 'bottom-=20% top'),
    });
  }

  // Datos: barras creciendo + línea de tendencia
  const bars = $$('.md-bars rect', outline);
  if (bars.length) {
    utils.set(bars, { scaleY: 0 });
    animate(bars, {
      scaleY: 1,
      duration: 1100,
      delay: stagger(60, { start: 150 }),
      ease: 'outExpo',
      autoplay: once(thumb, 'bottom-=15% top'),
    });
    const line = $<SVGPathElement>('.md-line', outline)!;
    const [drawLine] = svg.createDrawable(line);
    utils.set(drawLine, { draw: '0 0' });
    animate(drawLine, {
      draw: ['0 0', '0 1'],
      duration: 1600,
      delay: 700,
      ease: 'inOutQuart',
      autoplay: once(thumb, 'bottom-=15% top'),
    });
  }

  // Tabla: filas en cascada
  const rows = $$('.mt-row', outline);
  if (rows.length) {
    utils.set(rows, { opacity: 0, translateX: -24 });
    animate(rows, {
      opacity: 1,
      translateX: 0,
      duration: 900,
      delay: stagger(80, { start: 200 }),
      ease: 'outExpo',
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
