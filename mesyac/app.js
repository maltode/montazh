// Полки, окно с обложкой, ленты каруселей, сторис с опросом, ползунок «кадр и обложка»
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],M=window.MES,tiho=matchMedia('(prefers-reduced-motion:reduce)').matches;
const kuda=e=>e.scrollIntoView({behavior:tiho?'instant':'smooth',block:'start'});

// живые обложки: оживают один раз на виду, под мышью и под пальцем
const zhit=b=>{const v=$('video',b);if(!v||tiho)return;if(!v.src)v.src=v.dataset.src;v.currentTime=0;v.play().then(()=>b.classList.add('zh')).catch(()=>{});v.onended=()=>b.classList.remove('zh')};
const vid=new IntersectionObserver(z=>z.forEach(q=>{if(q.isIntersecting){vid.unobserve(q.target);setTimeout(zhit,500,q.target)}}),{threshold:.8});
$$('.pr').forEach(b=>{if(!$('video',b))return;vid.observe(b);b.addEventListener('pointerenter',()=>zhit(b));b.addEventListener('touchstart',()=>zhit(b),{passive:true})});

// нижние полки грузятся, когда до них недалеко
const dal=new IntersectionObserver(z=>z.forEach(q=>{if(q.isIntersecting){q.target.src=q.target.dataset.src;dal.unobserve(q.target)}}),{rootMargin:'900px'});$$('img[data-src]').forEach(i=>dal.observe(i));

// окно
const okno=$('#okno');let n=0,otkuda=null;
const pokaz=i=>{n=(i+M.length)%M.length;const x=M[n],r=x.t==='ролик',k=$('.ok');k.classList.toggle('shir',x.t==='карусель');k.textContent='';
  if(x.id==='r01'||x.id==='r04'){const v=document.createElement('video');Object.assign(v,{src:`img/${x.id}.mp4`,poster:`img/${x.id}.webp`,muted:true,loop:true,playsInline:true,autoplay:!tiho});k.append(v)}
  else{const m=new Image();const pol={k1:'k1-m',k2:'k2-m',s1:'s1-1',s2:'s2-1'};m.src=`img/${pol[x.id]||x.id}.webp`;m.alt=x.z;k.append(m)}
  $('#od').textContent=`День ${x.d}, ${x.dn}. ${x.t[0].toUpperCase()+x.t.slice(1)}`;$('#oz').textContent=x.z;$('#of').hidden=!x.f;$('#oft').textContent=x.f&&`«${x.f}»`;$('#oop').textContent=x.o;$('#oe').hidden=!x.k;$('#oet').textContent=x.k;$('#oc').textContent=`${n+1} из ${M.length}`;$('.ov').scrollTop=0};
const CELO={k1:'#k1',k2:'#k2',s1:'#storis',s2:'#storis'};
const shag=d=>{let i=n;do i=(i+d+M.length)%M.length;while(CELO[M[i].id]);pokaz(i)};
$$('.pr').forEach(b=>b.addEventListener('click',()=>{const x=M[b.dataset.i];if(CELO[x.id]){kuda($(CELO[x.id]));if(x.id[0]==='s')$('#'+x.id).scrollIntoView({inline:'start',block:'nearest'});return}
  otkuda=b;pokaz(+b.dataset.i);okno.showModal();document.documentElement.style.overflow='hidden';history.scrollRestoration='manual';history.pushState({okno:1},'')}));
const zakryt=()=>{if(okno.open)okno.close()};
okno.addEventListener('close',()=>{document.documentElement.style.overflow='';$('.ok').textContent='';if(history.state?.okno)history.back();otkuda?.focus({preventScroll:true})});
addEventListener('popstate',zakryt);
$('#ox').onclick=zakryt;$('#ox').addEventListener('touchend',e=>{e.preventDefault();zakryt()});okno.addEventListener('click',e=>{if(e.target===okno)zakryt()});
$('#onz').onclick=()=>shag(-1);$('#ovp').onclick=()=>shag(1);
okno.addEventListener('keydown',e=>{if(e.key==='ArrowRight')shag(1);if(e.key==='ArrowLeft')shag(-1)});
let tx=0,ty=0;okno.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
okno.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-tx;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(t.clientY-ty))shag(dx<0?1:-1)},{passive:true});

