import {levels, read, intro, gear, places, events, prompts, endings, badges, glossary, actionLanguage} from './content.js';
import {DAYS,TURNS,MAX_STRENGTH,createRun,capacity,actions,eventChoices,step} from './engine.js';

import {learningScene,detectsPattern,addEvidence,recurringPractice} from './learning.js';

const main = document.querySelector('#main');
const modal = document.querySelector('#modal');
const modalContent = document.querySelector('#modal-content');
const key = 'angolon.survival-island.v1';
const saved = (() => {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
})();
let run = saved.run?.version === 1 ? saved.run : null;
let view = run && !run.ending ? 'landing' : run ? 'ending' : 'landing';
let level = run?.level ?? 'A2';
let mode = run?.mode ?? 'solo';
let equipment = run?.equipment?.slice() ?? [];
let lifetime = Array.isArray(saved.awards) ? saved.awards : [];
let classroomOpen = true;
let evidence = Array.isArray(saved.evidence) ? saved.evidence : [];
let storageAvailable = true;

const t = variants => read(variants,level);
const modeName = () => mode === 'classroom' ? 'Classroom' : 'Solo';
const labelAction = id => t(actionLanguage[id]);
const pick = (kind,id,label, active, detail = '') =>
  `<button type="button" class="pick" data-${kind}="${id}" aria-pressed="${active}">${label}${detail ? `<span>${detail}</span>` : ''}</button>`;
const option = (item, type) =>
  `<button type="button" class="option" data-${type}="${item.id}" ${item.reason ? 'disabled' : ''}><strong>${type === 'action' ? labelAction(item.id) : item.label}</strong><small>${item.detail}</small>${item.reason ? `<em>${item.reason}</em>` : ''}</button>`;

function updateSave() {
  lifetime = [...new Set([...lifetime,...(run?.awards ?? [])])];
  try { localStorage.setItem(key,JSON.stringify({run,awards:lifetime,evidence})); }
  catch { storageAvailable = false; }
}

function landing() {
  return `<section class="hero" aria-labelledby="title"><div class="hero-copy">
    <div class="eyebrow">An AngolOn English adventure</div>
    <h1 id="title">Survival <span>Island</span></h1>
    <p>${t(intro)}</p>
    <div class="hero-meta"><span class="chip"><i aria-hidden="true">◷</i> 15–30 minutes</span><span class="chip"><i aria-hidden="true">✦</i> A1–C1 English</span><span class="chip"><i aria-hidden="true">♟</i> Solo or classroom</span></div>
  </div></section>
  <section class="setup" aria-labelledby="setup-title">
    <div class="setup-head"><div><h2 id="setup-title">Plan your expedition</h2><p>Choose your English level and how you’ll play.</p></div></div>
    <div class="choices">
      <fieldset><legend>English level</legend><div class="pick-row">${levels.map(id=>pick('level',id,id,level===id)).join('')}</div><p class="mode-copy">Adjust the reading and dialogue to your English level.</p></fieldset>
      <fieldset><legend>Play mode</legend><div class="pick-row mode-row">${pick('mode','solo','Solo',mode==='solo')}${pick('mode','classroom','Classroom',mode==='classroom')}</div>
      <p class="mode-copy">${mode==='solo'?'Make your own choices and explore at your pace.':'One shared screen. Discuss and vote before each choice.'}</p></fieldset>
    </div>
    <div class="setup-actions">
      <button class="primary" type="button" data-do="${run && !run.ending ? 'continue' : 'pack'}">${run && !run.ending?'Continue expedition':'Choose equipment'}</button>
      ${run && !run.ending ? '<button class="secondary" type="button" data-open="restart">New expedition</button>' : ''}
    </div>
  </section>`;
}
function pack() {
  return `<section class="scene camp"><div><div class="eyebrow">${level} English · ${modeName()}</div><h2>Packing for the island</h2><p>${t(['Take two things from the boat.','You can take two items from the wreck.','Pick two tools from the wreck. Each gives you a different advantage.','Choose two pieces of equipment. Your kit will open up different ways to use your time.','Salvage two pieces of equipment. The ones you leave behind will shape the trade-offs you face ashore.'])}</p></div></section>
  <section class="setup"><h2>Choose two items</h2><p class="hint" role="status">${equipment.length} of 2 selected. ${equipment.length===2 ? "Remove an item to choose a different one." : "Select or remove any item."}</p>
  <div class="gear-row">${Object.entries(gear).map(([id,[label,detail]])=>pick('gear',id,label,equipment.includes(id),detail)).join('')}</div>
  <div class="setup-actions"><button class="primary" type="button" data-do="start" ${equipment.length!==2?'disabled':''}>Start expedition</button><button class="secondary" type="button" data-do="landing">Back</button></div></section>`;
}

