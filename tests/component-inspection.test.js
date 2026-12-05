const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const context = vm.createContext({});
context.document = { getElementById: () => ({ setAttribute() {} }) };
for (const file of ['../src/course/course.js', '../src/course/expanded.js', '../src/diagram/scene-profiles.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), context);
}
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/diagram/diagram.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/diagram/scene-special.js'), 'utf8'), context);
const describeComponent = (lesson, id) => context.componentDescription(lesson, id);

test('uses the identity of a component rather than its position', () => {
  assert.match(describeComponent('How a Request Travels', 'client'), /request/i);
  assert.match(describeComponent('How a Request Travels', 'db'), /database/i);
  assert.notEqual(describeComponent('How a Request Travels', 'client'), describeComponent('How a Request Travels', 'db'));
});

test('does not reuse descriptions for unknown lessons or components', () => {
  assert.equal(describeComponent('How a Request Travels', 'unknown'), 'No component-specific explanation is available for this lesson yet.');
  assert.equal(describeComponent('toString', 'client'), 'No component-specific explanation is available for this lesson yet.');
});

test('platform scenes use the backend isometric shapes without overlaid glyphs', () => {
  const html = vm.runInContext(`(() => {
    sceneProfiles['Platform sample'] = ['chain', 'ONE:cube', 'TWO:cube', 'THREE:cube', 'FOUR:cube', 'FIVE:cube'];
    return diagramMarkup({title:'Platform sample', platformTopic:{}, category:{color:'#c9a56b'}, categoryIndex:0, steps:Array(6).fill({})}, 0, false, 2).html;
  })()`, context);
  assert.match(html, /class="shape" filter="url\(#nodeShadow\)"/);
  assert.match(html, /Q0 -59 8 -55/);
  assert.doesNotMatch(html, /node-glyph|platform-object/);
});

test('platform-specific volumes have distinct geometry and no overlaid icons', () => {
  const shapes = ['platform-pod', 'platform-model', 'platform-chip', 'platform-stack', 'platform-artifact',
    'platform-deployment', 'platform-documents', 'platform-embeddings'];
  const markup = shapes.map(shape => context.shapeSvg(shape, '#d9e7da'));
  assert.equal(new Set(markup).size, shapes.length);
  for (const svg of markup) {
    assert.match(svg, /Q/);
    assert.doesNotMatch(svg, /<text|node-glyph/);
  }
});

test('embedding form is not cylindrical and context is an unmarked volume', () => {
  const embedding = context.shapeSvg('platform-embeddings', '#d9e7da');
  const contextShape = context.shapeSvg('platform-context', '#d9e7da');
  assert.doesNotMatch(embedding, /<ellipse/);
  assert.notEqual(contextShape, context.shapeSvg('platform-documents', '#d9e7da'));
  assert.doesNotMatch(contextShape, /<text|node-glyph/);
});

test('platform queue and runtime use distinct unmarked dimensional forms', () => {
  const queue = context.shapeSvg('platform-queue', '#d9e7da');
  const runtime = context.shapeSvg('platform-runtime', '#d9e7da');
  assert.notEqual(queue, runtime);
  assert.notEqual(runtime, context.shapeSvg('platform-pod', '#d9e7da'));
  assert.doesNotMatch(queue + runtime, /<text|node-glyph/);
});

test('dedicated vLLM and versioning volumes are distinct and unmarked', () => {
  const shapes = ['platform-prompts', 'platform-model-server', 'platform-tokens', 'platform-ingest', 'platform-repository'];
  const markup = shapes.map(shape => context.shapeSvg(shape, '#d9e7da'));
  assert.equal(new Set(markup).size, shapes.length);
  for (const svg of markup) {
    assert.match(svg, /<path/);
    assert.doesNotMatch(svg, /<text|node-glyph/);
  }
});

test('every lesson and inspectable component has an explanation', () => {
  const missing = vm.runInContext(`curriculum.flatMap((category, categoryIndex) => category.lessons.flatMap(lesson => {
    const special = lesson.title === 'Back-of-the-Envelope Math' ? ['users','app','cache','cdn'] :
      lesson.title === 'CI/CD & Deployments' ? ['laptop','ci','production','users'] : null;
    const nodes = special || (sceneProfileLayout(lesson) || diagramLayouts[categoryIndex]).nodes.map(node => node[0]);
    return nodes.filter(id => componentDescription(lesson.title, id).includes('No component-specific explanation')).map(id => lesson.title + ': ' + id);
  }))`, context);
  assert.deepEqual(Array.from(missing), []);
});

test('all actually rendered inspect targets are covered across steps and failure modes', () => {
  const missing = vm.runInContext(`curriculum.flatMap((category, categoryIndex) => category.lessons.flatMap(lesson => {
    const sceneLesson = {...lesson, category, categoryIndex, steps: Array(8).fill({})};
    const results = [];
    for (let step = 0; step < 8; step++) for (const failure of [false, true]) {
      const html = diagramMarkup(sceneLesson, step, failure, 2).html;
      for (const match of html.matchAll(/data-inspect="([^"]+)"/g)) {
        if (componentDescription(lesson.title, match[1]).includes('No component-specific explanation')) results.push(lesson.title + ': ' + match[1]);
      }
    }
    return results;
  }))`, context);
  assert.deepEqual(Array.from(missing), []);
});
