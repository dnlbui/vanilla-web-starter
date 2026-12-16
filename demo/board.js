import { catalog } from '../src/views.js';
import { source } from './fixtures.js';

const $ = selector => document.querySelector(selector);
const viewport = $('#viewport');
const world = $('#world');
const panes = $('#panes');
const sizes = { mobile: [390, 790], desktop: [1140, 780] };
let tab = 'flow';
let device = 'desktop';
let graph;
let cards = new Map();
let scale = 1;
let x = 0, y = 0;
let width, height;
let drag;

function frame(preview, size, title, component) {
  const iframe = document.createElement('iframe');
  iframe.title = title;
  iframe.settings = { preview, component, empty: $('#sample').value === 'empty' };
  iframe.src = './preview.html';
  [iframe.width, iframe.height] = sizes[size];
  if (preview) iframe.inert = true;
  return iframe;
}

// Shortest path from home gives each modal a real parent stack.
function paths() {
  const home = graph.nodes.find(node => node.route === '/');
  const found = new Map([[home.id, { screen: home.id, modals: [], depth: 0 }]]);
  for (const [id, path] of found) {
    for (const edge of graph.edges.filter(edge => edge.from === id)) {
      if (found.has(edge.to)) continue;
      const dest = graph.nodes.find(node => node.id === edge.to);
      const next = dest.kind === 'screen' ? { screen: dest.id, modals: [] } :
        { screen: path.screen, modals: [...path.modals, dest.id] };
      found.set(dest.id, { ...next, depth: path.depth + 1 });
    }
  }
  for (const node of graph.nodes) {
    if (!found.has(node.id)) found.set(node.id, {
      screen: node.kind === 'screen' ? node.id : home.id,
      modals: node.kind === 'modal' ? [node.id] : [], depth: 1,
    });
  }
  return found;
}

function drawLines() {
  const [w, h] = sizes[device];
  const weight = device === 'desktop' ? 6 : 4;
  const group = $('#lines g');
  group.replaceChildren();
  for (const { from, to } of graph.edges) {
    const a = cards.get(from), b = cards.get(to);
    const doc = a.frame.contentDocument;
    const active = doc?.querySelector('.layer:last-child') || doc?.querySelector('#app');
    const dest = CSS.escape(to);
    const anchor = active?.querySelector(`[data-go="${dest}"],[data-open="${dest}"]`)?.getBoundingClientRect();
    const forward = b.x > a.x;
    const right = b.x >= a.x;
    const sx = a.x + (anchor ? (right ? anchor.right : anchor.left) : right ? w : 0);
    const sy = a.y + (anchor ? anchor.top + anchor.height / 2 : h / 2);
    const tx = b.x + (forward ? -10 : w + 10);
    const ty = b.y + h * (forward ? .48 : .72);
    const lane = graph.edges.filter(edge => edge.from === from).findIndex(edge => edge.to === to);
    const bend = (forward ? a.x : b.x) + w + (forward ? 54 + lane * 37 : 183);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', `M${sx} ${sy} H${bend} V${ty} H${tx}`);
    line.setAttribute('stroke-width', weight);
    line.setAttribute('marker-end', 'url(#arrow)');
    const dot = document.createElementNS(line.namespaceURI, 'circle');
    dot.setAttribute('cx', sx);
    dot.setAttribute('cy', sy);
    dot.setAttribute('r', weight * 2);
    dot.setAttribute('fill', 'white');
    dot.setAttribute('stroke-width', weight);
    for (const shape of [line, dot]) {
      shape.dataset.from = from;
      shape.dataset.to = to;
      group.append(shape);
    }
  }
}

function diagram() {
  world.querySelectorAll('.node').forEach(node => node.remove());
  cards.clear();
  const columns = [];
  for (const [id, path] of paths()) (columns[path.depth] ??= []).push({ id, path });
  const [w, h] = sizes[device];
  const gap = device === 'desktop' ? 340 : 245;
  const row = h + 166;
  width = columns.length * (w + gap) - gap;
  height = Math.max(...columns.map(col => col.length)) * row - 106;
  columns.forEach((col, column) => col.forEach(({ id, path }, i) => {
    const node = graph.nodes.find(node => node.id === id);
    const button = document.createElement('button');
    button.className = 'node';
    button.dataset.id = id;
    const label = document.createElement('span');
    if (device === 'desktop') label.style.fontSize = '38px';
    label.textContent = node.title;
    const type = document.createElement('small');
    type.textContent = node.kind;
    label.append(type);
    const preview = frame(path, device, node.title);
    preview.addEventListener('ready', drawLines);
    const left = column * (w + gap);
    const top = (height + 106 - col.length * row) / 2 + i * row;
    button.style.left = left + 'px';
    button.style.top = top + 'px';
    button.append(label, preview);
    button.onclick = () => switchTab('compare', id);
    button.onpointerenter = () => {
      for (const shape of document.querySelectorAll('#lines g > *')) {
        shape.style.opacity = [shape.dataset.from, shape.dataset.to].includes(id) ? 1 : .1;
      }
    };
    button.onpointerleave = () => {
      for (const shape of document.querySelectorAll('#lines g > *')) shape.style.opacity = 1;
    };
    world.append(button);
    cards.set(id, { frame: preview, x: left, y: top + preview.offsetTop });
  }));
  drawLines();
  fit();
}

function position() {
  world.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  $('output').textContent = Math.round(scale * 100) + '%';
}

