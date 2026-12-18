import { catalog } from '../src/views.js';
import { source } from './fixtures.js';
import { scenarios } from './scenarios.js';

const $ = selector => document.querySelector(selector);
const viewport = $('#viewport');
const world = $('#world');
const panes = $('#panes');
const trace = $('#trace');
const lines = $('#lines > g');
const scenarioPicker = $('#sample');
const sizes = { mobile: [390, 844], desktop: [1440, 900] };
let tab = 'flow';
let device = 'desktop';
let graph;
const cards = new Map();
let scale = 1;
let x = 0, y = 0;
let width, height;
let drag;

function frame(preview, size, title, component) {
  const iframe = document.createElement('iframe');
  iframe.title = title;
  iframe.settings = { preview, component, scenario: scenarioPicker.value };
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

function setupPaths() {
  const titles = new Map(graph.nodes.map(node => [node.id, node.title]));
  const arrow = $('#arrow');
  const colors = ['#305cce', '#b13e78', '#007d73', '#b75009', '#7043c2', '#14779c', '#a12e34'];
  graph.edges.forEach(({ from, to }, index) => {
    trace.add(new Option(titles.get(from) + ' → ' + titles.get(to), index));
    const marker = arrow.cloneNode(true);
    marker.id = 'arrow-' + index;
    marker.style.fill = colors[index] ?? `hsl(${index * 137.5} 70% 37%)`;
    arrow.parentNode.append(marker);
  });
}

function selectPath(index) {
  trace.value = index;
  const pinned = graph.edges[index];
  const selected = lines.querySelector(`[data-index="${index}"]`);
  if (selected) lines.append(selected); // Paint this path above crossings.
  const color = selected?.style.color || '';
  trace.style.color = color;
  world.style.setProperty('--trace', color);
  for (const link of lines.children) {
    link.classList.toggle('selected', link === selected);
    link.classList.toggle('muted', Boolean(pinned) && link !== selected);
  }
  for (const [id, { node }] of cards) {
    node.classList.toggle('endpoint', id === pinned?.from || id === pinned?.to);
  }
}

// Only Flow lets you scroll previews and select their navigation controls.
class FlowPreview {
  routes = new Map();

  // The SVG hit area can cross an iframe. Scroll the preview underneath it.
  static underLine(event) {
    if (!event.target.closest('#lines')) return;
    const frame = document.elementsFromPoint(event.clientX, event.clientY)
      .find(el => el.matches('.node iframe'));
    if (frame) return cards.get(frame.parentElement.dataset.id);
  }

  constructor(node, frame) {
    this.node = node;
    this.frame = frame;
    this.x = node.offsetLeft;
    this.y = node.offsetTop + frame.offsetTop;
    frame.addEventListener('ready', () => this.connect(), { once: true });
  }

  connect() {
    const doc = this.frame.contentDocument;
    const view = doc.querySelector('.layer:last-child') || doc.querySelector('#app');
    this.dialog = view.querySelector('[role="dialog"]');
    this.scroller = this.dialog || doc.scrollingElement;
    this.frame.inert = false;
    doc.body.inert = false;
    doc.documentElement.style.overscrollBehavior = 'contain';
    doc.documentElement.style.userSelect = 'none';

    // Tracing must never follow a link, submit a form, or fire an app action.
    doc.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const control = event.target.closest('[data-go], [data-open]');
      if (!control) return;
      const route = this.routes.get(control.dataset.open || control.dataset.go);
      const index = route?.controls.indexOf(control) ?? -1;
      if (index < 0) return;
      if (index > 0) {
        // When several buttons open the same view, follow the one just selected.
        route.controls.splice(index, 1);
        route.controls.unshift(control);
        this.updatePaths();
      }
      route.toggle();
    }, true);
    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape') selectPath('');
    });
    doc.ondragstart = event => event.preventDefault();
    this.enableDrag(doc);

    // A late image or a scrolling dialog can move a link without moving the board.
    const update = () => this.updatePaths();
    doc.addEventListener('scroll', update, true);
    doc.addEventListener('load', update, true);
    const resize = new doc.defaultView.ResizeObserver(update);
    resize.observe(this.dialog || view);

    // A project can render its controls after the first paint.
    const refresh = () => this.collectControls(view);
    const changes = new doc.defaultView.MutationObserver(refresh);
    changes.observe(view, { childList: true, subtree: true });
    refresh();
  }

  collectControls(view) {
    for (const route of this.routes.values()) route.controls.length = 0;
    const selectors = 'button, input, select, textarea, a, [contenteditable], [data-open], [data-go]';
    for (const control of view.querySelectorAll(selectors)) {
      const route = this.routes.get(control.dataset.open || control.dataset.go);
      if (route) route.controls.push(control);
      else control.inert = true;
    }
    this.updatePaths();
  }

  // Move the existing SVG paths so their selection and animation survive scrolling.
  updatePaths() {
    const { clientWidth: width, clientHeight: height } = this.frame;
    const bounds = this.dialog?.getBoundingClientRect();
    const top = bounds?.top ?? 0;
    const bottom = bounds?.bottom ?? height;
    for (const { controls, right, place } of this.routes.values()) {
      const rects = controls.map(control => control.getBoundingClientRect()).filter(r => r.width && r.height);
      const anchor = rects.find(r => r.top >= top && r.bottom <= bottom);
      if (anchor) {
        place(this.x + (right ? anchor.right : anchor.left), this.y + anchor.top + anchor.height / 2);
        continue;
      }
      // Programmatic data-links have no control. Keep those at the midpoint.
      let y = height / 2;
      if (rects.length) y = rects.every(r => r.top < top) ? top + 12 : bottom - 12;
      place(this.x + (right ? width : 0), this.y + y);
    }
  }

  enableDrag(doc) {
    const scroller = this.scroller;
    let start;
    doc.onpointerdown = event => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || scroller.scrollHeight <= scroller.clientHeight) return;
      start = { y: event.clientY, top: scroller.scrollTop };
    };
    doc.onpointermove = event => {
      if (!start || !(event.buttons & 1)) return;
      const dy = event.clientY - start.y;
      if (Math.abs(dy) < 4 && !scroller.hasPointerCapture(event.pointerId)) return;
      scroller.setPointerCapture(event.pointerId);
      scroller.style.cursor = 'grabbing';
      scroller.scrollTop = start.top - dy;
    };
    doc.onpointerup = doc.onpointercancel = () => {
      start = null;
      scroller.style.cursor = '';
    };
  }
}

