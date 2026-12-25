import { api } from './api.js';
import { h } from './dom.js';
import { toast } from './feedback.js';
import { MIN_PASSWORD, ROLES } from './team.js';

export function createAccountView({ account, onSignOut }) {
  const role = ROLES[account.role];
  const error = h('p', { class: 'error', role: 'alert' });
  const saveButton = h('button', { type: 'submit', class: 'button' }, 'Change password');
  const signOutButton = h(
    'button',
    {
      type: 'button',
      class: 'button button-quiet',
      click: async () => {
        signOutButton.disabled = true;
        try {
          await api('/logout', { method: 'POST' });
          onSignOut();
        } catch (reason) {
          toast(reason.message, { isError: true });
        } finally {
          signOutButton.disabled = false;
        }
      },
    },
    'Sign out',
  );

  const form = h(
    'form',
    {
      class: 'card panel',
      submit: async (event) => {
        event.preventDefault();
        const { currentPassword, newPassword } = Object.fromEntries(new FormData(form));
        error.textContent = '';
        saveButton.disabled = true;
        try {
          await api('/me/password', { method: 'PUT', body: { currentPassword, newPassword } });
          form.reset();
          toast('Password changed. Your other devices are signed out.');
        } catch (reason) {
          error.textContent = reason.message;
        } finally {
          saveButton.disabled = false;
        }
      },
    },
    h('h2', {}, 'Change your password'),
    // Tells password managers which account this is for.
    h('input', { type: 'email', autocomplete: 'username', value: account.email, readonly: true, hidden: true }),
    h(
      'label',
      { class: 'field' },
      'Current password',
      h('input', {
        name: 'currentPassword',
        type: 'password',
        autocomplete: 'current-password',
        maxlength: 200,
        required: true,
      }),
    ),
    h(
      'label',
      { class: 'field' },
      `New password, at least ${MIN_PASSWORD} characters`,
      h('input', {
        name: 'newPassword',
        type: 'password',
        autocomplete: 'new-password',
        minlength: MIN_PASSWORD,
        maxlength: 200,
        required: true,
      }),
    ),
    error,
    saveButton,
  );

  const element = h(
    'section',
    { class: 'narrow' },
    h('div', { class: 'heading' }, h('h1', { tabindex: -1 }, 'Account')),
    h(
      'div',
      { class: 'card panel profile' },
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, account.email[0].toUpperCase()),
      h('div', { class: 'row-main' }, h('strong', {}, account.email), h('p', { class: 'muted' }, `${role.label}: ${role.text.toLowerCase()}`)),
      signOutButton,
    ),
    form,
  );
  return { element };
}
