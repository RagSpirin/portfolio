import * as THREE from 'three';
const bands = [...document.querySelectorAll('.band')].map(el => ({el, cv: el.querySelector('canvas'), i: +el.dataset.b, base: +el.dataset.base, chips: [...el.querySelectorAll('.chips li')], cnt: el.querySelector('.cnt b'), p: 0, vis: false}));
const fin = document.getElementById('fin'), fv = fin.querySelector('video'), root = document.documentElement, nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ── 3D 장면: 커튼콜 외줄타기 무대를 기본 도형으로 ──
let R = null;
try { R = new THREE.WebGLRenderer({antialias: true}); } catch (e) {}
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 2.4, .1, 400);
const GREY = new THREE.Color(0xb9b8b2), BG0 = new THREE.Color(0xd9d8d2), BG1 = new THREE.Color(0x0d0b10);
scene.background = BG0.clone(); scene.fog = new THREE.Fog(BG0.clone(), 30, 120);
const hemi = new THREE.HemisphereLight(0xffffff, 0x9a9890, 1.25), sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(6, 12, 8); scene.add(hemi, sun);
const tint = []; // [material, 최종 색, 최종 emissive]
function mat(final, o = {}) { const m = new THREE.MeshStandardMaterial({color: GREY.clone(), roughness: .9, metalness: 0, flatShading: !!o.flat}); tint.push([m, new THREE.Color(final), o.em ? new THREE.Color(o.em) : null, o.metal || 0]); return m; }
const mRope = mat(0xb48a58), mDeck = mat(0x4b3226), mSteel = mat(0xa5392a, {flat: true}), mSaw = mat(0xd6dade, {metal: .85, flat: true}), mRing = mat(0xff7a2a, {em: 0xff5a10}), mFar = mat(0x2a1c22);
const mPlayer = new THREE.MeshStandardMaterial({color: 0xf0562b, roughness: .6});
const add = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
// 그레이박스: 줄, 출발대와 도착대, 캐릭터, 바닥 격자
const ropeX = [-6, -3, 0, 3, 6];
const ropes = ropeX.map(x => { const r = add(new THREE.CylinderGeometry(.09, .09, 62, 10), mRope, x, 0, -27); r.rotation.x = Math.PI / 2; return r; });
const decks = [add(new THREE.BoxGeometry(17, .7, 5), mDeck, 0, -.4, 6), add(new THREE.BoxGeometry(17, .7, 5), mDeck, 0, -.4, -60)];
const far = add(new THREE.BoxGeometry(34, 16, 2), mFar, 0, 2, -72);
const player = add(new THREE.CapsuleGeometry(.36, .95, 6, 14), mPlayer, 0, .95, -3.2);
const grid = new THREE.GridHelper(240, 60, 0x55575e, 0x8a8a84); grid.position.y = -14; grid.material.transparent = true; grid.material.opacity = .55; scene.add(grid);
// 재료 1 구조물: 철골 탑과 가로 보
const G1 = new THREE.Group(); scene.add(G1);
function tower(x, z) { const g = new THREE.Group(), h = 22, w = 1.6, b = .16;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(b, h, b), mSteel, sx * w / 2, h / 2, sz * w / 2, g);
  for (let y = 2; y <= h; y += 2.5) { for (const s of [-1, 1]) { add(new THREE.BoxGeometry(w, b, b), mSteel, 0, y, s * w / 2, g); add(new THREE.BoxGeometry(b, b, w), mSteel, s * w / 2, y, 0, g);
    const d = add(new THREE.BoxGeometry(Math.hypot(w, 2.5), b * .8, b * .8), mSteel, 0, y - 1.25, s * w / 2, g); d.rotation.z = Math.atan2(2.5, w) * (Math.round(y / 2.5) % 2 ? 1 : -1); } }
  g.position.set(x, -14, z); G1.add(g); return g; }
