function diagramEdgeLanes(links) {
  const groups = new Map();
  const lanes = Array(links.length).fill(undefined);
  links.forEach(({ fromId, toId }, index) => {
    const key = JSON.stringify([fromId, toId].sort());
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ index, direction: fromId < toId ? 1 : -1 });
  });
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    group.forEach(({ index, direction }, slot) => {
      lanes[index] = (slot - (group.length - 1) / 2) * 24 * direction;
    });
  }
  return lanes;
}

function diagramCurveHitsBox(start, control, end, bounds) {
  const left = bounds.x - 6;
  const top = bounds.y - 6;
  const right = bounds.x + bounds.width + 6;
  const bottom = bounds.y + bounds.height + 6;
  if (Math.max(start.x, control.x, end.x) < left || Math.min(start.x, control.x, end.x) > right ||
      Math.max(start.y, control.y, end.y) < top || Math.min(start.y, control.y, end.y) > bottom) return false;

  const samples = Math.max(20, Math.ceil((Math.hypot(control.x - start.x, control.y - start.y) +
    Math.hypot(end.x - control.x, end.y - control.y)) / 8));
  for (let i = 1; i < samples; i += 1) {
    const t = i / samples;
    const u = 1 - t;
    const x = u * u * start.x + 2 * u * t * control.x + t * t * end.x;
    const y = u * u * start.y + 2 * u * t * control.y + t * t * end.y;
    if (x >= left && x <= right && y >= top && y <= bottom) return true;
  }
  return false;
}

function routeDiagramEdge(source, target, viewport, { lane, obstacles = [] } = {}) {
  const center = box => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
  const from = center(source);
  const to = center(target);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (!distance) return null;

  const x = dx / distance;
  const y = dy / distance;
  function port(box, center, direction, gap, offset = lane ?? 0) {
    const limit = Math.min(box.width, box.height) * .4;
    const shift = Math.min(limit, Math.max(-limit, offset));
    const ox = -y * shift;
    const oy = x * shift;
    const radius = Math.min(
      x ? (box.width / 2 - ox * Math.sign(x) * direction) / Math.abs(x) : Infinity,
      y ? (box.height / 2 - oy * Math.sign(y) * direction) / Math.abs(y) : Infinity
    ) + gap;
    return { x: center.x + ox + x * radius * direction, y: center.y + oy + y * radius * direction };
  }

  const sourceGap = lane === undefined ? 5 : 7;
  let start = port(source, from, 1, sourceGap);
  let end = port(target, to, -1, 7);
  const span = (end.x - start.x) * x + (end.y - start.y) * y;
  if (span < 12) return null;

  const bend = Math.min(span * .43, 78) * Math.sign(lane ?? 1) + (lane ?? 0) * .14;
  function controlAt(offset, entry = start, exit = end) {
    const point = { x: (entry.x + exit.x) / 2 - y * offset, y: (entry.y + exit.y) / 2 + x * offset };
    if (viewport) {
      point.x = Math.min(viewport.x + viewport.width - 10, Math.max(viewport.x + 10, point.x));
      point.y = Math.min(viewport.y + viewport.height - 10, Math.max(viewport.y + 10, point.y));
    }
    return point;
  }
  const avoidsIcons = ({ start, control, end }) =>
    !obstacles.some(box => diagramCurveHitsBox(start, control, end, box));
  let control = controlAt(bend);
  if (!avoidsIcons({ start, control, end })) {
    const side = Math.sign(bend) || 1;
    const sides = lane ? [side] : [side, -side];
    for (const distance of [46, 76, 116, 164, 220, 290, 370]) {
      const candidate = sides.map(sign => {
        const shift = lane ?? sign * 10;
        const entry = port(source, from, 1, sourceGap, shift);
        const exit = port(target, to, -1, 7, shift);
        return { start: entry, end: exit, control: controlAt(bend + sign * distance, entry, exit) };
      }).find(avoidsIcons);
      if (!candidate) continue;
      ({ start, control, end } = candidate);
      break;
    }
  }

  const point = p => p.x.toFixed(2) + ' ' + p.y.toFixed(2);
  return { start, control, end, path: 'M' + point(start) + ' Q' + point(control) + ' ' + point(end) };
}

function clampDiagramOffset(offset, box, view) {
  const fit = (value, origin, size, start, length) => {
    const min = start + 10 - origin;
    const max = start + length - 10 - origin - size;
    return min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));
  };
  return {
    x: fit(offset.x, box.x, box.width, view.x, view.width),
    y: fit(offset.y, box.y, box.height, view.y, view.height)
  };
}

