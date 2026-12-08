import * as THREE from 'three';
const root = document.documentElement, cv = document.getElementById('bg'), hud = [...document.querySelectorAll('#hud li')], bhp = document.getElementById('bhp');
const fin = document.getElementById('fin'), fv = document.getElementById('fv'), reveal = document.getElementById('reveal'), stage = document.getElementById('stage');
const nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const SEC = ['skills', 'career', 'play', 'media'].map(i => document.getElementById(i));
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
document.querySelectorAll('img[loading]').forEach(im => im.removeAttribute('loading'));
// 재료: 구역의 항목들. 읽는 선을 지나면 하나씩 그 단계의 부품이 된다
const items = [], gates = [...document.querySelectorAll('.gate')];
const art = (sel, s) => document.querySelectorAll(sel).forEach(el => items.push({el, s, at: () => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height * .45, 220); }}));
art('#skills .sk', 0); art('#career .cr', 1);
[['#play .shelf', 2], ['#media .shelf', 3]].forEach(([q, s]) => document.querySelectorAll(q).forEach(sh => [...sh.querySelectorAll('.cv button')].forEach((b, j) => items.push({el: b, s, at: () => sh.getBoundingClientRect().top + 60 + j * 16}))));
const CNT = [0, 0, 0, 0], TOT = [0, 0, 0, 0]; items.forEach(it => { it.k = TOT[it.s]++; it.el.classList.add('it'); });
const TH = [[.2, .36, .68, .8, 1], [.27, .5, .72, 1], [.24, .36, .48, .7, .83, 1]], th = (s, n) => n <= 0 ? 0 : TH[s] && TH[s].length === TOT[s] ? TH[s][n - 1] : n / TOT[s];

// ── 한 장면: 캐릭터와 보스의 한 판. 옆에서 본다. 왼쪽이 캐릭터, 오른쪽이 보스 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: false}); } catch (e) { root.classList.add('nogl', 'dk'); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 600), V = (x, y, z) => new THREE.Vector3(x, y, z);
const BG0 = new THREE.Color(0xd9d8d2), BG1 = new THREE.Color(0x0b0a0e); scene.background = BG0.clone();
const hemi = new THREE.HemisphereLight(0xffffff, 0x9a9890, 1.25), sun = new THREE.DirectionalLight(0xffffff, 1.15); sun.position.set(-5, 12, 9); scene.add(hemi, sun);
const tint = [];
function mat(base, final, o = {}) { const m = new THREE.MeshStandardMaterial({color: base, roughness: o.rough || .9, metalness: 0, flatShading: !!o.flat}); tint.push({m, base: new THREE.Color(base), col: new THREE.Color(final), em: o.em ? new THREE.Color(o.em) : null, metal: o.metal || 0, j: o.j}); return m; }
// 그래픽 단계에서 색이 들어가는 순서 j: 하늘 0, 산 1, 바닥 2, 기둥 3, 캐릭터 4, 검 5, 보스 6, 핵 7
const mFloor = mat(0xb4b3ad, 0x5d5a63, {j: 2}), mInlay = mat(0xa3a29c, 0xc9a05a, {j: 2}), mStone = mat(0xc3c2bc, 0x8f8779, {j: 3, flat: true}), mHero = mat(0x8b8a85, 0xf0562b, {j: 4, rough: .6}), mBlade = mat(0x6d6c68, 0xeaf0f6, {j: 5, metal: .8, em: 0xffc27a, rough: .5}),
  mBoss = mat(0x7b7a76, 0x47516a, {j: 6, flat: true}), mBoss2 = mat(0x8d8c87, 0x6b7590, {j: 6, flat: true}), mCore = mat(0x5f5e5a, 0xff5a2a, {j: 7, em: 0xff4a1a}), mMount = mat(0xcfcec8, 0x3f4666, {j: 1, flat: true});
