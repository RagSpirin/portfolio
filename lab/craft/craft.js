// 재료 칸과 조합. 읽은 항목은 왼쪽 칸에 그림으로 쌓이고, 구역 끝의 조합 화면에서 그 재료들이 게임의 한 단계가 된다.
// 조합 화면의 움직임은 전부 스크롤 위치에 묶여 있어 기다리는 시간이 없다.
(() => {
  const root = document.documentElement, cl = x => Math.min(1, Math.max(0, x));
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)], mk = (t, c) => { const x = document.createElement(t); if (c) x.className = c; return x; };
  const A = '../../curtaincall/assets/';
  // 단계 그림은 전부 실제 자료
  const ST = [{n: '스케치', img: 'storyboard.webp', cap: '1차 외줄타기 기획서의 스토리보드'}, {n: '메커니즘', img: A + 'm1-rope.webp', cap: '외줄타기 첫 테스트 빌드'},
    {n: '그래픽', img: A + 'm2-rope.webp', cap: '두 번째 테스트 빌드'}, {n: '연출', img: A + 'm3-tightrope-duet.webp', cap: '최종 테스트 빌드'}, {n: '완성', img: A + 'm3-rope.webp'}];
  ST.forEach(s => { new Image().src = s.img; });

  // 재료: 구역의 항목 하나가 재료 하나
  const ING = [[], [], [], []], CNT = [0, 0, 0, 0], DONE = [false, false, false, false, false], items = [];
  const add = (s, el, g) => { el.classList.add('it'); ING[s].push(g); items.push({s, k: ING[s].length - 1, el, used: false, q: false}); };
  $$('#skills article.sk').forEach(a => add(0, a, {img: $('.ev img', a).getAttribute('src'), t: $('h3', a).textContent}));
  $$('#career article.cr').forEach(a => add(1, a, {t: $('h3', a).textContent.split('(')[0].replace(' 만기전역', ''), sub: $('.ck', a).textContent}));
  $$('#play .cv button').forEach(b => add(2, b, {img: $('img', b).getAttribute('src'), t: b.getAttribute('aria-label'), p: 1}));
  $$('#media .cv button').forEach(b => add(3, b, {img: $('img', b).getAttribute('src'), t: b.getAttribute('aria-label'), p: 1}));
  const tile = (g, c) => { if (g.img) { const im = new Image(); im.src = g.img; im.alt = ''; im.className = (c + (g.p ? ' p' : '')).trim(); return im; }
    const d = mk('div', (c + ' tx').trim()); const a = mk('small'), b = mk('b'); a.textContent = g.sub; b.textContent = g.t; d.append(a, b); return d; };

  // 왼쪽 재료 칸
  const bin = $('#bin'), bh = $('.bh', bin), slots = $('.slots', bin); let shown = -1;
  function binHead() { const s = shown, n = ING[s].length; $('b', bh).textContent = ST[s].n; $('span', bh).textContent = CNT[s] + ' / ' + n; bh.classList.toggle('full', CNT[s] >= n); }
  const put = it => { const li = mk('li'); li.append(tile(ING[it.s][it.k], '')); slots.append(li); return li; };
  function renderBin(s) { shown = s; slots.className = 'slots s' + s; slots.textContent = ''; items.forEach(it => { if (it.s === s && it.used) put(it); }); binHead(); }
  // 오른쪽 단계 줄
  const rows = $$('#lad li'); let cur = 0;
  function ladder() { rows.forEach((li, i) => { const ok = DONE[i], on = !ok && i === cur && i < 4, ic = $('i', li);
    li.classList.toggle('ok', ok); li.classList.toggle('cur', on); li.classList.toggle('yet', !ok && !on); ic.style.backgroundImage = ok ? `url(${ST[i].img})` : ''; ic.textContent = on ? CNT[i] + ' / ' + ING[i].length : '';
    $('span', li).textContent = ok ? '완성' : on ? '재료 모으는 중' : ''; }); }
  function use(it) { if (it.used) return; it.used = true; CNT[it.s]++; it.el.classList.add('used');
    PC[it.s][it.k].classList.add('in');   // 읽는 순간 양옆 화면의 한 조각이 바로 다음 단계 그림으로 바뀐다
    let c = 0; while (c < 3 && CNT[c] >= ING[c].length) c++; cur = c; shown = c; binHead(); }
  // 양옆 여백 전체에 깔린 게임 화면. 단계마다 항목 수만큼 조각으로 나뉜다
  const bgf = $('#bgf'), PC = ING.map((a, s) => { const n = a.length, nl = Math.ceil(n / 2), nr = n - nl; return a.map((_, k) => { const b = mk('b'), L = k % 2 === 0, m = L ? nl : nr, r = Math.floor(k / 2);
    b.style.cssText = `${L ? 'left:0;right:calc(50% + 420px)' : 'right:0;left:calc(50% + 420px)'};top:${r * 100 / m}%;height:calc(${100 / m}% + .6px);background-image:url(${ST[s].img})`; bgf.append(b); return b; }); });
  const queue = []; setInterval(() => { const it = queue.shift(); if (it) use(it); }, 120);

  // 조합 화면
  const OFF = [.55, .1, .85, .3, 1, 0, .7, .4];
  const slice = (b, k, n, img) => { b.style.cssText = `left:${k * 100 / n}%;width:calc(${100 / n}% + .6px);background-image:url(${img});background-size:${n * 100}% 100%;background-position:${n > 1 ? k / (n - 1) * 100 : 0}% 0`; };
  const gates = $$('.gate').map(el => { const s = +el.dataset.s, n = ING[s].length, last = s === 3, g = {el, s, n, last, bands: $$('.bands i', el), strips: [], edges: [], gc: $('.gc', el), h3: $('h3', el), gs: $('.sy', el), cap: $('.cap', el)};
    g.S1 = last ? 1 : 110; g.S2 = last ? 120 : 0; el.style.setProperty('--S', g.S1 + g.S2 + 'vh'); g.say = g.gs.textContent;
    if (s) { const o = $('.old', el); o.src = ST[last ? s : s - 1].img; o.hidden = false; $('.none', el).hidden = true; }
    const sw = $('.strips', el); for (let k = 0; k < n; k++) { const b = mk('b'), u = mk('u'); slice(b, k, n, ST[s].img); u.style.cssText = `left:${k * 100 / n}%;width:${100 / n}%`; sw.append(b, u); g.strips.push(b); g.edges.push(u); }
    const ing = $('.ing', el); ing.style.gridTemplateColumns = `repeat(${n},1fr)`; if (n > 8) ing.classList.add('n14');
    g.cells = ING[s].map(x => { const li = mk('li'); li.append(tile(x, 'im')); if (x.img && n <= 8) { const sp = mk('span'); sp.textContent = x.t; li.append(sp); } ing.append(li); return li; });
    g.cap.textContent = ST[s].cap;
    if (last) { const fz = $('.strips.fz', el), fi = $('.ing.fz', el); fi.style.gridTemplateColumns = 'repeat(4,1fr)'; g.fs = []; g.fl = []; g.fc = []; g.v = $('.gv', el);
      for (let k = 0; k < 4; k++) { const b = mk('b'), em = mk('em'); slice(b, k, 4, ST[k].img); em.textContent = ST[k].n; em.style.left = k * 25 + '%'; fz.append(b, em); g.fs.push(b); g.fl.push(em);
        const li = mk('li'), sp = mk('span'); li.append(tile({img: ST[k].img}, 'im')); sp.textContent = ST[k].n; li.append(sp); fi.append(li); g.fc.push(li); } }
    return g; });
  const set = (el, k, v) => { if (el[k] !== v) el[k] = v; };

  const secs = ['skills', 'career', 'play', 'media', 'projects', 'goal'].map(i => document.getElementById(i)), nav = $$('.top .nv a'); let curT = -1;
  function frame() { const vh = innerHeight; let t = 0;
    gates.forEach(g => { const r = g.el.getBoundingClientRect(), el = g.el, n = g.n; if (r.top <= 1) t = g.s + 1;
      if (r.top < vh * .5) items.forEach(it => { if (it.s === g.s) use(it); });       // 조합 화면에 닿았으면 이 구역 재료는 다 모인 것
      if (r.bottom < vh) { DONE[g.s] = true; if (g.last) DONE[4] = true; }
      if (r.top > vh * 1.5 || r.bottom < -20) return;
      const e = cl((vh - r.top) / vh); g.bands.forEach((b, k) => { b.style.transform = `scaleY(${cl((e * 1.6 - OFF[k]) / .6)})`; });
      const sc = -r.top, p = cl(sc / (g.S1 * vh / 100)), span = .74 * n / (n + .7), d = span / n * 1.7; let c = 0;
      g.strips.forEach((b, k) => { const q = cl((p - .06 - k * span / n) / d); b.style.clipPath = `inset(${(1 - q) * 100}% 0 0 0)`;
        const u = g.edges[k]; u.style.bottom = q * 100 + '%'; u.style.opacity = q > 0 && q < 1 ? 1 : 0; g.cells[k].classList.toggle('on', q > 0 && q < 1); g.cells[k].classList.toggle('used', q >= 1); if (q >= 1) c++; });
      const done = p >= .84; el.classList.toggle('done', done); if (done) DONE[g.s] = true;
      let title = ST[g.s].n, count = done ? '완성' : c + ' / ' + n, say = g.say;
      if (g.last) { const p2 = cl((sc - g.S1 * vh / 100) / (g.S2 * vh / 100)), mix = p2 > .4, fin2 = p2 >= .92; let m = 0;
        g.fs.forEach((b, k) => { const qa = cl((p2 - .04 - k * .07) / .13), qb = cl((p2 - .48 - k * .07) / .2); b.style.clipPath = `inset(0 0 ${Math.max(1 - qa, qb) * 100}% 0)`;
          g.fl[k].style.opacity = qa >= 1 && qb < .04 ? 1 : 0; g.fc[k].classList.toggle('on', qb > 0 && qb < 1); g.fc[k].classList.toggle('used', qb >= 1); if (qb >= 1) m++; });
        el.classList.toggle('mix', mix); el.classList.toggle('fin2', fin2); el.classList.toggle('ph2', p2 > 0);
        title = fin2 ? '커튼콜' : '완성'; count = fin2 ? '' : m + ' / 4'; if (fin2) { say = '네 단계가 합쳐졌습니다. 지금 보이는 화면은 실제 플레이 영상입니다.'; DONE[4] = true; }
        set(g.cap, 'textContent', fin2 ? '실제 플레이 영상' : ST[3].cap);
        if (mix && r.bottom > vh * .4) g.v.play().catch(() => {}); else g.v.pause(); }
      set(g.h3, 'textContent', title); set(g.gc, 'textContent', count); set(g.gs, 'textContent', say); });
    if (t !== curT) { curT = t; root.dataset.t = t; cur = Math.min(3, t); root.classList.toggle('end', t >= 4); }
    const ln = vh * .6; items.forEach(it => { if (it.used || it.q) return; const r = it.el.getBoundingClientRect(); if (r.top + Math.min(r.height * .5, 170) < ln) { it.q = true; queue.push(it); } });
    let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((x, i) => x.classList.toggle('on', i === a)); }
  let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
  addEventListener('resize', frame); shown = 0; binHead(); frame();
})();
