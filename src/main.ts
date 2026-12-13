import './styles/main.css';
import { fontsReady, prefersReducedMotion } from './lib/dom';
import { prepareSplits } from './animations/split';
import { playIntro, playLoader, skipIntro } from './animations/intro';
import { setupScroll } from './animations/scroll';
import { setupInteractions } from './animations/interactions';

async function init() {
  const reduced = prefersReducedMotion();
  document.body.classList.add('is-loading');

  // Siempre empezamos arriba para que la intro tenga sentido
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  setupInteractions(reduced);

  if (reduced) {
    skipIntro();
    return;
  }

  // El loader corre mientras cargan las fuentes; luego se divide el texto
  // (las líneas dependen de las métricas reales de la tipografía).
  const loader = playLoader();
  await fontsReady();
  const splits = prepareSplits();
  setupScroll(splits);
  await loader;
  await playIntro(splits);
}

init();
