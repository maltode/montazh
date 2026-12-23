// Комната, где светят только ролики. Часть 1: стена, свет и тихое оживление. Часть 2 (ниже): плеер.
(function () {
  var G = window.STENA; if (!G) return;
  var root = document.documentElement, zal = document.getElementById('zal'), st = document.getElementById('stena'), li = G.li, n = G.n;
  var tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mysh = matchMedia('(hover: hover) and (pointer: fine)');
  var c = navigator.connection || {};
  var sej = document.getElementById('sej'), slova = [].slice.call(document.querySelectorAll('#zag span'));
  var stroki = [], okno = document.getElementById('okno');
  [].forEach.call(document.querySelectorAll('#spisok a'), function (a) { stroki[+a.dataset.r] = a; });
  var bs = document.querySelector('.stalo'), vBs = false;
  var pos = 0, cel = 0, gorit = 0, navel = -1, vZale = true, vOkne = false, otkryt = false;

  /* ---------- Свет: маленькие размытые пятна с цветом обложки или живого кадра ---------- */
  var holst = document.getElementById('svet'), x = holst.getContext('2d'), pyatna = [], cveta = [], glub = [], yark = [], zapal = [];
  var kr = document.createElement('canvas'); kr.width = 6; kr.height = 10; var kx = kr.getContext('2d', { willReadFrequently: true });
  function pyatno(src, i) {                                   // кадр 6 на 10 точек, цвет сочнее, края мягкие
    try { kx.drawImage(src, 0, 0, 6, 10); var d = kx.getImageData(0, 0, 6, 10), a = d.data; } catch (e) { return; }
    var r = 0, g = 0, b = 0, v = 0;
    for (var k = 0; k < a.length; k += 4) {
      var L = .3 * a[k] + .59 * a[k + 1] + .11 * a[k + 2];
      for (var j = 0; j < 3; j++) a[k + j] = Math.max(0, Math.min(255, L + (a[k + j] - L) * 1.9));
      var mx = Math.max(a[k], a[k + 1], a[k + 2]), mn = Math.min(a[k], a[k + 1], a[k + 2]), ves = (mx - mn + 12) * mx;
      r += a[k] * ves; g += a[k + 1] * ves; b += a[k + 2] * ves; v += ves;
    }
    kx.putImageData(d, 0, 0);
    var p = pyatna[i] || (pyatna[i] = document.createElement('canvas')); p.width = p.height = 64;
    var q = p.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(kr, 4, 0, 56, 64);
    var m = q.createRadialGradient(32, 32, 3, 32, 32, 32); m.addColorStop(0, '#000'); m.addColorStop(.42, 'rgba(0,0,0,.82)'); m.addColorStop(.6, 'rgba(0,0,0,.42)'); m.addColorStop(.8, 'rgba(0,0,0,.12)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(0, 0, 64, 64);
    r /= v; g /= v; b /= v; var M = Math.max(r, g, b, 1), t = .27;   // светлый оттенок для букв и глубокий для фона
    var s = function (z) { return Math.round((z * 255 / M) * (1 - t) + 255 * t); }, gl = function (z) { return Math.round(z * 104 / M); };
    var nov = [s(r), s(g), s(b)]; cveta[i] = cveta[i] && zivoj === i ? nov.map(function (z, k) { return Math.round(cveta[i][k] * .7 + z * .3); }) : nov; glub[i] = [gl(r), gl(g), gl(b)];
  }
  var rgb = function (a, o) { return o === undefined ? 'rgb(' + a + ')' : 'rgba(' + a + ',' + o + ')'; };
  var sX = 0, sY = 0, zW = 0, zH = 0, kor = [];
  function razmery() {
    G.mera(); zW = zal.clientWidth; zH = zal.clientHeight; sY = st.offsetTop;
    holst.width = zW < 700 ? 72 : 176; holst.height = Math.round(holst.width * zH / zW);
    kor = slova.map(function (e) { var r = e.getBoundingClientRect(); return { l: r.left, w: r.width }; });
  }
  function svet() {
    var k = holst.width / zW; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, holst.width, holst.height); x.globalCompositeOperation = 'screen';
    var niz = sY + G.top + G.h, stopy = [];
    G.mesta.forEach(function (m, i) {
      if (!pyatna[i] || !m.vid) return;
      var sila = (yark[i] || 0) * (zapal[i] || 0) * m.vid, w = m.w, h = m.h, cy = sY + G.top + G.h / 2;
      var stena = function (a, b, o) { x.globalAlpha = Math.min(1, o) * (zapal[i] || 0); x.drawImage(pyatna[i], (m.x - w * a / 2) * k, (cy - h * b / 2) * k, w * a * k, h * b * k); };
      stena(3.8, 1.9, .3 + .62 * sila); if (sila > .5) { stena(5.6, 2.5, .5 * sila); stena(2.5, 1.5, .55 * sila); }     // стена: свой свет, а у главного ещё дальний и ближний
      x.globalAlpha = Math.min(1, .3 + .7 * sila) * (zapal[i] || 0);
      x.drawImage(pyatna[i], (m.x - w * 1.8) * k, (niz - h * .1) * k, w * 3.6 * k, h * .46 * k);                     // пол
      if (m.a < 3.7) stopy.push([m.x, cveta[i], zapal[i] || 0]);
    });
    stopy.sort(function (a, b) { return a[0] - b[0]; });
    slova.forEach(function (e, j) {
      if (!stopy.length) return;
      var g = stopy.map(function (s) { var z = s[1].map(function (v) { return Math.round(v * (.8 + .2 * s[2])); }); return rgb(z) + ' ' + ((s[0] - kor[j].l) / kor[j].w * 100).toFixed(1) + '%'; });
      if (g.length < 2) g.push(g[0]);
      e.style.backgroundImage = 'linear-gradient(to bottom,rgba(14,21,20,.26),rgba(14,21,20,0) 72%),linear-gradient(90deg,' + g.join(',') + ')';
    });
  }
  function ton(i) { if (!cveta[i]) return; root.style.setProperty('--l', rgb(cveta[i])); root.style.setProperty('--l2', rgb(glub[i])); }

  /* ---------- Кадр: движение стены и разгорание света ---------- */
  var idet = false, t0 = 0, mx = 0, mxs = 0, gotovo = 0;
  function kadr(t) {
    var dt = Math.min(48, t - t0 || 16) / 1000, eshche = false; t0 = t;
    if (!tyanut) { var r = cel - pos; if (Math.abs(r) > .0008) { pos += tiho ? r : r * (1 - Math.exp(-dt * 7.5)); eshche = true; } else pos = cel; }
    var q = mx - mxs; if (Math.abs(q) > .002) { mxs += q * (1 - Math.exp(-dt * 4)); eshche = true; }
    G.mesto(pos + mxs * .1);
    for (var i = 0; i < n; i++) {
      var nado = i === gorit ? 1 : Math.max(0, .42 - G.mesta[i].a * .07), z = nado - (yark[i] || 0);
      if (Math.abs(z) > .01) { yark[i] = (yark[i] || 0) + z * (tiho ? 1 : 1 - Math.exp(-dt * 6)); eshche = true; } else yark[i] = nado;
      if (pyatna[i] && (zapal[i] || 0) < 1) { if (tiho || t - gotovo > 80 + G.mesta[i].a * 130) zapal[i] = Math.min(1, (zapal[i] || 0) + (tiho ? 1 : dt * 2.2)); eshche = true; }
    }
    svet();
    if (eshche || tyanut) requestAnimationFrame(kadr); else idet = false;
  }
  function pusk() { if (!idet) { idet = true; t0 = performance.now(); requestAnimationFrame(kadr); } }

  /* ---------- Какой ролик сейчас включён ---------- */
  function podpis(i) { var d = li[i].dataset; sej.dataset.i = i; sej.innerHTML = '<b></b><span></span>'; sej.firstChild.textContent = d.t; sej.lastChild.textContent = d.f + ', ' + d.d; }
  function zazhech(i) {
    if (gorit !== i) { li[gorit].classList.remove('gorit'); stroki[gorit].classList.remove('gorit'); gorit = i; chetko(i); }
    var g = centr(); if (sej.dataset.i !== '' + g) podpis(g); li[i].querySelector('.play b').textContent = i === g ? 'Со звуком' : li[i].dataset.f;
    st.classList.toggle('nav', navel >= 0); li[i].classList.add('gorit'); stroki[i].classList.add('gorit'); ton(i); pokazat(i); pusk(); ozhivit(i);
  }
  function dogruzit() { li.forEach(function (l) { var im = l.querySelector('img'), d = im.dataset; if (d.src) { im.srcset = d.srcset; im.src = d.src; delete d.src; delete d.srcset; } }); }   // дальние обложки: на телефоне их не видно, берём позже
  function chetko(i) { var im = li[i].querySelector('img'); if (innerWidth < 900 && im.sizes !== '62vw') im.sizes = '62vw'; }   // главному на телефоне нужна чёткая обложка
  function centr() { return ((Math.round(cel) % n) + n) % n; }
  function idti(k, srazu) { dogruzit(); cel = k; if (srazu) pos = k; navel = -1; zazhech(centr()); pusk(); }
  function kRoliku(i, srazu) { idti(Math.round(pos) + Math.round(G.krug(i - Math.round(pos))), srazu); }
  document.getElementById('vlevo').addEventListener('click', function () { idti(Math.round(cel) - 1); });
  document.getElementById('vpravo').addEventListener('click', function () { idti(Math.round(cel) + 1); });

  /* ---------- Тянем стену пальцем или мышью ---------- */
  var tyanut = false, x0 = 0, p0 = 0, xp = 0, tp = 0, sk = 0, sdvig = false, id = null;
  st.addEventListener('dragstart', function (e) { e.preventDefault(); });
  st.addEventListener('pointerdown', function (e) { if (e.button) return; dogruzit(); id = e.pointerId; x0 = xp = e.clientX; tp = e.timeStamp; p0 = pos; sk = 0; sdvig = false; });
  st.addEventListener('pointermove', function (e) {
    if (id !== e.pointerId) return;
    var dx = e.clientX - x0;
    if (!tyanut && Math.abs(dx) > 7) { tyanut = sdvig = true; x0 = e.clientX; dx = 0; st.classList.add('tyanu'); try { st.setPointerCapture(id); } catch (er) {} pusk(); }
    if (!tyanut) return;
    var dt = e.timeStamp - tp; if (dt > 0) sk = sk * .6 + (e.clientX - xp) / dt * .4; xp = e.clientX; tp = e.timeStamp;
    pos = cel = p0 - dx / G.u1; var i = centr(); if (i !== gorit) { navel = -1; zazhech(i); }
  });
  function otpustit(e) {
    if (id !== e.pointerId) return; id = null; if (!tyanut) return;
    tyanut = false; st.classList.remove('tyanu');
    var br = e.timeStamp - tp > 90 ? 0 : -sk * 190 / G.u1, k = Math.round(pos + Math.max(-2.4, Math.min(2.4, br)));
    if (k === Math.round(p0) && Math.abs(pos - p0) > .16) k += pos > p0 ? 1 : -1;
    idti(k);
  }
  st.addEventListener('pointerup', otpustit); st.addEventListener('pointercancel', otpustit);
  st.addEventListener('click', function (e) { if (sdvig) { e.preventDefault(); e.stopPropagation(); sdvig = false; } }, true);
  var koleso = 0;
  st.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); koleso += e.deltaX; if (Math.abs(koleso) > 60) { idti(Math.round(cel) + (koleso > 0 ? 1 : -1)); koleso = -1e9; setTimeout(function () { koleso = 0; }, 260); } }, { passive: false });
  addEventListener('keydown', function (e) {
    if (otkryt || !vZale || !/^Arrow(Left|Right)$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); idti(Math.round(cel) + (e.key === 'ArrowRight' ? 1 : -1));
  });
  li.forEach(function (l, i) {
    l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !tyanut) { navel = i; zazhech(i); } });
    l.firstElementChild.addEventListener('focus', function () { if (this.matches(':focus-visible')) kRoliku(i); });
  });
  st.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !tyanut && navel >= 0) { navel = -1; zazhech(centr()); } });
  if (!tiho) zal.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !tyanut) { mx = e.clientX / innerWidth * 2 - 1; pusk(); } });

  /* ---------- Тихое оживление, только на компьютере с мышью и хорошей связью ---------- */
  var zh = null, zivoj = -1, tz = 0, chasy = 0;
  function mozhno() { return zh && !otkryt && !document.hidden && mysh.matches && innerWidth >= 900 && (vZale || vBs || vOkne); }
  function ozhivit(i) {
    if (!zh) return; clearTimeout(tz);
    if (zivoj >= 0 && zivoj !== i) stop();
    if (!mozhno() || tyanut) return;
    tz = setTimeout(function () {
      if (!mozhno() || gorit !== i) return;
      var dom = vZale ? li[i].firstElementChild : vBs ? bs : okno.lastElementChild;
      if (zivoj === i && zh.parentNode === dom) { zh.play().catch(function () {}); return; }
      zh.classList.remove('on'); dom.insertBefore(zh, null); zivoj = i;
      zh.src = li[i].firstElementChild.getAttribute('href').replace(/\.mp4$/, '-t.mp4'); zh.play().catch(function () {});
    }, 160);
  }
  function stop() {
    clearTimeout(tz); clearInterval(chasy); if (!zh || zivoj < 0) return;
    var i = zivoj; zivoj = -1; zh.pause(); zh.classList.remove('on'); if (iskhod[i]) pyatno(iskhod[i], i);
  }
  function gotovZhit() {
    if (tiho || c.saveData || /2g|3g/.test(c.effectiveType || '') || !mysh.matches || innerWidth < 900) return;
    zh = document.createElement('video'); zh.className = 'zhiv'; zh.muted = zh.loop = zh.playsInline = true; zh.setAttribute('playsinline', ''); zh.preload = 'auto'; zh.tabIndex = -1;
    zh.addEventListener('playing', function () { zh.classList.add('on'); clearInterval(chasy); chasy = setInterval(function () { if (zh.paused || zivoj < 0) return; pyatno(zh, zivoj); ton(zivoj); if (vZale && !idet) svet(); }, 110); });
    ozhivit(gorit);
  }

  /* ---------- Список форматов: строка зажигает большой кадр справа ---------- */
  var ekran = okno.lastElementChild, kadry = [];
  function pokazat(i) {
    if (!vOkne || innerWidth < 1000) return;
    if (!kadry[i]) { var im = new Image(); im.alt = ''; im.src = li[i].querySelector('img').src.replace('-432', '-720'); kadry[i] = im; ekran.insertBefore(im, ekran.firstChild); }
    kadry.forEach(function (k, j) { if (k) k.classList.toggle('on', j === i); });
  }
  stroki.forEach(function (a, i) {
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') zazhech(i); });
    a.addEventListener('focus', function () { if (a.matches(':focus-visible')) zazhech(i); });
  });

  /* ---------- Запуск ---------- */
  var iskhod = li.map(function (l, i) {
    var u = /url\("?(data:[^")]+)/.exec(getComputedStyle(l.firstElementChild).backgroundImage), im = new Image();
    im.onload = function () { iskhod[i] = im; pyatno(im, i); if (i === gorit) ton(i); if (!gotovo) gotovo = performance.now(); pusk(); };
    if (u) im.src = u[1]; return null;
  });
  var cena = document.getElementById('cena');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (z, o) { if (z[0].isIntersecting) { cena.classList.add('vid'); o.disconnect(); } }, { rootMargin: '900px' }).observe(cena); else cena.classList.add('vid');
  if (innerWidth >= 900) dogruzit(); addEventListener('load', function () { setTimeout(dogruzit, 2500); });
  razmery(); podpis(0); li[0].classList.add('gorit'); stroki[0].classList.add('gorit'); chetko(0);
  var tr = 0; addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(function () { razmery(); pusk(); }, 60); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { razmery(); pusk(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (z) { vZale = z[0].intersectionRatio > .35; if (vZale && navel < 0) zazhech(centr()); smena(); }, { threshold: [0, .35, .7] }).observe(zal);
    new IntersectionObserver(function (z) { vBs = z[0].isIntersecting; if (vBs) zazhech(+bs.dataset.r); smena(); }, { threshold: .45 }).observe(bs);
    new IntersectionObserver(function (z) { vOkne = z[0].isIntersecting; if (vOkne) pokazat(gorit); smena(); }, { threshold: .3 }).observe(okno);
  }
  function smena() { if (vZale || vBs || vOkne) ozhivit(gorit); else stop(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else ozhivit(gorit); });
  addEventListener('load', function () { setTimeout(gotovZhit, 700); });
  var h = location.hash.slice(1), hi = li.findIndex(function (l) { return h && l.id === h; }); if (hi > 0) { scrollTo(0, 0); kRoliku(hi, true); }

  // Для плеера
  G.otkryt = function () { dogruzit(); otkryt = true; stop(); };
  G.zakryt = function (i) { otkryt = false; kRoliku(i, true); };
  G.zazhech = function (i) { ton(i); };
})();

