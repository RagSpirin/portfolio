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
})();
