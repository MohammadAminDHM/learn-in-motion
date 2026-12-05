function translateDiagramBox(box, offset) {
  return { ...box, x: box.x + offset.x, y: box.y + offset.y };
}

function diagramBoxOverlap(a, b, gap = 0) {
  const width = Math.min(a.x + a.width, b.x + b.width + gap) - Math.max(a.x, b.x - gap);
  const height = Math.min(a.y + a.height, b.y + b.height + gap) - Math.max(a.y, b.y - gap);
  return Math.max(0, width) * Math.max(0, height);
}

function limitDiagramMove(art, current, desired, obstacles) {
  const original = translateDiagramBox(art, current);
  const candidates = [desired, { x: desired.x, y: current.y }, { x: current.x, y: desired.y }];
  return candidates.find(offset => {
    const target = translateDiagramBox(art, offset);
    return obstacles.every(box => diagramBoxOverlap(target, box, 5) <= diagramBoxOverlap(original, box, 5));
  }) ?? current;
}

function chooseDiagramBadge({ preferred, owner, frame, obstacles, crossesRoute }) {
  const { width, height } = preferred;
  const gap = 10;
  const centerX = owner.x + (owner.width - width) / 2;
  const centerY = owner.y + (owner.height - height) / 2;
  const left = owner.x - width - gap;
  const right = owner.x + owner.width + gap;
  const top = owner.y - height - gap;
  const bottom = owner.y + owner.height + gap;
  const positions = [
    [preferred.x, preferred.y],
    [centerX, bottom], [centerX, top], [right, centerY], [left, centerY],
    [owner.x - width / 2, bottom], [owner.x + owner.width - width / 2, bottom],
    [owner.x - width / 2, top], [owner.x + owner.width - width / 2, top],
    [right, bottom], [left, bottom], [right, top], [left, top]
  ];
  let best;
  let lowestPenalty = Infinity;
  for (const [index, [x, y]] of positions.entries()) {
    const badge = {
      x: Math.max(frame.x + 6, Math.min(frame.x + frame.width - width - 6, x)),
      y: Math.max(frame.y + 6, Math.min(frame.y + frame.height - height - 6, y)),
      width, height
    };
    const overlap = obstacles.reduce((total, box) => total + diagramBoxOverlap(badge, box, 5), 0);
    const coversOwner = index ? diagramBoxOverlap(badge, owner, 3) : 0;
    const routePenalty = crossesRoute(badge) ? 180 : 0;
    const penalty = 3 * (overlap + coversOwner) + routePenalty;
    const preference = Math.hypot(badge.x - preferred.x, badge.y - preferred.y) / 1000;
    const score = penalty + preference;
    if (score === 0) return badge;
    if (score < lowestPenalty) {
      best = badge;
      lowestPenalty = score;
    }
  }
  return best;
}

function diagramBadgeLeader(owner, badge) {
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const nearest = (box, other) => ({
    x: clamp(other.x + other.width / 2, box.x, box.x + box.width),
    y: clamp(other.y + other.height / 2, box.y, box.y + box.height)
  });
  return { from: nearest(owner, badge), to: nearest(badge, owner) };
}

if (typeof module !== 'undefined') module.exports = { chooseDiagramBadge, limitDiagramMove };
