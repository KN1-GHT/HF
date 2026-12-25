import { byId, h } from './dom.js';

let dismissTimer;

/** Shows a short message, replacing the last one. `action` adds a button to it. */
export function toast(text, { action, onAction, isError = false, duration = 6000 } = {}) {
  clearTimeout(dismissTimer);
  const region = byId('toasts');
  const element = h(
    'div',
    { class: `toast${isError ? ' toast-error' : ''}` },
    h('span', {}, text),
    action &&
      h(
        'button',
        {
          type: 'button',
          click: () => {
            clearToast();
            onAction();
          },
        },
        action,
      ),
  );
  region.replaceChildren(element);
  if (duration) dismissTimer = setTimeout(clearToast, duration);
}

export function clearToast() {
  clearTimeout(dismissTimer);
  byId('toasts').replaceChildren();
}

/**
 * Opens a dialog with a form. `onSubmit` receives the form's values; if it
 * throws, the message is shown and the dialog stays open.
 */
export function openDialog({ title, content = [], submit, danger = false, onSubmit }) {
  const error = h('p', { class: 'error', role: 'alert' });
  const submitButton = h(
    'button',
    { type: 'submit', class: `button${danger ? ' button-danger' : ''}` },
    submit,
  );
  const form = h(
    'form',
    {},
    h('h2', { id: 'dialog-title' }, title),
    content,
    error,
    h(
      'div',
      { class: 'dialog-actions' },
      h('button', { type: 'button', class: 'button button-quiet', click: () => dialog.close() }, 'Cancel'),
      submitButton,
    ),
  );
  const dialog = h('dialog', { class: 'dialog', 'aria-labelledby': 'dialog-title' }, form);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.textContent = '';
    submitButton.disabled = true;
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      dialog.close();
    } catch (reason) {
      error.textContent = reason.message;
    } finally {
      submitButton.disabled = false;
    }
  });
  dialog.addEventListener('close', () => {
    // Leave time for the closing animation.
    setTimeout(() => dialog.remove(), 250);
  });
  document.body.append(dialog);
  dialog.showModal();
}

export function closeDialogs() {
  for (const dialog of document.querySelectorAll('dialog')) dialog.remove();
}
