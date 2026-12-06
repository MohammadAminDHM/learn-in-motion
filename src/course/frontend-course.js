const isFrontendCourse = new URLSearchParams(location.search).get('course') === 'frontend';
if (isFrontendCourse) {
  const colors = ['#4b8ec2', '#d4824f', '#4ea67e', '#9a6dc4', '#c99b49'];
  curriculum.splice(0, curriculum.length, ...frontendKnowledge.chapters.map((chapter, index) => ({
    name: chapter,
    color: colors[index % colors.length],
    lessons: frontendKnowledge.topics.filter(topic => topic.chapter === chapter).map(topic => ({
      title: topic.title,
      summary: topic.summary,
      points: topic.points,
      example: topic.example,
      failure: frontendScenes[topic.topic_id].failure,
      decision: topic.next_step_action,
      level: topic.level,
      frontendTopic: topic
    }))
  })));
  const failureTargets = [1, 3, 2, 1, 1, 2, 2, 1, 3, 0, 2, 3, 3, 3, 4];
  let sceneIndex = 0;
  curriculum.forEach(chapter => chapter.lessons.forEach(lesson => {
    const scene = frontendScenes[lesson.frontendTopic.topic_id];
    sceneProfiles[lesson.title] = [scene.pattern, ...scene.nodes.map(node => `${node.label}:${node.shape}`)];
    sceneFailureTargets[lesson.title] = failureTargets[sceneIndex++];
    componentDescriptions[lesson.title] = Object.fromEntries(scene.nodes.map(node => [
      node.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), node.description
    ]));
  }));
  document.title = 'Frontend Engineering, In Motion';
  document.querySelector('.brand').setAttribute('aria-label', 'Frontend Engineering, In Motion home');
  document.querySelector('.brand > span:last-child').innerHTML = 'frontend<span class="brand-accent">.inMotion</span>';
  document.querySelector('.top-center').textContent = 'FRONTEND ENGINEERING FIELD GUIDE';
  document.querySelector('.workspace').setAttribute('aria-label', 'Illustrative frontend engineering diagram');
  const existingSwitch = document.querySelector('.course-switch');
  if (existingSwitch) existingSwitch.href = 'index.html?course=frontend';
}
