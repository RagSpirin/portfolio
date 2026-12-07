/* 게임기 홈 화면: 프로젝트 고르기, 영상 창, 연락 창, 책갈피 목차 */
(() => {
  const home = document.querySelector('.console-home'); if (!home) return;
  const SECTIONS = [
    ['프로젝트', '#projects', '#00a6c2'],
    ['개인 이력', '#career', '#1b2f7a'],
    ['주요 역량', '.skills-frame', '#55595f'],
    ['플레이 스토리', '.medium-games', '#b8361c'],
    ['영화와 책', '.medium-films', '#6a5fa8'],
    ['앞으로의 목표', '.home-closing', '#306230']
  ].map(([name, sel, color]) => ({ name, color, node: document.querySelector(sel) })).filter(s => s.node);
  const go = node => scrollTo({ top: Math.max(0, node.getBoundingClientRect().top + scrollY - 70), behavior: 'smooth' });

  /* 첫 화면 메뉴 */
  const menu = home.querySelector('[data-sections]');
  SECTIONS.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.onclick = () => go(s.node); menu.append(b); });

  /* 프로젝트 고르기 */
  const stage = home.querySelector('.ch-stage'), bg = stage.querySelector('.ch-stage-bg');
  const $ = c => stage.querySelector(c), play = $('.ch-play');
  const tiles = [...home.querySelectorAll('.ch-shelf li')];
  let cur = 0;
  const pick = i => {
    cur = (i + tiles.length) % tiles.length; const d = tiles[cur].dataset;
    tiles.forEach((t, k) => t.setAttribute('aria-selected', k === cur));
    bg.style.opacity = .3; setTimeout(() => { bg.src = d.bg; bg.style.opacity = 1; }, 120);
    $('.ch-tag').textContent = d.tag; $('.ch-title').textContent = d.title; $('.ch-desc').textContent = d.desc;
    $('.ch-meta').innerHTML = (d.meta || '').split(';').filter(Boolean).map(x => { const [k, v] = x.split('|'); return `<div><dt>${k}</dt><dd>${v}</dd></div>`; }).join('');
    const links = $('.ch-links'); links.innerHTML = '';
    if (d.video) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ch-btn is-video'; b.textContent = '▶ 플레이 영상'; b.onclick = () => openVideo(); links.append(b); }
    (d.links || '').split(';').filter(Boolean).forEach(x => {
      const [k, v] = x.split('|'); const a = document.createElement('a'); a.className = 'ch-btn'; a.href = v; a.textContent = /^https?:/.test(v) ? k + ' ↗' : k + ' →';
      if (/^https?:/.test(v)) { a.target = '_blank'; a.rel = 'noopener'; } links.append(a);
    });
    play.hidden = !d.video;
  };
  tiles.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(cur + (e.key === 'ArrowRight' ? 1 : -1)); tiles[cur].focus(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); if (tiles[i].dataset.video) openVideo(); }
    });
  });

  /* 영상 창 */
  const vd = document.querySelector('.ch-video'), vid = vd.querySelector('video');
  function openVideo(src) { vid.src = typeof src === 'string' ? src : tiles[cur].dataset.video; vd.showModal(); vid.play().catch(() => {}); }
  play.addEventListener('click', openVideo);
  document.querySelectorAll('.proj-play[data-video]').forEach(b => b.addEventListener('click', () => openVideo(b.dataset.video)));
  vd.addEventListener('close', () => { vid.pause(); vid.removeAttribute('src'); vid.load(); });

  /* 연락 창 */
  const cd = document.querySelector('.ch-contact');
  document.addEventListener('click', e => { if (e.target.closest('[data-contact]')) cd.showModal(); });
  document.querySelectorAll('.ch-dialog').forEach(d => {
    d.querySelector('.ch-close').onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });
  pick(0);

  /* 책갈피 목차 */
  const bar = document.createElement('nav'); bar.className = 'bm-bar'; bar.setAttribute('aria-label', '구역 이동');
  const tabs = SECTIONS.map(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bm-tab'; b.textContent = s.name; b.style.setProperty('--bm', s.color); b.onclick = () => go(s.node); bar.append(b); return b; });
  const end = document.createElement('div'); end.className = 'bm-end';
  end.innerHTML = home.querySelector('.ch-actions').innerHTML; bar.append(end);
  document.body.append(bar);
  let ticking = false;
  const update = () => {
    ticking = false;
    bar.classList.toggle('is-on', home.getBoundingClientRect().bottom < 0);
    let c = -1; SECTIONS.forEach((s, i) => { if (s.node.getBoundingClientRect().top <= innerHeight * .35) c = i; });
    tabs.forEach((t, i) => t.setAttribute('aria-current', i === c));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

/* 눌리는 표시: 그냥 지나치기 쉬운 것에 깜박이는 꼬리표 */
(() => {
  document.querySelectorAll('#career .career-card, #career .award-zoom, .cinema-capture, #projects .analysis-thumb').forEach(el => el.classList.add('tap-cue'));
})();

/* 구역에 들어올 때 제목이 한 번 켜지듯 나타난다 */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('boot-in'); io.unobserve(e.target); } }), { threshold: 0.08 });
  document.querySelectorAll('#projects, #career, .skills-frame > .practice, .medium-games, .medium-films, .medium-books, .home-closing').forEach(s => io.observe(s));
})();
