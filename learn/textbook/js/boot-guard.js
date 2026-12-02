/* Boot guard: the textbook starts only after ~35 blocking scripts have loaded. If a transient network or server problem drops one,
   the page used to show "Loading…" forever. This guard notices that, reloads once, and if it still fails shows a clear message with a retry button. */
(function(){
  var K = 'ap.bootretry', done = false;
  function lang(){ try { return localStorage.getItem('angolon.lang') || localStorage.getItem('ap.lang') || 'hu'; } catch(e){ return 'hu'; } }
  function check(){
    if (done) return; var a = document.getElementById('app'); if (!a) return;
    if (!a.querySelector('.loading')) { done = true; try { sessionStorage.removeItem(K); } catch(e){} return; }
    done = true; var tried = false; try { tried = sessionStorage.getItem(K) === '1'; if (!tried) sessionStorage.setItem(K, '1'); } catch(e){ tried = true; }
    if (!tried) { location.reload(); return; }
    var hu = lang() !== 'en';
    a.innerHTML = '<div class="note"><b>' + (hu ? 'Az oldal nem töltődött be teljesen.' : 'The page did not finish loading.') + '</b> ' + (hu ? 'Valószínűleg átmeneti hálózati hiba volt. Ellenőrizd a kapcsolatot, majd próbáld újra.' : 'This is usually a temporary network problem. Check your connection and try again.') + '</div><p><button class="btn" type="button" id="boot-retry">' + (hu ? 'Újrapróbálás' : 'Try again') + '</button></p>';
    var b = document.getElementById('boot-retry'); if (b) b.onclick = function(){ try { sessionStorage.removeItem(K); } catch(e){} location.reload(); };
  }
  window.addEventListener('load', function(){ setTimeout(check, 2500); });
  setTimeout(check, 15000);
})();
