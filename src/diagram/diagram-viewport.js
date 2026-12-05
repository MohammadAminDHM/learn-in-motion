function frameDiagramBounds(boxes) {
  const visible = boxes.filter(box => box.width > 0 || box.height > 0);
  if (!visible.length) return { x: 0, y: 0, width: 1000, height: 500 };

  const left = Math.min(...visible.map(box => box.x));
  const right = Math.max(...visible.map(box => box.x + box.width));
  const top = Math.min(...visible.map(box => box.y));
  const bottom = Math.max(...visible.map(box => box.y + box.height));
  // SVG bounds omit strokes, arrowheads, and shadows. Route bends also need room.
  const padding = 34;
  const width = Math.ceil(Math.max(460, right - left + padding * 2));
  const height = Math.ceil(Math.max(240, bottom - top + padding * 2));
  return {
    x: Math.floor((left + right - width) / 2),
    y: Math.floor((top + bottom - height) / 2),
    width,
    height
  };
}

function measureDiagramScenes(scenes, svg) {
  const probe = svg.ownerDocument.createElementNS(svg.namespaceURI, 'g');
  probe.setAttribute('class', 'diagram-frame-probe');
  probe.setAttribute('visibility', 'hidden');
  probe.setAttribute('aria-hidden', 'true');
  svg.append(probe);
  try {
    return scenes.map(scene => {
      probe.innerHTML = scene.html;
      // The background and particles have no bearing on the layout bounds.
      for (const node of probe.querySelectorAll('defs, [data-frame-ignore], .flow-packet, animateTransform')) {
        node.remove();
      }
      const { x, y, width, height } = probe.getBBox();
      return { x, y, width, height };
    });
  } finally {
    probe.remove();
  }
}

function createDiagramViewport(svg, renderScene, measure = measureDiagramScenes) {
  const lessonFrames = new Map();
  let shownFrame;
  return {
    apply(lesson) {
      if (!lessonFrames.has(lesson.id)) {
        const scenes = lesson.steps.flatMap((_, step) => [
          renderScene(lesson, step, false, 5),
          renderScene(lesson, step, true, 5)
        ]);
        const { x, y, width, height } = frameDiagramBounds(measure(scenes, svg));
        lessonFrames.set(lesson.id, [x, y, width, height].join(' '));
      }
      const frame = lessonFrames.get(lesson.id);
      if (frame === shownFrame) return;
      svg.setAttribute('viewBox', frame);
      shownFrame = frame;
    }
  };
}

if (typeof module !== 'undefined') module.exports = { createDiagramViewport, frameDiagramBounds };
