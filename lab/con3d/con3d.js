import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// 게임기 설정. screen: 모델 좌표에서 화면의 가운데, 너비, 높이, (필요하면) 모델을 돌려 화면이 +Z를 보게 하는 회전.
const Q = new URLSearchParams(location.search), RAW = Q.has('raw');
const CLAY = 0xb4b1aa; // 모든 게임기에 같은 무광 재질 (모양만 실제 모델에서)
function clay(m) { m.traverse(o => { if (!o.isMesh || RAW) return; const n = o.material.normalMap; o.material = new THREE.MeshStandardMaterial({color: o.userData.tint || CLAY, roughness: .82, metalness: 0, normalMap: n || null}); }); }
function fitScreen(m, mesh, wk = 1, dy = 0) { // 화면 메시의 법선을 +Z로, 화면 너비를 1로, 화면 가운데를 원점으로
  m.updateMatrixWorld(true); const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld), N = mesh.geometry.attributes.normal, n = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < N.count; i += 3) n.add(v.fromBufferAttribute(N, i).applyMatrix3(nm)); n.normalize();
  const w = new THREE.Group(); w.add(m); w.quaternion.setFromUnitVectors(n, new THREE.Vector3(0, 0, 1)); w.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(mesh, true), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()), k = 1 / (sz.x * wk);
  const o = new THREE.Group(); o.add(w); w.position.set(-c.x, -c.y - dy * sz.y, -b.max.z); o.scale.setScalar(k); return o;
}
const JOY = [ // Switch 모델은 조이콘이 떨어져 놓여 있어 본체 양옆에 다시 붙인다 (모델 좌표에서 잰 값)
  {ctr: [-.04472, -.07158, -.04986], L: [-.6769, .7265, .1183], W: [.7341, .678, .0368], T: [.0535, -.1118, .9923], side: -1},
  {ctr: [.12977, -.04228, -.04628], L: [-.9649, -.2587, -.0456], W: [-.261, .9638, .0542], T: [-.0299, -.0642, .9975], side: 1},
];
function buildSwitch(root) {
  let con, joy; root.traverse(o => { if (o.isMesh) { if (o.name.includes('console')) con = o; else if (o.name.includes('joi_con_0')) joy = o; } });
  const g = new THREE.Group(); const cm = new THREE.Mesh(con.geometry, con.material); g.add(cm);
  // 조이콘 메시를 둘로 나눔
  const P = joy.geometry.attributes.position, I = joy.geometry.index, mid = new THREE.Vector3(.0453, -.049, -.045), dn = new THREE.Vector3(.9939, .1087, .0186), v = new THREE.Vector3(), idx = [[], []];
  for (let i = 0; i < I.count; i += 3) { v.fromBufferAttribute(P, I.getX(i)).sub(mid); const k = v.dot(dn) < 0 ? 0 : 1; idx[k].push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
  const sg = '++--';
  JOY.forEach((J, k) => { const ge = joy.geometry.clone(); ge.setIndex(idx[k]); const me = new THREE.Mesh(ge, joy.material);
    const sL = sg[k * 2] === '+' ? 1 : -1, sW = sg[k * 2 + 1] === '+' ? 1 : -1;
    const S = new THREE.Matrix4().makeBasis(new THREE.Vector3(...J.L), new THREE.Vector3(...J.W), new THREE.Vector3(...J.T)).setPosition(...J.ctr);
    const tl = new THREE.Vector3(0, 0, sL), tw = new THREE.Vector3(sW, 0, 0), tt = new THREE.Vector3().crossVectors(tl, tw).multiplyScalar(Math.sign(S.determinant()) || 1);
    const T = new THREE.Matrix4().makeBasis(tl, tw, tt).setPosition(J.side * (.0868 + .0376 / 2 - .0035), tt.y * -.001, 0);
    me.applyMatrix4(T.multiply(S.invert())); me.userData.tint = RAW ? 0 : (k ? 0xe8553a : CLAY); g.add(me); });
  g.rotation.x = -Math.PI / 2; const o = new THREE.Group(); o.add(g); o.scale.setScalar(1 / .1372); g.position.z = -.0082 ; return o;
}
function buildPsp(root) { let scr; root.traverse(o => { if (o.isMesh && o.name.includes('ground')) o.visible = false; if (o.isMesh && o.name.includes('screen')) scr = o; }); return fitScreen(root, scr, +(Q.get('pw') || 1), +(Q.get('py') || 0)); }
const CFG = {
  sw: {url: 'models/switch.glb', aspect: 16 / 9, tint: '#111215', build: buildSwitch},
  psp: {url: 'models/psp.glb', aspect: 480 / 272, tint: '#101418', build: buildPsp},
};
const cv = document.getElementById('gl');
const R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .9;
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
  try { const gl = await new GLTFLoader().loadAsync(cfg.url); m = cfg.build(gl.scene); clay(m); } catch (e) { console.error(e); m = proxy(id); }
  g.add(m);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / cfg.aspect), new THREE.MeshBasicMaterial({map: titleTex(layers[id].querySelector('h2').textContent, cfg.tint), toneMapped: false, transparent: true}));
  scr.position.z = .002; g.add(scr); const bk = new THREE.Mesh(scr.geometry, new THREE.MeshBasicMaterial({color: cfg.tint, toneMapped: false})); bk.position.z = .0015; g.add(bk); if (Q.has('noscr')) { scr.visible = false; win.style.display = 'none'; } g.visible = false; scene.add(g); cons[id] = {g, scr};
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let rect = {x: 0, y: 0, w: 0, h: 0};
function layout() {
  vw = innerWidth; vh = innerHeight; R.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix();
  ppu = vh / (2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  tracks.forEach(t => { const id = t.dataset.con, a = CFG[id].aspect; const w = Math.min(vw * .54, (vh - 150) * a), h = w / a; t._rect = {w, h, x: (vw - w) / 2, y: (vh - h) / 2 + 14};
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
    if (y < inE) { const k = ease((y - top) / t._io); pose(c.g, mix(far, fit, k)); show(id, r, clamp((k - .9) / .1), 0, 1 - clamp((k - .78) / .1)); }
    else if (y < rdE) { pose(c.g, fit); show(id, r, 1, y - inE); }
    else { const k = ease((y - rdE) / t._io); // 빠져나오며 왼쪽으로, 다음 게임기는 오른쪽에서
      const out = {x: -vw * .75 / ppu, y: 0, rx: .1, ry: .7, rz: -.04, s: s * .4};
      pose(c.g, mix(fit, out, k)); show(id, r, clamp(1 - k / .1), t._read, clamp((k - .1) / .1));
      const n = tracks[i + 1]; if (n && cons[n.dataset.con]) { const ng = cons[n.dataset.con].g, ns = n._rect.w / ppu; ng.visible = true; pose(ng, mix({x: vw * .8 / ppu, y: 0, rx: .1, ry: -1.1, rz: .03, s: ns * .4}, {x: 0, y: 0, rx: .1, ry: -.5, rz: .03, s: ns * .46}, k)); }
    }
  }
  R.render(scene, cam);
}
function show(id, r, op, sc, ti = 0) {
  cons[id].scr.material.opacity = ti;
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
