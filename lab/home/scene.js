// lab/home (lab/maker/maker.js에서 갈라 나옴): 주인공은 게임을 만드는 사람. 왼쪽에서 사람이 컴퓨터로 작업하고, 읽는 항목이 그 순간 머릿속으로 들어가며, 오른쪽에서 게임 한 판이 스케치, 메커니즘, 그래픽, 연출 순서로 만들어진다.
import * as T from 'three';
import {webgl} from './webgl.js';
const root = document.documentElement, cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x), $$ = s => [...document.querySelectorAll(s)];
const SEC = ['skills', 'career', 'play', 'media'], items = [], TOT = [0, 0, 0, 0], CNT = [0, 0, 0, 0], P = [0, 0, 0, 0], PS = [0, 0, 0, 0];
[['#skills article.sk'], ['#career article.cr'], ['#play .cv button'], ['#media .cv button']].forEach(([q], s) => $$(q).forEach(el => { el.classList.add('it'); items.push({s, k: TOT[s]++, el, used: false, q: false}); }));
// 구역 순서가 바뀌어도(이력이 역량보다 위) 관문은 data-s 로 제 구역을 찾는다
const gates = $$('.gate').sort((a, b) => (a.dataset.s ?? 9) - (b.dataset.s ?? 9)), hud = $$('#hud li'), fin = document.getElementById('fin'), reveal = document.getElementById('reveal'), fv = document.getElementById('fv'), stage = document.getElementById('stage');
const mat = (c, o = {}) => new T.MeshStandardMaterial({color: c, roughness: .85, metalness: 0, ...o});
const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m), at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
// WebGL 이 없으면 그리는 일만 빼고 나머지 진행은 그대로 둔다.
const NO_GL = {shadowMap: {}, setPixelRatio() {}, setSize() {}, render() {}};
function view(id, need) { const cv = document.getElementById(id), R = webgl ? new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}) : NO_GL; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 200); const v = {cv, R, scene, cam, need, dir: new T.Vector3(), look: new T.Vector3(), w: 0, h: 0};
  v.size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (w !== v.w || h !== v.h) { v.w = w; v.h = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const tv = Math.tan(cam.fov * Math.PI / 360), d = Math.max(v.need[0] / 2 / (tv * cam.aspect), v.need[1] / 2 / tv); cam.position.copy(v.look).addScaledVector(v.dir, d); cam.lookAt(v.look); };
  return v; }
function lights(scene, k = 1) { const h = new T.HemisphereLight(0xffffff, 0x8a8880, .9 * k), d = new T.DirectionalLight(0xfff4e6, 1.5 * k); d.position.set(4, 8, 5); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = c.bottom = -6; c.right = c.top = 6; scene.add(h, d); return {h, d}; }

