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
  ol.append(fill);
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
    fill.style.height = Math.max(0, items[cur].offsetTop + 8 - 8) + 'px';
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
})();