function fit() {
  scale = Math.max(.025, Math.min((viewport.clientWidth - 60) / width, (viewport.clientHeight - 95) / height));
  x = (viewport.clientWidth - width * scale) / 2;
  y = (viewport.clientHeight - 55 - height * scale) / 2;
  position();
}

function zoom(factor, px = viewport.clientWidth / 2, py = viewport.clientHeight / 2) {
  const next = Math.min(2.5, Math.max(.025, scale * factor));
  x = px - (px - x) * next / scale;
  y = py - (py - y) * next / scale;
  scale = next;
  position();
}

function choices(entries, selected) {
  const select = document.createElement('select');
  for (const [value, title] of entries) select.add(new Option(title, value));
  select.value = selected;
  return select;
}

function pane(id, size, component) {
  const box = document.createElement('section');
  box.className = 'pane';
  const holder = document.createElement('div');
  holder.className = 'frame';
  const options = document.createElement('div');
  options.className = 'pane-head';
  const nodes = graph.nodes.filter(node => !component || node.uses.includes(component));
  if (!nodes.length) return;
  const views = choices(nodes.map(n => [n.id, n.title]), id || nodes[0].id);
  const devices = choices([['mobile', 'Mobile'], ['desktop', 'Desktop']], size);
  views.setAttribute('aria-label', 'View');
  devices.setAttribute('aria-label', 'Viewport');
  if (tab !== 'live') options.append(views, devices);
  if (options.childElementCount) box.append(options);
  box.append(holder);
  panes.append(box);
  function show() {
    const path = tab === 'live' ? null : paths().get(views.value);
    const preview = frame(path, devices.value, tab === 'live' ? 'Live app' : views.selectedOptions[0].text, component);
    holder.replaceChildren(preview);
    resizePanes();
  }
  views.onchange = devices.onchange = show;
  show();
}

function resizePanes() {
  for (const box of panes.children) {
    const frame = box.querySelector('iframe');
    const available = panes.clientHeight - 50 - (box.querySelector('.pane-head')?.offsetHeight || 0);
    const zoom = Math.min(1, (box.clientWidth - 4) / frame.width,
      matchMedia('(max-width: 760px)').matches ? 1 : Math.max(.2, available / frame.height));
    frame.style.transform = 'scale(' + zoom + ')';
    frame.parentNode.style.width = frame.width * zoom + 2 + 'px';
    frame.parentNode.style.height = frame.height * zoom + 2 + 'px';
  }
}

function switchTab(next, id) {
  tab = next;
  const flow = tab === 'flow', live = tab === 'live', inspect = tab === 'components';
  for (const button of document.querySelectorAll('[data-tab]')) button.setAttribute('aria-pressed', button.dataset.tab === tab);
  for (const button of document.querySelectorAll('[data-size]')) button.setAttribute('aria-pressed', button.dataset.size === device);
  $('#devices').hidden = !flow && !live;
  $('#part').hidden = !inspect;
  $('#reset').hidden = !live;
  $('#summary').textContent = {
    flow: graph.nodes.length + ' views · ' + graph.edges.length + ' links · Select a view to compare',
    compare: 'Compare views and layouts', live: 'Temporary data · Reset to start again',
    components: 'Shared components in context',
  }[tab];
  viewport.hidden = $('#zoom').hidden = !flow;
  panes.hidden = flow;
  panes.replaceChildren();
  if (flow) diagram();
  else {
    world.querySelectorAll('.node').forEach(node => node.remove());
    cards.clear();
    if (live) pane(null, device);
    else {
      const part = inspect ? $('#component').value : null;
      pane(id, 'desktop', part);
      pane(id, 'mobile', part);
    }
  }
}

viewport.onwheel = event => {
  event.preventDefault();
  const rect = viewport.getBoundingClientRect();
  zoom(Math.exp(-event.deltaY * .0015), event.clientX - rect.left, event.clientY - rect.top);
};
viewport.onpointerdown = event => {
  drag = { startX: event.clientX, startY: event.clientY, x, y };
};
viewport.onpointermove = event => {
  if (!drag || !event.buttons) return;
  const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
  if (Math.hypot(dx, dy) < 5) return;
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('dragging');
  x = drag.x + dx;
  y = drag.y + dy;
  position();
};
viewport.onpointerup = viewport.onpointercancel = () => {
  drag = null;
  viewport.classList.remove('dragging');
};
$('#minus').onclick = () => zoom(.8);
$('#plus').onclick = () => zoom(1.25);
$('#fit').onclick = fit;
$('#reset').onclick = $('#sample').onchange = $('#component').onchange = () => switchTab(tab);
for (const button of document.querySelectorAll('[data-tab]')) button.onclick = () => switchTab(button.dataset.tab);
for (const button of document.querySelectorAll('[data-size]')) button.onclick = () => {
  device = button.dataset.size;
  if (tab === 'live') {
    // Keep the running application and its in-progress forms.
    [$('.frame iframe').width, $('.frame iframe').height] = sizes[device];
    for (const item of document.querySelectorAll('[data-size]')) item.setAttribute('aria-pressed', item === button);
    resizePanes();
  } else switchTab(tab);
}
window.addEventListener('resize', () => tab === 'flow' ? fit() : resizePanes());

try {
  const html = await source();
  document.body.append(...html.querySelectorAll('template'));
  graph = catalog();
  for (const { id, title } of graph.components) $('#component').add(new Option(title, id));
  switchTab('flow');
} catch (error) {
  $('[role=alert]').hidden = false;
  $('[role=alert]').textContent = error.message;
}
