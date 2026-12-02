/* My Progress: monthly teacher evaluations, five-skill radar, assessment and activity history, IELTS tracking, backup and restore.
   Storage: angolon.progress.v1 via shared/js/progress-store.js (same origin, one learner per browser profile, no accounts, no network).
   Teacher entry is not authenticated. Missing scores stay null. IELTS values are estimates unless marked Official result; no band is ever computed automatically. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr, P = window.AngolonProgress;
  const SK = {Comprehension:['Comprehension','Értés'], Fluency:['Fluency','Folyékonyság'], Grammar:['Grammar','Nyelvtan'], Vocabulary:['Vocabulary','Szókincs'], Pronunciation:['Pronunciation','Kiejtés']};
  const BN = {Speaking:['Speaking','Beszéd'], Writing:['Writing','Írás'], Listening:['Listening','Hallás utáni értés'], Reading:['Reading','Olvasás']};
  const SRC = {'Practice estimate':['Practice estimate','Gyakorlási becslés'], 'Mock estimate':['Mock estimate','Próbavizsga-becslés'], 'Teacher estimate':['Teacher estimate','Tanári becslés'], 'Official result':['Official result','Hivatalos eredmény']};
  const LINKS = {Comprehension:['learn/textbook/index.html#/lesson/B-COMM-02','Tell, Describe, Present'], Fluency:['learn/textbook/index.html#/lesson/AP-A-02','Explain How It Works'], Grammar:['learn/textbook/index.html#/fixit',null], Vocabulary:['words/','Angolon Words'], Pronunciation:['learn/textbook/index.html#/sound','Sound Lab']};
  let state = P.blank(), msg = '';
  const loaded = P.load(); state = loaded.state; if (loaded.error) msg = loaded.error;
  const persist = (next, ok) => { try { P.save(next); state = next; msg = ok || tr('Saved on this device.','Elmentve ezen az eszközön.'); } catch(e){ msg = tr('Not saved: ','Nem mentve: ') + e.message; } render(); };
  const sorted = a => a.map((x,i) => Object.assign({}, x, {_i:i})).sort((a,b) => b.date.localeCompare(a.date) || b._i - a._i);
  const inp = (name, type, extra) => h('input', Object.assign({name, type}, extra || {}));
  const lab = (text, ...kids) => h('label', {}, text, ...kids);
  function radar(last, prev){
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); const skills = P.SKILLS;
    svg.setAttribute('viewBox', '0 0 360 270'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', tr('Five-skill radar; exact scores are listed below','Ötkészséges radar; a pontos pontszámok alább olvashatók')); svg.style.cssText = 'width:100%;max-width:420px;display:block;margin:auto';
    const pt = (i, r) => [180 + 90*r*Math.sin(i*2*Math.PI/5), 132 - 90*r*Math.cos(i*2*Math.PI/5)];
    const sh = (tag, at) => { const n = document.createElementNS(ns, tag); Object.entries(at).forEach(([k,v]) => n.setAttribute(k, v)); svg.append(n); return n; };
    [.2,.4,.6,.8,1].forEach(r => sh('polygon', {points:skills.map((_,i) => pt(i,r).join(',')).join(' '), fill:'none', stroke:'#D9C9A0'}));
    skills.forEach((s,i) => { const [x,y] = pt(i,1); sh('line', {x1:180,y1:132,x2:x,y2:y,stroke:'#D9C9A0'}); const [a,b] = pt(i,1.35); sh('text', {x:a,y:b,'text-anchor':'middle','font-size':11,fill:'#5A3A1E'}).textContent = tr(SK[s][0], SK[s][1]); });
    [[prev,'#A9A18B'],[last,'#0E5A6A']].forEach(([e,c]) => { if (!e) return; const pts = skills.map((s,i) => e.scores[s] === null ? null : pt(i, e.scores[s]/10));
      if (pts.every(Boolean)) sh('polygon', {points:pts.map(p => p.join(',')).join(' '), fill:c, 'fill-opacity':.15, stroke:c, 'stroke-width':2}); pts.forEach(p => { if (p) sh('circle', {cx:p[0],cy:p[1],r:4,fill:c}); }); });
    return svg;
  }
  function download(name, obj){ C.download(name, obj); }
  function histRow(kind, rec, text){ return h('div',{class:'as-grp',style:'display:flex;gap:10px;align-items:center;justify-content:space-between'}, h('span',{}, rec.date+' · '+text), h('button',{type:'button',class:'as-btn alt','aria-label':tr('Delete this record','Rekord törlése'),onclick:() => { if (!confirm(tr('Delete this record?','Törlöd ezt a rekordet?'))) return; const next = Object.assign({}, state, {[kind]: state[kind].filter((_, i) => i !== rec._i)}); persist(next, tr('Record deleted.','Rekord törölve.')); }}, '✕')); }
  function render(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    const es = sorted(state.evaluations), last = es[0], prev = es[1], put = (...n) => n.flat().forEach(x => { if (x != null && x !== false) root.append(x); });
    put(h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, tr('Teacher evaluations, assessments and IELTS','Tanári értékelések, felmérések és IELTS')), h('h1',{}, tr('My Progress','Haladásom')),
        h('p',{}, tr('Learn. Practice. See your progress. Records stay in this browser only. They are not private from other users of this device, and teacher entries are not authenticated. Export a backup now and then.','Tanulj. Gyakorolj. Lásd a fejlődésed. A rekordok csak ebben a böngészőben maradnak. Nem privátak az eszköz más használói előtt, és a tanári bejegyzések nincsenek hitelesítve. Időnként készíts biztonsági mentést.'))),
      h('p',{class:'as-status',role:'status','aria-live':'polite'}, msg), h('p',{}, h('a',{class:'as-btn alt',href:A.href('results/')}, tr('My results report (from your teacher)','Eredményeim (a tanárodtól)'))));
    // skills + radar
    const scores = h('div',{}); P.SKILLS.forEach(s => scores.append(h('p',{style:'margin:2px 0'}, tr(SK[s][0],SK[s][1])+': '+(last && last.scores[s] != null ? last.scores[s]+' / 10' : tr('Not assessed','Nincs értékelve'))+(last && prev && prev.scores[s] != null && last.scores[s] != null ? ' ('+tr('previous','előző')+' '+prev.scores[s]+'/10)' : ''))));
    const weak = last ? P.SKILLS.filter(s => last.scores[s] != null).sort((a,b) => last.scores[a] - last.scores[b]).slice(0,2) : [];
    put(h('div',{class:'as-panel'}, h('h2',{}, tr('English skills','Angol készségek')), radar(last, prev), h('p',{class:'as-flag'}, tr('Teal: latest · Gray: previous · Missing skills have no point.','Kék: legutóbbi · Szürke: előző · A hiányzó készségnek nincs pontja.')), scores,
      h('p',{}, last ? last.date+' · '+last.feedback : tr('No teacher evaluation yet.','Még nincs tanári értékelés.')),
      weak.length ? h('div',{}, h('b',{}, tr('Suggested practice (from the lowest-rated skills)','Javasolt gyakorlás (a legalacsonyabb készségek alapján)')), weak.map(s => h('p',{style:'margin:4px 0'}, tr(SK[s][0],SK[s][1])+': ', h('a',{href:A.href(LINKS[s][0])}, LINKS[s][1] || tr('Fix It','Fix It'))))) : null));
    // evaluation form
    const ef = h('form',{id:'evaluation'}, lab(tr('Date','Dátum'), inp('date','date',{required:'',value:C.today()})), h('div',{class:'as-grid',style:'grid-template-columns:repeat(auto-fit,minmax(140px,1fr))'}, P.SKILLS.map(s => lab(tr(SK[s][0],SK[s][1]), inp(s,'number',{min:'0',max:'10',step:'1'})))),
      h('p',{class:'as-flag'}, tr('0 to 10 rubric: 0 = demonstrated inability on assessed tasks; 5 = inconsistent independent performance; 10 = consistently effective performance on agreed tasks. Blank = not assessed. Compare only similar tasks and criteria. This is not a CEFR conversion.','0–10 rubrika: 0 = a felmért feladatokon bizonyított képtelenség; 5 = ingadozó önálló teljesítmény; 10 = következetesen hatékony teljesítmény a megbeszélt feladatokon. Üres = nem értékelt. Csak hasonló feladatokat és szempontokat hasonlíts össze. Ez nem CEFR-átváltás.')),
      lab(tr('Teacher feedback','Tanári visszajelzés'), h('textarea',{name:'feedback',maxlength:'4000'})), h('button',{class:'as-btn',type:'submit'}, tr('Save evaluation','Értékelés mentése')));
    ef.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(ef)); persist(Object.assign({}, state, {evaluations:[...state.evaluations, {date:d.date, feedback:d.feedback || '', scores:Object.fromEntries(P.SKILLS.map(s => [s, d[s] === '' ? null : Number(d[s])]))}]})); };
    const evFile = h('input',{type:'file',accept:'application/json,.json','aria-label':tr('Import a reviewed teacher evaluation file','Átnézett tanári értékelési fájl importálása'),onchange:async e => importEval(e)});
    put(h('div',{class:'as-panel'}, h('h2',{}, tr('Monthly teacher evaluation','Havi tanári értékelés')), ef, h('hr'), lab(tr('Or import a reviewed evaluation file from your teacher (schema angolon.evaluation.v1)','Vagy importálj a tanárodtól kapott, átnézett értékelési fájlt (angolon.evaluation.v1 séma)'), evFile)));
    // IELTS
    const gf = h('form',{id:'goal'}, h('div',{class:'as-grid',style:'grid-template-columns:repeat(auto-fit,minmax(150px,1fr))'}, lab(tr('Exam date','Vizsga dátuma'), inp('date','date',{value:state.goal.date})), lab(tr('Target band','Célsáv'), inp('target','number',{min:'1',max:'9',step:'0.5',value:state.goal.target == null ? '' : state.goal.target}))), h('button',{class:'as-btn alt',type:'submit'}, tr('Save goal','Cél mentése')));
    gf.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(gf)); persist(Object.assign({}, state, {goal:{date:d.date, target:d.target === '' ? null : Number(d.target)}})); };
    const today = new Date(), local = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()), g = state.goal, days = g.date ? Math.round((Date.parse(g.date) - local)/86400000) : null;
    const pf = h('form',{id:'practice'}, h('div',{class:'as-grid',style:'grid-template-columns:repeat(auto-fit,minmax(150px,1fr))'}, lab(tr('Date','Dátum'), inp('date','date',{required:'',value:C.today()})),
      lab(tr('Skill','Készség'), h('select',{name:'skill'}, P.BANDS.map(b => h('option',{value:b}, tr(BN[b][0],BN[b][1]))))), lab(tr('Estimated band','Becsült sáv'), inp('band','number',{required:'',min:'0',max:'9',step:'0.5'})),
      lab(tr('Evidence','Bizonyíték'), h('select',{name:'source'}, P.SOURCES.map(s => h('option',{value:s}, tr(SRC[s][0],SRC[s][1])))))), h('button',{class:'as-btn alt',type:'submit'}, tr('Save IELTS result','IELTS eredmény mentése')));
    pf.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(pf)); const rec = {date:d.date, skill:d.skill, band:Number(d.band), source:d.source}; try { const r = P.add('ielts', rec); state = r.state; msg = r.added ? tr('Saved on this device.','Elmentve ezen az eszközön.') : tr('That exact IELTS record already exists; nothing was added.','Ez a pontos IELTS rekord már létezik; nem adtunk hozzá semmit.'); } catch(err) { msg = tr('Not saved: ','Nem mentve: ') + err.message; } render(); };
    const latest = s => sorted(state.ielts).find(x => x.skill === s);
    put(h('div',{class:'as-panel'}, h('h2',{}, tr('IELTS preparation','IELTS-felkészülés')), gf, h('p',{}, (days === null ? tr('No exam date','Nincs vizsgadátum') : days < 0 ? tr('Exam date passed','A vizsga dátuma elmúlt') : days+' '+tr('days until exam','nap a vizsgáig'))+' · '+tr('Target','Cél')+': '+(g.target == null ? tr('not set','nincs megadva') : g.target)),
      P.BANDS.map(s => { const e = latest(s); return h('p',{style:'margin:2px 0'}, tr(BN[s][0],BN[s][1])+': '+(e ? e.band.toFixed(1)+' · '+tr(SRC[e.source][0],SRC[e.source][1])+' · '+e.date : tr('Not assessed','Nincs értékelve'))); }),
      h('p',{class:'as-flag'}, tr('Estimates are not official results and no overall band is calculated. Practise with the IELTS preparation module.','A becslések nem hivatalos eredmények, és összesített sávot nem számolunk. Gyakorolj az IELTS-felkészítő modullal.'), ' ', h('a',{href:A.href('exam/')}, tr('Open exam modules','Vizsgamodulok megnyitása'))), pf));
    // history
    const hist = h('div',{});
    const rows = [...state.activities.map((x,i) => ['activities', Object.assign({}, x, {_i:i}), x.title+(x.note ? ' · '+x.note : '')]), ...state.evaluations.map((x,i) => ['evaluations', Object.assign({}, x, {_i:i}), tr('Teacher evaluation','Tanári értékelés')+(x.feedback ? ' · '+x.feedback : '')]), ...state.ielts.map((x,i) => ['ielts', Object.assign({}, x, {_i:i}), 'IELTS '+tr(BN[x.skill][0],BN[x.skill][1])+' '+x.band+' · '+tr(SRC[x.source][0],SRC[x.source][1])])].sort((a,b) => b[1].date.localeCompare(a[1].date));
    rows.forEach(r => hist.append(histRow(r[0], r[1], r[2]))); if (!rows.length) hist.append(h('p',{}, tr('No records yet.','Még nincs rekord.')));
    const af = h('form',{id:'activity'}, lab(tr('Date','Dátum'), inp('date','date',{required:'',value:C.today()})), lab(tr('Activity or assessment','Tevékenység vagy felmérés'), inp('title','text',{maxlength:'200',required:''})), lab(tr('Outcome or teacher notes','Eredmény vagy tanári jegyzet'), h('textarea',{name:'note',maxlength:'4000'})), h('button',{class:'as-btn alt',type:'submit'}, tr('Save activity','Tevékenység mentése')));
    af.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(af)); try { const r = P.add('activities', {date:d.date, title:d.title, note:d.note || ''}); state = r.state; msg = r.added ? tr('Saved on this device.','Elmentve ezen az eszközön.') : tr('An activity with this date and title already exists.','Ilyen dátumú és című tevékenység már létezik.'); } catch(err) { msg = err.message; } render(); };
    const asFile = h('input',{type:'file',accept:'application/json,.json','aria-label':tr('Add an assessment result file to the history','Felmérési fájl hozzáadása az előzményekhez'),onchange:async e => importAssessment(e)});
    put(h('div',{class:'as-panel'}, h('h2',{}, tr('Assessment and activity history','Felmérések és tevékenységek előzménye')), af, h('hr'), lab(tr('Add an assessment file to the history (records the date and route only; no scores are inferred)','Felmérési fájl hozzáadása az előzményekhez (csak a dátumot és az útvonalat rögzíti; pontszámot nem vezet le)'), asFile), hist));
    // backup
    const imp = h('input',{type:'file',accept:'application/json,.json',id:'import','aria-label':tr('Import a progress backup','Haladási biztonsági mentés importálása'),onchange:async e => importBackup(e)});
    put(h('div',{class:'as-panel'}, h('h2',{}, tr('Backup and restore','Mentés és visszaállítás')), h('div',{class:'as-nav'}, h('button',{class:'as-btn',type:'button',onclick:() => download('angolon-progress.json', state)}, tr('Export JSON backup','JSON biztonsági mentés')),
      h('button',{class:'as-btn alt',type:'button',onclick:() => { if (!confirm(tr('Clear all local progress? You will be offered a backup first.','Törlöd az összes helyi haladást? Előbb felajánlunk egy mentést.'))) return; if (confirm(tr('Download a backup first? (OK = download, then clear)','Letöltsünk előbb egy mentést? (OK = letöltés, majd törlés)'))) download('angolon-progress-backup.json', state); persist(P.blank(), tr('Local records cleared.','Helyi rekordok törölve.')); }}, tr('Clear local records','Helyi rekordok törlése'))),
      lab(tr('Import a progress backup (asks before replacing)','Biztonsági mentés importálása (csere előtt rákérdez)'), imp)));
  }
  async function readJson(e, max){ const f = e.target.files[0]; e.target.value = ''; if (!f) return null; if (f.size > max) throw Error(tr('File too large.','A fájl túl nagy.')); return JSON.parse(await f.text()); }
  async function importBackup(e){ try { const x = await readJson(e, 5000000); if (!x) return; P.validate(x); if (confirm(tr('Replace local progress with this backup?','Lecseréled a helyi haladást ezzel a mentéssel?'))) persist(x, tr('Backup restored.','Mentés visszaállítva.')); } catch(err) { msg = tr('Import rejected: ','Az importálás elutasítva: ') + err.message; render(); } }
  async function importEval(e){
    try { const x = await readJson(e, 500000); if (!x) return; if (!x || x.schema !== 'angolon.evaluation.v1' || !Array.isArray(x.evaluations)) throw Error('schema');
      const next = Object.assign({}, state, {evaluations:[...state.evaluations]}); let added = 0;
      x.evaluations.forEach(ev => { const rec = {date:ev.date, feedback:String(ev.feedback || ''), scores:Object.fromEntries(P.SKILLS.map(s => [s, ev.scores && ev.scores[s] != null ? Number(ev.scores[s]) : null]))}; if (!next.evaluations.some(o => JSON.stringify(o) === JSON.stringify(rec))) { next.evaluations.push(rec); added++; } });
      P.validate(next); if (!added) { msg = tr('Nothing new in that file.','Ebben a fájlban nincs semmi új.'); render(); return; }
      if (confirm(tr('Add '+added+' reviewed evaluation(s) from this file? They are not authenticated.','Hozzáadsz '+added+' átnézett értékelést ebből a fájlból? Nincsenek hitelesítve.'))) persist(next, tr(added+' evaluation(s) added.', added+' értékelés hozzáadva.')); }
    catch(err) { msg = tr('Evaluation file rejected. Expected schema angolon.evaluation.v1 with valid dates and 0 to 10 integer scores.','Az értékelési fájl elutasítva. Várt séma: angolon.evaluation.v1 érvényes dátumokkal és 0–10 egész pontszámokkal.'); render(); }
  }
  async function importAssessment(e){
    try { const x = await readJson(e, 2000000); if (!x) return; if (!x || !Array.isArray(x.items) || !/^angolon\.assessment\./.test(x.schema || '')) throw Error('schema');
      const date = P.dateOK(x.created) ? x.created : C.today(), title = 'Assessment: ' + (x.pathway === 'early learner' ? 'early learner activity' : (x.mode || 'diagnostic')), answered = x.items.filter(i => i.response || i.attempted).length;
      const r = P.add('activities', {date, title:title.slice(0,200), note:('Completed '+answered+' of '+x.items.length+' items; teacher review pending. No level or score recorded.').slice(0,4000)}); state = r.state; msg = r.added ? tr('Added to history.','Hozzáadva az előzményekhez.') : tr('This assessment is already in the history.','Ez a felmérés már szerepel az előzményekben.'); render(); }
    catch(err) { msg = tr('Assessment file not recognised.','A felmérési fájl nem ismerhető fel.'); render(); }
  }
  const go = () => render(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go);
})();