function describe([kind,id,a,b,c]) {
  switch (kind) {
    case 'wreck': return t(['You are on the beach.','You reach the beach with your equipment.','You make it ashore with your equipment.','Your equipment survives the landing. The rest of the wreck is breaking up.','You reach the shore with what you could carry. The rest has gone to the sea.']);
    case 'move': return `You reach ${places[id].name}.`;
    case 'action': return ({
      salvage:'You bring wood and rope back from the boat.',
      fish:'You add fresh fish to your food supply.',
      coconuts:'The coconuts give you food and water.',
      branches:'You gather wood for building.',
      fill:'You fill your water supply.',
      rest:'You feel stronger after a rest.',
      shelter:'Your new shelter is ready for tonight.',
      raft:'The raft is ready. Supplies and a safe route will get it across.',
      launch:'You use your supplies to cross the reef.',
      scout:'You find a way through the rocks.',
      signal:'Your signal is ready at the ridge.',
      hail:'A boat turns toward the beach.',
      drink:'You drink and feel stronger.',
      eat:'You eat and feel stronger.',
      wait:'Time passes.'
    })[id];
    case 'award': return `Achievement earned: ${badges[id]}.`;
    case 'event': return ({
      rain:['The rain fills part of your water supply.','You wait for the rain to stop.'],
      storm:['The rope holds everything in place.','The wind drops. Your shelter kept you safe if you had one.'],
      gulls:['You drive the gulls away.','The gulls leave after looking for food.'],
      castaway:['You share water and learn a route through the reef.','You keep your water for tonight.'],
      drift:['You pull the crate ashore and find wood and rope.','The crate drifts out of reach.'],
      injury:['The cool water helps your foot.','Your foot still hurts when you move.']
    })[id][a];
    case 'night': return `Night ${id}. ${a?'You used 1 water.':'You had no water.'} ${b?'You used 1 food.':'You had no food.'} ${c>=0?'+':''}${c} strength.`;
    case 'sail': return t(['A boat may come today. Go to the hill early.','A boat may pass today. Go to the ridge before the end of action 5.','A boat may pass in the first five actions today. Get your signal ready at the ridge.','A vessel may pass through the channel in the first five actions today. Be on the ridge with a signal.','A vessel may pass through the channel early today. Get to the ridge and signal by action five.']);
    case 'lastday': return 'This is your last day. A boat may pass in the first five actions.';
    default: return '';
  }
}

