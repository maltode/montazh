// Плеер рилсов: одно видео на всю ленту, поэтому два звука сразу невозможны.
// До нажатия на обложку ни один ролик не скачивается. Без скрипта обложка просто откроет файл.
(function () {
  var dlg = document.getElementById('pleer');
  var works = [].slice.call(document.querySelectorAll('.work'));
  var fly = document.querySelector('.fly');
  var cena = document.getElementById('cena');
  var tiho = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Фон страницы берёт оттенок ролика, который сейчас в середине экрана
  function fon() {
    var c = innerHeight / 2, luch = null, d = 1e9;
    works.forEach(function (w) {
      var r = w.firstElementChild.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - c) + Math.abs(r.left + r.width / 2 - innerWidth / 2) / 8;
      if (k < d) { d = k; luch = w; }
    });
    var niz = cena.getBoundingClientRect().top < innerHeight * .7;
    if (luch) document.body.style.setProperty('--tint', luch.dataset.ton);
    fly.classList.toggle('on', scrollY > innerHeight * .6 && !niz);
  }
  var zhdu = false;
  function skoro() { if (!zhdu) { zhdu = true; requestAnimationFrame(function () { zhdu = false; fon(); }); } }
  addEventListener('scroll', skoro, { passive: true }); addEventListener('resize', skoro); fon();

  if (!dlg || !dlg.showModal) return;
  var lenta = document.getElementById('lenta'), schet = document.getElementById('schet'), im = document.getElementById('im');
  var hochu = document.getElementById('hochu'), hod = document.getElementById('hod'), zvuk = document.getElementById('zvuk');
  var skach = hod.querySelector('u'), ide = hod.querySelector('s');
  var v = document.createElement('video'), sl = [], cur = -1, tGruz = 0, otkryl = null, besZvuka = false;
  v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';

  works.forEach(function (w, i) {
    var a = w.querySelector('.cover'), s = document.createElement('section');
    s.className = 'sl';
    s.innerHTML = '<div class="kadr"><img alt="" decoding="async" loading="lazy"><div class="gruz">Загружаю ролик</div><div class="pauza"><svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg></div><div class="oshibka">Ролик не загрузился. <a href="">Открыть файлом</a></div></div>';
    s.querySelector('a').href = a.href;
    s.querySelector('a').addEventListener('click', function (e) { e.stopPropagation(); });
    s.addEventListener('click', function () { if (cur === i) pauza(); });
    lenta.appendChild(s); sl.push(s);
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); otkryt(i); });
  });

  // Медленная связь: берём лёгкую копию ролика (540 на 960, файл рядом с окончанием -l). Скорость узнаём по обложкам, которые уже пришли
  function medlenno() {
    var c = navigator.connection, luchshe = 0;
    if (c && c.saveData) return true;
    try { performance.getEntriesByType('resource').forEach(function (e) { var ms = e.responseEnd - e.responseStart; if (/\.webp/.test(e.name) && e.transferSize > 12000 && ms > 0) luchshe = Math.max(luchshe, e.transferSize * 8 / ms); }); } catch (e) {}
    return luchshe ? luchshe < 5000 : innerWidth < 700 || !!c && c.downlink < 3;   // килобиты в секунду; не узнали, значит на телефоне лёгкая
  }
  var legko = false, sMesta = 0;
  function adres(i) { var h = works[i].querySelector('.cover').href; return legko ? h.replace(/\.mp4$/, '-l.mp4') : h; }
  function naLegkuyu() { sMesta = v.currentTime; legko = true; v.className = ''; sl[cur].classList.add('gruzit'); v.src = adres(cur); igrat(); }

  function vysota() { return lenta.clientHeight || 1; }
  function igrat() {
    var p = v.play();
    if (p) p.catch(function (e) {
      if (e.name !== 'NotAllowedError') return;         // ролик сменили раньше, чем он начался
      if (!v.muted) { v.muted = true; znak(); igrat(); } else sl[cur].classList.add('stoit');
    });
  }
  function vkl(i) {
    if (i === cur || !sl[i]) return;
    v.pause(); clearTimeout(tGruz);
    if (sl[cur]) sl[cur].classList.remove('stoit', 'gruzit', 'ne-vyshlo');
    cur = i;
    [i - 1, i, i + 1].forEach(function (k) { if (sl[k]) { var g = sl[k].querySelector('img'); if (!g.src) { g.loading = 'eager'; g.src = works[k].querySelector('img').currentSrc || works[k].querySelector('img').src; } } });
    v.className = ''; skach.style.transform = ide.style.transform = 'scaleX(0)';
    sl[i].firstElementChild.insertBefore(v, sl[i].querySelector('.gruz'));
    v.muted = besZvuka; znak();
    if (!legko) legko = medlenno();
    sMesta = 0; v.src = adres(i);
    tGruz = setTimeout(function () { sl[cur].classList.add('gruzit'); }, 350);
    igrat();
    schet.textContent = (i + 1) + ' из ' + sl.length;
    im.innerHTML = '<b></b>'; im.firstChild.textContent = works[i].querySelector('h2').textContent;
    im.appendChild(document.createTextNode(works[i].querySelector('.dlya').textContent));
    hochu.href = 'https://t.me/axtoya?text=' + encodeURIComponent('Здравствуйте! Хочу ролик как «' + im.firstChild.textContent + '».');
    document.getElementById('nazad').disabled = i === 0; document.getElementById('dalshe').disabled = i === sl.length - 1;
  }
  function pauza() { if (v.paused) { sl[cur].classList.remove('stoit'); igrat(); } else { v.pause(); sl[cur].classList.add('stoit'); } }
  function znak() { zvuk.setAttribute('aria-pressed', v.muted ? 'true' : 'false'); zvuk.setAttribute('aria-label', v.muted ? 'Включить звук' : 'Выключить звук'); zvuk.querySelector('use').setAttribute('href', v.muted ? '#i-mute' : '#i-sound'); }
  function k(i) { lenta.scrollTo({ top: i * vysota(), behavior: tiho ? 'auto' : 'smooth' }); }

  function otkryt(i) {
    otkryl = works[i].querySelector('.cover');
    dlg.showModal(); document.documentElement.classList.add('zakryt');
    lenta.scrollTop = i * vysota();
    vkl(i);
    history.pushState({ pleer: 1 }, '');
  }
  function zakryt() {
    if (!dlg.open) return;
    var i = cur;
    v.pause(); v.removeAttribute('src'); v.load(); clearTimeout(tGruz);
    sl.forEach(function (s) { s.classList.remove('stoit', 'gruzit', 'ne-vyshlo'); });
    cur = -1; dlg.close(); document.documentElement.classList.remove('zakryt');
    var a = works[i] && works[i].querySelector('.cover');
    if (a) { a.scrollIntoView({ block: 'center', behavior: 'auto' }); a.focus({ preventScroll: true }); }
  }
  addEventListener('popstate', zakryt);
  function nazadVStranicu() { if (history.state && history.state.pleer) history.back(); else zakryt(); }
  document.getElementById('zakr').addEventListener('click', nazadVStranicu);
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); nazadVStranicu(); });

  // Свайп: лента прокручивается сама, а мы следим, какой ролик занял больше половины экрана
  lenta.addEventListener('scroll', function () { if (cur >= 0) vkl(Math.max(0, Math.min(sl.length - 1, Math.round(lenta.scrollTop / vysota())))); }, { passive: true });
  // Колесо мыши: один поворот, один ролик
  var zanyato = 0;
  lenta.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (Math.abs(e.deltaY) < 8 || Date.now() < zanyato) return;
    var n = cur + (e.deltaY > 0 ? 1 : -1); if (n < 0 || n >= sl.length) return;
    zanyato = Date.now() + 700; k(n);
  }, { passive: false });
  addEventListener('resize', function () { if (cur >= 0) lenta.scrollTop = cur * vysota(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); k(Math.min(cur + 1, sl.length - 1)); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); k(Math.max(cur - 1, 0)); }
    else if (e.key === ' ' && !/BUTTON|A/.test(e.target.tagName)) { e.preventDefault(); pauza(); }
  });
  document.getElementById('nazad').addEventListener('click', function () { k(cur - 1); });
  document.getElementById('dalshe').addEventListener('click', function () { k(cur + 1); });
  zvuk.addEventListener('click', function () { v.muted = besZvuka = !v.muted; znak(); if (v.paused) pauza(); });

  v.addEventListener('loadedmetadata', function () { if (sMesta) { v.currentTime = sMesta; sMesta = 0; } });
  v.addEventListener('playing', function () { clearTimeout(tGruz); v.className = 'on'; if (sl[cur]) sl[cur].classList.remove('gruzit', 'stoit'); });
  v.addEventListener('waiting', function () {
    if (!legko && cur >= 0 && v.currentTime > .3 && !v.seeking) return naLegkuyu();   // встал посреди показа: связь не тянет
    clearTimeout(tGruz); tGruz = setTimeout(function () { if (sl[cur]) sl[cur].classList.add('gruzit'); }, 350); });
  v.addEventListener('error', function () { if (cur < 0 || !v.getAttribute('src')) return; clearTimeout(tGruz); sl[cur].classList.remove('gruzit'); sl[cur].classList.add('ne-vyshlo'); });
  function polosa() { if (!v.duration) return; if (v.buffered.length) skach.style.transform = 'scaleX(' + v.buffered.end(v.buffered.length - 1) / v.duration + ')'; ide.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'; }
  v.addEventListener('timeupdate', polosa); v.addEventListener('progress', polosa);
  function motat(e) { if (!v.duration) return; var r = hod.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(.999, (e.clientX - r.left) / r.width)) * v.duration; polosa(); }
  hod.addEventListener('pointerdown', function (e) { hod.setPointerCapture(e.pointerId); motat(e); });
  hod.addEventListener('pointermove', function (e) { if (hod.hasPointerCapture(e.pointerId)) motat(e); });

  document.addEventListener('visibilitychange', function () { if (document.hidden && cur >= 0 && !v.paused) { v.pause(); sl[cur].classList.add('stoit'); } });
  if (history.state && history.state.pleer) history.replaceState(null, '');
})();
