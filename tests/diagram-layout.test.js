const { test } = require('node:test');
const assert = require('node:assert/strict');
const { clampDiagramOffset, diagramEdgeLanes, routeDiagramEdge } = require('../src/diagram/diagram-layout.js');

const box = (x, y, width = 60, height = 40) => ({ x, y, width, height });

test('connections leave and enter the facing bounds in every direction', () => {
  const source = box(100, 100);
  for (const [target, valid] of [
    [box(300, 100), ({ start, end }) => start.x > 160 && end.x < 300 && start.x < end.x],
    [box(0, 100), ({ start, end }) => start.x < 100 && end.x > 60 && start.x > end.x],
    [box(100, 260), ({ start, end }) => start.y > 140 && end.y < 260 && start.y < end.y],
    [box(100, 0), ({ start, end }) => start.y < 100 && end.y > 40 && start.y > end.y]
  ]) assert.ok(valid(routeDiagramEdge(source, target)));
  const diagonal = routeDiagramEdge(source, box(280, 245));
  assert.match(diagonal.path, /^M.+ Q/);
  assert.doesNotMatch(diagonal.path, /NaN/);
});

test('overlapping shapes suppress the connection and it returns once separated', () => {
  const source = box(20, 20);
  assert.equal(routeDiagramEdge(source, box(45, 30)), null);
  assert.ok(routeDiagramEdge(source, box(240, 30)));
});

test('movement clamps to the current viewport including badges', () => {
  const view = box(10, 20, 200, 160);
  const icon = box(45, 50, 65, 80);
  assert.deepEqual(clampDiagramOffset({ x: -400, y: 500 }, icon, view), { x: -25, y: 40 });
  assert.deepEqual(clampDiagramOffset({ x: 12, y: -5 }, icon, view), { x: 12, y: -5 });
});

test('routes stay inside the viewport when components move close to its edge', () => {
  const source = box(20, 408);
  const target = box(300, 408);
  const viewport = box(0, 0, 500, 450);
  assert.match(routeDiagramEdge(source, target, viewport).path, /Q[\d.]+ 440\.00 /);
});

test('parallel and return arrows stay in separate lanes at both ends and in the middle', () => {
  const links = [{ fromId: 'a', toId: 'b' }, { fromId: 'b', toId: 'a' }, { fromId: 'a', toId: 'b' }];
  const lanes = diagramEdgeLanes(links);
  const viewport = box(0, 0, 800, 500);
  for (const b of [box(410, 100), box(100, 365), box(320, 315)]) {
    const a = box(100, 100);
    const routes = links.map(({ fromId }, index) => {
      const reverse = fromId === 'b';
      return routeDiagramEdge(reverse ? b : a, reverse ? a : b, viewport, { lane: lanes[index] });
    });
    const midpoint = route => ({
      x: (route.start.x + 2 * route.control.x + route.end.x) / 4,
      y: (route.start.y + 2 * route.control.y + route.end.y) / 4
    });
    const reversed = { ...routes[1], start: routes[1].end, end: routes[1].start };
    const ordered = [routes[0], reversed, routes[2]];
    for (let index = 1; index < ordered.length; index += 1) {
      const one = ordered[index - 1];
      const two = ordered[index];
      for (const [p, q] of [[one.start, two.start], [midpoint(one), midpoint(two)], [one.end, two.end]]) {
        assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 14);
      }
    }
  }
});

test('long connections bend around intervening components', () => {
  const viewport = box(0, 0, 800, 500);
  const block = box(335, 198, 110, 94);
  const route = routeDiagramEdge(box(110, 210), box(660, 210), viewport, { obstacles: [block] });
  for (let i = 1; i < 100; i += 1) {
    const t = i / 100;
    const x = (1 - t) ** 2 * route.start.x + 2 * t * (1 - t) * route.control.x + t ** 2 * route.end.x;
    const y = (1 - t) ** 2 * route.start.y + 2 * t * (1 - t) * route.control.y + t ** 2 * route.end.y;
    assert.ok(x < block.x - 5 || x > block.x + block.width + 5 || y < block.y - 5 || y > block.y + block.height + 5);
  }
});

test('reciprocal arrows arc symmetrically above and below the center line', () => {
  const a = box(80, 80), b = box(430, 80);
  const [outLane, backLane] = diagramEdgeLanes([{ fromId: 'a', toId: 'b' }, { fromId: 'b', toId: 'a' }]);
  const out = routeDiagramEdge(a, b, undefined, { lane: outLane });
  const back = routeDiagramEdge(b, a, undefined, { lane: backLane });
  const axis = 100;
  assert.ok(out.control.y < axis - 35 && back.control.y > axis + 35);
  for (const [top, bottom] of [[out.start, back.end], [out.control, back.control], [out.end, back.start]]) {
    assert.ok(Math.abs(top.x - bottom.x) < .001);
    assert.ok(Math.abs(top.y + bottom.y - 2 * axis) < .001);
  }
});
