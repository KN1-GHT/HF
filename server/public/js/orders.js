import { api } from './api.js';
import {
  collapse,
  formatDateTime,
  formatNpr,
  h,
  icon,
  message,
  plural,
  skeletons,
  slidingHighlight,
} from './dom.js';
import { clearToast, toast } from './feedback.js';

const STATUSES = {
  new: { label: 'New', next: 'confirmed', action: 'Confirm order' },
  confirmed: { label: 'Confirmed', next: 'dispatched', action: 'Mark as sent' },
  dispatched: { label: 'On its way', next: 'delivered', action: 'Mark as delivered' },
  delivered: { label: 'Delivered' },
  cancelled: { label: 'Cancelled' },
};
const SALES_PERIODS = { today: 'Sales today', week: 'Sales in 7 days', month: 'Sales this month' };

const SEARCH_DELAY_MS = 250;
const CHECK_EVERY_MS = 60_000;

const sum = (counts) => Object.values(counts).reduce((total, count) => total + count, 0);

function describeItem({ quantity, perfumeName, sizeLabel, atomizerLabel, contents, unitPriceNpr }) {
  const size = atomizerLabel ? `${sizeLabel} decant, ${atomizerLabel}` : sizeLabel;
  return h(
    'li',
    {},
    h('span', { class: 'quantity' }, `${quantity} ×`),
    h('span', {}, h('strong', {}, perfumeName), h('span', { class: 'muted' }, contents ? `${size}: ${contents}` : size)),
    h('span', { class: 'price' }, formatNpr(unitPriceNpr * quantity)),
  );
}

function renderOrder(order, onChange) {
  const { label, next, action } = STATUSES[order.status];
  return h(
    'li',
    { class: 'card order' },
    h(
      'div',
      { class: 'order-head' },
      h('h2', {}, order.reference),
      h('span', { class: `pill pill-${order.status}` }, label),
      h('time', { class: 'muted', datetime: order.createdAt }, formatDateTime(order.createdAt)),
    ),
    h(
      'address',
      {},
      h('strong', {}, order.customerName),
      h('span', { class: 'tier' }, order.tier),
      h('a', { href: `tel:${order.phone.replace(/[^\d+]/g, '')}` }, order.phone),
      order.email && h('a', { href: `mailto:${order.email}` }, order.email),
      h('span', {}, `${order.address}, ${order.city}`),
    ),
    h(
      'div',
      { class: 'order-items' },
      h('ul', {}, order.items.map(describeItem)),
      order.giftWrap && h('p', { class: 'tag' }, 'Gift wrap'),
      order.note && h('p', { class: 'note' }, order.note),
    ),
    h(
      'div',
      { class: 'order-foot' },
      h(
        'p',
        { class: 'total' },
        h('span', { class: 'muted' }, 'Total'),
        formatNpr(order.totalNpr),
        order.discountNpr > 0 &&
          h('span', { class: 'muted' }, `after ${formatNpr(order.discountNpr)} in points`),
      ),
      h(
        'label',
        { class: 'status-select' },
        h('span', { class: 'muted' }, 'Status'),
        h(
          'select',
          {
            'aria-label': `Status of ${order.reference}`,
            change: (event) => onChange(event.target.value),
          },
          Object.entries(STATUSES).map(([status, { label: name }]) =>
            h('option', { value: status, selected: status === order.status }, name),
          ),
        ),
      ),
      next && h('button', { type: 'button', class: 'button', click: () => onChange(next) }, action),
    ),
  );
}