// ───── 왼쪽: 컴퓨터 앞에서 작업하는 사람
const L = view('cl', [3.5, 3.3]); L.dir.set(.78, .32, .54).normalize(); L.look.set(0, 1.25, -.25); lights(L.scene);
const wood = mat(0xb9a58c), dark = mat(0x23252b), cloth = mat(0x2a2c36), skin = mat(0xe2b594), hairM = mat(0x18181b), metal = mat(0x8d9096, {roughness: .5, metalness: .4});
const G = new T.Group(); L.scene.add(G);
const floor = new T.Mesh(new T.CylinderGeometry(1.45, 1.45, .05, 64), mat(0x262935)); floor.position.y = -.04; floor.receiveShadow = true; G.add(floor);
const sh = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const desk = new T.Group(); desk.add(at(box(2.3, .07, 1, wood), 0, .92, -1.05)); [[-1.05, -.65], [1.05, -.65], [-1.05, -1.45], [1.05, -1.45]].forEach(([x, z]) => desk.add(at(box(.07, .9, .07, dark), x, .45, z))); G.add(sh(desk));
const mon = new T.Group(); mon.add(box(1.25, .74, .05, dark)); const scrC = document.createElement('canvas'); scrC.width = 320; scrC.height = 180; const scrX = scrC.getContext('2d'), scrT = new T.CanvasTexture(scrC); scrT.colorSpace = T.SRGBColorSpace;
const scr = new T.Mesh(new T.PlaneGeometry(1.17, .66), new T.MeshBasicMaterial({map: scrT})); scr.position.z = .03; mon.add(scr); mon.add(at(box(.08, .3, .05, dark), 0, -.5, -.03)); mon.add(at(box(.5, .03, .26, dark), 0, -.65, -.03)); mon.position.set(0, 1.63, -1.3); mon.rotation.y = .3; G.add(sh(mon));
G.add(sh(at(box(.75, .03, .24, mat(0x3b3e46)), -.02, .97, -.82))); G.add(sh(at(box(.12, .04, .18, mat(0x3b3e46)), .62, .975, -.8)));
const mug = new T.Mesh(new T.CylinderGeometry(.06, .05, .13, 20), mat(0xe8481c)); mug.position.set(-.8, 1.02, -.9); G.add(sh(mug));
const chair = new T.Group(); chair.add(at(box(.62, .08, .6, dark), 0, .55, .05)); chair.add(at(box(.6, .75, .08, dark), 0, .98, .36)); chair.add(at(new T.Mesh(new T.CylinderGeometry(.04, .04, .5, 12), metal), 0, .27, .05)); chair.add(at(new T.Mesh(new T.CylinderGeometry(.34, .34, .04, 24), metal), 0, .03, .05)); G.add(sh(chair));
// 사람: 둥근 덩어리 몇 개. 살짝 앞으로 숙여 자판을 친다
const me = new T.Group(); const cap = (r, l, m) => new T.Mesh(new T.CapsuleGeometry(r, l, 8, 20), m);
const torso = cap(.25, .42, cloth); torso.position.set(0, 1.05, .02); torso.rotation.x = -.16; me.add(torso);
const neck = new T.Mesh(new T.CylinderGeometry(.07, .08, .1, 16), skin); neck.position.set(0, 1.45, -.07); me.add(neck);
const head = new T.Group(); head.position.set(0, 1.66, -.1); const skull = new T.Mesh(new T.SphereGeometry(.21, 32, 24), skin); skull.scale.set(.95, 1.05, 1); head.add(skull);
const hair = new T.Mesh(new T.SphereGeometry(.222, 32, 24, 0, Math.PI * 2, 0, Math.PI * .56), hairM); hair.position.set(0, .03, .025); hair.rotation.x = .28; head.add(hair);
[-1, 1].forEach(s => { const g = new T.Mesh(new T.TorusGeometry(.055, .009, 8, 24), dark); g.position.set(s * .075, 0, -.2); head.add(g); }); me.add(head);
const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .27, 1.3, -.02); const u = cap(.075, .3, cloth); u.position.set(s * .03, -.14, -.12); u.rotation.x = -.7; a.add(u); const f = cap(.065, .3, cloth); f.position.set(s * .0 - s * .06, -.26, -.47); f.rotation.x = -1.45; f.rotation.z = s * .25; a.add(f); const h = new T.Mesh(new T.SphereGeometry(.07, 16, 12), skin); h.position.set(-s * .1, -.27, -.7); a.add(h); a.hand = h; me.add(a); return a; });
[-1, 1].forEach(s => { const t = cap(.095, .38, dark); t.position.set(s * .13, .66, -.22); t.rotation.x = -1.45; me.add(t); const c = cap(.08, .4, dark); c.position.set(s * .13, .33, -.5); me.add(c); const ft = box(.13, .08, .26, mat(0xf0efe9)); ft.position.set(s * .13, .04, -.56); me.add(ft); });
G.add(sh(me)); G.rotation.y = -.15;
const glow = new T.PointLight(0xff8a3d, 0, 3); glow.position.set(0, 1.9, -.1); G.add(glow);
// 머릿속으로 들어가는 것: 항목마다 빛 하나가 본문 쪽에서 머리로 날아든다
const orbG = new T.SphereGeometry(.07, 16, 12), orbs = [], COL = [0x2f6df6, 0x8d9096, 0x2fbf71, 0xffb43a], hp = new T.Vector3();
function orb(s) { const m = new T.Mesh(orbG, new T.MeshBasicMaterial({color: COL[s]})), a = new T.Vector3(3.2, 1 + Math.random() * 1.8, .9 + Math.random() * .8), c = new T.Vector3(1.4, 2.6 + Math.random() * .5, .2); L.scene.add(m); orbs.push({m, a, c, t: 0, s}); }
// 머리 둘레에 모인 생각: 읽은 만큼 작은 점이 돈다
const think = []; function addThink(s) { const m = new T.Mesh(new T.SphereGeometry(.035, 10, 8), new T.MeshBasicMaterial({color: COL[s]})); head.add(m); think.push({m, s, a: Math.random() * 6.28, r: .34 + Math.random() * .12, y: .1 + Math.random() * .25, v: .6 + Math.random() * .7}); }

