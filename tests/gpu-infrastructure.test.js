const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('GPU Infrastructure is an independent course with its own curriculum and scene', () => {
  const elements = {
    '.brand': {setAttribute(name, value){this[name] = value;}},
    '.brand > span:last-child': {innerHTML: ''},
    '.top-center': {textContent: ''},
    '.workspace': {setAttribute(){}},
    '.side-heading': {after(){}}
  };
  const context = vm.createContext({
    URLSearchParams, location: {search: '?course=gpu'}, document: {
      querySelector: selector => elements[selector],
      createElement: () => ({after(){}, setAttribute(){}})
    }
  });
  vm.runInContext('const curriculum = [];', context);
  for (const file of [
    'src/diagram/scene-profiles.js',
    'src/diagram/diagram.js',
    'src/course/gpu-data.js',
    'src/course/gpu-scenes.js',
    'src/course/lesson-beats.js',
    'src/course/gpu-course.js'
  ]) vm.runInContext(fs.readFileSync(file, 'utf8'), context);

  assert.deepEqual(
    Array.from(vm.runInContext('curriculum.map(chapter => chapter.name)', context)),
    ['GPU Architectures: Ampere, Ada, Hopper & Blackwell', 'CUDA Cores & Tensor Cores', 'SMs, Warps & Threads', 'GPU Memory Hierarchy', 'Compute Capability', 'Memory Bandwidth & Compute Throughput']
  );
  assert.equal(vm.runInContext('curriculum.length', context), 6);
  assert.equal(vm.runInContext('curriculum.every(chapter => chapter.lessons.length >= 2)', context), true);
  assert.equal(vm.runInContext('curriculum.flatMap(chapter => chapter.lessons).length', context), 13);
  assert.equal(vm.runInContext('curriculum.every(chapter => chapter.lessons.every(lesson => { const scene=gpuScenes[lesson.title], layout=sceneProfileLayout(lesson), count=lesson.title==="Inference Runtimes & GPU APIs"?8:5; return scene && scene.nodes.length===count && scene.failureTarget>=0 && scene.failureTarget<count && scene.nodes.every(([label,,description]) => label && description) && layout.nodes.length===count && layout.edges.length>=4 }))', context), true);
  assert.equal(vm.runInContext('gpuKnowledge.topics.every(lesson => gpuLessonStepData(lesson).length === 8)', context), true);
  assert.equal(vm.runInContext('curriculum.flatMap(chapter => chapter.lessons).every(lesson => sceneProfiles[lesson.title]?.length === (lesson.title==="Inference Runtimes & GPU APIs"?9:6) && Object.keys(componentDescriptions[lesson.title]).length === (lesson.title==="Inference Runtimes & GPU APIs"?8:5))', context), true);
  assert.equal(vm.runInContext('new Set(curriculum.flatMap(chapter => chapter.lessons.map(lesson => gpuScenes[lesson.title].pattern))).size', context), 13);
  assert.equal(vm.runInContext('curriculum.flatMap(chapter => chapter.lessons).every(lesson => gpuScenes[lesson.title].nodes.every(([, shape]) => shape.startsWith("gpu-") && gpuShapeSvg(shape, "#568c9e")))', context), true);
  assert.equal(vm.runInContext('new Set(curriculum.flatMap(chapter => chapter.lessons.map(lesson => sceneProfileLayout(lesson).nodes.map(node => `${node[1]},${node[2]}`).join("|")))).size', context), 13);
  assert.equal(vm.runInContext('Boolean(gpuKnowledge.prerequisites)', context), true);
  assert.equal(vm.runInContext('gpuKnowledge.topics.every(lesson => gpuKnowledge.learningObjectives[lesson.title]?.length >= 2)', context), true);
  assert.equal(vm.runInContext('gpuKnowledge.chapters.every(chapter => gpuKnowledge.glossary[chapter]?.length >= 2 && gpuKnowledge.sources[chapter]?.length >= 1)', context), true);
  assert.equal(vm.runInContext('gpuKnowledge.topics.every(lesson => lesson.quiz && lesson.quiz.options.length >= 3 && Number.isInteger(lesson.quiz.answer) && lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length)', context), true);
  const answerPositions = vm.runInContext(`gpuKnowledge.topics.map((lesson, index) => {
    let state = (index + 1) * 2654435761;
    const random = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
    return gpuQuizPresentation(lesson.quiz, random).answer;
  })`, context);
  assert.ok(new Set(Array.from(answerPositions)).size >= 3, 'correct answers should not occupy one predictable option position');
  assert.equal(vm.runInContext(`['Compute-Bound vs Memory-Bound Workloads', 'Roofline: Bandwidth & Compute Ceilings'].every(title => {
    const lesson = gpuKnowledge.topics.find(item => item.title === title);
    return /\\d/.test(lesson.quiz.question) && lesson.quiz.options.some(option => /TFLOP\\/s/.test(option));
  })`, context), true);
  const runtimeLesson = vm.runInContext(`gpuKnowledge.topics.find(lesson => lesson.title === 'Inference Runtimes & GPU APIs')`, context);
  assert.match(runtimeLesson.summary, /serving frameworks|inference runtimes/i);
  assert.match(runtimeLesson.points.join(' '), /OpenVINO/i);
  assert.match(runtimeLesson.points.join(' '), /Vulkan/i);
  for (const name of ['vLLM', 'SGLang', 'TensorRT-LLM', 'ExLlama V3', 'Metal']) {
    assert.match(`${runtimeLesson.summary} ${runtimeLesson.points.join(' ')} ${runtimeLesson.insight}`, new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  }
  assert.match(runtimeLesson.points.join(' '), /serving framework|serving engine/i);
  assert.match(runtimeLesson.points.join(' '), /Apple.{0,80}graphics and compute API/i);
  assert.match(runtimeLesson.failure, /not interchangeable|support varies/i);
  assert.match(runtimeLesson.quiz.question, /Metal/i);
  assert.ok(vm.runInContext(`[
    'https://docs.vllm.ai/en/latest/',
    'https://docs.sglang.io/',
    'https://nvidia.github.io/TensorRT-LLM/',
    'https://github.com/turboderp-org/exllamav3',
    'https://developer.apple.com/metal/'
  ].every(url => gpuKnowledge.sources['Compute Capability'].some(source => source.url === url))`, context));
  assert.ok(vm.runInContext(`gpuKnowledge.sources['Compute Capability'].some(source => source.url === 'https://docs.ollama.com/gpu') && gpuKnowledge.sources['Compute Capability'].some(source => source.url === 'https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md')`, context));
  assert.equal(vm.runInContext(`(() => {
    const lesson = curriculum[4].lessons.find(item => item.title === 'Inference Runtimes & GPU APIs');
    const layout = sceneProfileLayout(lesson);
    return layout.edges.map(([from,to]) => [layout.nodes.findIndex(n=>n[0]===from),layout.nodes.findIndex(n=>n[0]===to)]);
  })().map(edge=>edge.join('>')).join(',')`, context), '0>4,1>4,2>4,3>4,4>5,4>6,5>7,6>7');
  const ecosystemMarkup = vm.runInContext(`(() => {
    const lesson = curriculum[4].lessons.find(item => item.title === 'Inference Runtimes & GPU APIs');
    return diagramMarkup({...lesson, category: curriculum[4], categoryIndex: 4, steps: gpuLessonStepData(lesson)}, 7, false, 2).html;
  })()`, context);
  for (const label of ['vLLM / SGLANG', 'TENSORRT-LLM', 'OLLAMA / LLAMA.CPP', 'EXLLAMA V3', 'CUDA / ROCm / VULKAN', 'METAL API · OPENVINO · CPU']) {
    assert.ok(ecosystemMarkup.includes(label), `ecosystem diagram should show ${label}`);
  }
  assert.equal(vm.runInContext('gpuKnowledge.topics.every(lesson => { const steps=gpuLessonStepData(lesson); return steps.length===8 && steps.slice(1,4).every((step,i) => step.body===lesson.points[i] && step.title.length>0) && steps[4].body===lesson.example && steps[5].body===lesson.failure && steps[6].body===lesson.decision && steps[7].quiz===true && steps[7].body===lesson.quiz.question })', context), true);
  const rooflineMarkup = vm.runInContext(`(() => {
    const lesson = curriculum[5].lessons.find(item => item.title === 'Roofline: Bandwidth & Compute Ceilings');
    return diagramMarkup({...lesson, category: curriculum[5], categoryIndex: 5, steps: gpuLessonStepData(lesson)}, 7, false, 2).html;
  })()`, context);
  assert.ok(rooflineMarkup.includes('Performance (TFLOP/s)'));
  assert.ok(rooflineMarkup.includes('Arithmetic intensity (FLOP/byte)'));
  assert.match(rooflineMarkup, /data-series="bandwidth-roof"/);
  assert.match(rooflineMarkup, /data-series="compute-roof"/);
  assert.match(rooflineMarkup, /data-series="measured-kernel"/);
  const firstFrameMarkup = vm.runInContext(`(() => {
    const lesson = curriculum[0].lessons[0];
    return diagramMarkup({...lesson, category: curriculum[0], categoryIndex: 0, steps: gpuLessonStepData(lesson)}, 0, false, 2).html;
  })()`, context);
  assert.match(firstFrameMarkup, /class="diagram-node scene-upcoming"/);
  assert.match(firstFrameMarkup, /aria-hidden="true"/);
  assert.equal(vm.runInContext('isGpuCourse', context), true);
  assert.equal(elements['.brand']['aria-label'], 'GPU Infrastructure, In Motion home');

  const catalog = fs.readFileSync('src/ui/catalog.js', 'utf8');
  assert.match(catalog, /gpu:\s*\{/);
  assert.match(catalog, /GPU Infrastructure/);
  assert.match(catalog, /gpu-completed-v1/);
  assert.match(fs.readFileSync('README.md', 'utf8'), /six-chapter, thirteen-lesson course/i);
  assert.match(fs.readFileSync('course.html', 'utf8'), /id="knowledgeCheck"/);
  const app = fs.readFileSync('src/ui/app.js', 'utf8');
  assert.match(app, /quizPassed/);
  assert.match(app, /gpuQuizPresentation/);
  assert.match(app, /current===items\.length-1&&\(!isGpuCourse\|\|quizPassed\)/);
  assert.match(app, /if\(!correct\)return/);
});
