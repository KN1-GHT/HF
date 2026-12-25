export const byId = (id) => document.getElementById(id);

/**
 * Creates an element. Children are added as text, never as HTML, so whatever a
 * customer typed is shown exactly as they typed it.
 */
export function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (typeof value === 'function') element.addEventListener(name, value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(...children.flat().filter((child) => child || child === 0));
  return element;
}

/** Drawings from Lucide (ISC licence), on a 24 by 24 grid. */
const ICONS = {
  orders:
    'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73zM12 22V12M3.3 7l8.7 5 8.7-5M7.5 4.27l9 5.15',
  stock: 'M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35M6 18h12M6 14h12M6 10h12v12H6z',
  newsletter: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 7l-10 6L2 7',
  team: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  account: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3',
  refresh: 'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M8 16H3v5',
};

export function icon(name) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('icon');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
}

const money = new Intl.NumberFormat('en-IN');
export const formatNpr = (amount) => `Rs. ${money.format(amount)}`;

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kathmandu',
});
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Kathmandu' });
export const formatDateTime = (value) => dateTime.format(new Date(value));
export const formatDate = (value) => date.format(new Date(value));

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;

const prefersLessMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Cross-fades between two states of the page, where the browser supports it. */
export function withTransition(update) {
  if (!document.startViewTransition || prefersLessMotion()) {
    update();
    return;
  }
  // Rejects when another change interrupts the fade, which is harmless.
  document.startViewTransition(update).ready.catch(() => {});
}

/** Folds an element away, then removes it. */
export async function collapse(element) {
  if (!prefersLessMotion()) {
    element.style.overflow = 'hidden';
    await element
      .animate(
        [
          { height: `${element.offsetHeight}px`, opacity: 1 },
          { height: 0, marginTop: 0, paddingBlock: 0, borderWidth: 0, opacity: 0 },
        ],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
      .finished.catch(() => {});
  }
  element.remove();
}

/** Keeps a highlight behind the chosen item of a menu, sliding it between items. */
export function slidingHighlight(container) {
  const place = () => {
    const chosen = container.querySelector('[aria-current], [aria-pressed="true"]');
    if (!chosen) return;
    container.style.setProperty('--x', `${chosen.offsetLeft}px`);
    container.style.setProperty('--y', `${chosen.offsetTop}px`);
    container.style.setProperty('--w', `${chosen.offsetWidth}px`);
    container.style.setProperty('--h', `${chosen.offsetHeight}px`);
  };
  const observer = new ResizeObserver(place);
  observer.observe(container);
  for (const item of container.children) observer.observe(item);
  return place;
}

/** Placeholder cards for a list that is still loading. */
export const skeletons = (count, className) =>
  Array.from({ length: count }, () => h('li', { class: `skeleton ${className}`, 'aria-hidden': 'true' }));

/** What a list shows when it is empty or could not load. */
export const message = (title, text, action) =>
  h('li', { class: 'message' }, h('h2', {}, title), h('p', { class: 'muted' }, text), action);
