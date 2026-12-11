// lab/home 오른쪽 캐릭터, 두 번째 판(형락 님 12/11 18:44 "물건이 자석처럼 모이고 뭐가 뭔지 모르고 덕지덕지 붙는 느낌" → 18:49 "진행, 모델과 애니메이션도 고품질로").
// 뼈대와 동작이 있는 모델 하나(char/hero.glb, src/hero_build.py). 구역이 끝나면 그 구역 물건이 하나씩 손으로 날아오고(item.js 가 pfChar.entry() 로 날림),
// 두 손으로 받아 머리 위로 들어 이름을 보여 준 뒤 제자리로 간다. 몸에는 자리마다 하나만(오른손 게임 물건, 왼손 역량 물건, 머리 학사모, 등 배낭),
// 영화는 뒤 화면, 책은 옆에 뜬 책 한 권. 모든 물건은 캐릭터 아래 장비 창 칸을 채운다. 새 물건은 같은 자리의 것을 바꿔 낀다.
// 구역 물건을 다 받으면 그 구역 몫의 색이 입혀진다(회색 → 제 색). 표지나 역량 카드, 장비 칸을 누르면 그 물건으로 바꿔 든다. 끝(:root.end)에서는 뛰어올라 완성.
// 옛 캐릭터는 ?char=old. 만드는 법: src/hero_tpl.js 를 고치고 `python3 src/mk_hero.py`(char.js 의 영화 장면 그림 paint 를 끼워 hero.js 를 만듦).
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const cv = document.getElementById('cc'), QS = new URLSearchParams(location.search), TV = (QS.get('t') || 'c').toLowerCase();
if (QS.get('char') === 'old') import('./char.js');
else if (cv && !(TV && 'abd'.includes(TV))) {
  const root = document.documentElement, LT = root.classList.contains('lt'), PI = Math.PI;
  const cl = x => Math.min(1, Math.max(0, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); }, now0 = () => performance.now();
  const back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const envT = (r => { const pm = new T.PMREMGenerator(r), t = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); return t; })(R); scene.environment = envT;
  const hemi = new T.HemisphereLight(0xffffff, LT ? 0x8a8fa0 : 0x2c2542, LT ? .55 : .6), key = new T.DirectionalLight(0xfff4e8, LT ? 1.5 : 1.7); key.position.set(-3, 5, 5);
  const rim = new T.DirectionalLight(0xc9b8ff, LT ? 1.5 : 3.4); rim.position.set(3, 3.5, -4);
  const fill = new T.DirectionalLight(0x9fb6ff, LT ? .4 : .7); fill.position.set(3, 1, 4);
  const flash = new T.PointLight(0xffe2a8, 0, 5, 1.5); scene.add(hemi, key, rim, fill, flash);
  const W = new T.Group(); scene.add(W);
  const FACE = -.5;  // 글 쪽(왼쪽)을 비스듬히 본다
  const V = () => new T.Vector3(), Qt = () => new T.Quaternion();

  // ───── 바닥: 흐린 그림자와 얇은 고리(구역을 다 받을 때 퍼짐)
  const radTex = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const shadow = new T.Mesh(new T.PlaneGeometry(1.7, 1.1), new T.MeshBasicMaterial({map: radTex(LT ? '#2a234066' : '#000000aa', '#00000000'), transparent: true, depthWrite: false})); shadow.rotation.x = -PI / 2; shadow.position.y = .004; W.add(shadow);
  const ring = new T.Mesh(new T.TorusGeometry(.72, .01, 6, 96), new T.MeshBasicMaterial({color: 0xbfb2ff, transparent: true, opacity: .35, depthWrite: false})); ring.rotation.x = PI / 2; ring.position.y = .012; W.add(ring);
  const ring2 = ring.clone(); ring2.material = ring.material.clone(); ring2.material.opacity = 0; W.add(ring2);

  // 캐릭터 뒤 옅은 그늘(뒤에서 떠다니는 물체와 겹쳐도 몸이 보이게)
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: radTex(LT ? '#f4f2f8d0' : '#120d1cd9', LT ? '#f4f2f800' : '#120d1c00'), transparent: true, depthWrite: false})); shade.position.set(0, 1.45, -1.9); shade.renderOrder = -3; scene.add(shade);
  // ───── 영화: 캐릭터 뒤 화면(필름 칸 그림). 마지막에 받은(또는 고른) 영화의 장면, 화면 빛이 캐릭터 윤곽 빛 색이 된다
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
  const FCOL = [0x8a7bff, 0xf59a52, 0xff4f9a, 0xd8d0bd, 0x9fd0ea, 0xef8a77], FTX = [];
  const ftex = k => FTX[k] || (FTX[k] = (() => { const t = new T.CanvasTexture(paint(k)); t.colorSpace = T.SRGBColorSpace; return t; })());
  const SCR = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1.25), new T.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false, toneMapped: false})); m.position.set(0, 1.5, -1.6); m.renderOrder = -2; scene.add(m); return m; });
  let scrA = 0, scrK = -1, scrF = 1;
  const screenTo = k => { if (k === scrK) return; scrK = k; scrA ^= 1; SCR[scrA].material.map = ftex(k); SCR[scrA].material.needsUpdate = true; scrF = 0; rimTo.setHex(FCOL[k]); };
  const screenOff = () => { scrK = -1; scrF = 0; scrA ^= 1; SCR[scrA].material.map = null; };

  // ───── 책: 옆에 뜬 책 한 권(앞표지 = 마지막에 받은 책)
  const TL = new T.TextureLoader(), BTX = {};
  const btex = src => BTX[src] || (BTX[src] = TL.load(src, t => { t.colorSpace = T.SRGBColorSpace; }));
  const pageM = new T.MeshStandardMaterial({color: 0xf1ead9, roughness: .9}), coverM = new T.MeshStandardMaterial({color: 0xffffff, roughness: .55}), spineM = new T.MeshStandardMaterial({color: 0x2a2238, roughness: .6});
  const TOME = new T.Group(), tomeM = new T.Mesh(new T.BoxGeometry(.3, .44, .07), [pageM, spineM, pageM, pageM, coverM, spineM]); TOME.add(tomeM); TOME.visible = false; scene.add(TOME);
  const tomeGlow = new T.Mesh(new T.TorusGeometry(.3, .006, 6, 64), new T.MeshBasicMaterial({color: 0xffd98a, transparent: true, opacity: .5, depthWrite: false})); TOME.add(tomeGlow);
  let tomeE = null, tomeV = 0, tomeSpin = 1, tomeNext = null;
  const tomeTo = E => { if (tomeE === E && !tomeNext) return; tomeNext = E; if (tomeSpin >= 1) tomeSpin = 0; };

  // ───── 빛 알갱이(받을 때 터짐)
  const NB = 64, bP = new Float32Array(NB * 3), bV = new Float32Array(NB * 3), bL = new Float32Array(NB), bG = new T.BufferGeometry(); bG.setAttribute('position', new T.BufferAttribute(bP, 3));
  const bM = new T.PointsMaterial({color: 0xffe6b0, size: .05, transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending}), BUR = new T.Points(bG, bM); BUR.frustumCulled = false; scene.add(BUR); let bI = 0;
  const burst = (at, n = 22, sp = 1.3) => { for (let k = 0; k < n; k++) { const i = bI++ % NB, a = Math.random() * PI * 2, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), s = sp * (.5 + Math.random() * .7);
    bP.set([at.x, at.y, at.z], i * 3); bV.set([Math.cos(a) * r * s, u * s + .6, Math.sin(a) * r * s], i * 3); bL[i] = 1; } };

  // ───── 장비 창(캐릭터 아래 DOM): 역량 5, 이력 4, 게임 6, 영화 6, 책 8 칸
  const ROWS = [['skills', '역량'], ['career', '이력'], ['play', '게임'], ['film', '영화'], ['book', '책']];
  const eqw = document.createElement('aside'); eqw.id = 'eqw'; eqw.setAttribute('aria-hidden', 'true');
  eqw.innerHTML = '<p class="eh"><b>장비</b><span class="ec"></span></p>' + ROWS.map(([id, n]) => `<div class="er" data-r="${id}"><i>${n}</i><ol></ol></div>`).join('') + '<p class="en"><b></b><span></span></p>';
  document.body.append(eqw);
  const cap = document.createElement('p'); cap.id = 'eqcap'; cap.setAttribute('aria-hidden', 'true'); cap.innerHTML = '<b></b><span></span>'; document.body.append(cap);
  const enB = eqw.querySelector('.en b'), enS = eqw.querySelector('.en span'), ecn = eqw.querySelector('.ec');
  let lastE = null; const showEn = E => { enB.textContent = E ? E.name : '아직 받은 물건이 없습니다'; enS.textContent = E ? E.sub : '구역을 다 읽으면 물건이 날아옵니다'; };
  showEn(null);

  // ───── 물건 목록(item.js 의 pfItem.so()): 이름, 출처, 자리
  const rowOf = p => { const s = p.it.sec.id; return s === 'media' ? (p.cv === 1 ? 'book' : 'film') : s; };
  const slotOf = p => { const r = rowOf(p); return r === 'skills' ? 'L' : r === 'play' ? 'R' : r === 'film' ? 'screen' : r === 'book' ? 'tome' : p.gk === 'pack' ? 'back' : p.gk === 'cap' ? 'head' : ''; };
  const srcOf = p => (p.host.getAttribute('aria-label') || ((p.host.querySelector('div h3') || p.host.querySelector('h3') || {}).textContent || '')).trim();
  // 자리별 크기와 드는 법: grip = 쥠(손뼈를 따라 돎), 나머지는 손바닥 위에 떠서 돎. g = 쥐는 점(크기 1 기준), r = 캐릭터 기준 방향
  const HOLD = {axe: {m: 'grip', s: 1.0, g: [0, -.3, 0], r: [.42, 0, 0]}, gun: {m: 'grip', s: .6, g: [-.22, -.16, 0], r: [0, -PI / 2, -.08]},
    glider: {s: .6}, soul: {s: .34}, d20: {s: .36}, planet: {s: .48}, cap: {s: .6, o: [0, .2, -.02], r: [-.16, 0, 0]}, pack: {s: .8, o: [0, -.06, -.1], r: [0, PI, 0]}};
  const hold = E => HOLD[E.p.gk] || {s: E.row === 'skills' ? .5 : .42};
  let LIST = null, BY = new Map();
  const build = () => { const so = window.pfItem && window.pfItem.so && window.pfItem.so(); if (!so || !so.length) return false;
    LIST = so.filter(p => p.host).map(p => { const row = rowOf(p), src = srcOf(p), E = {p, row, slot: slotOf(p), st: 0, o: null, th: '', cell: document.createElement('li'),
      name: row === 'book' ? src : p.nm, sub: row === 'book' ? '책' : src, cover: row === 'book' ? ((p.host.querySelector('img') || {}).src || '') : ''};
      eqw.querySelector(`.er[data-r="${row}"] ol`).append(E.cell); E.cell.title = E.name;
      E.cell.addEventListener('pointerenter', () => { if (E.st === 2) showEn(E); }); E.cell.addEventListener('pointerleave', () => showEn(lastE));
      E.cell.addEventListener('click', () => { if (E.st === 2) wear(E, 1); });
      if (E.cover) { E.th = E.cover; } BY.set(p.host, E); return E; });
    return true; };

  // ───── 칸 그림: 물건 모델을 작은 별도 화면에 한 번 그려 둔다(책은 표지 그림)
  let TR = null; const TS = new T.Scene(), TC = new T.PerspectiveCamera(26, 1, .1, 20); TC.position.set(0, .25, 2.6); TC.lookAt(0, 0, 0);
  TS.add(new T.HemisphereLight(0xffffff, 0x2c2542, .8)); { const d = new T.DirectionalLight(0xffffff, 2.4); d.position.set(-2, 3, 4); TS.add(d); const d2 = new T.DirectionalLight(0xc9b8ff, 1.6); d2.position.set(2, 1, -3); TS.add(d2); }
  const unitOf = p => { const c = p.gm.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.traverse(o => { o.visible = true; }); c.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(c), v = bb.getSize(V()), s = 1 / Math.max(v.x, v.y, v.z, 1e-3); c.scale.setScalar(s); c.position.copy(bb.getCenter(V())).multiplyScalar(-s); const U = new T.Group(); U.add(c); return U; };
  const thumb = E => { if (!TR) { const c = document.createElement('canvas'); c.width = c.height = 96; TR = new T.WebGLRenderer({canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true}); TR.setSize(96, 96, false); const pm = new T.PMREMGenerator(TR); TS.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); }
    const U = unitOf(E.p); U.rotation.set(.32, -.62, 0); TS.add(U); TR.setClearColor(0, 0); TR.clear(); TR.render(TS, TC); E.th = TR.domElement.toDataURL('image/png'); TS.remove(U); };
  const fillCell = (E, nw) => { const li = E.cell; if (!li.firstChild && E.th) { const im = new Image(); im.src = E.th; im.alt = ''; li.append(im); } li.classList.add('f'); if (nw) { li.classList.remove('nw'); void li.offsetWidth; li.classList.add('nw'); } count(); };
  const emptyCell = E => { E.cell.classList.remove('f', 'e', 'nw'); E.cell.textContent = ''; count(); };
  const count = () => { if (!LIST) return; const n = LIST.filter(E => E.cell.classList.contains('f')).length; ecn.textContent = n + ' / ' + LIST.length; eqw.classList.toggle('full', n === LIST.length); };

  // ───── 모델
  let model = null, mixer = null, A = {}, B = {}, MATS = [], straps = [], C = {}, ready = 0, bootAt = 0;
  const SHOTS = ['catch', 'equip_head', 'equip_back', 'swing', 'show', 'victory'], SW = {}, TW = {}, ST = {}; SHOTS.forEach(n => { SW[n] = TW[n] = ST[n] = 0; });
  const FR = 30, CATCH_AT = 15 / FR, LIFT_TOP = 34 / FR;
  const GREY = new T.Color(LT ? 0xa3a6b2 : 0x8e909e), STAGE = {skin: 0, hair: 0, hood: 1, pants: 1, cord: 1, strap: 1, shoe: 2, sole: 2};
  const LD = new GLTFLoader(); LD.setMeshoptDecoder(MeshoptDecoder);
  LD.load('char/hero.glb', g => { model = g.scene; W.add(model);
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; const m = o.material; if (m && STAGE[m.name] != null && !MATS.some(x => x.m === m)) MATS.push({m, c: m.color.clone(), s: STAGE[m.name]}); }
      if (/^strap[LR]$/.test(o.name)) straps.push(o); });
    ['sock_hand_R', 'sock_hand_L', 'sock_head', 'sock_back', 'head', 'hand_R', 'hand_L'].forEach(n => { B[n] = model.getObjectByName(n); });
    mixer = new T.AnimationMixer(model); const CL = {};
    // 내보낼 때 동작마다 모든 뼈가 담겨 나와서(강제 샘플링), 겹쳐 쓰는 동작은 자기 뼈만 남긴다(숨쉬기 = 몸, armL_* = 왼팔, armR_* = 오른팔, show = 머리, 가슴, 왼팔)
    const AL = /^(upperarm|forearm|hand)_L\./, AR = /^(upperarm|forearm|hand)_R\./;
    g.animations.forEach(a => { const n = a.name, keep = n === 'idle' ? tr => !AL.test(tr.name) && !AR.test(tr.name) : /^armL_/.test(n) ? tr => AL.test(tr.name) : /^armR_/.test(n) ? tr => AR.test(tr.name) : n === 'show' ? tr => AL.test(tr.name) || /^(head|chest)\./.test(tr.name) : null;
      if (keep) a.tracks = a.tracks.filter(keep); CL[n] = a; });
    // 쥔 물건의 방향 맞추기: 그 자세에서 손뼈(소켓)의 방향을 재 두고, 캐릭터 기준 방향이 되도록 보정한다
    const calib = (clip, sock) => { const a = mixer.clipAction(CL[clip]); a.reset().play(); mixer.update(0); model.updateMatrixWorld(true); const q = B[sock].getWorldQuaternion(Qt()).invert(); a.stop(); return q; };
    C.R = calib('armR_grip', 'sock_hand_R'); C.head = calib('idle', 'sock_head'); C.back = calib('idle', 'sock_back');
    for (const n in CL) { const a = mixer.clipAction(CL[n]); A[n] = a; if (SHOTS.includes(n)) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } a.play(); a.paused = SHOTS.includes(n); a.setEffectiveWeight(0); }
    straps.forEach(o => { o.visible = false; }); ready = 1; bootAt = now0(); });

  // ───── 동작 섞기: 숨쉬기 + 팔 자세(빈손, 쥠, 손바닥) 위에 한 번 동작(받기 등)을 덮는다
  let wL = 0, wRg = 0, wRp = 0;
  const mixW = dt => { let full = 0; SHOTS.forEach(n => { SW[n] += (TW[n] - SW[n]) * Math.min(1, dt * 10); if (SW[n] < .002) SW[n] = 0; if (n !== 'show') full += SW[n]; });
    full = Math.min(1, full); const sh = Math.min(1 - full, SW.show), bB = 1 - full, bL = 1 - full - sh;
    const R_ = SLOT.R, l = SLOT.L ? 1 : 0, g = R_ && hold(R_).m === 'grip' ? 1 : 0, p = R_ && !g ? 1 : 0;
    wL += (l - wL) * Math.min(1, dt * 5); wRg += (g - wRg) * Math.min(1, dt * 5); wRp += (p - wRp) * Math.min(1, dt * 5);
    A.idle.setEffectiveWeight(bB - sh); A.armL_rest.setEffectiveWeight(bL * (1 - wL)); A.armL_palm.setEffectiveWeight(bL * wL);
    A.armR_rest.setEffectiveWeight(bB * Math.max(0, 1 - wRg - wRp)); A.armR_grip.setEffectiveWeight(bB * wRg); A.armR_palm.setEffectiveWeight(bB * wRp);
    SHOTS.forEach(n => { const a = A[n]; a.setEffectiveWeight(SW[n] * (n === 'show' ? 1 : 1)); a.time = Math.min(a.getClip().duration - 1e-3, Math.max(0, ST[n])); }); };
  const only = (n, t) => { SHOTS.forEach(k => { TW[k] = k === n ? 1 : 0; }); if (n) ST[n] = t; };

  // ───── 자리: 오른손(R), 왼손(L), 머리, 등, 뒤 화면, 책
  const SLOT = {R: null, L: null, head: null, back: null, screen: null, tome: null};
  const qW = Qt(), vA = V(), vB = V(), vC = V(), qA = Qt(), qB = Qt(), eul = new T.Euler();
  const wpos = (o, out) => o.getWorldPosition(out), wq = (o, out) => o.getWorldQuaternion(out);
  // 물건의 목표 자리(세계 좌표). mode: hands(두 손 사이, 받을 때), handR(오른손 따라), slot(제자리)
  const _a = V(), _b = V(), _c = V(), _q1 = Qt(), _q2 = Qt(), pT = V(), qT = Qt();
  const target = (E, mode, t, outP, outQ) => { const h = hold(E); W.getWorldQuaternion(qW);
    if (mode === 'hands') { wpos(B.sock_hand_L, _a); wpos(B.sock_hand_R, _b); outP.copy(_a).add(_b).multiplyScalar(.5).add(_c.set(0, .1 + h.s * .45, .08).applyQuaternion(qW)); outQ.copy(qW).multiply(_q1.setFromEuler(eul.set(.2, t * 1.4, 0))); return; }
    if (mode === 'handR' || (mode === 'slot' && E.slot === 'R' && h.m === 'grip')) { wpos(B.sock_hand_R, _a); wq(B.sock_hand_R, _q1); outQ.copy(_q1).multiply(C.R).multiply(_q2.setFromEuler(eul.set(...(h.r || [0, 0, 0]))));
      outP.copy(_a).add(_c.set(...(h.g || [0, 0, 0])).multiplyScalar(-h.s).applyQuaternion(outQ)); return; }
    if (E.slot === 'head' || E.slot === 'back') { const s = E.slot === 'head' ? B.sock_head : B.sock_back; wpos(s, _a); wq(s, _q1); _q1.multiply(C[E.slot]); outQ.copy(_q1).multiply(_q2.setFromEuler(eul.set(...h.r)));
      outP.copy(_a).add(_c.set(...h.o).applyQuaternion(_q1)); return; }
    // 손바닥 위에 떠서 천천히 돈다
    const sx = E.slot === 'L' ? -1 : 1, hb = sx < 0 ? B.sock_hand_L : B.sock_hand_R; wpos(hb, _a); outP.copy(_a).add(_c.set(sx * .2, .08 + h.s * .5 + Math.sin(t * 2.1) * .025, -.02).applyQuaternion(qW));
    outQ.copy(qW).multiply(_q1.setFromEuler(eul.set(.18, t * (E.p.gk === 'planet' ? 1.6 : .9), E.p.gk === 'd20' ? t * .7 : 0))); };
  const obj = E => { if (!E.o) { if (!E.p.gm) return null; const O = new T.Group(); O.add(unitOf(E.p)); O.visible = false; scene.add(O); E.o = O; E.mt = 1; E.mode = ''; E.fp = V(); E.fq = Qt(); E.sc = 0; } return E.o; };
  const goMode = (E, mode) => { const O = obj(E); if (!O || E.mode === mode) return; if (O.visible) { E.fp.copy(O.position); E.fq.copy(O.quaternion); E.mt = 0; } else E.mt = 1; E.mode = mode; O.visible = true; };
  const placeAll = (t, dt) => { if (!LIST) return; LIST.forEach(E => { const O = E.o; if (!O || !O.visible) return;
      if (E.out) { E.sc = Math.max(0, E.sc - dt * 4); O.scale.setScalar(Math.max(1e-3, E.sc * hold(E).s)); if (E.sc <= 0) { O.visible = false; E.out = 0; E.mode = ''; } return; }
      target(E, E.mode, t, pT, qT); E.mt = Math.min(1, E.mt + dt / .32); const k = ease(E.mt);
      O.position.lerpVectors(E.fp, pT, k); O.quaternion.slerpQuaternions(E.fq, qT, k); if (E.mt >= 1) { O.position.copy(pT); O.quaternion.copy(qT); }
      E.sc = Math.min(1, E.sc + dt * 5); O.scale.setScalar(Math.max(1e-3, back(E.sc) * (E.mode === 'hands' || E.mode === 'handR' && E.slot !== 'R' ? Math.min(.5, hold(E).s) : hold(E).s) * (1 + (E.pop || 0) * .25))); E.pop = Math.max(0, (E.pop || 0) - dt * 2.5); }); };
  const takeOff = E => { if (E && E.o && E.o.visible) E.out = 1; if (E) E.cell.classList.remove('e'); };
  // 자리에 끼우기(같은 자리의 것은 빼서 칸으로)
  const seat = E => { const s = E.slot; if (!s) return; const old = SLOT[s]; if (old && old !== E) takeOff(old); SLOT[s] = E; E.cell.classList.add('e');
    if (s === 'screen') { screenTo(E.p.card); if (E.o) E.o.visible = false; } else if (s === 'tome') { tomeTo(E); if (E.o) E.o.visible = false; }
    else { goMode(E, 'slot'); E.out = 0; if (s === 'back') straps.forEach(o => { o.visible = true; }); } };
  const unseat = E => { const s = E.slot; if (!s || SLOT[s] !== E) return; takeOff(E); SLOT[s] = null;
    const alt = LIST.filter(x => x !== E && x.slot === s && x.st === 2).pop(); if (alt) seat(alt);
    else { if (s === 'screen') screenOff(); if (s === 'tome') tomeNext = null, tomeV = 0; if (s === 'back') straps.forEach(o => { o.visible = false; }); } };

  // ───── 받기 순서: 날아온 물건(p.eq)을 차례로. lift 동안 머리 위로 들고 이름을 띄움 → stow 동안 자리로(자리마다 다른 동작) 또는 장비 창 칸으로
  const Qu = []; let job = null, inc = 0, capV = 0, capE = null, lvl = [0, 0, 0, 0], lvT = [0, 0, 0, 0], lvAt = 0;
  const EQC = {head: ['equip_head', 8, 14], back: ['equip_back', 6, 16], R: ['swing', 5, 6], L: ['show', 6, 6]};  // 동작, 시작 프레임, 자리에 닿는 프레임
  const flyThumb = (E, from) => { const li = E.cell, b = li.getBoundingClientRect(); if (!E.th || !b.width || !from) { fillCell(E, 1); return; }
    const im = new Image(); im.src = E.th; im.alt = ''; im.className = 'eqfly'; im.style.left = from.x + 'px'; im.style.top = from.y + 'px'; document.body.append(im);
    const dx = b.left + b.width / 2 - from.x, dy = b.top + b.height / 2 - from.y;
    im.animate([{transform: 'translate(-50%,-50%) scale(1.5)', opacity: .9}, {offset: .3, transform: `translate(-50%,-50%) translate(${dx * .15}px,${dy * .15 - 26}px) scale(1.7)`, opacity: 1},
      {transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.72)`, opacity: 1}], {duration: 620, easing: 'cubic-bezier(.45,0,.25,1)'}).onfinish = () => { im.remove(); fillCell(E, 1); }; };
  const scr = v => { const r = cv.getBoundingClientRect(); if (!r.width) return null; const p = v.clone().project(cam); return {x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height}; };
  const start = (E, t) => { const busy = Qu.length > 0; if (!E.p.gm) { flyThumb(E, entry()); if (E.slot) seat(E); E.st = 2; lastE = E; showEn(E); return; }
    job = {E, t0: t, L: Qu.length > 5 ? .2 : busy ? .3 : .62, S: 0, ph: 0, busy}; goMode(E, 'hands'); E.o.position.copy(entryW()); E.fp.copy(E.o.position); E.fq.copy(E.o.quaternion); E.mt = 0; E.sc = .35; E.pop = 1;
    only('catch', CATCH_AT); burst(entryW(), busy ? 14 : 26); flash.intensity = busy ? 1.5 : 2.5; flash.color.setHex(0xffe2a8); capE = E; cap.querySelector('b').textContent = E.name; cap.querySelector('span').textContent = E.sub; lastE = E; showEn(E); };
  const finish = () => { job = null; };
  const stepJob = (t, dt) => { if (!job) return; const J = job, E = J.E, u = t - J.t0;
    if (J.ph === 0) { ST.catch = CATCH_AT + (LIFT_TOP - CATCH_AT) * (J.busy ? .45 : 1) * ease(u / J.L); TW.catch = 1;
      if (u >= J.L) { J.ph = 1; J.t1 = t; const eqc = E.slot && EQC[E.slot];
        const later = (E.slot === 'R' || E.slot === 'L') && Qu.some(x => x.slot === E.slot); if (eqc && !later) { only(eqc[0], eqc[1] / FR); J.clip = eqc[0]; J.at = (eqc[2] - eqc[1]) / FR; J.S = (A[eqc[0]].getClip().duration - eqc[1] / FR) / (J.busy || Qu.length ? 1.5 : 1); J.sp = J.busy || Qu.length ? 1.5 : 1; if (E.slot !== 'head') goMode(E, E.slot === 'back' ? 'handR' : 'slot'); if (E.slot === 'R') seat(E); if (E.slot === 'L') seat(E); }
        else { J.S = .34; const from = scr(E.o.position); E.o.visible = false; E.mode = ''; flyThumb(E, from); if (E.slot && !later) seat(E); } } return; }
    const v = t - J.t1;
    if (J.clip) { ST[J.clip] += dt * J.sp; if (!J.seated && v * J.sp >= J.at) { J.seated = 1; if (E.slot === 'head' || E.slot === 'back') { seat(E); E.pop = 1; burst(vA.copy(E.o.position), 12, .8); } fillCell(E, 1); }
      if (v >= J.S) { E.st = 2; TW[J.clip] = 0; finish(); } return; }
    // 칸으로 보낸 물건: 다음 것이 오면 손을 다시 앞으로, 아니면 내림
    const more = Qu.length || inc; ST.catch = more ? LIFT_TOP - (LIFT_TOP - CATCH_AT) * ease(v / J.S) : LIFT_TOP + v * 1.1; if (!more) TW.catch = v > .2 ? 0 : 1;
    if (v >= J.S) { E.st = 2; finish(); } };
  // 표지, 역량 카드, 장비 칸을 누르면 그 물건으로 바꿔 든다(이미 받은 것만)
  let wantWear = null;
  const wear = (E, user) => { if (!E || E.st !== 2 || !E.slot) return; if (job || Qu.length) { wantWear = E; return; } if (SLOT[E.slot] === E) { if (E.o && E.slot.length === 1) E.pop = 1; return; }
    lastE = E; showEn(E); const eqc = EQC[E.slot]; if (!eqc) { seat(E); return; } obj(E); E.o.visible = false; E.mode = ''; E.sc = 0;
    job = {E, t0: 0, ph: 1, t1: T_, clip: eqc[0], at: (eqc[2] - eqc[1]) / FR, S: A[eqc[0]].getClip().duration - eqc[1] / FR, sp: 1.2, seated: 0, pick: 1}; only(eqc[0], eqc[1] / FR);
    if (E.slot === 'R' || E.slot === 'L') { seat(E); E.sc = 0; } else { goMode(E, E.slot === 'back' ? 'handR' : 'hands'); E.sc = 0; } };
  addEventListener('pf:pick', e => { const d = e.detail || {}; if (!LIST || !d.user) return; const E = BY.get(d.el); if (E) wear(E, 1); });
  let mk = 0; addEventListener('pf:make', () => { mk = 1; });

  // 들어오는 물건이 손에 닿을 화면 위치(item.js 가 이리로 날린다): 두 손을 모은 자리
  const ENT = new T.Vector3(0, 1.48, .62), entryW = () => { W.updateMatrixWorld(true); return W.localToWorld(ENT.clone()); };
  const entry = () => { const r = cv.getBoundingClientRect(); if (!r.width) return null; const v = entryW().project(cam); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height}; };
  window.pfChar = {entry, fig: () => lvl.filter(x => x >= 1).length, dbg: () => ({LIST, SLOT, job, Qu, lvl, SW, ST, A, TOME, coverM, tomeE: () => tomeE, C, B, W, mixer})};

  // ───── 상태 읽기: 받은 것(p.eq)을 차례에 넣고, 위로 올려 되돌아간 것은 뺀다. 처음 열 때 이미 지난 구역은 바로 다 낀다
  const SECS = ['skills', 'career', 'play', 'media'];
  const read = t => { if (!LIST) { if (!build()) return; count(); } inc = 0; const boot = now0() - bootAt < 900, nw = now0();
    LIST.forEach(E => { if (!E.th && E.p.gm && !E.cover) thumb(E); }); if (!ready) return;
    LIST.forEach(E => { const p = E.p, eq = !!p.eq;
      if (p.f0 && !eq && nw - p.f0 > 300) inc = 1;
      if (E.st === 2 && E.slot && SLOT[E.slot] === E && !E.o && p.gm && E.slot !== 'screen' && E.slot !== 'tome') { goMode(E, 'slot'); if (E.o) { E.mt = 1; E.sc = 1; } }
      if (eq && !E.st) { if (boot) { E.st = 2; fillCell(E, 0); if (E.slot) { seat(E); E.mt = 1; E.sc = 1; } } else { E.st = 1; Qu.push(E); } }
      else if (!eq && E.st) { const i = Qu.indexOf(E); if (i >= 0) Qu.splice(i, 1); if (job && job.E === E) { job = null; SHOTS.forEach(n => { TW[n] = 0; }); }
        if (E.o) E.o.visible = false; unseat(E); E.st = 0; emptyCell(E); if (lastE === E) { lastE = null; showEn(null); } } });
    // 구역 단계: 그 구역 물건을 다 받았으면 색과 빛
    SECS.forEach((id, i) => { const es = LIST.filter(E => E.p.it.sec.id === id); const done = es.length && es.every(E => E.st === 2); const was = lvT[i]; lvT[i] = done ? 1 : 0;
      if (done && !was && !boot) { lvAt = t; burst(vA.set(0, 1.2, 0).applyMatrix4(W.matrixWorld), 40, 1.6); flash.intensity = 3; } if (boot && done) lvl[i] = 1; }); };

  // ───── 크기와 카메라
  let w = 0, h = 0, last = 0, tick = 0, pr = '';
  const size = () => { const a = cv.clientWidth, b = cv.clientHeight; if (!a || !b) return false; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b;
      const tv = Math.tan(cam.fov * PI / 360), d = Math.max(3.55 / 2 / tv, 2.5 / 2 / (tv * cam.aspect)); cam.position.set(0, 1.52, d); cam.lookAt(0, 1.42, 0); cam.updateProjectionMatrix();
      const dz = d + 1.6, vh = 2 * dz * tv, sh = Math.min(vh * .62, vh * cam.aspect * .82 / .8); SCR.forEach(m => { m.scale.set(sh * .8 / 1, sh / 1.25, 1); m.position.y = 1.58; }); const zz = d + 1.9; shade.scale.set(2 * zz * tv * cam.aspect * 1.25, 2 * zz * tv * .95, 1); } return true; };
  // 장비 창 자리: 캔버스 바로 아래(캐릭터 발 밑), 끝 장면에서는 커진 캐릭터 오른쪽
  const placeWin = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; const end = root.classList.contains('end') && !root.classList.contains('mk');
    const k = end ? `${Math.round(r.right + 18)},${Math.round(r.top + r.height * .42)},e` : `${Math.round(r.left + r.width / 2)},${Math.round(r.bottom - r.height * .07)},b,${root.classList.contains('mk') ? 1 : 0},${innerHeight}`; if (k === pr) return; pr = k;
    const [x, y] = k.split(','), hh = eqw.offsetHeight * (root.classList.contains('mk') ? .84 : 1); eqw.style.left = x + 'px'; eqw.style.top = Math.min(+y, innerHeight - hh - 10) + 'px'; eqw.classList.toggle('side', end); };
  const rimTo = new T.Color(0xc9b8ff), rimBase = new T.Color(LT ? 0xb7a8ff : 0xc9b8ff), ga = new T.Color();
  let win = 0, winAt = 0, spinA = 0, endP = 0, castT = -1, T_ = 0;
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; T_ = t;
    if (!size()) return; placeWin(); if (!(tick++ % 2) || !LIST) read(t);
    if (!ready) { R.render(scene, cam); return; }
    // 다음 물건
    if (!job && Qu.length) start(Qu.shift(), t);
    if (!job && !Qu.length && wantWear) { const e = wantWear; wantWear = null; wear(e); }
    // 날아오는 중이면 손을 앞으로 모아 기다림
    if (!job) { if (inc || Qu.length) { TW.catch = 1; ST.catch += (CATCH_AT - ST.catch) * Math.min(1, dt * 8); } else if (castT < 0 && !win) SHOTS.forEach(n => { TW[n] = 0; }); }
    stepJob(t, dt);
    // 프로젝트를 만들 때(pf:make): 두 손을 머리 위로
    if (mk && !job) { mk = 0; castT = t; only('catch', CATCH_AT); burst(entryW(), 20, 1.2); flash.intensity = 2.5; } if (castT >= 0 && !job) { const u = t - castT; ST.catch = Math.min(42 / FR, CATCH_AT + u * 1.3); TW.catch = u < .9 ? 1 : 0; if (u > 1.2) castT = -1; }
    // 끝 장면: 뛰어올라 완성, 한 바퀴. 7초마다 다시
    const endOn = root.classList.contains('end'); if (endOn && !endP) winAt = t + .6; if (!endOn) winAt = 0; endP = endOn;
    if (endOn && winAt && !job && !Qu.length && !win && t >= winAt) { winAt = 0; win = 1; spinA = 0; only('victory', 0); burst(vA.set(0, 1.4, 0).applyMatrix4(W.matrixWorld), 48, 1.8); flash.intensity = 3; }
    if (win) { ST.victory += dt; spinA = Math.min(1, spinA + dt / 1.25); if (ST.victory > 2.6 || !endOn || job) { win = 0; TW.victory = 0; } }
    mixW(dt); mixer.update(dt);
    // 단계 색: 역량 = 얼굴과 머리, 이력 = 옷, 게임 = 신발과 윤곽 빛, 영화와 책 = 뒤 화면
    lvl = lvl.map((x, i) => x + ((lvT[i] ? 1 : 0) - x) * Math.min(1, dt * 1.6));
    MATS.forEach(({m, c, s}) => { m.color.copy(GREY).lerp(c, ease(lvl[s])); });
    const lvP = Math.max(0, 1 - (t - lvAt) / 1.1); ring2.material.opacity = lvP * .9; ring2.scale.setScalar(1 + (1 - lvP) * .9); ring.material.opacity = .22 + .3 * ease(lvl[2]) + lvP * .4;
    const gv = getComputedStyle(root).getPropertyValue('--ga').trim(); if (gv && !(tick % 30)) { try { ga.set(gv); } catch (e) {} ring.material.color.lerp(ga, .2); }
    rim.color.lerp(scrK >= 0 ? rimTo : rimBase, Math.min(1, dt * 2)); rim.intensity = (LT ? 1.5 : 3.4) * (.7 + .5 * ease(lvl[2]));
    flash.intensity = Math.max(0, flash.intensity - dt * 9); vA.copy(entryW()); vA.y += .3; vA.z += .35; flash.position.copy(vA);
    // 캐릭터 몸: 천천히 숨쉬듯 살짝 돎, 끝에서는 한 바퀴
    W.rotation.y = FACE + Math.sin(t * .35) * .05 + (win ? ease(spinA) * PI * 2 : 0); W.position.y = 0;
    placeAll(t, dt);
    // 뒤 화면
    scrF = Math.min(1, scrF + dt / .7); SCR.forEach((m, i) => { const on = i === scrA && scrK >= 0; const o = on ? ease(scrF) * (LT ? .9 : .82) * (.94 + .06 * Math.sin(t * 7.3) * (1 - scrF)) : (1 - ease(scrF)) * m.material.opacity; m.material.opacity = Math.max(0, o); m.visible = m.material.opacity > .005; m.position.z = on ? -1.6 : -1.62; });
    // 책: 오른쪽 어깨 뒤 위에 떠서 천천히 흔들림, 바꿀 때 한 바퀴
    if (tomeNext && tomeSpin >= .5) { if (tomeE !== tomeNext) { tomeE = tomeNext; coverM.map = btex(tomeE.cover); coverM.needsUpdate = true; } tomeNext = null; }
    tomeSpin = Math.min(1, tomeSpin + dt / .7); tomeV += ((SLOT.tome ? 1 : 0) - tomeV) * Math.min(1, dt * 4); TOME.visible = tomeV > .01;
    if (TOME.visible) { wpos(B.sock_head, vA); TOME.position.copy(vA).add(vB.set(.68, -.12 + Math.sin(t * 1.3) * .05, -.1)); TOME.rotation.set(-.08, -.35 + Math.sin(t * .6) * .12 + ease(tomeSpin) * PI * 2 * (tomeSpin < 1 ? 1 : 0), .1);
      TOME.scale.setScalar(Math.max(.001, tomeV * 1.25)); tomeGlow.rotation.z = t; tomeGlow.material.opacity = .35 + .2 * Math.sin(t * 2); }
    // 빛 알갱이
    let anyB = 0; for (let i = 0; i < NB; i++) { if (bL[i] <= 0) { bP[i * 3 + 1] = -99; continue; } anyB = 1; bL[i] -= dt * 1.4; bV[i * 3 + 1] -= dt * 1.6; for (let k = 0; k < 3; k++) bP[i * 3 + k] += bV[i * 3 + k] * dt; }
    bG.attributes.position.needsUpdate = true; bM.opacity = anyB ? 1 : 0;
    // 받은 물건 이름(머리 위로 든 동안)
    const capOn = !!(job && job.E === capE && (job.ph === 0 || t - job.t1 < .35)); capV += ((capOn ? 1 : 0) - capV) * Math.min(1, dt * 9);
    if (capV > .01 && capE && capE.o) { const s1 = scr(_c.copy(capE.o.position).add(_b.set(0, hold(capE).s * .62 + .08, 0))), s2 = scr(wpos(B.sock_head, _c).add(_b.set(0, .42, 0))), r = cv.getBoundingClientRect(), s = s1 && s2 && s2.y < s1.y ? s2 : s1; if (s) { const x = Math.min(r.right - 90, Math.max(r.left + 90, s.x)); cap.style.transform = `translate(${x}px,${s.y}px) translate(-50%,-100%) translateY(${(1 - capV) * 8}px)`; } }
    cap.style.opacity = capV.toFixed(3);
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
