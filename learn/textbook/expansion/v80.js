/* V6.2 Mistake Library upgrade: merges the V6.2 practice content (v62-data.js, built by tools/build_v62.py) into the existing library,
   adds category cards, five-minute mixed practice and review of difficult items. One shared dataset; open answers are never auto-graded. */
(function(){
  if (!window.AP || !window.AP_V60 || !window.AP_V80) return;
  const {h} = AP; const HU = () => AP.lang()==='hu'; const tr = (en, hu) => HU() ? hu : en;
  const V = window.AP_V80, D = window.AP_V60, app = () => document.getElementById('app');
  const have = new Set(D.groups.map(g=>g.slug)); V.groups.forEach(g => { if (!have.has(g.slug)) D.groups.push(g); });
  /* Items used as active diagnostic questions stay out of ordinary practice until the learner has imported a results report on this device
     (localStorage angolon.assessed = 1, set by /results/) or a teacher releases them with ?release=1. */
  const RELEASED = (() => { try { if (/[?&]release=1/.test(location.search)) { localStorage.setItem('angolon.assessed', '1'); } return localStorage.getItem('angolon.assessed') === '1'; } catch(e) { return false; } })();
  if (!RELEASED && V.held && V.held.length) { const H = new Set(V.held); D.groups.forEach(g => { if (!g.lab) g.items = g.items.filter(i => !H.has(i.id)); }); D.groups = D.groups.filter(g => g.lab || g.items.length); }
  D.groups.forEach(g => { if (!g.cat) g.cat = V.gcat[g.slug] || 'natural'; g.items.forEach(i => { if (!i.note && V.enrich[i.id]) i.note = V.enrich[i.id]; }); });
  const LAB = () => (window.AP_V53 && window.AP_V53.lab) || [];
  const info = g => { if (g.lab) { const t = LAB().find(x=>x.id===g.slug); return {title:t?t.title:g.slug, level:t?t.level:''}; } return {title: HU()&&g.title_hu?g.title_hu:g.title, level:g.level}; };
  const cat = k => V.cats[k] || V.cats.natural, catName = k => HU() ? cat(k).hu : cat(k).en;
  const all = () => { const a = []; D.groups.filter(g => !g.virtual).forEach(g => g.items.forEach(i => a.push(Object.assign({cat:g.cat, slug:g.slug}, i)))); return a; };
  const LV = ['A1','A2','B1','B2','C1'];
  const fits = (lvl, want) => { if (!want) return true; if (!lvl) return false; const m = lvl.split('–'), r = x => LV.indexOf(x.replace('+','')); return r(m[0]) <= LV.indexOf(want) && LV.indexOf(want) <= r(m[m.length-1]); };
  const st = () => Object.assign({done:[], hard:[]}, AP.state.get('v80practice', {}));
  const put = s => AP.state.set('v80practice', s);
  const back = (href, label) => h('p',{}, h('a',{href}, '← '+label));
  const origFix = AP.routes.fixit;

  /* Targeted practice: #/fixit/t-<teaching target id> lists every exercise for one teaching target (used by assessment recommendations). */
  const targetGroup = slug => { const T = V.targets && V.targets[slug.slice(2)]; if (!T) return null; let g = D.groups.find(x => x.slug === slug); if (g) return g;
    const byId = {}; D.groups.forEach(x => x.items.forEach(i => { byId[i.id] = i; })); const items = T.ids.map(i => byId[i]).filter(Boolean); if (!items.length) return null;
    g = {slug, lab:false, virtual:true, cat:'virtual', tags:['A'], items, title:(T.point || T.key || 'Targeted practice'), title_hu:(T.point || T.key || 'Célzott gyakorlás'), level:''}; D.groups.push(g); return g; };
  AP.routes.fixit = function(slug){
    if (slug && /^t-T-/.test(slug)) { if (targetGroup(slug)) { origFix(slug); return; } AP.routes.fixit(); return; }
    if (slug) { origFix(slug); return; }
    const root = app(); root.innerHTML = ''; const s = st(), items = all();
    root.append(back('#/hub', tr('Learning Library','Tanulási könyvtár')));
    root.append(h('div',{class:'ml-hero'}, h('span',{class:'ml-eyebrow'}, tr('Mistake Library','Hibatár')), h('h1',{}, tr('Make fewer mistakes','Kevesebb hiba, jobb angol')),
      h('p',{}, tr(items.length+' short exercises by topic. Write your own correction, compare it with the model answer, and practise the hard ones again. Several answers can be right.', items.length+' rövid feladat témák szerint. Írd le a saját javításodat, hasonlítsd össze a mintával, és gyakorold újra a nehezebbeket. Több válasz is lehet helyes.')),
      h('div',{class:'ml-actions'}, h('a',{class:'btn ml-go',href:'#/practice'}, '⏱ '+tr('Five-minute practice','Ötperces gyakorlás')),
        h('a',{class:'btn alt',href:'#/practice/review'}, '🔁 '+tr('Review difficult','Nehéz hibák átnézése')+(s.hard.length?' ('+s.hard.length+')':''))),
      h('p',{class:'ml-stat'}, s.done.length+' / '+items.length+' '+tr('understood','megértve')+' · '+s.hard.length+' '+tr('to revisit','átnézendő'))));
    const sel = h('select',{'aria-label':tr('Level','Szint')}, h('option',{value:''},tr('All levels','Minden szint')), ['A1','A2','B1','B2','C1','C2'].map(l=>h('option',{value:l},l)));
    const q = h('input',{type:'search',class:'v53-input','aria-label':tr('Search','Keresés'),placeholder:tr('Search a topic or sentence…','Keress témát vagy mondatot…')});
    const list = h('div',{}); const done = AP.state.get('v60fix', {});
    const p = (() => { try { return JSON.parse(localStorage.getItem('angolon.profile')||'null')||{}; } catch(e){ return {}; } })(), mine = new Set(p.ints||[]);
    let openAll = null;
    const render = () => { list.innerHTML = ''; const term = q.value.trim().toLowerCase(); let shown = 0, first = true;
      const phone = window.matchMedia && matchMedia('(max-width:640px)').matches;
      Object.keys(V.cats).forEach(k => {
        const gs = D.groups.filter(g => g.cat===k).filter(g => { const i = info(g); if (!fits(i.level, sel.value)) return false; if (!term) return true;
          return i.title.toLowerCase().includes(term) || g.items.some(x=>(x.prompt+' '+x.answer).toLowerCase().includes(term)); })
          .sort((a,b) => (b.tags.some(t=>mine.has(t))-a.tags.some(t=>mine.has(t))) || b.items.length-a.items.length);
        if (!gs.length) return; shown++;
        const total = gs.reduce((n,g)=>n+g.items.length,0);
        const det = h('details',{class:'ml-cat'}, h('summary',{}, h('span',{class:'ml-ico'}, cat(k).icon), h('span',{class:'ml-ct'}, h('b',{}, catName(k)), h('small',{}, gs.length+tr(' topics',' téma')+' · '+total+tr(' exercises',' feladat'))), h('span',{class:'ml-chev','aria-hidden':'true'}, '▾')),
          h('div',{class:'ml-body'},
            h('p',{class:'ml-catgo'}, h('a',{class:'btn small ml-go',href:'#/practice/'+k}, '⏱ '+tr('Practise this category','Gyakorold ezt a kategóriát'))),
            h('div',{class:'ml-cards'}, gs.map(g => { const i = info(g), sc = done[g.slug];
              return h('article',{class:'ml-card'}, h('h3',{}, i.title),
                h('div',{class:'ml-badges'}, i.level?h('span',{class:'ml-lvl','aria-label':tr('English level','Angol szint')}, i.level):null, h('span',{class:'ml-count'}, g.items.length+tr(' exercises',' feladat')), sc?h('span',{class:'ml-done'}, '✓ '+sc):null,
                  g.tags.some(t=>mine.has(t))?h('span',{class:'v53-real'}, tr('fits your interests','illik az érdeklődésedhez')):null),
                h('a',{class:'btn small ml-go',href:'#/fixit/'+g.slug}, tr('Practise','Gyakorlás')+' →')); })))); 
        det.open = openAll !== null ? openAll : (!!term || !!sel.value || (first && !phone)); first = false; list.append(det); });
      if (!shown) list.append(h('p',{class:'note'}, tr('No topic matches. Clear the search or choose another level.','Nincs találat. Töröld a keresést, vagy válassz másik szintet.'), (sel.value === 'C1' || sel.value === 'C2') ? [' ', h('a',{href:'#/advanced'}, tr('See the advanced pathway: level variants of existing lessons.','Lásd a haladó útvonalat: a meglévő leckék szintváltozatait.'))] : null)); };
    const tog = h('button',{type:'button',class:'btn small alt ml-tog'}, tr('Expand all','Mind kinyit'));
    tog.onclick = () => { const o = !list.querySelector('details:not([open])') ? false : true; list.querySelectorAll('details').forEach(d => d.open = o); tog.textContent = o ? tr('Collapse all','Mind összecsuk') : tr('Expand all','Mind kinyit'); };
    const fams = Object.keys(V.families || {}).filter(k => (V.families[k]||[]).length > 1);
    const famBox = fams.length ? h('details',{class:'ml-fam'}, h('summary',{}, '🔗 '+tr('Related variants','Rokon feladatváltozatok')+' ('+fams.length+')'),
      h('p',{class:'ml-meta'}, tr('The same teaching point practised in different sentences.','Ugyanaz a tanítási pont különböző mondatokban gyakorolva.')),
      h('div',{class:'ml-famlist'}, fams.map((k,i) => h('a',{class:'ml-famchip',href:'#/practice/fam-'+Object.keys(V.families).indexOf(k)}, k+' · '+V.families[k].length)))) : null;
    sel.onchange = render; q.oninput = render; root.append(h('div',{class:'pl-filters ml-filters'}, sel, q, tog), famBox, list); render();
    root.append(h('p',{class:'meta'}, tr('Your progress stays in this browser only. ','A haladásod csak ebben a böngészőben marad. '), h('a',{href:'../resources/angolon-mistake-practice.html',download:'angolon-mistake-practice.html'}, tr('Download the standalone practice file','Önálló gyakorlófájl letöltése'))));
  };

  const mix = items => { const g = new Map(); items.forEach(x => { if (!g.has(x.cat)) g.set(x.cat, []); g.get(x.cat).push(x); });
    const out = []; while (g.size) for (const [k,a] of g) { out.push(a.shift()); if (!a.length) g.delete(k); } return out; };
  const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };

  AP.routes.practice = function(arg){
    const root = app(); root.innerHTML = ''; const s = st(); let pool = all(); const d = new Set(s.done), hd = new Set(s.hard);
    let label = tr('Five-minute practice','Ötperces gyakorlás');
    if (arg === 'review') { label = tr('Review difficult','Nehéz hibák átnézése'); pool = pool.filter(x=>hd.has(x.id)).slice(0,5); }
    else if (arg && arg.indexOf('fam-') === 0) { const names = Object.keys(V.families||{}), nm = names[+arg.slice(4)], ids = new Set((V.families||{})[nm] || []); label = nm || label; pool = pool.filter(x=>ids.has(x.id)); }
    else { if (arg && V.cats[arg]) { label = catName(arg); pool = pool.filter(x=>x.cat===arg); }
      pool = [...pool.filter(x=>hd.has(x.id)), ...mix(shuffle(pool.filter(x=>!hd.has(x.id) && !d.has(x.id)))), ...mix(shuffle(pool.filter(x=>!hd.has(x.id) && d.has(x.id))))].slice(0,5); }
    let i = 0; const card = h('article',{class:'ml-q'});
    const total = all().length;
    const save = () => put({done:[...d], hard:[...hd]});
    const render = () => { card.innerHTML = ''; const x = pool[i];
      if (!x) { card.append(h('h2',{}, arg==='review' && !pool.length ? tr('Nothing to review yet','Még nincs mit átnézni') : tr('Session complete','A gyakorlás kész')),
        h('p',{}, arg==='review' && !pool.length ? tr('Mark an item "Practise again later" and it will appear here.','Jelölj meg egy feladatot „Később újra” gombbal, és itt megjelenik.') : tr('Well done. Say two corrected sentences aloud.','Szép munka. Mondj ki hangosan két javított mondatot.')),
        h('div',{class:'ml-actions'}, h('a',{class:'btn ml-go',href:'#/practice'}, tr('Another five minutes','Újabb öt perc')), h('a',{class:'btn alt',href:'#/fixit'}, tr('All topics','Összes téma')))); return; }
      const inp = h('input',{type:'text',class:'v53-input',autocomplete:'off',autocapitalize:'off',spellcheck:'false','aria-label':tr('Your correction','A te javításod'),placeholder:tr('Type or say your answer','Írd vagy mondd a válaszod')});
      const out = h('div',{class:'ml-ans',hidden:true}); const show = h('button',{type:'button',class:'btn ml-go'}, tr('Show model answer','Minta megjelenítése'));
      const next = ok => { if (ok) { d.add(x.id); hd.delete(x.id); } else { hd.add(x.id); d.delete(x.id); } save(); i++; render(); };
      show.onclick = () => { show.hidden = true; inp.disabled = true; out.hidden = false; out.innerHTML = '';
        out.append(h('div',{class:'ml-model'}, h('b',{}, tr('Model answer: ','Minta: ')), h('span',{class:'good'}, x.answer)));
        if (x.alts && x.alts.length) out.append(h('div',{}, h('b',{}, tr('Also correct: ','Szintén helyes: ')), x.alts.join(' / ')));
        if (x.note) out.append(h('p',{class:'ml-why'}, x.note));
        out.append(h('p',{class:'meta'}, tr('Other natural answers may also be correct. Compare the meaning. Say your answer aloud before continuing.','Más természetes válasz is lehet helyes. A jelentést hasonlítsd össze. Mondd ki hangosan a válaszod, mielőtt tovább lépsz.')),
          h('div',{class:'ml-actions'}, h('button',{type:'button',class:'btn alt',onclick:()=>next(false)}, tr('Practise again later','Később újra')), h('button',{type:'button',class:'btn ml-go',onclick:()=>next(true)}, tr('I understand','Értem')))); };
      inp.addEventListener('keydown', e => { if (e.key==='Enter' && !show.hidden) show.click(); });
      card.append(h('div',{class:'ml-top'}, h('span',{class:'ml-pill'}, cat(x.cat).icon+' '+catName(x.cat)), h('span',{class:'ml-meta'}, label+' · '+(i+1)+' / '+pool.length)),
        h('h2',{class:'ml-prompt'}, x.prompt), inp, h('div',{class:'ml-actions'}, show), out); };
    root.append(back('#/fixit', tr('Mistake Library','Hibatár')), h('h1',{}, tr('Practice','Gyakorlás')), h('p',{class:'ml-stat','aria-live':'polite'}, d.size+' / '+total+' '+tr('understood','megértve')+' · '+hd.size+' '+tr('to revisit','átnézendő')), card);
    render();
  };
})();
