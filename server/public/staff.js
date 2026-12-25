const STATUSES = ['new', 'confirmed', 'dispatched', 'delivered', 'cancelled'];

const byId = (id) => document.getElementById(id);
const loginForm = byId('login');
const dashboard = byId('dashboard');
const notice = byId('notice');
const statusFilter = byId('status-filter');
const orderList = byId('orders');
const moreButton = byId('more');
const orderTemplate = byId('order-template');

const money = new Intl.NumberFormat('en-IN');
const formatNpr = (amount) => `Rs. ${money.format(amount)}`;
const dateTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kathmandu',
});

let nextBefore = null;
/** Identifies the newest list request, so a slower, older one is ignored. */
let listRequest = 0;

async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api/staff${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (response.ok) return data;
  if (response.status === 401 && path !== '/login') showLogin();
  throw new Error(data?.error?.message ?? 'The server could not be reached.');
}

/** Runs an action and shows its error, if any, above the orders. */
async function attempt(action) {
  notice.textContent = '';
  try {
    await action();
    return true;
  } catch (error) {
    notice.textContent = error.message;
    return false;
  }
}

function showLogin() {
  orderList.replaceChildren();
  byId('subscriber-list').replaceChildren();
  dashboard.hidden = true;
  loginForm.hidden = false;
}

function fillStatuses(select) {
  select.append(
    ...STATUSES.map((status) => new Option(status[0].toUpperCase() + status.slice(1), status)),
  );
}

function describeItem(item) {
  const options = [item.sizeLabel, item.atomizerLabel].filter(Boolean).join(', ');
  return `${item.quantity} × ${item.perfumeName} (${options}), ${formatNpr(item.unitPriceNpr)} each`;
}

// Everything a customer typed goes in through textContent, never as HTML.
function renderOrder(order) {
  const element = orderTemplate.content.cloneNode(true);
  const field = (name) => element.querySelector(`[data-field="${name}"]`);

  field('reference').textContent = order.reference;
  field('createdAt').textContent = dateTime.format(new Date(order.createdAt));
  field('createdAt').dateTime = order.createdAt;
  field('customerName').textContent = order.customerName;
  field('phone').textContent = order.phone;
  field('phone').href = `tel:${order.phone.replace(/[^\d+]/g, '')}`;
  if (order.email) {
    field('email').textContent = order.email;
    field('email').href = `mailto:${order.email}`;
  } else {
    field('email').remove();
  }
  field('address').textContent = `${order.address}, ${order.city}`;
  field('items').append(
    ...order.items.map((item) => {
      const line = document.createElement('li');
      line.textContent = describeItem(item);
      return line;
    }),
  );
  field('extras').textContent = [order.giftWrap && 'Gift wrap', order.note && `Note: ${order.note}`]
    .filter(Boolean)
    .join('. ');
  field('total').textContent = `Total ${formatNpr(order.totalNpr)}`;

  const select = element.querySelector('select');
  fillStatuses(select);
  select.value = order.status;
  select.addEventListener('change', async () => {
    const status = select.value;
    select.disabled = true;
    const saved = await attempt(() =>
      api(`/orders/${order.id}`, { method: 'PATCH', body: { status } }),
    );
    if (saved) order.status = status;
    else select.value = order.status;
    select.disabled = false;
  });
  return element;
}

async function loadOrders({ older = false } = {}) {
  const request = ++listRequest;
  const query = new URLSearchParams();
  if (statusFilter.value) query.set('status', statusFilter.value);
  if (older && nextBefore !== null) query.set('before', nextBefore);

  const page = await api(`/orders?${query}`);
  if (request !== listRequest) return;
  nextBefore = page.nextBefore;
  if (!older) orderList.replaceChildren();
  orderList.append(...page.orders.map(renderOrder));
  byId('no-orders').hidden = orderList.children.length > 0;
  moreButton.hidden = nextBefore === null;
}

async function loadSubscribers() {
  const { subscribers } = await api('/subscribers');
  byId('subscriber-count').textContent =
    subscribers.length === 1 ? '1 subscriber' : `${subscribers.length} subscribers`;
  byId('subscriber-list').replaceChildren(
    ...subscribers.map(({ email }) => {
      const row = document.createElement('li');
      row.textContent = email;
      return row;
    }),
  );
}

async function showDashboard(account) {
  const canSeeSubscribers = account.permissions.includes('subscribers:read');
  byId('account').textContent = account.email;
  byId('subscribers').hidden = !canSeeSubscribers;
  loginForm.hidden = true;
  dashboard.hidden = false;
  await attempt(() => Promise.all([loadOrders(), canSeeSubscribers && loadSubscribers()]));
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const error = loginForm.querySelector('.error');
  const button = loginForm.querySelector('button');
  error.textContent = '';
  button.disabled = true;
  try {
    const account = await api('/login', {
      method: 'POST',
      body: Object.fromEntries(new FormData(loginForm)),
    });
    loginForm.reset();
    await showDashboard(account);
  } catch (reason) {
    error.textContent = reason.message;
  } finally {
    button.disabled = false;
  }
});

byId('logout').addEventListener('click', () =>
  attempt(async () => {
    await api('/logout', { method: 'POST' });
    showLogin();
  }),
);
byId('refresh').addEventListener('click', () => attempt(() => loadOrders()));
moreButton.addEventListener('click', () => attempt(() => loadOrders({ older: true })));
statusFilter.addEventListener('change', () => attempt(() => loadOrders()));
byId('copy').addEventListener('click', () =>
  attempt(async () => {
    const emails = [...byId('subscriber-list').children].map((row) => row.textContent);
    await navigator.clipboard.writeText(emails.join('\n'));
    byId('subscriber-count').textContent = `Copied ${emails.length}.`;
  }),
);

fillStatuses(statusFilter);
try {
  await showDashboard(await api('/me'));
} catch {
  showLogin();
}
