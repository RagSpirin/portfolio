// lab/home: 펼치는 역량 줄, 고른 표지 크게, 구역 머리의 진행 막대
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  // 주요 역량: 카드를 고르면 그 근거가 아래에 펼쳐진다
  const sks = $$('.skc .sk'), sps = $$('.skd .skp');
  // 고른 것을 양옆 장면에 알린다(시트의 그 줄, 캐릭터의 그 부분만 반응한다)
  const PK = window.__pk = {}, emit = d => { PK[d.sec] = d; dispatchEvent(new CustomEvent('pf:pick', {detail: d})); };
  const tone = im => { try { const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) { const s = (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255 + .05; r += d[i] * s; g += d[i + 1] * s; b += d[i + 2] * s; w += s; }
      const k = 235 / (Math.max(r, g, b) / w || 1); return `rgb(${r / w * k | 0},${g / w * k | 0},${b / w * k | 0})`; } catch (e) { return ''; } };
  const picked = new Set([0]);
  const pick = (i, user) => { sks.forEach((c, k) => c.setAttribute('aria-pressed', k === i)); sps.forEach((p, k) => p.hidden = k !== i); picked.add(i); emit({sec: 'skills', i, el: sks[i], user}); };
  sks.forEach((c, i) => { c.onclick = () => pick(i, true); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, true); } }; });
  $$('.shelf').forEach(sh => {
    const pk = document.createElement('div'), im = document.createElement('img'), w = document.createElement('div');
    pk.className = 'pk'; im.className = 'bigc'; im.alt = ''; pk.append(im, w);
    $$('.note', sh).forEach(n => w.append(n)); sh.append(pk);
    const bs = $$('[data-i]', sh);
    const sid = sh.closest('.sec').id;
    const set = user => { const b = bs.find(x => x.getAttribute('aria-pressed') === 'true') || bs[0], bi = b.querySelector('img'); im.src = bi.src;
      const fire = () => { const color = tone(bi); if (sid === 'play' && color) document.documentElement.style.setProperty('--pc', color); emit({sec: sid, i: bs.indexOf(b), el: b, src: bi.currentSrc || bi.src, color, user}); };
      bi.complete && bi.naturalWidth ? fire() : bi.addEventListener('load', fire, {once: true}); };
    bs.forEach(b => b.addEventListener('click', () => setTimeout(() => set(true))));
    set(false);
  });
  // 도전 과제: 읽은 항목 하나가 과제 하나. 왼쪽 아래에 달성 알림이 뜨고, 끝까지 읽으면 달성률 100%
  const root = document.documentElement, txt = (el, q) => { const x = el.querySelector(q); return x ? x.textContent.trim() : ''; }, pic = (el, q) => { const x = el.querySelector(q); return x ? x.getAttribute('src') : ''; };
  const H2 = id => txt(document.getElementById(id), 'h2');
  let armed = false; setTimeout(() => armed = true, 900);
  const AC = [], cc = document.getElementById('cc'), TV = (new URLSearchParams(location.search).get('t') || 'b').toLowerCase(); if (TV && 'abd'.includes(TV)) root.classList.add('tv', 'tv-' + TV);
  $$('#skills .sk').forEach(el => AC.push({el, n: txt(el, 'h3'), s: H2('skills'), im: pic(el, 'img')}));
  $$('#career .cr').forEach(el => AC.push({el, n: [txt(el, 'h3'), txt(el, '.cw')].filter(Boolean).join(' '), s: txt(el, '.ck b') || H2('career'), im: pic(el, '.lg')}));
  ['play', 'media'].forEach(id => $$('#' + id + ' .cv button').forEach(el => AC.push({el, n: el.getAttribute('aria-label'), s: H2(id), im: pic(el, 'img'), tall: 1})));
  const PJ = $$('#projects .ft, #projects .cd'); PJ.forEach((el, i) => { el.classList.add('mk' + i); AC.push({el, n: txt(el, 'h3'), s: H2('projects'), im: pic(el, '.shot img'), pj: 1}); });
  // 재료 선반(왼쪽): 읽은 항목의 실제 그림이 하나씩 놓여 쌓이고, 구역이 끝나면 그 줄의 재료가 빛으로 풀려 오른쪽 대상으로 건너간다
  const TVON = root.classList.contains('tv'), mats = document.createElement('aside'), slot = new Map(); mats.className = 'mats'; mats.setAttribute('aria-hidden', 'true');
  const MID = ['skills', 'career', 'play', 'media'];
  mats.innerHTML = MID.map(id => `<section data-g="${id}"><h4>${H2(id)}</h4><ul></ul></section>`).join('');
  AC.filter(a => !a.pj).forEach(a => { const id = a.el.closest('.sec').id, li = document.createElement('li'); li.innerHTML = a.im ? `<img src="${a.im}" alt="">` : `<b>${a.n.slice(0, 3)}</b>`; mats.querySelector(`[data-g="${id}"] ul`).append(li); slot.set(a.el, li); a.li = li; a.t0 = 0; });
  if (TVON) { document.body.append(mats); window.pfShelf = s => { const r = mats.querySelector(`[data-g="${MID[s]}"] ul`).getBoundingClientRect(); return r.width ? r : null; }; }
  const matsUp = () => { if (!TVON) return; const now = performance.now(); AC.forEach(a => { if (!a.li) return; const u = a.el.classList.contains('used'); if (!u) a.t0 = 0; else if (!a.t0) a.t0 = armed ? now + 1050 : 1; a.li.classList.toggle('on', u && now >= a.t0); });
    MID.forEach(id => mats.querySelector(`[data-g="${id}"]`).classList.toggle('sent', document.getElementById(id).classList.contains('gone'))); };
  const ach = document.createElement('aside'); ach.className = 'ach'; ach.setAttribute('aria-hidden', 'true'); ach.innerHTML = '<ol></ol><p class="acn"><span>도전 과제</span><b></b><i><u></u></i></p>'; document.body.append(ach);
  const al = ach.querySelector('ol'), an = ach.querySelector('.acn b'), au = ach.querySelector('.acn u'); let q = [], busy = 0;
  const show = a => { const li = document.createElement('li'); if (a.tall) li.className = 'tall'; li.innerHTML = (a.im ? `<img src="${a.im}" alt="">` : '<i class="tr"></i>') + `<p><em>${a.more ? '도전 과제' : '도전 과제 달성'}</em><b></b><span></span></p>`; li.querySelector('b').textContent = a.n; li.querySelector('span').textContent = a.s; al.prepend(li);
    [...al.children].slice(3).forEach(x => x.remove()); setTimeout(() => { li.classList.add('out'); setTimeout(() => li.remove(), 500); }, 3200); };
  const pump = () => { if (busy || !q.length) return; busy = 1; show(q.shift()); setTimeout(() => { busy = 0; pump(); }, 420); };
  // 읽은 항목 자체가 먼저 빛나고, 거기서 빛이 흘러나와 캐릭터로 들어간다
  const react = a => { const el = a.el, r = el.getBoundingClientRect(); if (!r.width || r.bottom < 60 || r.top > innerHeight) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    const col = getComputedStyle(root).getPropertyValue('--ga').trim() || '#9fb6ff'; if (!window.pfx) return;
    if (TVON && a.li) { const s = a.li.getBoundingClientRect(); if (s.width) window.pfx.flow({left: r.left, top: r.top, width: r.width, height: Math.min(r.height, 220)}, [s.left + s.width / 2, s.top + s.height / 2], col, 14, false, 220, .25); return; }
    const c = cc && cc.getBoundingClientRect(); if (!c || !c.width) return;
    window.pfx.flow({left: r.left, top: r.top, width: r.width, height: Math.min(r.height, 220)}, [c.left + c.width / 2, c.top + c.height * .45], col, 16, false, 260);
    const sec = el.closest('.sec'), sid = sec ? sec.id : '', i = sec ? $$('.it', sec).indexOf(el) : -1; setTimeout(() => dispatchEvent(new CustomEvent('pf:hit', {detail: {sec: sid, i}})), 1250); };
  const got = new WeakSet(); let cnt = -1;
  const made = el => el.getBoundingClientRect().top < innerHeight * .74;
  const achUp = () => { let k = 0; const fresh = []; AC.forEach(a => { const on = a.pj ? made(a.el) : a.el.classList.contains('used'); if (a.pj && on !== a.el.classList.contains('made')) { a.el.classList.toggle('made', on); if (on && armed) cast(a.el); } if (on) { k++; if (!got.has(a.el)) { got.add(a.el); fresh.push(a); } } else got.delete(a.el); });
    if (armed) fresh.filter(a => !a.pj).forEach((a, i) => setTimeout(react, i * 150, a));
    if (armed && fresh.length) { if (fresh.length > 6) { fresh.slice(0, 3).forEach(a => q.push(a)); q.push({n: fresh[0].s + ' ' + (fresh.length - 3) + '개 더 달성', s: '', im: '', more: 1}); } else fresh.forEach(a => q.push(a)); pump(); }
    if (k !== cnt) { cnt = k; const full = k === AC.length; an.textContent = full ? '달성률 100%' : k + ' / ' + AC.length; au.style.width = k / AC.length * 100 + '%'; ach.classList.toggle('full', full); }
    const pr = document.getElementById('projects').getBoundingClientRect().top; root.classList.toggle('mk', pr < innerHeight * .7); };
  // 프로젝트: 다 진화한 캐릭터가 하나씩 만들어 낸다. 캐릭터에서 빛이 날아가 그 프로젝트의 화면을 연다
  const cast = el => { dispatchEvent(new CustomEvent('pf:make', {detail: {i: PJ.indexOf(el)}})); const sh = el.querySelector('.shot'); if (!cc || !sh) return; const a = cc.getBoundingClientRect(), b = sh.getBoundingClientRect(); if (!a.width) return; const s = document.createElement('i'); s.className = 'spark'; document.body.append(s);
    const A = `translate(${a.left + a.width / 2}px,${a.top + a.height * .42}px)`, B = `translate(${b.left + b.width / 2}px,${b.top + Math.min(b.height / 2, 160)}px)`; s.animate([{transform: A + ' scale(.3)', opacity: 0}, {transform: A + ' scale(1)', opacity: 1, offset: .2}, {transform: B + ' scale(1.6)', opacity: 1, offset: .9}, {transform: B + ' scale(5)', opacity: 0}], {duration: 620, easing: 'cubic-bezier(.5,0,.2,1)'}).onfinish = () => s.remove(); };
  // 진화: 구역이 뭉쳐 들어간 순간 캐릭터가 번쩍이고, 무엇을 얻었는지 아래에 한 줄씩 남는다
  const SID = ['skills', 'career', 'play', 'media'], evo = document.createElement('ul'); evo.className = 'evo'; evo.setAttribute('aria-hidden', 'true'); evo.innerHTML = SID.map(id => `<li>${H2(id)}</li>`).join(''); document.body.append(evo);
  $$('.gate').forEach((g, i) => { const b = g.querySelector('b'); if (b && SID[i]) b.textContent = H2(SID[i]) + ' 획득'; });
  $$('.pg b').forEach(b => b.textContent = root.classList.contains('tv') ? '읽음' : '도전 과제');
  if (root.classList.contains('tv')) { const em = document.querySelector('.rv em'), sp = document.querySelector('.rv span'); if (em) em.textContent = '완성'; if (sp) sp.textContent = sp.textContent.replace('아래는 이 캐릭터가 만든 것들입니다.', '아래는 그렇게 만든 것들입니다.'); }
  addEventListener('pf:evo', () => { if (!cc) return; cc.classList.remove('fl'); void cc.offsetWidth; cc.classList.add('fl'); });
  const evoUp = () => SID.forEach((id, i) => evo.children[i].classList.toggle('on', document.getElementById(id).classList.contains('gone')));
  const sheetUp = () => { achUp(); evoUp(); matsUp(); };
  // 가리킨 자리로 빛이 따라온다
  $$('.sk,.cr>div,.cd').forEach(el => el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); el.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }, {passive: true}));
  const bgc = document.getElementById('bg'); if (bgc) { const v = document.createElement('div'); v.className = 'veil'; v.setAttribute('aria-hidden', 'true'); bgc.after(v); }
  const inn = () => document.documentElement.classList.toggle('in', scrollY > innerHeight * .4);
  // 사라진 구역의 빈 자리에 완성 문구
  const dn = document.createElement('p'); dn.className = 'dn'; document.body.append(dn); const gts = $$('.gate');
  const note = () => { let hit = null; gts.forEach(g => { const t = g.getBoundingClientRect().top; if (t > innerHeight * .14 && t < innerHeight * .5 && g.previousElementSibling.classList.contains('gone')) hit = [g, t]; });
    if (hit) { dn.textContent = hit[0].querySelector('b').textContent; dn.style.top = (52 + (hit[1] - 52) / 2) + 'px'; } dn.classList.toggle('on', !!hit); };
  const pgs = $$('.pg').map(p => ({sec: p.closest('.sec'), u: p.querySelector('u'), n: p.querySelector('span'), v: -1}));
  const up = () => pgs.forEach(g => {
    const its = $$('.it', g.sec), k = its.filter(x => x.classList.contains('used')).length;
    if (k !== g.v) { g.v = k; g.u.style.width = (its.length ? k / its.length * 100 : 0) + '%'; g.n.textContent = k + ' / ' + its.length; }
  });
  let t = 0;
  addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; up(); sheetUp(); inn(); note(); }); }, {passive: true});
  inn(); setTimeout(() => { up(); sheetUp(); }, 300); setInterval(() => { up(); sheetUp(); }, 600); setInterval(matsUp, 120);
})();
