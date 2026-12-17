/* Reels polish: 구역 제목 Mask Reveal, 카드와 줄 Stagger, 구역 선 Stroke Draw.
   처음 화면 안에 있는 것은 바로 보이게 하고, 한 번 나타나면 다시 숨기지 않는다. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const html = document.documentElement;
  const titles = [...document.querySelectorAll('main .chapter-title, #interests .chapter-title')];
  const groups = ['.tile-grid > *', '#career article, #career .timeline li, #career [class*=row]', '#analysis article.study', '.case-browser > h3'];
  const items = [];
  groups.forEach(sel => {
    const list = [...document.querySelectorAll(sel)].filter(el => !el.closest('dialog'));
    list.forEach((el, i) => { el.style.setProperty('--i', String(i % 6)); items.push(el); });
  });
  titles.forEach(t => t.classList.add('rp-title'));
  items.forEach(el => el.classList.add('rp-item'));
  const rules = [...document.querySelectorAll('main .chapter, main #interests')];
  rules.forEach(r => r.classList.add('rp-rule'));
  const show = el => el.classList.add('rp-in');
  const fold = innerHeight;
  [...titles, ...items, ...rules].forEach(el => { if (el.getBoundingClientRect().top < fold) show(el); });
  html.classList.add('rp-on');
  // 가려진 제목은 크기가 0으로 잡히므로 제목을 감싼 칸을 지켜본다
  const watch = new Map();
  titles.forEach(t => watch.set(t.parentElement, t));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    show(e.target); const t = watch.get(e.target); if (t) show(t);
    io.unobserve(e.target);
  }), {rootMargin: '0px 0px -8% 0px', threshold: 0});
  [...items, ...rules].forEach(el => { if (!el.classList.contains('rp-in')) io.observe(el); });
  watch.forEach((t, box) => { if (!t.classList.contains('rp-in')) io.observe(box); });
  // 인쇄나 목차 이동 때 숨은 채로 남지 않게
  addEventListener('beforeprint', () => [...titles, ...items, ...rules].forEach(show));
  addEventListener('hashchange', () => setTimeout(() => [...titles, ...items, ...rules].forEach(el => { if (el.getBoundingClientRect().top < innerHeight) show(el); }), 50));
})();
