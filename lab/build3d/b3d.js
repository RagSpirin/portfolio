import * as THREE from 'three';
const fr = document.getElementById('fr'), cv = document.getElementById('gl'), sp = document.getElementById('split');
const stepsEl = document.getElementById('steps'), steps = [...stepsEl.children], fin = document.getElementById('fin'), fv = fin.querySelector('video'), root = document.documentElement;
const ids = ['projects', 'skills', 'career', 'play', 'media', 'fin'], secs = ids.map(id => document.getElementById(id)), nav = [...document.querySelectorAll('.nv a')];
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ── 3D 장면: 커튼콜 외줄타기 무대를 기본 도형으로 ──
let R = null;
try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true}); } catch (e) { cv.remove(); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 16 / 9, .1, 400);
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
ropeX.forEach(x => { const r = add(new THREE.CylinderGeometry(.09, .09, 62, 10), mRope, x, 0, -27); r.rotation.x = Math.PI / 2; });
add(new THREE.BoxGeometry(17, .7, 5), mDeck, 0, -.4, 6); add(new THREE.BoxGeometry(17, .7, 5), mDeck, 0, -.4, -60);
add(new THREE.BoxGeometry(34, 16, 2), mFar, 0, 2, -72);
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
const saws = [[-3, -6.5], [3, -10], [0, -15], [-6, -13], [6, -19], [-3, -24]].map(([x, z]) => { const s = add(sawG, mSaw, x, .3, z, G2); s.rotation.y = Math.PI / 2; s.userData.k = 1.35; return s; });
const ring = add(new THREE.TorusGeometry(2.3, .2, 10, 40), mRing, 0, 2.4, -21, G2);
// 재료 3 색과 조명
const spotA = new THREE.SpotLight(0xffb060, 0, 90, .5, .6, 1.2); spotA.position.set(-10, 16, 2); spotA.target.position.set(0, 0, -16);
const spotB = new THREE.SpotLight(0x5a7bff, 0, 90, .6, .7, 1.2); spotB.position.set(12, 14, -18); spotB.target.position.set(-2, 0, -34);
const fire = new THREE.PointLight(0xff6a20, 0, 26, 1.6); fire.position.set(0, 2.4, -21); scene.add(spotA, spotA.target, spotB, spotB.target, fire);

let T = [0, 0, 0], lastKey = '';
function apply(t) {
  const [a, b, c] = T;
  towers.forEach((g, i) => { const k = ease(cl(a * 1.6 - i * .1)); g.scale.y = Math.max(.001, k); g.visible = k > 0; });
  beams.forEach((o, i) => { const k = ease(cl(a * 2.2 - 1 - i * .12)); o.scale.x = Math.max(.001, k); o.visible = k > 0; });
  saws.forEach((s, i) => { const k = cl(b * 2 - i * .18); const q = k > 0 ? back(k) : 0; s.scale.setScalar(Math.max(.001, q * 1.35)); s.visible = k > 0; s.rotation.x = t * 3 + i; });
  { const k = ease(cl(b * 2.4 - 1.3)); ring.visible = k > 0; ring.position.y = 2.4 + (1 - k) * 9; ring.scale.setScalar(Math.max(.001, k)); }
  const e = ease(c);
  tint.forEach(([m, col, em, metal]) => { m.color.copy(GREY).lerp(col, e); m.metalness = metal * e; m.roughness = .9 - .45 * e * (metal ? 1 : .3); if (em) { m.emissive.copy(em); m.emissiveIntensity = e * 1.4; } });
  scene.background.copy(BG0).lerp(BG1, e); scene.fog.color.copy(scene.background); scene.fog.near = 30 - 12 * e; scene.fog.far = 120 - 40 * e;
  hemi.intensity = 1.25 - 1.0 * e; sun.intensity = 1.1 - .85 * e; spotA.intensity = 900 * e; spotB.intensity = 700 * e; fire.intensity = 160 * e * (ring.visible ? 1 : 0);
  grid.material.opacity = .55 * (1 - e);
  player.position.y = .95 + Math.sin(t * 5) * .03; player.rotation.z = Math.sin(t * 1.7) * .08;
  const sw = Math.sin(t * .35) * .5; cam.position.set(sw * 1.2 + 1.2 * a - .6, 3.9 + .5 * b, 7.6 - .8 * e); cam.lookAt(0, .6, -14);
}
function size() { if (!R) return; const w = fr.clientWidth, h = fr.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
let vis = true; if ('IntersectionObserver' in window) new IntersectionObserver(es => vis = es[0].isIntersecting).observe(fr);
function loop(ms) { requestAnimationFrame(loop); if (!R || !vis || document.hidden) return; apply(ms / 1000); R.render(scene, cam); }

// ── 스크롤: 구역이 재료를 보탠다 ──
const prog = (el, first) => { const vh = innerHeight; return first ? cl((scrollY - vh * .08) / (vh * .55)) : cl((vh * .55 - el.getBoundingClientRect().top) / (vh * .6)); };
function frame() {
  const vh = innerHeight; T = [prog(secs[0], true), prog(secs[1]), prog(secs[3])];
  const done = fin.getBoundingClientRect().top < vh * .55; let cur = 0; T.forEach((v, i) => { if (v >= .5) cur = i + 1; }); if (done) cur = 4;
  steps.forEach((s, i) => { s.classList.toggle('on', i <= cur); s.classList.toggle('cur', i === cur); });
  stepsEl.style.setProperty('--q', done ? 1 : (T[0] + T[1] + T[2]) / 4);
  const p = cl(scrollY / Math.max(1, sp.offsetHeight - vh)); root.style.setProperty('--p', p.toFixed(3)); document.body.classList.toggle('s1', cur >= 1);
  if (done) { fin.classList.add('in'); fv.play().catch(() => {}); } else fv.pause();
  let a = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); size(); frame(); requestAnimationFrame(loop);
window.__b3d = {set: v => { T = v; }};
const bl = [...document.querySelectorAll('.bld')];
if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
