const steps=[
{label:'Send',tag:'START',title:'The client sends a request',body:'A browser or mobile app asks for a resource. The URL identifies what it wants; the HTTP method tells the backend what kind of action to take.',insight:'Every backend journey starts with a contract: method, path, headers, and sometimes a body.',code:'GET /api/orders/42 HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer •••',changes:['Request created','Destination: /api/orders/42'],layer:'CLIENT',elapsed:'0 ms',status:'IN FLIGHT',caption:'The request leaves the client.',from:'client',to:'gateway',path:'M150 270 H310',packet:[24,52],packetText:'GET'},
{label:'Route',tag:'EDGE',title:'The gateway receives it',body:'The API gateway terminates the connection and routes the request to the right service. It may also enforce size limits and rate limits before any application code runs.',insight:'The edge is the front door. It protects the backend and decides where traffic goes.',code:'route /api/orders/* → orders-service\nrate_limit: 100 req / min\nrequest_id: req-7f32',changes:['Route selected','Request ID attached'],layer:'API GATEWAY',elapsed:'14 ms',status:'ROUTING',caption:'The gateway finds the right service.',from:'gateway',to:'server',path:'M410 270 H550',packet:[49,52],packetText:'ROUTE'},
{label:'Verify',tag:'SECURITY',title:'Identity is checked',body:'The service verifies the access token, then checks whether this user is allowed to read this particular order. Authentication and authorization answer different questions.',insight:'“Who are you?” and “Can you do this?” both need an answer before data is returned.',code:'token.valid = true\nuser.id = "usr_218"\ncanRead(order: 42) = true',changes:['Token verified','Read permission granted'],layer:'APPLICATION',elapsed:'21 ms',status:'AUTHORIZED',caption:'The service verifies the caller.',from:'server',to:'server',path:'M550 270 H650',packet:[60,39],packetText:'AUTH'},
{label:'Cache',tag:'SPEED',title:'Try the fast path first',body:'The application checks a cache for a recently computed result. A hit can avoid a database query. This example is a cache miss, so the request continues to storage.',insight:'Caching trades a little freshness and complexity for less work and lower latency.',code:'GET cache:order:42\n→ MISS\ncontinue to database',changes:['Cache checked','Miss: query needed'],layer:'CACHE',elapsed:'24 ms',status:'CACHE MISS',caption:'No cached order. Continue to storage.',from:'server',to:'cache',path:'M600 310 V420',packet:[61,76],packetText:'MISS'},
{label:'Query',tag:'DATA',title:'Read from the database',body:'The application runs a focused query. An index helps the database find order 42 without scanning every row, then it returns the matching record.',insight:'Database work often dominates request time. Query shape and indexes matter.',code:'SELECT id, total, status\nFROM orders\nWHERE id = 42 AND user_id = 218;',changes:['Indexed lookup','One order returned'],layer:'DATABASE',elapsed:'57 ms',status:'DATA FOUND',caption:'The database returns the order.',from:'server',to:'database',path:'M650 270 H820',packet:[79,52],packetText:'ROW'},
{label:'Assemble',tag:'LOGIC',title:'Build the response',body:'The service applies business rules and shapes the database record into a stable API response. Internal fields stay inside; the client gets only what the contract promises.',insight:'A good API separates the internal data model from what clients are allowed to see.',code:'{\n  "id": 42,\n  "total": 86.50,\n  "status": "shipped"\n}',changes:['Business rules applied','JSON response assembled'],layer:'APPLICATION',elapsed:'65 ms',status:'PREPARING',caption:'The service shapes the JSON.',from:'database',to:'server',path:'M820 270 H650',packet:[61,52],packetText:'JSON'},
{label:'Queue',tag:'ASYNC',title:'Move slow work off the path',body:'An optional background job is enqueued for work the client does not need to wait for, such as sending a receipt or updating analytics.',insight:'Queues keep the response fast while reliable workers handle follow-up tasks.',code:'enqueue("order.viewed", {\n  orderId: 42, userId: 218\n})',changes:['Event enqueued','Worker handles it later'],layer:'JOB QUEUE',elapsed:'68 ms',status:'QUEUED',caption:'A follow-up job runs separately.',from:'server',to:'queue',path:'M600 310 V420 H390',packet:[36,76],packetText:'JOB'},
{label:'Return',tag:'RESPONSE',title:'The answer travels back',body:'The server sends a status code, headers, and JSON. The gateway forwards it to the client, which can finally render the order for the user.',insight:'The full request duration includes travel, routing, compute, data access, and the return trip.',code:'HTTP/1.1 200 OK\nContent-Type: application/json\nX-Request-Id: req-7f32',changes:['200 OK returned','Total: 82 ms'],layer:'CLIENT',elapsed:'82 ms',status:'200 OK',caption:'The client receives the answer.',from:'server',to:'client',path:'M550 270 H150',packet:[18,52],packetText:'200'}];
const $=id=>document.getElementById(id);
const diagramLayout = createDiagramLayout($('diagram'), $('arrangeDiagram'), $('resetDiagramLayout'), $('arrangeHelp'), $('arrangeStatus'));
const diagramViewport = createDiagramViewport($('diagram'), diagramMarkup);
const courseMenu = createCourseMenu({
  trigger: $('courseMenu'), panel: $('courseSidebar'), closeButton: $('closeCourseMenu'),
  backdrop: $('courseBackdrop'), search: $('courseSearch'),
  background: [...document.querySelectorAll('.top, .main, .inspector')],
  media: window.matchMedia('(max-width: 900px)')
});
const announceStep=createStepAnnouncer($('stepAnnouncement'));
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const isCustomCourse=isPlatformCourse||isFrontendCourse||isGpuCourse;
const courseIdPrefix=isPlatformCourse?'platform-':isFrontendCourse?'frontend-':isGpuCourse?'gpu-':'';
const courseStorageKey=isPlatformCourse?'platform-completed-v1':isFrontendCourse?'frontend-completed-v1':isGpuCourse?'gpu-completed-v1':'backend-completed-v3';
const allLessons=curriculum.flatMap((category,categoryIndex)=>category.lessons.map((data,lessonIndex)=>({...data,category,categoryIndex,lessonIndex,id:`${courseIdPrefix}${categoryIndex}-${lessonIndex}`})));
let completed=new Set(JSON.parse(localStorage.getItem(courseStorageKey)||'[]')),lessonIndex=0,current=0,paused=false,scenario=false,traffic=2,openCategory=0,searchQuery='',quizPassed=false,gpuQuizPresentations=new Map();
const short=s=>{const words=s.replace(/[.!?].*$/,'').trim().split(/\s+/);return words.length>7?words.slice(0,7).join(' ')+'…':words.join(' ')};
function storyStep(label,tag,title,body,insight,code,caption,i){return {label,tag,title,body,insight,code,caption,changes:[label,insight],layer:tag,status:i===0?'START':i===7?'COMPLETE':'IN MOTION',elapsed:`${i+1} / 8`}}
const mathSteps=[
storyStep('Users','INPUT','Start with real usage','Assume 100,000 daily users. The number matters less than stating the assumption clearly.','Write down the unit and time window.','daily_users = 100_000','People arrive throughout the day.',0),
storyStep('Actions','DEMAND','Count requests per user','If each person makes 20 backend reads per day, that is about 2 million reads daily.','Multiply users by actions per user.','100,000 × 20 = 2,000,000 reads/day','The request stream reaches the app.',1),
storyStep('Average','RATE','Convert days into seconds','Two million reads across 86,400 seconds gives roughly 23 requests per second.','Average traffic is a baseline, not a peak.','2,000,000 / 86,400 ≈ 23 req/s','Average demand is about 23 req/s.',2),
storyStep('Peak','CAPACITY','Allow for a busy hour','A 5× peak multiplier gives roughly 115 requests per second. The traffic control changes the multiplier in the scene.','Plan for bursts and measure actual patterns later.','23 × 5 ≈ 115 peak req/s','Peak demand changes the capacity estimate.',3),
storyStep('Cache','FAST PATH','Reduce repeated work','A cache or CDN can serve suitable repeated content before it reaches application servers.','Cache hit rate changes backend load; it is an assumption to test.','origin_rps = total_rps × (1 - hit_rate)','Some traffic takes a fast path.',4),
storyStep('Servers','COMPUTE','Estimate app capacity','At an illustrative 65 requests per second per server, a 115 req/s peak needs at least two healthy servers before headroom.','Benchmark your own workload and include spare capacity.','ceil(115 / 65) = 2 servers minimum','Spread traffic over healthy servers.',5),
storyStep('Storage','DATA','Estimate annual growth','If each read emits one 1 KB event, two million events per day produce about 730 GB in a year before indexes, replication, and retention.','Include copies, indexes, and retention in the real budget.','2M × 365 × 1 KB ≈ 730 GB/year','Data accumulates over time.',6),
storyStep('Validate','RECAP','Test the assumptions','Load test, observe real request mix, and revise the estimate. The diagram gives an order of magnitude, not a production guarantee.','A useful estimate makes uncertainty visible.','measure → compare → revise','Turn napkin math into a measured plan.',7)];
const deploySteps=[
storyStep('Manual','BEFORE','A manual release','Copying code directly from a laptop to production makes changes hard to repeat and audit.','A repeatable path is safer.','laptop → production over SSH','A manual copy crosses straight into production.',0),
storyStep('Commit','SOURCE','Record the change','A commit gives the release an identifiable source version.','Every deploy should point to a known revision.','git commit → revision id','A version enters the pipeline.',1),
storyStep('Tests','CI','Check each change','CI runs unit, integration, and contract checks on proposed changes.','A passing test suite lowers risk but cannot prove zero defects.','commit → build → test','CI tests the proposed version.',2),
storyStep('Artifact','BUILD','Build once','Create an immutable, versioned artifact and promote the same artifact across environments.','Avoid rebuilding a different binary for production.','build image:api-1.4.2','The artifact moves toward production.',3),
storyStep('Canary','ROLLOUT','Expose a small slice','A canary receives a small fraction of traffic first. Compare error rate and latency with the existing version.','Traffic should increase only while health signals hold.','canary = 10% traffic','A small group sees the new version.',4),
storyStep('Monitor','HEALTH','Watch the release','Health checks, logs, metrics, and traces show whether the new version works under real traffic.','Tie the rollout gate to measurable user impact.','errors < threshold && latency < budget','Release signals guide the next move.',5),
storyStep('Rollback','RECOVERY','Recover from a bad release','If the canary or production health checks fail, route traffic back to the last healthy version.','Practice rollback before an incident.','if unhealthy: restore(previous_version)','A failed release can be reversed.',6),
storyStep('Repeat','RECAP','Make delivery routine','Small changes, automated checks, gradual rollout, and fast recovery make deployments predictable.','Track lead time, deployment frequency, failure rate, and recovery time.','commit → test → artifact → canary → monitor','A release becomes a controlled flow.',7)];
function gpuSteps(l){
 const notes=lessonInsights[l.title]||[];
 const tags=['OVERVIEW','CONCEPT','CONCEPT','CONCEPT','EXAMPLE','FAILURE','DECISION','CHECK'];
 return gpuLessonStepData(l).map((step,i)=>({
  ...step,tag:tags[i],insight:i===0?l.insight:notes[Math.min(i-1,2)]||step.body,
  code:step.quiz?'Choose an answer below.':step.body,
  changes:[i===7?'Knowledge check':i===6?'Decision made':i===5?'Failure examined':i===4?'Example traced':i===0?'Lesson framed':`Concept ${i} introduced`,short(step.body)],
  layer:tags[i],status:i===7?'CHECK':i===5?'DEGRADED':i===6?'READY':i===0?'START':'IN MOTION',
  caption:step.body,elapsed:`${i+1} / 8`
 }));
}
function getSteps(){const l=allLessons[lessonIndex];if(isGpuCourse)return gpuSteps(l);const customTopic=l.platformTopic||l.frontendTopic;if(customTopic){const scene=(l.platformTopic?platformScenes:frontendScenes)[customTopic.topic_id];const items=scene.nodes.map((node,i)=>({label:node.label,tag:'COMPONENT',title:node.label,body:node.description,insight:node.description,code:node.label,caption:node.description,changes:[`${node.label} introduced`,node.description],layer:node.label,status:i===0?'START':'IN MOTION',elapsed:`${i+1} / 6`}));items.push({label:'Practice',tag:'PRACTICE',title:'Put the pieces together',body:customTopic.next_step_action,insight:'Use the diagram to trace the relationships before trying the exercise.',code:customTopic.next_step_action,caption:customTopic.next_step_action,changes:['Full flow visible','Try the exercise'],layer:'PRACTICE',status:'COMPLETE',elapsed:'6 / 6'});return items;}if(l.title==='How a Request Travels')return steps;if(l.title==='Back-of-the-Envelope Math')return mathSteps;if(l.title==='CI/CD & Deployments')return deploySteps;const [a,b,c]=l.points;const cast=sceneProfiles[l.title]?.slice(1).map(x=>x.split(':')[0])||[];const beats=lessonBeats[l.title];const labels=beats||['Problem',cast[1]||'Entry',cast[2]||'Component',cast[3]||'Flow',cast[4]||'Result','Failure','Decision'];const tags=['PROBLEM','MECHANISM','MECHANISM','FLOW','CASE','FAILURE','RECAP'];const titles=beats||[l.title,short(a),short(b),short(c),'Follow a real example','What breaks?','Make the design robust'];const bodies=[`${l.summary} Example: ${l.example}.`,a,b,c,`Trace this case through the diagram: ${l.example}.`,l.failure,l.decision];const notes=lessonInsights[l.title]||[];const insights=['Follow the scenario and identify its first constraint.',notes[0]||a,notes[1]||b,notes[2]||c,'This is a concrete trace, not a production benchmark.',l.decision,'Choose this design when its tradeoff matches the workload.'];return labels.map((label,i)=>({label,tag:tags[i],title:titles[i],body:bodies[i],insight:insights[i],code:i===5?`// failure\n${l.failure}`:i===6?`// decision\n${l.decision}`:l.example,changes:[i===0?'Scenario established':i===5?'Failure visible':i===6?'Recovery chosen':`${label} added`,short(i===5?l.failure:i===6?l.decision:i===0?l.summary:l.points[Math.min(i-1,2)])],layer:tags[i],status:i===5?'DEGRADED':i===6?'RESOLVED':i===0?'START':'IN MOTION',caption:i===5?l.failure:i===6?l.decision:i===0?l.summary:l.points[Math.min(i-1,2)],elapsed:`${i+1} / 7`}))}