function classroom(s, finished = false) {
  if (s.mode!=='classroom') return '';
  const pickPrompt = finished ? 2 : s.pending ? 1 : s.turn%3;
  const scene = learningScene(s);
  return `<section class="box classroom"><details id="classroom" ${classroomOpen?'open':''}><summary>Class discussion</summary><p>${t(prompts[pickPrompt])}</p><p>${scene.prompt}</p><button class="plain" data-open="field">English notes</button>
  <span class="hint">${finished?'Ask someone to describe a different plan for the next expedition.':'Give pairs 30–60 seconds. Ask “Do you agree?” and “Why?” before voting.'}</span></details></section>`;
}
function expedition(s) {
  const place = places[s.place];
  const pending = events[s.pending];
  const stats = [['Strength',s.strength,MAX_STRENGTH],['Water',s.water,capacity(s)],['Food',s.food],['Wood',s.wood],['Rope',s.rope]];
  const nightTip = t(['At night you use 1 water and 1 food. A shelter helps you get strong.','You need 1 water and 1 food each night. Build a shelter to get strength back.','At night you spend 1 water and 1 food. Shelter restores strength and reduces exposure.','A night in shelter restores strength. Ration shortages can offset the recovery.','Shelter gives you a chance to recover overnight, although shortages can cancel out the benefit.']);
  return `<div class="runhead"><div><h1>Survival Island</h1><p>Day ${s.day} of ${DAYS} · ${TURNS-s.turn} actions left · ${s.level} · ${modeName()}</p></div>
  <div class="runlinks"><button class="plain" data-open="words">Word help</button><button class="plain" data-open="field">English notes</button><button class="plain" data-open="journal">Journal</button><button class="plain" data-open="leave">Exit</button></div></div>
  <div class="meters" aria-label="Resources">${stats.map(([name,value,max])=>`<div class="meter ${name==='Strength'&&value<=3?'low':''}"><span>${name}</span><strong>${value}${max?'/'+max:''}</strong></div>`).join('')}</div>
  <div class="run-grid">
    <div class="stack">
      <section class="scene ${s.place}" aria-labelledby="place-title"><div><div class="eyebrow">${place.icon} &nbsp; Island location</div><h2 id="place-title">${place.name}</h2><p>${t(place.prose)}</p></div></section>
      <div class="feedback" aria-live="polite">${s.last.map(entry=>`<p>${describe(entry)}</p>`).join('')}</div>
      ${classroom(s)}
      ${pending ? `<section class="box event" aria-labelledby="decision"><h2 id="decision" tabindex="-1">${pending.title}</h2><p>${t(pending.line)}</p><div class="option-grid">${eventChoices(s).map(item=>option(item,'event')).join('')}</div></section>` :
      `<section class="box" aria-labelledby="decision"><h2 id="decision" tabindex="-1">What will you do?</h2><p class="hint">Each choice uses one action.</p><div class="option-grid">${actions(s).map(item=>option(item,'action')).join('')}</div></section>`}
      <section class="box">
        <h2 tabindex="-1" id="map-title">Island map</h2><p class="hint">${pending?'Choose what to do about the event before travelling.':'Moving uses one action.'}</p>
        <div class="tile-grid">${Object.entries(places).map(([id,site])=>`<button type="button" class="tile" data-move="${id}" ${s.place===id?'aria-current="true"':''} ${pending||s.place===id?'disabled':''}><i aria-hidden="true">${site.icon}</i><strong>${site.name}</strong><small>${site.tag}${s.place===id?' · You are here':''}</small></button>`).join('')}</div>
      </section>
    </div>
    <aside class="stack">
      <section class="box"><h2>Inventory</h2><ul class="supplies">
      ${s.equipment.map(id=>`<li><strong>${gear[id][0]}</strong> · ${gear[id][1]}</li>`).join('')}
      </ul></section>
      <section class="box"><h2>Camp &amp; escape</h2><ul class="supplies">
        ${[['Shelter',s.shelter],['Rescue signal',s.signal],['Raft',s.raft],['Route through the reef',s.route]].map(([name,on])=>`<li>${name} · ${on?'<strong>Ready</strong>':'To do'}</li>`).join('')}
      </ul></section>
      <section class="box hint">${nightTip}</section>
    </aside>
  </div>`;
}

