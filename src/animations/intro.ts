import { animate, createTimeline, stagger, svg, utils } from 'animejs';
import { $, $$ } from '../lib/dom';
import type { Splits } from './split';

/**
 * Fase 1 — Loader: dibuja el logotipo trazo a trazo, cuenta de 000 a 100
 * y llena la barra inferior. Resuelve cuando termina.
 */
export function playLoader(): Promise<void> {
  const counter = $('.loader-count')!;
  const progress = { value: 0 };

  utils.set('.loader-logo .draw', { opacity: 1 });

  const tl = createTimeline({ defaults: { ease: 'inOutQuart' } })
    .add(svg.createDrawable('.loader-logo .draw'), {
      draw: ['0 0', '0 1'],
      duration: 1300,
      delay: stagger(160),
    })
    .add(
      progress,
      {
        value: 100,
        duration: 1500,
        onUpdate: () => {
          counter.textContent = String(Math.round(progress.value)).padStart(3, '0');
        },
      },
      0,
    )
    .add('.loader-bar span', { scaleX: [0, 1], duration: 1500 }, 0)
    .add('.loader-text', { opacity: [0, 1], translateY: [10, 0], duration: 800, ease: 'outExpo' }, 200)
    .add('.loader-logo rect', { fill: ['rgba(242,242,242,0)', 'rgba(242,242,242,0.06)'], duration: 600 }, '-=500');

  return new Promise((resolve) => {
    tl.then(() => resolve());
  });
}

/**
 * Fase 2 — Salida del loader + entrada del hero.
 * Todo vive en una sola timeline para controlar los solapamientos.
 */
export function playIntro(splits: Splits): Promise<void> {
  const loader = $('.loader')!;
  const heroAbout = $('.split-lines')!;
  const typed = $('.typed')!;
  const fullTitle = typed.dataset.text ?? '';
  const typing = { n: 0 };

  // estados iniciales de lo que entra en escena
  utils.set('.hero-window', { opacity: 0, translateY: 120, scale: 0.92, rotateX: 14 });
  utils.set('.hero-glow', { opacity: 0 });
  utils.set('.window-bar .dot', { scale: 0 });
  utils.set('.nav-item', { opacity: 0, translateY: -24 });
  utils.set('.hero-status', { opacity: 0, translateX: -16 });
  utils.set('.divider-line', { scaleX: 0 });
  utils.set('.divider-label', { opacity: 0, translateY: 12 });
  utils.set('.window-plus', { opacity: 0, rotate: -90 });

  const tl = createTimeline({ defaults: { ease: 'outExpo' } })
    // salida del loader
    .add('.loader-center', { translateY: -60, opacity: 0, duration: 700, ease: 'inQuart' })
    .add('.loader-bottom', { opacity: 0, duration: 400, ease: 'inQuad' }, '<<')
    .add(loader, {
      translateY: '-100%',
      duration: 1100,
      ease: 'inOutExpo',
      onComplete: () => {
        loader.remove();
        document.body.classList.remove('is-loading');
      },
    }, '-=250')
    // ventana del hero
    .add('.hero-window', {
      opacity: [0, 1],
      translateY: 0,
      scale: 1,
      rotateX: 0,
      duration: 1600,
    }, '-=650')
    .add('.hero-glow', { opacity: 0.35, duration: 2000, ease: 'outSine' }, '<<+=200')
    .add('.window-bar .dot', { scale: [0, 1], duration: 900, delay: stagger(90), ease: 'outElastic(1, .55)' }, '<<+=300')
    .add('.window-plus', { opacity: 1, rotate: 0, duration: 900 }, '<<+=150')
    .add(typing, {
      n: fullTitle.length,
      duration: fullTitle.length * 38,
      ease: 'linear',
      onUpdate: () => {
        typed.textContent = fullTitle.slice(0, Math.round(typing.n));
      },
    }, '<<')
    // titular: caracteres subiendo con stagger
    .add(splits.heroChars, {
      translateY: '0%',
      rotate: 0,
      duration: 1300,
      delay: stagger(16),
    }, '<<+=100')
    .add(splits.heroLines(), {
      translateY: '0%',
      duration: 1200,
      delay: stagger(110),
      onBegin: () => heroAbout.dispatchEvent(new Event('revealed')),
    }, '<<+=500')
    .add('.hero-status', { opacity: 1, translateX: 0, duration: 1000 }, '<<+=200')
    // navegación
    .add('.nav-item', { opacity: 1, translateY: 0, duration: 1000, delay: stagger(90) }, '<<-=600')
    .add('.divider-line', { scaleX: 1, duration: 1400, ease: 'inOutExpo' }, '<<')
    .add('.divider-label', { opacity: 1, translateY: 0, duration: 900 }, '-=700');

  return new Promise((resolve) => {
    tl.then(() => {
      startShine();
      resolve();
    });
  });
}

/** Reflejo diagonal que recorre la ventana del hero cada pocos segundos. */
function startShine() {
  animate('.shine', {
    translateX: ['-40%', '140%'],
    opacity: [{ to: 1, duration: 300 }, { to: 1, duration: 1400 }, { to: 0, duration: 300 }],
    skewX: -20,
    duration: 2000,
    ease: 'inOutSine',
    loop: true,
    loopDelay: 5000,
  });
}

/** Sin animaciones: deja todo visible inmediatamente. */
export function skipIntro() {
  $('.loader')?.remove();
  document.body.classList.remove('is-loading');
  const typed = $('.typed');
  if (typed) typed.textContent = typed.dataset.text ?? '';
  $$('.ch, .wd, .ln').forEach((el) => (el.style.transform = 'none'));
}