const add = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const box = (w, h, d, m, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
// 전장
const FR = 9.5, floor = add(new THREE.CylinderGeometry(FR, FR, .5, 56), mFloor, 0, -.25, 0);
const inlays = [3.2, 6.4, 9].map(r => { const o = add(new THREE.RingGeometry(r - .09, r + .09, 72), mInlay, 0, .012, 0); o.rotation.x = -Math.PI / 2; return o; });
const pillars = [[-8.4, 8.2], [-3, 5.2], [2.6, 8.6], [8.2, 6.6]].map(([x, h]) => { const g = new THREE.Group(); g.position.set(x, 0, -6.6); box(1.5, h, 1.5, mStone, 0, h / 2, 0, g); box(2, .5, 2, mStone, 0, .25, 0, g); box(1.9, .45, 1.9, mStone, 0, h - .2, 0, g); scene.add(g); return g; });
// 캐릭터: 몸은 캡슐, 손에 검
const HX = -4.2, H = new THREE.Group(); H.position.set(HX, 0, 0); scene.add(H);
const body = add(new THREE.CapsuleGeometry(.5, 1, 6, 16), mHero, 0, 1, 0, H), swordP = new THREE.Group(); swordP.position.set(.35, 1.2, .55); H.add(swordP);
box(.13, 2, .3, mBlade, 0, 1.15, 0, swordP); box(.2, .12, .7, mBoss2, 0, .1, 0, swordP);
// 보스: 상자로 쌓은 거구
const BX = 4.9, B = new THREE.Group(); B.position.set(BX, 0, 0); scene.add(B);
const bparts = [], bp = o => { bparts.push(o); return o; };
bp(box(1.2, 1.7, 1.2, mBoss2, .1, .85, .85, B)); bp(box(1.2, 1.7, 1.2, mBoss2, .1, .85, -.85, B));
const torso = new THREE.Group(); torso.position.set(0, 1.7, 0); B.add(torso);
bp(box(3, 3.1, 3, mBoss, 0, 1.55, 0, torso)); bp(box(1.3, 1.15, 1.4, mBoss2, -.7, 3.7, 0, torso)); const core = bp(add(new THREE.IcosahedronGeometry(.62, 1), mCore, -1.55, 1.75, 0, torso)); bp(box(.5, .16, 1, mCore, -1.36, 3.78, 0, torso));
const arms = [1, -1].map(s => { const a = new THREE.Group(); a.position.set(-.3, 2.75, s * 2.05); torso.add(a); bp(box(1, 3.1, 1, mBoss2, 0, -1.4, 0, a)); bp(box(1.45, 1.2, 1.45, mBoss, 0, -3.2, 0, a)); bp(box(1.5, .9, 1.5, mBoss, 0, .1, 0, a)); return a; });
// 배경: 산과 하늘 (그래픽 단계에서 들어온다)
const mounts = [[-30, 24, 17, -46], [-12, 15, 13, -40], [9, 28, 20, -52], [29, 17, 15, -42]].map(([x, h, r, z]) => { const o = add(new THREE.ConeGeometry(r, h, 5), mMount, x, h / 2 - 3, z); o.rotation.y = x; return o; });
const sky = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#22335c'); gr.addColorStop(.45, '#7a5a86'); gr.addColorStop(.7, '#e58a68'); gr.addColorStop(.86, '#f6c98a'); gr.addColorStop(1, '#f6c98a'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const o = add(new THREE.PlaneGeometry(520, 130), new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: 0, depthWrite: false}), 0, 34, -80); o.renderOrder = -1; return o; })();
const SKY1 = new THREE.Color(.3, .27, .46), WHITE = new THREE.Color(1, 1, 1), GR1 = new THREE.Color(0x4a4560), GR2 = new THREE.Color(0x14121b);
const ground = add(new THREE.PlaneGeometry(520, 150), new THREE.MeshBasicMaterial({color: 0xd9d8d2}), 0, -.5, -8); ground.rotation.x = -Math.PI / 2;
[scene].forEach(s => s.updateMatrixWorld(true));

// ── 스케치: 위의 물건들을 선으로 먼저 그린다 ──
const INK0 = new THREE.Color(0x15161a), INK1 = new THREE.Color(0xf4f1ea), sk = [];
const skMat = () => new THREE.MeshBasicMaterial({color: INK0.clone(), transparent: true, depthWrite: false});
function edges(meshes, r, from, to, key) { const segs = []; for (const m of meshes) { const e = new THREE.EdgesGeometry(m.geometry, 30), p = e.attributes.position; for (let i = 0; i < p.count; i += 2) segs.push([V().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld), V().fromBufferAttribute(p, i + 1).applyMatrix4(m.matrixWorld)]); }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 5), skMat(), segs.length), q = new THREE.Quaternion(), M = new THREE.Matrix4(), up = V(0, 1, 0);
  segs.forEach(([a, b], i) => { const d = b.clone().sub(a), len = d.length(); q.setFromUnitVectors(up, d.normalize()); M.compose(a.clone().add(b).multiplyScalar(.5), q, V(1, len, 1)); im.setMatrixAt(i, M); }); im.frustumCulled = false; scene.add(im); sk.push({o: im, n: segs.length, from, to, key, inst: true}); }