const towers = [[-9.5, -8], [9.5, -8], [-9.5, -30], [9.5, -30], [-9.5, -52], [9.5, -52]].map(p => tower(...p));
const beams = [-8, -30, -52].map(z => { const o = add(new THREE.BoxGeometry(20.6, .5, .5), mSteel, 0, 7.6, z, G1); return o; });
// 재료 2 장치: 줄 위 톱날과 불 고리
const G2 = new THREE.Group(); scene.add(G2);
const sh = new THREE.Shape(); { const n = 14; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1.02 : .78; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); }
const sawG = new THREE.ExtrudeGeometry(sh, {depth: .09, bevelEnabled: false}); sawG.translate(0, 0, -.045);
const saws = [[-3, -6.5], [3, -10], [0, -15], [-6, -13], [6, -19], [-3, -24]].map(([x, z]) => { const s = add(sawG, mSaw, x, .3, z, G2); s.rotation.y = Math.PI / 2; s.userData.z = z; return s; });
const ring = add(new THREE.TorusGeometry(2.3, .2, 10, 40), mRing, 0, 2.4, -21, G2);
// 재료 스케치: 빈 무대 위에 선으로 먼저 그린다. q는 몇 번째 재료인지, gone은 실물이 들어오면 지워지는 기준
const GS = new THREE.Group(); scene.add(GS);
const INK = 0x15161a, sk = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
function line(pts, q, from, to, gone, r = .055) { const n = Math.max(2, pts.length * 2), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', pts.length > 3 ? .5 : 0), n, r, 5, false), m = new THREE.MeshBasicMaterial({color: INK, transparent: true, fog: false}), l = new THREE.Mesh(g, m); GS.add(l); sk.push({l, n, q, from, to, gone}); }
const circ = (c, r, plane) => Array.from({length: 57}, (_, i) => { const a = i / 52 * Math.PI * 2 + .4; return plane === 'yz' ? V(c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r) : V(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]); });
const rect = (x0, x1, z0, z1) => [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]];
rect(-8.5, 8.5, 8.5, 3.5).forEach(([a, b, c, d], i) => line([V(a, .05, b), V(c, .05, d)], 0, i * .12, i * .12 + .14, 'deck', .07));
rect(-8.5, 8.5, -57.5, -62.5).forEach(([a, b, c, d], i) => line([V(a, .05, b), V(c, .05, d)], 0, .5 + i * .12, .64 + i * .12, 'deck', .12));
[-6, -3, 0, 3, 6].forEach((x, i) => line([V(x, .05, 3.5), V(x, .05, -57.5)], 1, i * .16, i * .16 + .3, 'rope', .06));
{ const way = [[0, -4], [0, -11], [3, -13], [3, -18.5], [0, -20], [0, -31]], pts = [];
  for (let i = 0; i < way.length - 1; i++) { const [x0, z0] = way[i], [x1, z1] = way[i + 1], hop = x0 !== x1; for (let k = 0; k < 14; k++) { const u = k / 14; pts.push(V(x0 + (x1 - x0) * u, .16 + (hop ? Math.sin(u * Math.PI) * 1.3 : 0), z0 + (z1 - z0) * u)); } }
  pts.push(V(0, .16, -31)); line(pts, 2, 0, .85, 'dark', .075); line([V(-.7, .16, -29.6), V(0, .16, -31), V(.7, .16, -29.6)], 2, .85, 1, 'dark', .075); }
const SAWP = [[-3, -6.5], [3, -10], [0, -15], [-6, -13], [6, -19], [-3, -24]];
SAWP.forEach(([x, z], i) => { const f = i * .15; line(circ([x, .3, z], 1.38, 'yz'), 3, f, f + .2, i); line([V(x, -.25, z), V(x, .85, z)], 3, f + .18, f + .22, i); line([V(x, .3, z - .55), V(x, .3, z + .55)], 3, f + .2, f + .25, i); });
line(circ([0, 2.4, -21], 2.3, 'xy'), 4, 0, .7, 'ring', .08); line(circ([0, 2.4, -21], 2.75, 'xy'), 4, .5, 1, 'ring', .045);
// 재료 연출: 불 고리의 불씨
const FN = 70, fpos = new Float32Array(FN * 3), fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
const fmat = new THREE.PointsMaterial({size: .34, color: 0x6b6d74, transparent: true, opacity: 0, depthWrite: false}), flame = new THREE.Points(fgeo, fmat); scene.add(flame);
const C0 = new THREE.Color(0x55575e), C1 = new THREE.Color(0xffa040);
// 재료 색과 조명
const spotA = new THREE.SpotLight(0xffb060, 0, 90, .5, .6, 1.2); spotA.position.set(-10, 16, 2); spotA.target.position.set(0, 0, -16);
const spotB = new THREE.SpotLight(0x5a7bff, 0, 90, .6, .7, 1.2); spotB.position.set(12, 14, -18); spotB.target.position.set(-2, 0, -34);
const fire = new THREE.PointLight(0xff6a20, 0, 26, 1.6); fire.position.set(0, 2.4, -21); scene.add(spotA, spotA.target, spotB, spotB.target, fire);

