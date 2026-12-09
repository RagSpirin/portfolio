// lab/home: 펼치는 역량 줄, 고른 표지 크게, 구역 머리의 진행 막대
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  $$('.shelf').forEach(sh => {
    const pk = document.createElement('div'), im = document.createElement('img'), w = document.createElement('div');
    pk.className = 'pk'; im.className = 'bigc'; im.alt = ''; pk.append(im, w);
    $$('.note', sh).forEach(n => w.append(n)); sh.append(pk);
    const bs = $$('[data-i]', sh);
    const set = () => { const b = bs.find(x => x.getAttribute('aria-pressed') === 'true') || bs[0]; im.src = b.querySelector('img').src; };
    bs.forEach(b => b.addEventListener('click', () => setTimeout(set)));
    set();
  });
  // 읽는 선을 지난 항목에서 양옆 장면으로 선이 한 번 뻗는다
  const cl = document.getElementById('cl'), cr = document.getElementById('cr'); let armed = false; setTimeout(() => armed = true, 900);
  const wire = (ax, ay, el) => { const r = el.getBoundingClientRect(); if (!r.width) return; const bx = r.left + r.width / 2, by = r.top + r.height * .45, d = Math.hypot(bx - ax, by - ay), w = document.createElement('i');
    w.className = 'wire'; w.style.width = d + 'px'; const tf = `translate(${ax}px,${ay}px) rotate(${Math.atan2(by - ay, bx - ax)}rad)`; document.body.append(w);
    w.animate([{transform: tf + ' scaleX(0)', opacity: 1}, {transform: tf + ' scaleX(1)', opacity: 1, offset: .45}, {transform: tf + ' scaleX(1)', opacity: 0}], {duration: 850, easing: 'cubic-bezier(.3,.7,.2,1)'}).onfinish = () => w.remove(); };
  const seen = new WeakSet();
  const wires = () => $$('.it').forEach(el => { const on = el.classList.contains('used'); if (on && !seen.has(el)) { seen.add(el); if (armed) { const r = el.getBoundingClientRect(), y = Math.min(innerHeight * .6, Math.max(80, r.top + 26)); wire(r.left - 6, y, cl); wire(r.right + 6, y, cr); } } else if (!on) seen.delete(el); });
  // 디자인 방향 시안 전환 (?d=a, ?d=b)
  const D = new URLSearchParams(location.search).get('d'), R = document.documentElement;
  if (D === 'a') { R.classList.add('da'); const im = document.createElement('img'); im.className = 'pt'; im.alt = ''; im.src = '../../assets/joo-portrait.webp'; document.querySelector('.hero').prepend(im); }
  if (D === 'b') R.classList.add('db');
  const SS = ['skills', 'career', 'play', 'media'].map(i => document.getElementById(i));
  const stage = () => { if (D !== 'b') return; let s = 0; SS.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .55) s = i; }); if (R.dataset.st !== String(s)) R.dataset.st = s; };
  const pgs = $$('.pg').map(p => ({sec: p.closest('.sec'), u: p.querySelector('u'), n: p.querySelector('span'), v: -1}));
  const up = () => pgs.forEach(g => {
    const its = $$('.it', g.sec), k = its.filter(x => x.classList.contains('used')).length;
    if (k !== g.v) { g.v = k; g.u.style.width = (its.length ? k / its.length * 100 : 0) + '%'; g.n.textContent = k + ' / ' + its.length; }
  });
  let t = 0;
  addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; up(); wires(); stage(); }); }, {passive: true});
  stage(); setTimeout(() => { up(); wires(); }, 300); setInterval(up, 600);
})();
