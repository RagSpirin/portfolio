/* 가장자리 이동 표시(rail-nav.css): 구역 목록은 아래 STOPS 만 고치면 된다. 없는 구역은 건너뛴다. */
(() => {
  const STOPS = [
    ['소개', '.circus-hero'],
    ['개인 이력', '#career'],
    ['주요 역량', '#capabilities'],
    ['프로젝트', '#projects'],
    ['게임', '.medium-games'],
    ['영화·시리즈', '.medium-films'],
    ['책', '.medium-books'],
    ['앞으로 만들고 싶은 것', '.home-closing']
  ].map(([name, sel]) => ({ name, node: document.querySelector(sel) })).filter(s => s.node);
  if (STOPS.length < 2) return;

  const nav = document.createElement('nav');
  nav.className = 'rail-nav'; nav.setAttribute('aria-label', '구역 이동');
  const ol = document.createElement('ol');
  const fill = document.createElement('span'); fill.className = 'rail-fill'; fill.setAttribute('aria-hidden', 'true');
  const train = document.createElement('span'); train.className = 'rail-train'; train.setAttribute('aria-hidden', 'true');
  ol.append(fill, train);
  const items = STOPS.map(s => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button';
    const name = document.createElement('span'); name.className = 'rail-name'; name.textContent = s.name;
    const dot = document.createElement('span'); dot.className = 'rail-dot'; dot.setAttribute('aria-hidden', 'true');
    b.append(name, dot);
    b.addEventListener('click', () => {
      const y = s.node.getBoundingClientRect().top + scrollY - 24;
      scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    });
    li.append(b); ol.append(li);
    return li;
  });
  nav.append(ol); document.body.append(nav);

  let ticking = false;
  const update = () => {
    ticking = false;
    const mark = innerHeight * .38;
    let cur = 0;
    STOPS.forEach((s, i) => { if (s.node.getBoundingClientRect().top <= mark) cur = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = STOPS.length - 1;
    items.forEach((li, i) => {
      li.classList.toggle('is-current', i === cur);
      li.classList.toggle('is-passed', i < cur);
      li.firstChild.toggleAttribute('aria-current', i === cur);
    });
    /* 움직이는 점: 구역 시작 위치 사이를 스크롤 양에 비례해 이어 달린다 */
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const at = STOPS.map((s, i) => i ? Math.min(max, Math.max(0, s.node.getBoundingClientRect().top + scrollY - mark)) : 0);
    for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1]);
    const ys = items.map(li => li.offsetTop + li.offsetHeight / 2);
    const pos = Math.min(scrollY, max);
    let y = ys[ys.length - 1];
    for (let i = 0; i < at.length - 1; i++) {
      if (pos < at[i + 1]) { const span = at[i + 1] - at[i]; y = ys[i] + (ys[i + 1] - ys[i]) * (span ? (pos - at[i]) / span : 1); break; }
    }
    fill.style.height = Math.max(0, y - 8) + 'px';
    train.style.transform = 'translateY(' + y + 'px)';
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
})();