function line(pts, r, from, to, key, closed) { const n = Math.max(2, pts.length * 2), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, !!closed, 'catmullrom', pts.length > 3 ? .5 : 0), n, r, 5, !!closed), l = new THREE.Mesh(g, skMat()); l.frustumCulled = false; scene.add(l); sk.push({o: l, n, from, to, key}); }
const circ = (cx, y, cz, r, n = 48) => Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2; return V(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); });
const SLAM = V(1.5, .05, .6);
line(circ(0, .03, 0, FR), .07, 0, .2, 'floor', true); line([V(-FR, .03, 0), V(FR, .03, 0)], .04, .12, .2, 'floor');
{ const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); p.push(V(HX + c * .5, 1 + s * .5 + (s >= 0 ? .5 : -.5), .5)); } line(p, .055, .18, .32, 'hero', true); line([V(HX + .35, 1.3, .55), V(HX + .35, 3.2, .55)], .055, .3, .36, 'hero'); }
edges(bparts.filter(o => o !== core), .05, .34, .64, 'boss'); line(circ(BX - 1.55, 3.45, 1.5, .62).map(v => V(v.x, 3.45 + (v.z - 1.5), 1.52)), .05, .62, .68, 'boss', true);
edges(pillars.flatMap(g => g.children), .05, .64, .8, 'pil');
// 기획 표시: 보스의 공격 범위, 캐릭터의 돌진과 회피
line(circ(SLAM.x, .05, SLAM.z, 2.7, 40), .06, .8, .88, 'note', true);
line([V(HX + .9, .9, .9), V(-1.5, .9, .9)], .06, .86, .93, 'note'); line([V(-2.1, 1.3, .9), V(-1.4, .9, .9), V(-2.1, .5, .9)], .06, .92, .95, 'note');
line(Array.from({length: 12}, (_, i) => { const u = i / 11; return V(HX - .8 - u * 2, .5 + Math.sin(u * Math.PI) * 1.2, .9); }), .06, .94, 1, 'note');
// 메커니즘: 공격 범위 판정과 충격파, 검의 판정 상자
const tele = add(new THREE.CircleGeometry(2.7, 48), new THREE.MeshBasicMaterial({color: 0xf0562b, transparent: true, opacity: 0, depthWrite: false}), SLAM.x, .03, SLAM.z); tele.rotation.x = -Math.PI / 2;
const shock = add(new THREE.RingGeometry(.86, 1, 64), new THREE.MeshBasicMaterial({color: 0xf0562b, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide}), SLAM.x, .05, SLAM.z); shock.rotation.x = -Math.PI / 2;
const hit = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.3, 2.3, 1.3)), new THREE.LineBasicMaterial({color: 0xf0562b, transparent: true, opacity: 0})); hit.position.set(1.5, 1.3, .55); H.add(hit);
// 연출: 검의 궤적, 불씨, 타격 불꽃, 빛
const trail = add(new THREE.TorusGeometry(2, .13, 6, 28, 2.5), new THREE.MeshBasicMaterial({color: 0xffc27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false}), .35, 1.2, .55, H); trail.rotation.z = -1.05;
const EN = 90, epos = new Float32Array(EN * 3), egeo = new THREE.BufferGeometry(); egeo.setAttribute('position', new THREE.BufferAttribute(epos, 3));
const emat = new THREE.PointsMaterial({size: .2, color: 0xffa85a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending}); scene.add(new THREE.Points(egeo, emat));
const SN = 54, spos = new Float32Array(SN * 3), svel = new Float32Array(SN * 3), sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
const smat = new THREE.PointsMaterial({size: .26, color: 0xffe0a8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending}), sparks = new THREE.Points(sgeo, smat); sparks.frustumCulled = false; scene.add(sparks); let sT = -9, sSeed = 0;
function burst(x, y, z, t) { sT = t; sSeed++; for (let i = 0; i < SN; i++) { spos[i * 3] = x; spos[i * 3 + 1] = y; spos[i * 3 + 2] = z; const a = rnd(i, sSeed) * 6.283, b = rnd(i, sSeed + 9) * 1.2 + .2, v = 3 + rnd(i, sSeed + 5) * 8; svel[i * 3] = Math.cos(a) * Math.cos(b) * v; svel[i * 3 + 1] = Math.sin(b) * v; svel[i * 3 + 2] = Math.sin(a) * Math.cos(b) * v; } }
const coreL = new THREE.PointLight(0xff5a2a, 0, 26, 1.4), swordL = new THREE.PointLight(0xffc27a, 0, 12, 1.5), rim = new THREE.DirectionalLight(0x6f8cff, 0), keyL = new THREE.SpotLight(0xffd9a8, 0, 60, .5, .8, 1.1);
torso.add(coreL); coreL.position.set(-2.4, 1.75, 0); swordP.add(swordL); swordL.position.set(0, 1.4, 0); rim.position.set(-6, 7, -12); keyL.position.set(-2, 16, 9); keyL.target.position.set(0, 0, 0); scene.add(rim, keyL, keyL.target);

