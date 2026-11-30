/* Small DOM helpers + component registry. Components: AP.components[name] = (mountEl, props, ctx) => void */
(function(){
  AP.components = {};
  AP.register = (name, fn) => { AP.components[name] = fn; };
  AP.h = (tag, attrs={}, ...kids) => { const e = document.createElement(tag);
    for (const [k,v] of Object.entries(attrs||{})) { if (k==='class') e.className=v; else if (k==='html') e.innerHTML=v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v!==false && v!=null) e.setAttribute(k, v===true?'':v); }
    for (const k of kids.flat()) if (k!=null) e.append(k.nodeType ? k : document.createTextNode(k)); return e; };
  AP.esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  AP.studio = () => /^#\/sound(\/|$)/.test(location.hash);
  AP.playBtn = (src, text, title) => { if (!AP.studio()) return AP.h('span',{hidden:true}); const ok = !AP.audio || !AP.audio.has || AP.audio.has(src, text); const b = AP.h('button',{class:'play'+(ok?'':' soon'),'aria-label':ok?'Listen':'Audio coming soon',title:ok?'Listen':'Audio coming soon / Hang hamarosan'}, ok?'▶':'🔇'); b.dataset.src = src||''; b.onclick = (e)=>{ e.stopPropagation(); AP.audio.play(src, text, title); }; return b; };
  AP.state = { get(k, d){ try { return JSON.parse(localStorage.getItem('ap.'+k)) ?? d; } catch(e){ return d; } }, set(k, v){ localStorage.setItem('ap.'+k, JSON.stringify(v)); } };
  /* Component loader: every interactive component lives in its own script. If a script did not load (cache, network hiccup,
     partial deploy), AP.mount loads it once on demand and mounts again, instead of leaving "Component not found" on the page. */
  AP.componentFiles = {"make-card": "js/components/making.js", "cost-calculator": "js/components/making.js", "slicer-sim": "js/components/making.js", "filament-chooser": "js/components/making.js", "schedule-planner": "js/components/making.js", "character-card": "js/components/making.js", "team-builder": "js/components/making.js", "portal-demo": "js/components/portal.js", "library": "js/components/portal.js", "model-viewer": "js/components/viewer.js", "ai-sorter": "js/components/sorters.js", "format-sorter": "js/components/sorters.js", "trouble-matcher": "js/components/sorters.js", "hazard-spotter": "js/components/sorters.js", "parts-explorer": "js/components/sorters.js", "gear-sim": "js/components/mechanisms.js", "lever-sim": "js/components/mechanisms.js", "thread-demo": "js/components/mechanisms.js", "hinge-demo": "js/components/mechanisms.js", "ruler-trainer": "js/components/mechanisms.js", "pathway-picker": "js/components/basic.js", "level-check": "js/components/basic.js", "quiz": "js/components/basic.js", "vocab-practice": "js/components/basic.js", "speak-timer": "js/components/basic.js", "sequence-sorter": "js/components/basic.js", "spec-demo": "expansion/expansion.js", "v54-levels": "expansion/v54-widgets.js", "v54-roleplay": "expansion/v54-widgets.js", "v54-talk": "expansion/v54-widgets.js", "v54-frame": "expansion/v54-widgets.js", "v54-slicer": "expansion/v54-widgets.js", "v54-habit": "expansion/v54-widgets.js", "v54-pack": "expansion/v54-widgets.js", "v54-stall": "expansion/v54-widgets.js", "v54-split": "expansion/v54-widgets.js", "v54-ramp": "expansion/v54-widgets.js", "v54-scale": "expansion/v54-widgets.js", "v54-story": "expansion/v54-widgets.js", "v54-panels": "expansion/v54-widgets.js", "v54-prompt": "expansion/v54-widgets.js", "v54-poster": "expansion/v54-widgets.js"};
  const loading = {};
  function lazyLoad(name, then){ const f = AP.componentFiles[name]; if (!f) return false; const src = f + '?v=61&r=' + Date.now();
    (loading[f] = loading[f] || new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = rej; document.head.append(s); })).then(then, () => then(true)); return true; }
  AP.mount = (name, el, props, ctx) => { const c = AP.components[name];
    if (!c) { const note = AP.h('p',{class:'note'}, (AP.t?AP.t('comp.loading','Loading this activity…'):'Loading this activity…'));
      el.append(note);
      const ok = lazyLoad(name, failed => { note.remove(); if (!failed && AP.components[name]) AP.mount(name, el, props, ctx); else el.append(AP.h('p',{class:'note'}, 'This activity could not be loaded. Please reload the page (Ctrl/Cmd+Shift+R).')); });
      if (!ok) { note.textContent = 'This activity is not available: ' + name; } return; }
    try { c(el, props||{}, ctx||{}); } catch(e) { console.error(e); el.append(AP.h('p',{class:'badc'},'Component error: '+e.message)); } };
  AP.pathway = id => (AP_DATA.curriculum.pathways.find(p=>p.id===id) || {});
  AP.tags = ids => ids.map(id => AP.h('span',{class:'tag',style:'background:'+AP.pathway(id).color}, id+' · '+AP.pathway(id).title));
})();
