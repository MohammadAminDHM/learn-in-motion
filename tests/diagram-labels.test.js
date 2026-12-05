const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chooseDiagramBadge, limitDiagramMove } = require('../src/diagram/diagram-labels.js');

const box = (x, y, width, height) => ({ x, y, width, height });
const frame = box(0, 0, 600, 400);

test('keeps a clear badge in its authored place and relocates it if a neighbor or route blocks it', () => {
  const owner = box(160, 110, 80, 70);
  const preferred = box(165, 150, 70, 23);
  assert.deepEqual(chooseDiagramBadge({ preferred, owner, frame, obstacles: [], crossesRoute: () => false }), preferred);

  const obstacle = box(150, 145, 100, 40);
  const placed = chooseDiagramBadge({ preferred, owner, frame, obstacles: [obstacle],
    crossesRoute: label => label.x + label.width < owner.x || label.x > owner.x + owner.width });
  assert.ok(placed.y + placed.height < owner.y || placed.y > obstacle.y + obstacle.height);
  assert.ok(placed.x >= frame.x && placed.x + placed.width <= frame.width);
});

test('keeps the badge in frame even when other labels occupy its preferred side', () => {
  const owner = box(65, 8, 75, 44);
  const preferred = box(65, -9, 90, 25);
  const placed = chooseDiagramBadge({ preferred, owner, frame, obstacles: [box(50, 52, 125, 34)],
    crossesRoute: () => false });
  assert.ok(placed.x >= 6 && placed.y >= 6);
  assert.ok(placed.x + placed.width <= frame.width - 6);
});

test('prevents a drag into another icon but lets an authored overlap become smaller', () => {
  const icon = box(20, 45, 50, 45);
  const neighbor = box(100, 45, 50, 45);
  assert.deepEqual(limitDiagramMove(icon, { x: 0, y: 0 }, { x: 65, y: 0 }, [neighbor]), { x: 0, y: 0 });
  assert.deepEqual(limitDiagramMove(icon, { x: 65, y: 0 }, { x: 52, y: 0 }, [neighbor]), { x: 52, y: 0 });
  assert.deepEqual(limitDiagramMove(icon, { x: 0, y: 0 }, { x: 28, y: -65 }, [neighbor]), { x: 28, y: -65 });
});
