const platformPhases = Object.keys(platformKnowledge.phase_prerequisites).map(phase => ({
  name: phase.replace(/^P\d /, ''),
  lessons: platformKnowledge.topics.filter(topic => topic.phase === phase)
}));
const frontendChapters = frontendKnowledge.chapters.map(chapter => ({
  name: chapter,
  lessons: frontendKnowledge.topics.filter(topic => topic.chapter === chapter)
}));
const gpuChapters = gpuKnowledge.chapters.map(chapter => ({
  name: chapter,
  lessons: gpuKnowledge.topics.filter(topic => topic.chapter === chapter)
}));
const courses = {
  backend: {
    name: 'Backend Engineering',
    eyebrow: 'SYSTEMS · FROM FIRST PRINCIPLES',
    summary: 'Follow a request from the first connection to the systems behind it. Build an intuition for the architecture, tradeoffs, and failures of modern backends.',
    chapters: curriculum,
    storage: 'backend-completed-v3',
    accent: 'backend'
  },
  platform: {
    name: 'Platform Engineering',
    eyebrow: 'AI INFRASTRUCTURE · MLOPS · LLMOPS',
    summary: 'Move from infrastructure fundamentals to AI platforms: data and model workflows, Kubernetes, LLM serving, GPUs, and hands-on portfolio projects.',
    chapters: platformPhases,
    storage: 'platform-completed-v1',
    accent: 'platform'
  },
  frontend: {
    name: 'Frontend Engineering',
    eyebrow: 'FUNDAMENTALS · 0 TO 100',
    summary: 'Go from zero to production frontend in 5 clear steps: HTML & accessibility, CSS layouts, browser rendering, JavaScript & DOM state, and real-world performance.',
    chapters: frontendChapters,
    storage: 'frontend-completed-v1',
    accent: 'frontend'
  },
  gpu: {
    name: 'GPU Infrastructure',
    eyebrow: 'ACCELERATORS · SCHEDULING · RECOVERY',
    summary: 'Build a mental model of NVIDIA GPU architecture, compute execution, memory, compatibility, and performance limits.',
    chapters: gpuChapters,
    storage: 'gpu-completed-v1',
    accent: 'gpu'
  }
};

function progressFor(course) {
  let completed;
  try {
    const stored = JSON.parse(localStorage.getItem(course.storage) || '[]');
    completed = new Set(Array.isArray(stored) ? stored : []);
  } catch {
    completed = new Set();
  }
  const prefix = course.accent === 'backend' ? '' : `${course.accent}-`;
  const total = course.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  const done = course.chapters.reduce((sum, chapter, ci) => sum + chapter.lessons.filter((_, li) =>
    completed.has(`${prefix}${ci}-${li}`)).length, 0);
  return {done, total, percent: total ? Math.round(done / total * 100) : 0};
}

function courseCard(key, course, index) {
  const p = progressFor(course);
  return `<a class="catalog-card ${course.accent}" href="?course=${key}">
    <span class="card-number">${String(index + 1).padStart(2, '0')} / FIELD GUIDE</span>
    <span class="course-art" aria-hidden="true"><span>⬡</span><span>◇</span><span>▧</span></span>
    <span class="card-kicker">${course.eyebrow}</span><h2>${course.name}</h2>
    <p>${course.summary}</p><span class="card-meta">${course.chapters.length} CHAPTERS · ${p.total} LESSONS</span>
    <span class="card-bottom">${p.done ? `${p.percent}% COMPLETE` : 'EXPLORE COURSE'} <span aria-hidden="true">↗</span></span>
  </a>`;
}

function renderCatalog() {
  const root = document.getElementById('catalog');
  const key = new URLSearchParams(location.search).get('course');
  const course = Object.hasOwn(courses, key) ? courses[key] : null;
  if (!course) {
    const entries = Object.entries(courses);
    root.innerHTML = `<div class="catalog-intro"><span class="catalog-kicker">THE LEARNING LIBRARY / 01</span><h1>Learn how systems <em>move.</em></h1><p>Choose a field guide, explore the ideas, and build your understanding one step at a time.</p></div>
      <div class="catalog-section"><span>YOUR COURSES</span><span>${String(entries.length).padStart(2, '0')} FIELD GUIDES</span></div>
      <div class="catalog-grid">${entries.map(([id, item], index) => courseCard(id, item, index)).join('')}</div>`;
    return;
  }
  const p = progressFor(course);
  const lessonUrl = `course.html${key === 'backend' ? '' : `?course=${key}`}`;
  document.title = `${course.name} · In Motion`;
  root.innerHTML = `<a class="back-link" href="index.html">← All courses</a>
    <div class="profile-hero ${course.accent}"><div><span class="catalog-kicker">${course.eyebrow}</span><h1>${course.name}<br><em>in motion.</em></h1><p>${course.summary}</p><a class="start-course" href="${lessonUrl}">${p.done ? 'Open lessons' : 'Start learning'} <span>→</span></a></div><div class="profile-art" aria-hidden="true"><span>⬡</span><span>◇</span><span>▧</span></div></div>
    <div class="profile-stats"><div><span>CURRICULUM</span><strong>${course.chapters.length} chapters · ${p.total} lessons</strong></div><div><span>YOUR PROGRESS</span><strong>${p.done} / ${p.total} lessons · ${p.percent}%</strong><div class="progress-track"><span style="width:${p.percent}%"></span></div></div></div>
    <div class="catalog-section"><span>COURSE CURRICULUM</span><span>${course.chapters.length} CHAPTERS</span></div>
    <div class="chapter-list">${course.chapters.map((chapter, i) => `<a class="chapter-row" href="${lessonUrl}#/${i + 1}/1/1"><span class="chapter-index">${String(i + 1).padStart(2, '0')}</span><span class="chapter-icon">▣</span><span class="chapter-name">${chapter.name}</span><span class="chapter-count">${chapter.lessons.length} lessons</span><span aria-hidden="true">↗</span></a>`).join('')}</div>`;
}

if (localStorage.getItem('backend-theme') === 'dark') document.body.classList.add('dark');
document.getElementById('theme').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('backend-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});
renderCatalog();