// 항목마다 선이 닿는 자리(장면 속 부품)
const TP = [[[-6, .1, 2.5], [HX, 1.2, 0], [BX, 3.6, 0], [8.2, 4, -6.6], [SLAM.x, .1, SLAM.z]], [[HX, 1.1, 0], [BX, 3.2, 0], [BX - 1, 4.4, 2], [HX + .4, 2.4, .5]],
  [[-8, 8.5, -10], [3.5, 0, 2.5], [-3, 3.5, -6.6], [HX, 1.2, 0], [BX, 3.6, 0], [BX - 1.5, 3.45, 0]],
  [[8, 9, -10], [BX + 1.4, 5.2, 0], [BX - 1.5, 3.45, 0], [HX + .4, 2.6, .5], [-6.5, 5, 0], [6.5, 6, 0], [SLAM.x, .2, SLAM.z], [HX, 1.2, 0], [BX, 2, 0], [-8.4, 6, -6.6], [8.2, 5, -6.6], [-5, .1, 3], [5, .1, 3], [BX - 1.5, 3.45, 0]]];
// ── 진행: 항목을 지난 만큼 그 단계가 올라간다. 한 번 올라간 것은 내려가지 않는다 ──
const P = [0, 0, 0, 0], PS = [0, 0, 0, 0];
let CW = 1, CH = 1, W = 1, Hh = 1, wide = true, pr = 0, rv = 0, rvS = 0, camK = 60, camJ = 40, last = 0, prevU = 0, shockT = -9, flinchT = -9, hp = 1, hpShown = -1;
const PAD = 24, GAP = 400, pv = new THREE.Vector3(), T = 4.4;
function fitD(pts, ax, ay, look, yc) { let lo = 8, hi = 400; cam.setViewOffset(CW, CH, 0, 0, CW, CH); for (let n = 0; n < 18; n++) { const D = (lo + hi) / 2; cam.position.set(0, yc, D); cam.lookAt(0, look, 0); cam.updateMatrixWorld(); const ok = pts.every(p => { pv.set(p[0], p[1], p[2]).project(cam); return Math.abs(pv.x) <= ax && pv.y <= ay && pv.y >= -.92; }); if (ok) hi = D; else lo = D; } return hi; }
function size() { W = innerWidth; Hh = innerHeight; CW = W + PAD * 2; CH = Hh + PAD * 2; wide = W > 1100; if (R) { R.setPixelRatio(pr || 1); R.setSize(CW, CH, false); } cam.aspect = CW / CH;
  const top = 1 - 2 * (52 + PAD + 14) / CH; camK = fitD([[FR + .3, 0, 0], [-FR - .3, 0, 0], [9.4, 8.8, -6.6], [-9.4, 8.6, -6.6], [0, -.5, FR]], wide ? (W / 2 - GAP - 14) / (CW / 2) : .98, top, 3.1, 4.8);
  camJ = fitD([[-7.4, 0, 0], [8.6, 0, 0], [6, 6.9, 0]], .9, top - .3, 2.8, 3.4); }
