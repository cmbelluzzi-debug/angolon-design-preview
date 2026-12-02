/* V6.0 Corrections library + Partner activities. Data: expansion/v60-data.js (window.AP_V60), built by tools/build_v60.py.
   Open answers are NEVER exact-match graded: learners compare with a model answer and self-review (stored only in this browser).
   Activities need paper, cards, a partner or a teacher voice, so they are labelled offline/assisted and never presented as digital games. */
(function(){
  const {h} = AP; const HU = () => AP.lang()==='hu'; const tr = (en, hu) => HU() ? hu : en;
  const D = () => window.AP_V60 || {groups:[],activities:[]};
  const LAB = () => (window.AP_V53 && window.AP_V53.lab) || [];
  const app = () => document.getElementById('app');
  const back = (href, label) => h('p',{}, h('a',{href}, '← '+label));
  const TAGN = {A:['Everyday communication','Mindennapi kommunikáció'],B:['Engineering','Mérnöki terület'],C:['Life skills','Életviteli készségek'],D:['AI and digital','MI és digitális'],E:['Stories','Mesék'],F:['Business','Üzlet'],G:['Science','Tudomány'],travel:['Travel','Utazás']};
  function profile(){ try { return JSON.parse(localStorage.getItem('angolon.profile')||'null') || {}; } catch(e){ return {}; } }
  function groupInfo(g){
    if (g.lab) { const t = LAB().find(x=>x.id===g.slug); return {title: t?t.title:g.slug, level: t?t.level:'', lab: !!t}; }
    return {title: HU()&&g.title_hu?g.title_hu:g.title, level:g.level, lab:false};
  }
  const labelFor = (g) => groupInfo(g).title;
  const scoreKey = 'v60fix';
  const saved = () => AP.state.get(scoreKey, {});
  const draft = () => h('p',{class:'note'}, h('span',{class:'draft-tag'}, tr('Adapted teaching examples · levels are suggestions · Hungarian help needs native review','Adaptált tanítási példák · a szintek javaslatok · a magyar segítséget anyanyelvi lektornak át kell néznie')));

  AP.routes.fixit = function(slug){
    const d = D(), root = app(); root.innerHTML='';
    if (slug) return groupPage(decodeURIComponent(slug));
    root.append(back('#/hub', tr('Learning Library','Tanulási könyvtár')));
    root.append(h('h1',{}, '🛠️ '+tr('Mistake Library','Hibatár')));
    root.append(h('p',{class:'meta'}, tr('100 short sentences with a typical mistake, grouped by topic. Write your own correction, then compare it with the model answer. Some sentences can be right in another context, and the notes tell you when.','100 rövid mondat tipikus hibával, témák szerint. Írd le a saját javításodat, majd hasonlítsd össze a mintával. Néhány mondat más helyzetben helyes lehet, a megjegyzések jelzik.')));
    root.append(draft());
    const p = profile(), mine = new Set((p.ints||[])), sel = h('select',{'aria-label':tr('Level','Szint')}, h('option',{value:''},tr('All levels','Minden szint')), ['A1','A2','B1','B2'].map(l=>h('option',{value:l},l)));
    const q = h('input',{type:'search',class:'v53-input','aria-label':tr('Search','Keresés'),placeholder:tr('Search a topic or sentence…','Keress témát vagy mondatot…')});
    const list = h('div',{}); const done = saved();
    const render = () => { list.innerHTML=''; const term = q.value.trim().toLowerCase();
      let gs = d.groups.filter(g => { const i = groupInfo(g); if (sel.value && !(i.level||'').includes(sel.value)) return false; if (!term) return true;
        return i.title.toLowerCase().includes(term) || g.items.some(x=>(x.prompt+' '+x.answer).toLowerCase().includes(term)); });
      gs = gs.map(g => ({g, fit: g.tags.some(t=>mine.has(t))})).sort((a,b)=> (b.fit-a.fit) || b.g.items.length-a.g.items.length);
      if (!gs.length) { list.append(h('p',{class:'note'}, tr('No topic matches. Clear the search or choose another level.','Nincs találat. Töröld a keresést, vagy válassz másik szintet.'))); return; }
      list.append(h('div',{class:'v53-topics'}, gs.map(({g,fit}) => { const i = groupInfo(g), s = done[g.slug];
        return h('a',{class:'v53-topic',href:'#/fixit/'+g.slug}, h('b',{}, i.title), h('span',{class:'meta'}, ' '+(i.level?i.level+' · ':'')+g.items.length+tr(' sentences',' mondat')+(s?' · ✅ '+s:'')), fit?h('span',{class:'v53-real'}, tr('fits your interests','illik az érdeklődésedhez')):null); }))); };
    sel.onchange = render; q.oninput = render; root.append(h('div',{class:'pl-filters'}, sel, q), list); render();
    root.append(h('p',{class:'meta'}, tr('Your self-review scores stay in this browser only.','Az önértékelési pontszámaid csak ebben a böngészőben maradnak.')));
  };

  function groupPage(slug){
    const d = D(), root = app(); const g = d.groups.find(x=>x.slug===slug);
    root.append(back('#/fixit', tr('Mistake Library','Hibatár')));
    if (!g || !g.items.length) { root.append(h('h1',{}, tr('Topic not found','A téma nem található')), h('p',{class:'note'}, tr('This topic does not exist. Choose one from the library.','Ez a téma nem létezik. Válassz a gyűjteményből.'))); return; }
    const info = groupInfo(g);
    root.append(h('div',{class:'meta'}, (info.level?info.level+' · ':'')+g.items.length+tr(' sentences',' mondat')), h('h1',{}, info.title));
    if (info.lab) root.append(h('p',{}, h('a',{class:'btn small alt',href:'#/lab/'+g.slug}, '🔬 '+tr('Open the Language Lab topic with explanation and exercises','A Nyelvi labor téma megnyitása magyarázattal és feladatokkal'))));
    root.append(draft());
    let ok = 0, n = 0; const sc = h('div',{class:'v53-score','aria-live':'polite'});
    const upd = () => { sc.textContent = tr('Self-review: ','Önértékelés: ')+ok+' / '+n+' ('+g.items.length+')'; const s = saved(); s[g.slug] = ok+'/'+n; AP.state.set(scoreKey, s); };
    const cards = h('div',{});
    const build = () => { cards.innerHTML=''; ok = 0; n = 0;
      g.items.forEach((x,i) => {
        const inp = h('input',{type:'text',class:'v53-input','aria-label':tr('Your correction','A te javításod'),autocomplete:'off',autocapitalize:'off',spellcheck:'false'});
        const out = h('div',{class:'note v53-fb','aria-live':'polite'}); let revealed = false, rated = false;
        const rate = (good) => { if (rated) return; rated = true; n++; if (good) ok++; upd(); r1.disabled = r2.disabled = r3.disabled = true; };
        const r1 = h('button',{type:'button',class:'btn small',onclick:()=>rate(true)}, tr('I had it','Jó volt')), r3 = h('button',{type:'button',class:'btn small',onclick:()=>rate(true)}, tr('My version also works','Az enyém is jó')), r2 = h('button',{type:'button',class:'btn small alt',onclick:()=>rate(false)}, tr('Not yet','Még nem'));
        const rw = h('div',{style:'display:none;margin-top:6px'}, h('span',{class:'meta'}, tr('How did you do? ','Hogy sikerült? ')), r1, ' ', r3, ' ', r2);
        const show = () => { if (revealed) return; revealed = true; inp.disabled = true; btn.disabled = true;
          out.innerHTML = '';
          if (window.AngolonClarity) out.append(AngolonClarity.renderFeedback(x, inp.value, HU() ? 'hu' : 'en'));
          else { out.append(h('div',{}, h('b',{}, tr('Model answer: ','Minta: ')), h('span',{class:'good'}, x.answer))); if (x.note) out.append(h('div',{class:'meta'}, x.note)); }
          out.append(h('div',{class:'meta'}, tr('Other correct versions may exist. Compare the meaning, not only the words.','Más helyes változat is létezhet. A jelentést hasonlítsd össze, ne csak a szavakat.'))); rw.style.display=''; };
        const btn = h('button',{type:'button',class:'btn small',onclick:show}, tr('Show model answer','Minta megjelenítése'));
        inp.addEventListener('keydown', e => { if (e.key==='Enter') show(); });
        cards.append(h('div',{class:'v53-q','data-id':x.id}, h('p',{}, h('b',{}, (i+1)+'. ')), (window.AngolonClarity ? AngolonClarity.renderPrompt(x, HU() ? 'hu' : 'en') : h('p',{}, x.prompt)), inp, ' ', btn, out, rw)); });
      upd(); };
    build(); root.append(cards, sc, h('p',{}, h('button',{type:'button',class:'btn small alt',onclick:build}, tr('Try again from the start','Újra az elejétől'))));
    const ix = d.groups.indexOf(g), nx = d.groups[(ix+1)%d.groups.length];
    root.append(h('div',{class:'navrow'}, h('a',{class:'btn alt',href:'#/fixit'}, '← '+tr('All topics','Összes téma')), h('a',{class:'btn',href:'#/fixit/'+nx.slug}, labelFor(nx)+' →')));
  }

  const linkFor = (l) => {
    if (l==='sound') return ['#/sound', tr('Sound Lab','Hanglabor')];
    if (l==='fixit') return ['#/fixit', tr('Mistake Library','Hibatár')];
    if (l.startsWith('vocab:')) { const v = ((window.AP_V53||{}).vocab||[]).find(s=>s.id===l.slice(6)); return ['#/vocab-sets/'+l.slice(6), (v&&v.title)||tr('Vocabulary set','Szókincs-csomag')]; }
    if (l.startsWith('fixit:')) return ['#/fixit/'+l.slice(6), tr('Corrections: ','Javítások: ')+labelFor(D().groups.find(g=>g.slug===l.slice(6))||{slug:l.slice(6)})];
    const t = LAB().find(x=>x.id===l); return t ? ['#/lab/'+l, tr('Language Lab: ','Nyelvi labor: ')+t.title] : null;
  };
  AP.routes.activities = function(){
    const d = D(), root = app(); root.innerHTML='';
    root.append(back('#/hub', tr('Learning Library','Tanulási könyvtár')));
    root.append(h('h1',{}, '🤝 '+tr('Partner and classroom activities','Páros és osztálytermi feladatok')));
    root.append(h('p',{class:'note'}, h('b',{}, tr('Offline or assisted: ','Offline vagy segítséggel: ')), tr('these 30 activities use paper, cards, a partner or a teacher. They are not digital games and nothing here is scored by the computer. Each one links to the topic it practices.','ez a 30 feladat papírt, kártyát, partnert vagy tanárt igényel. Nem digitális játékok, és a számítógép semmit nem pontoz. Mindegyik kapcsolódik a gyakorolt témához.')));
    root.append(draft());
    const lv = ['A1','A2','B1','B2','C1'], sel = h('select',{'aria-label':tr('Level','Szint')}, h('option',{value:''},tr('All levels','Minden szint')), lv.map(l=>h('option',{value:l},l)));
    const list = h('div',{});
    const fits = (a, l) => { const m = a.level.split('–'); const r = x => lv.indexOf(x.replace('+','')); return r(m[0]) <= lv.indexOf(l) && lv.indexOf(l) <= r(m[m.length-1]); };
    const render = () => { list.innerHTML=''; const as = d.activities.filter(a => !sel.value || fits(a, sel.value));
      if (!as.length) { list.append(h('p',{class:'note'}, tr('No activity for this level.','Ehhez a szinthez nincs feladat.'))); return; }
      as.forEach(a => { const ans = h('div',{style:'display:none'}, h('b',{}, tr('Model answer: ','Minta: ')), a.model);
        const b = h('button',{type:'button',class:'btn small alt',onclick:()=>{ const sh = ans.style.display==='none'; ans.style.display = sh?'':'none'; b.textContent = sh?tr('Hide model answer','Minta elrejtése'):tr('Show model answer','Minta megjelenítése'); }}, tr('Show model answer','Minta megjelenítése'));
        const ls = a.links.map(linkFor).filter(Boolean);
        list.append(h('details',{class:'section','data-id':a.id}, h('summary',{}, h('b',{}, a.title), h('span',{class:'meta'}, ' '+a.level+' · '+a.duration+' · '+tr('offline / with a partner','offline / partnerrel'))),
          h('p',{}, h('b',{}, tr('You need: ','Kell hozzá: ')), a.materials), h('p',{}, h('b',{}, tr('How to play: ','Menete: ')), a.procedure),
          a.prep && a.prep.length ? h('div',{}, h('b',{}, tr('Use these: ','Használd ezeket: ')), h('ul',{}, a.prep.map(x=>h('li',{}, x)))) : null,
          a.note?h('p',{class:'meta'}, a.note):null, b, ans,
          ls.length?h('p',{class:'meta'}, tr('Practices: ','Gyakorolja: '), ls.map((l,i)=>[i?' · ':'', h('a',{href:l[0]}, l[1])]).flat()):null)); }); };
    sel.onchange = render; root.append(h('div',{class:'pl-filters'}, sel), list); render();
  };

  /* hooks into existing pages (no change to v53.js) */
  const hubOrig = AP.routes.hub;
  AP.routes.hub = function(a,b){ hubOrig(a,b); const grid = app().querySelector('.grid'); if (!grid) return;
    const card = (icon, title, sub, href) => h('a',{class:'card link v53-card',href}, h('div',{style:'font-size:2rem'},icon), h('h3',{},title), h('div',{class:'meta'},sub));
    grid.append(card('🛠️', tr('Mistake Library','Hibatár'), tr('Hundreds of typical mistakes by topic. Write, compare, self-review.','Több száz tipikus hiba témák szerint. Írj, hasonlíts, értékeld magad.'), '#/fixit'),
                card('🤝', tr('Partner activities','Páros feladatok'), tr('30 offline and classroom activities by level.','30 offline és osztálytermi feladat szintek szerint.'), '#/activities')); };
  const labOrig = AP.routes.lab;
  AP.routes.lab = function(id){ labOrig(id); if (!id) return; const slug = decodeURIComponent(id), g = D().groups.find(x=>x.slug===slug); if (!g) return;
    const acts = D().activities.filter(a=>a.links.includes(slug));
    const box = h('div',{class:'section'}, h('h2',{}, tr('More practice for this topic','Még több gyakorlás ehhez a témához')),
      h('p',{}, h('a',{class:'btn small',href:'#/fixit/'+slug}, '🛠️ '+g.items.length+tr(' corrections to compare',' javítás összehasonlításra'))),
      acts.length?h('p',{class:'meta'}, tr('Partner activities: ','Páros feladatok: '), acts.map((a,i)=>[i?' · ':'', h('a',{href:'#/activities'}, a.title)]).flat()):null);
    const nav = app().querySelector('.navrow'); nav ? nav.before(box) : app().append(box); };

  /* Sound Lab: honest audio status. The recordings of the sets below are being re-checked for clarity (V5.9 audio plan, handled separately).
     Nothing is regenerated here and no browser voice is used for words. */
  const soundOrig = AP.routes.sound;
  AP.routes.sound = function(id){
    const d = window.AP_V53; const flagged = [];
    if (d && d.sound) d.sound.forEach(x => { if (flagged.includes(x.id)) { x.note = tr('Some recordings in this set are being re-checked for clarity. Use the mouth tip, and ask your teacher if a sound is unclear.','Ennek a csomagnak néhány felvételét most ellenőrizzük, hogy tisztább legyen. Használd a szájtartásra vonatkozó tippet, és kérdezd a tanárodat, ha egy hang nem egyértelmű.'); } });
    return soundOrig(id);
  };
})();
