import { api } from './api.js';
import { h, icon, message, plural, skeletons } from './dom.js';
import { toast } from './feedback.js';

export function createStockView() {
  const summary = h('p', { class: 'muted' });
  const list = h('ul', { class: 'stack', 'aria-label': 'Stock' });
  const searchInput = h('input', {
    type: 'search',
    placeholder: 'Perfume name',
    'aria-label': 'Search stock',
    input: () => filter(),
  });
  let items = [];

  function describe() {
    const counted = items.filter(({ quantity }) => quantity !== null);
    const gone = counted.filter(({ quantity }) => quantity === 0).length;
    summary.textContent =
      counted.length === 0
        ? 'Nothing is counted yet. Leave a size blank to keep it always on sale.'
        : `${plural(counted.length, 'size')} counted, ${gone} sold out. Blank sizes are always on sale.`;
  }

  /** Saves a count when the field is left or Enter is pressed. */
  async function save(item, input) {
    const quantity = input.value.trim() === '' ? null : Number(input.value);
    if (quantity === item.quantity) return;
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
    input.disabled = true;
    try {
      await api('/stock', {
        method: 'PUT',
        body: { itemId: item.itemId, sizeId: item.sizeId, quantity },
      });
      item.quantity = quantity;
      describe();
      toast(
        quantity === null
          ? `${item.name}, ${item.sizeLabel}: always on sale.`
          : `${item.name}, ${item.sizeLabel}: ${quantity} left.`,
      );
    } catch (error) {
      input.value = item.quantity ?? '';
      toast(error.message, { isError: true });
    } finally {
      input.disabled = false;
      input.closest('label').classList.toggle('sold-out', item.quantity === 0);
    }
  }

  function renderSize(item) {
    const input = h('input', {
      type: 'number',
      inputmode: 'numeric',
      min: 0,
      max: 100000,
      step: 1,
      placeholder: '–',
      value: item.quantity ?? undefined,
      change: () => save(item, input),
    });
    return h('label', { class: item.quantity === 0 ? 'sold-out' : '' }, item.sizeLabel, input);
  }

  function filter() {
    const wanted = searchInput.value.trim().toLowerCase();
    for (const card of list.children) {
      if (card.dataset.name) card.hidden = !card.dataset.name.includes(wanted);
    }
  }

  async function load() {
    if (items.length === 0) list.replaceChildren(...skeletons(4, 'skeleton-stock'));
    try {
      ({ stock: items } = await api('/stock'));
      const byName = Map.groupBy(items, ({ name }) => name);
      list.replaceChildren(
        ...[...byName].map(([name, sizes]) =>
          h(
            'li',
            { class: 'card stock', 'data-name': name.toLowerCase() },
            h('h2', {}, name),
            h('div', { class: 'sizes' }, sizes.map(renderSize)),
          ),
        ),
      );
      describe();
      filter();
    } catch (error) {
      list.replaceChildren(
        message(
          'Stock could not load',
          error.message,
          h('button', { type: 'button', class: 'button', click: load }, 'Try again'),
        ),
      );
    }
  }

  const element = h(
    'section',
    {},
    h('div', { class: 'heading' }, h('div', {}, h('h1', { tabindex: -1 }, 'Stock'), summary)),
    h('div', { class: 'toolbar' }, h('label', { class: 'search' }, icon('search'), searchInput)),
    list,
  );
  return { element, onShow: load };
}
