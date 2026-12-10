const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('frontend curriculum covers every source topic in its chapter', () => {
  const courseSwitch = {href: 'index.html?course=backend'};
  const elements = {
    '.brand': {setAttribute(){}},
    '.brand > span:last-child': {innerHTML: ''},
    '.top-center': {textContent: ''},
    '.workspace': {setAttribute(){}},
    '.course-switch': courseSwitch
  };
  const context = vm.createContext({
    URLSearchParams,
    location: {search: '?course=frontend', pathname: '/'},
    document: {querySelector: selector => elements[selector]}
  });
  vm.runInContext('const curriculum = []; const sceneProfiles = {}; const sceneFailureTargets = {}; const componentDescriptions = {};', context);
  vm.runInContext(fs.readFileSync('src/course/frontend-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/frontend-scenes.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/frontend-course.js', 'utf8'), context);

  assert.equal(vm.runInContext('curriculum.length', context), 5);
  assert.equal(vm.runInContext('curriculum.flatMap(x => x.lessons).length === frontendKnowledge.topics.length', context), true);
  assert.equal(vm.runInContext('curriculum.every(c => c.lessons.every(l => l.frontendTopic && sceneProfiles[l.title] && componentDescriptions[l.title] && Number.isInteger(sceneFailureTargets[l.title])))', context), true);
  assert.equal(courseSwitch.href, 'index.html?course=frontend');
  assert.equal(elements['.top-center'].textContent, 'FRONTEND ENGINEERING FIELD GUIDE');
});

test('every frontend lesson has its own explained five-part scene', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync('src/course/frontend-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/frontend-scenes.js', 'utf8'), context);
  const result = vm.runInContext(`frontendKnowledge.topics.map(t => {
    const scene = frontendScenes[t.topic_id];
    return {id: t.topic_id, nodes: scene && scene.nodes, failure: scene && scene.failure};
  })`, context);

  for (const scene of result) {
    assert.ok(scene.nodes, scene.id);
    assert.equal(scene.nodes.length, 5, scene.id);
    assert.ok(scene.nodes.every(node => node.label && node.shape && node.description), scene.id);
    assert.ok(scene.failure, scene.id);
  }
  assert.equal(new Set(result.map(s => s.nodes.map(n => n.label).join('|'))).size, result.length);
});

test('catalog renders frontend alongside backend and platform', () => {
  const root = {innerHTML: ''};
  const context = vm.createContext({
    URLSearchParams,
    location: {search: ''},
    localStorage: {getItem: () => null, setItem(){}},
    document: {
      body: {classList: {add(){}, toggle(){}, contains: () => false}},
      getElementById: id => id === 'catalog' ? root : {addEventListener(){}}
    }
  });
  vm.runInContext('const curriculum = [{name: "Foundations", lessons: [{title: "API Call"}]}];', context);
  vm.runInContext(fs.readFileSync('src/course/platform-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/frontend-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/gpu-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/ui/catalog.js', 'utf8'), context);

  assert.match(root.innerHTML, /04 FIELD GUIDES/);
  assert.match(root.innerHTML, /\?course=frontend/);
  assert.match(root.innerHTML, /Frontend Engineering/);
  assert.match(root.innerHTML, /5 CHAPTERS · 15 LESSONS/);
  assert.match(root.innerHTML, /href="\?course=gpu"/);
  assert.match(root.innerHTML, /GPU Infrastructure/);
  assert.match(root.innerHTML, /6 CHAPTERS · 13 LESSONS/);
});
