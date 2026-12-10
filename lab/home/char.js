// lab/home 오른쪽: 회색 기본 캐릭터가 구역이 하나씩 들어올 때마다 진화해 "주형락"이 된다.
// 주요 역량 = 얼굴과 머리, 개인 이력 = 옷과 장비, 플레이 스토리 = 색과 게임 팩, 영화와 책 = 도는 표지와 머리 위 고리. 끝나면 프로젝트를 하나씩 만들어 낸다.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const cv = document.getElementById('cc'), TV = (new URLSearchParams(location.search).get('t') || 'c').toLowerCase();
if (cv && !(TV && 'abd'.includes(TV))) {
  const cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const hemi = new T.HemisphereLight(0xffffff, 0x30344a, .95), key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(3, 6, 5);
  const rim = new T.PointLight(0x4fd2ff, 0, 30); rim.position.set(-2.5, 3, -3); const under = new T.PointLight(0xff9a3d, 0, 12); under.position.set(0, .3, 1.2); scene.add(hemi, key, rim, under);
  const W = new T.Group(); scene.add(W);
  const GREY = new T.Color(0x9a9eab), parts = [], gear = [];
  // 몸의 한 덩어리: 선(스케치) → 회색 덩어리 → 색
  function part(geo, pos, col, rot, eg) { const g = new T.Group(); g.position.set(...pos); if (rot) g.rotation.set(...rot);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({color: GREY.clone(), roughness: .7}));
    const e = new T.LineSegments(new T.EdgesGeometry(eg || geo, 1), new T.LineBasicMaterial({color: 0xbcd2ff, transparent: true, opacity: 0}));
    g.add(m, e); W.add(g); const p = {g, m, e, col: new T.Color(col), i: parts.length, fl: 0, k: ''}; parts.push(p); return p; }
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 10, 24), capE = (r, l) => new T.CapsuleGeometry(r * 1.02, l, 2, 7), sphE = r => new T.SphereGeometry(r * 1.02, 8, 5);
  part(cap(.15, .62), [-.19, .52, 0], 0x2b2e3a, 0, capE(.15, .62)); part(cap(.15, .62), [.19, .52, 0], 0x2b2e3a, 0, capE(.15, .62));          // 다리
  part(cap(.33, .5), [0, 1.42, 0], 0x24262f, 0, capE(.33, .5));                                                        // 몸통
  part(cap(.11, .56), [-.5, 1.42, 0], 0x24262f, [0, 0, .16], capE(.11, .56)); part(cap(.11, .56), [.5, 1.42, 0], 0x24262f, [0, 0, -.16], capE(.11, .56)); // 팔
  part(new T.SphereGeometry(.3, 20, 14), [0, 2.22, 0], 0xe6bb9b, 0, sphE(.3));                                     // 머리
  part(new T.SphereGeometry(.32, 20, 12, 0, Math.PI * 2, 0, Math.PI * .52), [0, 2.26, -.02], 0x15151a, 0, new T.SphereGeometry(.33, 8, 3, 0, Math.PI * 2, 0, Math.PI * .52)); // 머리카락
  [-.11, .11].forEach(x => { const g = part(new T.TorusGeometry(.085, .016, 8, 20), [x, 2.24, .28], 0x15151a); g.off = 1; g.e.visible = false; }); // 안경 자리(쓰지 않음: 형락 님은 안경을 쓰지 않는다)
  // 다듬기: 손, 신발, 목, 귀, 눈, 앞머리, 입, 후드, 지퍼, 소매 끝
  const ex = (geo, pos, col, k, rot, parent) => { const p = part(geo, pos, col, rot, geo); p.k = k; p.e.visible = false; if (parent) parent.g.add(p.g); return p; };
  const sg = (r, sx, sy, sz) => { const g = new T.SphereGeometry(r, 24, 16); g.scale(sx, sy, sz); return g; };
  ex(sg(.125, 1, 1, 1), [0, -.44, 0], 0xe6bb9b, 'skin', 0, parts[3]); ex(sg(.125, 1, 1, 1), [0, -.44, 0], 0xe6bb9b, 'skin', 0, parts[4]);
  ex(new T.CylinderGeometry(.125, .125, .07, 20), [0, -.33, 0], 0xf3f2ee, 'body', 0, parts[3]); ex(new T.CylinderGeometry(.125, .125, .07, 20), [0, -.33, 0], 0xf3f2ee, 'body', 0, parts[4]);
  ex(sg(.17, 1, .62, 1.55), [-.19, .1, .09], 0xf3f2ee, 'body'); ex(sg(.17, 1, .62, 1.55), [.19, .1, .09], 0xf3f2ee, 'body');
  ex(sg(.175, 1.02, .3, 1.6), [-.19, .03, .09], 0xff6a3d, 'body'); ex(sg(.175, 1.02, .3, 1.6), [.19, .03, .09], 0xff6a3d, 'body');
  ex(new T.CylinderGeometry(.11, .13, .16, 20), [0, 1.93, 0], 0xe6bb9b, 'skin');
  ex(sg(.07, .6, 1, .8), [-.3, 2.2, 0], 0xe6bb9b, 'skin'); ex(sg(.07, .6, 1, .8), [.3, 2.2, 0], 0xe6bb9b, 'skin');
  ex(sg(.034, 1, 1.25, .6), [-.11, 2.235, .272], 0x15151a, 'face'); ex(sg(.034, 1, 1.25, .6), [.11, 2.235, .272], 0x15151a, 'face');
  ex(sg(.2, 1.45, .5, .9), [0, 2.43, .15], 0x15151a, 'face', [.35, 0, 0]);
  ex(new T.TorusGeometry(.06, .011, 6, 14, Math.PI), [0, 2.1, .285], 0x8a4a3a, 'face', [0, 0, Math.PI]);
  ex(new T.BoxGeometry(.05, .014, .014), [0, 2.245, .29], 0x15151a, 'face').off = 1;
  ex(sg(.27, 1.05, .8, .8), [0, 1.9, -.17], 0x24262f, 'body');
  ex(new T.BoxGeometry(.028, .62, .02), [0, 1.44, .33], 0xc9cedb, 'body');
  ex(new T.TorusGeometry(.325, .035, 8, 28), [0, 1.03, 0], 0x1a1c24, 'body', [Math.PI / 2, 0, 0]);
  // 장비 넷: 가방, 허리 주머니, 어깨 보호대, 손에 든 패드
  function equip(geo, pos, col, rot) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({color: GREY.clone(), roughness: .6})); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.scale.setScalar(0); W.add(m); gear.push({m, col: new T.Color(col), pos: new T.Vector3(...pos), rot: rot || [0, 0, 0], t: 0, v: 0, snap: 0, s: 1}); }
  equip(new T.BoxGeometry(.5, .62, .24), [0, 1.5, -.38], 0x3a55c8);
  equip(new T.BoxGeometry(.72, .12, .7), [0, 1.08, 0], 0x8a5a2b);
  equip(new T.SphereGeometry(.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5), [-.5, 1.72, 0], 0xff6a3d);
  equip(new T.CapsuleGeometry(.11, .3, 8, 16), [.5, 1.0, .2], 0x2b2f3d, [0, 0, Math.PI / 2 - .2]);
  gear[3].s = 0;
  { const bg = new T.CylinderGeometry(.085, .085, .035, 24); bg.rotateX(Math.PI / 2); equip(bg, [-.15, 1.62, .315], 0xe0aa3e); gear[4].s = 1;
    equip(new T.BoxGeometry(.2, .24, .06), [-.56, 1.0, .16], 0x8d93a6, [0, 0, .2]); gear[5].s = 2; }
  // 받침과 빛 고리
  const base = new T.Mesh(new T.CylinderGeometry(.95, 1.05, .1, 48), new T.MeshStandardMaterial(document.documentElement.classList.contains('lt') ? {color: 0xe3e7ee, roughness: .8, emissive: 0xc9d0dc, emissiveIntensity: .4} : {color: 0x232634, roughness: .8})); base.position.y = -.05; W.add(base);
  const ring = new T.Mesh(new T.TorusGeometry(1.02, .025, 8, 64), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0})); ring.rotation.x = Math.PI / 2; ring.position.y = .02; W.add(ring);
  const halo = new T.Mesh(new T.TorusGeometry(.26, .022, 8, 40), new T.MeshBasicMaterial({color: 0xffd9a8, transparent: true, opacity: 0})); halo.rotation.x = Math.PI / 2; halo.position.y = 2.78; halo.scale.setScalar(0); W.add(halo);
  // Blender로 만든 단계별 모델(char/st0~4.glb, src/char_build.py ST=0~4). 다 받으면 위의 기본 덩어리 몸 대신 쓴다. 구역 아이템이 도착할 때마다 다음 모습으로 갈아입는다.
  // 이야기(형락 님 12/10 카드 선택 "RPG 모험"): 1 작업대가 오면 앉아서 컴퓨터 작업(st1t), 2 배낭이 오면 일어나 한 바퀴 돌며 메고 길을 걷는다(st2w),
  // 3 게임 팩은 허리에 차는 장비(st3w, 계속 걷기), 4 영화와 책이 오면 멈춰 서서 책을 주문서처럼 펼쳐 든다(st4). 단계는 도착한 아이템 수라 위로 올리면 되돌아간다.
  const FIG = [], FN = ['st0', 'st1t', 'st2w', 'st3w', 'st4'], RIG = [], TYP = []; let figOn = 0, figCur = -1, figPrev = -1, figSw = 1;
  const prep = (i, o) => { o.updateMatrixWorld(true);
    if (i === 2 || i === 3) RIG[i] = ['L', 'R'].map(s => { const leg = o.getObjectByName('leg' + s); if (!leg) return null; const pv = new T.Group(); pv.position.copy(leg.position); o.add(pv); o.updateMatrixWorld(true);
      ['leg', 'shoe', 'sole'].forEach(n => { const m = o.getObjectByName(n + s); if (m) pv.attach(m); }); return pv; }).filter(Boolean);
    if (i === 1) ['handL', 'handR'].forEach((n, k) => { const m = o.getObjectByName(n); if (m) TYP.push({m, y: m.position.y, k}); });
    o.userData.bag = o.getObjectByName('bag'); };
  if (new URLSearchParams(location.search).get('fig') !== '0') { const L = new GLTFLoader(); let n = 0;
    for (let i = 0; i < 5; i++) L.load('char/' + FN[i] + '.glb', g => { const o = g.scene; o.visible = false; prep(i, o); W.add(o); FIG[i] = o; if (++n === 5) figOn = 1; }); }
  // 왼쪽 아이템을 그대로 옮겨 온다(부품을 다 조립된 자리로 복제, 형상과 재질은 함께 씀)
  const grab = id => { const its = window.pfItem && window.pfItem.dbg && window.pfItem.dbg(), it = its && its.find(x => x.sec && x.sec.id === id); if (!it || !it.parts.length) return null;
    const g = new T.Group(); it.parts.forEach(p => { const c = p.g.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.traverse(o => { o.visible = true; }); c.userData.s = p.s; g.add(c); }); g.updateMatrixWorld(true); return {g, it}; };
  const box = o => new T.Box3().setFromObject(o), LT = document.documentElement.classList.contains('lt'), HZ = .73, HY = .78, FACE = -1.45;
  const SV = {dk: 0, bp: 0, pk: 0, bk: 0, wk: 0, fw: 0, sp: 1, ph: 0, pf: 0, kf: 0}; let DESK = null, BPK = null, PCK = null;
  // 1 작업대: 키보드 윗면이 손 높이, 다리 밑이 바닥에 오게 줄여 캐릭터 앞에 놓고, 모니터만 화면 쪽으로 살짝 돌린다
  const mkDesk = () => { const r = grab('skills'); if (!r) return; const g = r.g, ki = r.it.parts.findIndex(p => p.s === 2), mi = r.it.parts.findIndex(p => p.s === 1);
    const all = box(g), kb = box(g.children[ki]), kc = kb.getCenter(new T.Vector3()), s = (HY - .02) / (kb.max.y - all.min.y), mon = g.children[mi];
    const tl = r.it.parts.map((p, i) => p.s === 2 ? i : -1).filter(i => i >= 0); if (tl[3] != null) g.children[tl[3]].visible = false; // 서랍장은 작게 보면 검은 덩어리라 뺀다
    if (mon) { const c = box(mon).getCenter(new T.Vector3()), d = -.75; mon.rotation.y = d; mon.position.copy(c).sub(c.clone().applyAxisAngle(new T.Vector3(0, 1, 0), d)); }
    const IN = new T.Group(); IN.add(g); IN.rotation.y = Math.PI; IN.scale.setScalar(s); IN.position.set(kc.x * s, -all.min.y * s, kc.z * s - .3);
    const glow = new T.PointLight(0x9fd0ff, 0, 4); glow.position.set(0, 1.25, -.1); DESK = new T.Group(); DESK.add(IN, glow); DESK.userData.glow = glow; DESK.position.z = HZ + .3; DESK.scale.setScalar(.001); W.add(DESK); };
  // 2 배낭: 본체 폭을 등 폭에 맞춰 등 뒤에 메고(앞주머니가 바깥), 생성기 모델의 기본 가방은 숨긴다
  const mkPack = () => { const r = grab('career'); if (!r) return; const g = r.g, body = g.children[0].children[0], bb = box(body), bc = bb.getCenter(new T.Vector3()), s = .54 / (bb.max.x - bb.min.x);
    const IN = new T.Group(); IN.add(g); IN.rotation.y = Math.PI; IN.scale.setScalar(s); IN.position.set(bc.x * s, 1.12 - bc.y * s, -.27 + bb.min.z * s); BPK = new T.Group(); BPK.add(IN); BPK.scale.setScalar(.001); W.add(BPK); };
  // 3 게임 팩: 허리 오른쪽(화면 쪽)에 차는 장비
  const mkPck = () => { const r = grab('play'); if (!r) return; const g = r.g, bb = box(g), bc = bb.getCenter(new T.Vector3()), s = .3 / (bb.max.y - bb.min.y);
    const IN = new T.Group(); IN.add(g); IN.scale.setScalar(s); IN.position.set(-bc.x * s, -bc.y * s, -bc.z * s); const P = new T.Group(); P.add(IN); P.rotation.set(0, Math.PI / 2, -.12);
    const fl = new T.PointLight(0x7fd0ff, 0, 3); fl.position.set(.3, 0, 0); P.add(fl); P.userData.fl = fl; PCK = new T.Group(); PCK.add(P); PCK.position.set(.47, .86, .04); PCK.scale.setScalar(.001); W.add(PCK); };
  // 4 주문서: 든 손 위로 책이 떠올라 펼쳐지고, 아래에 금색 고리가 돌며 빛 알갱이가 오른다
  window.pfChar = {SV, fig: () => figCur};
  const BOOK = new T.Group(), HALF = [], PAGE = new T.MeshStandardMaterial({color: 0xf6ead0, roughness: .7, emissive: 0xffd9a0, emissiveIntensity: .3}), COV = new T.MeshStandardMaterial({color: 0x2c3e8f, roughness: .45, metalness: .2});
  [-1, 1].forEach(sx => { const h = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.36, .48, .025), COV), p = new T.Mesh(new T.BoxGeometry(.33, .45, .035), PAGE); c.position.set(sx * .18, 0, -.012); p.position.set(sx * .17, 0, .018);
    const gl = new T.Mesh(new T.BoxGeometry(.22, .01, .004), new T.MeshBasicMaterial({color: 0x9a7a4a})); for (let k = 0; k < 7; k++) { const l = gl.clone(); l.scale.x = k === 6 ? .55 : k === 0 ? .7 : 1; l.position.set(sx * (.17 - (k === 6 ? .045 : 0)), .16 - k * .05, .037); h.add(l); } h.add(c, p); BOOK.add(h); HALF.push({h, sx}); });
  { const rb = new T.Mesh(new T.BoxGeometry(.035, .3, .006), new T.MeshStandardMaterial({color: 0xc0392b, roughness: .6})); rb.position.set(.02, -.32, .04); BOOK.add(rb); }
  const SPK = new T.BufferGeometry(), SPN = 26, spP = new Float32Array(SPN * 3), spS = []; for (let k = 0; k < SPN; k++) spS.push({x: (Math.random() - .5) * .5, z: (Math.random() - .5) * .3, v: .25 + Math.random() * .35, o: Math.random()});
  SPK.setAttribute('position', new T.BufferAttribute(spP, 3)); const spM = new T.PointsMaterial({color: 0xffc45a, size: .05, transparent: true, opacity: 0, depthWrite: false}), SPR = new T.Points(SPK, spM);
  const RUNE = new T.Mesh(new T.TorusGeometry(.4, .012, 6, 64), new T.MeshBasicMaterial({color: 0xe0aa3e, transparent: true, opacity: 0})), RUNE2 = new T.Mesh(new T.TorusGeometry(.33, .006, 6, 6), RUNE.material);
  RUNE.position.set(0, .02, -.08); RUNE2.position.set(0, .02, -.07); const BL = new T.PointLight(0xfff0d0, 0, 4); BL.position.set(0, .05, .35);
  const BKG = new T.Group(); BKG.add(BOOK, SPR, RUNE, RUNE2, BL); BKG.position.set(.8, 2.5, .12); BKG.scale.setScalar(0); W.add(BKG);
  // 걷는 길: 받침 위로 돌판이 발밑을 지나 뒤로 흘러간다(받침 가장자리에서 흐려짐)
  const ROAD = new T.Group(), RT = []; W.add(ROAD);
  for (let k = 0; k < 8; k++) { const m = new T.Mesh(new T.BoxGeometry(.46, .03, .2), new T.MeshStandardMaterial({color: LT ? 0xc3cad8 : 0x3a3f52, roughness: .85, transparent: true, opacity: 0})); ROAD.add(m); RT.push({m, k, x: 0}); }
  for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.ConeGeometry(.035, .12, 5), new T.MeshStandardMaterial({color: k % 2 ? 0x5fae6e : 0x8fc98a, roughness: .8, transparent: true, opacity: 0})); ROAD.add(m); RT.push({m, k: k * 1.37 + .4, x: (k % 2 ? 1 : -1) * (.42 + (k % 3) * .08)}); }
  // 지식: 고른 영화와 책의 표지가 주위를 돈다
  const orb = [], TL = new T.TextureLoader();
  [0xffd9a8, 0xff9a3d, 0xb6f5d6, 0x9fb6ff].forEach((col, k) => { const m = new T.Mesh(new T.BoxGeometry(.32, .46, .03), new T.MeshStandardMaterial({color: col, roughness: .5, emissive: col, emissiveIntensity: .25})); m.scale.setScalar(0); scene.add(m); orb.push({m, k, p: 0, src: ''}); });
  let orbN = 0;
  const film = d => { if (!d.src) return; const had = orb.find(o => o.src === d.src); if (had) { had.p = 1; return; } const o = orb[orbN++ % orb.length]; o.src = d.src;
    TL.load(d.src, tx => { tx.colorSpace = T.SRGBColorSpace; const M = o.m.material; M.map = tx; M.emissiveMap = tx; M.color.set(0xffffff); M.emissive.set(0xffffff); M.emissiveIntensity = .6; M.needsUpdate = true; o.p = 1; }); };
  // 고른 것마다 다른 반응: 역량은 몸의 그 부분, 게임은 주위 빛의 색, 영화와 책은 도는 표지
  const FL = [[0, 1], [5, 7, 8], [2], [3, 4], [6]]; let pc = null, pcP = 0;
  const onPick = d => { if (!d) return; if (d.sec === 'skills') (FL[d.i] || []).forEach(j => { if (parts[j]) parts[j].fl = 1; }); else if (d.sec === 'play' && d.color) { pc = new T.Color(d.color); pcP = 1; } else if (d.sec === 'media') film(d); };
  let mk = 0, hit = 0; addEventListener('pf:make', () => { mk = 1; });
  addEventListener('pf:hit', e => { const d = e.detail; hit = 1; if (d.sec === 'skills') (FL[d.i] || []).forEach(j => { if (parts[j]) parts[j].fl = 1; }); });
  addEventListener('pf:pick', e => onPick(e.detail)); [...document.querySelectorAll('#media .cv img')].slice(0, 4).forEach(im => film({src: im.getAttribute('src')})); orb.forEach(o => o.p = 0);
  if (window.__pk) ['play', 'media'].forEach(k => onPick(window.__pk[k]));
  const LINE = new T.Color(0xbcd2ff), HOT = new T.Color(0xffffff);
  const SEC = ['skills', 'career', 'play', 'media'].map(i => document.getElementById(i)), P = [0, 0, 0, 0], PS = [0, 0, 0, 0];
  const RIM = [0x3d6bff, 0x4fd2ff, 0xa9b0c4, 0x34d28c, 0xff9a3d].map(c => new T.Color(c));
  const IT = document.documentElement.classList.contains('itm') || (new URLSearchParams(location.search).get('l') !== 'shelf' && innerWidth > 1100); const gAt = [0, 0, 0, 0]; let spin = 0, w = 0, h = 0, last = 0, pop = 0, popAt = 0, gonePrev = 0, tick = 0;
  const size = () => { const a = cv.clientWidth, b = cv.clientHeight; if (!a || !b) return false; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); const tv = Math.tan(cam.fov * Math.PI / 360), d = Math.max(2.5 / 2 / (tv * cam.aspect), 3.5 / 2 / tv); cam.position.set(0, 1.7, d); cam.lookAt(0, 1.42, 0); } return true; };
  function read() { let gone = 0; SEC.forEach((s, i) => { if (!s) return; const its = s.querySelectorAll('.it'); let u = 0; its.forEach(x => { if (x.classList.contains('used')) u++; }); const g = s.classList.contains('gone') && !s.dataset.ih; if (g) gone++; P[i] = g ? 1 : 0; });
    if (gone > gonePrev) popAt = performance.now() + 1450; gonePrev = gone;
    const now = performance.now(), ord = [0, 0, 0, 0]; SEC.forEach((s, i) => { const g = s && s.classList.contains('gone') && !s.dataset.ih; if (g && !gAt[i]) gAt[i] = now + (IT ? 1250 : 1600); if (!g) gAt[i] = 0; });
    gear.forEach(q => { const i = q.s, k = ord[i]++; q.t = gAt[i] && now > gAt[i] + k * 200 ? 1 : 0; }); }
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
    if (!(tick++ % 2)) read(); if (popAt && ms > popAt) { pop = 1; popAt = 0; }
    for (let i = 0; i < 4; i++) { if (i && PS[i - 1] < .999 && P[i - 1] >= 1) break; PS[i] += (P[i] - PS[i]) * Math.min(1, dt * (P[i] >= 1 && popAt ? 0 : P[i] >= 1 ? 2 : 3.6)); if (Math.abs(P[i] - PS[i]) < .003) PS[i] = P[i]; }
    if (!size()) return;
    const [s0, s1, s2, s3] = PS, n = parts.length, RC = document.documentElement.classList, end = RC.contains('end') && !RC.contains('mk') && s3 >= .999;
    // 진화 단계(구역이 다 들어온 정도): g1 얼굴과 머리, g2 옷, g3 장비 색, g4 머리 위 고리와 떠오름
    const gg = x => ease(cl((x - .7) / .3)), g1 = gg(s0), g2 = gg(s1), g3 = gg(s2), g4 = gg(s3), rd = cl(s0 / .7);
    parts.forEach(p => { const face = p.k ? p.k === 'face' : p.i >= 6, skin = p.k ? p.k === 'skin' : p.i === 5, k = face ? g1 : skin ? g1 : g2;
      p.g.visible = !figOn; p.m.visible = !p.off && (!face || g1 > 0); p.m.material.opacity = 1; p.m.material.color.copy(GREY).lerp(p.col, k); p.g.scale.setScalar((face ? g1 : 1) + p.fl * .06);
      p.e.material.opacity = Math.max(p.fl, face ? 0 : (.12 + .5 * rd) * (1 - g2 * .85)); if (p.fl > 0) p.fl = Math.max(0, p.fl - dt * 1.3); p.e.material.color.copy(LINE).lerp(HOT, p.fl);
      if (!p.k && p.i >= 7) { p.m.material.emissive.copy(pc || RIM[3]).multiplyScalar(g3 * .9); } else p.m.material.emissive.setScalar(p.fl * .45); });
    halo.scale.setScalar(g4 * (1 - SV.bk)); halo.material.opacity = g4 * .9 * (1 - SV.bk); halo.position.y = 2.78 + Math.sin(t * 2) * .03; halo.rotation.z = t * .6;
    if (figOn) { const now = performance.now(); let tg = 0; gAt.forEach(a => { if (a && now > a) tg++; });
      if (tg !== figCur) { figPrev = figCur; figCur = tg; figSw = figPrev < 0 ? 1 : 0; if (figPrev >= 0) hit = 1; }
      figSw = Math.min(1, figSw + dt * 3.2);
      FIG.forEach((o, i) => { const old = i === figPrev && figSw < .5, now_ = i === figCur && (figSw >= .5 || figPrev < 0); o.visible = old || now_;
        if (old) o.scale.setScalar(1 - ease(figSw * 2) * .9); else if (now_) { const x = figPrev < 0 ? 1 : cl((figSw - .5) * 2); o.scale.setScalar(.1 + ease(x) * .9 + Math.sin(x * Math.PI) * .14); } });
      // 이야기 단계: 작업대(1), 배낭 메고 걷기(2, 3), 게임 팩 장비(3), 주문서(4)
      const fc = figCur; if (fc >= 1 && !DESK) mkDesk(); if (fc >= 2 && !BPK) mkPack(); if (fc >= 3 && !PCK) mkPck();
      if (fc !== SV.pf) { if (fc >= 2 && SV.pf < 2) SV.sp = 0; SV.pf = fc; } if (fc < 2) SV.sp = 1; else if (SV.sp < 1) SV.sp = Math.min(1, SV.sp + dt / 1.3);
      const ap = (k, tg, r) => { SV[k] += (tg - SV[k]) * Math.min(1, dt * r); if (Math.abs(tg - SV[k]) < .002) SV[k] = tg; };
      ap('dk', fc === 1 ? 1 : 0, 3); ap('fw', fc >= 1 && fc <= 3 ? 1 : 0, 2.4); ap('wk', (fc === 2 || fc === 3) && SV.sp >= 1 ? 1 : 0, 2.5); ap('pk', fc >= 3 ? 1 : 0, 2.2); ap('bk', fc >= 4 ? 1 : 0, 1.8);
      SV.bp = fc >= 2 ? (SV.sp < 1 ? Math.max(SV.bp, ease(cl(SV.sp * 1.5 - .1))) : SV.bp + (1 - SV.bp) * Math.min(1, dt * 3)) : Math.max(0, SV.bp - dt * 2.5);
      if (DESK) { const e = ease(SV.dk); DESK.visible = SV.dk > .01; DESK.scale.setScalar(Math.max(.001, e)); DESK.position.y = (1 - e) * .6; DESK.userData.glow.intensity = e * (.45 + Math.sin(t * 3) * .08); }
      TYP.forEach(h => { h.m.position.y = h.y + (SV.dk > .9 ? Math.max(0, Math.sin(t * 15 + h.k * Math.PI)) * .028 : 0); });
      if (BPK) { const e = SV.bp; BPK.visible = e > .01; BPK.scale.setScalar(Math.max(.001, e)); BPK.position.y = (1 - e) * .9; }
      FIG.forEach(o => { if (o && o.userData.bag) o.userData.bag.visible = !(BPK && SV.bp > .3); });
      if (PCK) { const e = ease(SV.pk), f = 1 - e, P = PCK.children[0]; if (SV.pk > .97 && !SV.kl) { SV.kf = 1; SV.kl = 1; } if (SV.pk < .5) SV.kl = 0;
        PCK.visible = SV.pk > .01; PCK.scale.setScalar(Math.max(.001, e) * (1 + Math.sin(SV.kf * Math.PI) * .3)); PCK.position.set(.47 - 1.3 * f, .86 + 1.1 * f + Math.sin(f * Math.PI) * .3, .04 + .7 * f); PCK.rotation.y = f * 5;
        P.userData.fl.intensity = SV.kf * 5 + e * (.6 + Math.sin(t * 4) * .3); SV.kf = Math.max(0, SV.kf - dt * 1.3); }
      SV.ph += dt * 7 * SV.wk; const sw = Math.sin(SV.ph) * .42 * SV.wk;
      RIG.forEach((r, i) => r && r.forEach((pv, k) => { pv.rotation.x = i === figCur ? (k ? -sw : sw) : 0; }));
      FIG.forEach((o, i) => { if (o) o.position.y = i === figCur ? Math.abs(Math.sin(SV.ph)) * .045 * SV.wk : 0; });
      RT.forEach(r => { const L = 2.1, z = (((r.k * .3 - SV.ph * .19) % L) + L) % L - L / 2; r.m.visible = SV.wk > .01; r.m.position.set(r.x, r.x ? .06 : .016, z); r.m.material.opacity = SV.wk * Math.max(0, 1 - Math.pow(Math.abs(z) / .98, 4)); }); }
    gear.forEach((q, k) => { q.m.visible = !figOn; const pv = q.v; q.v += (q.t - q.v) * Math.min(1, dt * 3.4); if (Math.abs(q.t - q.v) < .004) q.v = q.t; if (pv < .9 && q.v >= .9 && q.t === 1) q.snap = 1; q.snap = Math.max(0, q.snap - dt * 2.2);
      const e = ease(q.v), f = 1 - e; q.m.position.set(q.pos.x - 1.5 * f, q.pos.y + .6 * f + Math.sin(f * Math.PI) * .5, q.pos.z + 1.3 * f); q.m.rotation.set(q.rot[0] + f * 4, q.rot[1] + f * 6, q.rot[2]);
      q.m.scale.setScalar(Math.min(1, q.v * 2.4) * (1 + Math.sin(q.snap * Math.PI) * .4)); q.m.material.color.copy(GREY).lerp(q.col, IT ? 1 : g3); q.m.material.emissive.copy(q.col).multiplyScalar(g3 * .25).addScalar(q.snap * .8); });
    const st = PS.filter(x => x >= .999).length; const tint = st === 2 && pc; rim.color.lerp(tint ? pc : RIM[st], Math.min(1, dt * 3)); rim.intensity = 14 + s3 * 60 + pop * 120 + (tint ? 40 + pcP * 110 : 0); under.color.lerp(tint ? pc : RIM[4], Math.min(1, dt * 3)); under.intensity = s3 * 9 + (tint ? 9 + pcP * 14 : 0); pcP = Math.max(0, pcP - dt * 1.4);
    ring.material.opacity = .15 + s3 * .7 + (tint ? .5 : 0); ring.material.color.copy(rim.color); ring.scale.setScalar(1 + Math.sin(pop * Math.PI) * .25);
    orb.forEach(o => { const a = ease(cl(s3 * 5 - o.k)); o.m.scale.setScalar(a * (1 + Math.sin(o.p * Math.PI) * .45)); o.p = Math.max(0, o.p - dt * 1.6); const ang = t * .7 + o.k * Math.PI / 2; o.m.position.set(Math.cos(ang) * 1.25, 1.5 + Math.sin(t * 1.2 + o.k) * .25 + (o.k - 1.5) * .28, Math.sin(ang) * 1.25); o.m.rotation.set(0, Math.sin(t * .7 + o.k) * .55, Math.sin(t * .9 + o.k * 2) * .08); });
    pop = Math.max(0, pop - dt * .9);
    spin += ((end ? 1 : 0) - spin) * Math.min(1, dt * 2); mk = Math.max(0, mk - dt * 1.5); const up = Math.sin(mk * Math.PI);
    parts[3].g.rotation.z = .16 - up * 2.5; parts[4].g.rotation.z = -.16 + up * 2.5; parts[3].g.position.y = parts[4].g.position.y = 1.42 + up * .42;
    const sway = Math.sin(t * .45) * .55 * (1 - up) + spin * Math.sin(t * .5) * .5 - (RC.contains('mk') ? .45 : 0);
    W.rotation.y = sway * (1 - SV.fw) + (FACE + Math.sin(t * .4) * .05) * SV.fw + (SV.sp < 1 ? ease(SV.sp) * Math.PI * 2 : 0); W.position.x = .32 * ease(SV.dk) - .3 * ease(SV.bk) * (1 - spin);
    { const bk = ease(SV.bk), op = ease(cl(SV.bk * 1.6 - .5)); BKG.visible = SV.bk > .01; BKG.scale.setScalar(Math.max(.001, bk)); BKG.position.y = 2.5 - .3 * spin - (1 - bk) * .5 + Math.sin(t * 1.6) * .03; BOOK.rotation.x = .3;
      HALF.forEach(({h, sx}) => { h.rotation.y = -sx * ((Math.PI / 2) * (1 - op) + .22 * op); });
      spS.forEach((q, k) => { const y = (t * q.v + q.o) % 1; spP[k * 3] = q.x * (1 + y); spP[k * 3 + 1] = .02 + y * .75; spP[k * 3 + 2] = q.z + .1; }); SPK.attributes.position.needsUpdate = true;
      spM.opacity = op * .9; RUNE.rotation.z = t * .8; RUNE2.rotation.z = -t * 1.3; RUNE.material.opacity = op * .75; RUNE.scale.setScalar(.6 + op * .4); RUNE2.scale.setScalar(.6 + op * .4);
      BL.intensity = op * (1 + up * 8); PAGE.emissiveIntensity = .2 + op * .35 + up * 1.4; }
    W.position.y = Math.sin(t * 1.3) * .025 + g4 * .1 + up * .22;
    W.scale.setScalar((.6 + .1 * (ease(s0) + ease(s1) + ease(s2) + ease(s3))) * (1 + Math.sin(pop * Math.PI) * .05)); rim.intensity += up * 160 + hit * 70; hit = Math.max(0, hit - dt * 1.6);
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
