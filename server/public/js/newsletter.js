import { api } from './api.js';
import { formatDate, h, message, plural, skeletons } from './dom.js';
import { toast } from './feedback.js';

export function createNewsletterView() {
  let emails = [];
  const summary = h('p', { class: 'muted' });
  const list = h('ul', { class: 'card rows', 'aria-label': 'Subscribers' });
  const copyButton = h(
    'button',
    {
      type: 'button',
      class: 'button',
      disabled: true,
      click: async () => {
        try {
          await navigator.clipboard.writeText(emails.join('\n'));
          toast(`Copied ${plural(emails.length, 'email')}.`);
        } catch {
          toast('Your browser did not allow copying.', { isError: true });
        }
      },
    },
    'Copy all emails',
  );

  async function load() {
    list.replaceChildren(...skeletons(4, 'skeleton-row'));
    try {
      const { subscribers } = await api('/subscribers');
      emails = subscribers.map(({ email }) => email);
      summary.textContent = plural(emails.length, 'subscriber');
      copyButton.disabled = emails.length === 0;
      list.replaceChildren(
        ...(subscribers.length > 0
          ? subscribers.map(({ email, createdAt }) =>
              h(
                'li',
                {},
                h('span', { class: 'row-main' }, email),
                h('time', { class: 'muted', datetime: createdAt }, formatDate(createdAt)),
              ),
            )
          : [message('No subscribers yet', 'People who join from the website appear here.')]),
      );
    } catch (error) {
      list.replaceChildren(
        message(
          'Subscribers could not load',
          error.message,
          h('button', { type: 'button', class: 'button', click: load }, 'Try again'),
        ),
      );
    }
  }

  const element = h(
    'section',
    {},
    h('div', { class: 'heading' }, h('div', {}, h('h1', { tabindex: -1 }, 'Newsletter'), summary), copyButton),
    list,
  );
  return { element, onShow: load };
}
