/** Utilidades compartidas */

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isTouch = () => window.matchMedia('(hover: none)').matches;

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Resuelve cuando las fuentes están listas (con un tope de tiempo). */
export const fontsReady = (timeout = 2500) =>
  Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(timeout)]).then(() => undefined);

/** Número de columnas reales de un grid CSS. */
export const gridColumns = (el: HTMLElement) =>
  getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length || 1;

export const formatNumber = (n: number) => Math.round(n).toLocaleString('es-CO');
