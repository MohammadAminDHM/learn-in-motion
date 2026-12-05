// The two courses share the same renderer, but retain separate progress and URLs.
const isPlatformCourse = new URLSearchParams(location.search).get('course') === 'platform';
if (isPlatformCourse) {
  const colors = ['#c9a56b', '#4fa46c', '#8c69c0', '#df8c4e', '#528dc0', '#35a59a'];
  const phases = Object.keys(platformKnowledge.phase_prerequisites);
  curriculum.splice(0, curriculum.length, ...phases.map((phase, index) => ({
    name: phase.replace(/^P\d /, ''),
    color: colors[index],
    lessons: platformKnowledge.topics.filter(topic => topic.phase === phase).map(topic => ({
      title: topic.title,
      summary: topic.explanation,
      points: [topic.explanation, `Prerequisites: ${platformKnowledge.phase_prerequisites[phase].join(', ')}.`, topic.next_step_action],
      example: topic.next_step_action,
      failure: platformScenes[topic.topic_id].failure,
      decision: topic.next_step_action,
      level: topic.level_tags.includes('experienced') ? 'Advanced' : topic.level_tags.includes('beginner') ? 'Beginner' : 'Intermediate',
      platformTopic: topic
    }))
  })));
  const failureTargets = [2, 2, 0, 3, 3, 2, 3, 0, 4, 0, 2, 3, 3, 2, 2, 1, 2, 3, 1];
  const shapesByConcept = {
    'POD':'platform-pod', 'GPU POD':'platform-pod', 'DEPLOYMENT':'platform-deployment',
    'MODEL':'platform-model', 'LLM':'platform-model', 'PREDICTOR':'platform-model',
    'GPU':'platform-chip', 'GPU NODE':'platform-chip',
    'DATASET':'platform-stack', 'DOCUMENTS':'platform-documents', 'FEATURES':'platform-stack', 'EMBEDDINGS':'platform-embeddings',
    'CONTEXT':'platform-context',
    'BATCH':'platform-embeddings', 'TRAINING':'platform-deployment', 'TRAIN':'platform-deployment',
    'TRAIN RUN':'platform-deployment', 'TRAIN JOB':'platform-deployment',
    'PROMPTS':'platform-prompts', 'VLLM':'platform-model-server', 'TOKENS':'platform-tokens',
    'DVC ADD':'platform-ingest', 'GIT':'platform-repository',
    'ARTIFACT':'platform-artifact', 'IMAGE':'platform-artifact', 'BENTO':'platform-artifact'
  };
  // Platform objects are unmarked physical forms; labels remain separate badges.
  const platformShapeFallbacks = {
    card: 'platform-sheet', cube: 'platform-runtime', cylinder: 'platform-vessel',
    shield: 'platform-gateway', queue: 'platform-queue', browser: 'platform-console',
    cloud: 'cloud'
  };
  let sceneIndex = 0;
  curriculum.forEach(phase => phase.lessons.forEach(lesson => {
    const scene = platformScenes[lesson.platformTopic.topic_id];
    sceneProfiles[lesson.title] = [scene.pattern, ...scene.nodes.map(node => `${node.label}:${shapesByConcept[node.label] || platformShapeFallbacks[node.shape] || node.shape}`)];
    sceneFailureTargets[lesson.title] = failureTargets[sceneIndex++];
    componentDescriptions[lesson.title] = Object.fromEntries(scene.nodes.map(node => [
      node.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), node.description
    ]));
  }));
  document.title = 'Platform Engineering, In Motion';
  document.querySelector('.brand').setAttribute('aria-label', 'Platform Engineering, In Motion home');
  document.querySelector('.brand > span:last-child').innerHTML = 'platform<span class="brand-accent">.inMotion</span>';
  document.querySelector('.top-center').textContent = 'AI PLATFORM ENGINEERING FIELD GUIDE';
  document.querySelector('.workspace').setAttribute('aria-label', 'Illustrative platform engineering diagram');
}

const courseSwitch = document.createElement('a');
courseSwitch.className = 'course-switch';
courseSwitch.href = isPlatformCourse ? 'index.html?course=platform' : 'index.html?course=backend';
courseSwitch.textContent = '← Course overview';
document.querySelector('.side-heading').after(courseSwitch);
if (isPlatformCourse) {
  const resources = document.createElement('div');
  resources.className = 'platform-resources';
  resources.innerHTML = '<strong>ORIGINAL RESOURCES</strong><a href="src/course/platform-roadmap.md">Full roadmap</a><a href="src/course/platform-tasks/beginner_first_task.md">Beginner lesson</a><a href="src/course/platform-tasks/beginner_first_task.fa.md">درس فارسی</a><a href="src/course/platform-tasks/beginner_exercise.md">Beginner exercise</a><a href="src/course/platform-tasks/beginner_quiz.json">Beginner quiz</a><a href="src/course/platform-tasks/intermediate_first_task.md">Intermediate lesson</a><a href="src/course/platform-tasks/intermediate_exercise.md">Intermediate exercise</a><a href="src/course/platform-tasks/intermediate_quiz.json">Intermediate quiz</a><a href="src/course/platform-tasks/experienced_first_task.md">Advanced lesson</a><a href="src/course/platform-tasks/experienced_exercise.md">Advanced exercise</a><a href="src/course/platform-tasks/experienced_quiz.json">Advanced quiz</a>';
  courseSwitch.after(resources);
}