function apply(t, dt) {
  const [p0, p1, p2, p3] = PS, e = ease(rvS);
  const pop = j => { const k = cl(p1 / .5 * 4.2 - j); return k > 0 ? back(k) : 0; }, m = ease(cl((p1 - .5) / .45)), c = j => ease(cl(p2 * 8.6 - j)), f = j => ease(cl(p3 * 6.4 - j)), dk = f(0);
  // 스케치 선: 그려지고, 실물이 서면 지워진다
  const gone = {floor: cl(pop(0)), hero: cl(pop(.8)), boss: cl(pop(1.9)), pil: cl(pop(2.9)), note: ease(cl((p2 - .05) * 5))};
  for (const o of sk) { const k = cl((p0 - o.from) / (o.to - o.from)), g = gone[o.key]; if (o.inst) o.o.count = Math.round(k * o.n); else o.o.geometry.setDrawRange(0, Math.round(k * o.n) * 30); o.o.visible = k > 0 && g < 1; o.o.material.opacity = (1 - g) * .92; o.o.material.color.copy(INK0).lerp(INK1, dk); }
  // 메커니즘: 회색 도형이 서고 움직이기 시작한다
  const kf = pop(0); floor.visible = kf > 0; floor.scale.set(Math.max(.001, kf), 1, Math.max(.001, kf)); inlays.forEach((o, i) => { const k = c(2) * cl(pop(0)); o.visible = k > .01; o.material.opacity = 1; o.scale.setScalar(Math.max(.001, k)); });
  const kh = pop(.8); H.visible = kh > 0; H.scale.setScalar(Math.max(.001, kh)); swordP.visible = pop(1.3) > 0; swordP.scale.setScalar(Math.max(.001, pop(1.3)));
  bparts.forEach((o, i) => { const k = pop(1.9 + i * .07); o.visible = k > 0; o.scale.setScalar(Math.max(.001, k)); });
  pillars.forEach((g, i) => { const k = ease(cl(p1 / .5 * 4.2 - 2.9 - i * .12)); g.visible = k > 0; g.scale.set(1, Math.max(.001, k), 1); });
  // 한 판의 흐름: 보스가 내려찍고, 캐릭터가 피한 뒤 돌진해 벤다
  const u = t % T, seg = (a, b) => cl((u - a) / (b - a));
  const wind = ease(seg(0, .7)), slam = Math.pow(seg(.7, .85), 2), rec = ease(seg(1.35, 2));
  const armA = lerp(lerp(lerp(Math.sin(t * 1.3) * .05, 1.05, wind), -1.4, slam), 0, rec), lean = lerp(lerp(lerp(0, -.1, wind), .3, slam), 0, rec), fl = Math.max(0, 1 - (t - flinchT) / .5);
  arms[0].rotation.z = armA * m; arms[1].rotation.z = (Math.sin(t * 1.3 + 1) * .06 + lean * .6) * m; torso.rotation.z = (lean - fl * fl * .22 * e) * m; B.position.y = Math.sin(t * 1.3) * .04 * m; B.position.x = BX + fl * fl * .35 * e * m;
  const reach = lerp(-1.9, 1.75, e), dodge = ease(seg(.5, .82)) * (1 - ease(seg(1.05, 1.4))), dash = ease(seg(1.1, 1.42)) * (1 - ease(seg(1.9, 2.6)));
  const hx = HX - dodge * 2.3 + dash * (reach - HX); H.position.x = lerp(HX, hx, m); H.position.y = (Math.sin(dodge * Math.PI) * .7 + Math.abs(Math.sin(t * 5)) * .04) * m; body.rotation.z = (dodge * .5 - Math.sin(seg(1.1, 1.42) * Math.PI) * .35) * m;
  const sl = ease(seg(1.42, 1.66)), slB = 1 - ease(seg(1.9, 2.5)); swordP.rotation.z = lerp(.25 + Math.sin(t * 1.6) * .05, lerp(1.0, -2.1, sl) * slB + .25 * (1 - slB), cl(seg(1.2, 1.42) * 3) * m);
  const inSl = u > 1.42 && u < 1.8 ? 1 : 0, tw = u < .85 ? ease(seg(.1, .7)) : 1 - seg(.85, 1.05);
  tele.material.opacity = tw * .42 * m * (1 - .4 * dk); tele.visible = m > 0;
  const sa = (t - shockT) / .75; shock.visible = sa > 0 && sa < 1 && m > 0; if (shock.visible) { shock.scale.setScalar(1 + sa * 6.5); shock.material.opacity = (1 - sa) * (.55 + .45 * f(5)) * m; }
  hit.material.opacity = inSl * m * (1 - f(3)) * .95; trail.material.opacity = inSl * f(3) * (1 - seg(1.6, 1.8)) * .95;
  if (m > .5) { if (prevU < .85 && u >= .85) { shockT = t; if (f(5) > 0) burst(SLAM.x, .2, SLAM.z, t); } if (prevU < 1.6 && u >= 1.6) { if (e > .6) { flinchT = t; hp = hp - .14 < .05 ? 1 : hp - .14; burst(H.position.x + 1.6, 1.9, .5, t); } else if (f(5) > 0) burst(H.position.x + 2.1, 1.5, .55, t); } } prevU = u;
  // 그래픽: 하늘, 산, 바닥, 기둥, 캐릭터, 검, 보스, 핵 순서로 색이 들어간다
  for (const o of tint) { const k = c(o.j); o.m.color.copy(o.base).lerp(o.col, k); o.m.metalness = o.metal * k; if (o.em) { o.m.emissive.copy(o.em); o.m.emissiveIntensity = k * .15 + f(o.j === 7 ? 2 : 3) * (o.j === 7 ? 1.6 + Math.sin(t * 3) * .3 : inSl * 1.4 + .25); } }
  sky.material.opacity = c(0); sky.visible = c(0) > 0; sky.material.color.copy(WHITE).lerp(SKY1, dk); ground.material.color.copy(BG0).lerp(GR1, c(0)).lerp(GR2, dk); mounts.forEach((o, i) => { const k = ease(cl(p2 * 8.6 - .6 - i * .25)); o.visible = k > 0; o.scale.set(1, Math.max(.001, k), 1); });
  // 연출: 어둠, 뒤에서 오는 빛, 핵의 빛, 검의 빛, 불씨, 타격 불꽃과 흔들림
  hemi.intensity = 1.25 - .83 * dk; sun.intensity = 1.15 - .85 * dk; scene.background.copy(BG0).lerp(BG1, dk); keyL.intensity = 260 * dk; rim.intensity = 1.3 * f(1); coreL.intensity = (60 + Math.sin(t * 3) * 14) * f(2); swordL.intensity = (7 + inSl * 50) * f(3);
  for (let i = 0; i < EN; i++) { const ph = (t * (.12 + rnd(i, 1) * .1) + rnd(i, 2)) % 1, a = rnd(i, 3) * 6.283, r = 2 + rnd(i, 4) * 9; epos[i * 3] = Math.cos(a) * r + Math.sin(t + i) * .3; epos[i * 3 + 1] = ph * 9; epos[i * 3 + 2] = Math.sin(a) * r * .7 - 1; } egeo.attributes.position.needsUpdate = true; emat.opacity = f(4) * .85;
  const sa2 = t - sT; if (sa2 < .9) { for (let i = 0; i < SN * 3; i += 3) { spos[i] += svel[i] * dt; spos[i + 1] = Math.max(.05, spos[i + 1] + svel[i + 1] * dt); spos[i + 2] += svel[i + 2] * dt; svel[i + 1] -= 16 * dt; } sgeo.attributes.position.needsUpdate = true; } smat.opacity = sa2 < .9 ? f(5) * (1 - sa2 / .9) : 0;
  if (dk > .12 && !root.classList.contains('dk')) root.classList.add('dk');
  // 카메라: 읽는 동안은 멀리서 옆모습, 끝에서는 다가간다
  const shake = f(5) * Math.max(0, 1 - (t - shockT) / .35) * .16, sw = Math.sin(t * .3) * .5 * f(5);
  cam.position.set(lerp(0, .6 + sw, e) + Math.sin(t * 71) * shake, lerp(4.8, 3.4, e) + Math.cos(t * 83) * shake, lerp(camK, camJ, e)); cam.lookAt(lerp(0, .6, e), lerp(3.1, 2.8, e), 0);
  if (hp !== hpShown && bhp) { hpShown = hp; bhp.style.width = (hp * 100).toFixed(0) + '%'; }
}
// 넓은 화면에서는 장면을 가운데에서 갈라 본문 양옆에 그린다. 끝에서 둘이 합쳐진다
const gapNow = () => wide ? GAP * (1 - ease(rvS)) : 0;
function toScreen(p) { cam.setViewOffset(CW, CH, 0, 0, CW, CH); pv.set(p[0], p[1], p[2]).project(cam); let x = (pv.x * .5 + .5) * CW - PAD; const y = (-pv.y * .5 + .5) * CH - PAD, gp = gapNow(); if (gp > 1) x += (x < W / 2 ? -1 : 1) * gp; return [Math.min(W - 6, Math.max(6, x)), Math.min(Hh - 6, Math.max(58, y))]; }
// 항목에서 장면 속 부품으로 뻗는 선. 닿은 자리에서 그 부품이 생긴다
function pulse(it) { const r = it.el.getBoundingClientRect(); if (!R || r.bottom < 0 || r.top > Hh) return false;
  const [tx, ty] = toScreen(TP[it.s][it.k % TP[it.s].length]), sx = tx < r.left + r.width / 2 ? r.left : r.right, sy = Math.min(Math.max(Hh * .6, r.top + 10), r.bottom - 10), len = Math.hypot(tx - sx, ty - sy), an = Math.atan2(ty - sy, tx - sx);
  const l = document.createElement('i'); l.className = 'pl'; l.style.cssText = `left:${sx}px;top:${sy}px;width:${len}px`; document.body.append(l); const tr = `rotate(${an}rad)`;
  l.animate([{transform: tr + ' scaleX(0)', opacity: 1}, {transform: tr + ' scaleX(1)', opacity: 1, offset: .5, easing: 'ease-out'}, {transform: tr + ' scaleX(1)', opacity: 0}], {duration: 700, fill: 'forwards'}).onfinish = () => l.remove();
  const d = document.createElement('i'); d.className = 'pd'; d.style.cssText = `left:${tx}px;top:${ty}px`; document.body.append(d);
  d.animate([{transform: 'translate(-50%,-50%) scale(0)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(0)', opacity: 1, offset: .44}, {transform: 'translate(-50%,-50%) scale(1)', opacity: 0}], {duration: 800, fill: 'forwards'}).onfinish = () => d.remove(); return true; }
