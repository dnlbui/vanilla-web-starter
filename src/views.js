// Templates are the registry. Optional data-links lists programmatic destinations.
function expand(fragment, parents = []) {
  for (const slot of fragment.querySelectorAll('[data-include]')) {
    slot.replaceWith(render(slot.dataset.include, parents));
  }
  return fragment;
}

export function render(id, parents = []) {
  const source = document.getElementById(id);
  if (!source?.content || parents.includes(id)) throw Error('Missing or circular template ' + id);
  const fragment = expand(source.content.cloneNode(true), [...parents, id]);
  if (source.dataset.component) fragment.firstElementChild.dataset.componentId = id;
  return fragment;
}

export function catalog() {
  const nodes = [];
  const components = [];
  const edges = [];
  const routes = new Set();
  const ids = new Set();
  for (const template of document.querySelectorAll('template')) {
    const { id, dataset: data } = template;
    if (!id || ids.has(id)) throw Error('Missing or duplicate template ID ' + id);
    ids.add(id);
    if (data.component) {
      components.push({ id, title: data.component });
      continue;
    }
    const kind = data.screen ? 'screen' : 'modal';
    const title = data.screen || data.modal;
    const route = data.route || (data.screen ? '/' + id : null);
    if (!title || (route && (!route.startsWith('/') || routes.has(route)))) {
      throw Error('Check the name and route on ' + id);
    }
    if (route) routes.add(route);
    const view = render(id);
    const roots = [view];
    if (kind === 'modal') roots.push(render('panel'));
    const includes = roots.flatMap(root => [...root.querySelectorAll('[data-component-id]')]);
    const uses = [...new Set(includes.map(el => el.dataset.componentId))];
    nodes.push({ id, title, kind, route, uses });
    const targets = new Map();
    const controls = roots.flatMap(root => [...root.querySelectorAll('[data-open], [data-go]')]);
    for (const el of controls) {
      const to = el.dataset.open || el.dataset.go;
      if (to !== id) targets.set(to, el.dataset.open ? 'modal' : 'screen');
    }
    for (const to of data.links?.split(/\s+/) || []) {
      if (!targets.has(to)) targets.set(to, null);
    }
    for (const [to, expected] of targets) edges.push({ from: id, to, expected });
  }
  for (const { from, to, expected } of edges) {
    const target = nodes.find(node => node.id === to);
    if (!target || (expected && expected !== target.kind)) throw Error('Invalid link ' + from + ' → ' + to);
  }
  if (!nodes.some(node => node.kind === 'screen' && node.route === '/')) throw Error('Missing home screen');
  return { nodes, edges, components };
}
