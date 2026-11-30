/* Audio (V5.4): plays shipped MP3 files only.
   Order: the lesson's own file -> the shared AUDIO ASSET REGISTRY (exact text match) -> "Audio coming soon".
   V6.x: Emma playback buttons removed site-wide (recordings stay in the archive). The Sound Studio (#/sound) speaks through the browser's English voice. */
(function(){
  const bar = () => document.getElementById('audiobar');
  const el = new Audio(); el.preload = 'none';
  let current = null, onEndCb = null;
  const HU = () => AP.lang && AP.lang()==='hu';
  const SOON = () => HU() ? 'Hang hamarosan' : 'Audio coming soon';
  function ui(title){ bar().classList.remove('hidden'); document.getElementById('ab-title').textContent = title || ''; }
  function setPlaying(p){ document.getElementById('ab-play').textContent = p ? '❚❚' : '▶'; document.querySelectorAll('.play').forEach(b=>b.classList.toggle('on', p && b.dataset.src===current)); }
  function soon(title){ setPlaying(false); ui((title && title!=='?' ? title+' — ' : '') + '🔇 ' + SOON()); }
  AP.audio = {
    resolve(src, text){ if (src) return src; const f = window.AngolonAudio && AngolonAudio.find(text, 'en'); return f ? '../../' + f : null; },
    /* Sound Studio only: pronunciation through the browser's built-in English voice (no recordings, no install, no cost). */
    speak(text, title, onEnd){
      if (!('speechSynthesis' in window) || !text) return soon(title);
      const t = String(text).replace(/…/g,' ').replace(/^([A-Za-z])(\s*,\s*[A-Za-z])+$/, m => m.replace(/,/g,'.'));
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = parseFloat((document.getElementById('ab-rate')||{}).value) || .9;
      const vs = speechSynthesis.getVoices().filter(v => /^en[-_]GB/i.test(v.lang)), pick = vs.find(v => /female|serena|kate|martha|stephanie|amy|emma|libby|sonia|google uk english female/i.test(v.name)) || vs[0] || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang));
      if (pick) u.voice = pick; u.onend = () => { setPlaying(false); onEnd && onEnd(); }; ui(title || text); setPlaying(true); speechSynthesis.speak(u);
    },
    play(src, text, title, onEnd){
      if (!AP.studio()) return;
      return AP.audio.speak(text || title, title, onEnd);
    },
    _oldPlay(src, text, title, onEnd){
      onEndCb = onEnd || null;
      if (!src) { const q = AP.audio.letterSeq(text); if (q) return AP.audio.playSeq(q, title, onEnd); }
      const s = AP.audio.resolve(src, text);
      if (current === s && s && !el.paused) { el.pause(); setPlaying(false); return; }
      current = s; ui(title);
      if (!s) return soon(title);
      el.src = s; el.playbackRate = parseFloat(document.getElementById('ab-rate').value) || 1;
      el.onerror = () => { if (src && text) { const r = AP.audio.resolve(null, text); if (r && r !== s) { current = r; el.src = r; el.play().then(()=>setPlaying(true)).catch(()=>soon(title)); return; } } soon(title); };
      el.play().then(()=>setPlaying(true)).catch(()=>soon(title));
    },
    /* V5.6: spelling = sequence of the dedicated letter-name clips (never TTS of "C-A-T"). files = array of site-root paths. */
    playSeq(files, title, onEnd){ if (AP.studio()) return AP.audio.speak(title, title, onEnd); return;
    },
    _oldSeq(files, title, onEnd){
      let i = 0; if (!files || !files.length) return soon(title); ui(title);
      const next = () => { if (i >= files.length) { setPlaying(false); onEnd && onEnd(); return; } el.src = '../../' + files[i++]; el.onended = () => setTimeout(next, 280); el.onerror = () => soon(title); el.play().then(()=>setPlaying(true)).catch(()=>soon(title)); };
      current = null; next();
    },
    letterSeq(text){ const t = String(text||'').trim(); if (!/^[A-Za-z](\s*,\s*[A-Za-z])+$/.test(t)) return null; const m = window.ANGOLON_AUDIO||{}; const f = t.split(/\s*,\s*/).map(L => m[AngolonAudio.fnv('en|'+L.toUpperCase())]); return f.every(Boolean) ? f : null; },

    has(src, text){ return AP.studio() ? !!text : false &&  !!(src || AP.audio.letterSeq(text) || AP.audio.resolve(src, text)); },
    stop(){ el.pause(); try { speechSynthesis.cancel(); } catch(e){} setPlaying(false); }
  };
  el.ontimeupdate = () => { const f = document.getElementById('ab-fill'); if (el.duration) f.style.width = (100*el.currentTime/el.duration)+'%'; };
  el.onended = () => { setPlaying(false); onEndCb && onEndCb(); };
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('ab-play').onclick = () => { if (!el.src) return; if (el.paused) { el.play(); setPlaying(true);} else { el.pause(); setPlaying(false);} };
    document.getElementById('ab-close').onclick = () => { AP.audio.stop(); bar().classList.add('hidden'); };
    document.getElementById('ab-rate').onchange = e => { el.playbackRate = parseFloat(e.target.value); };
  });
})();