let K = 0, target = 0, stepT = 0;
function use(it) { const s = it.s; CNT[s]++; P[s] = Math.max(P[s], th(s, CNT[s])); it.el.classList.add('used'); if (CNT[s] >= TOT[s]) gates[s] && gates[s].classList.add('done'); }
function trigger(i) { const it = items[i]; if (pulse(it)) setTimeout(use, 350, it); else use(it); }
function draw() { const gp = gapNow(); R.setScissorTest(false);
  if (gp < 1) { cam.setViewOffset(CW, CH, 0, 0, CW, CH); R.render(scene, cam); return; }
  R.setClearColor(scene.background, 1); R.clear(); R.setScissorTest(true);
  cam.setViewOffset(CW, CH, gp, 0, CW, CH); R.setScissor(0, 0, CW / 2 - gp, CH); R.render(scene, cam);
  cam.setViewOffset(CW, CH, -gp, 0, CW, CH); R.setScissor(CW / 2 + gp, 0, CW / 2 - gp, CH); R.render(scene, cam); }
function loop(ms) { requestAnimationFrame(loop); const t = ms / 1000, rdt = Math.min(.12, t - last), dt = Math.min(.05, rdt); last = t;
  if (K < target && ms - stepT > 130) { stepT = ms; trigger(K++); }
  for (let i = 0; i < 4; i++) { if (i && PS[i - 1] < 1) break; const was = PS[i]; PS[i] = Math.min(P[i], PS[i] + rdt / 1.5); if (was < 1 && PS[i] >= 1) { cv.classList.remove('pop'); void cv.offsetWidth; cv.classList.add('pop'); } }
  rvS += (rv - rvS) * Math.min(1, rdt * 1.8); if (Math.abs(rv - rvS) < .002) rvS = rv;
  const done = rv && PS[3] >= 1; if (done) fin.classList.add('done');
  let cur = -1; PS.forEach((p, i) => { if (p > 0) cur = i; }); if (done && rvS > .6) cur = 4; hud.forEach((li, i) => { li.classList.toggle('on', i === cur); li.classList.toggle('was', i < cur); const n = i < 4 && i === cur ? CNT[i] + '/' + TOT[i] : ''; if (li.dataset.n !== n) li.dataset.n = n; });
  if (!R || document.hidden) return; apply(t, dt); draw(); }
function frame() { const vh = innerHeight;
  const ln = vh * .62; let k = target; while (k < items.length && items[k].at() < ln) k++; target = k;
  rv = reveal.getBoundingClientRect().top < vh * .34 ? 1 : 0; if (rv) { P.fill(1); gates.forEach(g => g.classList.add('done')); }
  const atGate = gates.some(g => { const r = g.getBoundingClientRect(); return r.top < vh * .7 && r.bottom > vh * .45; }), bl = rv || atGate ? 0 : wide ? 1.6 : 5;
  root.style.setProperty('--blur', bl + 'px'); root.style.setProperty('--scr', rv ? 0 : 1);
  const p = Math.min(devicePixelRatio || 1, 2) * (bl >= 4 ? .5 : 1); if (p !== pr) { pr = p; size(); }
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  if (!R && rv) fin.classList.add('done'); }
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); frame(); size(); requestAnimationFrame(loop);
if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) fv.play().catch(() => {}); else fv.pause(); }), {threshold: .35}).observe(stage);