/** The orders page. `onNewCount` is told how many orders are waiting. */
export function createOrdersView({ account, onNewCount }) {
  const canSeeSales = account.permissions.includes('sales:read');
  let filter = '';
  let search = '';
  let nextBefore = null;
  /** Identifies the newest list request, so a slower, older one is ignored. */
  let listRequest = 0;
  let knownOrders = null;
  let searchTimer;

  const list = h('ul', { class: 'stack', 'aria-label': 'Orders' });
  const moreButton = h(
    'button',
    { type: 'button', class: 'button button-quiet more', hidden: true, click: () => loadOlder() },
    'Show older orders',
  );
  const refreshButton = h(
    'button',
    { type: 'button', class: 'button button-quiet', click: () => refresh() },
    icon('refresh'),
    'Refresh',
  );
  const searchInput = h('input', {
    type: 'search',
    placeholder: 'Order number, name or phone',
    'aria-label': 'Search orders',
    maxlength: 100,
    input: () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        search = searchInput.value.trim();
        load();
      }, SEARCH_DELAY_MS);
    },
  });

  const chip = (status, label) =>
    h(
      'button',
      {
        type: 'button',
        'aria-pressed': String(status === filter),
        'data-status': status,
        click: () => choose(status),
      },
      label,
      h('span', { class: 'count' }),
    );
  const chips = h(
    'div',
    { class: 'chips', role: 'group', 'aria-label': 'Show' },
    chip('', 'All'),
    Object.entries(STATUSES).map(([status, { label }]) => chip(status, label)),
  );
  const placeHighlight = slidingHighlight(chips);

  const sales = canSeeSales
    ? h(
        'dl',
        { class: 'sales', 'aria-label': 'Sales, without cancelled orders' },
        Object.entries(SALES_PERIODS).map(([period, label]) =>
          h(
            'div',
            { class: 'card', 'data-period': period },
            h('dt', { class: 'muted' }, label),
            h('dd', {}, h('strong', {}, '–'), h('span', { class: 'muted' }, 'Loading')),
          ),
        ),
      )
    : null;

  const element = h(
    'section',
    {},
    h(
      'div',
      { class: 'heading' },
      h('h1', { tabindex: -1 }, 'Orders'),
      refreshButton,
    ),
    sales,
    h('div', { class: 'toolbar' }, h('label', { class: 'search' }, icon('search'), searchInput), chips),
    list,
    moreButton,
  );

  function choose(status) {
    filter = status;
    for (const button of chips.children) {
      button.setAttribute('aria-pressed', String(button.dataset.status === status));
    }
    placeHighlight();
    load();
  }

  function addOrders(orders) {
    list.append(
      ...orders.map((order, index) => {
        const card = renderOrder(order, (status) => changeStatus(order, status));
        card.dataset.id = order.id;
        card.classList.add('enter');
        card.style.setProperty('--i', Math.min(index, 8));
        return card;
      }),
    );
  }

  async function fetchPage(before) {
    const query = new URLSearchParams();
    if (filter) query.set('status', filter);
    if (search) query.set('search', search);
    if (before) query.set('before', before);
    const page = await api(`/orders?${query}`);
    return page;
  }

  function showEmpty() {
    const isFiltered = filter || search;
    list.replaceChildren(
      message(
        isFiltered ? 'Nothing here' : 'No orders yet',
        isFiltered ? 'No orders match what you chose.' : 'New orders from the website appear here.',
        isFiltered &&
          h(
            'button',
            {
              type: 'button',
              class: 'button button-quiet',
              click: () => {
                clearTimeout(searchTimer);
                searchInput.value = '';
                search = '';
                choose('');
              },
            },
            'Show all orders',
          ),
      ),
    );
  }

  async function load() {
    const request = ++listRequest;
    list.setAttribute('aria-busy', 'true');
    if (!list.querySelector('.order')) list.replaceChildren(...skeletons(3, 'skeleton-order'));
    moreButton.hidden = true;
    try {
      const page = await fetchPage();
      if (request !== listRequest) return;
      nextBefore = page.nextBefore;
      if (page.orders.length > 0) {
        list.replaceChildren();
        addOrders(page.orders);
      } else {
        showEmpty();
      }
      moreButton.hidden = nextBefore === null;
    } catch (error) {
      if (request !== listRequest) return;
      list.replaceChildren(
        message(
          'Orders could not load',
          error.message,
          h('button', { type: 'button', class: 'button', click: () => refresh() }, 'Try again'),
        ),
      );
    } finally {
      if (request === listRequest) list.removeAttribute('aria-busy');
    }
  }

  async function loadOlder() {
    const request = ++listRequest;
    moreButton.disabled = true;
    try {
      const page = await fetchPage(nextBefore);
      if (request !== listRequest) return;
      nextBefore = page.nextBefore;
      addOrders(page.orders);
      moreButton.hidden = nextBefore === null;
    } catch (error) {
      toast(error.message, { isError: true });
    } finally {
      moreButton.disabled = false;
    }
  }

  function showCounts(counts) {
    for (const button of chips.children) {
      const { status } = button.dataset;
      button.querySelector('.count').textContent = status ? counts[status] : sum(counts);
    }
    knownOrders = sum(counts);
    onNewCount(counts.new);
  }

  async function loadSummary() {
    const [counts, totals] = await Promise.all([
      api('/orders/counts'),
      canSeeSales ? api('/sales') : null,
    ]);
    showCounts(counts);
    if (!totals) return;
    for (const card of sales.children) {
      const { orders, totalNpr } = totals[card.dataset.period];
      card.querySelector('strong').textContent = formatNpr(totalNpr);
      card.querySelector('dd span').textContent = plural(orders, 'order');
    }
  }

  async function refresh() {
    refreshButton.disabled = true;
    // The list reports its own errors, which would be the same as these.
    await Promise.all([load(), loadSummary().catch(() => {})]);
    refreshButton.disabled = false;
  }

  const findCard = (order) => list.querySelector(`[data-id="${order.id}"]`);

  /** Draws the order again in place, keeping keyboard users where they were. */
  function redraw(order) {
    const card = findCard(order);
    if (!card) return null;
    const hadFocus = card.contains(document.activeElement);
    const replacement = renderOrder(order, (status) => changeStatus(order, status));
    replacement.dataset.id = order.id;
    card.replaceWith(replacement);
    if (hadFocus) replacement.querySelector('.order-foot .button, select').focus();
    return replacement;
  }

  /** Shows the new status at once, and puts the old one back if it cannot be saved. */
  async function changeStatus(order, status, { canUndo = true } = {}) {
    const previous = order.status;
    order.status = status;
    redraw(order)?.classList.add('saving');
    try {
      await api(`/orders/${order.id}`, { method: 'PATCH', body: { status } });
    } catch (error) {
      order.status = previous;
      redraw(order);
      toast(error.message, { isError: true });
      return;
    }
    const card = findCard(order);
    card?.classList.remove('saving');
    toast(
      `${order.reference} is now ${STATUSES[status].label.toLowerCase()}.`,
      canUndo && {
        action: 'Undo',
        onAction: async () => {
          await changeStatus(order, previous, { canUndo: false });
          if (!findCard(order)) await load();
        },
      },
    );
    loadSummary().catch(() => {});
    if (card && filter && filter !== status) await leaveList(card);
  }

  async function leaveList(card) {
    const neighbour = card.nextElementSibling ?? card.previousElementSibling;
    if (card.contains(document.activeElement)) {
      (neighbour?.querySelector('.order-foot .button, select') ?? element.querySelector('h1')).focus();
    }
    await collapse(card);
    if (!list.querySelector('.order') && !list.hasAttribute('aria-busy')) await load();
  }

  /** Looks for new orders while the page is on screen. */
  async function checkForNew() {
    if (document.hidden || knownOrders === null) return;
    const before = knownOrders;
    try {
      const counts = await api('/orders/counts');
      showCounts(counts);
    } catch {
      return; // The next check may work.
    }
    const added = knownOrders - before;
    if (added > 0) {
      toast(added === 1 ? 'A new order has arrived.' : `${added} new orders have arrived.`, {
        action: 'Show',
        duration: 0,
        onAction: () => {
          location.hash = 'orders';
          clearTimeout(searchTimer);
          searchInput.value = '';
          search = '';
          choose('');
          loadSummary().catch(() => {});
        },
      });
    }
  }

  const checkTimer = setInterval(checkForNew, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', checkForNew);
  refresh();

  return {
    element,
    destroy() {
      listRequest++;
      clearInterval(checkTimer);
      clearTimeout(searchTimer);
      document.removeEventListener('visibilitychange', checkForNew);
      clearToast();
    },
  };
}
