import { api } from './api.js';
import { h, message, plural, skeletons } from './dom.js';
import { openDialog, toast } from './feedback.js';

export const ROLES = {
  admin: { label: 'Admin', text: 'Orders, stock, sales, newsletter and staff accounts' },
  fulfilment: { label: 'Fulfilment', text: 'Orders and stock' },
};
export const MIN_PASSWORD = 12;

// No characters that are easily confused when read out or copied by hand.
const PASSWORD_ALPHABET = 'abcdefghjkmnpqrstuvwxyzACDEFGHJKLMNPQRTUVWXY34679';

function generatePassword(length = 16) {
  let password = '';
  while (password.length < length) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    // Skipping the last few values keeps every character equally likely.
    if (byte < 256 - (256 % PASSWORD_ALPHABET.length)) {
      password += PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length];
    }
  }
  return password;
}

/** A readable password field: an admin has to pass the password on. */
function passwordField() {
  const input = h('input', {
    name: 'password',
    type: 'text',
    autocomplete: 'off',
    spellcheck: 'false',
    autocapitalize: 'none',
    minlength: MIN_PASSWORD,
    maxlength: 200,
    required: true,
  });
  return h(
    'div',
    { class: 'field' },
    h('label', {}, 'Password', input),
    h(
      'div',
      { class: 'hint' },
      h('span', { class: 'muted' }, `At least ${MIN_PASSWORD} characters. Share it privately.`),
      h(
        'button',
        {
          type: 'button',
          class: 'link',
          click: () => {
            input.value = generatePassword();
            input.select();
          },
        },
        'Suggest one',
      ),
    ),
  );
}

function roleChoices() {
  return h(
    'fieldset',
    { class: 'roles' },
    h('legend', {}, 'Role'),
    Object.entries(ROLES).map(([role, { label, text }]) =>
      h(
        'label',
        {},
        h('input', { type: 'radio', name: 'role', value: role, checked: role === 'fulfilment' }),
        h('span', {}, h('strong', {}, label), h('span', { class: 'muted' }, text)),
      ),
    ),
  );
}

export function createTeamView({ account }) {
  const summary = h('p', { class: 'muted' });
  const list = h('ul', { class: 'card rows', 'aria-label': 'Staff accounts' });

  const addAccount = () =>
    openDialog({
      title: 'Add someone',
      submit: 'Add account',
      content: [
        h(
          'label',
          { class: 'field' },
          'Email',
          h('input', { name: 'email', type: 'email', autocomplete: 'off', maxlength: 254, required: true }),
        ),
        roleChoices(),
        passwordField(),
      ],
      onSubmit: async (values) => {
        await api('/accounts', { method: 'POST', body: values });
        toast(`${values.email} can now sign in.`);
        await load();
      },
    });

  const resetPassword = ({ id, email }) =>
    openDialog({
      title: 'Reset password',
      submit: 'Reset password',
      content: [
        h('p', { class: 'muted' }, `${email} will be signed out and will need this password to return.`),
        passwordField(),
      ],
      onSubmit: async ({ password }) => {
        await api(`/accounts/${id}/password`, { method: 'PUT', body: { password } });
        toast(`${email} has a new password.`);
      },
    });

  const remove = ({ id, email }) =>
    openDialog({
      title: 'Remove this account?',
      submit: 'Remove account',
      danger: true,
      content: [h('p', { class: 'muted' }, `${email} will be signed out and can no longer sign in.`)],
      onSubmit: async () => {
        await api(`/accounts/${id}`, { method: 'DELETE' });
        toast(`${email} was removed.`);
        await load();
      },
    });

  async function changeRole(member, select) {
    const role = select.value;
    select.disabled = true;
    try {
      await api(`/accounts/${member.id}/role`, { method: 'PUT', body: { role } });
      member.role = role;
      toast(`${member.email} is now ${role === 'admin' ? 'an admin' : 'fulfilment staff'}.`);
    } catch (error) {
      select.value = member.role;
      toast(error.message, { isError: true });
    } finally {
      select.disabled = false;
    }
  }

  function renderMember(member) {
    const isYou = member.id === account.id;
    return h(
      'li',
      {},
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, member.email[0].toUpperCase()),
      h('span', { class: 'row-main' }, member.email),
      isYou
        ? h('span', { class: 'pill pill-confirmed' }, `You, ${ROLES[member.role].label.toLowerCase()}`)
        : [
            h(
              'select',
              {
                'aria-label': `Role of ${member.email}`,
                change: (event) => changeRole(member, event.target),
              },
              Object.entries(ROLES).map(([role, { label }]) =>
                h('option', { value: role, selected: role === member.role }, label),
              ),
            ),
            h(
              'button',
              { type: 'button', class: 'button button-quiet', click: () => resetPassword(member) },
              'Reset password',
            ),
            h(
              'button',
              { type: 'button', class: 'button button-quiet danger', click: () => remove(member) },
              'Remove',
            ),
          ],
    );
  }

  async function load() {
    if (!list.querySelector('.avatar')) list.replaceChildren(...skeletons(2, 'skeleton-row'));
    try {
      const { accounts } = await api('/accounts');
      summary.textContent = plural(accounts.length, 'account');
      list.replaceChildren(...accounts.map(renderMember));
    } catch (error) {
      list.replaceChildren(
        message(
          'Accounts could not load',
          error.message,
          h('button', { type: 'button', class: 'button', click: load }, 'Try again'),
        ),
      );
    }
  }

  const element = h(
    'section',
    {},
    h(
      'div',
      { class: 'heading' },
      h('div', {}, h('h1', { tabindex: -1 }, 'Team'), summary),
      h('button', { type: 'button', class: 'button', click: addAccount }, 'Add someone'),
    ),
    list,
  );
  return { element, onShow: load };
}
