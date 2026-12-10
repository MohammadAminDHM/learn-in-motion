const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('platform curriculum covers every source topic in its original phase', () => {
  const elements = {
    '.brand': {setAttribute(){}, querySelector(){return {innerHTML: ''}}},
    '.brand > span:last-child': {innerHTML: ''},
    '.top-center': {textContent: ''},
    '.workspace': {setAttribute(){}},
    '.side-heading': {after(){}}
  };
  const context = vm.createContext({
    URLSearchParams, location: {search: '?course=platform', pathname: '/'},
    document: {querySelector: selector => elements[selector], createElement: () => ({after(){}, setAttribute(){}})}
  });
  vm.runInContext('const curriculum = []; const sceneProfiles = {}; const sceneFailureTargets = {}; const componentDescriptions = {};', context);
  vm.runInContext(fs.readFileSync('src/course/platform-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/platform-scenes.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/platform-course.js', 'utf8'), context);
  assert.equal(vm.runInContext('curriculum.length', context), 6);
  assert.equal(vm.runInContext('curriculum.flatMap(x => x.lessons).length === platformKnowledge.topics.length', context), true);
  assert.equal(vm.runInContext('curriculum.every(c => c.lessons.every(l => l.platformTopic && sceneProfiles[l.title]))', context), true);
  for (const [id, expected] of [
    ['p4-llmops-vllm', ['platform-prompts', 'platform-model-server', 'platform-embeddings', 'platform-chip', 'platform-tokens']],
    ['p2-mlops-dvc', ['platform-stack', 'platform-ingest', 'platform-repository', 'cloud', 'platform-gateway']]
  ]) {
    const actual = vm.runInContext(`(() => {
      const lesson = curriculum.flatMap(c => c.lessons).find(l => l.platformTopic.topic_id === ${JSON.stringify(id)});
      return sceneProfiles[lesson.title].slice(1).map(item => item.split(':')[1]);
    })()`, context);
    assert.deepEqual(Array.from(actual), expected, id);
  }
  for (const [topicId, first, second] of [
    ['p0-bridge-pod-deployment-service', 'DEPLOYMENT', 'POD'],
    ['p4-llmops-rag', 'DOCUMENTS', 'EMBEDDINGS'],
    ['p4-llmops-rag', 'DOCUMENTS', 'CONTEXT'],
    ['p4-llmops-vllm', 'PROMPTS', 'BATCH'],
    ['p1-ml-literacy-vocabulary', 'TRAINING', 'INFERENCE']
  ]) {
    const shapes = vm.runInContext(`(() => {
      const lesson = curriculum.flatMap(c => c.lessons).find(l => l.platformTopic.topic_id === ${JSON.stringify(topicId)});
      const profile = sceneProfiles[lesson.title];
      return [${JSON.stringify(first)}, ${JSON.stringify(second)}].map(label => profile.find(item => item.startsWith(label + ':')).split(':')[1]);
    })()`, context);
    assert.notEqual(shapes[0], shapes[1], `${first} and ${second} need distinct silhouettes`);
  }
});

test('GPU Infrastructure credits MohammadAminDHM as its GitHub contributor', () => {
  const source = fs.readFileSync('src/course/platform-course.js', 'utf8');
  assert.match(source, /gpu:\s*\['MohammadAminDHM'\]/);
});
