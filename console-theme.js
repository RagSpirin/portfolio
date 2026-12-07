/* 게임기 테마 층. 시안 확인용으로 주소 끝 ?theme=1 (가볍게) 또는 ?theme=2 (진하게) 일 때만 켠다. */
(() => {
  const lv = +(new URLSearchParams(location.search).get('theme') || 0); if (!lv) return;
  const B = document.body; B.classList.add('ct'); if (lv > 1) B.classList.add('ct2');
  const el = h => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const GAMES = [{t: '커튼콜', v: 'curtaincall/assets/curtaincall-play.mp4', l: 'curtaincall/index.html'}, {t: 'DOLL EYE PINBALL', v: 'pinball/gameplay.mp4', l: 'pinball/index.html'}];
  /* 영상 창 */
  const dlg = el('<dialog class="ct-dlg"><button type="button">✕ 닫기</button><video controls playsinline></video></dialog>'); B.append(dlg);
  const dv = dlg.querySelector('video'); const play = src => { dv.src = src; dlg.showModal(); dv.play().catch(() => {}); };
  dlg.querySelector('button').onclick = () => dlg.close(); dlg.addEventListener('close', () => dv.pause()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  /* 첫 화면: 소개 글 자리에 게임기 화면 */
  const h1 = document.querySelector('.hero-heading h1');
  if (h1) {
    const gs = el(`<div class="gs"><div class="gs-body"><div class="gs-screen"><span class="gs-now"><i></i><span></span></span><video muted loop playsinline autoplay></video><button class="gs-big" type="button" aria-label="플레이 영상 크게 보기">▶</button></div><div class="gs-bar"><span class="led"></span>프로젝트를 고르면 영상이 바로 나옵니다<span class="gs-tabs"></span></div></div><div class="gs-acts"><button class="ct-btn k" type="button" data-big><b>A</b>플레이 영상 크게 보기</button><a class="ct-btn" data-more><b>B</b>프로젝트 자세히</a></div></div>`);
    h1.after(gs); let cur = 0; const v = gs.querySelector('video'), tabs = gs.querySelector('.gs-tabs');
    const set = i => { cur = i; v.src = GAMES[i].v; v.play().catch(() => {}); gs.querySelector('.gs-now span').textContent = '플레이 중: ' + GAMES[i].t; gs.querySelector('[data-more]').href = GAMES[i].l; [...tabs.children].forEach((b, k) => b.classList.toggle('on', k === i)); };
    GAMES.forEach((g, i) => { const b = el(`<button type="button">${g.t}</button>`); b.onclick = () => set(i); tabs.append(b); });
    gs.querySelector('.gs-screen').onclick = gs.querySelector('[data-big]').onclick = () => play(GAMES[cur].v); set(0);
  }
  /* 구역 제목 꼬리표와 책갈피 목차 */
  const SEC = [['개인 이력', '#career'], ['주요 역량', '.skills-frame'], ['프로젝트', '#projects'], ['게임', '.medium-games'], ['영화와 책', '.medium-films'], ['앞으로의 목표', '.home-closing']].map(s => [s[0], document.querySelector(s[1])]).filter(s => s[1]);
  const top = el('<nav class="ct-top" aria-label="구역 이동"></nav>'); B.append(top);
  SEC.forEach(([n, node], i) => {
    const h = node.querySelector('h2'); if (h) h.prepend(el(`<span class="ct-stage">STAGE ${String(i + 1).padStart(2, '0')}</span>`));
    const t = el(`<button class="ct-tab" type="button">${n}</button>`); t.onclick = () => node.scrollIntoView({behavior: 'smooth', block: 'start'}); top.append(t);
  });
  top.append(el('<span class="sp"></span>'), el('<a class="ct-btn" href="pdf/joo-hyungrak-portfolio-landscape.pdf">PDF</a>'), el('<a class="ct-btn k" href="mailto:robot1227@naver.com"><b>A</b>연락하기</a>'));
  const toast = lv > 1 ? el('<div class="ct-toast"><i>★</i><span><small>구역 도착</small><b></b></span></div>') : null; if (toast) B.append(toast);
  let last = -1, tt;
  const onScroll = () => {
    top.classList.toggle('on', scrollY > innerHeight * .6);
    let c = -1; SEC.forEach(([, n], i) => { if (n.getBoundingClientRect().top < innerHeight * .4) c = i; });
    [...top.querySelectorAll('.ct-tab')].forEach((t, i) => t.setAttribute('aria-current', i === c));
    if (toast && c !== last && c >= 0) { toast.querySelector('b').textContent = SEC[c][0]; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); }
    last = c;
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  /* 프로젝트: 단추를 게임기 단추로, 영상 단추 추가 */
  [['#project-curtaincall', GAMES[0].v], ['#project-pinball', GAMES[1].v], ['#project-golem', null]].forEach(([s, v]) => {
    const a = document.querySelector(s); if (!a) return; const link = a.querySelector('a.spec-link'); if (!link) return;
    const acts = el('<div class="ct-acts"></div>'); link.before(acts); acts.append(link);
    if (v) { const p = el('<button class="ct-btn k" type="button"><b>A</b>플레이 영상</button>'); p.onclick = () => play(v); acts.append(p); }
    acts.append(el(`<a class="ct-btn" href="${link.getAttribute('href')}"><b>B</b>${link.textContent.trim().replace(/\s*→$/, '')}</a>`));
  });
  /* 구역마다 다른 세계: 먼저 게임과 영화 두 구역만 */
  if (lv > 1) {
    const root = document.documentElement;
    const px = (rows, pal) => { const h = rows.length, w = rows[0].length; let r = ''; rows.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`; })); return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${r}</svg>`); };
    const BP = {k: '#0d0f2b', w: '#ffffff', p: '#ff9db5', r: '#e23b3b'};
    const bun = ['..kk....kk..', '.kwwk..kwwk.', '.kwpk..kwpk.', '.kwpk..kwpk.', '.kwwkkkkwwk.', 'kwwwwwwwwwwk', 'kwwkwwwwkwwk', 'kwwwwppwwwwk', '.kwwwwwwwwk.', '..krrrrrrk..', '.kwwwwwwwwk.', '.kwwwwwwwwk.'];
    const bunA = px([...bun, '..kwwkkwwk..', '..kkk..kkk..'], BP), bunB = px([...bun, '.kwwk..kwwk.', '.kkk....kkk.'], BP);
    const coin = px(['..yyyy..', '.yYYYYy.', 'yYYyyYYy', 'yYYyYYYy', 'yYYyYYYy', 'yYYyyYYy', '.yYYYYy.', '..yyyy..'], {y: '#a8720a', Y: '#ffd23f'});
    const moon = px(['...yyyyyy...', '..yyyyyyyy..', '.yyyyyyddyy.', 'yyyyyyyddyyy', 'yyddyyyyyyyy', 'yyddyyyyyyyy', 'yyyyyyyyyyyy', 'yyyyyyyddyyy', 'yyyyydyddyyy', '.yyyyyyyyyy.', '..yyyyyyyy..', '...yyyyyy...'], {y: '#fff3b0', d: '#e6d27a'});
    const stars = seed => { let r = '', s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 26; i++) { const x = Math.floor(rnd() * 60) * 8, y = Math.floor(rnd() * 60) * 8, big = rnd() > .75; r += `<rect x="${x}" y="${y}" width="${big ? 8 : 4}" height="${big ? 8 : 4}" fill="${rnd() > .8 ? '#ffd23f' : '#fff'}"/>`; if (big) r += `<rect x="${x - 4}" y="${y + 2}" width="16" height="4" fill="#fff"/><rect x="${x + 2}" y="${y - 4}" width="4" height="16" fill="#fff"/>`; } return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" shape-rendering="crispEdges">${r}</svg>`)}')`; };
    const hill = (col, w, hts) => { let r = ''; const sw = w / hts.length; hts.forEach((h, i) => r += `<rect x="${i * sw}" y="${200 - h}" width="${sw + .5}" height="${h}" fill="${col}"/>`); return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="200" shape-rendering="crispEdges">${r}</svg>`)}')`; };
    const H1 = [16, 32, 48, 64, 80, 96, 104, 112, 112, 104, 96, 80, 64, 48, 32, 16, 8, 8, 24, 40, 56, 64, 64, 56, 40, 24, 8, 8], H2 = [40, 64, 88, 112, 136, 152, 168, 176, 176, 168, 152, 136, 112, 88, 64, 40, 24, 24, 24, 40];
    const games = document.querySelector('.medium-games'), films = document.querySelector('.medium-films');
    if (games) { games.classList.add('wd', 'wd-nes'); const gt = games.querySelector('.medium-title'); if (gt && gt.lastChild) gt.lastChild.textContent = '플레이 스토리';
      const bl = el(`<div class="wd-bleed" aria-hidden="true"><div class="nes-sky"></div><div class="nes-stars" style="background-image:${stars(7)}"></div><div class="nes-stars b" style="background-image:${stars(31)};background-position:240px 160px"></div><img class="nes-moon px" src="${moon}" alt=""><div class="nes-hill far" style="background-image:${hill('#2c2f78', 640, H2)}"></div><div class="nes-hill" style="background-image:${hill('#3a3f9c', 448, H1)}"></div>
        <div class="nes-hud"><div><small>PLAYER</small>주형락</div><div><small>PLAY TIME</small>5461H</div><div><small>LIBRARY</small>501</div><div><small>STAGE</small>플레이 스토리</div></div>
        <div class="nes-isle" style="left:4%;top:44%;width:120px"></div><img class="nes-coin px" src="${coin}" style="left:calc(4% + 36px);top:calc(44% - 62px);width:48px;height:48px" alt="">
        <div class="nes-isle" style="right:3.500%;top:30%;width:144px"></div><img class="nes-coin px" src="${coin}" style="right:calc(3.500% + 78px);top:calc(30% - 62px);width:48px;height:48px;animation-delay:.3s!important" alt=""><img class="nes-coin px" src="${coin}" style="right:calc(3.500% + 18px);top:calc(30% - 62px);width:48px;height:48px;animation-delay:.6s!important" alt="">
        <div class="nes-isle" style="right:6%;top:66%;width:96px"></div><img class="nes-coin px" src="${coin}" style="right:calc(6% + 24px);top:calc(66% - 62px);width:48px;height:48px;animation-delay:.45s!important" alt="">
        <div class="nes-ground"></div><div class="nes-sign"><span>영화관 ▼</span></div><div class="nes-bunny"><img class="px" src="${bunA}" alt=""><img class="px" src="${bunB}" alt=""></div></div>`.replace(/3\.500%/g, '3.5%'));
      games.append(bl, el('<div class="wd-panel" aria-hidden="true"></div>'), el('<div class="wd-front" aria-hidden="true"><div class="nes-start">STAGE START!</div></div>'));
      const bunny = bl.querySelector('.nes-bunny');
      const walk = () => { const r = games.getBoundingClientRect(), vh = innerHeight; const t = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * .6))); bunny.style.left = (4 + t * 78) + '%'; };
      addEventListener('scroll', walk, {passive: true}); walk(); }
    if (films) { films.classList.add('wd', 'wd-cine');
      films.append(el('<div class="wd-bleed" aria-hidden="true"><div class="cine-room"></div><div class="cine-seats back"></div><div class="cine-seats"></div></div>'), el('<div class="wd-panel" aria-hidden="true"></div>'), el('<div class="wd-front" aria-hidden="true"><div class="cine-cur l"></div><div class="cine-cur r"></div><div class="cine-val"></div><div class="cine-marquee"><b>지금 상영 중</b><small>영화 814편, 시리즈 93편</small></div></div>')); }
    const size = () => { const zoom = +getComputedStyle(B).zoom || 1; root.style.setProperty('--vw', (root.clientWidth / zoom) + 'px'); const w = document.querySelector('.wd'); if (w) root.style.setProperty('--mw', ((root.clientWidth / zoom - w.offsetWidth) / 2) + 'px'); };
    size(); addEventListener('resize', size); addEventListener('load', size); [300, 1000, 2500].forEach(t => setTimeout(size, t));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); }), {rootMargin: '0px 0px -40% 0px'});
    document.querySelectorAll('.wd').forEach(w => io.observe(w));
  }
})();