// ленты каруселей: пальцем, мышью, стрелками
$$('.ruch').forEach(r=>{const l=$('#'+r.dataset.l),[a,b]=$$('button',r),s=$('span',r),N=l.children.length,w=()=>l.children[0].offsetWidth,g=()=>l.scrollLeft>=l.scrollWidth-l.clientWidth-4?N-1:Math.min(N-1,Math.round(l.scrollLeft/w()));
  const vid=()=>{const i=g();s.textContent=`${i+1} из ${N}`;a.disabled=l.scrollLeft<4;b.disabled=i===N-1};
  l.addEventListener('scroll',()=>requestAnimationFrame(vid),{passive:true});const id=d=>l.scrollBy({left:d*w(),behavior:tiho?'instant':'smooth'});a.onclick=()=>id(-1);b.onclick=()=>id(1);
  let x0=null,s0=0;l.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){x0=e.clientX;s0=l.scrollLeft;l.classList.add('tyan')}});addEventListener('pointermove',e=>{if(x0!==null)l.scrollLeft=s0-(e.clientX-x0)});addEventListener('pointerup',()=>{if(x0!==null){x0=null;l.classList.remove('tyan')}});vid()});

// сторис
$$('.ser').forEach(f=>{const im=$$('.ram img',f),h=$$('.hod i',f),o=$('.opr',f);let k=0;
  const p=d=>{k=(k+d+4)%4;im.forEach((m,i)=>m.hidden=i!==k);h.forEach((e,i)=>e.classList.toggle('da',i<=k));if(o)o.hidden=k!==0};
  $('.vp',f).onclick=()=>p(1);$('.nz',f).onclick=()=>p(k?-1:0);
  if(o)$$('button',o).forEach(b=>b.onclick=()=>{$$('button',o).forEach(q=>{q.style.setProperty('--p',q.dataset.p/100);$('em',q).textContent=q.dataset.p+' %';q.classList.toggle('moj',q===b)});if(!o.classList.contains('vse')){o.classList.add('vse');$('p',o).textContent='Проценты для примера'}})});

// кадр и обложка: граница один раз сама проходит по кадру
{const r=$('#sravn'),i=$('input',r),st=v=>{r.style.setProperty('--x',v+'%');r.classList.toggle('kr1',v<26);r.classList.toggle('kr2',v>70);i.value=v};let ruka=false;st(88);
i.addEventListener('input',()=>{ruka=true;st(+i.value)});
// Safari на iPhone двигает ползунок, только если взяться ровно за его кружок, а он здесь невидимый: там ведём границу сами, с любого места картинки
if(window.CSS&&CSS.supports('-webkit-touch-callout','none')){let id=null,x0=0,ved=false;i.style.pointerEvents='none';const po=e=>{const q=r.getBoundingClientRect();ruka=true;st(Math.min(96,Math.max(4,(e.clientX-q.left)/q.width*100)))};
r.addEventListener('pointerdown',e=>{if(id===null){id=e.pointerId;x0=e.clientX;ved=false}});
r.addEventListener('pointermove',e=>{if(e.pointerId!==id||!ved&&Math.abs(e.clientX-x0)<6)return;ved=true;po(e)});
r.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;if(!ved)po(e)});r.addEventListener('dragstart',e=>e.preventDefault());r.addEventListener('pointercancel',e=>{if(e.pointerId===id)id=null})}
const v=new IntersectionObserver(z=>{if(!z[0].isIntersecting)return;v.disconnect();if(tiho)return st(8);const t0=performance.now()+500,sh=t=>{if(ruka)return;const k=Math.min(1,Math.max(0,(t-t0)/1700)),e=1-Math.pow(1-k,3);st(Math.round((88-80*e)*10)/10);if(k<1)requestAnimationFrame(sh)};requestAnimationFrame(sh)},{threshold:.35});v.observe(r)}