// Плеер рилсов: одно видео на всю ленту, поэтому два звука сразу невозможны.
// До нажатия на обложку ни один ролик не скачивается. Без скрипта обложка просто откроет файл.
(function () {
  var dlg = document.getElementById('pleer');
  var works = [].slice.call(document.querySelectorAll('.work'));
  var tiho = window.matchMedia('(prefers-reduced-motion: reduce)').matches, G = window.STENA || {};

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
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); otkryt(i, a); });
  });

  [].forEach.call(document.querySelectorAll('#spisok a, .stalo'), function (a) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); otkryt(+a.dataset.r, a); }); });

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
    im.innerHTML = '<b></b>'; im.firstChild.textContent = works[i].dataset.t;
    im.appendChild(document.createTextNode(works[i].dataset.f));
    hochu.href = 'https://t.me/axtoya?text=' + encodeURIComponent('Здравствуйте! Хочу ролик как «' + im.firstChild.textContent + '».');
    document.getElementById('nazad').disabled = i === 0; document.getElementById('dalshe').disabled = i === sl.length - 1;
  }
  function pauza() { if (v.paused) { sl[cur].classList.remove('stoit'); igrat(); } else { v.pause(); sl[cur].classList.add('stoit'); } }
  function znak() { zvuk.setAttribute('aria-pressed', v.muted ? 'true' : 'false'); zvuk.setAttribute('aria-label', v.muted ? 'Включить звук' : 'Выключить звук'); zvuk.querySelector('use').setAttribute('href', v.muted ? '#i-mute' : '#i-sound'); }
  function k(i) { lenta.scrollTo({ top: i * vysota(), behavior: tiho ? 'auto' : 'smooth' }); }

  function otkryt(i, a) {
    otkryl = a; if (G.otkryt) G.otkryt();
    dlg.showModal(); document.documentElement.classList.add('zakryt');
    lenta.scrollTop = i * vysota();
    vkl(i);
    history.pushState({ pleer: 1 }, '');
    clearInterval(tSvet); oreol(); tSvet = setInterval(oreol, 100);
  }
  function zakryt() {
    if (!dlg.open) return;
    var i = cur;
    v.pause(); v.removeAttribute('src'); v.load(); clearTimeout(tGruz);
    sl.forEach(function (s) { s.classList.remove('stoit', 'gruzit', 'ne-vyshlo'); });
    cur = -1; dlg.close(); document.documentElement.classList.remove('zakryt');
    clearInterval(tSvet); if (G.zakryt && i >= 0) G.zakryt(i);
    if (otkryl) otkryl.focus({ preventScroll: true, focusVisible: false });
  }
  // Свет по бокам от ролика на компьютере: тот же кадр, растянутый и размытый
  var or = document.getElementById('oreol2'), ox = or.getContext('2d'), tSvet = 0;
  function oreol() {
    if (cur < 0 || !or.offsetWidth) return; var s = v.readyState > 1 && v.classList.contains('on') ? v : works[cur].querySelector('img');
    try { ox.globalAlpha = .35; ox.fillStyle = '#070B0A'; ox.fillRect(0, 0, 48, 27); ox.drawImage(s, 8, 0, 32, 27); } catch (e) {}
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
