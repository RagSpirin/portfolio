/* 가장자리 이동 표시(rail-nav.css): 구역 목록은 아래 STOPS 만 고치면 된다. 없는 구역은 건너뛴다. */
(() => {
  const STOPS = [
    ['소개', '.circus-hero'],
    ['조작감과 테스트', '#combat-focus'],
    ['개인 이력', '#career'],
    ['주요 역량', '#capabilities'],
    ['프로젝트', '#projects'],
    ['게임', '.medium-games'],
    ['영화와 시리즈', '.medium-films'],
    ['책', '.medium-books'],
    ['앞으로의 목표', '.home-closing']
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

  /* 점은 목표 위치로 바로 뛰지 않고 프레임마다 조금씩 따라간다(휠 한 칸씩 끊겨도 부드럽게) */
  let goal = 0, shown = null, gliding = false, last = 0;
  const paint = () => {
    train.style.transform = 'translate3d(0,' + shown.toFixed(2) + 'px,0)';
    fill.style.transform = 'scaleY(' + (Math.max(0, shown - 8) / 200).toFixed(4) + ')';
  };
  const glide = now => {
    const dt = Math.min(64, now - last); last = now;
    shown += (goal - shown) * (1 - Math.exp(-dt / 170));
    if (Math.abs(goal - shown) < .05) { shown = goal; gliding = false; } else requestAnimationFrame(glide);
    paint();
  };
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
    /* 점은 지금 구역 이름 옆에 머물고, 구역이 바뀔 때만 다음 이름 옆으로 옮겨 간다 */
    const y = items[cur].offsetTop + items[cur].offsetHeight / 2;
    goal = y;
    if (shown === null) { shown = y; paint(); } else if (!gliding) { gliding = true; last = performance.now(); requestAnimationFrame(glide); }
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
})();
