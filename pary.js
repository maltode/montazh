// «Было и стало»: в одном файле рядом лежат исходник и готовый ролик, поэтому они всегда идут кадр в кадр.
// До нажатия видны только две картинки. Звук: левый канал исходника, правый канал готового, громче тот, которого видно больше.
(function () {
  var pary = [].slice.call(document.querySelectorAll('.para')), seychas = null, zv = null;
  var tiho = !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AC = window.AudioContext || window.webkitAudioContext;
  function zvuk() { if (!zv && AC) { try { zv = new AC(); } catch (e) {} } if (zv && zv.state === 'suspended') zv.resume(); return zv; }

  pary.forEach(function (p) {
    var okno = p.querySelector('.okno'), range = p.querySelector('input'), play = p.querySelector('.pp'), txt = play.querySelector('span');
    var sloi = p.querySelectorAll('.sloj'), kn = p.querySelectorAll('.yar'), v = null, gB, gS, tG = 0, tyanut = false;
    p.stop = function () { if (v && !v.paused) v.pause(); };

    function stavit(x, myagko) {
      x = Math.max(0, Math.min(100, x)); range.value = x;
      okno.classList.toggle('myagko', !!myagko); okno.style.setProperty('--x', x + '%');
      range.setAttribute('aria-valuetext', x > 95 ? 'видно исходную запись' : x < 5 ? 'видно готовый ролик' : 'видно половину исходника и половину ролика');
      kn[0].setAttribute('aria-pressed', x > 95); kn[1].setAttribute('aria-pressed', x < 5);
      if (gB) { var t = zv.currentTime; gB.gain.setTargetAtTime(x > 50 ? 1 : 0, t, .04); gS.gain.setTargetAtTime(x > 50 ? 0 : 1, t, .04); }
    }
    function risuj() {
      if (!v || v.readyState < 2) return;
      var W = v.videoWidth, H = v.videoHeight, bok = p.dataset.stek === 'h', w = bok ? W / 2 : W, h = bok ? H : H / 2;
      sloi.forEach(function (s) {
        var i = s.classList.contains('b') ? 0 : 1, c = s.querySelector('canvas'); if (c.width !== w) { c.width = w; c.height = h; }
        c.getContext('2d').drawImage(v, bok ? i * w : 0, bok ? 0 : i * h, w, h, 0, 0, w, h);
      });
      okno.classList.add('idet');
    }
    function krug() { risuj(); if (v.paused) return; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(krug); else requestAnimationFrame(krug); }
    function znak(s) { play.dataset.s = s; txt.textContent = s === 'gruz' ? 'Загружаю' : s === 'idet' ? 'Пауза' : s === 'net' ? 'Не загрузилось, ещё раз' : 'Смотреть'; okno.classList.toggle('igraet', s === 'idet'); }
    function sozdat() {
      v = document.createElement('video'); v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = p.dataset.src;
      try {
        var src = zvuk().createMediaElementSource(v), sp = zv.createChannelSplitter(2); gB = zv.createGain(); gS = zv.createGain();
        src.connect(sp); sp.connect(gB, 0); sp.connect(gS, 1); gB.connect(zv.destination); gS.connect(zv.destination); stavit(+range.value);
      } catch (e) { gB = gS = null; v.muted = true; }
      v.addEventListener('playing', function () { clearTimeout(tG); znak('idet'); krug(); });
      v.addEventListener('pause', function () { clearTimeout(tG); znak(''); });
      v.addEventListener('waiting', function () { clearTimeout(tG); tG = setTimeout(function () { znak('gruz'); }, 350); });
      v.addEventListener('error', function () { clearTimeout(tG); v = null; gB = gS = null; znak('net'); });
    }
    function pusk() {
      if (v && !v.paused) { v.pause(); return; }
      pary.forEach(function (q) { if (q !== p) q.stop(); });
      if (!v) sozdat(); zvuk(); clearTimeout(tG); tG = setTimeout(function () { znak('gruz'); }, 350);
      var r = v.play(); if (r) r.catch(function (e) { if (e.name === 'NotAllowedError') { clearTimeout(tG); znak(''); } });
      seychas = p;
    }

    // Палец вбок двигает границу, вверх и вниз прокручивает страницу, короткое касание запускает
    var x0 = 0, y0 = 0, bylPuti = false;
    function gde(e) { var r = okno.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    okno.addEventListener('pointerdown', function (e) { if (e.target.closest('button') || e.button) return; okno.classList.remove('pokaz'); tyanut = true; bylPuti = false; x0 = e.clientX; y0 = e.clientY; });
    okno.addEventListener('pointermove', function (e) {
      if (!tyanut) return;
      if (!bylPuti && Math.abs(e.clientX - x0) > 5) { bylPuti = true; try { okno.setPointerCapture(e.pointerId); } catch (_) {} }
      if (bylPuti) stavit(gde(e));
    });
    okno.addEventListener('pointerup', function (e) { if (tyanut && !bylPuti && Math.abs(e.clientY - y0) < 8) pusk(); tyanut = false; });
    okno.addEventListener('pointercancel', function () { tyanut = false; });
    range.addEventListener('input', function () { stavit(+range.value); });
    play.addEventListener('click', pusk);
    kn[0].addEventListener('click', function () { stavit(100, true); }); kn[1].addEventListener('click', function () { stavit(0, true); });
    // Когда пара впервые видна, граница сама едет от «Было» к «Стало»
    p.pokazat = function () { if (p.bylPokaz) return; p.bylPokaz = true; if (+range.value !== 100) return; okno.classList.add('pokaz'); stavit(+p.dataset.stop || 24); setTimeout(function () { okno.classList.remove('pokaz'); }, 2200); };
    stavit(tiho ? +p.dataset.stop || 24 : 100); if (tiho) p.bylPokaz = true;
  });

  // Ушёл с экрана или открыл ролик: пара замолкает
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.intersectionRatio < .15) e.target.stop(); if (e.intersectionRatio > .55) e.target.pokazat(); }); }, { threshold: [0, .15, .55, .8] }); pary.forEach(function (p) { io.observe(p); }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) pary.forEach(function (p) { p.stop(); }); });
  document.addEventListener('click', function (e) { if (e.target.closest('.card')) pary.forEach(function (p) { p.stop(); }); }, true);

  // На телефоне видна одна пара, кнопки сверху её меняют
  var vyb = document.querySelectorAll('.pary-vybor .chip');
  vyb.forEach(function (c, i) { c.addEventListener('click', function () { vyb.forEach(function (k, j) { k.setAttribute('aria-pressed', i === j); pary[j].classList.toggle('vidno', i === j); if (i !== j) pary[j].stop(); }); }); });
})();
