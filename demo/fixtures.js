export function fixture(empty) {
  return {
    name: 'Mira Chen',
    density: 'normal',
    tasks: empty ? [] : [
      { title: 'Review the launch plan', notes: 'Check the milestones with Jules', label: 'Work', done: false },
      { title: 'Pick up potting soil', label: 'Personal', done: false },
      { title: 'Sketch the garden layout', notes: 'Try a shade bed along the fence', label: 'Ideas', done: false },
      { title: 'Send the weekly update', label: 'Work', done: false },
      { title: 'Book a library room', label: 'Personal', done: true },
      { title: 'Draft a project brief', label: 'Work', done: true },
    ],
  };
}

// Each frame owns its data, including drafts. Never open real app storage.
export function memory() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
}

export async function source() {
  const response = await fetch('../index.html');
  if (!response.ok) throw Error('Serve the repository root to load index.html');
  return new DOMParser().parseFromString(await response.text(), 'text/html');
}
