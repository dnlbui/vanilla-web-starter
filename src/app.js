import { Modal } from './modal.js';
import { navigation } from './navigation.js';

class Compose extends Modal {
  static retention = 'draft';
  static unsavedChanges = 'saveDraft';
  static draft = { fields: ['title', 'notes', 'label'] };

  onRestore() {
    const tag = this.form.querySelector('.tag');
    tag.textContent = tag.dataset.label = this.form.elements.label.value;
  }

  onResume(label) {
    if (!label) return;
    this.form.elements.label.value = label;
    this.onRestore();
    this.saveDraft();
  }

  submit({ title, notes, label }) {
    if (!title.trim()) return this.app.notify('Add a task name.');
    const task = { title: title.trim(), notes, label, done: false };
    if (!this.clearDraft()) return;
    if (this.app.update({ tasks: [task, ...this.app.data.tasks] })) {
      this.app.nav.close('one', { complete: true });
    } else this.saveDraft();
  }
}

class Labels extends Modal {
  static retention = 'keepAlive';

  onOpen() {
    const search = this.layer.querySelector('input');
    search.oninput = () => {
      for (const button of this.layer.querySelectorAll('[data-result]')) {
        button.hidden = !button.dataset.result.toLowerCase().includes(search.value.toLowerCase());
      }
    };
  }
}

class Profile extends Modal {
  static unsavedChanges = 'confirm';

  onOpen() {
    this.form.elements.name.value = this.app.data.name;
  }

  submit({ name }) {
    if (!name.trim()) return this.app.notify('Enter a display name.');
    if (this.app.update({ name: name.trim() })) this.app.nav.close('one', { complete: true });
  }
}

class Preferences extends Modal {
  static unsavedChanges = 'confirm';

  onOpen() {
    this.form.elements.density.value = this.app.data.density;
  }

  submit({ density }) {
    if (this.app.update({ density })) this.app.nav.close('one', { complete: true });
  }
}

const controllers = { compose: Compose, labels: Labels, profile: Profile, preferences: Preferences };

function drawTasks(data, completed, state) {
  const busy = state === 'pending' || state === 'loading';
  document.body.classList.toggle('compact', data.density === 'compact');
  document.querySelector('.name').textContent = data.name;
  document.querySelector('.avatar').textContent = data.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  const done = data.tasks.filter(task => task.done).length;
  if (!completed) {
    const summary = data.tasks.length ? done + ' of ' + data.tasks.length + ' complete' : 'A fresh start';
    const heading = document.querySelector('[data-progress]');
    if (busy) heading.textContent = '';
    else heading.textContent = state === 'error' ? 'Unavailable' : summary;
    heading.setAttribute('aria-hidden', busy);
    heading.classList.toggle('skeleton', state === 'loading');
    const progress = document.querySelector('progress');
    progress.max = data.tasks.length || 1;
    progress.value = done;
    progress.setAttribute('aria-hidden', !!state);
  }
  const filter = document.querySelector('.filter select').value;
  const list = document.querySelector('.tasks');
  list.replaceChildren();
  data.tasks.forEach((task, index) => {
    if (task.done !== completed || (filter && filter !== task.label)) return;
    const row = document.createElement('li');
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = task.done;
    toggle.dataset.index = index;
    toggle.setAttribute('aria-label', task.title);
    const title = document.createElement('div');
    title.textContent = task.title;
    if (task.notes) {
      const notes = document.createElement('small');
      notes.textContent = task.notes;
      title.append(notes);
    }
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = tag.dataset.label = task.label;
    row.append(toggle, title, tag);
    list.append(row);
  });
  const title = completed ? 'Finished' : 'To do';
  document.querySelector('.list-head h2').textContent = state ? title : title + ' (' + list.childElementCount + ')';
  document.querySelector('.loading-tasks').hidden = state !== 'loading';
  document.querySelector('.empty').hidden = !!state || !!list.childElementCount;
  document.querySelector('.task-error').hidden = state !== 'error';
  list.setAttribute('aria-busy', busy);
}

function notify(message) {
  const notice = document.querySelector('#notice');
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => { notice.hidden = true; }, 4000);
}

export function start({ initial, loadTasks, preview, namespace = location.pathname, storage } = {}) {
  const app = {
    namespace,
    notify,
    taskState: null,
    storage: storage || (type => type === 'local' ? localStorage : sessionStorage),
    data: initial ?? { name: 'My profile', density: 'normal', tasks: [] },
    screen(id) {
      this.page = id;
      this.refresh();
    },
    refresh() {
      if (['tasks', 'completed'].includes(this.page)) drawTasks(this.data, this.page === 'completed', this.taskState);
    },
    validTasks(tasks) {
      return Array.isArray(tasks) && tasks.every(task =>
        typeof task?.title === 'string' && typeof task.done === 'boolean' && typeof task.label === 'string');
    },
    async loadInitialTasks() {
      const timer = setTimeout(() => {
        if (!this.taskState) return;
        this.taskState = 'loading';
        this.refresh();
      }, 180);
      let tasks;
      try {
        tasks = await loadTasks();
      } catch {
        tasks = null;
      }
      clearTimeout(timer);
      // A local task edit may already have ended the loading state.
      if (!this.taskState) return;
      if (this.validTasks(tasks)) {
        this.data = { ...this.data, tasks };
        this.taskState = null;
      } else this.taskState = 'error';
      this.refresh();
    },
    update(changes) {
      const data = { ...this.data, ...changes };
      try {
        this.storage('local').setItem(this.namespace, JSON.stringify(data));
      } catch {
        notify('Could not save changes. Check browser storage and try again.');
        this.refresh();
        return false;
      }
      if (changes.tasks) this.taskState = null;
      this.data = data;
      this.refresh();
      return true;
    }
  };
  try {
    const saved = JSON.parse(app.storage('local').getItem(namespace));
    if (typeof saved?.name === 'string' && app.validTasks(saved.tasks)) {
      app.data = saved;
    }
  } catch {
    notify('Could not load saved data.');
  }
  document.querySelector('#app').addEventListener('change', ({ target }) => {
    if (target.matches('.filter select')) app.refresh();
    if (target.matches('[data-index]')) {
      const tasks = app.data.tasks.map((task, i) =>
        i === Number(target.dataset.index) ? { ...task, done: target.checked } : task);
      app.update({ tasks });
    }
  });
  if (loadTasks && !app.data.tasks.length) app.taskState = 'pending';
  app.nav = navigation(app, controllers, { preview });
  if (app.taskState) app.loadInitialTasks();
  return app;
}