// ───── 오른쪽: 만들어지는 게임 한 판 (작은 발판 건너기 판)
const Rv = view('cr', [5.4, 5.2]); Rv.dir.set(.6, .5, .62).normalize(); Rv.look.set(0, .7, 0); const RL = lights(Rv.scene);
const W = new T.Group(); Rv.scene.add(W); const ink = 0xa9c4ff;
const parts = [];   // {mesh, edge, col, st}: 스케치 선 → 회색 덩어리 → 색
function part(geo, x, y, z, col, i) { const g = new T.Group(); g.position.set(x, y, z); const m = new T.Mesh(geo, mat(0xb5b6ba, {transparent: true})); m.castShadow = m.receiveShadow = true; const e = new T.LineSegments(new T.EdgesGeometry(geo, 20), new T.LineBasicMaterial({color: ink, transparent: true})); g.add(m, e); W.add(g); const p = {g, m, e, col: new T.Color(col), grey: new T.Color(0xb5b6ba), i}; parts.push(p); return p; }
const base = part(new T.BoxGeometry(4.6, .3, 3), 0, -.15, 0, 0x5aa867, 0);
part(new T.BoxGeometry(1.1, .5, 1.1), -1.5, .25, .5, 0xd9b979, 1); part(new T.BoxGeometry(.8, .9, .8), -.25, .45, -.1, 0xcf8a5a, 2);
const mover = part(new T.BoxGeometry(.7, .16, .7), .7, 1.0, .1, 0x4f8fe8, 3); part(new T.BoxGeometry(1, 1.3, 1), 1.6, .65, -.3, 0xd9b979, 4);
const hero = part(new T.CapsuleGeometry(.16, .22, 6, 16), -1.5, .78, .5, 0xe8481c, 5); const flagP = part(new T.CylinderGeometry(.03, .03, .9, 8), 1.85, 1.75, -.5, 0xf4f1ea, 6);
const flag = part(new T.BoxGeometry(.4, .24, .02), 1.63, 2.05, -.5, 0xe8481c, 7); const spike = part(new T.ConeGeometry(.16, .34, 4), .25, .17, .9, 0x444851, 8);
const trees = [[-1.9, -.9], [-.9, -1.1], [.3, -1.15], [2, .9], [-2, 1.1], [1.1, 1.1]].map(([x, z], k) => { const t = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.05, .07, .3, 8), mat(0x7a5a3c)); tr.position.y = .15; const lf = new T.Mesh(new T.IcosahedronGeometry(.28, 1), mat(k % 2 ? 0x3f9458 : 0x57b06a, {flatShading: true})); lf.position.y = .5; t.add(tr, lf); t.position.set(x, 0, z); t.scale.setScalar(0); sh(t); W.add(t); return t; });
const sky = new T.Mesh(new T.CircleGeometry(2.3, 64), new T.MeshBasicMaterial({color: 0x2c4f86, transparent: true, opacity: 0})); sky.position.set(-.9, 1.5, -2.2); sky.lookAt(Rv.dir.clone().multiplyScalar(20)); Rv.scene.add(sky);
// 연출: 등불, 어둠, 따라가는 조명, 반짝임
const lamps = []; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28, m = new T.Mesh(new T.SphereGeometry(.07, 12, 8), new T.MeshBasicMaterial({color: 0xffd28a})); m.position.set(Math.cos(a) * 2.1, .5 + (k % 2) * .35, Math.sin(a) * 1.35); m.scale.setScalar(0); const pl = new T.PointLight(0xffb060, 0, 2.6); m.add(pl); m.pl = pl; W.add(m); lamps.push(m); }
const spot = new T.SpotLight(0xfff0d8, 0, 12, .32, .5); spot.position.set(0, 6, 2.5); spot.castShadow = true; Rv.scene.add(spot, spot.target);
const SPN = 60, spG = new T.BufferGeometry(), spA = new Float32Array(SPN * 3); for (let i = 0; i < SPN; i++) { spA[i * 3] = (Math.random() - .5) * 5; spA[i * 3 + 1] = Math.random() * 3.2; spA[i * 3 + 2] = (Math.random() - .5) * 3.4; } spG.setAttribute('position', new T.BufferAttribute(spA, 3));
const spark = new T.Points(spG, new T.PointsMaterial({color: 0xffd9a0, size: .05, transparent: true, opacity: 0})); W.add(spark);
// 주인공이 발판을 건너는 한 판: 길 위의 자리
const PATH = [[-1.5, .5, .5], [-.25, .9, -.1], [.7, 1.08, .1], [1.55, 1.3, -.2]];
function heroAt(u, jumpOn) { const n = PATH.length - 1, f = cl(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = PATH[i], b = PATH[i + 1], e = ease(k); hero.g.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + .28 + (jumpOn ? Math.sin(k * Math.PI) * .55 : 0), a[2] + (b[2] - a[2]) * e); }

