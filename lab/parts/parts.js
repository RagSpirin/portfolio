import * as THREE from 'three';
const fr = document.getElementById('fr'), cv = document.getElementById('gl'), sp = document.getElementById('split');
const steps = [...document.getElementById('steps').children], fin = document.getElementById('fin'), fv = document.getElementById('fv'), root = document.documentElement;
const cnt = document.getElementById('cnt'), stEl = document.getElementById('st');
const ids = ['projects', 'skills', 'career', 'play', 'media', 'fin'], secs = ids.map(id => document.getElementById(id)), nav = [...document.querySelectorAll('.nv a')];
const pcs = [...document.querySelectorAll('.pc')], NAMES = ['소개', '프로젝트', '주요 역량', '개인 이력', '플레이 스토리', '영화와 책'];
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), back = t => 1 + 2.3 * Math.pow(t - 1, 3) + 1.3 * Math.pow(t - 1, 2);

// ── 3D: 조각 여섯이 끼워지는 틀. 다 모이면 조각이 뒤집혀 게임 화면이 된다 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true}); } catch (e) { cv.remove(); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 4 / 3, .1, 200);
const BG0 = new THREE.Color(0xd9d8d2), BG1 = new THREE.Color(0x0d0b10); scene.background = BG0.clone();
const hemi = new THREE.HemisphereLight(0xffffff, 0x8f8d86, 1.3), sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(-5, 9, 10); scene.add(hemi, sun);
const TW = 4.8, TH = 2.7, TD = .7, GAP = .14, COLS = 2, ROWS = 3, W = COLS * TW + (COLS - 1) * GAP, H = ROWS * TH + (ROWS - 1) * GAP;
const slotPos = i => { const c = i % COLS, r = Math.floor(i / COLS); return new THREE.Vector3(-W / 2 + TW / 2 + c * (TW + GAP), -H / 2 + TH / 2 + r * (TH + GAP), 0); }; // 아래에서 위로 쌓임
function label(t, n) { const c = document.createElement('canvas'); c.width = 768; c.height = 432; const x = c.getContext('2d'); x.fillStyle = '#b9b8b2'; x.fillRect(0, 0, 768, 432);
  x.strokeStyle = 'rgba(21,22,26,.22)'; x.lineWidth = 2; for (let i = 48; i < 768; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 432); x.stroke(); } for (let i = 48; i < 432; i += 48) { x.beginPath(); x.moveTo(0, i); x.lineTo(768, i); x.stroke(); }
  x.fillStyle = '#15161a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 96px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif'; x.fillText(t, 384, 228);
  x.font = '700 40px "Pretendard Variable", Pretendard, sans-serif'; x.fillStyle = '#f0562b'; x.textAlign = 'left'; x.fillText(n + ' / 6', 36, 56);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; }
