/* 게임기 테마 층. 시안 확인용으로 주소 끝 ?theme=1 (가볍게) 또는 ?theme=2 (진하게) 일 때만 켠다. */
(() => {
  const lv = +(new URLSearchParams(location.search).get('theme') || 0); if (!lv || lv === 3) return;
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
  /* 게임기에서 실행되는 것처럼: 먼저 플레이 스토리 구역 한 곳, 브라운관 TV와 거치형 게임기 */
  if (lv > 1) {
    const root = document.documentElement, games = document.querySelector('.medium-games');
    if (games) {
      games.classList.add('wd', 'wd-crt'); const gt = games.querySelector('.medium-title'); if (gt && gt.lastChild) gt.lastChild.textContent = '플레이 스토리';
      const discs = ['#b3261e', '#1f4a3b', '#e0a526', '#2b4bd8', '#6a5fa8', '#d9d4c8', '#1c1d21'].map((c, i) => `<i style="bottom:${i * 22}px;background:${c};left:${[0, 8, -6, 4, -3, 7, 0][i]}px"></i>`).join('');
      const pad = `<svg class="cs-pad" viewBox="0 0 230 150"><path d="M-70 96 C-30 150 20 60 62 70" fill="none" stroke="#0c0d10" stroke-width="7" stroke-linecap="round"/><path d="M52 44 C70 30 160 30 178 44 C204 52 222 112 214 134 C208 150 186 148 176 132 L160 104 L70 104 L54 132 C44 148 22 150 16 134 C8 112 26 52 52 44Z" fill="#1d1e23" stroke="#08080a" stroke-width="3"/><path d="M56 48 C74 36 156 36 174 48" fill="none" stroke="#3a3c44" stroke-width="3" stroke-linecap="round"/><g fill="#0b0b0e"><rect x="52" y="62" width="12" height="34" rx="2"/><rect x="41" y="73" width="34" height="12" rx="2"/></g><circle cx="88" cy="100" r="13" fill="#0b0b0e" stroke="#34363d" stroke-width="3"/><circle cx="142" cy="100" r="13" fill="#0b0b0e" stroke="#34363d" stroke-width="3"/><g stroke="#08080a" stroke-width="2"><circle cx="172" cy="64" r="7" fill="#3fb37a"/><circle cx="188" cy="79" r="7" fill="#d2463d"/><circle cx="172" cy="94" r="7" fill="#4d8dff"/><circle cx="156" cy="79" r="7" fill="#e6a8c8"/></g><rect x="100" y="66" width="12" height="6" rx="3" fill="#0b0b0e"/><rect x="118" y="66" width="12" height="6" rx="3" fill="#0b0b0e"/></svg>`;
      games.append(
        el('<div class="wd-bleed" aria-hidden="true"><div class="rm-wall"></div><div class="rm-glow"></div><div class="rm-base"></div><div class="rm-floor"></div></div>'),
        el('<div class="tv-body" aria-hidden="true"><div class="tv-chin"><span class="tv-grill"></span><span class="tv-plate">JOO</span><span class="tv-grill r"></span><span class="tv-btn" style="right:250px"></span><span class="tv-btn" style="right:200px"></span><span class="tv-led"></span><span class="tv-knob"></span></div></div>'),
        el(`<div class="wd-set" aria-hidden="true"><span class="st-feet"></span><span class="st-top"></span><span class="st-box"></span><span class="st-hole"></span><span class="st-leg" style="left:60px"></span><span class="st-leg" style="right:60px"></span><div class="cs-disc">${discs}</div><div class="cs"><span class="cs-tray"></span><span class="cs-port" style="left:226px"></span><span class="cs-port" style="left:290px"></span><span class="cs-led a"></span><span class="cs-led b"></span></div>${pad}</div>`),
        el('<div class="wd-panel" aria-hidden="true"></div>'),
        el('<div class="wd-front" aria-hidden="true"><div class="tv-glass"></div><div class="tv-glare"></div><div class="tv-osd">AV 1</div><div class="tv-off"></div></div>'));
    }
    const size = () => { const zoom = +getComputedStyle(B).zoom || 1; root.style.setProperty('--vw', (root.clientWidth / zoom) + 'px'); };
    size(); addEventListener('resize', size); addEventListener('load', size); [300, 1000, 2500].forEach(t => setTimeout(size, t));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); }), {rootMargin: '0px 0px -45% 0px'});
    document.querySelectorAll('.wd').forEach(w => io.observe(w));
  }
})();
