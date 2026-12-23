// The only desktop section selector. The highlight follows the section in view.
(() => {
  const ST = [['소개', '.hero'], ['주요 역량', '#skills', 'skills'], ['개인 이력', '#career', 'career'], ['플레이 스토리', '#play', 'play'], ['영화와 책', '#media', 'media'], ['프로젝트', '#projects'], ['목표와 연락', '.fw']]
    .map(([n, s, k]) => [n, document.querySelector(s), k]).filter(x => x[1])
    .sort((a,b) => a[1] === b[1] ? 0 : a[1].compareDocumentPosition(b[1]) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  if (!ST.length) return;
  const root = document.documentElement, nav = document.createElement('nav'); nav.className = 'toc'; nav.setAttribute('aria-label', '목차');
  nav.innerHTML = '<p class="tt">목차</p><ol></ol>';
  const ol = nav.querySelector('ol'), mk = document.createElement('b'); mk.className = 'mk'; mk.setAttribute('aria-hidden', 'true');
  const LI = ST.map(([n, el], i) => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = el.id ? '#' + el.id : '#top'; a.innerHTML = '<span></span>'; a.firstChild.textContent=n;
    a.addEventListener('click', e => { e.preventDefault(); const top = document.querySelector('.top'), off = (top ? top.offsetHeight : 0) + 10;
      scrollTo({top: el === ST[0][1] ? 0 : el.getBoundingClientRect().top + scrollY - off, behavior: 'smooth'}); a.blur(); });
    li.append(a); ol.append(li); return li;
  });
  ol.prepend(mk); document.body.append(nav);
  let cur = -1, seen = 0;
  const place = () => { const li = LI[cur]; if (!li) return; mk.style.height = li.offsetHeight + 'px'; mk.style.transform = `translateY(${li.offsetTop}px)`; };
  // 지금 구역이 바뀌면 목차 띠 자리에서 뒤 배경(aura.js)으로 파동
  const ping = () => { const li = LI[cur]; if (!li || !seen) return; const r = li.getBoundingClientRect();
    dispatchEvent(new CustomEvent('pf:wave', {detail: {x: r.left + 18, y: r.top + r.height / 2, c: getComputedStyle(root).getPropertyValue('--ga').trim() || '#d2c88a', s: .55}})); };
  const on = () => {
    let k = 0; ST.forEach(([, el], i) => { if (el.getBoundingClientRect().top < innerHeight * .4) k = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = ST.length - 1;
    ST.forEach(([, el], i) => LI[i].classList.toggle('got', el.classList.contains('gone')));
    if (k !== cur) { cur = k; LI.forEach((li, i) => { li.classList.toggle('on', i === k); const a = li.firstChild; if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); place(); ping(); seen = 1; }
  };
  addEventListener('scroll', on, {passive: true}); addEventListener('resize', () => { place(); on(); }); addEventListener('load', () => { on(); place(); }); on();
  requestAnimationFrame(() => { nav.classList.add('in'); place(); });
})();
