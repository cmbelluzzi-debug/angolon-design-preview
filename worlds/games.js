/* Renders the Games page sections from window.ANGOLON_GAMES. DOM only (no innerHTML). */
(function(){
  const A = window.Angolon, G = window.ANGOLON_GAMES || [], ENV = window.ANGOLON_GAMES_ENV || {};
  const el = (tag, attrs, ...kids) => { const n = document.createElement(tag); for (const k in (attrs || {})) { const v = attrs[k]; if (k === 'class') n.className = v; else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v); } kids.flat().forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c)); }); return n; };
  const lang = () => (A && A.lang && A.lang() === 'en') ? 'en' : 'hu';
  const T = v => v == null ? '' : typeof v === 'string' ? v : v[lang()] || v.en || '';
  const L = {launch:['Launch game','Játék indítása'], level:['Level','Szint'], time:['Time','Idő'], mode:['Mode','Mód'], edu:['What you practise','Mit gyakorolsz'], student:['Student creation','Diák alkotása'], by:['by','készítette'], classOnly:['Class use only for now. Ask your teacher to open it.','Egyelőre csak órai használatra. Kérd meg a tanárod, hogy nyissa meg.'], learn:['Learning layer','Tanulási réteg']};
  const t = k => L[k][lang() === 'en' ? 0 : 1];
  function card(g){
    const locked = ENV.public && g.public === false, pic = g.art && g.art.img && !locked ? el('img', {class:'pic contain', src:A.href(g.art.img), alt:'', loading:'lazy'}) : el('div', {class:'pic emoji', style:'display:grid;place-items:center;font-size:2.6rem;background:linear-gradient(160deg,#e9dfca,#ddd0b3)'}, (g.art && g.art.emoji) || '🎮');
    const credit = g.student && g.student.credit && g.student.credit.approved && g.student.credit.display ? ' · ' + t('by') + ' ' + g.student.credit.display : '';
    const meta = [['level', T(g.level)], ['time', T(g.time)], ['mode', T(g.mode)]].filter(m => m[1]).map(m => el('span', {class:'tag ok', title:t(m[0])}, t(m[0]) + ': ' + m[1]));
    return el('article', {class:'card media game-card', 'data-game':g.id}, pic, el('div', {class:'body'},
      g.cat === 'student' ? el('span', {class:'tag ext'}, t('student') + credit) : null, el('h3', {}, T(g.title)), el('p', {}, T(g.tagline)),
      el('div', {class:'game-meta'}, meta), el('p', {class:'note game-edu'}, el('b', {}, t('edu') + ': '), T(g.edu)),
      g.learning && T(g.learning) ? el('p', {class:'muted game-learning'}, t('learn') + ': ' + T(g.learning)) : null,
      locked ? el('p', {class:'note info'}, t('classOnly')) : el('a', {class:'btn btn-teal game-launch', href:A.href(g.href)}, '▶ ' + t('launch'))));
  }
  function render(){
    [['games-play', 'play'], ['games-student', 'student']].forEach(([id, cat]) => { const box = document.getElementById(id); if (!box) return; box.replaceChildren(...G.filter(g => g.cat === cat && g.status !== 'unlinked').map(card)); });
  }
  const go = () => render(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go); if (A && document.readyState !== 'loading') setTimeout(go, 0); else document.addEventListener('DOMContentLoaded', () => setTimeout(go, 0));
})();
