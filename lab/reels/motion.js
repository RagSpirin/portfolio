/* Reels polish: 구역 제목은 가림막 걷히듯(Mask Reveal), 사진은 같은 줄에서 차례로(Stagger).
   script 태그의 data-titles, data-items 로 대상을 정한다. 첫 화면 안의 것은 바로 보이고, 한 번 나타나면 다시 숨기지 않는다. */
(() => {
  const me = document.currentScript;
  if (!me || !('IntersectionObserver' in window)) return;
  const q = s => s ? [...document.querySelectorAll(s)].filter(el => !el.closest('dialog,[hidden],header.top,nav')) : [];
  const titles = q(me.dataset.titles), items = q(me.dataset.items);
  const byParent = new Map();
  items.forEach(el => { const p = el.parentElement, n = byParent.get(p) || 0; el.style.setProperty('--rp-i', String(n % 6)); byParent.set(p, n + 1); });
  titles.forEach(t => t.classList.add('rp-title'));
  items.forEach(el => el.classList.add('rp-item'));
  const show = el => el.classList.add('rp-in');
  const all = [...titles, ...items];
  all.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(el); });
  document.documentElement.classList.add('rp-on');
  // 가려진 제목은 크기가 0으로 잡혀서 제목을 감싼 칸을 지켜본다
  const box = new Map(); titles.forEach(t => box.set(t.parentElement, (box.get(t.parentElement) || []).concat(t)));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    show(e.target); (box.get(e.target) || []).forEach(show); io.unobserve(e.target);
  }), {rootMargin: '0px 0px -6% 0px'});
  // 가로로 넘기는 줄 안의 사진은 화면 밖에 있어도 줄이 보이면 함께 보이게
  items.forEach(el => { const p = el.parentElement; box.set(p, (box.get(p) || []).concat(el)); });
  items.forEach(el => el.classList.contains('rp-in') || io.observe(el));
  box.forEach((ts, p) => ts.every(t => t.classList.contains('rp-in')) || io.observe(p));
  const flush = () => all.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(el); });
  // 접힌 묶음(details)을 펼치면 안의 사진을 차례로 보여 준다
  document.addEventListener('toggle', e => { if (e.target.open) requestAnimationFrame(() => e.target.querySelectorAll('.rp-item,.rp-title').forEach(show)); }, true);
  addEventListener('hashchange', () => setTimeout(flush, 60));
  addEventListener('beforeprint', () => all.forEach(show));
})();
