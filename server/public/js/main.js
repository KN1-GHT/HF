import { createAccountView } from './account.js';
import { api, whenSignedOut } from './api.js';
import { byId, h, icon, slidingHighlight, withTransition } from './dom.js';
import { clearToast, closeDialogs } from './feedback.js';
import { createNewsletterView } from './newsletter.js';
import { createOrdersView } from './orders.js';
import { createStockView } from './stock.js';
import { createTeamView, ROLES } from './team.js';

const PAGES = [
  { id: 'orders', label: 'Orders', permission: 'orders:read', create: createOrdersView },
  { id: 'stock', label: 'Stock', permission: 'stock:read', create: createStockView },
  { id: 'newsletter', label: 'Newsletter', permission: 'subscribers:read', create: createNewsletterView },
  { id: 'team', label: 'Team', permission: 'staff:manage', create: createTeamView },
  { id: 'account', label: 'Account', create: createAccountView },
];

const login = byId('login');
const loginForm = login.querySelector('form');
const loginError = loginForm.querySelector('.error');
const nav = byId('nav');
const main = byId('view');

/** The signed-in account's pages, or null when signed out. */
let session = null;

function showPage() {
  if (!session) return;
  const { pages, views, placeHighlight } = session;
  const page = pages.find(({ id }) => `#${id}` === location.hash) ?? pages[0];
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === `#${page.id}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  placeHighlight();
  if (main.firstChild === views[page.id].element) return;

  const isFirst = !main.firstChild;
  const update = () => {
    main.replaceChildren(views[page.id].element);
    scrollTo(0, 0);
    if (!isFirst) main.querySelector('h1').focus({ preventScroll: true });
  };
  if (isFirst) update();
  else withTransition(update);
  views[page.id].onShow?.();
}

function showNewCount(count) {
  const badge = nav.querySelector('[href="#orders"] .badge');
  badge.textContent = count;
  badge.hidden = count === 0;
  badge.setAttribute('aria-label', `${count} new`);
  document.title = `${count > 0 ? `(${count}) ` : ''}Staff — Himalayan Fragrance`;
}

function startSession(account) {
  const pages = PAGES.filter(
    ({ permission }) => !permission || account.permissions.includes(permission),
  );
  nav.replaceChildren(
    ...pages.map(({ id, label }) =>
      h(
        'a',
        { href: `#${id}` },
        icon(id),
        h('span', {}, label),
        id === 'orders' && h('span', { class: 'badge', hidden: true }),
      ),
    ),
  );
  byId('role').textContent = ROLES[account.role].label;

  login.hidden = true;
  byId('app').hidden = false;
  const context = { account, onNewCount: showNewCount, onSignOut: signOut };
  session = {
    pages,
    placeHighlight: slidingHighlight(nav),
    views: Object.fromEntries(pages.map(({ id, create }) => [id, create(context)])),
  };
  showPage();
}

/** Whoever signs in next starts on the first page. */
function signOut() {
  history.replaceState(null, '', location.pathname);
  endSession();
}

/** Leaves no customer details behind on the page. */
function endSession(reason = '') {
  for (const view of Object.values(session?.views ?? {})) view.destroy?.();
  session = null;
  closeDialogs();
  clearToast();
  main.replaceChildren();
  nav.replaceChildren();
  document.title = 'Staff — Himalayan Fragrance';
  byId('app').hidden = true;
  login.hidden = false;
  loginError.textContent = reason;
  loginForm.elements.email.focus();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = loginForm.querySelector('button');
  loginError.textContent = '';
  button.disabled = true;
  try {
    const account = await api('/login', {
      method: 'POST',
      body: Object.fromEntries(new FormData(loginForm)),
    });
    loginForm.reset();
    withTransition(() => startSession(account));
  } catch (error) {
    loginError.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

addEventListener('hashchange', showPage);
whenSignedOut(() => {
  if (session) endSession('You have been signed out. Please sign in again.');
});

try {
  startSession(await api('/me'));
} catch (error) {
  endSession(error.status === 401 ? '' : error.message);
}
