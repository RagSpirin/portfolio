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
const saws = [[-3, -6.5], [3, -10], [0, -15], [-6, -13], [6, -19], [-3, -24]].map(([x, z]) => { const s = add(sawG, mSaw, x, .3, z, G2); s.rotation.y = Math.PI / 2; s.userData.z = z; return s; });
const ring = add(new THREE.TorusGeometry(2.3, .2, 10, 40), mRing, 0, 2.4, -21, G2);
// 재료 스케치: 장치가 놓일 자리와 지나갈 길을 선으로
const GS = new THREE.Group(); scene.add(GS);
const INK = 0x15161a, sk = [];
function line(pts, from, to, grp, r = .055) { const n = Math.max(2, pts.length * 2), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', pts.length > 3 ? .5 : 0), n, r, 5, false), m = new THREE.MeshBasicMaterial({color: INK, transparent: true, fog: false}), l = new THREE.Mesh(g, m); GS.add(l); sk.push({l, n, from, to, grp}); }
const circ = (c, r, plane) => Array.from({length: 57}, (_, i) => { const a = i / 52 * Math.PI * 2 + .4; return plane === 'yz' ? new THREE.Vector3(c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r) : new THREE.Vector3(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]); });
{ const way = [[0, -4], [0, -11], [3, -13], [3, -18.5], [0, -20], [0, -31]], pts = [];
  for (let i = 0; i < way.length - 1; i++) { const [x0, z0] = way[i], [x1, z1] = way[i + 1], hop = x0 !== x1; for (let k = 0; k < 14; k++) { const u = k / 14; pts.push(new THREE.Vector3(x0 + (x1 - x0) * u, .14 + (hop ? Math.sin(u * Math.PI) * 1.3 : 0), z0 + (z1 - z0) * u)); } }
  pts.push(new THREE.Vector3(0, .14, -31)); line(pts, 0, .5, -1);
  line([new THREE.Vector3(-.7, .14, -29.6), new THREE.Vector3(0, .14, -31), new THREE.Vector3(.7, .14, -29.6)], .5, .56, -1); }
const SAWP = [[-3, -6.5], [3, -10], [0, -15], [-6, -13], [6, -19], [-3, -24]];
SAWP.forEach(([x, z], i) => { const f = .3 + i * .08; line(circ([x, .3, z], 1.38, 'yz'), f, f + .16, i); line([new THREE.Vector3(x, -.25, z), new THREE.Vector3(x, .85, z)], f + .14, f + .18, i); line([new THREE.Vector3(x, .3, z - .55), new THREE.Vector3(x, .3, z + .55)], f + .16, f + .2, i); });
line(circ([0, 2.4, -21], 2.3, 'xy'), .78, 1, 9, .07); line(circ([0, 2.4, -21], 2.75, 'xy'), .86, 1, 9, .04);
line([new THREE.Vector3(-7.4, .1, -4), new THREE.Vector3(-7.4, .1, -32)], .05, .4, -1, .04); for (let z = -4; z >= -32; z -= 2) line([new THREE.Vector3(-7.4, .1, z), new THREE.Vector3(z % 4 ? -7.9 : -8.3, .1, z)], .08 + (-4 - z) * .011, .1 + (-4 - z) * .011, -1, .04);
// 재료 연출: 불 고리의 불씨
const FN = 70, fpos = new Float32Array(FN * 3), fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
const fmat = new THREE.PointsMaterial({size: .34, color: 0x6b6d74, transparent: true, opacity: 0, depthWrite: false}), flame = new THREE.Points(fgeo, fmat); scene.add(flame);
const C0 = new THREE.Color(0x55575e), C1 = new THREE.Color(0xffa040);
// 재료 색과 조명
const spotA = new THREE.SpotLight(0xffb060, 0, 90, .5, .6, 1.2); spotA.position.set(-10, 16, 2); spotA.target.position.set(0, 0, -16);
const spotB = new THREE.SpotLight(0x5a7bff, 0, 90, .6, .7, 1.2); spotB.position.set(12, 14, -18); spotB.target.position.set(-2, 0, -34);
const fire = new THREE.PointLight(0xff6a20, 0, 26, 1.6); fire.position.set(0, 2.4, -21); scene.add(spotA, spotA.target, spotB, spotB.target, fire);