function drawLines() {
  if (tab !== 'flow') return;
  const [w, h] = sizes[device];
  lines.replaceChildren();
  for (const [index, { from, to }] of graph.edges.entries()) {
    const a = cards.get(from), b = cards.get(to);
    const forward = b.x > a.x;
    const right = b.x >= a.x;
    const tx = b.x + (forward ? -10 : w + 10);
    const ty = b.y + h * (forward ? .48 : .72);
    const lane = graph.edges.filter(edge => edge.from === from).findIndex(edge => edge.to === to);
    const bend = (forward ? a.x : b.x) + w + (forward ? 54 + lane * 37 : 183);
    const link = document.createElementNS(lines.namespaceURI, 'g');
    Object.assign(link.dataset, { from, to, index });
    link.style.color = $('#arrow-' + index).style.fill;
    const title = document.createElementNS(lines.namespaceURI, 'title');
    title.textContent = trace.options[index + 1].text;
    const line = document.createElementNS(lines.namespaceURI, 'path');
    const hit = line.cloneNode();
    hit.classList.add('hit');
    line.classList.add('track');
    line.setAttribute('marker-end', `url(#arrow-${index})`);
    const dot = document.createElementNS(lines.namespaceURI, 'circle');
    const toggle = () => selectPath(trace.value === link.dataset.index ? '' : link.dataset.index);
    const place = (sx, sy) => {
      const route = `M${sx} ${sy} H${bend} V${ty} H${tx}`;
      line.setAttribute('d', route);
      hit.setAttribute('d', route);
      dot.setAttribute('cx', sx);
      dot.setAttribute('cy', sy);
    };
    a.routes.set(to, { controls: [], right, place, toggle });
    link.append(title, hit, line, dot);
    link.onclick = toggle;
    lines.append(link);
  }
  selectPath(trace.value);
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
    const card = document.createElement('section');
    card.className = 'node';
    card.dataset.id = id;
    const label = document.createElement('span');
    if (device === 'desktop') label.style.fontSize = '38px';
    label.textContent = node.title;
    const type = document.createElement('small');
    type.textContent = node.kind;
    label.append(type);
    const preview = frame(path, device, node.title);
    const left = column * (w + gap);
    const top = (height + 106 - col.length * row) / 2 + i * row;
    card.style.left = left + 'px';
    card.style.top = top + 'px';
    card.append(label, preview);
    world.append(card);
    cards.set(id, new FlowPreview(card, preview));
  }));
  drawLines();
  fit();
}

