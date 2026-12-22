// Пример месяца: сетка и календарь, окно с обложкой, карусель, сторис
(() => {
  const $ = id => document.getElementById(id), M = window.MES, tiho = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // адрес с ?svoj: сумма своя, поэтому и рилсы открываем без прайса
  if (document.documentElement.classList.contains('svoj')) document.querySelectorAll('a[href$="/rilsy/"]').forEach(a => { a.href += '?svoj'; });

  // переключатель «сетка / календарь»
  const vkl = [$('t1'), $('t2')], pan = [$('setka'), $('kalendar')];
  const pokaz = n => vkl.forEach((b, i) => { const da = i === n; b.setAttribute('aria-selected', da); b.tabIndex = da ? 0 : -1; pan[i].hidden = !da; });
  vkl.forEach((b, i) => { b.onclick = () => pokaz(i); b.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { pokaz(1 - i); vkl[1 - i].focus(); } }; });

  // окно с обложкой: кнопка «назад» в телефоне закрывает его, а не страницу
  const ok = $('okno'), oi = $('oi'); let nom = 0;
  const zapolnit = i => {
    nom = i; const m = M[i];
    $('od').textContent = m.t[0].toUpperCase() + m.t.slice(1) + ', день ' + m.d;
    $('oc').textContent = 'неделя ' + m.n + ', ' + ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'][(m.d - 1) % 7];
    oi.width = m.v === 'k' ? 864 : 720; oi.height = m.v === 'k' ? 1080 : 1280;
    oi.style.background = 'center/cover url(img/' + m.m + '.webp)';
    oi.removeAttribute('src'); oi.src = 'img/' + m.b + '.webp'; oi.alt = 'Обложка: ' + m.z;
    $('oz').textContent = m.z; $('oft').textContent = m.f && '«' + m.f.replace(/\.$/, '') + '»'; $('of').hidden = !m.f;
    $('os').textContent = m.v === 'r' ? 'О чём ролик' : 'Что внутри'; $('oo').textContent = m.o;
    $('oet').textContent = m.k; $('oe').hidden = !m.k;
    const c = { k1: ['Листать все 8 слайдов', 'karusel'], s1: ['Смотреть все 4 кадра', 'storis'] }[m.m.slice(0, 2)];
    $('ol').hidden = !c; if (c) { $('ol').textContent = c[0]; $('ol').dataset.k = c[1]; }
    $('ov2').hidden = m.v !== 'r'; $('on').disabled = i === 0; $('op').disabled = i === M.length - 1; document.querySelector('.ot').scrollTop = 0;
  };
  const otkryt = i => { zapolnit(i); if (!ok.open) { ok.showModal(); history.pushState({ okno: 1 }, ''); } };
  const zakryt = () => { if (history.state && history.state.okno) history.back(); else ok.close(); };
  addEventListener('popstate', () => { if (ok.open) ok.close(); });
  document.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => otkryt(+b.dataset.i)));
  $('ox').onclick = zakryt; ok.addEventListener('cancel', e => { e.preventDefault(); zakryt(); });
  ok.addEventListener('click', e => { if (e.target === ok) zakryt(); });
  const shag = d => { const n = nom + d; if (n >= 0 && n < M.length) zapolnit(n); };
  $('on').onclick = () => shag(-1); $('op').onclick = () => shag(1);
  $('ol').onclick = () => { const k = $($('ol').dataset.k); zakryt(); setTimeout(() => k.scrollIntoView({ behavior: tiho ? 'auto' : 'smooth' }), 120); };
  ok.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') shag(-1); if (e.key === 'ArrowRight') shag(1); });
  let x0, y0;
  ok.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  ok.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) shag(dx < 0 ? 1 : -1); }, { passive: true });

  // карусель: палец, кнопки, счёт
  const L = $('lenta'), sl = [...L.children]; let kt = 0;
  const vid = () => { const krai = L.scrollLeft + L.clientWidth >= L.scrollWidth - 4, s = sl[1].offsetLeft - sl[0].offsetLeft; kt = krai ? sl.length - 1 : Math.min(sl.length - 1, Math.round(L.scrollLeft / s)); $('ks').textContent = (kt + 1) + ' из ' + sl.length; $('kn').disabled = kt === 0; $('kv').disabled = krai; };
  const k = d => L.scrollTo({ left: (sl[1].offsetLeft - sl[0].offsetLeft) * Math.max(0, kt + d), behavior: tiho ? 'auto' : 'smooth' });
  L.addEventListener('scroll', vid, { passive: true }); $('kn').onclick = () => k(-1); $('kv').onclick = () => k(1);

  // сторис: только по касанию, сами не идут
  const pol = [...document.querySelectorAll('.pol i')], hod = [...$('shod').children], kadr = $('skadr'); let st = 0;
  const kadry = n => {
    st = Math.max(0, Math.min(3, n)); kadr.src = 'img/s1-' + (st + 1) + '.webp'; kadr.alt = window.STR[st];
    pol.forEach((p, i) => p.classList.toggle('da', i <= st)); hod.forEach((h, i) => h.classList.toggle('da', i === st));
    $('zan').textContent = st === 3 ? 'Заново' : 'Дальше';
    if (st < 3) new Image().src = 'img/s1-' + (st + 2) + '.webp';
  };
  const dalshe = () => kadry(st === 3 ? 0 : st + 1);
  $('sv').onclick = dalshe; $('zan').onclick = dalshe; $('sn').onclick = () => kadry(st - 1);
  pol[0].classList.add('da'); hod[0].classList.add('da');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { new Image().src = 'img/s1-2.webp'; o.disconnect(); } }).observe($('tel'));
})();