function renderGpuSupport(l){
 const active=isGpuCourse;
 $('lessonGoalsTitle').textContent=active?'LEARNING OBJECTIVES':'YOU’LL LEARN';
 $('lessonGoals').replaceChildren(...(active?gpuKnowledge.learningObjectives[l.title]:[...l.points,l.failure,l.decision]).map(text=>{
  const item=document.createElement('li');item.textContent=text;return item;
 }));
 $('lessonPrerequisites').hidden=!active;
 $('lessonPrerequisites').textContent=active?`Prerequisites: ${gpuKnowledge.prerequisites}`:'';
 const glossary=$('lessonGlossary'),terms=$('glossaryTerms'),sources=$('lessonSources'),links=$('sourceLinks');
 glossary.hidden=!active;sources.hidden=!active;terms.replaceChildren();links.replaceChildren();
 if(!active)return;
 for(const [term,definition] of gpuKnowledge.glossary[l.category.name]||[]){
  const name=document.createElement('dt'),detail=document.createElement('dd');name.textContent=term;detail.textContent=definition;terms.append(name,detail);
 }
 for(const source of gpuKnowledge.sources[l.category.name]||[]){
  const item=document.createElement('li'),link=document.createElement('a');link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=source.title;item.append(link);links.append(item);
 }
}
function updateNextNavigation(items=getSteps()){
 const last=current===items.length-1,locked=isGpuCourse&&last&&!quizPassed;
 $('next').disabled=locked;
 $('next').textContent=locked?'Answer to complete':last?(lessonIndex===allLessons.length-1?'Finish course':'Next lesson'):`Next: ${items[current+1].label}`;
}
function renderKnowledgeCheck(l,step){
 const form=$('knowledgeCheck'),options=$('knowledgeOptions'),feedback=$('knowledgeFeedback'),submit=$('knowledgeSubmit');
 form.hidden=!isGpuCourse||!step.quiz;
 options.replaceChildren();feedback.textContent='';feedback.removeAttribute('data-result');
 if(form.hidden)return;
 let presentation=gpuQuizPresentations.get(l.id);
 if(!presentation){presentation=gpuQuizPresentation(l.quiz);gpuQuizPresentations.set(l.id,presentation);}
 presentation.options.forEach((option,index)=>{
  const label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
  input.type='radio';input.name='gpu-answer';input.value=String(index);input.disabled=quizPassed;
  text.textContent=option;label.append(input,text);options.append(label);
 });
 submit.disabled=quizPassed;submit.textContent=quizPassed?'Passed':'Check answer';
 if(quizPassed){feedback.textContent='You have already passed this lesson check.';feedback.dataset.result='correct';}
 form.onsubmit=event=>{
  event.preventDefault();
  if(quizPassed)return;
  const selected=form.querySelector('input[name="gpu-answer"]:checked');
  if(!selected){feedback.textContent='Choose an answer before checking.';feedback.removeAttribute('data-result');return;}
  const correct=Number(selected.value)===presentation.answer;
  feedback.textContent=correct?l.quiz.correct:l.quiz.incorrect;
  feedback.dataset.result=correct?'correct':'incorrect';
  if(!correct)return;
  quizPassed=true;options.querySelectorAll('input').forEach(input=>{input.disabled=true;});
  submit.disabled=true;submit.textContent='Passed';
  finishLesson();updateNextNavigation();updateDiagram();
  $('next').focus({preventScroll:true});
 };
}
function renderSidebar(){const nav=$('sideNav');nav.innerHTML='';curriculum.forEach((cat,ci)=>{if(searchQuery&&!cat.lessons.some(l=>l.title.toLowerCase().includes(searchQuery)))return;const group=document.createElement('div');group.className='course-group';const groupLessons=allLessons.filter(x=>x.categoryIndex===ci),done=groupLessons.filter(x=>completed.has(x.id)).length;const head=document.createElement('button');head.className='course-group-head';head.id='courseChapter-'+ci;head.setAttribute('aria-expanded',String(openCategory===ci||Boolean(searchQuery)));head.innerHTML=`<span class="chevron">${openCategory===ci?'⌄':'›'}</span><span class="folder" style="--folder:${cat.color}">▣</span><span class="group-name">${String(ci+1).padStart(2,'0')}. ${cat.name}</span><span class="group-count">${done}/${cat.lessons.length}</span>`;head.onclick=()=>{const focused=document.activeElement===head;openCategory=openCategory===ci?-1:ci;renderSidebar();if(focused)$(head.id).focus({preventScroll:true})};group.append(head);if(openCategory===ci||searchQuery){const list=document.createElement('div');list.className='course-list';groupLessons.filter(lesson=>!searchQuery||lesson.title.toLowerCase().includes(searchQuery)).forEach(lesson=>{const idx=allLessons.indexOf(lesson),button=document.createElement('button');button.className='lesson-link'+(idx===lessonIndex?' active':'');button.setAttribute('aria-current',idx===lessonIndex?'page':'false');button.innerHTML=`<span class="lesson-tree">${completed.has(lesson.id)?'✓':'▧'}</span><span class="lesson-name">${lesson.title}<small class="level level-${lesson.level.toLowerCase()}">${lesson.level}</small></span>`;button.onclick=()=>{const focused=document.activeElement===button;const wasOpen=courseMenu.close({restoreFocus:false});loadLesson(idx);if(wasOpen)$('lessonTitle').focus({preventScroll:true});else if(focused)$('next').focus({preventScroll:true})};list.append(button)});group.append(list)}nav.append(group)});$('progressCount').textContent=`${completed.size} / ${allLessons.length}`;$('courseTotal').textContent=`${allLessons.length} lessons`;$('progressDetail').innerHTML=curriculum.map((cat,ci)=>{const group=allLessons.filter(x=>x.categoryIndex===ci);return `<div><span>${cat.name}</span><strong>${group.filter(x=>completed.has(x.id)).length}/${group.length}</strong></div>`}).join('')}
function renderTimeline(items){const root=$('timeline');root.innerHTML='';items.forEach((s,i)=>{const button=document.createElement('button');button.innerHTML=`<span class="circle">${i+1}</span><span class="label">${s.label}</span>`;button.setAttribute('aria-label',`Step ${i+1}: ${s.title}`);button.onclick=()=>show(i);root.append(button)})}
function updateHash(){const l=allLessons[lessonIndex];history.replaceState(null,'',`#/${l.categoryIndex+1}/${l.lessonIndex+1}/${current+1}`)}
function updateDiagram(){const l=allLessons[lessonIndex],items=getSteps(),diagramLesson={...l,steps:items};const signal=sceneSignals[l.title];if(signal){$('metricLabel').textContent=signal[0];$('requestText').textContent=scenario||current===5?signal[3]:current===0?signal[1]:signal[2]}diagramViewport.apply(diagramLesson);const result=diagramMarkup(diagramLesson,current,scenario,traffic);$('diagram').innerHTML=result.html;diagramLayout.render(l.id);$('diagramInspect').hidden=true;const builtInFailure=(items.length===7||isGpuCourse)&&current===5;$('scene').classList.toggle('scene-danger',scenario||builtInFailure);$('scene').classList.toggle('scene-success',current===items.length-1&&(!isGpuCourse||quizPassed));$('diagram').classList.toggle('is-paused',paused);syncSvgMotion($('diagram'),paused,motionPreference.matches);$('diagram').querySelectorAll('[data-inspect]').forEach(node=>{const info=()=>{if(diagramLayout.isEditing())return;const p=componentDescription(l.title,node.getAttribute('data-inspect'));$('diagramInspect').hidden=false;$('diagramInspect').innerHTML=`<strong>${svgEscape(node.getAttribute('aria-label').replace('Inspect ',''))}</strong><span>${svgEscape(p)}</span><button aria-label="Close component details">×</button>`;const close=$('diagramInspect').querySelector('button');close.onclick=()=>{$('diagramInspect').hidden=true;node.focus({preventScroll:true})};close.focus({preventScroll:true})};node.addEventListener('click',info);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();info()}})});$('sceneBubble').textContent=scenario?l.failure:items[current].caption;$('failureMode').disabled=builtInFailure;$('failureMode').textContent=builtInFailure?'Failure shown':scenario?'Reset system':'Simulate failure';$('failureMode').setAttribute('aria-pressed',String(scenario||builtInFailure));$('trafficLabel').textContent=`${traffic}×`}
function loadLesson(index,step=0){
 lessonIndex=Math.max(0,Math.min(allLessons.length-1,index));
 const l=allLessons[lessonIndex],items=getSteps();current=0;scenario=false;quizPassed=completed.has(l.id);
 traffic=l.title==='Back-of-the-Envelope Math'?5:2;$('traffic').value=String(traffic);openCategory=l.categoryIndex;
 renderSidebar();renderTimeline(items);
 $('crumbCategory').textContent=`${String(l.categoryIndex+1).padStart(2,'0')}. ${l.category.name}`;
 $('lessonLevel').innerHTML=`<span class="level-header ${l.level.toLowerCase()}">${l.level.toUpperCase()}</span> · INTERACTIVE LESSON`;
 $('lessonTitle').textContent=!isCustomCourse&&lessonIndex===0?'What happens behind an API call?':l.title;
 $('lessonSubtitle').textContent=l.summary;$('heroSteps').textContent=`${items.length} STEPS`;
 $('heroTime').textContent=`~ ${lessonIndex===0?5:l.title==='Back-of-the-Envelope Math'||l.title==='CI/CD & Deployments'?6:5} MIN READ`;
 $('requestText').textContent=l.example;renderGpuSupport(l);
 if(isGpuCourse){$('lessonGoals').replaceChildren(...gpuKnowledge.learningObjectives[l.title].map(text=>{const item=document.createElement('li');item.textContent=text;return item;}));}
 else $('lessonGoals').innerHTML=[...l.points,l.failure,l.decision].map((text,index)=>`<li><span>${index<3?'✓':'◇'}</span>${text}</li>`).join('');
 $('metricLabel').textContent=!isCustomCourse&&lessonIndex===0?'REQUEST':'EXAMPLE';
 $('metricElapsedLabel').textContent=!isCustomCourse&&lessonIndex===0?'ELAPSED':'STEP';
 show(step);window.scrollTo({top:0,behavior:motionPreference.matches?'auto':'smooth'});
}
function finishLesson(){const l=allLessons[lessonIndex];if(!completed.has(l.id)){completed.add(l.id);localStorage.setItem(courseStorageKey,JSON.stringify([...completed]));renderSidebar()}}
function show(index){
 const items=getSteps();current=Math.max(0,Math.min(items.length-1,index));
 const s=items[current],l=allLessons[lessonIndex];
 $('crumbStep').textContent=`STEP ${String(current+1).padStart(2,'0')}`;
 $('stepCount').textContent=`STEP ${current+1} OF ${items.length}`;
 $('stepKicker').textContent=`${String(current+1).padStart(2,'0')} / ${items.length} · ${s.tag}`;
 $('stepTitle').textContent=s.title;$('stepBody').textContent=s.body;$('stepInsight').textContent=s.insight;
 $('code').textContent=s.code;$('changes').innerHTML=s.changes.map(x=>`<li>${x}</li>`).join('');
 $('layer').textContent=s.layer;$('elapsed').textContent=s.elapsed;$('status').textContent=scenario?'DEGRADED':s.status;
 [...$('timeline').children].forEach((b,i)=>{b.classList.toggle('active',i===current);b.classList.toggle('done',i<current);if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 $('back').disabled=current===0;updateNextNavigation(items);renderKnowledgeCheck(l,s);
 if(current===items.length-1&&(!isGpuCourse||quizPassed))finishLesson();
 updateDiagram();updateHash();announceStep(l.title,current+1,items.length,s.title);
}
$('back').onclick=()=>show(current-1);$('next').onclick=()=>current===getSteps().length-1?loadLesson(lessonIndex<allLessons.length-1?lessonIndex+1:0):show(current+1);$('replay').onclick=()=>updateDiagram();$('pause').onclick=()=>{paused=!paused;$('pause').innerHTML=paused?'▷ <span>Play</span>':'Ⅱ <span>Pause</span>';syncSvgMotion($('diagram'),paused,motionPreference.matches)};$('failureMode').onclick=()=>{scenario=!scenario;updateDiagram();$('status').textContent=scenario?'DEGRADED':getSteps()[current].status};$('traffic').oninput=e=>{traffic=Number(e.target.value);updateDiagram()};$('theme').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('backend-theme',document.body.classList.contains('dark')?'dark':'light')};$('courseSearch').oninput=e=>{searchQuery=e.target.value.trim().toLowerCase();renderSidebar()};$('progressToggle').onclick=()=>{const detail=$('progressDetail');detail.hidden=!detail.hidden;$('progressToggle').setAttribute('aria-expanded',String(!detail.hidden))};if(localStorage.getItem('backend-theme')==='dark')document.body.classList.add('dark');document.addEventListener('keydown',e=>{if(isCourseSearchShortcut(e)){e.preventDefault();courseMenu.focusSearch();return}if(courseMenu.isOpen()||shouldIgnoreShortcut(e))return;if(e.key==='ArrowRight')current===getSteps().length-1?loadLesson(Math.min(allLessons.length-1,lessonIndex+1)):show(current+1);if(e.key==='ArrowLeft')show(current-1);if(e.key.toLowerCase()==='r')updateDiagram();if(e.code==='Space'&&!$('pause').disabled){e.preventDefault();$('pause').click()}});const hash=location.hash.match(/^#\/(\d+)\/(\d+)(?:\/(\d+))?/);if(hash){const found=allLessons.findIndex(x=>x.categoryIndex===Number(hash[1])-1&&x.lessonIndex===Number(hash[2])-1);loadLesson(found>=0?found:0,Math.max(0,Number(hash[3]||1)-1))}else loadLesson(0);

window.addEventListener('hashchange',()=>{const m=location.hash.match(/^#\/(\d+)\/(\d+)(?:\/(\d+))?/);if(!m)return;const i=allLessons.findIndex(x=>x.categoryIndex===Number(m[1])-1&&x.lessonIndex===Number(m[2])-1);if(i>=0&&(i!==lessonIndex||Number(m[3]||1)-1!==current))loadLesson(i,Number(m[3]||1)-1)});
$('pause').addEventListener('click',()=>$('diagram').classList.toggle('is-paused',paused));
function updateMotionPreference(){
  const reduced=motionPreference.matches;
  syncSvgMotion($('diagram'),paused,reduced);
  $('pause').disabled=reduced;
  $('pause').innerHTML=reduced?'Motion reduced':paused?'▷ <span>Play</span>':'Ⅱ <span>Pause</span>';
  $('pause').title=reduced?'Motion reduced by system settings':'Pause animation (Space)';
}
motionPreference.addEventListener('change',updateMotionPreference);
updateMotionPreference();
function updateThemeButton(){const next=document.body.classList.contains('dark')?'light':'dark';$('theme').setAttribute('aria-label',`Switch to ${next} mode`);$('theme').title=`Switch to ${next} mode`}
$('theme').addEventListener('click',updateThemeButton);
updateThemeButton();