const vtex = new THREE.VideoTexture(fv); vtex.colorSpace = THREE.SRGBColorSpace;
const mSide = new THREE.MeshStandardMaterial({color: 0xa3a29c, roughness: .9}), mVid = new THREE.MeshBasicMaterial({map: vtex, toneMapped: false});
const frame3 = new THREE.Group(); scene.add(frame3);
// 틀: 받침과 빈 자리 윤곽
const base = new THREE.Mesh(new THREE.BoxGeometry(W + 1.6, .5, 3.2), new THREE.MeshStandardMaterial({color: 0xc9c8c2, roughness: .95})); base.position.y = -H / 2 - .4; frame3.add(base);
const grid = new THREE.GridHelper(120, 40, 0x6b6d74, 0x9c9b95); grid.position.y = -H / 2 - .65; grid.material.transparent = true; grid.material.opacity = .5; scene.add(grid);
const lineM = new THREE.LineDashedMaterial({color: 0x15161a, dashSize: .22, gapSize: .16, transparent: true, opacity: .6});
const tiles = NAMES.map((nm, i) => {
  const g = new THREE.Group(), p = slotPos(i);
  const front = new THREE.MeshStandardMaterial({map: label(nm, i + 1), roughness: .85});
  g.add(new THREE.Mesh(new THREE.BoxGeometry(TW, TH, TD), [mSide, mSide, mSide, mSide, front, mSide]));
  const pg = new THREE.PlaneGeometry(TW, TH), uv = pg.attributes.uv, c = i % COLS, r = Math.floor(i / COLS);
  for (let k = 0; k < uv.count; k++) { const lx = 1 - uv.getX(k); uv.setXY(k, ((c + (c === 0 ? lx : lx)) ) / COLS, (r + uv.getY(k)) / ROWS); } // 뒤집히면 좌우가 바뀌므로 미리 뒤집어 둠
  const backP = new THREE.Mesh(pg, mVid); backP.rotation.y = Math.PI; backP.position.z = -TD / 2 - .002; g.add(backP);
  const ol = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(TW, TH, TD)), lineM); ol.computeLineDistances(); ol.position.copy(p); frame3.add(ol);
  g.position.copy(p); frame3.add(g); return {g, p, ol, v: i === 0 ? 1 : 0, target: i === 0 ? 1 : 0, wait: 0};
});
let flip = 0, flipT = 0, last = 0;
function draw(ms) {
  requestAnimationFrame(draw); const t = ms / 1000, dt = Math.min(.05, t - last); last = t; if (!R || document.hidden) return;
  tiles.forEach((o, i) => { if (o.wait > 0) { o.wait -= dt; } else o.v = cl(o.v + (o.target > o.v ? 1 : -1.6) * dt / .75);
    const k = o.v, e = k <= 0 ? 0 : back(k); o.g.visible = k > 0; o.ol.visible = k < 1;
    o.g.position.set(o.p.x + (1 - e) * 11, o.p.y + (1 - e) * 2.2, o.p.z + (1 - e) * 7); o.g.rotation.set((1 - e) * .5, (1 - e) * -1.1 + Math.PI * ease(cl(flip * 1.5 - i * .1)) , (1 - e) * .25);
  });
  flip = cl(flip + (flipT > flip ? 1 : -1.5) * dt / 1.3); const f = ease(flip);
  scene.background.copy(BG0).lerp(BG1, f); hemi.intensity = 1.3 - .9 * f; sun.intensity = 1.2 - .8 * f; grid.material.opacity = .5 * (1 - f); lineM.opacity = .6 * (1 - f); base.material.color.setHex(0xc9c8c2).lerp(new THREE.Color(0x1a171c), f);
  const sw = Math.sin(t * .4) * .5; cam.position.set(4.2 - 4.2 * f + sw, 1.6 - 1.2 * f, 19.5 - 3.2 * f); cam.lookAt(0, -.2, 0);
  R.render(scene, cam);
}
function size() { if (!R) return; const w = fr.clientWidth, h = fr.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }

// ── 구역을 끝까지 읽으면 조각이 되어 날아감 ──
function fly(i) { const pc = pcs[i - 1]; if (!pc || matchMedia('(max-width:1100px)').matches) return 0; const a = pc.getBoundingClientRect(), b = fr.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'fly'; el.textContent = NAMES[i]; document.body.appendChild(el);
  const x0 = a.left + 16, y0 = a.top + a.height / 2 - 22, x1 = b.right - 40, y1 = b.top + b.height * .35;
  el.animate([{transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1}, {transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 60}px) scale(.9) rotate(-6deg)`, opacity: 1, offset: .6}, {transform: `translate(${x1}px,${y1}px) scale(.5) rotate(-10deg)`, opacity: 0}], {duration: 520, easing: 'cubic-bezier(.4,0,.6,1)'}).onfinish = () => el.remove();
  return .38; }
let ready = false;
function frame() {
  const vh = innerHeight; let n = 1;
  pcs.forEach((pc, k) => { const i = k + 1, got = pc.getBoundingClientRect().top < vh * .72; if (got) n++;
    if (got !== pc.classList.contains('got')) { pc.classList.toggle('got', got); const o = tiles[i]; o.target = got ? 1 : 0; o.wait = got && ready ? fly(i) : 0; if (!ready && got) o.v = 1; } });
  cnt.textContent = n; steps.forEach((s, i) => s.classList.toggle('on', tiles[i].target === 1));
  const all = n === 6; flipT = all ? 1 : 0; stEl.textContent = all ? '여섯 조각이 모여 게임이 됐습니다' : '구역을 다 읽으면 조각이 됩니다';
  const done = fin.getBoundingClientRect().top < vh * .55;
  if (all) fv.play().catch(() => {}); else fv.pause(); if (done) fin.classList.add('in');
  const p = cl(scrollY / Math.max(1, sp.offsetHeight - vh)); root.style.setProperty('--p', p.toFixed(3));
  let a = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((x, i) => x.classList.toggle('on', i === a));
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); size(); frame(); ready = true; requestAnimationFrame(draw);
(document.fonts && document.fonts.ready || Promise.resolve()).then(() => tiles.forEach((o, i) => { o.g.children[0].material[4].map = label(NAMES[i], i + 1); }));
const bl = [...document.querySelectorAll('.bld')];
if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
