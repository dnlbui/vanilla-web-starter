// Project configuration. The first entry is the default, including after Reset.
// Each iframe gets a fresh copy of initial. Optional prepare() runs before start().
const sample = {
  name: 'Mira Chen',
  density: 'normal',
  tasks: [
    { title: 'Review the launch plan', notes: 'Check the milestones with Jules', label: 'Work', done: false },
    { title: 'Pick up potting soil', label: 'Personal', done: false },
    { title: 'Sketch the garden layout', notes: 'Try a shade bed along the fence', label: 'Ideas', done: false },
    { title: 'Send the weekly update', label: 'Work', done: false },
    { title: 'Book a library room', label: 'Personal', done: true },
    { title: 'Draft a project brief', label: 'Work', done: true },
  ],
};
const empty = { ...sample, tasks: [] };

export const scenarios = {
  sample: { label: 'Default', initial: sample },
  empty: { label: 'Empty', initial: empty },
  long: {
    label: 'Long list',
    initial: {
      ...sample,
      tasks: Array.from({ length: 48 }, (_, i) => ({
        title: 'Review chapter ' + (i + 1), label: 'Work', done: i < 20,
      })),
    },
  },
  loading: {
    label: 'Loading',
    initial: empty,
    // Stay pending until the user chooses another state.
    loadTasks: () => new Promise(() => {}),
  },
  error: {
    label: 'Error',
    initial: empty,
    loadTasks: () => Promise.reject(new Error('Offline')),
  },
  success: {
    label: 'Success',
    initial: { ...sample, tasks: sample.tasks.map(task => ({ ...task, done: true })) },
    prepare() {
      document.querySelector('#list').content.querySelector('.empty').textContent = 'All tasks completed.';
    },
  },
};