let T = [0, 0, 0, 0, 0], spin = 0, lastT = 0;
function apply(t) {
  const [a, sb, b, d, c] = T, dt = Math.min(.05, t - lastT); lastT = t; spin += dt * 3.2 * d;
  towers.forEach((g, i) => { const k = ease(cl(a * 1.6 - i * .1)); g.scale.y = Math.max(.001, k); g.visible = k > 0; });
  beams.forEach((o, i) => { const k = ease(cl(a * 2.2 - 1 - i * .12)); o.scale.x = Math.max(.001, k); o.visible = k > 0; });
  const sawK = saws.map((s, i) => cl(b * 2 - i * .18)), ringK = ease(cl(b * 2.4 - 1.3)), e = ease(c);
  sk.forEach(o => { const k = cl((sb - o.from) / (o.to - o.from)); o.l.geometry.setDrawRange(0, Math.round(k * o.n) * 30); const gone = o.grp < 0 ? e : o.grp === 9 ? ringK : cl(sawK[o.grp] * 1.6); o.l.material.opacity = (1 - gone) * .9; o.l.visible = k > 0 && gone < 1; });
  saws.forEach((s, i) => { const k = sawK[i], q = k > 0 ? back(k) : 0; s.scale.setScalar(Math.max(.001, q * 1.35)); s.visible = k > 0; s.rotation.x = spin + i; s.position.z = s.userData.z + Math.sin(t * .9 + i * 1.3) * 1.7 * d; });
  ring.visible = ringK > 0; ring.position.y = 2.4 + (1 - ringK) * 9; ring.scale.setScalar(Math.max(.001, ringK * (1 + Math.sin(t * 4) * .03 * d)));
  for (let i = 0; i < FN; i++) { const ph = (t * .55 + i * .618) % 1, an = i * 2.399, r = 2.3 + Math.sin(i * 7.1) * .25; fpos[i * 3] = Math.cos(an) * r + Math.sin(t * 2 + i) * .12; fpos[i * 3 + 1] = 2.4 + Math.sin(an) * r + ph * 1.5; fpos[i * 3 + 2] = -21 + Math.sin(i * 3.3) * .2; }
  fgeo.attributes.position.needsUpdate = true; fmat.opacity = d * ringK * .9; fmat.color.copy(C0).lerp(C1, e); flame.visible = d > 0 && ringK > 0;
  tint.forEach(([m, col, em, metal]) => { m.color.copy(GREY).lerp(col, e); m.metalness = metal * e; m.roughness = .9 - .45 * e * (metal ? 1 : .3); if (em) { m.emissive.copy(em); m.emissiveIntensity = e * 1.4; } });
  scene.background.copy(BG0).lerp(BG1, e); scene.fog.color.copy(scene.background); scene.fog.near = 30 - 12 * e; scene.fog.far = 120 - 40 * e;
  hemi.intensity = 1.25 - 1.0 * e; sun.intensity = 1.1 - .85 * e; spotA.intensity = 900 * e; spotB.intensity = 700 * e; fire.intensity = 160 * e * (ring.visible ? 1 : 0);
  grid.material.opacity = .55 * (1 - e);
  const walk = (1 - Math.cos(t * .6)) / 2 * 5.2 * d;
  player.position.z = -3.2 - walk; player.position.y = .95 + Math.abs(Math.sin(t * 6)) * (.03 + .09 * d); player.rotation.z = Math.sin(t * 1.7) * .08;
  const sw = Math.sin(t * .35) * .5; cam.position.set(sw * 1.2 + 1.2 * a - .6, 3.9 + .5 * b, 7.6 - .8 * e); cam.lookAt(0, .6, -14);
}
function size() { if (!R) return; const w = fr.clientWidth, h = fr.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
let vis = true; if ('IntersectionObserver' in window) new IntersectionObserver(es => vis = es[0].isIntersecting).observe(fr);
function loop(ms) { requestAnimationFrame(loop); if (!R || !vis || document.hidden) return; apply(ms / 1000); R.render(scene, cam); }

// ── 스크롤: 구역을 읽는 만큼 재료가 만들어지고, 다 읽으면 무대에 들어간다 ──
const pcs = [...document.querySelectorAll('.pc')], st = document.getElementById('st'), MAT = ['구조물', '스케치', '장치', '연출', '색과 분위기'];
let ready = false; const got = [false, false, false, false, false];
function prog(i) { const vh = innerHeight, top0 = secs[i].getBoundingClientRect().top + scrollY, end0 = pcs[i].getBoundingClientRect().top + scrollY, s0 = Math.max(0, top0 - vh * .6), s1 = Math.max(s0 + 1, end0 - vh * .74); return cl((scrollY - s0) / (s1 - s0)); }
function fly(i) { const a = pcs[i].getBoundingClientRect(), b = fr.getBoundingClientRect(); if (b.width < 10 || innerWidth <= 1100) return; const el = document.createElement('div'); el.className = 'fly'; el.textContent = MAT[i]; document.body.appendChild(el);
  const x0 = a.left + 16, y0 = a.top + 6, x1 = b.left + b.width / 2 - el.offsetWidth / 2, y1 = b.top + b.height / 2 - 20;
  el.animate([{transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1}, {transform: `translate(${x1}px,${y1}px) scale(1.25)`, opacity: 1, offset: .8}, {transform: `translate(${x1}px,${y1}px) scale(1.8)`, opacity: 0}], {duration: 620, easing: 'cubic-bezier(.5,0,.2,1)'}).onfinish = () => el.remove();
  setTimeout(() => { fr.classList.add('hit'); requestAnimationFrame(() => requestAnimationFrame(() => fr.classList.remove('hit'))); }, 480); }
function frame() {
  const vh = innerHeight; T = [0, 1, 2, 3, 4].map(prog);
  const done = fin.getBoundingClientRect().top < vh * .55; let cur = T.findIndex(v => v < 1); if (cur < 0 || done) cur = 5;
  T.forEach((v, i) => { const g = v >= 1; if (g !== got[i]) { got[i] = g; pcs[i].classList.toggle('got', g); if (g && ready) fly(i); } });
  steps.forEach((s, i) => { const v = i < 5 ? T[i] : done ? 1 : 0; s.style.setProperty('--f', v.toFixed(3)); s.classList.toggle('on', v >= 1); s.classList.toggle('cur', i === cur); });
  st.textContent = cur < 5 ? MAT[cur] + ' ' + Math.round(T[cur] * 100) + '%' : done ? '완성' : '재료 5 / 5';
  const p = cl(scrollY / Math.max(1, sp.offsetHeight - vh)); root.style.setProperty('--p', p.toFixed(3)); document.body.classList.toggle('s1', T[0] > .3);
  if (done) { fin.classList.add('in'); fv.play().catch(() => {}); } else fv.pause();
  let a = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  ready = true;
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); size(); frame(); requestAnimationFrame(loop);
window.__b3d = {set: v => { T = v; }};
const bl = [...document.querySelectorAll('.bld')];
if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
