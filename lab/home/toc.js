// 왼쪽 목차(12/11 18시 형락 님 "왼쪽에 목차 넣고"). 화면 왼쪽 가장자리의 구역 이동 표시라 본문 안 빠른 이동 링크 금지의 예외(rail-nav 와 같은 자리).
// 구역 이름이 늘 보이고 지금 구역은 굵게, 고리 표시는 구역이 바뀔 때만 옆 이름으로 미끄러짐. 구역을 지나 물건이 캐릭터에게 모이면(.sec.gone) 그 점이 채워짐. 누르면 그 구역 머리로 부드럽게 이동.
(() => {
  const ST = [['소개', '.hero'], ['주요 역량', '#skills'], ['개인 이력', '#career'], ['플레이 스토리', '#play'], ['영화와 책', '#media'], ['프로젝트', '#projects'], ['목표와 연락', '.fw']]
    .map(([n, s]) => [n, document.querySelector(s)]).filter(x => x[1]);
  if (!ST.length) return;
  const nav = document.createElement('nav'); nav.className = 'toc'; nav.setAttribute('aria-label', '목차');
  const ol = document.createElement('ol'), mk = document.createElement('b'); mk.className = 'mk'; mk.setAttribute('aria-hidden', 'true');
  const LI = ST.map(([n, el]) => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = el.id ? '#' + el.id : '#top'; a.innerHTML = '<i></i><span></span>'; a.lastChild.textContent = n;
    a.addEventListener('click', e => { e.preventDefault(); const top = document.querySelector('.top'), off = (top ? top.offsetHeight : 0) + 10;
      scrollTo({top: el === ST[0][1] ? 0 : el.getBoundingClientRect().top + scrollY - off, behavior: 'smooth'}); a.blur(); });
    li.append(a); ol.append(li); return li;
  });
  ol.append(mk); nav.append(ol); document.body.append(nav);
  let cur = -1;
  const dn = () => ST.forEach(([, el], i) => LI[i].classList.toggle('got', el.classList.contains('gone')));
  const mo = new MutationObserver(dn); ST.forEach(([, el]) => mo.observe(el, {attributes: true, attributeFilter: ['class']}));
  const place = () => { const li = LI[cur]; if (li) mk.style.transform = `translateY(${li.offsetTop + li.offsetHeight / 2 - 7.5}px)`; };
  const on = () => {
    let k = 0; ST.forEach(([, el], i) => { if (el.getBoundingClientRect().top < innerHeight * .4) k = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = ST.length - 1;
    dn();
    if (k !== cur) { cur = k; LI.forEach((li, i) => { li.classList.toggle('on', i === k); const a = li.firstChild; if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); place(); }
  };
  addEventListener('scroll', on, {passive: true}); addEventListener('resize', () => { place(); on(); }); addEventListener('load', on); on();
  requestAnimationFrame(() => nav.classList.add('in'));
})();
