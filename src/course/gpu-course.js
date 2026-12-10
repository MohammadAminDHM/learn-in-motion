const isGpuCourse = new URLSearchParams(location.search).get('course') === 'gpu';
if (isGpuCourse) {
  curriculum.splice(0, curriculum.length, ...gpuKnowledge.chapters.map((name, chapterIndex) => ({
    name,
    color: ['#568c9e', '#5d87a8', '#8c72ae', '#4e9b88', '#c88b50', '#bd6b68'][chapterIndex],
    lessons: gpuKnowledge.topics.filter(topic => topic.chapter === name).map(topic => ({...topic}))
  })));
  curriculum.forEach(chapter => chapter.lessons.forEach(lesson => {
    const scene = gpuScenes[lesson.title];
    sceneProfiles[lesson.title] = [scene.pattern, ...scene.nodes.map(([label, shape]) => `${label}:${shape}`)];
    sceneFailureTargets[lesson.title] = scene.failureTarget;
    componentDescriptions[lesson.title] = Object.fromEntries(scene.nodes.map(([label, , description]) => [
      label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), description
    ]));
  }));
  document.title = 'GPU Infrastructure, In Motion';
  document.querySelector('.brand').setAttribute('aria-label', 'GPU Infrastructure, In Motion home');
  document.querySelector('.brand > span:last-child').innerHTML = 'gpu<span class="brand-accent">.inMotion</span>';
  document.querySelector('.top-center').textContent = 'GPU INFRASTRUCTURE FIELD GUIDE';
  document.querySelector('.workspace').setAttribute('aria-label', 'Illustrative GPU infrastructure diagram');
  const existingSwitch = document.querySelector('.course-switch');
  if (existingSwitch) existingSwitch.href = 'index.html?course=gpu';
}
