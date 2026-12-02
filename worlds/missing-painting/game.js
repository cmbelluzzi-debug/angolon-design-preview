/* The Missing Painting: engine. No network, no login. Progress is kept in this browser only (localStorage). */
(function(){
  const ST = window.MP_STORY, SK = 'angolon.game.painting.v1';
  const A = window.Angolon, GL = window.AngolonGameLearning, GAME = 'missing-painting';
  const tr = (en, hu) => (A && A.lang && A.lang() === 'en') ? en : hu;
  const $ = id => document.getElementById(id);
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); for (const k in (attrs||{})) { const v = attrs[k]; if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v); } kids.flat().forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c)); }); return n; };
  const fresh = () => ({scene:'cover', c:{}, f:{}, k:{}, claims:{}, q:{}, wrong:0, words:{}, accTries:0, vf:[], ev:0});
  let S = load() || fresh(), view = {step:0, pick:[]}, onCover = true;
  function load(){ try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); return s && s.scene && (ST.S[s.scene] || ['cover','hub','results','vocabfinal'].includes(s.scene)) ? s : null; } catch(e){ return null; } }
  function save(){ try { localStorage.setItem(SK, JSON.stringify(S)); } catch(e){} }
  const nClues = () => Object.keys(S.c).length, nK = () => Object.keys(S.k).length, TOTAL_CLUES = Object.keys(ST.clues).length, TOTAL_K = Object.keys(ST.contradictions).length;

  /* text with {{glossed words}} */
  function rich(str){
    const out = []; let last = 0; const re = /\{\{([^}]+)\}\}/g; let m;
    while ((m = re.exec(str))) {
      out.push(str.slice(last, m.index)); const w = m[1], key = w.toLowerCase();
      out.push(ST.GLOSS[key] ? el('button',{type:'button',class:'mp-gl','aria-label':w+': '+tr('meaning','jelentés'),onclick:() => gloss(w, key)}, w) : w);
      last = re.lastIndex;
    }
    out.push(str.slice(last)); return out;
  }
  function gloss(w, key){
    const g = ST.GLOSS[key]; S.words[key] = 1; save();
    const box = $('mp-gloss'); box.replaceChildren(el('b',{}, w), ' ', el('span',{class:'mp-hu'}, '(' + g[1] + ')'), el('br'), g[0], ' ', el('button',{type:'button',class:'mp-x','aria-label':tr('Close','Bezár'),onclick:() => box.hidden = true}, '×'));
    box.hidden = false;
  }

  function giveClues(ids){ (ids||[]).forEach(id => { if (!S.c[id]) { S.c[id] = 1; flash(tr('Clue added to your notebook','Nyom a jegyzetfüzetben') + ': ' + ST.clues[id][0]); } }); }
  function flash(msg){ const t = $('mp-toast'); t.textContent = msg; t.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(() => t.hidden = true, 4200); }
  function enter(id){
    S.scene = id; const sc = ST.S[id];
    if (sc && !S['seen_' + id]) { S['seen_' + id] = 1; if (sc.give) giveClues(sc.give); if (sc.set) Object.assign(S.f, sc.set); }
    else if (sc && sc.set) Object.assign(S.f, sc.set);
    if (sc && sc.claim) S.claims[sc.claim.id] = sc.claim;
    view = {step:0, pick:[]}; save(); render(); window.scrollTo({top:0});
  }

  /* ---------- parts ---------- */
  const say = lines => lines.map(([who, text]) => el('p',{class:'mp-say'+(who === 'You' ? ' you' : '')}, el('b',{}, who === 'You' ? tr('You','Te') : who), ' ', rich(text)));
  const doc = d => el('div',{class:'mp-doc',role:'group','aria-label':d.title}, el('h4',{}, d.title), d.lines.map(l => el('p',{}, rich(l))));

  function question(sc, done){
    const q = sc.q; const box = el('div',{class:'mp-q','aria-live':'polite'});
    const tag = {reading:tr('Reading check','Olvasás'), vocab:tr('Vocabulary in context','Szókincs szövegben'), logic:tr('Reasoning','Következtetés')}[q.k];
    box.append(el('span',{class:'mp-tag mp-k-'+q.k}, tag), el('p',{class:'mp-qask'}, rich(q.ask)));
    const fb = el('p',{class:'mp-fb',role:'status'});
    q.opts.forEach(o => {
      const b = el('button',{type:'button',class:'mp-opt',onclick:() => {
        if (b.dataset.done) return;
        const first = !(sc.id in S.q); if (first) { S.q[sc.id] = {k:q.k, first:!!o[1]}; if (q.tg && GL) GL.record(GAME, q.tg, !!o[1]); }
        fb.replaceChildren(...rich(o[2])); fb.className = 'mp-fb ' + (o[1] ? 'ok' : 'bad');
        if (o[1]) { box.querySelectorAll('.mp-opt').forEach(x => { x.disabled = true; x.dataset.done = 1; }); b.classList.add('right'); S.q[sc.id].done = 1; if (q.give) giveClues(q.give); if (q.set) Object.assign(S.f, q.set); save(); render(true); }
        else { b.classList.add('wrong'); b.disabled = true; save(); }
      }}, rich(o[0]));
      box.append(b);
    });
    box.append(fb); return box;
  }

  function presentOverlay(ch){
    const ov = $('mp-overlay'), body = el('div',{class:'mp-modal',role:'dialog','aria-modal':'true','aria-label':tr('Present evidence','Bizonyíték bemutatása')});
    const close = () => { ov.hidden = true; ov.replaceChildren(); };
    const msg = el('p',{class:'mp-fb bad',role:'status'});
    body.append(el('h3',{}, tr('Present evidence','Mutass be bizonyítékot')), el('p',{class:'mp-muted'}, tr('Which piece of evidence contradicts what was just said?','Melyik bizonyíték mond ellent az elhangzottnak?')));
    Object.keys(S.c).forEach(id => body.append(el('button',{type:'button',class:'mp-opt',onclick:() => {
      if (ch.present.ok.includes(id)) { close(); if (ch.present.k) { S.k[ch.present.k] = 1; flash(tr('Contradiction found','Ellentmondás megtalálva') + ' ' + nK() + '/' + TOTAL_K); } enter(ch.present.to); }
      else { S.wrong++; save(); msg.replaceChildren(...rich(ch.present.wrong)); updateHeader(); }
    }}, ST.clues[id][0])));
    body.append(msg, el('button',{type:'button',class:'btn',onclick:close}, tr('Cancel','Mégse')));
    ov.replaceChildren(body); ov.hidden = false; body.querySelector('button').focus();
  }

  function choicesBlock(sc){
    const wrap = el('div',{class:'mp-choices'});
    (sc.choices || []).forEach(ch => {
      if (ch.if && !ch.if(S)) return;
      const present = !!ch.present;
      wrap.append(el('button',{type:'button',class:'mp-choice'+(present ? ' present' : ''),onclick:() => { if (present) presentOverlay(ch); else { if (ch.set) Object.assign(S.f, ch.set); if (ch.give) giveClues(ch.give); enter(ch.to); } }}, present ? '🔎 ' : '', ch.label));
    });
    return wrap;
  }

  /* ---------- scenes ---------- */
  function sceneView(sc){
    const root = el('section',{class:'mp-card'});
    root.append(el('span',{class:'mp-eyebrow'}, sc.place), el('h2',{}, sc.title));
    (sc.text || []).forEach(p => root.append(el('p',{}, rich(p))));
    if (sc.fix && GL && !S.f['fix_' + sc.id]) { root.append(GL.renderFix({game:GAME, items:sc.fix.items, tr, intro:sc.fix.intro, onDone:res => { S.f['fix_' + sc.id] = 1; S.fixed = (S.fixed || 0) + res.filter(r => r.ok && r.tries <= 1).length; giveClues(sc.fix.give); save(); render(); window.scrollTo({top:0}); }})); return root; }
    if (sc.after) sc.after.forEach(p => root.append(el('p',{class:'gl-after'}, rich(p))));
    if (sc.say) root.append(...say(sc.say));
    (sc.text2 || []).forEach(p => root.append(el('p',{}, rich(p))));
    if (sc.say2) root.append(...say(sc.say2));
    if (sc.doc) root.append(doc(sc.doc));
    if (sc.tip) root.append(el('p',{class:'mp-tip'}, '💡 ' + sc.tip));
    if (sc.note) root.append(el('p',{class:'mp-tip'}, '📝 ' + sc.note));
    const qd = sc.q && S.q[sc.id] && S.q[sc.id].done;
    if (sc.q && !(qd && sc.q.once)) { sc.id = sc.id; root.append(question(sc, qd)); if (qd) root.querySelectorAll('.mp-opt').forEach(b => b.disabled = true); }
    const ready = !sc.q || qd;
    if (sc.accuse) return accuseView(root);
    if (ready) root.append(choicesBlock(sc)); else root.append(el('p',{class:'mp-muted'}, tr('Answer the question to continue.','A továbblépéshez válaszolj a kérdésre.')));
    return root;
  }

  const LOCS = [
    ['room3','🖼️',tr('Room 3: the empty wall','3. terem: az üres fal'),tr('The scene of the theft','A lopás helyszíne'),()=>true],
    ['control','🖥️',tr('Control room','Biztonsági központ'),tr('Daniel Reiter, night guard','Daniel Reiter, éjjeli őr'),()=>true],
    ['curator','🗂️',tr('Curator’s office','Kurátori iroda'),tr('Margit Hollós, curator','Margit Hollós, kurátor'),()=>true],
    ['foyer','🥂',tr('Foyer and cloakroom','Előcsarnok és ruhatár'),tr('Viktor Szalay, dealer. Noémi Takács, photographer','Viktor Szalay, műkereskedő. Takács Noémi, fotós'),()=>true],
    ['director','🏛️',tr('Director’s office','Igazgatói iroda'),tr('Tibor Kerekes, director','Tibor Kerekes, igazgató'),s=>s.c.C_photos||nClues()>=6,tr('Unlocks when you have more clues','Több nyom után nyílik meg')],
    ['lab','🧪',tr('Conservation lab','Restaurátor műhely'),tr('Eszter Bódi, conservator','Eszter Bódi, restaurátor'),s=>s.f.twist1||s.c.C_flat,tr('Unlocks after you test the paint flake or hear about the colour','A festékpehely vizsgálata után nyílik meg')],
    ['bay','🚚',tr('Loading bay and service lift','Rakodó és teherlift'),tr('Where the lift stops','Ahol a lift megáll'),s=>s.c.C_lift,tr('Unlocks when you learn about the lift','A lift ismerete után nyílik meg')]
  ];
  function hubView(){
    const root = el('section',{class:'mp-card'});
    root.append(el('span',{class:'mp-eyebrow'}, tr('The Kerekes Gallery','A Kerekes Galéria')), el('h2',{}, tr('Where will you go?','Hova mész?')),
      el('p',{}, tr('Clues found: ','Megtalált nyomok: ') + nClues() + '/' + TOTAL_CLUES + ' · ' + tr('Contradictions: ','Ellentmondások: ') + nK() + '/' + TOTAL_K));
    const g = el('div',{class:'mp-locs'});
    LOCS.forEach(([id, ic, name, who, ok, lockMsg]) => {
      const open = ok(S);
      g.append(el('button',{type:'button',class:'mp-loc'+(open ? '' : ' locked'),disabled:!open,onclick:() => enter(id)}, el('span',{class:'mp-ic'}, ic), el('span',{}, el('b',{}, name), el('small',{}, open ? who : '🔒 ' + lockMsg))));
    });
    root.append(g);
    const can = nClues() >= 9 && nK() >= 3;
    root.append(el('button',{type:'button',class:'btn btn-teal mp-accuse',disabled:!can,onclick:() => { S.accTries = S.accTries || 0; enter('accuse'); }}, '⚖️ ' + tr('Make your accusation','Vádemelés')),
      el('p',{class:'mp-muted'}, can ? tr('You may accuse when you are ready. A wrong accusation costs you points, not the game.','Akkor vádolhatsz, amikor készen állsz. A téves vád pontot veszít, de nem vet véget a játéknak.') : tr('You need at least 9 clues and 3 contradictions before you can accuse.','Legalább 9 nyom és 3 ellentmondás kell a vádemeléshez.')));
    return root;
  }

  function accuseView(root){
    const suspects = [['Tibor Kerekes',tr('director','igazgató')],['Margit Hollós',tr('curator','kurátor')],['Daniel Reiter',tr('night guard','éjjeli őr')],['Viktor Szalay',tr('art dealer','műkereskedő')],['Eszter Bódi',tr('conservator','restaurátor')]];
    const step = view.step;
    root.append(el('div',{class:'mp-bar','aria-hidden':'true'}, el('i',{style:'width:'+((step + 1) * 33.3)+'%'})));
    if (step === 0) {
      root.append(el('h3',{}, '1. ' + tr('Who was involved in the theft?','Ki vett részt a lopásban?')), el('p',{class:'mp-muted'}, tr('Choose everyone who took part. More than one person may be guilty.','Jelöld meg mindenkit, aki részt vett benne. Többen is bűnösek lehetnek.')));
      suspects.forEach(([n, r]) => root.append(el('label',{class:'mp-check'}, el('input',{type:'checkbox',checked:view.pick.includes(n),onchange:e => { view.pick = e.target.checked ? [...view.pick, n] : view.pick.filter(x => x !== n); }}), ' ' + n + ' (' + r + ')')));
      root.append(el('button',{type:'button',class:'btn btn-teal',onclick:() => { if (!view.pick.length) return flash(tr('Choose at least one person.','Válassz legalább egy személyt.')); view.who = [...view.pick]; view.step = 1; view.pick = []; render(); }}, tr('Next','Tovább')));
    } else if (step === 1) {
      const opts = [
        ['A thief broke in during the party and used the guard’s absence to take the original painting.',0],
        ['The director and the conservator staged the theft of a forged copy. The real painting had already been sold, and the aim was the insurance money.',1],
        ['The art dealer swapped the real painting for a copy tonight and took it to Vienna.',0],
        ['The curator took the painting to hold it hostage so that she could leave for a better job.',0]];
      root.append(el('h3',{}, '2. ' + tr('What really happened?','Mi történt valójában?')));
      opts.forEach(([t, ok]) => root.append(el('button',{type:'button',class:'mp-opt',onclick:() => { view.what = ok; view.step = 2; view.pick = []; render(); }}, t)));
    } else {
      const ids = Object.keys(S.c);
      root.append(el('h3',{}, '3. ' + tr('Choose the three strongest pieces of evidence for your case.','Válaszd ki a három legerősebb bizonyítékot.')));
      ids.forEach(id => root.append(el('label',{class:'mp-check'}, el('input',{type:'checkbox',checked:view.pick.includes(id),onchange:e => { view.pick = e.target.checked ? [...view.pick, id] : view.pick.filter(x => x !== id); if (view.pick.length > 3) { view.pick.shift(); render(); } }}), ' ' + ST.clues[id][0])));
      root.append(el('button',{type:'button',class:'btn btn-teal',onclick:() => { if (view.pick.length !== 3) return flash(tr('Choose exactly three.','Pontosan hármat válassz.')); finishAccusation(view.pick); }}, tr('Present my case','Az érvelés bemutatása')));
    }
    return root;
  }
  const STRONG = ['C_receipt','C_synth','C_glove','C_photos','C_driver'];
  function finishAccusation(ev){
    const who = view.who.slice().sort().join('|'), whoOk = who === 'Eszter Bódi|Tibor Kerekes';
    S.ev = ev.filter(x => STRONG.includes(x)).length; S.accTries = (S.accTries || 0) + 1;
    if (whoOk && view.what) { S.f.solved = 1; enter('ending_full'); }
    else {
      S.wrong += 2; save();
      const hint = !whoOk ? tr('You accused the wrong group. Ask who had the opportunity (the card), the means (the lift and the materials) and the motive.','Rossz embereket vádoltál. Kérdezd meg, kinek volt alkalma (a kártya), eszköze (a lift és az anyagok) és indítéka.') : tr('You have the right people but the wrong story. What exactly was stolen, and what had already happened to the real painting?','A személyek jók, de a történet nem. Mit loptak el valójában, és mi történt már korábban az eredeti festménnyel?');
      S.hint = hint; enter('ending_partial');
    }
  }

  function vocabFinalView(){
    const i = S.vf.length, qs = ST.vocabFinal;
    if (i >= qs.length) { S.scene = 'results'; save(); return resultsView(); }
    const [sentence, word, meaning, opts] = qs[i];
    const root = el('section',{class:'mp-card'}, el('span',{class:'mp-eyebrow'}, tr('Case vocabulary','A nyomozás szókincse') + ' ' + (i + 1) + '/' + qs.length), el('h2',{}, tr('What does the word mean?','Mit jelent a szó?')), el('p',{class:'mp-sentence'}, sentence), el('p',{class:'mp-qask'}, tr('In this sentence, “','Ebben a mondatban a „') + word + tr('” means…','” jelentése…')));
    const fb = el('p',{class:'mp-fb',role:'status'});
    opts.slice().sort((a, b) => a.localeCompare(b)).forEach(o => { const b = el('button',{type:'button',class:'mp-opt',onclick:() => {
      const ok = o === meaning; fb.textContent = ok ? tr('Correct.','Helyes.') : tr('Not quite. The answer is: ','Nem egészen. A helyes válasz: ') + meaning + '.'; fb.className = 'mp-fb ' + (ok ? 'ok' : 'bad');
      root.querySelectorAll('.mp-opt').forEach(x => x.disabled = true); b.classList.add(ok ? 'right' : 'wrong'); S.vf.push(ok ? 1 : 0); save();
      root.append(el('button',{type:'button',class:'btn btn-teal',onclick:render}, i + 1 < qs.length ? tr('Next word','Következő szó') : tr('See your results','Eredmények')));
    }}, o); root.append(b); });
    root.append(fb); return root;
  }

  function resultsView(){
    const by = k => { const a = Object.values(S.q).filter(x => x.k === k); return [a.filter(x => x.first).length, a.length]; };
    const [rr, rt] = by('reading'), [vr, vt] = by('vocab'), [lr, lt] = by('logic'), fv = S.vf.reduce((a, b) => a + b, 0);
    const ctot = nK(); let pts = rr + vr + lr + fv + ctot * 2 + S.ev * 2 - S.wrong;
    const max = rt + vt + lt + S.vf.length + TOTAL_K * 2 + 6;
    const pct = Math.max(0, Math.round(100 * pts / max));
    const rank = pct >= 85 ? tr('Chief Investigator','Főnyomozó') : pct >= 65 ? tr('Senior Investigator','Vezető nyomozó') : pct >= 45 ? tr('Investigator','Nyomozó') : tr('Trainee Investigator','Gyakornok nyomozó');
    const root = el('section',{class:'mp-card'}, el('span',{class:'mp-eyebrow'}, tr('Case file','Esetakta')), el('h2',{}, rank), el('p',{class:'mp-big'}, pct + '%'));
    const row = (l, v) => el('li',{}, el('span',{}, l), el('b',{}, v));
    root.append(el('ul',{class:'mp-stats'},
      row(tr('Reading checks (first try)','Olvasás (elsőre)'), rr + '/' + rt), row(tr('Vocabulary in context','Szókincs szövegben'), (vr + fv) + '/' + (vt + S.vf.length)), row(tr('Reasoning questions','Következtetés'), lr + '/' + lt),
      row(tr('Contradictions found','Megtalált ellentmondások'), ctot + '/' + TOTAL_K), row(tr('Strongest evidence chosen','Legerősebb bizonyítékok'), S.ev + '/3'), row(tr('Wrong presentations and accusations','Téves bizonyíték vagy vád'), String(S.wrong))));
    const lang = GL ? GL.summary(GAME) : [];
    if (lang.length) {
      const first = lang.reduce((a, t) => a + t.ok, 0), tot = lang.reduce((a, t) => a + t.ok + t.miss, 0);
      root.append(el('h3',{}, tr('Language you met in the case','A nyomozás nyelvi pontjai')), el('p',{class:'mp-muted'}, tr('Statement lines and word choices linked to Angolon teaching targets: ','A nyilatkozatsorok és szóválasztások, Angolon tanulási célokhoz kötve: ') + first + '/' + tot + tr(' right first time. This is practice feedback, not a grade.',' elsőre helyes. Ez gyakorlási visszajelzés, nem osztályzat.')),
        el('ul',{class:'mp-list'}, GL.practiceList(GAME, 8).map(t => el('li',{}, (t.miss ? '↻ ' : '✔ ') + t.point + ' ', el('a',{href:t.href}, tr('Practise','Gyakorlás'))))));
    }
    root.append(el('h3',{}, tr('Words from the case','A nyomozás szavai')), el('p',{}, Object.keys(S.words).length ? Object.keys(S.words).map(k => k + ' (' + ST.GLOSS[k][1] + ')').join(' · ') : tr('You did not tap any words. Next time, tap the underlined ones.','Nem érintettél meg szavakat. Legközelebb próbáld ki az aláhúzottakat.')));
    root.append(el('p',{class:'mp-muted'}, tr('This game is for practice. The score is not a CEFR level and is not connected to any assessment.','Ez a játék gyakorlás. A pontszám nem CEFR-szint, és nem kapcsolódik semmilyen felméréshez.')),
      el('div',{class:'mp-choices'}, el('button',{type:'button',class:'btn btn-teal',onclick:() => { S = fresh(); if (GL) GL.reset(GAME); save(); onCover = true; render(); window.scrollTo({top:0}); }}, tr('Play again','Új játék')),
        el('a',{class:'btn',href:A.href('worlds/')}, tr('Back to Games','Vissza a játékokhoz')), el('a',{class:'btn',href:A.href('learn/textbook/') + '#/fixit'}, tr('Practise fixing mistakes','Hibajavító gyakorlás'))));
    return root;
  }

  function coverView(){
    const saved = S.scene !== 'cover' && S.scene !== 'results' ? S : null;
    const root = el('section',{class:'mp-card mp-cover'},
      el('div',{class:'mp-frame','aria-hidden':'true'}, el('div',{class:'mp-empty'}, '?')),
      el('span',{class:'mp-eyebrow'}, tr('Detective game · B2 English','Detektívjáték · B2 angol')),
      el('h1',{}, 'The Missing Painting'),
      el('p',{}, tr('A painting worth €2.4 million vanishes on opening night. Five people had a reason to be near it. You have one night, a notebook and your English. Interview suspects, read the evidence, find the contradictions and decide who is lying.','Egy 2,4 millió eurós festmény eltűnik a megnyitó estéjén. Öt embernek volt oka a közelében lenni. Egy éjszakád, egy jegyzetfüzeted és az angoltudásod van. Hallgasd ki a gyanúsítottakat, olvasd el a bizonyítékokat, találd meg az ellentmondásokat, és döntsd el, ki hazudik.')),
      el('ul',{class:'mp-facts'}, el('li',{}, '⏱ ' + tr('About 25 to 30 minutes','Kb. 25–30 perc')), el('li',{}, '📖 ' + tr('Reading, vocabulary and logic','Olvasás, szókincs és logika')), el('li',{}, '📱 ' + tr('Works on a phone, no login','Telefonon is működik, belépés nélkül'))),
      el('div',{class:'mp-choices'},
        el('button',{type:'button',class:'btn btn-teal',onclick:() => { S = fresh(); if (GL) GL.reset(GAME); onCover = false; enter('brief'); }}, saved ? tr('Start a new case','Új eset indítása') : tr('Start the case','Az eset indítása')),
        saved ? el('button',{type:'button',class:'btn',onclick:() => { onCover = false; render(); }}, tr('Continue where you stopped','Folytatás ott, ahol abbahagytad')) : null),
      el('p',{class:'mp-muted'}, tr('Your progress stays in this browser only. Nothing is sent anywhere. The story is fiction: all names and places are invented.','A haladásod csak ebben a böngészőben marad. Semmi nem kerül elküldésre. A történet kitalált: minden név és hely képzelt.')));
    return root;
  }

  /* ---------- notebook ---------- */
  function notebook(){
    const ov = $('mp-overlay'), close = () => { ov.hidden = true; ov.replaceChildren(); };
    const m = el('div',{class:'mp-modal',role:'dialog','aria-modal':'true','aria-label':tr('Notebook','Jegyzetfüzet')});
    m.append(el('h3',{}, '📓 ' + tr('Notebook','Jegyzetfüzet')), el('h4',{}, tr('Clues','Nyomok') + ' ' + nClues() + '/' + TOTAL_CLUES));
    const ids = Object.keys(S.c); m.append(ids.length ? el('ul',{class:'mp-list'}, ids.map(id => el('li',{}, el('b',{}, ST.clues[id][1] + ': '), ST.clues[id][0]))) : el('p',{class:'mp-muted'}, tr('No clues yet.','Még nincs nyom.')));
    m.append(el('h4',{}, tr('What people said','Mit mondtak')));
    const cl = Object.values(S.claims); m.append(cl.length ? el('ul',{class:'mp-list'}, cl.map(c => el('li',{}, el('b',{}, c.who + ': '), '“' + c.text + '”'))) : el('p',{class:'mp-muted'}, tr('Nobody has made a statement yet.','Még senki nem nyilatkozott.')));
    m.append(el('h4',{}, tr('Contradictions','Ellentmondások') + ' ' + nK() + '/' + TOTAL_K));
    const ks = Object.keys(S.k); m.append(ks.length ? el('ul',{class:'mp-list'}, ks.map(k => el('li',{}, '✔ ' + ST.contradictions[k]))) : el('p',{class:'mp-muted'}, tr('None found yet. Compare what people said with the evidence.','Még egy sem. Vesd össze, amit mondtak, a bizonyítékokkal.')));
    m.append(el('button',{type:'button',class:'btn',onclick:close}, tr('Close','Bezár')));
    ov.replaceChildren(m); ov.hidden = false; m.querySelector('button').focus();
  }

  function updateHeader(){
    const bar = $('mp-prog'); if (bar) bar.style.width = Math.round(100 * (nClues() + nK()) / (TOTAL_CLUES + TOTAL_K)) + '%';
    const inGame = !(onCover || S.scene === 'cover'); $('mp-top').hidden = !inGame;
  }
  function render(keepScroll){
    const main = $('mp-main'), y = window.scrollY; $('mp-gloss').hidden = true;
    let v;
    if (onCover || S.scene === 'cover') v = coverView();
    else if (S.scene === 'hub') v = hubView();
    else if (S.scene === 'vocabfinal') v = vocabFinalView();
    else if (S.scene === 'results') v = resultsView();
    else { const sc = ST.S[S.scene]; if (!sc) { S = fresh(); return render(); } sc.id = S.scene;
      if (sc.ending) { v = sceneView(sc); v.append(el('button',{type:'button',class:'btn btn-teal',onclick:() => { S.scene = 'vocabfinal'; S.vf = []; save(); render(); window.scrollTo({top:0}); }}, tr('Continue: vocabulary review','Tovább: szókincs-áttekintés'))); }
      else { v = sceneView(sc); if (sc.id === 'ending_partial') v.insertBefore(el('p',{class:'mp-fb bad'}, S.hint || ''), v.children[2]); } }
    main.replaceChildren(v); updateHeader(); if (keepScroll === true) window.scrollTo({top:y});
    if (S.scene === 'hub' || ST.S[S.scene]) save();
  }

  function labels(){ $('mp-home').textContent = '🗺️ ' + tr('Map','Térkép'); $('mp-nb').textContent = '📓 ' + tr('Notebook','Jegyzetfüzet'); const b = document.querySelector('.mp-back a'); if (b) b.textContent = tr('← Games','← Játékok'); }
  function boot(){
    document.title = 'The Missing Painting · AngolOn';
    labels();
    $('mp-nb').addEventListener('click', notebook); $('mp-home').addEventListener('click', () => { if (S.scene !== 'cover') { S.scene = 'hub'; save(); render(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('mp-overlay').hidden = true; $('mp-gloss').hidden = true; } });
    if (S.scene === 'results') { S = fresh(); }
    render();
  }
  window.addEventListener('angolon:lang', () => { labels(); render(); });
  if (document.readyState !== 'loading') setTimeout(boot, 0); else document.addEventListener('DOMContentLoaded', boot);
})();
