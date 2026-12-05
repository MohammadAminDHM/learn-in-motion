const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('every platform lesson has its own explained five-part scene', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync('src/course/platform-data.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/course/platform-scenes.js', 'utf8'), context);
  const result = vm.runInContext(`platformKnowledge.topics.map(t => {
    const scene = platformScenes[t.topic_id];
    return {id:t.topic_id, nodes:scene && scene.nodes, failure:scene && scene.failure};
  })`, context);
  for (const scene of result) {
    assert.ok(scene.nodes, scene.id);
    assert.equal(scene.nodes.length, 5, scene.id);
    assert.ok(scene.nodes.every(node => node.label && node.shape && node.description), scene.id);
    assert.ok(scene.failure, scene.id);
  }
  assert.equal(new Set(result.map(s => s.nodes.map(n => n.label).join('|'))).size, result.length);
});
