/* ?theme=3 일 때만: 플레이 스토리 구역을 3D 방 안 브라운관 TV에서 실행되는 것처럼 */
(() => {
  if (new URLSearchParams(location.search).get('theme') !== '3') return;
  const B = document.body, games = document.querySelector('.medium-games'); if (!games) return;
  B.classList.add('c3');
  const h = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; };
  const box = (w, hh, d, x, y, z, cls, ry = 0) => {
    const b = h(`<div class="b3 ${cls}" style="transform:translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg)"></div>`);
    [['f', w, hh, `translateZ(${d / 2}px)`], ['k', w, hh, `rotateY(180deg) translateZ(${d / 2}px)`], ['l', d, hh, `rotateY(-90deg) translateZ(${w / 2}px)`], ['r', d, hh, `rotateY(90deg) translateZ(${w / 2}px)`], ['t', w, d, `rotateX(90deg) translateZ(${hh / 2}px)`], ['u', w, d, `rotateX(-90deg) translateZ(${hh / 2}px)`]]
      .forEach(([c, fw, fh, tr]) => b.append(h(`<i class="${c}" style="width:${fw}px;height:${fh}px;margin:${-fh / 2}px 0 0 ${-fw / 2}px;transform:${tr}"></i>`)));
    return b;
  };
  const plane = (w, hh, x, y, z, rot, cls) => h(`<div class="p3 ${cls}" style="width:${w}px;height:${hh}px;margin:${-hh / 2}px 0 0 ${-w / 2}px;transform:translate3d(${x}px,${y}px,${z}px) ${rot}"></div>`);

  const gt = games.querySelector('.medium-title'); if (gt && gt.lastChild) gt.lastChild.textContent = '플레이 스토리';
  const natW = games.offsetWidth;
  const s3 = h('<div class="s3"><div class="s3-stage"><div class="s3-world"><div class="s3-objs" aria-hidden="true"></div><div class="s3-scr"><div class="s3-in"></div><div class="s3-glass" aria-hidden="true"></div><div class="s3-osd" aria-hidden="true">AV 1</div><div class="s3-off" aria-hidden="true"></div></div><div class="s3-panel"></div></div><div class="s3-hud"><p>스크롤하면 화면 안으로 들어갑니다</p></div></div></div>');
  games.before(s3);
  const stage = s3.firstChild, world = stage.firstChild, objs = world.children[0], scr = world.children[1], inner = scr.firstChild, panel = world.children[2], hud = stage.lastChild;
  inner.append(games);

  /* TV 앞판의 채널 단추: 구역 이동, 연락하기, 일반 보기 */
  const SEC = [['개인 이력', '#career'], ['주요 역량', '.skills-frame'], ['프로젝트', '#projects'], ['플레이 스토리', null], ['영화와 책', '.medium-films'], ['앞으로의 목표', '.home-closing'], ['연락하기', '.closing-contact']];
  let fly = 0, zoom = 1;
  const enter = () => scrollTo({top: (s3.getBoundingClientRect().top + scrollY) + fly * zoom + 2, behavior: 'smooth'});
  panel.innerHTML = '<span class="pn-grill"></span><span class="pn-led"></span><nav class="pn-keys" aria-label="구역 이동"></nav><a class="pn-plain" href="index.html">일반 보기</a>';
  const keys = panel.querySelector('.pn-keys');
  SEC.forEach(([n, sel], i) => {
    const b = h(`<button type="button"><i>${i + 1}</i><span>${n}</span></button>`); if (!sel) b.classList.add('on');
    b.onclick = () => { if (!sel) return enter(); const t = document.querySelector(sel); if (t) t.scrollIntoView({behavior: 'smooth', block: 'start'}); };
    keys.append(b);
  });
  hud.append(Object.assign(h('<button type="button" class="s3-go">화면으로 들어가기</button>'), {onclick: enter}));

  let SW, SH, vw, vh, H = 0, oy = 0, P = 1700;
  const layout = () => {
    zoom = +getComputedStyle(B).zoom || 1; vw = document.documentElement.clientWidth / zoom; vh = innerHeight / zoom;
    SW = Math.min(natW + 120, vw - 150); SH = Math.round(vh - 44 - 132); oy = Math.round((44 - 132) / 2);
    fly = Math.round(vh * 1.5);
    stage.style.cssText = `width:${vw}px;height:${vh}px;margin-left:${(s3.offsetWidth - vw) / 2}px;perspective:${P}px`;
    scr.style.cssText = `width:${SW}px;height:${SH}px;margin:${-SH / 2}px 0 0 ${-SW / 2}px`;
    inner.style.width = SW + 'px';
    const bw = SW + 150, bt = SH / 2 + 56, bb = SH / 2 + 150, bh = bt + bb, by = (bb - bt) / 2;
    panel.style.cssText = `width:${SW + 60}px;height:104px;margin-left:${-(SW + 60) / 2}px;top:${SH / 2 + 24}px`;
    objs.innerHTML = '';
    const floorY = bb + 40 + 44 + 400 + 30, wallZ = -640;
    const floor = plane(9000, 4600, 0, floorY, wallZ + 2300, 'rotateX(90deg)', 'floor');
    floor.innerHTML = `<b class="shade2"></b><b class="rug" style="left:${4500 - 1500}px;top:${380 - wallZ - 750}px"></b><b class="fglow" style="left:${4500 - 1200}px;top:${300 - wallZ - 650}px"></b><svg class="cable" style="left:${4500 + 330 - 350}px;top:${300 - wallZ - 350}px" viewBox="0 0 700 700"><path d="M120 60 C60 300 420 240 400 470 C390 560 470 560 520 520" fill="none" stroke="#0b0c0f" stroke-width="10" stroke-linecap="round"/></svg>`;
    objs.append(
      plane(9000, 64, 0, floorY - 32, wallZ + 1, '', 'base'), floor,
      /* TV: 앞 몸체와 뒤로 좁아지는 브라운관 등 */
      box(bw, bh, 200, 0, by, -102, 'tv'),
      box(bw * .8, bh * .78, 380, 0, by - 10, -390, 'tv hump'),
      box(bw * .5, 40, 320, 0, bb + 20, -160, 'tv foot'),
      /* 받침장 */
      box(SW + 760, 44, 800, 0, bb + 62, -240, 'wood top'),
      box(44, 400, 800, -(SW + 716) / 2, bb + 284, -240, 'wood side'),
      box(44, 400, 800, (SW + 716) / 2, bb + 284, -240, 'wood side'),
      box(SW + 672, 30, 780, 0, bb + 469, -240, 'wood shelf'),
      plane(SW + 672, 400, 0, bb + 284, -620, '', 'woodback'),
      /* 게임기, 케이스 더미 */
      box(560, 96, 400, 150, bb + 406, -60, 'cs'),
      ...['#b3261e', '#1f4a3b', '#e0a526', '#2b4bd8', '#6a5fa8', '#d9d4c8', '#26272d'].map((c, i) => { const b = box(300, 30, 210, -470 + [0, 10, -8, 5, -4, 9, 0][i], bb + 439 - i * 30, -30, 'case', [3, -5, 2, 8, -3, 4, -6][i]); b.style.setProperty('--c', c); return b; }),
      /* 벽 선반과 액자, 스탠드 */
      box(900, 30, 240, -(SW / 2 + 900), -260, wallZ + 120, 'wood shelf2'),
      box(560, 250, 180, -(SW / 2 + 960), -400, wallZ + 110, 'spines'),
      box(420, 560, 30, SW / 2 + 620, -330, wallZ + 16, 'frame a'),
      box(300, 300, 30, SW / 2 + 1080, -180, wallZ + 16, 'frame b'),
      box(26, 1500, 26, SW / 2 + 1500, floorY - 750, wallZ + 300, 'pole'),
      box(360, 300, 360, SW / 2 + 1500, floorY - 1640, wallZ + 300, 'shade'));
    /* 게임기 앞면 디테일, 패드 */
    objs.querySelector('.cs .f').innerHTML = '<span class="cs-tray"></span><span class="cs-port"></span><span class="cs-port b"></span><span class="cs-led"></span><span class="cs-led b"></span>';
    const padSvg = '<svg viewBox="0 0 230 150"><path d="M52 44 C70 30 160 30 178 44 C204 52 222 112 214 134 C208 150 186 148 176 132 L160 108 L70 108 L54 132 C44 148 22 150 16 134 C8 112 26 52 52 44Z" fill="#1c1d21" stroke="#0a0a0c" stroke-width="3"/><path d="M66 60h16v12h12v16H82v12H66V88H54V72h12z" fill="#3a3c44"/><circle cx="150" cy="80" r="9" fill="#d24a3a"/><circle cx="172" cy="64" r="9" fill="#3d7fe0"/><circle cx="172" cy="96" r="9" fill="#e0a526"/><circle cx="194" cy="80" r="9" fill="#42b36b"/><circle cx="96" cy="112" r="13" fill="#2b2d34"/><circle cx="134" cy="112" r="13" fill="#2b2d34"/></svg>';
    for (let i = 0; i < 7; i++) { const p = plane(460, 300, 520, floorY - 8 - i * 5, 520, 'rotateX(90deg) rotateZ(-18deg)', 'pad'); p.innerHTML = padSvg; if (i < 6) p.classList.add('dk'); objs.append(p); }
    measure(); tick();
  };
  const measure = () => { H = Math.max(0, inner.offsetHeight - SH); s3.style.height = Math.round(vh + fly + H + vh * .25) + 'px'; };
  const ease = t => t * t * t * (t * (t * 6 - 15) + 10);
  let raf = 0;
  const tick = () => {
    raf = 0; const s = -s3.getBoundingClientRect().top / zoom, p = Math.max(0, Math.min(1, s / fly)), e = ease(p), k = 1 - e;
    const dist = 3300 * k, ry = 26 * k, rx = -9 * k, tx = 330 * k, ty = (SH * .42 + 150) * k;
    world.style.transform = `translate3d(0,${oy * e}px,${-dist}px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${-tx}px,${-ty}px,0)`;
    inner.style.transform = `translateY(${-Math.round(Math.max(0, Math.min(H, s - fly)))}px)`;
    s3.classList.toggle('on', p > .3); s3.classList.toggle('in', p > .985); hud.style.opacity = Math.max(0, 1 - p * 5); hud.style.visibility = p > .2 ? 'hidden' : '';
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', req, {passive: true}); addEventListener('resize', layout); addEventListener('load', layout);
  new ResizeObserver(() => { measure(); req(); }).observe(inner);
  layout(); [300, 1000, 2500].forEach(t => setTimeout(layout, t));
})();
