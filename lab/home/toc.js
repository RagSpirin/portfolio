// 왼쪽 목차(형락 님 12/11 18시 "왼쪽에 목차", 21:40 "저런 목차 말고 잘 보이고 목차라는 걸 알 수 있게").
// 제목이 있는 판에 번호와 구역 이름, 지금 구역은 채운 띠가 미끄러져 옴, 물건이 있는 구역은 받은 수/전체, 아래에 받은 물건 합계 막대.
// 화면 왼쪽 가장자리의 구역 이동 표시라 본문 안 빠른 이동 링크 금지의 예외(rail-nav 와 같은 자리). 누르면 그 구역 머리로 부드럽게 이동.
(() => {
  const ST = [['소개', '.hero'], ['주요 역량', '#skills', 'skills'], ['개인 이력', '#career', 'career'], ['플레이 스토리', '#play', 'play'], ['영화와 책', '#media', 'media'], ['프로젝트', '#projects'], ['목표와 연락', '.fw']]
    .map(([n, s, k]) => [n, document.querySelector(s), k]).filter(x => x[1]);
  if (!ST.length) return;
  const root = document.documentElement, nav = document.createElement('nav'); nav.className = 'toc'; nav.setAttribute('aria-label', '목차');
  // 다루는 법(형락 님 12/11 21:40 "오브젝트랑 어떻게 상호작용하는지"): 게임 화면 구석의 조작 안내처럼 아이콘과 짧은 말 셋
  const HOW = '<div class="how" aria-label="물건 다루는 법"><p><i class="h-tap" aria-hidden="true"></i>물건을 누르면 움직여요</p><p><i class="h-go" aria-hidden="true"></i>읽고 지나가면 캐릭터가 받아요</p><p><i class="h-cell" aria-hidden="true"></i>장비 칸을 누르면 다시 봐요</p></div>';
  nav.innerHTML = '<p class="tt">목차</p><ol></ol><p class="sum"><span>받은 물건</span><b>0 / 0</b><i aria-hidden="true"><u></u></i></p>' + HOW;
  const ol = nav.querySelector('ol'), sumB = nav.querySelector('.sum b'), bar = nav.querySelector('.sum u'), mk = document.createElement('b'); mk.className = 'mk'; mk.setAttribute('aria-hidden', 'true');
  const LI = ST.map(([n, el], i) => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = el.id ? '#' + el.id : '#top'; a.innerHTML = '<em></em><span></span><small></small>'; a.children[0].textContent = i + 1; a.children[1].textContent = n;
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
  // 받은 수: hero.js(pfChar.got)가 구역별 [받은 수, 전체]를 준다
  const cnt = () => { const g = window.pfChar && window.pfChar.got && window.pfChar.got(); if (!g) return; let a = 0, b = 0;
    ST.forEach(([, , k], i) => { const x = k && g[k], sm = LI[i].querySelector('small'); if (!x) return; const s = x[0] + '/' + x[1]; if (sm.textContent !== s) sm.textContent = s; LI[i].classList.toggle('full', x[0] >= x[1]); a += x[0]; b += x[1]; });
    const s = a + ' / ' + b; if (sumB.textContent !== s) { sumB.textContent = s; bar.style.width = (b ? a / b * 100 : 0) + '%'; } nav.classList.toggle('has', b > 0); };
  addEventListener('scroll', on, {passive: true}); addEventListener('resize', () => { place(); on(); }); addEventListener('load', () => { on(); place(); }); on(); setInterval(cnt, 350);
  addEventListener('pf:got', cnt); // 장비 칸이 바뀌는 순간 같이 바꾼다(장비 창 숫자와 맞춤)
  requestAnimationFrame(() => { nav.classList.add('in'); place(); });
})();