function drawScreen(t) { const x = scrX, w = 320, h = 180, s0 = PS[0], s1 = PS[1], s2 = PS[2], s3 = PS[3]; x.fillStyle = s3 > .3 ? '#14161c' : s0 > 0 ? '#f3f3ef' : '#e7e7e3'; x.fillRect(0, 0, w, h);
  const bx = [[40, 120, 60, 26], [120, 96, 46, 50], [178, 84, 40, 12], [226, 66, 56, 80]], n = Math.round(s0 * 4);
  bx.forEach((b, i) => { if (i >= n) return; if (s1 > i / 4) { x.fillStyle = s2 > i / 4 ? ['#d9b979', '#cf8a5a', '#4f8fe8', '#d9b979'][i] : '#b5b6ba'; x.fillRect(...b); } x.strokeStyle = '#1d2a55'; x.lineWidth = 2; x.strokeRect(...b); });
  if (s1 > .5) { x.fillStyle = '#e8481c'; x.beginPath(); x.arc(60 + ((t * 30) % 190), 70 - Math.abs(Math.sin(t * 3)) * 22, 8, 0, 7); x.fill(); }
  x.fillStyle = s3 > .3 ? '#f4f1ea' : '#15161a'; x.fillRect(10, 10, 60 + 60 * (.5 + .5 * Math.sin(t * 2)), 4); x.fillRect(10, 20, 40, 4); if (Math.sin(t * 6) > 0) x.fillRect(12, 160, 8, 10); scrT.needsUpdate = true; }

let last = 0, rv = 0, rvS = 0, tHero = 0, flash = 0; const queue = []; let qT = 0;
const GONE = [0, 0, 0, 0], secEl = SEC.map(i => document.getElementById(i)), CSS = ['#4fd2ff', '#a9b0c4', '#34d28c', '#ff9a3d']; let pop = 0;
// 구역을 넘어가면 그 구역이 원 하나로 뭉쳐져 오른쪽 게임으로 들어간다. 위로 올리면 되돌아온다
function ball(s, go) { const cc = document.getElementById('cc'); if (!cc || !window.pfx) return; const r = cc.getBoundingClientRect(), sr = secEl[s].getBoundingClientRect(), top = Math.max(70, sr.top), bot = Math.min(innerHeight * .62, sr.bottom); if (!r.width) return;
  const col = getComputedStyle(root).getPropertyValue('--ga').trim() || CSS[s];
  const sh = window.pfShelf && window.pfShelf(s); if (sh && window.pfPiece) { window.pfPiece(s, go, sh, r); return; } window.pfx.flow(sh || {left: sr.left, top, width: sr.width, height: Math.max(60, bot - top)}, [r.left + r.width / 2, r.top + r.height * .45], col, sh ? 130 : 150, !go, 750); }
