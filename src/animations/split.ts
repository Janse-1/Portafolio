import { splitText, utils } from 'animejs';
import { $, $$ } from '../lib/dom';

export interface Splits {
  heroChars: HTMLElement[];
  heroLines: () => HTMLElement[];
  headings: { el: HTMLElement; words: HTMLElement[] }[];
}

/**
 * Divide los textos con el splitText de anime.js y deja cada fragmento
 * en su estado inicial (oculto bajo su máscara) antes de que se vean.
 */
export function prepareSplits(): Splits {
  // Hero: palabras con máscara + caracteres que suben desde abajo
  const heroTitle = $('.split-chars')!;
  const heroSplit = splitText(heroTitle, {
    words: { class: 'wd', wrap: 'clip' },
    chars: { class: 'ch' },
  });
  const heroChars = heroSplit.chars as HTMLElement[];
  utils.set(heroChars, { translateY: '110%', rotate: 6 });

  // Texto "about" del hero: líneas reales, re-calculadas en resize por anime.js
  const heroAbout = $('.split-lines')!;
  const aboutSplit = splitText(heroAbout, {
    lines: { class: 'ln', wrap: 'clip' },
  });
  let aboutRevealed = false;
  aboutSplit.addEffect((self: { lines: HTMLElement[] }) => {
    if (!aboutRevealed) utils.set(self.lines, { translateY: '105%' });
  });
  heroAbout.addEventListener('revealed', () => (aboutRevealed = true), { once: true });

  // Titulares de sección: palabras con máscara
  const headings = $$('.split-words').map((el) => {
    const s = splitText(el, { words: { class: 'wd', wrap: 'clip' } });
    const words = s.words as HTMLElement[];
    utils.set(words, { translateY: '105%' });
    return { el, words };
  });

  return {
    heroChars,
    heroLines: () => aboutSplit.lines as HTMLElement[],
    headings,
  };
}