function createDiagramLayout(svg, arrangeButton, resetButton, help, status) {
  const layouts = new Map();
  const zero = { x: 0, y: 0 };
  const byId = new Map();
  let offsets;
  let links = [];
  let annotations = [];
  let editing = false;
  let drag;

  function bounds(element) {
    const box = element.getBBox();
    const matrix = element.transform.baseVal.consolidate()?.matrix;
    if (!matrix) return { x: box.x, y: box.y, width: box.width, height: box.height };
    // Diagram groups use translations, and their artwork may have a uniform scale.
    return { x: box.x * matrix.a + matrix.e, y: box.y * matrix.d + matrix.f,
      width: box.width * matrix.a, height: box.height * matrix.d };
  }

  function place(node, offset) {
    node.offset = clampDiagramOffset(offset, node.box, svg.viewBox.baseVal);
    node.element.setAttribute('transform', 'translate(' + node.offset.x + ' ' + node.offset.y + ') ' + node.transform);
  }

  function boxFor(id, fallback) {
    const node = byId.get(id);
    return node ? { ...node.art, x: node.art.x + node.offset.x, y: node.art.y + node.offset.y } : fallback;
  }

  function occupiedArtwork(excludedId) {
    return [...byId.keys()].filter(id => id !== excludedId).map(id => boxFor(id));
  }

  function refreshBadges(routes) {
    const placed = [];
    for (const [id, node] of byId) {
      const { badge, offset, origin } = node;
      if (!badge) continue;
      const owner = boxFor(id);
      const preferred = translateDiagramBox(badge.box, offset);
      const position = chooseDiagramBadge({
        preferred, owner, frame: svg.viewBox.baseVal,
        obstacles: [...occupiedArtwork(id), ...annotations, ...placed],
        crossesRoute: bounds => routes.some(({ start, control, end }) => diagramCurveHitsBox(start, control, end, bounds))
      });
      placed.push(position);
      const x = position.x - preferred.x;
      const y = position.y - preferred.y;
      badge.element.setAttribute('transform', 'translate(' + x + ' ' + y + ') ' + badge.transform);
      if (Math.hypot(x, y) < 1) {
        badge.leader.removeAttribute('d');
        continue;
      }
      const { from, to } = diagramBadgeLeader(owner, position);
      const xy = point => (point.x - origin.x - offset.x) + ' ' + (point.y - origin.y - offset.y);
      badge.leader.setAttribute('d', 'M' + xy(from) + ' L' + xy(to));
    }
  }

  function refreshLinks() {
    const icons = [...byId.keys()].map(id => ({ id, box: boxFor(id) }));
    const routes = [];
    for (const { group, path, from, to, fromId, toId, lane } of links) {
      const obstacles = icons.filter(({ id }) => id !== fromId && id !== toId).map(({ box }) => box);
      const edge = routeDiagramEdge(boxFor(fromId, from), boxFor(toId, to), svg.viewBox.baseVal,
        { lane, obstacles: [...obstacles, ...annotations] });
      group.classList.toggle('link-obscured', !edge);
      if (edge) {
        path.setAttribute('d', edge.path);
        routes.push(edge);
      }
    }
    refreshBadges(routes);
  }

  function move(node, offset) {
    const id = node.element.dataset.layoutNode;
    const desired = clampDiagramOffset(offset, node.box, svg.viewBox.baseVal);
    const available = limitDiagramMove(node.art, node.offset, desired, [...occupiedArtwork(id), ...annotations]);
    if (available.x === node.offset.x && available.y === node.offset.y) return;
    place(node, available);
    offsets.set(id, node.offset);
    resetButton.disabled = false;
    refreshLinks();
  }

  function endDrag() {
    if (!drag) return;
    const pointerId = drag.pointerId;
    drag = undefined;
    svg.classList.remove('is-dragging');
    if (svg.hasPointerCapture(pointerId)) svg.releasePointerCapture(pointerId);
  }

  function syncControls() {
    svg.classList.toggle('is-arranging', editing);
    arrangeButton.setAttribute('aria-pressed', String(editing));
    help.hidden = !editing;
    resetButton.disabled = !offsets?.size;
    for (const { element, label } of byId.values()) {
      element.setAttribute('aria-label', editing ? label.replace(/^Inspect /, 'Move ') : label);
      if (editing) {
        element.setAttribute('aria-describedby', help.id);
        element.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Escape');
      } else {
        element.removeAttribute('aria-describedby');
        element.removeAttribute('aria-keyshortcuts');
      }
      if (!element.hasAttribute('data-inspect')) element.setAttribute('tabindex', editing ? '0' : '-1');
    }
  }

  function render(id) {
    endDrag();
    if (!layouts.has(id)) layouts.set(id, new Map());
    offsets = layouts.get(id);
    byId.clear();
    for (const element of svg.querySelectorAll('[data-layout-node]')) {
      const transform = element.getAttribute('transform') || '';
      const matrix = element.transform.baseVal.consolidate()?.matrix;
      const shape = element.querySelector('.shape');
      const art = bounds(shape || element);
      if (shape && matrix) {
        art.x += matrix.e;
        art.y += matrix.f;
      }
      const origin = { x: matrix?.e ?? 0, y: matrix?.f ?? 0 };
      const node = { element, transform, art, origin, box: bounds(element), offset: zero,
        label: element.getAttribute('aria-label') };
      const label = element.querySelector('.diagram-label');
      if (label) {
        const leader = svg.ownerDocument.createElementNS(svg.namespaceURI, 'path');
        leader.setAttribute('class', 'diagram-label-leader');
        leader.setAttribute('aria-hidden', 'true');
        node.badge = { element: label, transform: label.getAttribute('transform') || '',
          box: translateDiagramBox(bounds(label), origin), leader };
        label.before(leader);
      }
      const key = element.dataset.layoutNode;
      byId.set(key, node);
    }
    annotations = Array.from(svg.querySelectorAll('.diagram-chip, .failure-banner, .estimate-card, .release-note, .load-bar'), bounds);
    for (const [key, node] of byId) {
      if (!offsets.has(key)) continue;
      const desired = clampDiagramOffset(offsets.get(key), node.box, svg.viewBox.baseVal);
      place(node, limitDiagramMove(node.art, zero, desired, [...occupiedArtwork(key), ...annotations]));
    }
    links = Array.from(svg.querySelectorAll('[data-edge-from]'), group => {
      const path = group.querySelector('path');
      const point = at => {
        const { x, y } = path.getPointAtLength(at);
        return { x, y, width: 0, height: 0 };
      };
      return { group, path, from: point(0), to: point(path.getTotalLength()),
        fromId: group.dataset.edgeFrom, toId: group.dataset.edgeTo };
    });
    diagramEdgeLanes(links).forEach((lane, index) => { links[index].lane = lane; });
    refreshLinks();
    syncControls();
  }

  function point(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }

  function getNode(event) {
    const element = event.target.closest('[data-layout-node]');
    return byId.get(element?.dataset.layoutNode);
  }

  arrangeButton.addEventListener('click', () => {
    endDrag();
    editing = !editing;
    syncControls();
  });
  resetButton.addEventListener('click', () => {
    endDrag();
    offsets.clear();
    for (const node of byId.values()) {
      node.offset = zero;
      node.element.setAttribute('transform', node.transform);
    }
    refreshLinks();
    syncControls();
    arrangeButton.focus();
    status.textContent = 'Original layout restored.';
  });
  svg.addEventListener('pointerdown', event => {
    if (!editing || drag || event.button !== 0) return;
    const node = getNode(event);
    if (!node) return;
    event.preventDefault();
    const start = point(event);
    node.element.focus({ preventScroll: true });
    drag = { node, start, offset: node.offset, pointerId: event.pointerId };
    svg.setPointerCapture(event.pointerId);
    svg.classList.add('is-dragging');
  });
  svg.addEventListener('pointermove', event => {
    if (drag?.pointerId !== event.pointerId) return;
    const position = point(event);
    const dx = position.x - drag.start.x;
    const dy = position.y - drag.start.y;
    if (dx || dy) move(drag.node, { x: drag.offset.x + dx, y: drag.offset.y + dy });
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    svg.addEventListener(type, event => {
      if (drag?.pointerId === event.pointerId) endDrag();
    });
  }
  svg.addEventListener('keydown', event => {
    if (!editing) return;
    if (event.key === 'Escape') {
      endDrag();
      editing = false;
      syncControls();
      arrangeButton.focus();
      event.preventDefault();
      return;
    }
    const node = getNode(event);
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!node || !direction || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.shiftKey ? 32 : 12;
    move(node, { x: node.offset.x + direction[0] * step, y: node.offset.y + direction[1] * step });
    event.preventDefault();
  });
  return { render, isEditing: () => editing };
}

if (typeof module !== 'undefined') module.exports = { routeDiagramEdge, clampDiagramOffset, diagramEdgeLanes };
