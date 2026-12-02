/* Advanced pathway: level variants (A1 to C2) of existing lessons, so C1 and C1+ learners are never at a dead end.
   Data: v81-data.js (window.AP_V81, drafts that need teacher review). Routes: #/advanced (landing) and #/advanced/<LESSON-ID> (one lesson, all levels).
   A "Level variants" panel is added under the matching lesson page. No marks, no certification: the learner reads the task and shows the work to a teacher. */
(function(){
  if (!window.AP || !window.AP_V81) return;
  const {h} = AP; const HU = () => AP.lang() === 'hu'; const tr = (en, hu) => HU() ? hu : en;
  const D = window.AP_V81, LV = ['A1','A2','B1','B2','C1','C2'], app = () => document.getElementById('app');
  const idx = () => ((window.ANGOLON_INDEX || {}).lessons || []);
  const title = id => { const l = idx().find(x => x.id === id); return l ? l.title : id; };
  const mine = () => { try { return localStorage.getItem('angolon.level') || ''; } catch(e){ return ''; } };
  const CN = {A1:['identify and name','megnevezés és azonosítás'], A2:['describe familiar situations','ismerős helyzetek leírása'], B1:['explain and narrate','magyarázat és elbeszélés'], B2:['compare and justify','összehasonlítás és indoklás'], C1:['synthesize, qualify, adapt register','szintézis, árnyalás, regiszter-váltás'], C2:['evaluate assumptions, reconcile perspectives, reformulate precisely','feltevések értékelése, nézőpontok egyeztetése, pontos újrafogalmazás']};
  const back = (href, label) => h('p',{}, h('a',{href}, '← '+label));
  const draftNote = () => h('p',{class:'note'}, h('span',{class:'draft-tag'}, tr('Draft level variants · teacher review required · authoring heuristics, not CEFR certification','Vázlat szintváltozatok · tanári átnézés szükséges · szerzői szempontok, nem CEFR-tanúsítás')));
  function variantCard(id, lv){
    const v = D.lessons[id].V[lv]; const open = lv === (mine().replace('+','') || 'B2');
    return h('details',{class:'section',open: open ? '' : null}, h('summary',{}, h('b',{}, lv+' · '+tr(CN[lv][0], CN[lv][1]))),
      h('p',{}, h('b',{}, tr('Objective: ','Cél: ')), v.obj), h('p',{}, h('b',{}, tr('Task: ','Feladat: ')), v.prompt), h('p',{}, h('b',{}, tr('Evidence to show: ','Bemutatandó bizonyíték: ')), v.evidence),
      h('p',{class:'meta'}, h('b',{}, tr('Teacher rubric: ','Tanári szempontok: ')), v.rubric), h('p',{class:'meta'}, h('b',{}, tr('Before you start: ','Mielőtt elkezdesz: ')), v.pre),
      h('p',{class:'meta'}, tr('Source lesson: ','Forráslecke: ')+id+' · '+tr('Review status: draft','Állapot: vázlat')));
  }
  AP.routes.advanced = function(id){
    const root = app(); root.innerHTML = ''; const ids = Object.keys(D.lessons);
    if (id && D.lessons[decodeURIComponent(id)]) { id = decodeURIComponent(id);
      root.append(back('#/advanced', tr('Advanced pathway','Haladó útvonal')), h('h1',{}, title(id)+' · '+tr('level variants','szintváltozatok')), h('p',{class:'meta'}, D.lessons[id].topic), draftNote());
      LV.forEach(lv => root.append(variantCard(id, lv)));
      root.append(h('div',{class:'navrow'}, h('a',{class:'btn',href:'#/lesson/'+id}, '← '+tr('Open the original lesson','Az eredeti lecke megnyitása')))); return; }
    root.append(h('h1',{}, tr('Advanced pathway: C1, C1+ and C2','Haladó útvonal: C1, C1+ és C2')),
      h('p',{}, tr('No lesson here is written only for C1 or C2, so we adapt existing lessons instead. Each lesson below keeps its topic and vocabulary and adds tasks from A1 up to C2: C1 synthesizes, qualifies and adapts register; C2 evaluates assumptions and reformulates precisely. Show your work to a teacher.','Itt egyetlen lecke sem készült kizárólag C1 vagy C2 szintre, ezért a meglévő leckéket igazítjuk. Az alábbi leckék megtartják a témát és a szókincset, és A1-től C2-ig adnak feladatokat: a C1 szintetizál, árnyal és regisztert vált; a C2 feltevéseket értékel és pontosan újrafogalmaz. Mutasd meg a munkádat a tanárnak.')), draftNote());
    root.append(h('div',{class:'v53-topics'}, ids.map(k => h('a',{class:'v53-topic',href:'#/advanced/'+k}, h('b',{}, title(k)), h('span',{class:'meta'}, ' '+D.lessons[k].topic+' · A1 to C2')))));
    root.append(h('div',{class:'navrow'}, h('a',{class:'btn alt',href:'#/fixit'}, '🛠 '+tr('Mistake Library','Hibatár')), h('a',{class:'btn alt',href:'#/practice/professional'}, tr('Professional English practice','Szakmai angol gyakorlás')), h('a',{class:'btn alt',href:'#/lab'}, tr('Language Lab','Nyelvi labor'))));
  };
  /* panel under matching lesson pages */
  function panel(){
    const m = /^#\/lesson\/([^\/?#]+)/.exec(location.hash); if (!m) return; const id = decodeURIComponent(m[1]); if (!D.lessons[id]) return; const root = app(); if (!root || root.querySelector('.v81-panel')) return;
    root.append(h('div',{class:'section v81-panel'}, h('h2',{}, tr('Level variants','Szintváltozatok')), h('p',{}, tr('This lesson also has tasks for each level from A1 to C2, including C1 and C2.','Ehhez a leckéhez minden szintre van feladat A1-től C2-ig, a C1-et és a C2-t is beleértve.')), h('p',{}, h('a',{class:'btn small',href:'#/advanced/'+id}, tr('Open the level variants','A szintváltozatok megnyitása')+' →'))));
  }
  const mo = new MutationObserver(() => panel()); const start = () => { const r = app(); if (r) mo.observe(r, {childList:true}); panel(); };
  window.addEventListener('hashchange', () => setTimeout(panel, 400)); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