// Reels: без звука играют, пока видны; нажали, тот же ролик идёт с начала целиком и со звуком.
// Пока один звучит, соседние стоят: не отвлекают и не грузят телефон
{let akt=null;const RP='../rilsy/media/',tz=v=>{if(tiho)return;if(!v.src)v.src=v.dataset.src;v.muted=true;v.play().catch(()=>{})};
const imya=(b,s)=>b.setAttribute('aria-label',b.getAttribute('aria-label').replace(/^[^:]+/,s));
const vse=()=>$$('.rl').forEach(b=>{if(b.dataset.vid)tz($('video',b))});
const stop=(b,dal)=>{if(!b)return;const v=$('video',b);akt=null;b.classList.remove('akt','igr');b.style.setProperty('--h',0);imya(b,'Включить со звуком');v.pause();v.loop=true;v.muted=true;v.src=v.dataset.src;if(!dal)vse()};
const pusk=b=>{const v=$('video',b);stop(akt,1);$$('.rl video').forEach(e=>e.pause());akt=b;v.src=RP+b.dataset.r+'-l.mp4';v.loop=false;v.muted=false;b.classList.add('akt');v.play().catch(()=>{})};
$$('.rl').forEach(b=>{const v=$('video',b);b.onclick=()=>{if(akt!==b)pusk(b);else if(v.paused)v.play().catch(()=>{});else v.pause()};
  v.addEventListener('playing',()=>{if(akt===b){b.classList.add('igr');imya(b,'Пауза')}});
  v.addEventListener('pause',()=>{if(akt===b){b.classList.remove('igr');imya(b,'Дальше')}});
  v.addEventListener('timeupdate',()=>{if(akt===b&&v.duration)b.style.setProperty('--h',v.currentTime/v.duration)});
  v.addEventListener('ended',()=>{if(akt===b)stop(b)})});
const igr=new IntersectionObserver(z=>z.forEach(({target:b,isIntersecting:d})=>{const v=$('video',b);b.dataset.vid=d?1:'';if(akt===b){if(!d)stop(b)}else if(d&&!akt)tz(v);else v.pause()}),{threshold:.4});
const post=new IntersectionObserver(z=>z.forEach(({target:b,isIntersecting:d})=>{if(d){const v=$('video',b);v.poster=v.dataset.p;post.unobserve(b)}}),{rootMargin:'400px'});
$$('.rl').forEach(b=>{igr.observe(b);post.observe(b)});
const pv=$('.p-r video');new IntersectionObserver(([q])=>{if(q.isIntersecting)tz(pv);else pv.pause()},{threshold:.3}).observe(pv)}

// плашки и полоска ведут без #reels в адресе, а место на странице после закрытия окна не меняется
$$('.pk1,.lenta3 a,.mes').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();kuda($(a.getAttribute('href')))}));
addEventListener('popstate',()=>setTimeout(()=>{if(!okno.open)history.scrollRestoration='auto'},300));

// полоска разделов: появляется, когда плашки ушли вверх, и подсвечивает раздел на экране
{const l=$('#lenta3'),A=$$('a',l),R=A.map(a=>$(a.getAttribute('href'))),vb=$('#vybor');let zh=false;
const mera=()=>{zh=false;const d=vb.getBoundingClientRect().bottom<40,y=innerHeight*.4;l.classList.toggle('vid',d);l.inert=!d;
  R.forEach((e,i)=>{const r=e.getBoundingClientRect();if(r.top<=y&&r.bottom>y)A[i].setAttribute('aria-current','true');else A[i].removeAttribute('aria-current')})};
const z=()=>{if(!zh){zh=true;requestAnimationFrame(mera)}};addEventListener('scroll',z,{passive:true});addEventListener('resize',z);mera()}

// страница без цен ведёт на рилсы тоже без цен
if(document.documentElement.classList.contains('svoj'))$$('a[href*="/montazh/rilsy/"]').forEach(a=>{a.search='?svoj'});
