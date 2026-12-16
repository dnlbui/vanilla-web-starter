import { render } from './views.js';

function fields(root) {
  return [...root.querySelectorAll('input,select,textarea')];
}

function valueOf(el) {
  if (el.type === 'checkbox' || el.type === 'radio') return el.checked;
  if (el.multiple && el.selectedOptions) return [...el.selectedOptions].map(option => option.value);
  return el.value;
}

function snapshot(root) {
  return JSON.stringify(fields(root).map(valueOf));
}

export class Modal {
  static retention = 'stack';
  static unsavedChanges = 'ignore';
  static close = 'all';
  static back = 'one';

  constructor(view, app) {
    this.app = app;
    this.view = view;
    this.layer = render('panel').firstElementChild;
    this.panel = this.layer.querySelector('section');
    this.panel.setAttribute('aria-label', view.title);
    this.layer.querySelector('h2').textContent = view.title;
    this.layer.querySelector('.content').append(render(view.id));
    this.form = this.layer.querySelector('form');
    this.key = app.namespace + ':draft:' + view.id;
    this.layer.addEventListener('input', () => this.saveDraft());
    this.layer.addEventListener('change', () => this.saveDraft());
    this.form?.addEventListener('submit', event => {
      event.preventDefault();
      this.submit?.(Object.fromEntries(new FormData(this.form)));
    });
  }

  open() {
    this.onOpen?.();
    this.initial = snapshot(this.layer);
    if (this.usesDraft) this.restoreDraft();
  }

  get dirty() {
    return snapshot(this.layer) !== this.initial;
  }

  get usesDraft() {
    return this.constructor.retention === 'draft' || this.constructor.unsavedChanges === 'saveDraft';
  }

  get draftFields() {
    const names = this.constructor.draft.fields;
    return fields(this.layer).filter(el => names.includes(el.name) &&
      !['password', 'file'].includes(el.type) && !el.hasAttribute('data-sensitive'));
  }

  get storage() {
    return this.app.storage(this.constructor.draft.storage ?? 'session');
  }

  saveDraft() {
    if (!this.usesDraft) return true;
    try {
      const data = this.draftFields.map(el => [el.name, valueOf(el)]);
      this.storage.setItem(this.key, JSON.stringify(data));
      return true;
    } catch {
      this.app.notify('Draft could not be saved. Keep this form open and try again.');
      return false;
    }
  }

  restoreDraft() {
    try {
      const saved = JSON.parse(this.storage.getItem(this.key) ?? '[]');
      for (const field of this.draftFields) {
        const position = saved.findIndex(([name]) => name === field.name);
        if (position < 0) continue;
        const [entry] = saved.splice(position, 1);
        const value = entry[1];
        if (field.type === 'checkbox' || field.type === 'radio') field.checked = value === true;
        else if (field.multiple) {
          for (const option of field.options) option.selected = value.includes(option.value);
        } else if (typeof value === 'string') field.value = value;
      }
      this.onRestore?.();
    } catch {
      this.app.notify('Could not restore this draft.');
    }
  }

  clearDraft() {
    if (!this.usesDraft) return true;
    try {
      this.storage.removeItem(this.key);
      return true;
    } catch {
      this.app.notify('Could not clear the draft. Try again.');
      return false;
    }
  }
}

// Decide for the entire stack before removing a single layer.
export async function approveClose(leaving, discard = false) {
  const confirm = leaving.filter(item => (discard || item.constructor.unsavedChanges === 'confirm') && item.dirty);
  if (confirm.length) {
    const dialog = document.querySelector('#confirm');
    dialog.querySelector('ul').replaceChildren(...confirm.map(item => {
      const li = document.createElement('li');
      li.textContent = item.view.title;
      return li;
    }));
    dialog.querySelector('.danger').textContent = confirm.length === 1 ? 'Discard' : 'Discard all';
    dialog.returnValue = '';
    const answer = new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
    dialog.showModal();
    await answer;
    if (dialog.returnValue !== 'discard') return false;
  }
  for (const item of leaving) {
    if (!discard && !confirm.includes(item) && item.dirty && !item.saveDraft()) return false;
  }
  for (const item of discard ? leaving : confirm) {
    if (!item.clearDraft()) return false;
    item.discard = true;
  }
  return true;
}
