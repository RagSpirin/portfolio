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
  const AC = [], cc = document.getElementById('cc'), TV = (new URLSearchParams(location.search).get('t') || 'c').toLowerCase(); root.classList.add('mt'); if ('abd'.includes(TV)) root.classList.add('tv', 'tv-' + TV);
  $$('#skills .sk').forEach(el => AC.push({el, n: txt(el, 'h3'), s: H2('skills'), im: pic(el, 'img')}));
  $$('#career .cr').forEach(el => AC.push({el, n: [txt(el, 'h3'), txt(el, '.cw')].filter(Boolean).join(' '), s: txt(el, '.ck b') || H2('career'), im: pic(el, '.lg')}));
  ['play', 'media'].forEach(id => $$('#' + id + ' .cv button').forEach(el => AC.push({el, n: el.getAttribute('aria-label'), s: H2(id), im: pic(el, 'img'), tall: 1})));
  const PJ = $$('#projects .ft, #projects .cd'); PJ.forEach((el, i) => { el.classList.add('mk' + i); AC.push({el, n: txt(el, 'h3'), s: H2('projects'), im: pic(el, '.shot img'), pj: 1}); });
  // 프로젝트는 화면 가운데에 잠깐 멈춰 서서 만들어진다(형락 님 12/10 02:19 "빠르게 내리면 프로젝트 넘어가져"). 프로젝트마다 뒤에 빈 칸을 두고
  // sticky 로 화면(.shot) 가운데가 화면 50%에 오면 그 칸만큼 스크롤하는 동안 그 자리에 선다. 스크롤을 막지는 않는다.
  // 숨겨진(접힌) 동안에도 그림을 미리 받아, 펼쳐질 때 높이가 바뀌며 밀리지 않게. 첫 화면 무게를 줄이려고(12/12 점검 5번) 완성 구간이 2,500px 앞에 올 때 받기 시작한다
  const prePJ = () => $$('#projects img[loading=lazy]').forEach(im => im.loading = 'eager'), finEl = document.getElementById('fin');
  if ('IntersectionObserver' in window && finEl) { const pio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { prePJ(); pio.disconnect(); } }, {rootMargin: '0px 0px 2500px 0px'}); pio.observe(finEl); } else prePJ();
  const PIN = [.55, .4, .4, .4];
  PJ.forEach((el, i) => { const w = document.createElement('div'); w.className = 'pin'; el.before(w); w.append(el); const sp = document.createElement('i'); sp.className = 'pin-sp'; sp.setAttribute('aria-hidden', 'true'); sp.style.height = (PIN[i] || .34) * 100 + 'vh'; w.append(sp); });
  let pinK = '';
  const pinTop = () => { const k = PJ.map(el => { const sh = el.querySelector('.shot, .ph') || el, h = Math.min(sh.offsetHeight, innerHeight * .8); let off = 0; for (let n = sh; n && n !== el; n = n.offsetParent) off += n.offsetTop; return Math.round(innerHeight * .5 - h / 2 - off); });
    const key = k.join(','); if (key === pinK) return; pinK = key; PJ.forEach((el, i) => el.style.top = k[i] + 'px'); };
  pinTop(); addEventListener('load', pinTop); addEventListener('resize', pinTop); setInterval(pinTop, 500);
  // 재료 선반(왼쪽): 읽은 항목의 실제 그림이 하나씩 놓여 쌓이고, 구역이 끝나면 그 줄의 재료가 빛으로 풀려 오른쪽 대상으로 건너간다
  const TVON = true, mats = document.createElement('aside'), slot = new Map(); mats.className = 'mats'; mats.setAttribute('aria-hidden', 'true');
  const MID = ['skills', 'career', 'play', 'media'];
  mats.innerHTML = MID.map(id => `<section data-g="${id}"><h4>${H2(id)}</h4><ul></ul></section>`).join('');
  AC.filter(a => !a.pj).forEach(a => { const id = a.el.closest('.sec').id, li = document.createElement('li'); li.innerHTML = a.im ? `<img src="${a.im}" alt="">` : `<b>${a.n.slice(0, 3)}</b>`; mats.querySelector(`[data-g="${id}"] ul`).append(li); slot.set(a.el, li); a.li = li; a.t0 = 0; });
  if (TVON) { document.body.append(mats); window.pfShelf = s => { if (window.pfItem && window.pfItem.has(s)) return {left: 0, top: 0, width: 1, height: 1, item: 1}; const r = mats.querySelector(`[data-g="${MID[s]}"] ul`).getBoundingClientRect(); return r.width ? r : null; }; }
  const matsUp = () => { if (!TVON) return; const now = performance.now(); AC.forEach(a => { if (!a.li) return; const u = a.el.classList.contains('used'); if (!u) a.t0 = 0; else if (!a.t0) a.t0 = armed ? now + 260 : 1; a.li.classList.toggle('on', u && now >= a.t0); });
    let cur = -1; MID.forEach((id, i) => { const g = document.getElementById(id).classList.contains('gone'); if (!g && cur < 0) cur = i; mats.querySelector(`[data-g="${id}"]`).classList.toggle('sent', g); });
    MID.forEach((id, i) => mats.querySelector(`[data-g="${id}"]`).classList.toggle('cur', i === cur)); root.classList.toggle('it-on', !!(window.pfItem && cur >= 0 && window.pfItem.has(cur))); };
  const ach = document.createElement('aside'); ach.className = 'ach'; ach.setAttribute('aria-hidden', 'true'); ach.innerHTML = '<ol></ol><p class="acn"><span>도전 과제</span><b></b><i><u></u></i></p>'; document.body.append(ach);
  const al = ach.querySelector('ol'), an = ach.querySelector('.acn b'), au = ach.querySelector('.acn u'); let q = [], busy = 0;
  const show = a => { const li = document.createElement('li'); if (a.tall) li.className = 'tall'; li.innerHTML = (a.im ? `<img src="${a.im}" alt="">` : '<i class="tr"></i>') + `<p><em>${a.more ? '도전 과제' : '도전 과제 달성'}</em><b></b><span></span></p>`; li.querySelector('b').textContent = a.n; li.querySelector('span').textContent = a.s; al.prepend(li);
    [...al.children].slice(3).forEach(x => x.remove()); setTimeout(() => { li.classList.add('out'); setTimeout(() => li.remove(), 500); }, 3200); };
  const pump = () => { if (busy || !q.length) return; busy = 1; show(q.shift()); setTimeout(() => { busy = 0; pump(); }, 420); };
  // 읽은 항목 자체가 먼저 빛나고, 거기서 빛이 흘러나와 캐릭터로 들어간다
  const react = a => { const el = a.el, r = el.getBoundingClientRect(); if (!r.width || r.bottom < 60 || r.top > innerHeight) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    const col = getComputedStyle(root).getPropertyValue('--ga').trim() || '#9fb6ff'; if (!window.pfx) return;
    if (TVON && a.li) return;
    const c = cc && cc.getBoundingClientRect(); if (!c || !c.width) return;
    window.pfx.flow({left: r.left, top: r.top, width: r.width, height: Math.min(r.height, 220)}, [c.left + c.width / 2, c.top + c.height * .45], col, 16, false, 260);
    const sec = el.closest('.sec'), sid = sec ? sec.id : '', i = sec ? $$('.it', sec).indexOf(el) : -1; setTimeout(() => dispatchEvent(new CustomEvent('pf:hit', {detail: {sec: sid, i}})), 800); };
  const got = new WeakSet(); let cnt = -1;
  // 프로젝트는 그 화면(영상, 그림)의 가운데가 화면 55% 선에 왔을 때 만든다. 상자가 펼쳐지는 순간 화면이 통째로 보이는 자리(형락 님 12/10)
  // 빠르게 내릴 때(형락 님 12/10 02:19 "빠르게 내리면 프로젝트 넘어가져"): 화면에 들어온 프로젝트는 가운데까지 기다리지 않고 바로 짧게 만든다.
  // 천천히 내리다 멈춰도 화면에 0.6초 넘게 보이면 만든다. 이미 위로 지나간 것은 연출 없이 만들어 둔다. 빈 상자가 화면에 남는 순간이 없게.
  let sy0 = scrollY, st0 = performance.now(), spd = 0; const seen = new Map();
  addEventListener('scroll', () => { const n = performance.now(), d = Math.abs(scrollY - sy0) / Math.max(8, n - st0); spd = Math.max(d, spd * Math.exp(-(n - st0) / 180) * .8); sy0 = scrollY; st0 = n; }, {passive: true});
  const fast = () => spd * Math.exp(-(performance.now() - st0) / 220) > .8;
  const made = (el, was) => {
    if (root.classList.contains('folio')) return false;
    const sh = el.querySelector('.shot, .ph') || el, r = sh.getBoundingClientRect(), vh = innerHeight, now = performance.now();
    if (r.bottom < vh * .2 || r.top + Math.min(r.height, vh * .8) / 2 < vh * .55 || was && r.top < vh * .9) return true;
    if (r.top > vh * .82) { seen.delete(el); return false; } if (!seen.has(el)) seen.set(el, now);
    return spd * Math.exp(-(now - st0) / 220) > .35 || now - seen.get(el) > 600; };
  const achUp = () => { let k = 0; const fresh = []; AC.forEach(a => { const on = a.pj ? made(a.el, a.md) : a.el.classList.contains('used'); if (a.pj && on !== !!a.md) { a.md = on; if (on && armed) { const qk = fast() || a.el.getBoundingClientRect().bottom < innerHeight * .5; a.el.classList.toggle('qk', qk); cast(a.el, qk ? 420 : 820); setTimeout(() => { if (a.md) a.el.classList.add('made'); }, qk ? 90 : 720); } else { a.el.classList.toggle('made', on); if (!on) a.el.classList.remove('qk'); } } if (on) { k++; if (!got.has(a.el)) { got.add(a.el); fresh.push(a); } } else got.delete(a.el); });
    if (armed) fresh.filter(a => !a.pj).forEach((a, i) => setTimeout(react, i * 150, a));
    if (armed && fresh.length) { if (fresh.length > 6) { fresh.slice(0, 3).forEach(a => q.push(a)); q.push({n: fresh[0].s + ' ' + (fresh.length - 3) + '개 더 달성', s: '', im: '', more: 1}); } else fresh.forEach(a => q.push(a)); pump(); }
    if (k !== cnt) { cnt = k; const full = k === AC.length; an.textContent = full ? '달성률 100%' : k + ' / ' + AC.length; au.style.width = k / AC.length * 100 + '%'; ach.classList.toggle('full', full); }
    const pr = document.getElementById('projects').getBoundingClientRect().top; root.classList.toggle('mk', pr < innerHeight * .92); };
  // 프로젝트: 다 진화한 캐릭터가 하나씩 만들어 낸다. 캐릭터에서 빛이 날아가 그 프로젝트의 화면을 연다
  // 완성된 캐릭터가 프로젝트를 만들어 낸다: 캐릭터에서 블록 하나가 나와 자리에 놓이고 그 자리에서 프로젝트가 펼쳐진다
  const cast = (el, D = 1050) => { dispatchEvent(new CustomEvent('pf:make', {detail: {i: PJ.indexOf(el)}})); if (root.classList.contains('orbit')) return; const sh = el.querySelector('.shot'); if (!cc || !sh) return; const a = cc.getBoundingClientRect(), b = sh.getBoundingClientRect(); if (!a.width) return;
    const im = sh.querySelector('img'), src = im ? im.getAttribute('src') : '', col = getComputedStyle(root).getPropertyValue('--ga').trim() || '#ff9a3d';
    const s = document.createElement('i'); s.className = 'pc pj'; s.style.setProperty('--c', col); s.style.setProperty('--c2', col);
    s.innerHTML = '<span class="cb">' + ['f', 'r', 'b', 'l', 't', 'd'].map(k => `<b class="${k}">${src ? `<img src="${src}" alt="">` : ''}</b>`).join('') + '</span>'; document.body.append(s);
    const A = [a.left + a.width / 2, a.top + a.height * .5], tf = (p, sc, o) => { s.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${sc})`; s.style.opacity = o; };
    const E1 = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2), EI = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, L = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / D), r = sh.getBoundingClientRect(), B = [r.left + r.width / 2, r.top + Math.min(r.height / 2, 170)], M = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 90];
      if (u < .22) { const k = E1(u / .22); tf(A, .1 + .7 * k, Math.min(1, k)); } else if (u < .6) { const k = EI((u - .22) / .38); tf(L(A, M, k), .8 + .25 * k, 1); }
      else if (u < .9) { const k = EI((u - .6) / .3); tf(L(M, B, k), 1.05 + .2 * k, 1); } else { const k = (u - .9) / .1; tf(B, 1.25 + 1.35 * k, 1 - k); }
      if (u < 1) requestAnimationFrame(step); else s.remove(); };
    requestAnimationFrame(step); };
  // 진화: 구역이 뭉쳐 들어간 순간 캐릭터가 번쩍이고, 무엇을 얻었는지 아래에 한 줄씩 남는다
  const SID = ['skills', 'career', 'play', 'media'], evo = document.createElement('ul'); evo.className = 'evo'; evo.setAttribute('aria-hidden', 'true'); evo.innerHTML = SID.map(id => `<li>${H2(id)}</li>`).join(''); document.body.append(evo);
  $$('.gate').forEach((g, i) => { const b = g.querySelector('b'); if (b && SID[i]) b.textContent = H2(SID[i]) + ' 획득'; });
  $$('.pg b').forEach(b => b.textContent = '읽음');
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
    // 왼쪽 아이템이 있으면 덩어리 수로 센다(item.js 가 구역에 data-bu / data-bn 을 적는다)
    const its = $$('.it', g.sec), bn = +g.sec.dataset.bn || 0, k = bn ? +g.sec.dataset.bu || 0 : its.filter(x => x.classList.contains('used')).length, n = bn || its.length;
    if (k + '/' + n !== g.v) { g.v = k + '/' + n; g.u.style.width = (n ? k / n * 100 : 0) + '%'; g.n.textContent = k + ' / ' + n; }
  });
  // 구역이 끝나면 선반 한 줄이 부품 하나로 뭉쳐 오른쪽 캐릭터에게 건너간다 (위로 올리면 되돌아온다)
  const PSV = [
    '<circle cx="32" cy="34" r="20"/><path d="M12 30a20 20 0 0 1 40 0c-8-7-32-7-40 0z" class="d"/><circle cx="24" cy="36" r="6" class="l"/><circle cx="40" cy="36" r="6" class="l"/><path d="M30 36h4" class="l"/>',
    '<path d="M20 10l12 7 12-7 12 10-7 9v25H15V29l-7-9z"/><path d="M32 17v37" class="l"/><path d="M20 10l12 7 12-7" class="l"/>',
    '<rect x="14" y="16" width="36" height="40" rx="9"/><path d="M22 16c0-12 20-12 20 0" class="l"/><rect x="21" y="34" width="22" height="13" rx="3" class="d"/><path d="M21 27h22" class="l"/>',
    '<ellipse cx="32" cy="32" rx="25" ry="10" class="r"/><rect x="24" y="14" width="16" height="23" rx="2"/><path d="M28 20h8M28 25h8" class="l"/>'];
  const PY = [.2, .5, .56, .08];
  // 오른쪽: 형락 님 본인. 처음엔 빈 실루엣, 블록이 닿을 때마다 사진이 드러나고 그 구역의 실제 그림이 몸에 붙는다
  const MEON = (new URLSearchParams(location.search).get('r') || 'c') === 'me' && !root.classList.contains('tv');
  let meEl = null, meG = 0;
  if (MEON) { root.classList.add('me'); meEl = document.createElement('aside'); meEl.id = 'me'; meEl.setAttribute('aria-hidden', 'true'); meEl.dataset.g = '0';
    const src = g => [...mats.querySelectorAll(`[data-g="${g}"] li`)].map(li => { const im = li.querySelector('img'); return im ? `<li><img src="${im.getAttribute('src')}" alt=""></li>` : `<li><b>${li.textContent}</b></li>`; }).join('');
    meEl.innerHTML = '<ul class="st g4">' + src('media') + '</ul><div class="mf"><i></i><img src="joo-cut.webp" alt=""></div>' + MID.slice(0, 3).map((g, i) => `<ul class="st g${i + 1}">${src(g)}</ul>`).join('') + '<p class="ml"><b></b><span></span></p>';
    document.body.append(meEl);
    const names = ['', '주요 역량', '개인 이력', '플레이 스토리', '영화와 책'], lb = meEl.querySelector('.ml b'), ls = meEl.querySelector('.ml span');
    const setG = g => { meEl.dataset.g = g; lb.textContent = g ? names[g] : ''; ls.textContent = g ? g + ' / 4' : ''; };
    setInterval(() => { const g = MID.filter(id => document.getElementById(id).classList.contains('gone')).length; if (g === meG) return; const up = g > meG; meG = g; if (up && armed) setTimeout(() => { if (meG >= g) { setG(g); meEl.classList.remove('got'); void meEl.offsetWidth; meEl.classList.add('got'); } }, 2050); else setG(g); }, 120); }
  window.pfPiece = (s, go, sh, cr) => {
    if (sh.item) { const cc0 = document.getElementById('cc'); const pulse = () => { cc0.classList.remove('got'); void cc0.offsetWidth; cc0.classList.add('got'); }, wait = () => document.querySelector('.sec[data-ih]') ? setTimeout(wait, 120) : setTimeout(pulse, 1300); if (go && cc0) setTimeout(wait, 60); return; }
    const col = getComputedStyle(root).getPropertyValue('--ga').trim() || '#9fb6ff', col2 = getComputedStyle(root).getPropertyValue('--gb').trim() || col;
    const el = document.createElement('i'); el.className = 'pc'; el.style.setProperty('--c', col); el.style.setProperty('--c2', col2);
    const ims = [...mats.querySelectorAll(`[data-g="${MID[s]}"] li img`)].map(x => x.getAttribute('src')), fit = s === 1 ? ' class="lg"' : '';
    el.innerHTML = '<span class="cb">' + ['f', 'r', 'b', 'l', 't', 'd'].map((k, i) => `<b class="${k}">${ims.length ? `<img${fit} src="${ims[i % ims.length]}" alt="">` : ''}</b>`).join('') + '</span>'; document.body.append(el);
    const A = [sh.left + sh.width / 2, sh.top + sh.height / 2], B = [cr.left + cr.width / 2, cr.top + cr.height * PY[s]];
    const tf = (p, sc) => `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${sc})`;
    const mid = k => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
    const fw = [
      {transform: tf(A, .1), opacity: 0, offset: 0, easing: 'cubic-bezier(.2,1.4,.4,1)'},
      {transform: tf(A, 1), opacity: 1, offset: .16},
      {transform: tf(A, 1), opacity: 1, offset: .3, easing: 'cubic-bezier(.65,0,.3,1)'},
      {transform: tf(mid(.5), 1.12), opacity: 1, offset: .62, easing: 'cubic-bezier(.3,0,.4,1)'},
      {transform: tf(B, .8), opacity: 1, offset: .9, easing: 'cubic-bezier(.5,0,.8,.4)'},
      {transform: tf(B, .25), opacity: 0, offset: 1}];
    const kf = go ? fw : fw.slice().reverse().map(k => ({transform: k.transform, opacity: k.opacity, offset: 1 - k.offset, easing: 'cubic-bezier(.4,0,.4,1)'}));
    const an = el.animate(kf, {duration: go ? 2300 : 1500, fill: 'both'});
    const cc = document.getElementById('cc');
    if (go && cc) setTimeout(() => { cc.classList.remove('got'); void cc.offsetWidth; cc.classList.add('got'); }, 1450);
    an.onfinish = () => el.remove();
  };
  let t = 0;
  addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; up(); sheetUp(); inn(); note(); }); }, {passive: true});
  inn(); setTimeout(() => { up(); sheetUp(); }, 300); setInterval(() => { up(); sheetUp(); }, 200); setInterval(matsUp, 120);
})();
