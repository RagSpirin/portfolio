// lab/home: 펼치는 역량 줄, 고른 표지 크게, 구역 머리의 진행 막대
(() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  $$('.skh').forEach((h, i) => {
    const tg = () => h.setAttribute('aria-expanded', h.getAttribute('aria-expanded') !== 'true');
    h.onclick = tg;
    h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } };
    if (!i) tg();
  });
  $$('.shelf').forEach(sh => {
    const pk = document.createElement('div'), im = document.createElement('img'), w = document.createElement('div');
    pk.className = 'pk'; im.className = 'bigc'; im.alt = ''; pk.append(im, w);
    $$('.note', sh).forEach(n => w.append(n)); sh.append(pk);
    const bs = $$('[data-i]', sh);
    const set = () => { const b = bs.find(x => x.getAttribute('aria-pressed') === 'true') || bs[0]; im.src = b.querySelector('img').src; };
    bs.forEach(b => b.addEventListener('click', () => setTimeout(set)));
    set();
  });
  const pgs = $$('.pg').map(p => ({sec: p.closest('.sec'), u: p.querySelector('u'), n: p.querySelector('span'), v: -1}));
  const up = () => pgs.forEach(g => {
    const its = $$('.it', g.sec), k = its.filter(x => x.classList.contains('used')).length;
    if (k !== g.v) { g.v = k; g.u.style.width = (its.length ? k / its.length * 100 : 0) + '%'; g.n.textContent = k + ' / ' + its.length; }
  });
  let t = 0;
  addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; up(); }); }, {passive: true});
  setTimeout(up, 300); setInterval(up, 600);
})();
