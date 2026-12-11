// lab/home 오른쪽: 회색 기본 캐릭터가 구역이 하나씩 들어올 때마다 진화해 "주형락"이 된다.
// 주요 역량 = 얼굴과 머리, 개인 이력 = 옷과 장비, 플레이 스토리 = 색과 게임 팩, 영화와 책 = 도는 표지와 머리 위 고리. 끝나면 프로젝트를 하나씩 만들어 낸다.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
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
    const g = new T.Group(); it.parts.forEach(p => { const c = p.g.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.traverse(o => { o.visible = true; });
      if (p.gm) { const gi = p.g.children.indexOf(p.gm); if (gi >= 0 && c.children[gi]) c.children[gi].visible = false; } // 장착용 복제(왼쪽에 보이는 물건)는 겹치므로 뺀다
      c.userData.s = p.s; g.add(c); }); g.updateMatrixWorld(true); return {g, it}; };
  const box = o => new T.Box3().setFromObject(o), LT = document.documentElement.classList.contains('lt'), HZ = .73, HY = .78, FACE = -.62, F4 = -.42; // 사선(형락 님 12/11 "캐릭터 사선으로 해서 잘 보이게"): 글 쪽(왼쪽)을 비스듬히 보며 앞과 오른쪽 옆이 함께 보임, 마지막은 조금 더 정면
  const SV = {dk: 0, bp: 0, pk: 0, bk: 0, wk: 0, fw: 0, f4: 0, sp: 1, ph: 0, pf: 0, kf: 0}; let DESK = null, BPK = null, PCK = null;
  // 1 작업대(역량 게임 아이템은 이미 몸에 붙어 있으니 책상 복제에서는 숨긴다): 키보드 윗면이 손 높이, 다리 밑이 바닥에 오게 줄여 캐릭터 앞에 놓고, 모니터만 화면 쪽으로 살짝 돌린다
  const mkDesk = () => { const r = grab('skills'); if (!r) return; const g = r.g, ki = r.it.parts.findIndex(p => p.s === 2), mi = r.it.parts.findIndex(p => p.s === 1);
    const all = box(g), kb = box(g.children[ki]), kc = kb.getCenter(new T.Vector3()), s = (HY - .02) / (kb.max.y - all.min.y), mon = g.children[mi];
    const tl = r.it.parts.map((p, i) => p.s === 2 ? i : -1).filter(i => i >= 0); if (tl[3] != null) g.children[tl[3]].visible = false; // 서랍장은 작게 보면 검은 덩어리라 뺀다
    if (mon) { const c = box(mon).getCenter(new T.Vector3()), d = -.75; mon.rotation.y = d; mon.position.copy(c).sub(c.clone().applyAxisAngle(new T.Vector3(0, 1, 0), d)); }
    const IN = new T.Group(); IN.add(g); IN.rotation.y = Math.PI; IN.scale.setScalar(s); IN.position.set(kc.x * s, -all.min.y * s, kc.z * s - .3);
    const glow = new T.PointLight(0x9fd0ff, 0, 4); glow.position.set(0, 1.25, -.1); DESK = new T.Group(); DESK.add(IN, glow); DESK.userData.glow = glow; r.it.parts.forEach((p, i) => { if (p.gk && g.children[i]) g.children[i].visible = false; }); DESK.position.z = HZ + .3; DESK.scale.setScalar(.001); W.add(DESK); };
  // 2 배낭: 본체 폭을 등 폭에 맞춰 등 뒤에 메고(앞주머니가 바깥), 생성기 모델의 기본 가방은 숨긴다
  const mkPack = () => { const r = grab('career'); if (!r) return; const g = r.g; r.it.parts.forEach((p, i) => { if (p.card > 0 && g.children[i]) g.children[i].visible = false; }); // 두루마리, 학사모, 군번줄은 따로 장착
    const body = g.children[0].children[0], bb = box(body), bc = bb.getCenter(new T.Vector3()), s = .54 / (bb.max.x - bb.min.x);
    const IN = new T.Group(); IN.add(g); IN.rotation.y = Math.PI; IN.scale.setScalar(s); IN.position.set(bc.x * s, 1.12 - bc.y * s, -.27 + bb.min.z * s); BPK = new T.Group(); BPK.add(IN); BPK.scale.setScalar(.001); W.add(BPK); };
  // 3 게임 팩: 허리 오른쪽(화면 쪽)에 차는 장비
  const mkPck = () => { const r = grab('play'); if (!r) return; const g = r.g, bb = box(g), bc = bb.getCenter(new T.Vector3()), s = .3 / (bb.max.y - bb.min.y);
    const IN = new T.Group(); IN.add(g); IN.scale.setScalar(s); IN.position.set(-bc.x * s, -bc.y * s, -bc.z * s); const P = new T.Group(); P.add(IN); P.rotation.set(0, Math.PI / 2, -.12);
    const fl = new T.PointLight(0x7fd0ff, 0, 3); fl.position.set(.3, 0, 0); P.add(fl); P.userData.fl = fl; PCK = new T.Group(); PCK.add(P); PCK.position.set(.47, .86, .04); PCK.scale.setScalar(.001); W.add(PCK); };
  // 4 주문서: 든 손 위로 책이 떠올라 펼쳐지고, 아래에 금색 고리가 돌며 빛 알갱이가 오른다
  window.pfChar = {SV, fig: () => figCur, dbg: () => ({GEAR, W, FIG, figCur, hand})};
  const BOOK = new T.Group(), HALF = [], PAGE = new T.MeshStandardMaterial({color: 0xf6ead0, roughness: .7, emissive: 0xffd9a0, emissiveIntensity: .3}), COV = new T.MeshStandardMaterial({color: 0x2c3e8f, roughness: .45, metalness: .2});
  [-1, 1].forEach(sx => { const h = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.36, .48, .025), COV), p = new T.Mesh(new T.BoxGeometry(.33, .45, .035), PAGE); c.position.set(sx * .18, 0, -.012); p.position.set(sx * .17, 0, .018);
    const gl = new T.Mesh(new T.BoxGeometry(.22, .01, .004), new T.MeshBasicMaterial({color: 0x9a7a4a})); for (let k = 0; k < 7; k++) { const l = gl.clone(); l.scale.x = k === 6 ? .55 : k === 0 ? .7 : 1; l.position.set(sx * (.17 - (k === 6 ? .045 : 0)), .16 - k * .05, .037); h.add(l); } h.add(c, p); BOOK.add(h); HALF.push({h, sx}); });
  { const rb = new T.Mesh(new T.BoxGeometry(.035, .3, .006), new T.MeshStandardMaterial({color: 0xc0392b, roughness: .6})); rb.position.set(.02, -.32, .04); BOOK.add(rb); }
  const SPK = new T.BufferGeometry(), SPN = 26, spP = new Float32Array(SPN * 3), spS = []; for (let k = 0; k < SPN; k++) spS.push({x: (Math.random() - .5) * .5, z: (Math.random() - .5) * .3, v: .25 + Math.random() * .35, o: Math.random()});
  SPK.setAttribute('position', new T.BufferAttribute(spP, 3)); const spM = new T.PointsMaterial({color: 0xffc45a, size: .05, transparent: true, opacity: 0, depthWrite: false}), SPR = new T.Points(SPK, spM);
  const RUNE = new T.Mesh(new T.TorusGeometry(.4, .012, 6, 64), new T.MeshBasicMaterial({color: 0xe0aa3e, transparent: true, opacity: 0})), RUNE2 = new T.Mesh(new T.TorusGeometry(.33, .006, 6, 6), RUNE.material);
  RUNE.position.set(0, .02, -.08); RUNE2.position.set(0, .02, -.07); const BL = new T.PointLight(0xfff0d0, 0, 4); BL.position.set(0, .05, .35);
  const BKG = new T.Group(); BKG.add(BOOK, SPR, RUNE, RUNE2, BL); BKG.position.set(.8, 2.5, .12); BKG.scale.setScalar(0); W.add(BKG);
  // 책(형락 님 12/11 "책은 책대로"): 책 표지가 책 한 권이 되어 날아와 몸에 스며들면 금빛 고리가 번지고, 마지막 주문서의 쪽이 그만큼 밝다
  const BR = new T.Mesh(new T.RingGeometry(.78, 1, 40), new T.MeshBasicMaterial({color: 0xffc45a, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide})); BR.visible = false; scene.add(BR); let bkN = 0, bkF = 0;
  const booksIn = () => { const its = window.pfItem && window.pfItem.dbg && window.pfItem.dbg(), it = its && its.find(x => x.sec && x.sec.id === 'media'); return it ? it.parts.filter(p => p.cv === 1 && p.so && p.eq).length : 0; };
  // ───── 장착(형락 님 12/11 "역량 같은 물건이 유명 게임 아이템, 무기로 변해 나에게 장착, 최종적으로 다 장착한 내가 된다. 영화는 영화 물건과 배경")
  // 주요 역량 다섯: 작업대 위 물건이 차례로 빛을 모았다가 번쩍이며 게임 아이템이 되어 몸의 자기 자리로 날아가 붙는다.
  // 등불(학습 설계) → 패러세일(등 위), 게임패드(게이머의 시선) → 빨간 하트 영혼(가슴 앞), 말풍선(피드백 수용) → 스무 면 주사위(허리를 돈다),
  // 깃발(리더십) → 서리 도끼(등에 비스듬히), 프리즘(재해석) → 두 색 문 장치(파란 문으로 들어가 주황 문에서 나와 왼손에).
  // 플레이 스토리: 게임 팩이 허리에 붙은 뒤 만화풍 외곽선 총(오른 허벅지)과 작은 행성(머리 위를 돈다)이 팩에서 튀어나온다.
  // 모양은 공식 디자인을 베끼지 않고 한눈에 알아볼 특징만 살렸다, 로고 없음(src/gear_build.py → items/gear.glb, film.glb)
  const back = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const GEAR = [], GK = {}, gv = new T.Vector3(), gv2 = new T.Vector3(), sp = new T.Vector3(), ge = new T.Euler(), qa = new T.Quaternion(), qb = new T.Quaternion(), qw = new T.Quaternion(), XA = new T.Vector3(1, 0, 0);
  // 구역마다 제 것만(형락 님 12/11 13:48 "게임은 게임대로 영화는 영화대로 책은 책대로 역량은 역량대로"):
  // 역량 = 작업대 물건(item.js 가 만든 것을 복제, sec skills), 게임 = 인생 게임 표지마다 그 게임 아이템(sec play, gear.glb), 게임 구역 끝 = 게임 팩에서 모두 아는 대표 아이템
  const GD = [{k: 'lantern', sec: 'skills', st: 1, card: 0, sz: .62, c: 0xffd27a}, {k: 'pad', sec: 'skills', st: 1, card: 1, sz: .46, c: 0x4fd2ff}, {k: 'bubble', sec: 'skills', st: 1, card: 2, sz: .62, c: 0xffffff, mir: 1},
    {k: 'flag', sec: 'skills', st: 1, card: 3, sz: 1.75, c: 0xe5502a}, {k: 'prism', sec: 'skills', st: 1, card: 4, sz: .95, c: 0x9fd8ff},
    // 개인 이력(형락 님 12/11 14:09 왼쪽 항목이 그 물건으로): 펄어비스 = 배낭(등, BPK), 디벨로켓 = 두루마리(배낭 위), 한양대 = 학사모(머리), 해병대 = 군번줄(가슴)
    {k: 'scroll', sec: 'career', st: 2, card: 1, sz: .7, c: 0xf3ead2}, {k: 'cap', sec: 'career', st: 2, card: 2, sz: 1.1, c: 0x8fa0ff}, {k: 'tags', sec: 'career', st: 2, card: 3, sz: .34, c: 0xd5dae3},
    {k: 'tri', sec: 'play', st: 3, card: 0, sz: 1.3, c: 0xffd27a, glb: 1}, {k: 'soul', sec: 'play', st: 3, card: 1, sz: .26, c: 0xff3a52, glb: 1}, {k: 'axe', sec: 'play', st: 3, card: 2, sz: 1.55, c: 0x8fdcff, glb: 1},
    {k: 'd20', sec: 'play', st: 3, card: 3, sz: .27, c: 0xe0b04a, glb: 1}, {k: 'bot', sec: 'play', st: 3, card: 4, sz: .64, c: 0xffb21f, glb: 1}, {k: 'star', sec: 'play', st: 3, card: 5, sz: .34, c: 0x7fe07a, glb: 1},
    {k: 'pickaxe', st: 3, d: .5, sz: .95, c: 0x5fe3dc, glb: 1}, {k: 'potion', st: 3, d: 1.15, sz: .3, c: 0xff2f5a, glb: 1}, {k: 'mushroom', st: 3, d: 1.8, sz: .4, c: 0xe8322f, eat: 1, glb: 1}];
  // 버섯을 먹으면 깜빡이며 커졌다가 조금 큰 채로 남는다(PU.f 를 몸 크기에 곱함), 물약이 붙으면 초록 회복 빛 알갱이가 몸을 감아 오른다
  const PU = {t0: 0, f: 1}, HEAL = {t: 0}, HG = new T.BufferGeometry(), HN = 30, hP = new Float32Array(HN * 3), hS = [];
  for (let k = 0; k < HN; k++) hS.push({a: Math.random() * 6.28, r: .38 + Math.random() * .4, o: Math.random(), v: .7 + Math.random() * .6});
  HG.setAttribute('position', new T.BufferAttribute(hP, 3)); const HM = new T.PointsMaterial({color: 0x2fd27a, size: .1, transparent: true, opacity: 0, depthWrite: false}), HPTS = new T.Points(HG, HM); HPTS.visible = false; W.add(HPTS);
  const ringMat = c => new T.MeshBasicMaterial({color: c, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide});
  const fit1 = (n, sz) => { const IN = n.clone(true); IN.position.set(0, 0, 0); IN.rotation.set(0, 0, 0); IN.scale.setScalar(1); IN.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(IN), c = bb.getCenter(new T.Vector3()), v = bb.getSize(new T.Vector3()), s = sz / Math.max(v.x, v.y, v.z); IN.scale.setScalar(s); IN.position.copy(c).multiplyScalar(-s); return IN; };
  const mkGear = (d, n) => { const IN = fit1(n, d.sz); IN.visible = true; if (d.mir) IN.scale.x *= -1;
    const O = new T.Group(); O.add(IN); O.visible = false; W.add(O); const R = new T.Mesh(new T.RingGeometry(.78, 1, 40), ringMat(d.c)); R.visible = false; scene.add(R);
    const o = Object.assign({O, IN, R, e: 0, pe: 0, t0: 0, snap: 0}, d); GEAR.push(o); GK[d.k] = o; };
  if (new URLSearchParams(location.search).get('fig') !== '0') new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('items/gear.glb', g => { g.scene.updateMatrixWorld(true);
    GD.forEach(d => { const n = d.glb && g.scene.getObjectByName(d.k); if (n) mkGear(d, n); });
  });
  // 몸의 자리(캐릭터 기준 좌표, 앞이 +z). 손은 지금 모습 모델의 손 위치를 그대로 읽는다
  const hand = (nm, out) => { const o = FIG[figCur]; if (!o || !o.visible) return null; const h = o.userData[nm] || (o.userData[nm] = o.getObjectByName(nm)); if (!h) return null; new T.Box3().setFromObject(h).getCenter(out); return W.worldToLocal(out); };
  const SLOT = {
    tri: t => { gv.set(0, 2.56, -.3); ge.set(.55, -W.rotation.y, 0, 'YXZ'); }, // 늘 화면 쪽을 보며 머리 뒤 위에 펼쳐 둔다
    soul: t => { gv.set(0, 1.36, .5 + Math.sin(t * 2) * .015); ge.set(0, -W.rotation.y + Math.sin(t * 1.3) * .25, 0, 'YXZ'); },
    d20: t => { const a = t * 1.05; gv.set(Math.cos(a) * .86, 1.02 + Math.sin(t * 2.2) * .06, Math.sin(a) * .86); ge.set(t * 1.4, t * .9, 0, 'XYZ'); },
    axe: t => { gv.set(.36, 1.42, -.58); ge.set(0, .45, -.45, 'ZXY'); }, // 날이 오른쪽 어깨 위, 머리 옆으로 나와 옆에서도 앞에서도 보이게
    // 역량 물건: 등불은 오른 허리에 매달려 흔들림, 게임패드는 손(서 있을 때 오른손, 마지막에는 책을 든 오른손 대신 왼손), 말풍선은 머리 왼쪽 위(꼬리가 머리 쪽),
    // 깃발은 등에 꽂혀 천이 늘 화면 오른쪽으로 날림, 프리즘은 가슴 왼쪽 앞에서 돌며 빛을 가름
    lantern: t => { gv.set(.46, .98, -.16); ge.set(0, -W.rotation.y * .3, Math.sin(t * 2.1) * .14, 'YXZ'); },
    pad: (t, fc) => { if (fc >= 2 && hand(fc >= 4 ? 'handL' : 'handR', gv)) { gv.z += .1; gv.y += .03; ge.set(-.85, -W.rotation.y * .5, 0, 'YXZ'); } else { gv.set(.66, 1.22 + Math.sin(t * 2) * .04, .3); ge.set(-.45, -W.rotation.y, 0, 'YXZ'); } },
    bubble: t => { gv.set(-.64, 2.28 + Math.sin(t * 1.5) * .05, .42); ge.set(0, -W.rotation.y, 0, 'YXZ'); },
    flag: t => { gv.set(.12, 1.86, -.76); ge.set(0, Math.PI - W.rotation.y, Math.sin(t * 1.2) * .05, 'YXZ'); },
    prism: t => { gv.set(-.68, 1.48 + Math.sin(t * 1.7) * .05, .4); ge.set(.2, t * .6, 0, 'XYZ'); },
    bot: t => { const r = RIG[figCur], a = r && r[1] && figCur < 4 ? r[1].rotation.x : 0; gv.set(.26, -.26, .08).applyAxisAngle(XA, a).add(gv2.set(.19, .76, 0)); ge.set(a, Math.PI / 4, -Math.PI / 2 + .35, 'XYZ'); }, // 총구는 아래, 옆면이 비스듬히 앞을 보게
    pickaxe: t => { gv.set(.38, 1.3, -.6); ge.set(0, .785, -.75, 'ZXY'); }, // 등 오른쪽에서 비스듬히(45도) 나와 옆모습에서는 도끼와 엇갈리고 앞모습에서는 팔 아래로 보이게
    potion: t => { gv.set(-.3, .96, .32); ge.set(0, .4, Math.sin(t * 3.1) * .12 * (SV.wk + .3), 'XYZ'); }, // 허리 앞 왼쪽(오른 허리는 등불)
    mushroom: t => { gv.set(0, 2.05, .35); ge.set(0, t * 3, 0, 'XYZ'); },
    star: t => { const a = -t * .55; gv.set(Math.cos(a) * .74, 3.05 + Math.sin(t * 1.4) * .05, Math.sin(a) * .74); ge.set(.25, t * .9, 0, 'XYZ'); }, // 학사모 위를 돈다
    scroll: t => { gv.set(0, 1.66, -.44); ge.set(0, 0, 0, 'XYZ'); }, // 배낭 윗덮개 위에 가로로
    cap: t => { gv.set(0, (figCur === 1 ? 2.38 : 2.63) + .1, -.04); ge.set(-.1, .35, 0, 'XYZ'); }, // 머리 위(앉아 타자 칠 때는 머리가 .25 내려감)
    tags: t => { gv.set(-.22, 1.36, .45); ge.set(.08, -W.rotation.y * .3, Math.sin(t * 1.7) * .06, 'YXZ'); }}; // 가슴 앞, 하트 영혼 왼쪽
  // 바뀌기 전 물건의 자리: 작업대 위 그 물건, 또는 허리의 게임 팩. 없으면 캐릭터 앞
  // 역량 아이템은 왼쪽 작업대에서 글 뒤로 날아와 이 자리(ENT, 캐릭터 앞 위)로 들어온다(item.js 가 pfChar.entry() 화면 위치로 날림)
  const ENT = new T.Vector3(0, 1.8, .8), entry = () => { const r = cv.getBoundingClientRect(); if (!r.width) return null; W.updateMatrixWorld(true); const v = W.localToWorld(ENT.clone()).project(cam); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height}; };
  window.pfChar.entry = entry;
  const secP = id => { const its = window.pfItem && window.pfItem.dbg && window.pfItem.dbg(), it = its && its.find(x => x.sec && x.sec.id === id); return it ? it.parts.filter(p => p.gk) : []; };
  const src = (g, out) => { if (g.sec) return out.copy(ENT); if (g.st === 3 && PCK && PCK.visible) { PCK.getWorldPosition(out); return W.worldToLocal(out); } return out.set(g.st === 3 ? .5 : 0, g.st === 3 ? .9 : 1.5, .7); };
  const ringAt = (R, p, s, o) => { R.visible = o > .01; if (!R.visible) return; R.position.copy(p); W.localToWorld(R.position); R.quaternion.copy(cam.quaternion); R.scale.setScalar(Math.max(.001, s * W.scale.x)); R.material.opacity = o; };
  const gearTick = (t, dt, fc, now) => { W.updateMatrixWorld(true);
    const SP = {skills: secP('skills'), career: secP('career'), play: secP('play')};
    GD.forEach(d => { if (d.glb || GK[d.k]) return; const p = SP[d.sec].find(q => q.card === d.card); if (p && p.gm) mkGear(d, p.gm); }); // 역량 물건은 작업대의 것을 복제
    const fo = FIG[figCur]; if (fo && !fo.userData.np) { fo.userData.np = 1; fo.traverse(o => { if (/^(pad|pbtn|pdp)/.test(o.name)) o.visible = false; }); } // 모델 손의 패드 대신 장착한 게임패드
    GEAR.forEach(g => { const cp = g.sec && SP[g.sec].find(q => q.card === g.card), eq = !!(cp && cp.eq), want = g.sec ? eq || fc >= g.st + 1 : fc >= g.st, ready = g.sec ? true : SV.pk > .97 || fc > 3; g.pe = g.e;
      if (!want) { g.t0 = 0; g.e = g.sec ? 0 : Math.max(0, g.e - dt * 2.4); } else if (fc > g.st + 1 && !g.t0) { g.e = 1; g.t0 = 1; }
      else if (ready) { if (!g.t0) g.t0 = now + (g.sec ? 0 : g.d * 1000); if (now > g.t0) { if (g.sec && g.e < .45) { g.e = .45; g.fl = 1; } g.e = Math.min(1, g.e + dt / 1.55); } }
      const e = g.e, O = g.O; if (e <= .001 || (g.sec && e < .45)) { O.visible = false; g.R.visible = false; return; }
      SLOT[g.k](t, fc); qb.setFromEuler(ge); const slot = gv.clone(); src(g, sp);
      const show = Math.min(1.9, .55 / g.sz); let sc = 1;
      if (e < .3) { const k = e / .3; O.visible = false; ringAt(g.R, sp, .55 - k * .4, k * .85); }
      else if (e < .45) { const k = (e - .3) / .15; O.visible = true; O.position.copy(sp); O.position.y += k * .15; O.quaternion.setFromEuler(ge.set(0, t * 3, 0, 'XYZ')); sc = back(k) * show; ringAt(g.R, sp, .2 + k * .7, (1 - k) * .9); }
      else { const k = ease((e - .45) / .55); O.visible = true; g.R.visible = false; qa.setFromEuler(ge.set(0, t * 3, 0, 'XYZ')); O.quaternion.slerpQuaternions(qa, qb, k); sc = show + (1 - show) * k;
        O.position.lerpVectors(sp, slot, k); O.position.y += Math.sin(k * Math.PI) * .55; }
      if (g.fl > 0) { ringAt(g.R, sp, .25 + (1 - g.fl) * .8, g.fl * .9); g.fl = Math.max(0, g.fl - dt * 2.4); }
      if (g.pe < 1 && e >= 1) { if (g.eat) PU.t0 = now; if (g.k === 'potion') HEAL.t = 1; } if (g.eat && e >= 1) { O.visible = false; }
      if (g.pe < 1 && e >= 1) g.snap = 1; if (g.snap > 0) { ringAt(g.R, slot, .25 + (1 - g.snap) * .9, g.snap * .9); g.snap = Math.max(0, g.snap - dt * 2.2); } else if (e >= 1) g.R.visible = false;
      O.scale.setScalar(Math.max(.001, sc) * (1 + Math.sin(g.snap * Math.PI) * .3) * (g.k === 'soul' && e >= 1 ? 1 + Math.pow(Math.max(0, Math.sin(t * 4.2)), 6) * .16 : 1)); });
    const mu = GK.mushroom; if (mu && mu.e >= 1 && fc >= 3) { const k = (now - PU.t0) / 1100; PU.f = k < 1 ? (Math.floor(k * 9) % 2 ? 1.13 : .98) : 1.07; } else PU.f = 1;
    { const nb = booksIn(); if (nb > bkN) { bkF = 1; hit = 1; } bkN = nb; if (bkF > 0) { ringAt(BR, ENT, .2 + (1 - bkF) * 1.1, bkF * .9); bkF = Math.max(0, bkF - dt * 2); } else BR.visible = false; }
    HEAL.t = Math.max(0, HEAL.t - dt / 1.8); HM.opacity = Math.min(1, HEAL.t * 2.5) * .9; HPTS.visible = HEAL.t > 0;
    if (HEAL.t > 0) { const u = 1 - HEAL.t; hS.forEach((q, k) => { const y = (u * q.v + q.o) % 1; hP[k * 3] = Math.cos(q.a + u * 3) * q.r; hP[k * 3 + 1] = .15 + y * 2.4; hP[k * 3 + 2] = Math.sin(q.a + u * 3) * q.r; }); HG.attributes.position.needsUpdate = true; } };

  // ───── 영화: 고른 영화가 들어올 때마다 캐릭터 뒤 배경이 그 영화의 장면으로 바뀌고(둥근 필름 띠가 돌아 그 칸이 뒤로 온다) 영화 물건이 놓인다.
  // 스타워즈 = 우주와 빛 검, 브레이킹 배드 = 사막과 낡은 캠핑카, 존 윅 = 네온 밤거리와 금화, 브루탈리스트 = 콘크리트 홀과 기둥, 왕좌의 게임 = 얼음 성벽, 오디세이 = 노을 바다와 돛단배.
  // 여섯이 다 오면(영화와 책 구역 끝) 필름 띠 전체가 캐릭터 뒤를 천천히 도는 파노라마가 된다
  const FOBJ = ['saber', 'rv', 'coin', 'liberty', 'throne', 'horse'], FS = [1.0, 1.0, .46, 1.45, .7, 1.0], FY = [1.45, .36, 1.75, .95, .62, .42], FA = [.44, -.44, .42, -.46, .46, -.44];
  const PANO = new T.Group(), PR = 1.8, PH = 2.75, SEG = []; PANO.visible = false; scene.add(PANO);
  const paint = k => { const c = document.createElement('canvas'), W_ = 512, H_ = 640, x = c.getContext('2d'), T0 = 44, B0 = H_ - 44, rnd = (a => () => (a = (a * 9301 + 49297) % 233280) / 233280)(k * 7 + 3); c.width = W_; c.height = H_;
    const lg = (y0, y1, st) => { const g = x.createLinearGradient(0, y0, 0, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; }, rect = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    const poly = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
    if (k === 0) { rect(lg(T0, B0, [[0, '#050818'], [.6, '#121a44'], [1, '#26306a']]), 0, T0, W_, B0 - T0);
      [[140, 300, '#5b3fa8'], [380, 420, '#2a6fb0']].forEach(([a, b, col]) => { const g = x.createRadialGradient(a, b, 0, a, b, 190); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, T0, W_, B0 - T0); });
      for (let i = 0; i < 170; i++) { x.globalAlpha = .35 + rnd() * .65; x.fillStyle = '#fff'; x.beginPath(); x.arc(rnd() * W_, T0 + rnd() * (B0 - T0), .5 + rnd() * 1.5, 0, 7); x.fill(); } x.globalAlpha = 1;
      const pg = x.createRadialGradient(320, 200, 10, 350, 230, 95); pg.addColorStop(0, '#f6d49a'); pg.addColorStop(1, '#a5552a'); x.fillStyle = pg; x.beginPath(); x.arc(350, 230, 86, 0, 7); x.fill();
      x.strokeStyle = '#f3d9a6aa'; x.lineWidth = 5; x.beginPath(); x.ellipse(350, 230, 150, 28, -.25, 0, 7); x.stroke(); x.fillStyle = '#9aa3b5'; x.beginPath(); x.arc(110, 150, 20, 0, 7); x.fill(); }
    if (k === 1) { rect(lg(T0, 420, [[0, '#f59a52'], [1, '#fde3b4']]), 0, T0, W_, 420 - T0); x.fillStyle = '#fff3d2'; x.beginPath(); x.arc(150, 210, 44, 0, 7); x.fill();
      poly('#b5673a', [[0, 420], [0, 330], [70, 330], [90, 300], [190, 300], [215, 350], [260, 350], [280, 420]]); poly('#9a5230', [[250, 420], [300, 340], [330, 312], [450, 312], [470, 350], [512, 360], [512, 420]]);
      rect(lg(420, B0, [[0, '#e2ab72'], [1, '#c4834b']]), 0, 420, W_, B0 - 420); for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#7a8a3e' : '#5f6d30'; x.beginPath(); x.ellipse(rnd() * W_, 440 + rnd() * 140, 6 + rnd() * 10, 3 + rnd() * 4, 0, 0, 7); x.fill(); }
      x.strokeStyle = '#fff6e255'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(60 + i * 90, 400); x.quadraticCurveTo(80 + i * 90, 392, 100 + i * 90, 400); x.stroke(); } }
    if (k === 2) { rect(lg(T0, B0, [[0, '#0b0a1c'], [.7, '#251242'], [1, '#170d2a']]), 0, T0, W_, B0 - T0);
      [[0, 210, 110], [100, 150, 90], [180, 250, 120], [290, 120, 100], [380, 190, 132]].forEach(([a, b, w]) => { rect('#120f24', a, b, w, 470 - b); for (let i = 0; i < 18; i++) { x.fillStyle = rnd() > .5 ? '#ffd36a' : '#7fe3ff'; x.globalAlpha = .25 + rnd() * .5; x.fillRect(a + 8 + rnd() * (w - 20), b + 12 + rnd() * (440 - b), 7, 10); } x.globalAlpha = 1; });
      const neon = (col, a, b, w, h) => { x.save(); x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); x.roundRect(a, b, w, h, 8); x.stroke(); x.restore(); };
      neon('#ff3c8e', 60, 260, 120, 44); neon('#33e1ff', 330, 220, 46, 150); neon('#ffd24a', 210, 330, 90, 30);
      rect(lg(470, B0, [[0, '#1d1236'], [1, '#0d0a19']]), 0, 470, W_, B0 - 470); [['#ff3c8e', 120], ['#33e1ff', 353], ['#ffd24a', 255]].forEach(([col, a]) => { x.fillStyle = col; x.globalAlpha = .3; x.fillRect(a - 10, 480, 20, 110); }); x.globalAlpha = 1;
      x.strokeStyle = '#9fb6ff33'; x.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const a = rnd() * W_, b = T0 + rnd() * (B0 - T0); x.beginPath(); x.moveTo(a, b); x.lineTo(a - 6, b + 22); x.stroke(); } }
    if (k === 3) { rect(lg(T0, B0, [[0, '#d9d8d2'], [1, '#a9a8a1']]), 0, T0, W_, B0 - T0); rect('#b4b2ab', 30, 120, 150, 420); rect('#c3c1ba', 330, 90, 160, 450); rect('#9d9b94', 0, 90, W_, 60); rect('#8f8d86', 210, 150, 90, 390);
      x.strokeStyle = '#00000014'; x.lineWidth = 2; for (let yy = 160; yy < 540; yy += 34) { x.beginPath(); x.moveTo(30, yy); x.lineTo(180, yy); x.moveTo(330, yy - 20); x.lineTo(490, yy - 20); x.stroke(); }
      x.fillStyle = '#ffffff40'; poly('#fff7e055', [[205, 150], [305, 150], [420, 540], [150, 540]]); rect('#8c8a84', 0, 540, W_, B0 - 540); }
    if (k === 4) { rect(lg(T0, B0, [[0, '#cfd9df'], [1, '#e9eef1']]), 0, T0, W_, B0 - T0); const wy = 120; x.fillStyle = lg(wy, 520, [[0, '#f2fafd'], [1, '#93c4dc']]); x.beginPath(); x.moveTo(0, 520); x.lineTo(0, wy + 10);
      for (let a = 0; a <= W_; a += 32) x.lineTo(a, wy + (a / 32 % 2 ? 0 : 14) + rnd() * 8); x.lineTo(W_, 520); x.closePath(); x.fill();
      for (let i = 0; i < 40; i++) { x.strokeStyle = rnd() > .5 ? '#ffffff88' : '#6fa9c855'; x.lineWidth = 1 + rnd() * 3; const a = rnd() * W_; x.beginPath(); x.moveTo(a, wy + 20 + rnd() * 60); x.lineTo(a + (rnd() - .5) * 8, 520); x.stroke(); }
      rect('#2b2f36', 236, 470, 40, 50); rect(lg(520, B0, [[0, '#f6f9fb'], [1, '#dfe8ee']]), 0, 520, W_, B0 - 520); x.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { x.globalAlpha = .5 + rnd() * .5; x.beginPath(); x.arc(rnd() * W_, T0 + rnd() * (B0 - T0), 1 + rnd() * 2, 0, 7); x.fill(); } x.globalAlpha = 1; }
    if (k === 5) { rect(lg(T0, 410, [[0, '#5f6fb8'], [.55, '#ef8a77'], [1, '#ffd28c']]), 0, T0, W_, 410 - T0); x.fillStyle = '#ffe6ae'; x.beginPath(); x.arc(370, 410, 58, Math.PI, 0); x.fill();
      poly('#4a3f5c', [[30, 410], [80, 380], [130, 372], [190, 410]]); rect(lg(410, B0, [[0, '#2f5684'], [1, '#132b48']]), 0, 410, W_, B0 - 410);
      x.fillStyle = '#ffe1a066'; for (let i = 0; i < 12; i++) x.fillRect(340 + (rnd() - .5) * 40 * (1 + i / 4), 420 + i * 14, 18 + rnd() * 30, 3);
      x.strokeStyle = '#8fb8e266'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = rnd() * W_, b = 440 + rnd() * 140; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 14, b - 6, a + 28, b); x.stroke(); } }
    // 필름 띠: 위아래 검은 띠와 구멍, 칸 사이 선
    rect('#17181c', 0, 0, W_, T0); rect('#17181c', 0, B0, W_, H_ - B0); x.fillStyle = '#eceae4'; for (let i = 0; i < 10; i++) { x.beginPath(); x.roundRect(i * 51.2 + 13, 12, 25, 20, 4); x.fill(); x.beginPath(); x.roundRect(i * 51.2 + 13, B0 + 12, 25, 20, 4); x.fill(); }
    rect('#17181c', 0, T0, 5, B0 - T0); rect('#17181c', W_ - 5, T0, 5, B0 - T0); return c; };
  for (let k = 0; k < 6; k++) { const tx = new T.CanvasTexture(paint(k)); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; tx.repeat.x = -1; tx.offset.x = 1; // 안쪽에서 보므로 좌우를 뒤집는다
    const m = new T.Mesh(new T.CylinderGeometry(PR, PR, PH, 20, 1, true, k * Math.PI / 3 - Math.PI / 6, Math.PI / 3), new T.MeshBasicMaterial({map: tx, side: T.BackSide, transparent: true, opacity: 0, depthWrite: false}));
    m.position.y = .12 + PH / 2; PANO.add(m); SEG.push({m, k, v: 0, o: null, a: k * Math.PI / 3 + FA[k]}); }
  if (new URLSearchParams(location.search).get('fig') !== '0') new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('items/film.glb', g => { g.scene.updateMatrixWorld(true);
    FOBJ.forEach((n, k) => { const nd = g.scene.getObjectByName(n); if (!nd) return; const O = new T.Group(); O.add(fit1(nd, FS[k])); const a = SEG[k].a, r = PR * .74; O.position.set(Math.sin(a) * r, FY[k], Math.cos(a) * r); O.rotation.y = a - Math.PI; O.scale.setScalar(.001); PANO.add(O); SEG[k].o = O; SEG[k].oy = FY[k]; }); });
  let phT = Math.PI, ph = Math.PI, flm = 0;
  const filmsIn = fc => { if (fc >= 4) return 6; const its = window.pfItem && window.pfItem.dbg && window.pfItem.dbg(), it = its && its.find(x => x.sec && x.sec.id === 'media'); if (!it) return 0; return it.parts.filter(p => p.cv === 0 && p.card != null && p.eq).length; };
  const panoTick = (t, dt, fc) => { const n = filmsIn(fc); if (n !== flm) { if (n > flm) hit = 1; flm = n; }
    if (fc >= 4) { phT -= dt * .14; ph = phT; } else if (n) { phT = Math.PI - (n - 1) * Math.PI / 3; let d = phT - ph; d = Math.atan2(Math.sin(d), Math.cos(d)); ph += d * Math.min(1, dt * 2.6); }
    let any = 0; PANO.rotation.y = ph; PANO.position.set(W.position.x * .5, 0, 0); PANO.scale.copy(W.scale);
    SEG.forEach(s => { s.v += ((s.k < n ? 1 : 0) - s.v) * Math.min(1, dt * 2.4); if (s.v < .003) s.v = 0; s.m.visible = s.v > .003; s.m.material.opacity = s.v; if (s.v) any = 1;
      if (s.o) { const aw = s.a + ph, vis = cl((-Math.cos(aw) - .25) / .4) * s.v; s.o.visible = vis > .01; s.o.scale.setScalar(Math.max(.001, ease(vis) * (fc >= 4 ? .72 : 1)));
        s.o.position.y = s.oy + (s.k === 5 ? Math.sin(t * 1.6) * .04 : s.k === 0 || s.k === 2 ? Math.sin(t * 1.2 + s.k) * .06 : 0); if (s.k === 2) s.o.children[0].rotation.y = t * 2.2; if (s.k === 0) s.o.rotation.z = .35 + Math.sin(t) * .05; } });
    PANO.visible = !!any; };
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
      const fc = figCur, cp0 = secP('career').find(p => p.card === 0), pkEq = !!(cp0 && cp0.eq); if (pkEq && !SV.pq) hit = 1; SV.pq = pkEq; // 배낭은 펄어비스 카드가 배낭이 되어 날아오면 멘다
      if (fc >= 1 && !DESK) mkDesk(); if ((fc >= 2 || pkEq) && !BPK) mkPack(); if (fc >= 3 && !PCK) mkPck();
      if (fc !== SV.pf) { if (fc >= 2 && SV.pf < 2) SV.sp = 0; SV.pf = fc; } if (fc < 2) SV.sp = 1; else if (SV.sp < 1) SV.sp = Math.min(1, SV.sp + dt / 1.3);
      const ap = (k, tg, r) => { SV[k] += (tg - SV[k]) * Math.min(1, dt * r); if (Math.abs(tg - SV[k]) < .002) SV[k] = tg; };
      ap('dk', fc === 1 ? 1 : 0, 3); ap('fw', (fc >= 1 || GEAR.some(g => g.e > .4)) && !end ? 1 : 0, 2.4); ap('f4', fc >= 4 ? 1 : 0, 1.6); ap('wk', (fc === 2 || fc === 3) && SV.sp >= 1 ? 1 : 0, 2.5); ap('pk', fc >= 3 ? 1 : 0, 2.2); ap('bk', fc >= 4 ? 1 : 0, 1.8);
      SV.bp = fc >= 2 || pkEq ? (SV.sp < 1 ? Math.max(SV.bp, ease(cl(SV.sp * 1.5 - .1))) : SV.bp + (1 - SV.bp) * Math.min(1, dt * 3)) : Math.max(0, SV.bp - dt * 2.5);
      if (DESK) { const e = ease(SV.dk); DESK.visible = SV.dk > .01; DESK.scale.setScalar(Math.max(.001, e)); DESK.position.y = (1 - e) * .6; DESK.userData.glow.intensity = e * (.45 + Math.sin(t * 3) * .08); }
      TYP.forEach(h => { h.m.position.y = h.y + (SV.dk > .9 ? Math.max(0, Math.sin(t * 15 + h.k * Math.PI)) * .028 : 0); });
      if (BPK) { const e = SV.bp; BPK.visible = e > .01; BPK.scale.setScalar(Math.max(.001, e)); BPK.position.y = (1 - e) * .9; }
      FIG.forEach(o => { if (o && o.userData.bag) o.userData.bag.visible = !(BPK && SV.bp > .3); });
      if (PCK) { const e = ease(SV.pk), f = 1 - e, P = PCK.children[0]; if (SV.pk > .97 && !SV.kl) { SV.kf = 1; SV.kl = 1; } if (SV.pk < .5) SV.kl = 0;
        PCK.visible = SV.pk > .01; PCK.scale.setScalar(Math.max(.001, e) * (1 + Math.sin(SV.kf * Math.PI) * .3)); PCK.position.set(.47 - 1.3 * f, .86 + 1.1 * f + Math.sin(f * Math.PI) * .3, .04 + .7 * f); PCK.rotation.y = f * 5;
        P.userData.fl.intensity = SV.kf * 5 + e * (.6 + Math.sin(t * 4) * .3); SV.kf = Math.max(0, SV.kf - dt * 1.3); }
      gearTick(t, dt, fc, now); panoTick(t, dt, fc);
      SV.ph += dt * 7 * SV.wk; const sw = Math.sin(SV.ph) * .42 * SV.wk;
      RIG.forEach((r, i) => r && r.forEach((pv, k) => { pv.rotation.x = i === figCur ? (k ? -sw : sw) : 0; }));
      FIG.forEach((o, i) => { if (o) o.position.y = i === figCur ? Math.abs(Math.sin(SV.ph)) * .045 * SV.wk : 0; });
      RT.forEach(r => { const L = 2.1, z = (((r.k * .3 - SV.ph * .19) % L) + L) % L - L / 2; r.m.visible = SV.wk > .01; r.m.position.set(r.x, r.x ? .06 : .016, z); r.m.material.opacity = SV.wk * Math.max(0, 1 - Math.pow(Math.abs(z) / .98, 4)); }); }
    gear.forEach((q, k) => { q.m.visible = !figOn; const pv = q.v; q.v += (q.t - q.v) * Math.min(1, dt * 3.4); if (Math.abs(q.t - q.v) < .004) q.v = q.t; if (pv < .9 && q.v >= .9 && q.t === 1) q.snap = 1; q.snap = Math.max(0, q.snap - dt * 2.2);
      const e = ease(q.v), f = 1 - e; q.m.position.set(q.pos.x - 1.5 * f, q.pos.y + .6 * f + Math.sin(f * Math.PI) * .5, q.pos.z + 1.3 * f); q.m.rotation.set(q.rot[0] + f * 4, q.rot[1] + f * 6, q.rot[2]);
      q.m.scale.setScalar(Math.min(1, q.v * 2.4) * (1 + Math.sin(q.snap * Math.PI) * .4)); q.m.material.color.copy(GREY).lerp(q.col, IT ? 1 : g3); q.m.material.emissive.copy(q.col).multiplyScalar(g3 * .25).addScalar(q.snap * .8); });
    const st = PS.filter(x => x >= .999).length; const tint = st === 2 && pc; rim.color.lerp(tint ? pc : RIM[st], Math.min(1, dt * 3)); rim.intensity = 14 + s3 * 60 + pop * 120 + (tint ? 40 + pcP * 110 : 0); under.color.lerp(tint ? pc : RIM[4], Math.min(1, dt * 3)); under.intensity = s3 * 9 + (tint ? 9 + pcP * 14 : 0); pcP = Math.max(0, pcP - dt * 1.4);
    ring.material.opacity = .15 + s3 * .7 + (tint ? .5 : 0); ring.material.color.copy(rim.color); ring.scale.setScalar(1 + Math.sin(pop * Math.PI) * .25);
    orb.forEach(o => { o.m.visible = false; }); // 도는 표지는 영화 파노라마로 바뀜(12/11)
    if (0) orb.forEach(o => { const a = ease(cl(s3 * 5 - o.k)); o.m.scale.setScalar(a * (1 + Math.sin(o.p * Math.PI) * .45)); o.p = Math.max(0, o.p - dt * 1.6); const ang = t * .7 + o.k * Math.PI / 2; o.m.position.set(Math.cos(ang) * 1.25, 1.5 + Math.sin(t * 1.2 + o.k) * .25 + (o.k - 1.5) * .28, Math.sin(ang) * 1.25); o.m.rotation.set(0, Math.sin(t * .7 + o.k) * .55, Math.sin(t * .9 + o.k * 2) * .08); });
    pop = Math.max(0, pop - dt * .9);
    spin += ((end ? 1 : 0) - spin) * Math.min(1, dt * 2); mk = Math.max(0, mk - dt * 1.5); const up = Math.sin(mk * Math.PI);
    parts[3].g.rotation.z = .16 - up * 2.5; parts[4].g.rotation.z = -.16 + up * 2.5; parts[3].g.position.y = parts[4].g.position.y = 1.42 + up * .42;
    const sway = Math.sin(t * .45) * .55 * (1 - up) + spin * Math.sin(t * .5) * .5 - (RC.contains('mk') ? .45 : 0);
    W.rotation.y = sway * (1 - SV.fw) + (FACE + (F4 - FACE) * ease(SV.f4) + Math.sin(t * .4) * .05) * SV.fw + (SV.sp < 1 ? ease(SV.sp) * Math.PI * 2 : 0); W.position.x = .12 * ease(SV.dk) - .3 * ease(SV.bk) * (1 - spin);
    { const bk = ease(SV.bk), op = ease(cl(SV.bk * 1.6 - .5)); BKG.visible = SV.bk > .01; BKG.scale.setScalar(Math.max(.001, bk)); BKG.position.y = 2.5 - .3 * spin - (1 - bk) * .5 + Math.sin(t * 1.6) * .03; BOOK.rotation.x = .3;
      HALF.forEach(({h, sx}) => { h.rotation.y = -sx * ((Math.PI / 2) * (1 - op) + .22 * op); });
      spS.forEach((q, k) => { const y = (t * q.v + q.o) % 1; spP[k * 3] = q.x * (1 + y); spP[k * 3 + 1] = .02 + y * .75; spP[k * 3 + 2] = q.z + .1; }); SPK.attributes.position.needsUpdate = true;
      spM.opacity = op * .9; RUNE.rotation.z = t * .8; RUNE2.rotation.z = -t * 1.3; RUNE.material.opacity = op * .75; RUNE.scale.setScalar(.6 + op * .4); RUNE2.scale.setScalar(.6 + op * .4);
      BL.intensity = op * (1 + up * 8); PAGE.emissiveIntensity = .2 + op * (.2 + bkN * .04) + up * 1.4; }
    W.position.y = Math.sin(t * 1.3) * .025 + g4 * .1 + up * .22;
    W.scale.setScalar((.6 + .1 * (ease(s0) + ease(s1) + ease(s2) + ease(s3))) * (1 + Math.sin(pop * Math.PI) * .05) * PU.f); rim.intensity += up * 160 + hit * 70; hit = Math.max(0, hit - dt * 1.6);
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
