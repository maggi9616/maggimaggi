// Opens project pages over the current page, so the visitor's own click starts the reel with its sound.
// (Safari and Firefox only allow sound inside a click; Chrome and Edge carry the click over to the next page by themselves.)
(function () {
  var fe = null; try { fe = window.frameElement; } catch (e) {}
  var inside = !!(fe && fe.getAttribute('data-case'));
  var host = inside ? window.parent : window;
  var base = function (u) { return (String(u).split(/[?#]/)[0].split('/').pop()) || 'index.html'; };
  var isCase = function (n) { return /^Case-[\w-]+\.dc\.html$/.test(n); };
  var isHome = function (n) { return n === 'index.html' || n === 'Main.dc.html'; };

  if (inside) {
    // use the already unlocked player in place of the page's own one
    var put = function () {
      var r = document.querySelector('#dc-root .hero video.csv'), v = host.__reel; if (!r || !v || r === v) return !!(r && r === v);
      host.__reel = null; v.className = 'csv'; v.style.cssText = r.style.cssText; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      r.removeAttribute('autoplay'); r.className = ''; r.style.display = 'none'; try { r.pause(); } catch (e) {}
      r.parentNode.insertBefore(v, r); return true;
    };
    if (host.__reel) { var mo = new MutationObserver(function () { if (put()) mo.disconnect(); }); mo.observe(document, { childList: true, subtree: true }); }
  } else if (!window.__openCase) {
    var native = base(location.pathname), ov = null, slept = [], old = '', title = '';
    var ua = navigator.userAgent, chromium = !!navigator.userAgentData || (/Chrome\/\d/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
    window.__useOver = !chromium;
    var shut = function () {
      if (!ov) return; try { [].forEach.call(ov.contentDocument.querySelectorAll('video'), function (v) { v.pause(); }); } catch (e) {}
      ov.remove(); ov = null; document.documentElement.style.overflow = old; document.title = title;
      slept.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }); slept = [];
      [].forEach.call(document.querySelectorAll('.hero video.csv'), function (v) { delete v.play; if (v.dataset.up !== '1') { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }); window.focus();
    };
    var show = function (name) {
      var last = ov;
      if (!last) {
        old = document.documentElement.style.overflow; title = document.title; document.documentElement.style.overflow = 'hidden';
        [].forEach.call(document.querySelectorAll('video'), function (v) { if (!v.paused) { if (!v.closest('.hero')) slept.push(v); v.pause(); } });
        [].forEach.call(document.querySelectorAll('.hero video.csv'), function (v) { v.pause(); v.play = function () { return Promise.resolve(); }; });
      } else { try { [].forEach.call(last.contentDocument.querySelectorAll('video'), function (v) { v.pause(); }); } catch (e) {} }
      ov = document.createElement('iframe'); ov.setAttribute('data-case', name); ov.setAttribute('allow', 'autoplay; fullscreen'); ov.title = 'Project';
      ov.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;margin:0;z-index:2147483000;background:#08080A';
      ov.addEventListener('load', function () { try { if (this === ov) { document.title = this.contentDocument.title || document.title; this.contentWindow.focus(); } } catch (e) {} });
      ov.src = name; document.body.appendChild(ov); if (last) last.remove();
    };
    // called inside the visitor's click
    window.__openCase = function (name) {
      var v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); var p = v.play(); if (p && p.catch) p.catch(function () {});
      window.__reel = v; var d = ((history.state && history.state.d) || 0) + 1;
      show(name); history.pushState({ d: d }, '', name);
    };
    window.__goHome = function () {
      var d = history.state && history.state.d;
      if (isHome(native) && d) history.go(-d); else location.href = 'Main.dc.html';
    };
    window.addEventListener('popstate', function () {
      var n = base(location.pathname);
      if (n === native || (isHome(n) && isHome(native))) shut(); else if (isCase(n)) { window.__reel = null; show(n); } else location.reload();
    });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self') || a.origin !== location.origin) return;
    var n = base(a.pathname);
    if (isCase(n) && host.__useOver) { e.preventDefault(); host.__openCase(n); }
    else if (inside) { if (isHome(n) && !a.hash) { e.preventDefault(); host.__goHome(); } else if (!(a.hash && n === base(location.pathname))) { e.preventDefault(); host.location.href = a.href; } }
  });
})();