function position() {
  // Keep SVG strokes and hit areas usable at every zoom level.
  world.style.setProperty('--px', 1 / scale + 'px');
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

function pane(size, component) {
  const box = document.createElement('section');
  box.className = 'pane';
  const holder = document.createElement('div');
  holder.className = 'frame';
  const options = document.createElement('div');
  options.className = 'pane-head';
  const nodes = graph.nodes.filter(node => !component || node.uses.includes(component));
  if (!nodes.length) return;
  const views = choices(nodes.map(n => [n.id, n.title]), nodes[0].id);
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

function switchTab(next) {
  tab = next;
  const flow = tab === 'flow', live = tab === 'live', inspect = tab === 'components';
  for (const button of document.querySelectorAll('[data-tab]')) button.setAttribute('aria-pressed', button.dataset.tab === tab);
  for (const button of document.querySelectorAll('[data-size]')) button.setAttribute('aria-pressed', button.dataset.size === device);
  trace.hidden = !flow;
  $('#devices').hidden = !flow && !live;
  $('#part').hidden = !inspect;
  $('#reset').hidden = !live;
  $('#summary').textContent = {
    flow: graph.nodes.length + ' views · ' + graph.edges.length + ' links · Scroll a preview · Select a line or its starting control',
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
    if (live) pane(device);
    else {
      const part = inspect ? $('#component').value : null;
      pane('desktop', part);
      pane('mobile', part);
    }
  }
}

trace.onchange = () => selectPath(trace.value);
document.addEventListener('keydown', event => {
  if (tab === 'flow' && event.key === 'Escape') selectPath('');
});
viewport.addEventListener('pointerup', event => {
  if (!viewport.classList.contains('dragging') && (event.target === viewport || event.target === world)) selectPath('');
});

viewport.onwheel = event => {
  event.preventDefault();
  const scroller = FlowPreview.underLine(event)?.scroller;
  if (scroller) {
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1;
    scroller.scrollTop += event.deltaY * unit;
    return;
  }
  const rect = viewport.getBoundingClientRect();
  zoom(Math.exp(-event.deltaY * .0015), event.clientX - rect.left, event.clientY - rect.top);
};
viewport.onpointerdown = event => {
  const scroller = FlowPreview.underLine(event)?.scroller;
  drag = { startX: event.clientX, startY: event.clientY, x, y, scroller, top: scroller?.scrollTop };
  event.target.setPointerCapture(event.pointerId);
};
viewport.onpointermove = event => {
  if (!drag || !event.buttons) return;
  const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
  if (Math.hypot(dx, dy) < 5) return;
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('dragging');
  if (drag.scroller) {
    drag.scroller.scrollTop = drag.top - dy / scale;
    return;
  }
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
$('#reset').onclick = () => {
  scenarioPicker.selectedIndex = 0;
  switchTab(tab);
};
$('#component').onchange = () => switchTab(tab);
scenarioPicker.onchange = () => {
  if (tab === 'flow' || tab === 'live') return switchTab(tab);
  // Retain each pane's chosen view and viewport when switching scenarios.
  for (const view of panes.querySelectorAll('[aria-label="View"]')) view.onchange();
};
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
  for (const [id, scenario] of Object.entries(scenarios)) {
    if (!id || typeof scenario?.label !== 'string' || !scenario.label.trim() || !Object.hasOwn(scenario, 'initial')) {
      throw Error('Check the ID, label and initial data for scenario ' + id);
    }
    if (scenario.prepare !== undefined && typeof scenario.prepare !== 'function') {
      throw Error('Expected a prepare function for scenario ' + id);
    }
    scenarioPicker.add(new Option(scenario.label, id));
  }
  if (!scenarioPicker.length) throw Error('Add at least one scenario in demo/scenarios.js');
  const html = await source();
  document.body.append(...html.querySelectorAll('template'));
  graph = catalog();
  setupPaths();
  for (const { id, title } of graph.components) $('#component').add(new Option(title, id));
  switchTab('flow');
} catch (error) {
  $('[role=alert]').hidden = false;
  $('[role=alert]').textContent = error.message;
}