function ending(s) {
  const result = endings[s.ending];
  return `<section class="ending"><div><div class="eyebrow">Expedition complete · Day ${s.day}</div>
    <h1>${result.title}</h1><p>${t(result.text)}</p>
    <div class="setup-actions"><button class="primary" data-do="new">Play again</button><button class="secondary" data-open="journal">Read journal</button><button class="secondary" data-open="field">English notes</button></div>
  </div></section>
  <div class="end-grid">
    <section class="box"><h2>Expedition log</h2><ul><li>${s.visited.length} of ${Object.keys(places).length} places visited</li><li>${s.equipment.map(id=>gear[id][0]).join(' · ')}</li><li>${s.strength} strength · ${s.water} water · ${s.food} food left</li></ul></section>
    <section class="box"><h2>Achievements earned</h2>${s.awards.length?`<ul class="achievement">${s.awards.map(id=>`<li>${badges[id]}</li>`).join('')}</ul>`:'<p class="hint">Explore, fish or build something on your next expedition to earn an achievement.</p>'}</section>
    ${classroom(s,true)}
  </div>`;
}

function render(focus = '', scroll = false) {
  main.innerHTML = view==='landing' ? landing() : view==='pack' ? pack() : view==='ending' ? ending(run) : expedition(run);
  if (focus) {
    const target = main.querySelector(focus) ?? main;
    if (target.matches('h1,h2')) target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
  if (scroll) window.scrollTo(0,0);
}
function open(type) {
  const title = {field:'English field notes',practice:'Practice record',help:'How to play',awards:'Achievements',words:'Word help',journal:'Expedition journal',restart:'Start a new expedition?',leave:'Leave the island?'}[type];
  const scene = run ? learningScene(run) : null;
  const practice = recurringPractice(evidence,mode);
  const body = {
    field:scene?`<p>${scene.prompt}</p>
      ${run.mode==='classroom' ? '<p class="hint">Say your ideas aloud before making the game choice.</p>' : '<form id="field-form"><label for="field-text">Write an optional field note</label><textarea id="field-text" maxlength="400" rows="3" required></textarea><button class="secondary" type="submit">Check for a language hint</button></form><p id="field-result" role="status"></p>'}
      <details class="language-model"><summary>Read a model line</summary><p>${scene.model}</p></details>
      ${run.mode==='classroom' ? `<details class="language-model"><summary>Teacher tools</summary><p>${scene.name}. ${scene.hint}</p><p>Record this pattern if you heard it during the discussion.</p><button class="secondary" data-do="observe">Record group observation</button><p id="field-result" role="status"></p></details>` : ''}
      <button class="plain" data-open="practice">Practice record</button>` : '',
    practice:`<p class="hint">${mode === 'classroom' ? 'Classroom group observations' : 'Solo language hints'} from this browser. A practice suggestion appears after the same pattern is logged twice in different scenes or expeditions.</p>
      ${practice.length ? `<ul>${practice.map(item=>`<li><strong>${item.name}</strong> · ${item.occurrences} scenes</li>`).join('')}</ul><button class="secondary" data-do="export">Export practice signals</button>` : '<p>No recurring patterns yet.</p>'}
      <button class="plain" data-open="field">Back to English notes</button>`,
    help: `<p>Choose two tools. Every move and action uses one of your seven actions for the day. Story events use no actions.</p>
      <ul><li>Find water and food for the night. A shelter helps you recover strength.</li><li>Build a signal at the ridge. Try it during actions 1–5 on day 3 or 4.</li><li>For a raft escape, find the reef route and carry enough food and water from day 3.</li><li>For classroom play, share one screen. Have pairs explain their choices in English, hear two reasons and vote before the teacher clicks.</li></ul>
      <p>${storageAvailable?'Your expedition and achievements are saved in this browser.':'This browser blocked local saving. Keep the tab open to retain your expedition.'}</p>`,
    awards:`<p>${lifetime.length} of ${Object.keys(badges).length} unlocked on this browser</p><ul>${Object.entries(badges).map(([id,name])=>`<li class="${lifetime.includes(id)?'achievement':''}">${name} · ${lifetime.includes(id)?'Unlocked':'Locked'}</li>`).join('')}</ul>`,
    words:`<dl>${Object.entries(glossary).map(([word,definitions])=>`<dt><strong>${word}</strong></dt><dd>${t(definitions)}</dd>`).join('')}</dl>`,
    journal:run?`<ol class="journal">${run.log.map(entry=>`<li>${describe(entry)}</li>`).join('')}</ol>`:'',
    restart:'<p>A new expedition will replace your current save. Your achievements stay with you.</p><button class="secondary" data-do="pack">Choose new equipment</button>',
    leave:`<p>${storageAvailable?'The game saves your progress. Select Continue expedition to return.':'Saving is unavailable. The expedition will stay open as long as this tab is open.'}</p><button class="secondary" data-do="landing">Return to title</button>`
  }[type];
  modalContent.innerHTML=`<h2 id="modal-title">${title}</h2>${body}`;
  if (!modal.open) modal.showModal();
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button || button.disabled) return;
  const data=button.dataset;
  if (data.open) return open(data.open);
  if (data.level) { level=data.level; return render(`[data-level="${level}"]`); }
  if (data.mode) { mode=data.mode; return render(`[data-mode="${mode}"]`); }
  if (data.gear) {
    if (equipment.includes(data.gear)) equipment=equipment.filter(id=>id!==data.gear);
    else if (equipment.length < 2) equipment=[...equipment,data.gear];
    return render(`[data-gear="${data.gear}"]`);
  }
  if (data.do==='observe') {
    const updated=addEvidence(evidence,run,learningScene(run),'teacher-observed');
    document.querySelector('#field-result').textContent=updated===evidence?'Already recorded for this scene.':'Group observation recorded.';
    evidence=updated;
    updateSave();
    return;
  }
  if (data.do==='export') {
    const payload={schema:'angolon.game-practice-signals/1.0',gameId:'angolon.survival-island',mode,
      recommendations:recurringPractice(evidence,mode)};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='survival-island-practice-signals.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    return;
  }
  if (data.do) {
    if (modal.open) modal.close();
    if (data.do==='start') {
      run=createRun(level,mode,equipment);
      run.runId = crypto.randomUUID();
      classroomOpen=true;
      updateSave();
      view='run';
    }
    if (data.do==='continue') {
      if (run.level!==level || run.mode!==mode) {
        run={...run,level,mode};
        updateSave();
      }
      view='run';
    }
    if (data.do==='pack') view='pack';
    if (data.do==='new') equipment=[];
    if (data.do==='new' || data.do==='landing') view='landing';
    return render('h1',true);
  }
  const type=['action','move','event'].find(key=>data[key]);
  if (type && view==='run') {
    classroomOpen=document.querySelector('#classroom')?.open ?? true;
    const updated=step(run,type,data[type]);
    if (updated===run) return;
    run=updated;
    updateSave();
    if (run.ending) { view='ending'; return render('h1',true); }
    render('#decision');
    if (run.pending || type==='move' || type==='event') document.querySelector('#decision').scrollIntoView({block:'nearest'});
  }
});

modal.addEventListener('submit',event=>{
  if (event.target.id!=='field-form') return;
  event.preventDefault();
  const scene=learningScene(run);
  const answer=document.querySelector('#field-text').value;
  const result=document.querySelector('#field-result');
  if (!answer.trim()) {
    result.textContent='Write a sentence about your plan.';
    return;
  }
  if (detectsPattern(scene,answer)) {
    evidence=addEvidence(evidence,run,scene,'typed-pattern');
    updateSave();
    result.textContent=scene.hint + ' Try this model: ' + scene.model;
  } else {
    result.textContent='No hint for this note. You can compare it with the model line or return to the island.';
  }
});

render();
