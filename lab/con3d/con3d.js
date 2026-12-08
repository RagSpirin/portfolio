import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// 게임기 설정. screen: 모델 좌표에서 화면의 가운데, 너비, 높이, (필요하면) 모델을 돌려 화면이 +Z를 보게 하는 회전.
const CFG = {
  sw: {url: 'models/switch.glb', aspect: 16 / 9, tint: '#111215'},
  psp: {url: 'models/psp.glb', aspect: 480 / 272, tint: '#101418'},
};
const cv = document.getElementById('gl');
const R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(28, 1, .1, 200); const D = 20; cam.position.set(0, 0, D);
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 8); scene.add(key);
let vw, vh, ppu; // ppu: z=0 평면에서 1단위가 몇 픽셀인지
const win = document.getElementById('win');
const layers = Object.fromEntries([...win.children].map(l => [l.dataset.con, l]));
const tracks = [...document.querySelectorAll('.track')];
const cons = {};

function proxy(id) { // 모델 파일이 없을 때만 쓰는 임시 도형 (개발용)
  const g = new THREE.Group(), a = CFG[id].aspect, h = 1 / a;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.28, h + .2, .09), new THREE.MeshStandardMaterial({color: 0x1c1d21, roughness: .5, metalness: .2})); body.position.z = -.05; g.add(body);
  for (const [x, c] of [[-.78, id === 'sw' ? 0x18b7e8 : 0x1c1d21], [.78, id === 'sw' ? 0xff4b3e : 0x1c1d21]]) { const j = new THREE.Mesh(new THREE.BoxGeometry(.28, h + .2, .09), new THREE.MeshStandardMaterial({color: c, roughness: .55})); j.position.set(x, 0, -.05); g.add(j); }
  return g;
}
function titleTex(t, tint) { const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const x = c.getContext('2d'); x.fillStyle = tint; x.fillRect(0, 0, 1024, 576); x.fillStyle = '#f4f2ed'; x.font = '800 120px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 512, 288); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
async function load(id) {
  const cfg = CFG[id], g = new THREE.Group(); let m;
  try { const gl = await new GLTFLoader().loadAsync(cfg.url); m = gl.scene; if (cfg.fit) cfg.fit(m, THREE); } catch (e) { m = proxy(id); }
  g.add(m);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / cfg.aspect), new THREE.MeshBasicMaterial({map: titleTex(layers[id].querySelector('h2').textContent, cfg.tint), toneMapped: false}));
  scr.position.z = .002; g.add(scr); g.visible = false; scene.add(g); cons[id] = {g, scr};
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let rect = {x: 0, y: 0, w: 0, h: 0};
function layout() {
  vw = innerWidth; vh = innerHeight; R.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix();
  ppu = vh / (2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  tracks.forEach(t => { const id = t.dataset.con, a = CFG[id].aspect; const w = Math.min(vw * .68, (vh - 150) * a), h = w / a; t._rect = {w, h, x: (vw - w) / 2, y: (vh - h) / 2 + 14};
    const L = layers[id]; L.style.display = 'block'; win.style.width = w + 'px'; const ih = L.firstChild.scrollHeight; L.style.display = '';
    t._read = Math.max(0, ih - h) + vh * .25; t._io = vh * .75; t.style.height = (t._io * 2 + t._read) + 'px'; });
  frame();
}
// 자세: 멀리(hero 오른쪽), 가운데 멀리, 화면 맞춤
function pose(g, p) { g.position.set(p.x, p.y, p.z || 0); g.rotation.set(p.rx, p.ry, p.rz); g.scale.setScalar(p.s); }
function mix(a, b, t) { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; }
function frame() {
  const y = scrollY; let active = null;
  for (const id in cons) cons[id].g.visible = false;
  win.style.opacity = 0; win.classList.remove('on');
  for (let i = 0; i < tracks.length; i++) {
    const t = tracks[i], id = t.dataset.con, c = cons[id]; if (!c) continue;
    const top = t.offsetTop - vh, r = t._rect, s = r.w / ppu; // top: 이 구역의 '들어가기'가 시작되는 스크롤 위치
    const fit = {x: (r.x + r.w / 2 - vw / 2) / ppu, y: -(r.y + r.h / 2 - vh / 2) / ppu, rx: 0, ry: 0, rz: 0, s};
    const far = i === 0 ? {x: vw * .2 / ppu, y: -.2, rx: .12, ry: -.55, rz: .04, s: s * .46} : {x: 0, y: 0, rx: .1, ry: -.5, rz: .03, s: s * .46};
    const inE = top + t._io, rdE = inE + t._read, outE = rdE + t._io;
    const first = i === 0, last = i === tracks.length - 1;
    if (y < top) { if (first) { c.g.visible = true; pose(c.g, far); } continue; }
    if (y >= outE) { continue; }
    c.g.visible = true; active = id;
    if (y < inE) { const k = ease((y - top) / t._io); pose(c.g, mix(far, fit, k)); show(id, r, clamp((k - .9) / .1), 0); }
    else if (y < rdE) { pose(c.g, fit); show(id, r, 1, y - inE); }
    else { const k = ease((y - rdE) / t._io); // 빠져나오며 왼쪽으로, 다음 게임기는 오른쪽에서
      const out = {x: -vw * .75 / ppu, y: 0, rx: .1, ry: .7, rz: -.04, s: s * .4};
      pose(c.g, mix(fit, out, k)); show(id, r, clamp(1 - k / .1), t._read);
      const n = tracks[i + 1]; if (n && cons[n.dataset.con]) { const ng = cons[n.dataset.con].g, ns = n._rect.w / ppu; ng.visible = true; pose(ng, mix({x: vw * .8 / ppu, y: 0, rx: .1, ry: -1.1, rz: .03, s: ns * .4}, {x: 0, y: 0, rx: .1, ry: -.5, rz: .03, s: ns * .46}, k)); }
    }
  }
  R.render(scene, cam);
}
function show(id, r, op, sc) {
  win.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;opacity:${op}`; win.classList.toggle('on', op > .5);
  for (const k in layers) layers[k].classList.toggle('on', k === id);
  const L = layers[id].firstChild, max = Math.max(0, L.scrollHeight - r.h); L.style.transform = `translateY(${-Math.min(sc, max)}px)`;
  cons[id].scr.visible = op < 1;
}
let raf = 0; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); }, {passive: true});
addEventListener('resize', layout);
await Promise.all(Object.keys(CFG).map(load));
await document.fonts.ready; layout(); setTimeout(layout, 600);
window.__con = {cons, CFG, THREE, layout};