const P = [5, 4, 4, 6, 14];
let spin = 0;
function apply(t, T) {
  const r = (s, q) => cl(T[s] * P[s] - q), v = (s, q) => ease(r(s, q));
  // 뼈대: 발판, 줄, 철골, 뒷벽과 캐릭터
  const kd = v(1, 0), kr = v(1, 1), kt = r(1, 2), kf = v(1, 3);
  decks.forEach(o => { o.visible = kd > 0; o.position.y = -.4 - (1 - kd) * 13; });
  ropes.forEach((o, i) => { const k = ease(cl(r(1, 1) * 1.6 - i * .12)); o.visible = k > 0; o.scale.y = Math.max(.001, k); o.position.z = 4 - 31 * k; });
  towers.forEach((g, i) => { const k = ease(cl(kt * 1.7 - i * .1)); g.scale.y = Math.max(.001, k); g.visible = k > 0; });
  beams.forEach((o, i) => { const k = ease(cl(kt * 2.4 - 1.2 - i * .1)); o.scale.x = Math.max(.001, k); o.visible = k > 0; });
  far.visible = kf > 0; far.position.y = 2 - (1 - kf) * 24;
  { const k = r(1, 3), q = k > 0 ? back(cl(k * 1.5)) : 0; player.visible = k > 0; player.scale.setScalar(Math.max(.001, q)); }
  // 장치: 톱날 여섯과 불 고리
  const sawK = saws.map((s, i) => cl(r(2, Math.floor(i / 2)) * 2 - (i % 2))), ringK = v(2, 3);
  const d = [0, 1, 2, 3, 4, 5].map(q => v(3, q)), c = Array.from({length: 14}, (_, q) => v(4, q));
  const gone = {deck: kd, rope: cl(kr * 1.4), dark: c[7], ring: ringK};
  sk.forEach(o => { const k = cl((r(0, o.q) - o.from) / (o.to - o.from)); o.l.geometry.setDrawRange(0, Math.round(k * o.n) * 30); const g = typeof o.gone === 'number' ? cl(sawK[o.gone] * 1.6) : gone[o.gone]; o.l.material.opacity = (1 - g) * .92; o.l.visible = k > 0 && g < 1; });
  saws.forEach((s, i) => { const k = sawK[i], q = k > 0 ? back(k) : 0; s.scale.setScalar(Math.max(.001, q * 1.35)); s.visible = k > 0; s.rotation.x = spin * d[0] + i; s.position.z = s.userData.z + Math.sin(t * .9 + i * 1.3) * 1.7 * d[1]; });
  ring.visible = ringK > 0; ring.position.y = 2.4 + (1 - ringK) * 9; ring.scale.setScalar(Math.max(.001, ringK * (1 + Math.sin(t * 4) * .04 * d[3])));
  for (let i = 0; i < FN; i++) { const ph = (t * .55 + i * .618) % 1, an = i * 2.399, rr = 2.3 + Math.sin(i * 7.1) * .25; fpos[i * 3] = Math.cos(an) * rr + Math.sin(t * 2 + i) * .12; fpos[i * 3 + 1] = 2.4 + Math.sin(an) * rr + ph * 1.5; fpos[i * 3 + 2] = -21 + Math.sin(i * 3.3) * .2; }
  fgeo.attributes.position.needsUpdate = true; fmat.opacity = d[2] * ringK * .9; fmat.color.copy(C0).lerp(C1, c[6]); flame.visible = d[2] > 0 && ringK > 0;
  // 색과 분위기: 재질 여섯, 불씨, 어둠, 조명
  tint.forEach(([m, col, em, metal], i) => { const e = c[i]; m.color.copy(GREY).lerp(col, e); m.metalness = metal * e; m.roughness = .9 - .45 * e * (metal ? 1 : .3); if (em) { m.emissive.copy(em); m.emissiveIntensity = e * 1.4; } });
  scene.background.copy(BG0).lerp(BG1, c[7]); scene.fog.color.copy(scene.background); scene.fog.near = 30 - 12 * c[7]; scene.fog.far = 120 - 40 * c[7];
  hemi.intensity = 1.25 - 1.0 * c[8]; sun.intensity = 1.1 - .85 * c[9]; spotA.intensity = 900 * c[10]; spotB.intensity = 700 * c[11]; fire.intensity = 160 * c[12] * (ring.visible ? 1 : 0);
  grid.material.opacity = .55 * (1 - c[13]);
  const walk = (1 - Math.cos(t * .6)) / 2 * 5.2 * d[4];
  player.position.z = -3.2 - walk; player.position.y = .95 + Math.abs(Math.sin(t * 6)) * (.03 + .09 * d[4]); player.rotation.z = Math.sin(t * 1.7) * .08;
  const sw = Math.sin(t * .35) * (.25 + 1.1 * d[5]); cam.position.set(sw, 4.3 + .4 * ringK, 8.4 - .8 * c[7]); cam.lookAt(0, .9, -14);
  return c[7];
}
// ── 그리기: 화면에 보이는 무대마다 그 시점의 상태로 한 번씩 그려 넣는다 ──
let W = 0, H = 0;
function size() { const b = bands.find(x => x.i >= 0) || bands[0]; W = b.cv.clientWidth; H = b.cv.clientHeight; if (R) { R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.setSize(W, H, false); } bands.forEach(b => { const w = b.cv.clientWidth, h = b.cv.clientHeight, dp = Math.min(devicePixelRatio, 1.5); b.cv.width = Math.round(w * dp); b.cv.height = Math.round(h * dp); b.ctx = b.cv.getContext('2d'); }); }
let last = 0;
function loop(ms) { requestAnimationFrame(loop); if (!R || document.hidden) return; const t = ms / 1000; spin += Math.min(.05, t - last) * 3.2; last = t;
  for (const b of bands) { if (!b.vis) continue; const T = [0, 1, 2, 3, 4].map(j => j < b.i ? 1 : j === b.i ? b.p : 0); const dk = apply(t, T); b.el.classList.toggle('dk', dk > .5);
    const a = b.cv.width / b.cv.height; if (Math.abs(cam.aspect - a) > .001) { cam.aspect = a; cam.updateProjectionMatrix(); R.setSize(b.cv.clientWidth, b.cv.clientHeight, false); }
    R.render(scene, cam); b.ctx.drawImage(R.domElement, 0, 0, b.cv.width, b.cv.height); } }
// ── 스크롤: 무대가 화면에 올라오는 만큼 그 구역의 재료가 하나씩 들어간다 ──
function frame() {
  const vh = innerHeight;
  bands.forEach(b => { const rc = b.el.getBoundingClientRect(); b.vis = rc.bottom > 0 && rc.top < vh; b.p = b.i < 0 ? 0 : cl((vh * .92 - rc.top) / (vh * .66)); const n = b.chips.length; let k = 0; b.chips.forEach((c, j) => { const on = b.p * n >= j + .55; c.classList.toggle('in', on); if (on) k++; }); if (b.cnt) b.cnt.textContent = b.base + k; });
  const done = fin.getBoundingClientRect().top < vh * .55; if (done) { fin.classList.add('in'); fv.play().catch(() => {}); } else fv.pause();
  root.style.setProperty('--p', cl(scrollY / Math.max(1, fin.offsetTop - vh)).toFixed(3));
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); size(); frame(); requestAnimationFrame(loop);
const bl = [...document.querySelectorAll('.bld')];
if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
