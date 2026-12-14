// Keep enlarged evidence beside the text that prompted the reader to open it.
document.addEventListener('click', e => {
  const link=e.target.closest('a.zm, .skp .ev .shot img');
  if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const holder=link.closest('.qa-record,.bio,.reader-page,.ability-panel,.ft,.sec');
  if(!holder)return;
  e.preventDefault();
  const img=link.matches('img')?link:link.querySelector('img');
  const caption=img?.alt||link.closest('figure')?.querySelector('figcaption')?.textContent||link.textContent.trim();
  window.folioRead.picture(link,holder,link.getAttribute('href')||img.src,caption);
});
// 위 목차: 지금 읽는 구역을 밝히고, "목표와 연락"은 맨 아래 목표와 연락처로 바로 간다(전에는 프로젝트 앞 끝 장면으로 갔음).
(() => {
  const fw = document.querySelector('.fw'), ga = document.querySelector('.nv a[href="#fin"]'); if (fw && ga) { fw.id = 'goal'; ga.setAttribute('href', '#goal'); }
  const NV = [...document.querySelectorAll('.nv a[href^="#"]')].map(a => [a, document.querySelector(a.getAttribute('href'))]).filter(x => x[1]);
  let cur = -2; const on = () => { let k = -1; NV.forEach(([, s], i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 8 && NV.length) k = NV.length - 1;
    if (k !== cur) { cur = k; NV.forEach(([a], i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); } };
  addEventListener('scroll', on, {passive: true}); addEventListener('load', on); on();
})();