function loop(ms) { requestAnimationFrame(loop); const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
  for (let i = 0; i < 4; i++) { if (i && PS[i - 1] < .999) break; PS[i] += (P[i] - PS[i]) * Math.min(1, dt * 3.2); if (Math.abs(P[i] - PS[i]) < .003) PS[i] = P[i]; }
  rvS += (rv - rvS) * Math.min(1, dt * 1.6); const done = rv && PS[3] >= .999;
  let cur = -1; PS.forEach((p, i) => { if (P[i] > 0) cur = i; }); if (done) cur = 4; hud.forEach((li, i) => { li.classList.toggle('on', i === cur); li.classList.toggle('was', i < cur); const n = i < 4 && i === cur ? CNT[i] + '/' + TOT[i] : ''; if (li.dataset.n !== n) li.dataset.n = n; });
  root.classList.toggle('dk', PS[3] > .35); root.classList.toggle('end', !!rv); fin.classList.toggle('done', !!done);
  if (document.hidden || root.classList.contains('orbit')) return;
  // 왼쪽
  head.getWorldPosition(hp); for (let i = orbs.length - 1; i >= 0; i--) { const o = orbs[i]; o.t += dt / .9; const k = ease(cl(o.t)), q = 1 - k; o.m.position.set(q * q * o.a.x + 2 * q * k * o.c.x + k * k * hp.x, q * q * o.a.y + 2 * q * k * o.c.y + k * k * hp.y, q * q * o.a.z + 2 * q * k * o.c.z + k * k * hp.z); o.m.scale.setScalar(1 - k * .6);
    if (o.t >= 1) { L.scene.remove(o.m); orbs.splice(i, 1); addThink(o.s); flash = 1; } }
  flash = Math.max(0, flash - dt * 1.6); glow.intensity = flash * 6; head.scale.setScalar(1 + flash * .08); const busy = .35 + flash * .65;
  head.rotation.y = Math.sin(t * .5) * .12; head.rotation.x = Math.sin(t * .8) * .04 - flash * .12; torso.rotation.x = -.16 + Math.sin(t * 1.1) * .012;
  arms.forEach((a, i) => { a.position.y = 1.3 + Math.abs(Math.sin(t * (9 + i * 2.3) + i)) * .035 * busy; a.rotation.y = Math.sin(t * 1.7 + i * 2) * .06 * busy; });
  think.forEach(o => { o.a += dt * o.v; o.m.position.set(Math.cos(o.a) * o.r, o.y + Math.sin(o.a * 2) * .03, Math.sin(o.a) * o.r); });
  drawScreen(t); L.size(); L.R.render(L.scene, L.cam);
  // 오른쪽
  const s0 = PS[0], s1 = PS[1], s2 = PS[2], s3 = PS[3], np = parts.length;
  parts.forEach(p => { const a = cl(s0 * np - p.i), b = cl(s1 * np - p.i), c = cl(s2 * np - p.i); p.g.visible = a > 0; p.g.scale.setScalar(.6 + .4 * ease(a)); p.e.material.opacity = a * (1 - c * .85); p.m.material.opacity = b; p.m.visible = b > 0; p.m.material.color.copy(p.grey).lerp(p.col, c); });
  trees.forEach((tr, k) => tr.scale.setScalar(ease(cl(s2 * 8 - 1 - k))));
  sky.material.opacity = ease(cl(s2 * 2 - .6)) * (1 - s3 * .9);
  lamps.forEach((m, k) => { const a = ease(cl(s3 * 10 - k)); m.scale.setScalar(a); m.pl.intensity = a * 2.2; });
  RL.h.intensity = .9 - s3 * .62; RL.d.intensity = 1.5 - s3 * 1.15; spot.intensity = ease(cl(s3 * 2 - .7)) * 60; spark.material.opacity = cl(s3 * 2 - 1) * .9; spark.rotation.y = t * .08;
  mover.g.position.y = 1.0 + (s1 > .5 ? Math.sin(t * 1.6) * .18 : 0);
  if (s1 > .6) tHero = (tHero + dt * (done ? .34 : .22)) % 1.25; heroAt(tHero, s1 > .6); spot.target.position.copy(hero.g.position);
  flag.g.position.y = 1.55 + .5 * (done ? ease(cl(rvS * 1.3)) : cl(s1));
  W.rotation.y = Math.sin(t * .25) * .22 - .25 + rvS * .25; pop = Math.max(0, pop - dt * 2); W.scale.setScalar(1 + Math.sin(pop * Math.PI) * .14);
  Rv.need[0] = 5.4; Rv.size(); Rv.R.render(Rv.scene, Rv.cam); }
