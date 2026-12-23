// lab/home 오른쪽 캐릭터, 두 번째 판(형락 님 12/11 18:44 "물건이 자석처럼 모이고 뭐가 뭔지 모르고 덕지덕지 붙는 느낌" → 18:49 "진행, 모델과 애니메이션도 고품질로").
// 뼈대와 동작이 있는 모델 하나(char/hero.glb, src/hero_build.py). 구역이 끝나면 그 구역 물건이 하나씩 손으로 날아오고(item.js 가 pfChar.entry() 로 날림),
// 두 손으로 받아 머리 위로 들어 이름을 보여 준 뒤 제자리로 간다. 몸에는 자리마다 하나만(오른손 게임 물건, 왼손 역량 물건, 머리 학사모, 등 배낭),
// 영화는 뒤 화면, 책은 옆에 뜬 책 한 권. 모든 물건은 캐릭터 아래 장비 창 칸을 채운다. 새 물건은 같은 자리의 것을 바꿔 낀다.
// 구역 물건을 다 받으면 그 구역 몫의 색이 입혀진다(회색 → 제 색). 표지나 역량 카드, 장비 칸을 누르면 그 물건으로 바꿔 든다. 끝(:root.end)에서는 뛰어올라 완성.
// 옛 캐릭터는 ?char=old. 만드는 법: src/hero_tpl.js 를 고치고 `python3 src/mk_hero.py`(char.js 의 영화 장면 그림 paint 를 끼워 hero.js 를 만듦).
import * as T from 'three';
import { createWorld } from './world.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const cv = document.getElementById('cc'), QS = new URLSearchParams(location.search), TV = (QS.get('t') || 'c').toLowerCase();
if (QS.get('char') === 'old') import('./char.js');
else if (cv && !(TV && 'abd'.includes(TV))) {
  const root = document.documentElement, LT = root.classList.contains('lt'), PI = Math.PI;
  const cl = x => Math.min(1, Math.max(0, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); }, now0 = () => performance.now();
  const back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  // 무대(형락 님 12/11 21:40 "오른쪽 크기는 줄이고 무대를 넓게, 연출에 힘을"): 그림은 화면 전체 캔버스(#cs)에 그리고, 예전 #cc 는 보이지 않는 틀로만 남겨
  // 캐릭터가 설 자리와 크기(틀)를 CSS 그대로 정한다. 카메라는 틀에 맞춘 시야를 화면 전체로 넓혀(setViewOffset) 빛, 고리, 입자가 틀 밖 무대까지 퍼진다
  const cs = document.createElement('canvas'); cs.id = 'cs'; cs.setAttribute('aria-hidden', 'true'); cv.after(cs);
  new MutationObserver(() => { cs.className = cv.className; }).observe(cv, {attributes: true, attributeFilter: ['class']});
  const R = new T.WebGLRenderer({canvas: cs, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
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
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: radTex(LT ? '#f4f2f8d0' : '#0a1024b0', LT ? '#f4f2f800' : '#0a102400'), transparent: true, opacity: LT ? 1 : .55, depthWrite: false})); shade.position.set(0, 1.45, -1.9); shade.renderOrder = -3; scene.add(shade);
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

  // ───── 효과: 색과 무게가 있는 빛 알갱이, 퍼지는 고리, 떠오르는 글자(주사위 20), 등불 빛, 프리즘 무지개, 흔들림
  const NB = 260, bP = new Float32Array(NB * 3), bV = new Float32Array(NB * 3), bC = new Float32Array(NB * 4), bK = new Float32Array(NB * 3), bL = new Float32Array(NB), bR = new Float32Array(NB), bGr = new Float32Array(NB);
  const bG = new T.BufferGeometry(); bG.setAttribute('position', new T.BufferAttribute(bP, 3)); bG.setAttribute('color', new T.BufferAttribute(bC, 4));
  const bM = new T.PointsMaterial({size: .095, map: radTex('#ffffff', '#ffffff00'), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending}), BUR = new T.Points(bG, bM); BUR.frustumCulled = false; scene.add(BUR); let bI = 0;
  const _col = new T.Color();
  // at 에서 n 개를 sp 빠르기로 사방에 터뜨림. g = 무게(음수면 떠오름), up = 처음 위로 더하는 빠르기, life = 사는 시간(초)
  const burst = (at, n = 22, sp = 1.3, col = 0xffe6b0, g = 1.6, up = .6, life = 1) => { _col.setHex(col); for (let k = 0; k < n; k++) { const i = bI++ % NB, a = Math.random() * PI * 2, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), s = sp * (.5 + Math.random() * .7);
    bP.set([at.x, at.y, at.z], i * 3); bV.set([Math.cos(a) * r * s, u * s + up, Math.sin(a) * r * s], i * 3); bK.set([_col.r, _col.g, _col.b], i * 3); bL[i] = bR[i] = life * (.7 + Math.random() * .3); bGr[i] = g; } };
  const WV = [...Array(8)].map(() => { const m = new T.Mesh(new T.RingGeometry(.9, 1, 64), new T.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})); m.visible = false; scene.add(m); return {m, a: 1, d: 1, r: 1}; });
  let wI = 0;
  const wave = (at, col, r = 1, d = .6, flat = 1) => { const w = WV[wI++ % WV.length]; w.m.position.copy(at); w.m.material.color.setHex(col); w.a = 0; w.d = d; w.r = r; w.m.visible = true; if (flat) w.m.rotation.set(-PI / 2, 0, 0); else w.m.quaternion.copy(cam.quaternion); };
  const pop = document.createElement('p'); pop.id = 'eqpop'; pop.setAttribute('aria-hidden', 'true'); document.body.append(pop);
  const lamp = new T.PointLight(0xffb45a, 0, 2.6, 1.4); scene.add(lamp); let lampB = 0;
  const fl = new T.Vector3(), flashAt = (at, col, i = 2.6) => { fl.copy(at); flash.color.setHex(col); flash.intensity = Math.max(flash.intensity, i); };
  // 구역 완성과 끝 장면: 캐릭터 가슴에서 화면 끝까지 뻗는 빛줄기(형락 님 12/11 21:40 "무대를 넓게, 연출 강화")
  const rayT = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#ffffff80'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 8, 128); return new T.CanvasTexture(c); })();
  const RAYS = new T.Group(); RAYS.visible = false; scene.add(RAYS); let rayK = 1;
  for (let i = 0; i < 18; i++) { const g = new T.PlaneGeometry(1, 1); g.translate(0, .5, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({map: rayT, transparent: true, opacity: 0, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, side: T.DoubleSide}));
    m.rotation.z = i / 18 * PI * 2 + (i % 2) * .07; m.userData.w = .05 + (i % 3) * .04; m.userData.l = .6 + ((i * 7) % 5) * .12; m.renderOrder = 4; RAYS.add(m); }
  const _rv = new T.Vector3(), rays = (at, col, back = .6) => { RAYS.position.copy(at).addScaledVector(cam.getWorldDirection(_rv), back); RAYS.children.forEach(m => m.material.color.setHex(col)); rayK = 0; RAYS.visible = true; };  // 대상 뒤에서 뻗는 후광(앞을 덮지 않게)
  let FAN = null, fanK = 0, fanE = null;
  const mkFan = () => { FAN = new T.Group(); [0xff5a5a, 0xffa94d, 0xffe45c, 0x6be38f, 0x55c6ff, 0xa27bff].forEach((c, i) => { const g = new T.PlaneGeometry(1.5, .045); g.translate(.75, 0, 0);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({color: c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})); m.rotation.z = PI + .5 + (i - 2.5) * .11; FAN.add(m); });
    const g = new T.PlaneGeometry(1.7, .04); g.translate(-.85, 0, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})); m.rotation.z = -PI / 2; m.name = 'beam'; FAN.add(m); FAN.visible = false; scene.add(FAN); };
  let shk = 0, yawV = 0, yawT = 0;

  // ───── 장비 창(캐릭터 아래 DOM): 역량 5, 이력 4, 게임 6, 영화 6, 책 8 칸
  const ROWS = [['skills', '역량'], ['career', '이력'], ['play', '게임'], ['film', '영화'], ['book', '책']];
  const eqw = document.createElement('aside'); eqw.id = 'eqw'; eqw.setAttribute('aria-hidden', 'true');
  eqw.innerHTML = '<p class="eh"><b>장비</b><span class="ec"></span></p>' + ROWS.map(([id, n]) => `<div class="er" data-r="${id}"><i>${n}</i><ol></ol></div>`).join('') + '<p class="en"><b></b><span></span></p>';
  document.body.append(eqw);
  const cap = document.createElement('p'); cap.id = 'eqcap'; cap.setAttribute('aria-hidden', 'true'); cap.innerHTML = '<b></b><span></span>'; document.body.append(cap);
  const enB = eqw.querySelector('.en b'), enS = eqw.querySelector('.en span'), ecn = eqw.querySelector('.ec');
  let lastE = null; const showEn = E => { enB.textContent = E ? E.name : '아직 받은 물건이 없습니다'; enS.textContent = E ? E.sub : '읽고 지나가면 물건이 날아옵니다'; };
  showEn(null);

  // ───── 물건 목록(item.js 의 pfItem.so()): 이름, 출처, 자리
  const rowOf = p => { const s = p.it.sec.id; return s === 'media' ? (p.cv === 1 ? 'book' : 'film') : s; };
  const slotOf = p => { const r = rowOf(p); return r === 'skills' ? 'L' : r === 'play' ? 'R' : r === 'film' ? 'screen' : r === 'book' ? 'tome' : p.gk === 'pack' ? 'back' : p.gk === 'cap' ? 'head' : ''; };
  const srcOf = p => (p.host.getAttribute('aria-label') || ((p.host.querySelector('div h3') || p.host.querySelector('h3') || {}).textContent || '')).trim();
  // 자리별 크기와 드는 법: grip = 쥠(손뼈를 따라 돎), 나머지는 손바닥 위에 떠서 돎. g = 쥐는 점(크기 1 기준), r = 캐릭터 기준 방향
  const HOLD = {axe: {m: 'grip', s: 1.0, g: [0, -.3, 0], r: [.42, 0, 0]}, tri: {s: .46}, bot: {s: .42}, star: {s: .44},
    soul: {s: .34}, d20: {s: .36}, saber: {m: 'grip', s: .75, g: [0, -.36, 0], r: [.42, 0, 0]}, cap: {s: .6, o: [0, .2, -.02], r: [-.16, 0, 0]}, pack: {s: .8, o: [0, -.06, -.1], r: [0, PI, 0]}};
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
  const count = () => { if (!LIST) return; const n = LIST.filter(E => E.cell.classList.contains('f')).length; ecn.textContent = n + ' / ' + LIST.length; eqw.classList.toggle('full', n === LIST.length); dispatchEvent(new Event('pf:got')); };

  // ───── 모델
  let HY = 0, HS = 1;  // 키가 다른 시안: 모델을 HY 만큼 올린다(발이 바닥에). HS = 기본 판(키 2.57) 대비 키, 화면 맞춤에 씀
  let model = null, mixer = null, A = {}, B = {}, MATS = [], straps = [], C = {}, ready = 0, bootAt = 0;
  const SHOTS = ['catch', 'equip_head', 'equip_back', 'swing', 'show', 'victory', 'toss', 'salute', 'read', 'unroll', 'glide', 'heart', 'recall', 'roll', 'twirl', 'spin', 'plant', 'pad', 'think', 'flip', 'raise'], SW = {}, TW = {}, ST = {}; SHOTS.forEach(n => { SW[n] = TW[n] = ST[n] = 0; });
  const FR = 30, CATCH_AT = 15 / FR, LIFT_TOP = 34 / FR;
  // 구역을 끝내면 그 몫이 제 색(역량 = 윗옷, 이력 = 바지와 끈, 게임 = 신발). 얼굴과 머리카락은 처음부터 제 색(회색 얼굴이 석고상처럼 보였음, 형락 님 12/11 "캐릭터 뭔가 이상해")
  const GREY = new T.Color(LT ? 0xa3a6b2 : 0x6f7280), STAGE = {hood: 0, cord: 0, pants: 1, strap: 1, shoe: 2, sole: 2};
  const LD = new GLTFLoader(); LD.setMeshoptDecoder(MeshoptDecoder);
  const HERO = {b: 'char/hero_b.glb', c: 'char/hero_c.glb'}[QS.get('hero')] || 'char/hero.glb';
  LD.load(HERO, g => { model = g.scene; W.add(model); model.updateMatrixWorld(true); { const bb = new T.Box3().setFromObject(model); HY = Math.max(0, -bb.min.y); HS = (bb.max.y - bb.min.y) / 2.57; model.position.y = HY; w = 0; }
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
    SHOTS.forEach(n => { const a = A[n]; if (!a) return; a.setEffectiveWeight(SW[n] * (n === 'show' ? 1 : 1)); a.time = Math.min(a.getClip().duration - 1e-3, Math.max(0, ST[n])); }); };
  const only = (n, t) => { SHOTS.forEach(k => { TW[k] = k === n ? 1 : 0; }); if (n) ST[n] = t; };

  // ───── 자리: 오른손(R), 왼손(L), 머리, 등, 뒤 화면, 책
  const SLOT = {R: null, L: null, head: null, back: null, screen: null, tome: null};
  const qW = Qt(), vA = V(), vB = V(), vC = V(), qA = Qt(), qB = Qt(), eul = new T.Euler();
  const wpos = (o, out) => o.getWorldPosition(out), wqo = (o, out) => o.getWorldQuaternion(out);
  const _a = V(), _b = V(), _c = V(), _q1 = Qt(), _q2 = Qt(), pT = V(), qT = Qt(), _w = V(), _w2 = V(), _qq = Qt(), qWf = Qt();
  // 캐릭터 기준 좌표(앞 +z, 오른손 쪽 +x, 위 +y)를 세계 좌표로
  const wl = (x, y, z, o) => o.set(x, y, z).applyMatrix4(W.matrixWorld);
  const wb = (x, y, z, o) => o.set(x, y + HY, z).applyMatrix4(W.matrixWorld);  // 몸 기준 높이(키가 다른 시안은 HY 만큼 올림)
  const wrot = (rx, ry, rz, o) => o.copy(qWf).multiply(_qq.setFromEuler(eul.set(rx, ry, rz)));
  const lofs = (o, x, y, z) => o.add(_w2.set(x, y, z).applyQuaternion(qWf));
  const hpos = (sd, o) => wpos(sd === 'L' ? B.sock_hand_L : B.sock_hand_R, o);
  const hmid = o => { wpos(B.sock_hand_L, o); wpos(B.sock_hand_R, _w2); return o.add(_w2).multiplyScalar(.5); };
  // 머리 위(모자보다 위): 팔이 짧아 두 손이 머리 옆까지만 올라가므로, 들어 올린 물건은 그 위에 띄운다(머리 속에 묻히면 빛이 얼굴을 덮음)
  const overHead = (o, y = 0) => { wpos(B.sock_head, o); o.y += .74 + y; return lofs(o, 0, 0, .06); };
  const arcTo = (o, a, b, h, k) => o.copy(a).lerp(b, k).add(_w2.set(0, 4 * h * k * (1 - k), 0));
  // 쥔 물건(오른손 손뼈를 따라 돎)
  const gripAt = (E, P, Q) => { const h = hold(E); wpos(B.sock_hand_R, _a); wqo(B.sock_hand_R, _q1); Q.copy(_q1).multiply(C.R).multiply(_q2.setFromEuler(eul.set(...(h.r || [0, 0, 0]))));
    P.copy(_a).add(_c.set(...(h.g || [0, 0, 0])).multiplyScalar(-h.s * (E.fs == null || E.mode !== 'fn' ? 1 : E.fs)).applyQuaternion(Q)); };
  // 손바닥 위에 떠서 천천히 돈다
  const palmAt = (E, sd, P, Q, t) => { const h = hold(E), sx = sd === 'L' ? -1 : 1; hpos(sd, _a); P.copy(_a).add(_c.set(sx * .2, .08 + h.s * .5 + Math.sin(t * 2.1) * .025, -.02).applyQuaternion(qWf));
    Q.copy(qWf).multiply(_q1.setFromEuler(eul.set(.18, t * (E.p.gk === 'star' ? 1.6 : .9), E.p.gk === 'd20' ? t * .7 : 0))); };
  // 물건의 목표 자리(세계 좌표). mode: hands(두 손 사이, 받을 때), handR(오른손에 쥠), slot(제자리), fn(연출마다 정한 길)
  const target = (E, mode, t, outP, outQ) => { const h = hold(E);
    if (mode === 'fn') { if (job && job.E === E && E.fn) E.fn(outP, outQ, job, E); else { outP.copy(E.o.position); outQ.copy(E.o.quaternion); } return; }
    if (mode === 'hands') { hmid(outP).add(_c.set(0, .1 + h.s * .45, .08).applyQuaternion(qWf)); outQ.copy(qWf).multiply(_q1.setFromEuler(eul.set(.2, t * 1.4, 0))); return; }
    if (mode === 'handR' || (mode === 'slot' && E.slot === 'R' && h.m === 'grip')) { gripAt(E, outP, outQ); return; }
    if (E.slot === 'head' || E.slot === 'back') { const s = E.slot === 'head' ? B.sock_head : B.sock_back; wpos(s, _a); wqo(s, _q1); _q1.multiply(C[E.slot]); outQ.copy(_q1).multiply(_q2.setFromEuler(eul.set(...h.r)));
      outP.copy(_a).add(_c.set(...h.o).applyQuaternion(_q1)); return; }
    palmAt(E, E.slot === 'L' ? 'L' : 'R', outP, outQ, t); };
  const obj = E => { if (!E.o) { if (!E.p.gm) return null; const O = new T.Group(), U = unitOf(E.p); O.add(U); O.visible = false; scene.add(O); E.o = O; E.mt = 1; E.mode = ''; E.fp = V(); E.fq = Qt(); E.sc = 0;
      U.updateMatrixWorld(true); E.uy = new T.Box3().setFromObject(U).getSize(V()).y; } return E.o; };
  const goMode = (E, mode) => { const O = obj(E); if (!O || E.mode === mode) return; if (O.visible) { E.fp.copy(O.position); E.fq.copy(O.quaternion); E.mt = 0; } else E.mt = 1; E.mode = mode; O.visible = true; };
  const placeAll = (t, dt) => { if (!LIST) return; LIST.forEach(E => { const O = E.o; if (!O || !O.visible) return;
      if (E.out) { E.sc = Math.max(0, E.sc - dt * 4); O.scale.setScalar(Math.max(1e-3, E.sc * hold(E).s)); if (E.sc <= 0) { O.visible = false; E.out = 0; E.mode = ''; } return; }
      target(E, E.mode, t, pT, qT); E.mt = Math.min(1, E.mt + dt / .3); const k = ease(E.mt);
      O.position.lerpVectors(E.fp, pT, k); O.quaternion.slerpQuaternions(E.fq, qT, k); if (E.mt >= 1) { O.position.copy(pT); O.quaternion.copy(qT); }
      E.sc = Math.min(1, E.sc + dt * 5); const base = E.mode === 'fn' ? hold(E).s * (E.fs == null ? 1 : E.fs) : E.mode === 'hands' || E.mode === 'handR' && E.slot !== 'R' ? Math.min(.5, hold(E).s) : hold(E).s;
      O.scale.setScalar(Math.max(1e-3, back(E.sc) * base * (1 + (E.pop || 0) * .25))); if (E.sv && E.mode === 'fn') O.scale.multiply(E.sv); E.pop = Math.max(0, (E.pop || 0) - dt * 2.5); }); };
  const takeOff = E => { if (E && E.o && E.o.visible) E.out = 1; if (E) E.cell.classList.remove('e'); };
  // 자리에 끼우기(같은 자리의 것은 빼서 칸으로)
  const seat = E => { const s = E.slot; if (!s) return; const old = SLOT[s]; if (old && old !== E) takeOff(old); SLOT[s] = E; E.cell.classList.add('e');
    if (s === 'screen') { screenTo(E.p.card); if (E.o) E.o.visible = false; } else if (s === 'tome') { tomeTo(E); if (E.o) E.o.visible = false; }
    else { goMode(E, 'slot'); E.out = 0; if (s === 'back') straps.forEach(o => { o.visible = true; }); } };
  const unseat = E => { const s = E.slot; if (!s || SLOT[s] !== E) return; takeOff(E); SLOT[s] = null;
    const alt = LIST.filter(x => x !== E && x.slot === s && x.st === 2).pop(); if (alt) seat(alt);
    else { if (s === 'screen') screenOff(); if (s === 'tome') tomeNext = null, tomeV = 0; if (s === 'back') straps.forEach(o => { o.visible = false; }); } };

  // ───── 받기 연출(형락 님 12/11 20:18 "오브젝트마다 연출 다르게"): 날아온 물건(p.eq)을 차례로, 물건마다 정한 연출(PLAY)을 구간 순서대로 돌린다.
  // 구간 S(길이 초, 동작 이름, 시작 프레임, 끝 프레임, 물건 자리, 시작 때 할 일, 매 프레임 할 일). 동작 이름 0 = 기본 자세로, undefined = 앞 동작 그대로.
  // 물건 자리: 'hands' 두 손 사이, 'handR' 오른손에 쥠, 'slot' 제자리, 함수 = 그 구간의 길(P, Q 에 세계 위치와 방향을 씀)
  const Qu = []; let job = null, inc = 0, capV = 0, capE = null, lvl = [0, 0, 0, 0], lvT = [0, 0, 0, 0], lvAt = 0, spinY = 0;
  const S = (d, c, f0, f1, m, on, tk) => ({d, c, f: [f0 || 0, f1 || 0], m, on, tk});
  const flyThumb = (E, from) => { const li = E.cell, b = li.getBoundingClientRect(); if (!E.th || !b.width || !from) { fillCell(E, 1); return; }
    const im = new Image(); im.src = E.th; im.alt = ''; im.className = 'eqfly'; im.style.left = from.x + 'px'; im.style.top = from.y + 'px'; document.body.append(im);
    const dx = b.left + b.width / 2 - from.x, dy = b.top + b.height / 2 - from.y;
    im.animate([{transform: 'translate(-50%,-50%) scale(1.5)', opacity: .9}, {offset: .3, transform: `translate(-50%,-50%) translate(${dx * .15}px,${dy * .15 - 26}px) scale(1.7)`, opacity: 1},
      {transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.72)`, opacity: 1}], {duration: 620, easing: 'cubic-bezier(.45,0,.25,1)'}).onfinish = () => { im.remove(); fillCell(E, 1); }; };
  const scr = v => { const r = cs.getBoundingClientRect(); if (!r.width) return null; const p = v.clone().project(cam); return {x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height}; };
  const popTxt = (s, at, cls) => { const p = scr(at); if (!p) return; pop.textContent = s; pop.style.left = p.x + 'px'; pop.style.top = p.y + 'px'; pop.className = ''; void pop.offsetWidth; pop.className = 'on ' + (cls || ''); };
  // 뒤 배경(aura.js)에 파동: 물건이 자리에 들어가거나 구역을 끝낼 때
  const wv = (at, c, k = .6) => { const p = scr(at); if (p) dispatchEvent(new CustomEvent('pf:wave', {detail: {x: p.x, y: p.y, c, s: k}})); };
  const toCell = E => { if (!E.o || !E.o.visible) { fillCell(E, 1); return; } flyThumb(E, scr(E.o.position)); E.o.visible = false; E.mode = ''; };
  const seatFx = (E, col = 0xffe6b0) => { seat(E); fillCell(E, 1); E.pop = 1; if (E.o && E.o.visible) { burst(E.o.position, 14, .8, col); wv(E.o.position, col, .7); } };
  const every = (J, key, iv, dt, f) => { J[key] = (J[key] || 0) + dt; if (J[key] >= iv) { J[key] = 0; f(); } };
  const once = (J, key, cond, f) => { if (!J[key] && cond) { J[key] = 1; f(); } };
  const keep = (E, J) => { J.p0 = E.o.position.clone(); J.q0 = E.o.quaternion.clone(); };
  const tP = V(), tQ = Qt(), _sv = V();
  const CATCH = (d = .28) => S(d, 'catch', 15, 18, 'hands');
  const SEAT = (d = .35, c, f0, f1, col) => S(d, c, f0, f1, 'slot', E => seatFx(E, col));
  const tomeAt = o => { wpos(B.sock_head, o); return o.add(_w2.set(.68, -.12, -.1)); };
  const SCRP = o => o.set(0, 1.58, -1.6);
  // 영화: 물건이 뒤 화면 속으로 날아들고, 캐릭터가 돌아서서 화면을 봄
  const toScreen = () => [S(.45, 0, 0, 0, (P, Q, J, E) => { const k = ease(J.k); P.copy(J.p0).lerp(SCRP(tP), k); P.y += Math.sin(k * PI) * .35; Q.copy(J.q0); E.fs = J.fs0 * (1 - .9 * k); yawT = -2.2 * Math.min(1, J.k * 1.5); }, (E, J) => { keep(E, J); J.fs0 = E.fs == null ? 1 : E.fs; E.sv = null; }),
    S(.55, undefined, 0, 0, null, E => { const c = FCOL[E.p.card] || 0xffffff; seat(E); fillCell(E, 1); burst(SCRP(tP), 34, 1.3, c, .4, .2, 1.1); flashAt(_w.set(0, 1.6, -1.2), c, 3); wave(SCRP(tP), c, 1.1, .7, 0); wv(SCRP(tP), c, 1.1); }, () => { yawT = -2.2; }),
    S(.35, undefined, 0, 0, null, null, () => { yawT = 0; })];
  const gl = (a, b) => (P, Q, J, E) => { hmid(P); lofs(P, 0, .32, 0); wrot(0, 0, Math.sin(J.T * 2.2) * .08, Q); E.fs = a + (b - a) * ease(J.k); };
  const ht = beat => (P, Q, J, E) => { wb(0, 1.33, .45, P); wrot(0, J.T * .8, 0, Q); const b = beat ? Math.max(0, Math.sin(J.k * PI * 4)) : 0; E.fs = 1 + .35 * b * b; };
  const frost = (E, J, d) => every(J, 'ft', .03, d, () => burst(E.o.position, 2, .2, 0xa8e8ff, .3, 0, .5));
  const inR = (P, Q, J, E) => { hpos('R', P); lofs(P, 0, .06, .04); wrot(J.T * 2, J.T, 0, Q); };
  const inRc = (P, Q, J, E) => { hpos('R', P); lofs(P, 0, .08, .04); wrot(1.2, .4, 0, Q); E.fs = .75; };
  const chest = (P, Q, J, E) => { wb(0, 1.3, .43, P); wrot(.1, 0, Math.sin(J.T * 3) * .15, Q); };
  const sink = (P, Q, J, E) => { P.copy(J.p0); P.y -= J.k * .3; Q.copy(J.q0); E.fs = Math.max(.01, 1 - J.k); };
  const muzzle = E => { const p = _w.set(.55, 0, 0).applyQuaternion(E.o.quaternion).multiplyScalar(hold(E).s).add(E.o.position); burst(p, 12, 1.1, 0xffd36b, .6, .2, .35); wave(p, 0xffe9a8, .35, .25, 0); flashAt(p, 0xffd36b, 3.4); shk = .03; };
  const PADC = [0xff5a6e, 0x5ce38c, 0x5cb8ff, 0xffd45c], STB = [0xffe066, 0x8fd3ff, 0xff8fb3, 0x9dff9a];
  const PLAY = {
    // 역량(왼손): 등불은 켜지며 반딧불, 게임패드는 연타, 말풍선은 번뜩, 깃발은 바닥에 꽂음, 프리즘은 빛을 무지개로 나눔
    lantern: () => [CATCH(), S(1.05, 'show', 0, 22, 'slot', E => { seat(E); fillCell(E, 1); }, (E, J, d) => { lampB = 1.8 * Math.sin(J.k * PI);
        once(J, 'on', J.k > .25, () => { flashAt(E.o.position, 0xffb45a, 2.4); burst(E.o.position, 18, .7, 0xffc46b, -.15, .2, 1.4); });
        every(J, 'ff', .09, d, () => burst(E.o.position, 2, .45, 0xffd27a, -.35, .15, 1.6)); }), S(.5, 'show', 22, 30)],
    pad: () => [CATCH(), S(1.0, 'pad', 0, 30, (P, Q, J, E) => { hmid(P); lofs(P, 0, 0, .03); wrot(-.95, 0, 0, Q); E.fs = 1.35; }, null,
        (E, J, d) => every(J, 'bt', .1, d, () => { J.n = (J.n || 0) + 1; burst(lofs(_w.copy(E.o.position), (J.n % 2 ? 1 : -1) * .16, .06, .02), 3, .5, PADC[J.n % 4], 1.2, .9, .55); })),
      S(.4, 'pad', 30, 38, (P, Q, J, E) => { hmid(P); lofs(P, 0, .04, .03); wrot(-.35, 0, 0, Q); E.fs = 1.35; }, E => { flashAt(E.o.position, 0xa6f0ff, 2.2); PADC.forEach(c => burst(E.o.position, 7, 1.15, c)); wv(E.o.position, 0x72e6d2, .6); }),
      SEAT(.3, 'pad', 38, 44)],
    bubble: () => [S(.3, 'think', 0, 8, (P, Q, J, E) => { P.copy(J.p0).lerp(wb(-.55, 2.72, .3, tP), ease(J.k)); wrot(0, .3, 0, Q); E.fs = .3 + .85 * back(J.k); }, keep),
      S(.45, 'think', 8, 22, (P, Q, J, E) => { wb(-.55, 2.72 + Math.sin(J.T * 5) * .03, .3, P); wrot(0, .3, Math.sin(J.T * 7) * .12, Q); E.fs = 1.15; }),
      S(.35, 'think', 22, 30, (P, Q, J, E) => { wb(-.55, 2.72 + Math.sin(J.k * PI) * .18, .3, P); wrot(0, .3, 0, Q); E.fs = 1.15 + .3 * Math.sin(J.k * PI); },
        E => { burst(E.o.position, 22, 1.2, 0xffffff, .8); flashAt(E.o.position, 0xffffff, 2.4); popTxt('!', _w.copy(E.o.position).add(_w2.set(0, .32, 0)), 'idea'); }),
      SEAT(.45, 'think', 30, 46)],
    flag: () => [CATCH(), S(.5, 'plant', 0, 15, (P, Q, J, E) => { hpos('L', P); lofs(P, 0, hold(E).s * .25, 0); wrot(0, 0, 0, Q); }),
      S(.95, 'plant', 15, 42, (P, Q, J, E) => { E.fs = 1.8; wl(-.6, hold(E).s * 1.8 * E.uy * .5 - .02, .52, P); wrot(0, Math.sin(J.T * 6) * .35 * (1 - J.k * .7), 0, Q); },
        E => { const g = wl(-.6, .02, .52, _w); wave(g, 0xd9c7a8, .9, .6); burst(g, 18, .9, 0xc9b28f, 2.2, .5, .7); shk = .05; flashAt(g, 0xfff1d0, 1.6); }),
      SEAT(.4, 'plant', 42, 50)],
    prism: () => [CATCH(), S(1.25, 'show', 0, 22, 'slot', E => { seat(E); fillCell(E, 1); if (!FAN) mkFan(); fanE = E; },
        (E, J) => { fanK = Math.min(1, J.k * 4) * (J.k > .8 ? (1 - J.k) * 5 : 1); once(J, 'hit', J.k > .2, () => { flashAt(E.o.position, 0xffffff, 2.6); burst(E.o.position, 24, 1, 0xd9ccff); }); }),
      S(.4, 'show', 22, 30, null, null, () => { fanK = 0; })],
    // 이력: 배낭은 등에 메고, 두루마리는 펼쳐 읽고, 학사모는 높이 던졌다 머리로 받고, 군번줄은 가슴에 걸고 경례
    pack: () => [CATCH(), S(.35, 'catch', 18, 28, 'hands'), S(.4, 'equip_back', 6, 16, 'handR'), S(.75, 'equip_back', 16, 36, 'slot', E => { seatFx(E); shk = .03; })],
    scroll: () => [CATCH(), S(1.3, 'unroll', 0, 40, (P, Q, J, E) => { hmid(P); lofs(P, 0, .1, .1); wrot(-.5, 0, 0, Q); E.sv = _sv.set(.35 + .65 * ease(Math.min(1, J.k * 3)), 1, 1); }, null,
        (E, J, d) => every(J, 'gl', .08, d, () => burst(E.o.position, 2, .35, 0xffd98a, -.45, .25, 1.2))),
      S(.45, 'unroll', 40, 56, (P, Q, J, E) => { hmid(P); lofs(P, 0, .1, .1); wrot(-.5, 0, 0, Q); E.sv = _sv.set(.35 + .65 * (1 - ease(J.k)), 1, 1); }), S(.1, 'unroll', 56, 56, null, toCell)],
    cap: () => [S(.3, 'toss', 0, 8, (P, Q) => { hpos('R', P); lofs(P, 0, .1, .05); wrot(.25, 0, 0, Q); }), S(.17, 'toss', 8, 13, (P, Q) => { hpos('R', P); lofs(P, 0, .12, .05); wrot(.25, 0, 0, Q); }),
      S(.78, 'toss', 13, 36, (P, Q, J, E) => { target(E, 'slot', J.T, tP, tQ); arcTo(P, J.p0, tP, 1.0, J.k); Q.copy(tQ).multiply(_qq.setFromEuler(eul.set((1 - ease(J.k)) * PI * 6, 0, 0))); },
        (E, J) => { keep(E, J); burst(E.o.position, 10, .8); }, (E, J, d) => every(J, 'tr', .05, d, () => burst(E.o.position, 1, .15, 0xfff0c0, .2, 0, .6))),
      S(.15, 'toss', 36, 40, 'slot', E => { seatFx(E); [0xff6b8a, 0xffd45c, 0x6be3a0, 0x6bb8ff, 0xc89bff].forEach(c => burst(E.o.position, 7, 1.3, c, 1.4, .9, 1.3)); flashAt(E.o.position, 0xfff0c0, 2.4); }),
      S(.3, 'toss', 40, 48)],
    tags: () => [CATCH(), S(.35, 'salute', 0, 10, chest, E => flashAt(E.o.position, 0xffffff, 1.6)),
      S(1.0, 'salute', 10, 42, chest, null, (E, J, d) => every(J, 'gl', .3, d, () => burst(E.o.position, 4, .4, 0xffffff, 0, 0, .5))), S(.4, 'salute', 42, 54, null, toCell)],
    // 게임(오른손): 트라이포스는 두 손으로 머리 위에 들어 올려 금빛(아이템을 얻는 순간), 하트는 가슴에서 고동, 도끼는 던졌다 되불러 받음, 주사위는 굴려 20, 로봇은 바퀴로 굴러와 뛰어오름, 파워 스타는 하늘에서 떨어져 받아 들고 한 바퀴
    tri: () => [CATCH(), S(.45, 'raise', 0, 14, (P, Q, J, E) => { const k = ease(J.k); overHead(tP); P.copy(J.p0).lerp(tP, k); lofs(P, 0, 0, Math.sin(k * PI) * .3); wrot(0, 0, 0, Q); E.fs = 1 + .5 * k; }, keep),
      S(1.0, 'raise', 14, 40, (P, Q, J, E) => { overHead(P, Math.sin(J.T * 3) * .03); wrot(0, Math.sin(J.T * 1.3) * .22, 0, Q); E.fs = 1.5; },
        E => { const p = E.o.position; rays(p, 0xffd66b); flashAt(_w2.copy(p).add(_w.set(0, .15, .35)), 0xffe08a, 1.6); burst(p, 18, 1.3, 0xffd66b, .2, .3, 1.3); wave(p, 0xffd66b, 1.1, .8, 0); wv(p, 0xffd66b, 1.15); },
        (E, J, d) => every(J, 'sp', .05, d, () => { const p = E.o.position; burst(_w.set(p.x + (Math.random() - .5) * .9, p.y + (Math.random() - .35) * .7, p.z + .1), 1, .1, 0xfff2b0, -.4, .1, 1); })),
      S(.33, 'raise', 40, 50, (P, Q, J, E) => { const k = ease(J.k); overHead(_a); hmid(P); lofs(P, 0, .05, .11); P.lerpVectors(_a, P, k); lofs(P, 0, 0, Math.sin(k * PI) * .3); wrot(0, 0, 0, Q); E.fs = 1.5 - .5 * k; }),
      SEAT(.3, 'raise', 50, 56, 0xffd66b)],
    soul: () => [S(.4, 'heart', 0, 12, ht(0)), S(.65, 'heart', 12, 30, ht(1), null, (E, J) => [.1, .6].forEach((b, i) => once(J, 'b' + i, J.k > b, () => { wave(E.o.position, 0xff3b5c, .45, .5, 0); burst(E.o.position, 10, .6, 0xff4d6d, .5, .2, .7); }))),
      S(.3, 'heart', 30, 37, (P, Q, J, E) => { P.copy(J.p0).lerp(wb(0, 2.45, .5, tP), ease(J.k)); wrot(0, J.T * 3, 0, Q); E.fs = 1.3; }, (E, J) => { keep(E, J); burst(E.o.position, 30, 1.4, 0xff4d6d); flashAt(E.o.position, 0xff3b5c, 3); }),
      SEAT(.36, 'heart', 37, 46, 0xff8095)],
    axe: () => [S(.3, 'recall', 0, 9, 'handR'), S(.17, 'recall', 9, 14, 'handR'),
      S(.42, 'recall', 14, 24, (P, Q, J, E) => { arcTo(P, J.p0, wb(1.85, 2.35, 1.0, tP), .25, 1 - Math.pow(1 - J.k, 2)); wrot(0, 0, -J.T * 20, Q); }, (E, J) => { keep(E, J); burst(E.o.position, 8, .6, 0xcfefff); }, frost),
      S(.32, 'recall', 24, 33, (P, Q, J, E) => { gripAt(E, tP, tQ); const k = J.k * J.k; P.copy(wb(1.85, 2.35, 1.0, _w)).lerp(tP, k); Q.copy(tQ).multiply(_qq.setFromEuler(eul.set(0, 0, (1 - k) * PI * 5))); }, null, frost),
      S(.3, 'recall', 33, 42, 'handR', E => { hpos('R', _w); burst(_w, 40, 1.6, 0x9fe3ff, 1.2, .5, 1); wave(_w, 0x9fe3ff, .8, .5, 0); shk = .08; flashAt(_w, 0x9fe3ff, 3.2); E.pop = 1; }),
      S(.8, 'swing', 0, 26, 'slot', E => { seat(E); fillCell(E, 1); }, (E, J) => once(J, 'sw', J.k > .45, () => { burst(E.o.position, 26, 1.3, 0xbff0ff, 1.5, .3, .8); wave(wl(.3, .03, .8, _w), 0x9fe3ff, 1.2, .6); }))],
    d20: () => [CATCH(), S(.33, 'roll', 0, 10, inR), S(.17, 'roll', 10, 15, inR),
      S(.8, 'roll', 15, 36, (P, Q, J, E) => { const k = J.k, h = hold(E).s * .5, a = wl(.1, h, .95, _a), b = wl(.2, h, 1.12, _b), c = wl(.26, h, 1.2, _c);
          if (k < .42) arcTo(P, J.p0, a, .12, k / .42); else if (k < .72) arcTo(P, a, b, .16, (k - .42) / .3); else if (k < .9) arcTo(P, b, c, .05, (k - .72) / .18); else P.copy(c);
          const r = 1 - Math.pow(1 - k, 2); wrot(r * 11, r * 5, r * 7, Q); }, keep, (E, J) => [.42, .72].forEach((b, i) => once(J, 'bn' + i, J.k > b, () => burst(E.o.position, 6, .5, 0xd9d0ff, 2, .4, .5)))),
      S(.5, 'roll', 36, 40, (P, Q, J, E) => { wl(.26, hold(E).s * .5 + Math.sin(Math.min(1, J.k * 2.5) * PI) * .08, 1.2, P); Q.copy(J.q0); }, (E, J) => { keep(E, J); popTxt('20', _w.copy(E.o.position).add(_w2.set(0, .45, 0)), 'crit');
          burst(E.o.position, 34, 1.3, 0xffd45c, 1.4, .8, 1.1); wave(E.o.position, 0xffd45c, .7, .6); flashAt(E.o.position, 0xffc94d, 3); }),
      SEAT(.35, 0)],
    bot: () => [S(1.05, 0, 0, 0, (P, Q, J, E) => { const k = J.k, h = hold(E).s * 1.6 * E.uy * .5 + .01; E.fs = 1.6;
          if (k < .25) { arcTo(P, J.p0, wl(-1.45, h, .85, tP), .35, ease(k / .25)); wrot(0, PI / 2, 0, Q); }
          else { wl(-1.45 + 2.05 * ease((k - .25) / .75), h + Math.abs(Math.sin(J.T * 16)) * .015, .85, P); wrot(0, PI / 2, Math.sin(J.T * 9) * .1, Q); }
          yawT = -.5 + k * .8; }, keep, (E, J, d) => { if (J.k > .25) every(J, 'ds', .05, d, () => { const p = E.o.position; burst(_w.set(p.x, p.y - hold(E).s * 1.6 * E.uy * .5, p.z), 2, .25, 0xc9b28f, -.3, .1, .7); }); }),
      S(.75, 0, 0, 0, (P, Q, J, E) => { const k = J.k, h = hold(E).s * 1.6 * E.uy * .5 + .01; wl(.6, h + Math.abs(Math.sin(Math.min(1, k * 1.25) * PI * 2)) * .2, .85, P);
          wrot(0, PI / 2 * (1 - ease(Math.min(1, k * 3))), Math.sin(k * PI * 5) * .3 * (1 - k), Q); E.fs = 1.6; yawT = .3 * (1 - k); },
        E => { popTxt('!', _w.copy(E.o.position).add(_w2.set(0, .5, 0)), 'idea'); burst(E.o.position, 28, 1.2, 0xffd02e, 1.4, .8, 1.1); flashAt(E.o.position, 0xffe066, 2.2); wave(wl(.6, .02, .85, _w), 0xffd02e, .8, .6); wv(E.o.position, 0xffd02e, .8); }),
      SEAT(.35, 'catch', 15, 18, 0xffd02e)],
    star: () => [S(.75, 'raise', 0, 14, (P, Q, J, E) => { const k = J.k; if (k < .45) arcTo(P, J.p0, wb(.1, 3.55, .45, tP), .25, ease(k / .45)); else { const u = (k - .45) / .55; overHead(tP); P.copy(wb(.1, 3.55, .45, _a)).lerp(tP, u * u); }
          wrot(0, J.T * 16, 0, Q); E.fs = 1.25; }, keep, (E, J, d) => every(J, 'tr', .03, d, () => { J.n = (J.n || 0) + 1; burst(E.o.position, 1, .15, STB[J.n % 4], .2, 0, .8); })),
      S(.8, 'raise', 14, 36, (P, Q, J, E) => { overHead(P, Math.sin(J.T * 4) * .03); wrot(0, J.T * 6 * (1 - J.k * .6), 0, Q); E.fs = 1.45; },
        E => { const p = E.o.position; flashAt(p, 0xffe066, 2.0); burst(p, 24, 1.4, 0xffe066, .4, .4, 1.2); STB.forEach(c => burst(p, 8, 1.6, c, 1, .6, 1.1)); wave(p, 0xffe066, 1.0, .7, 0); wv(p, 0xffe066, 1.1); }),
      S(.85, 'spin', 0, 34, (P, Q, J, E) => { const a = ease(J.k) * PI * 2 + PI / 2, r = .75; wb(Math.cos(a) * r, 2.3 + Math.sin(J.k * PI) * .25, Math.sin(a) * r * .8 + .1, P); wrot(0, J.T * 5, 0, Q); E.fs = 1.1; },
        null, (E, J, d) => { spinY = ease(J.k) * PI * 2; every(J, 'st', .035, d, () => { J.n = (J.n || 0) + 1; burst(E.o.position, 1, .22, STB[J.n % 4], .1, 0, .7); }); }),
      SEAT(.3, 'spin', 34, 40, 0xffe066)],
    // 영화: 물건마다 한 장면(빛 검 켜고 휘두르기, 캠핑카 지나가기, 동전 튕기기, 자유의 여신상이 눈앞에서 거꾸로 뒤집힘, 철 왕좌가 불티 속에 솟음, 트로이 목마가 굴러 지나감) → 뒤 화면 속으로
    saber: () => [CATCH(), S(.5, 'catch', 18, 30, (P, Q, J, E) => { hmid(P); lofs(P, 0, .45, .05); wrot(0, 0, 0, Q); E.fs = 1.2; }, E => { flashAt(E.o.position, 0x58b8ff, 3.2); burst(E.o.position, 30, 1.2, 0x7cc8ff, .6, .3, .9); wave(E.o.position, 0x58b8ff, .6, .45, 0); }),
      S(.75, 'swing', 0, 26, (P, Q, J, E) => { E.fs = 1.2; gripAt(E, P, Q); }, null, (E, J, d) => { flashAt(E.o.position, 0x58b8ff, 1.4); every(J, 'sb', .025, d, () => burst(E.o.position, 2, .25, 0x7cc8ff, 0, 0, .35)); }), ...toScreen()],
    rv: () => [CATCH(), S(1.25, 0, 0, 0, (P, Q, J, E) => { const k = J.k, h = hold(E).s * 1.5 * E.uy * .5 + .02; if (k < .22) arcTo(P, J.p0, wl(-1.5, h, .95, tP), .2, ease(k / .22)); else wl(-1.5 + 3 * (k - .22) / .78, h + Math.abs(Math.sin(J.T * 22)) * .012, .95, P);
          wrot(0, 0, 0, Q); E.fs = 1.5; yawT = -.6 + k; }, keep, (E, J, d) => { if (J.k > .22) every(J, 'ds', .05, d, () => { const p = E.o.position; burst(_w.copy(p).add(lofs(_w2.set(0, 0, 0), -.38, -.1, 0)), 2, .25, 0xc9a77a, -.3, .1, .8); }); }), ...toScreen()],
    coin: () => [CATCH(), S(.3, 'flip', 0, 9, inRc), S(.7, 'flip', 9, 31, (P, Q, J, E) => { hpos('R', tP); lofs(tP, 0, .08, .04); arcTo(P, J.p0, tP, 1.15, J.k); wrot(J.k * PI * 9, .4, 0, Q); E.fs = .75; }, keep,
        (E, J) => once(J, 'tp', J.k > .5, () => { burst(E.o.position, 14, .7, 0xffd45c, .3, 0, .8); flashAt(E.o.position, 0xffd45c, 2); })),
      S(.35, 'flip', 31, 40, inRc, E => { burst(E.o.position, 18, .9, 0xffe08a); E.pop = 1; }), ...toScreen()],
    liberty: () => [CATCH(), S(1.7, 0, 0, 0, (P, Q, J, E) => { const k = J.k, FS = 4, H = hold(E).s * FS * E.uy, a = ease(Math.min(1, k / .22)), f = k < .42 ? 0 : ease(Math.min(1, (k - .42) / .4));
          E.fs = 1 + (FS - 1) * a; wl(1.0, H * .5 + Math.sin(f * PI) * .35, .4, tP); P.copy(J.p0).lerp(tP, a); if (a < 1) P.y += Math.sin(a * PI) * .4; wrot(0, -.35, PI * (1 - f), Q); yawT = .5 * Math.min(1, k * 3); },
        keep, (E, J, d) => { once(J, 'ld', J.k > .22, () => { wl(1.0, .03, .4, _w); burst(_w, 18, .9, 0xcfd6dc, .5, .1, .9); wave(_w, 0x8fe0c4, .8, .5, 0); flashAt(_w2.copy(E.o.position).add(_w.set(0, .5, .3)), 0xffc23f, 1.6); });
          once(J, 'fl', J.k > .82, () => { flashAt(E.o.position, 0xffc23f, 2.6); burst(E.o.position, 26, 1.1, 0x8fe0c4, .2, .3, 1.1); wave(E.o.position, 0x4fa88c, .9, .6, 0); wv(E.o.position, 0x4fa88c, .8); });
          every(J, 'mi', .06, d, () => burst(_w.copy(E.o.position).add(_w2.set((Math.random() - .5) * 1.2, (Math.random() - .5) * 1.5, -.2)), 1, .12, 0xd8efe6, -.1, .05, 1.2)); }), ...toScreen()],
    throne: () => [CATCH(), S(.3, 0, 0, 0, sink, keep), S(1.1, 0, 0, 0, (P, Q, J, E) => { const k = ease(J.k), H = hold(E).s * 4.5 * E.uy; wl(-1.32, H * k * .5, .12, P); wrot(0, .5, 0, Q); E.fs = 4.5; E.sv = _sv.set(1, Math.max(.02, k), 1); yawT = -.45 * Math.min(1, J.k * 3); },
        E => { const g = wl(-1.3, .02, .15, _w); wave(g, 0xff8a3d, 1.4, .8); flashAt(g, 0xff8a3d, 2.6); shk = .06; },
        (E, J, d) => { every(J, 'em', .035, d, () => burst(wl(-1.3 + (Math.random() - .5) * 1.4, .1 + Math.random() * .3, .15 + (Math.random() - .5) * .5, _w), 2, .3, Math.random() < .5 ? 0xff8a3d : 0xffd27a, -.9, .3, 1.1));
          every(J, 'gw', .22, d, () => flashAt(wl(-.95, .6, .9, _w2), 0xff9a4d, 1.5));
          once(J, 'gl', J.k > .85, () => { flashAt(E.o.position, 0xdfe8ff, 2.2); burst(E.o.position, 14, .9, 0xdfe8ff, .5, .3, .6); }); }), ...toScreen()],
    horse: () => [CATCH(), S(1.35, 0, 0, 0, (P, Q, J, E) => { const k = J.k, h = hold(E).s * 2.1 * E.uy * .5 + .02; if (k < .2) { arcTo(P, J.p0, wl(1.55, h, .95, tP), .2, ease(k / .2)); wrot(0, PI, 0, Q); }
          else { wl(1.55 - 3.1 * (k - .2) / .8, h + Math.abs(Math.sin(J.T * 14)) * .012, .95, P); wrot(0, PI, Math.sin(J.T * 7) * .04, Q); }
          E.fs = 2.1; yawT = .6 - k * 1.2; }, keep, (E, J, d) => { if (J.k > .2) every(J, 'ds', .05, d, () => { const p = E.o.position; burst(_w.copy(p).add(lofs(_w2.set(0, 0, 0), .5, -hold(E).s * .6, 0)), 2, .28, 0xc9a77a, -.3, .1, .8); }); }), ...toScreen()],
    // 책: 두 손으로 펴 읽으면 빛 알갱이가 머리로 오르고, 옆에 뜬 책으로 날아감
    book: () => [CATCH(.22), S(.95, 'read', 0, 40, (P, Q, J, E) => { hmid(P); lofs(P, 0, .1, .1); wrot(-1.1, 0, 0, Q); }, null,
        (E, J, d) => every(J, 'pg', .07, d, () => { burst(E.o.position, 1, .35, 0xfff6e0, -.2, .3, .8); wpos(B.sock_head, _w); burst(_w.add(_w2.set((Math.random() - .5) * .3, .35, 0)), 1, .15, 0xffd98a, -.5, .1, .9); })),
      S(.45, 'read', 40, 58, (P, Q, J, E) => { const k = ease(J.k); P.copy(J.p0).lerp(tomeAt(tP), k); P.y += Math.sin(k * PI) * .25; Q.copy(J.q0); E.fs = 1 - .3 * k; }, keep),
      S(.12, 'read', 58, 60, null, E => { seat(E); fillCell(E, 1); burst(tomeAt(_w), 22, .9, 0xffd98a); flashAt(_w, 0xffd98a, 1.6); })],
    def: E => [CATCH(), S(.6, 'catch', 18, 34, 'hands'), E.slot ? SEAT(.4, 0) : S(.3, 0, 0, 0, null, toCell)],
  };
  const next = J => { J.i++; J.u = 0; J.k = 0; const g = J.segs[J.i]; if (!g) return 0; if (g.c) only(g.c, g.f[0] / FR); else if (g.c === 0) only(null);
    if (g.m) { const E = J.E; E.mode = '~'; if (typeof g.m === 'function') { E.fn = g.m; goMode(E, 'fn'); } else goMode(E, g.m); } if (g.on) g.on(J.E, J); return 1; };
  const reset = () => { yawT = 0; spinY = 0; fanK = 0; fanE = null; lampB = 0; };
  const done = J => { const E = J.E; job = null; reset(); E.fs = 1; E.sv = null; E.st = 2;
    if (E.o && E.o.visible && !E.out) { if (E.slot && SLOT[E.slot] === E && E.slot !== 'screen' && E.slot !== 'tome') goMode(E, 'slot'); else if (E.mode !== 'slot') toCell(E); }
    if (!E.cell.classList.contains('f')) fillCell(E, 1); };
  const RCOL = {skills: 0xff9cc0, career: 0xffd27a, play: 0x72e6d2, film: 0x9ab8ff, media: 0x9ab8ff, book: 0xc8b6ff};  // 받기 시작 빛: 줄마다 색(흰 덩어리가 물건을 가리지 않게)
  const start = (E, t, user) => { if (!E.p.gm) { flyThumb(E, entry()); if (E.slot) seat(E); E.st = 2; lastE = E; showEn(E); return; }
    obj(E); E.fs = 1; E.sv = null; E.out = 0; const was = user && E.o.visible; E.mode = ''; goMode(E, 'hands');
    if (!was) { E.o.position.copy(entryW()); E.fp.copy(E.o.position); E.fq.copy(E.o.quaternion); E.mt = 0; E.sc = .35; } E.pop = 1;
    job = {E, segs: (PLAY[E.p.gk] || (E.row === 'book' ? PLAY.book : PLAY.def))(E), i: -1, u: 0, T: 0, k: 0, sp: 1, user};
    { const c = RCOL[E.row] || 0xffe2a8; burst(E.o.position, 12, 1.4, c, .9, .4, .8); flashAt(_w2.copy(E.o.position).add(_w.set(0, .2, .5)), 0xffe2a8, 1.2); wv(E.o.position, c, .45); } capE = E; cap.querySelector('b').textContent = E.name; cap.querySelector('span').textContent = E.sub; lastE = E; showEn(E); next(job); };
  const stepJob = (t, dt) => { const J = job; if (!J) return; const pi = window.pfItem, wq = Qu.length + (pi && pi.wait ? pi.wait() : 0); J.sp = wq > 4 ? 1.7 : wq > 1 ? 1.3 : 1; const d = dt * J.sp; J.u += d; J.T += d; let g = J.segs[J.i];
    while (g && J.u >= g.d) { const over = J.u - g.d; if (g.c) ST[g.c] = g.f[1] / FR; if (g.tk) { J.k = 1; g.tk(J.E, J, 0); } if (!next(J)) { done(J); return; } J.u = over; g = J.segs[J.i]; }
    J.k = cl(J.u / g.d); if (g.c) { TW[g.c] = 1; ST[g.c] = (g.f[0] + (g.f[1] - g.f[0]) * J.k) / FR; } if (g.tk) g.tk(J.E, J, d); };
  // 표지, 역량 카드, 장비 칸을 누르면 그 물건의 연출을 다시 보여 주고 그 물건으로 바꿔 든다(이미 받은 것만)
  let wantWear = null;
  const wear = E => { if (!E || E.st !== 2) return; if (job || Qu.length) { wantWear = E; return; } start(E, T_, 1); };
  addEventListener('pf:pick', e => { const d = e.detail || {}; if (!LIST || !d.user) return; const E = BY.get(d.el); if (E) wear(E); });
  let mk = 0; addEventListener('pf:make', () => { mk = 1; });

  // 들어오는 물건이 손에 닿을 화면 위치(item.js 가 이리로 날린다): 두 손을 모은 자리
  const ENT = new T.Vector3(0, 1.48, .62), entryW = () => { W.updateMatrixWorld(true); return W.localToWorld(ENT.clone().setY(1.48 + HY)); };
  const entry = () => { const r = cs.getBoundingClientRect(); if (!r.width) return null; const v = entryW().project(cam); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height}; };
  // 밀린 물건(읽는 줄을 이미 한참 지난 것): 받기 연출 없이 바로 자리로, 칸에는 썸네일이 날아감
  const quick = E => { E.st = 2; lastE = E; showEn(E); const at = entryW(); flyThumb(E, scr(at)); if (E.slot) { seat(E); if (E.o && E.o.visible) { E.fp.copy(at); E.mt = 0; E.sc = .4; E.pop = 1; } }
    burst(at, 10, .9, FCOL[E.p.card] && E.row === 'media' ? FCOL[E.p.card] : 0xffe6b0, .8, .3, .7); wv(at, 0xffe2a8, .3); };
  // 지금 하는 연출이 lead 초 안에 끝나는지(item.js 가 다음 물건을 그때 날린다)
  const left = () => { const J = job; if (!J) return 0; let s = J.segs[J.i] ? J.segs[J.i].d - J.u : 0; for (let i = J.i + 1; i < J.segs.length; i++) s += J.segs[i].d; return s / (J.sp || 1); };
  const idle = (lead = 0) => !!ready && !!LIST && !Qu.length && !wantWear && !LIST.some(E => E.p.eq && !E.st) && (!job || left() <= lead);
  // 구역별 받은 수(목차 toc.js 가 씀): {skills: [받은 수, 전체], ...}
  /* 목차의 받은 수도 장비 창과 같은 기준(장비 칸에 들어간 것)으로 센다. 전에는 받기 시작한 것(st 2)을 세서 연출 중에 두 숫자가 달랐다(12/12 점검 3번) */
  const got = () => { const o = {}; (LIST || []).forEach(E => { const id = E.p.it.sec.id, x = o[id] || (o[id] = [0, 0]); x[1]++; if (E.cell.classList.contains('f')) x[0]++; }); return o; };
  window.pfChar = {entry, idle, got, fig: () => lvl.filter(x => x >= 1).length, dbg: () => ({LIST, SLOT, job, Qu, lvl, SW, ST, A, TOME, coverM, tomeE: () => tomeE, C, B, W, mixer, HY, HS})};

  // ───── 상태 읽기: 받은 것(p.eq)을 차례에 넣고, 위로 올려 되돌아간 것은 뺀다. 처음 열 때 이미 지난 구역은 바로 다 낀다
  const SECS = ['skills', 'career', 'play', 'media'], SECC = [0xff9cc0, 0xffd27a, 0x72e6d2, 0x9ab8ff];
  const read = t => { if (!LIST) { if (!build()) return; count(); } inc = 0; const boot = now0() - bootAt < 900, nw = now0();
    LIST.forEach(E => { if (!E.th && E.p.gm && !E.cover) thumb(E); }); if (!ready) return;
    LIST.forEach(E => { const p = E.p, eq = !!p.eq;
      if (p.f0 && !eq && nw - p.f0 > 300) inc = 1;
      if (E.st === 2 && E.slot && SLOT[E.slot] === E && !E.o && p.gm && E.slot !== 'screen' && E.slot !== 'tome') { goMode(E, 'slot'); if (E.o) { E.mt = 1; E.sc = 1; } }
      if (eq && !E.st) { if (boot) { E.st = 2; fillCell(E, 0); if (E.slot) { seat(E); E.mt = 1; E.sc = 1; } } else if (p.qk) quick(E); else { E.st = 1; Qu.push(E); } }
      else if (!eq && E.st) { const i = Qu.indexOf(E); if (i >= 0) Qu.splice(i, 1); if (job && job.E === E) { job = null; reset(); SHOTS.forEach(n => { TW[n] = 0; }); }
        if (E.o) E.o.visible = false; unseat(E); E.st = 0; emptyCell(E); if (lastE === E) { lastE = null; showEn(null); } } });
    // 구역 단계: 그 구역 물건을 다 받았으면 색과 빛
    SECS.forEach((id, i) => { const es = LIST.filter(E => E.p.it.sec.id === id); const done = es.length && es.every(E => E.st === 2); const was = lvT[i]; lvT[i] = done ? 1 : 0;
      if (done && !was && !boot) { lvAt = t; burst(vA.set(0, 1.2, 0).applyMatrix4(W.matrixWorld), 34, 1.7, SECC[i], 1.2, .5, 1.1); flashAt(_w2.copy(vA).add(_w.set(0, .3, .6)), SECC[i], 1.5); wv(vA, SECC[i], 1.35); rays(vA, SECC[i]); } if (boot && done) lvl[i] = 1; }); };

  // ───── 크기와 카메라
  let w = 0, h = 0, last = 0, tick = 0, pr = '';
  let fk = '';
  const size = () => { const a = cs.clientWidth, b = cs.clientHeight, F = cv.getBoundingClientRect(), G = cs.getBoundingClientRect(); if (!a || !b || !F.width || !F.height) return false;
    if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); fk = ''; }
    const k = [F.left, F.top, F.width, F.height, G.left, G.top].map(Math.round).join(',') + ',' + HS; if (k === fk) return true; fk = k;
    { cam.aspect = F.width / F.height; cam.setViewOffset(F.width, F.height, G.left - F.left, G.top - F.top, G.width, G.height);
      const tv = Math.tan(cam.fov * PI / 360), d = Math.max(3.55 * HS / 2 / tv, 2.5 / 2 / (tv * cam.aspect)); cam.position.set(0, 1.52 * HS, d); cam.lookAt(0, 1.42 * HS, 0); cam.updateProjectionMatrix();
      const dz = d + 1.6, vh = 2 * dz * tv, sh = Math.min(vh * .62, vh * cam.aspect * .82 / .8); SCR.forEach(m => { m.scale.set(sh * .8 / 1, sh / 1.25, 1); m.position.y = 1.58; }); const zz = d + 1.9; shade.scale.set(2 * zz * tv * cam.aspect * 1.25, 2 * zz * tv * .95, 1); } return true; };
  // 장비 창 자리: 캔버스 바로 아래(캐릭터 발 밑), 끝 장면에서는 커진 캐릭터 오른쪽
  const placeWin = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; const end = root.classList.contains('end') && !root.classList.contains('mk');
    const k = end ? `${Math.round(r.right + 18)},${Math.round(r.top + r.height * .42)},e` : `${Math.round(r.left + r.width / 2)},${Math.round(r.bottom - r.height * .07)},b,${root.classList.contains('mk') ? 1 : 0},${innerHeight}`; if (k === pr) return; pr = k;
    const [x, y] = k.split(','), col = document.querySelector('.main .sec'), cr = col ? col.getBoundingClientRect().right : 0, room = Math.min(innerWidth - x, x - cr) * 2 - 16;
    const es = end ? 1 : Math.max(.6, Math.min(1, room / 218)); eqw.style.setProperty('--eqs', es.toFixed(3));
    const hh = eqw.offsetHeight * es * (root.classList.contains('mk') ? .84 : 1); eqw.style.left = x + 'px'; eqw.style.top = Math.min(+y, innerHeight - hh - 10) + 'px'; eqw.classList.toggle('eqside', end); };
  const rimTo = new T.Color(0xc9b8ff), rimBase = new T.Color(LT ? 0xb7a8ff : 0xc9b8ff), ga = new T.Color();
  let win = 0, winAt = 0, spinA = 0, endP = 0, castT = -1, T_ = 0;
  const world = root.classList.contains('orbit') && createWorld(scene, W, cv, radTex);
  if (world) {
    ring.visible = ring2.visible = shade.visible = false;
    Object.assign(window.pfChar, world.controls);
  }
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; T_ = t;
    if (!size()) return;
    if (world) {
      if (!LIST) build();
      if (ready) { world.pose(t,A,only); mixW(dt); mixer.update(dt); }
      world.frame(t, dt, LIST, HS, model);
      if (!root.classList.contains('folio') || root.classList.contains('on-tour') || root.classList.contains('end')) R.render(scene,cam);
      return;
    }
    placeWin(); if (!(tick++ % 2) || !LIST) read(t);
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
    if (endOn && winAt && !job && !Qu.length && !win && t >= winAt) { winAt = 0; win = 1; spinA = 0; only('victory', 0); burst(vA.set(0, 1.4, 0).applyMatrix4(W.matrixWorld), 48, 1.8); flashAt(_w2.copy(vA).add(_w.set(0, .3, .6)), 0xffe6a0, 1.8); wv(vA, 0xffe6a0, 1.6); rays(vA, 0xffe6a0); }
    if (win) { ST.victory += dt; spinA = Math.min(1, spinA + dt / 1.25); if (ST.victory > 2.6 || !endOn || job) { win = 0; TW.victory = 0; } }
    mixW(dt); mixer.update(dt);
    // 단계 색: 역량 = 얼굴과 머리, 이력 = 옷, 게임 = 신발과 윤곽 빛, 영화와 책 = 뒤 화면
    lvl = lvl.map((x, i) => x + ((lvT[i] ? 1 : 0) - x) * Math.min(1, dt * 1.6));
    MATS.forEach(({m, c, s}) => { m.color.copy(GREY).lerp(c, ease(lvl[s])); });
    const lvP = Math.max(0, 1 - (t - lvAt) / 1.1); ring2.material.opacity = lvP * .9; ring2.scale.setScalar(1 + (1 - lvP) * .9); ring.material.opacity = .22 + .3 * ease(lvl[2]) + lvP * .4;
    const gv = getComputedStyle(root).getPropertyValue('--ga').trim(); if (gv && !(tick % 30)) { try { ga.set(gv); } catch (e) {} ring.material.color.lerp(ga, .2); }
    rim.color.lerp(scrK >= 0 ? rimTo : rimBase, Math.min(1, dt * 2)); rim.intensity = (LT ? 1.5 : 3.4) * (.7 + .5 * ease(lvl[2]));
    flash.intensity = Math.max(0, flash.intensity - dt * 9); flash.position.copy(fl);
    const lnE = SLOT.L && SLOT.L.p.gk === 'lantern' && SLOT.L.o && SLOT.L.o.visible && !SLOT.L.out ? SLOT.L : null; lamp.intensity += ((lnE ? .9 : 0) + lampB - lamp.intensity) * Math.min(1, dt * 6); if (lnE) lamp.position.copy(lnE.o.position);
    // 캐릭터 몸: 천천히 숨쉬듯 살짝 돎, 끝에서는 한 바퀴
    yawV += (yawT - yawV) * Math.min(1, dt * 5); shk = Math.max(0, shk - dt * .25);
    W.rotation.y = FACE + Math.sin(t * .35) * .05 + yawV + spinY + (win ? ease(spinA) * PI * 2 : 0); W.position.set(Math.sin(t * 73) * shk, 0, 0); W.updateMatrixWorld(); W.getWorldQuaternion(qWf);
    placeAll(t, dt);
    // 뒤 화면
    scrF = Math.min(1, scrF + dt / .7); SCR.forEach((m, i) => { const on = i === scrA && scrK >= 0; const o = on ? ease(scrF) * (LT ? .9 : .82) * (.94 + .06 * Math.sin(t * 7.3) * (1 - scrF)) : (1 - ease(scrF)) * m.material.opacity; m.material.opacity = Math.max(0, o); m.visible = m.material.opacity > .005; m.position.z = on ? -1.6 : -1.62; });
    // 책: 오른쪽 어깨 뒤 위에 떠서 천천히 흔들림, 바꿀 때 한 바퀴
    if (tomeNext && tomeSpin >= .5) { if (tomeE !== tomeNext) { tomeE = tomeNext; coverM.map = btex(tomeE.cover); coverM.needsUpdate = true; } tomeNext = null; }
    tomeSpin = Math.min(1, tomeSpin + dt / .7); tomeV += ((SLOT.tome ? 1 : 0) - tomeV) * Math.min(1, dt * 4); TOME.visible = tomeV > .01;
    if (TOME.visible) { wpos(B.sock_head, vA); TOME.position.copy(vA).add(vB.set(.68, -.12 + Math.sin(t * 1.3) * .05, -.1)); TOME.rotation.set(-.08, -.35 + Math.sin(t * .6) * .12 + ease(tomeSpin) * PI * 2 * (tomeSpin < 1 ? 1 : 0), .1);
      TOME.scale.setScalar(Math.max(.001, tomeV * 1.25)); tomeGlow.rotation.z = t; tomeGlow.material.opacity = .35 + .2 * Math.sin(t * 2); }
    // 빛 알갱이(색은 남은 시간만큼 옅어짐), 퍼지는 고리, 프리즘 무지개
    let anyB = 0; for (let i = 0; i < NB; i++) { if (bL[i] <= 0) { bP[i * 3 + 1] = -99; continue; } anyB = 1; bL[i] -= dt; bV[i * 3 + 1] -= dt * bGr[i]; const f = Math.max(0, bL[i] / bR[i]);
      for (let k = 0; k < 3; k++) { bP[i * 3 + k] += bV[i * 3 + k] * dt; bC[i * 4 + k] = bK[i * 3 + k]; } bC[i * 4 + 3] = f; }
    bG.attributes.position.needsUpdate = true; bG.attributes.color.needsUpdate = true; BUR.visible = !!anyB;
    if (RAYS.visible) { rayK += dt / 1.6; if (rayK >= 1) RAYS.visible = false; else { const e = 1 - Math.pow(1 - rayK, 3), o = Math.pow(1 - rayK, 1.5) * .55 * Math.min(1, rayK * 8); RAYS.quaternion.copy(cam.quaternion); RAYS.rotateZ(rayK * .35);
      RAYS.children.forEach(m => { m.scale.set(m.userData.w * (1 + e * 1.5), (.6 + 9 * e) * m.userData.l * HS, 1); m.material.opacity = o; }); } }
    WV.forEach(w => { if (!w.m.visible) return; w.a += dt / w.d; if (w.a >= 1) { w.m.visible = false; return; } const k = w.a; w.m.scale.setScalar(.05 + w.r * (1 - (1 - k) * (1 - k))); w.m.material.opacity = (1 - k) * .85; });
    if (FAN) { FAN.visible = fanK > .01 && !!(fanE && fanE.o); if (FAN.visible) { FAN.position.copy(fanE.o.position); FAN.quaternion.copy(qWf); FAN.children.forEach(m => { m.material.opacity = fanK * (m.name === 'beam' ? .9 : .7); }); } }
    // 받은 물건 이름(머리 위로 든 동안)
    const capOn = !!(job && job.E === capE && job.T < 1.25); capV += ((capOn ? 1 : 0) - capV) * Math.min(1, dt * 9);
    if (capV > .01 && capE && capE.o) { const s1 = scr(_c.copy(capE.o.position).add(_b.set(0, hold(capE).s * .62 + .08, 0))), s2 = scr(wpos(B.sock_head, _c).add(_b.set(0, .42, 0))), r = cv.getBoundingClientRect(), s = s1 && s2 && s2.y < s1.y ? s2 : s1; if (s) { const x = Math.min(r.right - 90, Math.max(r.left + 90, s.x)); cap.style.transform = `translate(${x}px,${s.y}px) translate(-50%,-100%) translateY(${(1 - capV) * 8}px)`; } }
    cap.style.opacity = capV.toFixed(3);
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
