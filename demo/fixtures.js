// Configure the example data and the state picker in ./scenarios.js.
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
  const response = await fetch(new URL('../index.html', import.meta.url));
  if (!response.ok) throw Error('Serve the repository root to load index.html');
  return new DOMParser().parseFromString(await response.text(), 'text/html');
}