// 발동 시점(형락 님 12/10): 구역 머리와 항목은 화면 가운데쯤 왔을 때. 구역 머리(구역의 시작) 자체도 재료라 왼쪽 아이템에 받침대가 놓인다.
// 플레이 스토리는 구역에 들어서자마자 준비 장면이 나온다. 부품은 항목의 가운데가 화면 정중앙을 지날 때부터(형락 님 12/10 02:02).
const HEAD = SEC.map(i => document.querySelector('#' + i + ' > .sh')), HT = [0, 0, 0, 0], NOW = () => performance.now();
function frame() { const vh = innerHeight, ln = vh * .5, c = [0, 0, 0, 0];
  HEAD.forEach((hd, s) => { if (!hd) return; const pg = s === 2 && document.getElementById('play')?.previousElementSibling, on = pg && pg.classList.contains('gate') ? pg.getBoundingClientRect().top < vh * .62 : hd.getBoundingClientRect().top < vh * .55; if (on && !HT[s]) HT[s] = NOW(); if (!on) HT[s] = 0; hd.classList.toggle('used', on); });
  // 한 줄에 나란한 항목(역량 카드 다섯, 표지 여섯, 책 여덟)은 줄 가운데가 화면 정중앙을 지날 때 한꺼번에(형락 님 12/10 02:19).
  // 왼쪽 아이템은 이 줄을 덩어리 하나로 보고 부품을 차례로 저절로 모은다(item.js).
  items.forEach(it => { const r = it.el.getBoundingClientRect(), on = r.height > 0 && r.top + r.height / 2 < vh * .5; if (on) c[it.s]++; it.el.classList.toggle('used', on); });
  c.forEach((n, s) => { let k = 0; while (CNT[s] < n) { CNT[s]++; if (!root.classList.contains('orbit')) setTimeout(orb, 95 * k++, s); }
    while (CNT[s] > n) { CNT[s]--; for (let i = think.length - 1; i >= 0; i--) if (think[i].s === s) { head.remove(think[i].m); think.splice(i, 1); break; } } });
  gates.forEach((g, s) => { const gt = g.getBoundingClientRect().top, gone = gt < vh * .62 ? 1 : 0; g.classList.toggle('done', gt < vh * .74); if (gone !== GONE[s]) { GONE[s] = gone; secEl[s].classList.toggle('gone', !!gone); ball(s, gone); }
    P[s] = GONE[s] ? 1 : CNT[s] / TOT[s] * .7; });
  rv = reveal.getBoundingClientRect().top < vh * .4 ? 1 : 0; }
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true}); addEventListener('resize', frame); frame(); requestAnimationFrame(loop);
if ('IntersectionObserver' in window && fv) new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) fv.play().catch(() => {}); else fv.pause(); }), {threshold: .35}).observe(stage);
