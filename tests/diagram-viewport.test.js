const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createDiagramViewport, frameDiagramBounds } = require('../src/diagram/diagram-viewport.js');

const bounds = (x, y, width, height) => ({ x, y, width, height });

test('frames the complete lesson, including decorations outside the original canvas', () => {
  const early = bounds(44, 211, 158, 172);
  const dense = bounds(48, 80, 964, 464);
  const failure = bounds(-38, -20, 440, 205);
  const frame = frameDiagramBounds([early, dense, failure]);
  assert.deepEqual(frame, frameDiagramBounds([failure, dense, early]));
  for (const box of [early, dense, failure]) {
    assert.ok(box.x >= frame.x + 30 && box.y >= frame.y + 30);
    assert.ok(box.x + box.width <= frame.x + frame.width - 30);
    assert.ok(box.y + box.height <= frame.y + frame.height - 30);
  }
});

test('retains room around sparse scenes and has a fallback for empty layouts', () => {
  assert.deepEqual(frameDiagramBounds([]), bounds(0, 0, 1000, 500));
  const frame = frameDiagramBounds([bounds(30, 60, 28, 36)]);
  assert.ok(frame.width >= 460 && frame.height >= 240);
  assert.equal(frame.x + frame.width / 2, 44);
  assert.equal(frame.y + frame.height / 2, 78);
});

test('measures normal and failure states once per lesson and reuses the same frame', () => {
  let shown;
  const measuredScenes = [];
  const view = { setAttribute: (name, value) => {
    assert.equal(name, 'viewBox');
    shown = value;
  } };
  const lesson = { id: 'a', steps: [{}, {}, {}] };
  const viewport = createDiagramViewport(view, (entry, index, failure, load) => {
    const scene = { entry: entry.id, index, failure, load };
    measuredScenes.push(scene);
    return scene;
  }, scenes => {
    assert.equal(scenes.length, 6);
    return [bounds(0, 0, 900, 460)];
  });

  viewport.apply(lesson);
  const first = shown;
  viewport.apply(lesson);
  assert.equal(shown, first);
  assert.equal(measuredScenes.length, 6);
  assert.ok(measuredScenes.some(scene => scene.failure && scene.index === 2));
  assert.ok(measuredScenes.every(scene => scene.load === 5));
  viewport.apply({ ...lesson, id: 'b' });
  assert.equal(measuredScenes.length, 12);
});
