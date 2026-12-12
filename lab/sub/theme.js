// lab 하위 페이지 공용 양옆(커튼콜 lab/cc 와 lab/sub/*). 홈(lab/home)과 같은 방식을 페이지 주제로:
// 왼쪽에는 이 페이지의 아이템 하나(kits/<페이지>.glb, src/kits_build.py)가 옅은 선으로 자리만 있고, 장(h2)이 화면 가운데를 지날 때마다
// 그 장의 부품이 끼워진다. 아래 이름표 위 줄에 끼운 부품 이름. 마지막 장을 다 읽으면 완성된 아이템이 오른쪽 캐릭터에게 건너가 캐릭터가 받아 든다.
// 위로 올리면 되돌아간다. 배경(lab/home/bg.js)의 물체, 빛, 파티클 색도 페이지마다 다르다(body data-kit).
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const root = document.documentElement; root.classList.add('ccx');
const ambient = window.pfAmbient;
const KIT = document.body.dataset.kit || '';
// 페이지마다 아이템 이름과 부품 이름(부품 순서 = kits_build.py 의 p0, p1, …)
const CFG = {
  cc: ['서커스 천막', ['둥근 무대', '가운데 기둥', '줄무늬 지붕', '붉은 막', '외줄', '대포', '출구 문', '깃발 넷', '전구 줄']],
  pinball: ['핀볼 판', ['판과 테두리', '단추 범퍼와 대포', '톱니와 용수철', '플리퍼', '점수판', '유리눈 공']],
  golem: ['돌 골렘', ['몸통 돌', '머리 돌', '두 팔', '질문과 알림 말풍선', '가슴의 룬 셋', '다리와 받침', '눈과 심장 불빛']],
  council: ['무대 단상', ['무대 바닥', '단상', '마이크', '확성기', '현수막', '색종이']],
  qa: ['근무일지', ['펼친 일지', '색 꼬리표', '올라가는 막대', '체크 표시', '펜', '돋보기와 벌레']],
  axe: ['서리 도끼', ['자루', '도끼머리', '자루 끝 장식', '손잡이 감개', '조준 고리', '날', '던진 궤적', '돌아오는 고리', '상태 불빛', '뒤 갈고리', '서리 결정', '룬 두 칸', '보석', '전투 정보 띠', '데이터 상자', '아홉 점']],
};
const cfg = CFG[KIT];
// 장 목록: body data-ch 가 있으면 그 JSON([[id, 이름], ...]), 없으면 main 안 h2 마다 한 장
const CH = (document.body.dataset.ch ? JSON.parse(document.body.dataset.ch).map(([id, nm]) => [document.getElementById(id), nm])
  : [...document.querySelectorAll('main h2')].map(h => [h, h.textContent.trim().replace(/\s+/g, ' ')])).filter(c => c[0]);
// 부품이 없는 장(출처)은 빼고, 부품을 장에 고르게 나눈다(부품 수 = 장 수면 하나씩, 두 배면 둘씩)
const PCH = CH.map((c, i) => i).filter(i => !/^(출처|참고)/.test(CH[i][1]));
const NP = cfg ? cfg[1].length : 0, pOf = [];
PCH.forEach((ci, j) => { for (let k = Math.floor(j * NP / PCH.length); k < Math.floor((j + 1) * NP / PCH.length); k++) pOf[k] = ci; });
const lab = document.querySelector('.chp'), lE = lab.querySelector('em'), lB = lab.querySelector('b'), lS = lab.querySelector('span'), lU = lab.querySelector('u');
if (cfg) lE.textContent = cfg[0];
let cur = -1, used = 0, hop = 0, endOn = false;
window.pfStage = () => cur < 0 ? 0 : Math.min(4, Math.floor(used / CH.length * 4.999));
const say = s => { lE.textContent = s; lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); };
// 장을 읽었는지: 장 머리(h2 또는 장 덩어리 윗부분)가 화면 55% 선 위로 올라가면
const chOn = el => { const h = el.matches('h2') ? el : el.querySelector('h2') || el, r = h.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight * .55; };
const readCh = () => {
  const wasIn = root.classList.contains('in'), wasEnd = endOn;
  let k = -1, u = 0; CH.forEach(([el], i) => { if (chOn(el)) { k = i; u = i + 1; } });
  const top = document.querySelector(document.body.dataset.top || '.cover'); root.classList.toggle('in', !!top && top.getBoundingClientRect().bottom < innerHeight * .5);
  // 끝: 마지막 장의 끝이 화면 65% 위로 올라오거나, 페이지 맨 아래에 닿으면(마지막 장이 짧아 가운데까지 못 올라와도 다 읽은 것으로)
  const last = CH[CH.length - 1], lr = last && (last[0].closest('section, article') || last[0]).getBoundingClientRect(), bot = innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
  if (bot && last && u > 0) { u = CH.length; k = CH.length - 1; } used = u;
  endOn = !!last && u === CH.length && (lr.bottom < innerHeight * .65 || bot);
  if (k !== cur || wasEnd !== endOn || wasIn !== root.classList.contains('in')) ambient.request();
  if (k !== cur) { const was = cur; cur = k; if (k >= 0) { lB.textContent = CH[k][1]; lS.textContent = (k + 1) + ' / ' + CH.length; lU.style.width = ((k + 1) / CH.length * 100) + '%'; lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); if (was >= -1) hop = 1; } } };
// 원본 CSS 가 밝은 바탕을 직접 칠한 판(정리 글 상자 등)은 어둡게 덮는다. 그림과 영상은 그대로.
const lum = c => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) return 0; return (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255; };
// 밝은 테마(:root.lt)에서는 덮지 않는다(밝은 판이 그대로 어울림)
if (!root.classList.contains('lt')) document.querySelectorAll('main *:not(img):not(video):not(canvas):not(svg *)').forEach(e => { if (e.closest('button, [role=tab], .primary, .docs-jump')) return; const cs = getComputedStyle(e);
  if (lum(cs.backgroundColor) > .72 || /gradient\(/.test(cs.backgroundImage) && !/url\(/.test(cs.backgroundImage) && e.closest('.reflection')) e.style.setProperty('background', '#ffffff0a', 'important'); });
// 밝은 테마: 원본이 어둡게 칠한 판(핀볼, G'olem, 분석서 첫 화면, 발표 자료 틀)은 그 안의 글자만 밝게(.ondk, cc/light.css)
if (root.classList.contains('lt')) document.querySelectorAll('main *:not(img):not(video):not(canvas):not(svg *)').forEach(e => { if (e.closest('figure, .shot, button')) return; const cs = getComputedStyle(e);
  let c = cs.backgroundColor.match(/[\d.]+/g); const g = /gradient\(/.test(cs.backgroundImage) && cs.backgroundImage.match(/rgba?\(([^)]*)\)/); if (g) c = g[1].match(/[\d.]+/g);
  if (c && (c[3] === undefined || +c[3] > .5) && (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255 < .35) e.classList.add('ondk'); });
addEventListener('scroll', readCh, {passive: true}); addEventListener('resize', readCh); readCh();

const cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x), back = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const gaC = new T.Color(0x4fd2ff), readGa = () => { const ga = getComputedStyle(root).getPropertyValue('--ga').trim(); if (ga) gaC.set(ga); };
const GL = new GLTFLoader(), kitUrl = new URL('kits/' + KIT + '.glb', import.meta.url).href; GL.setMeshoptDecoder(MeshoptDecoder);
let kitScene = null; const kitWait = [];
if (cfg && innerWidth > 1100) ambient.kit(GL, kitUrl).then(g => {
  kitScene = g.scene;
  kitWait.forEach(f => f(kitScene));
  ambient.request();
}).catch(error => console.warn('챕터 소품을 불러오지 못했습니다.', error));
const onKit = f => kitScene ? f(kitScene) : kitWait.push(f);
// 밝은 부품(이름 light, exit 등 빛나는 재질)은 배경 빛 색을 따라 함께 밝아진다
const glowMats = new Set();
const prepMats = s => s.traverse(m => { if (!m.isMesh) return; const M = m.material; if (M && M.emissive && M.emissiveIntensity > 0 && M.emissive.getHex() !== 0) glowMats.add(M); });

// 오른쪽 캐릭터: 홈과 같은 새 캐릭터(hero.glb). 장이 바뀌면 한 번 뛰고, 끝에서 이 페이지의 아이템을 받아 손 위에 띄운다.
const fgEv = new EventTarget();
const cvR = document.getElementById('fg');
if (cvR && innerWidth > 1100) {
  const R = new T.WebGLRenderer({canvas: cvR, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const hemi = new T.HemisphereLight(0xffffff, 0x30344a, 1.0), key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(3, 6, 5);
  const rim = new T.PointLight(0x4fd2ff, 40, 30); rim.position.set(-2.5, 3, -3); const gift = new T.PointLight(0xffffff, 0, 8); scene.add(hemi, key, rim, gift);
  const W = new T.Group(); scene.add(W);
  const base = new T.Mesh(new T.CylinderGeometry(.95, 1.05, .1, 48), new T.MeshStandardMaterial(root.classList.contains('lt') ? {color: 0xe3e7ee, roughness: .8, emissive: 0xc9d0dc, emissiveIntensity: .4} : {color: 0x232634, roughness: .8})); base.position.y = -.05; W.add(base);
  const ring = new T.Mesh(new T.TorusGeometry(1.02, .025, 8, 64), new T.MeshBasicMaterial({color: 0xff9a3d, transparent: true, opacity: .8})); ring.rotation.x = Math.PI / 2; ring.position.y = .02; W.add(ring);
  // 캐릭터는 홈과 같은 새 캐릭터(hero.glb, 12/12 형락 님 "하위 페이지도 싹다 수정해"). 옷은 홈 끝에서처럼 제 색.
  // 숨쉬기(idle, 두 팔 뺀 몸)와 두 팔 쉬는 자세(armL_rest, armR_rest)를 같이 튼다(홈 hero.js 와 같은 방식: 동작마다 모든 뼈가 담겨 있어 자기 뼈만 남긴다)
  let heroM = null, mixer = null; const heroWait = [], whenHero = f => heroM ? f(heroM) : heroWait.push(f);
  GL.load(new URL('../home/char/hero.glb', import.meta.url).href, g => { const m = g.scene; m.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); W.add(m);
    const AL = /^(upperarm|forearm|hand)_L\./, AR = /^(upperarm|forearm|hand)_R\./, KEEP = {idle: tr => !AL.test(tr.name) && !AR.test(tr.name), armL_rest: tr => AL.test(tr.name), armR_rest: tr => AR.test(tr.name)};
    mixer = new T.AnimationMixer(m); g.animations.forEach(a => { const k = KEEP[a.name]; if (!k) return; const c = a.clone(); c.tracks = c.tracks.filter(k); mixer.clipAction(c).play(); });
    mixer.update(0); m.updateMatrixWorld(true); heroM = m; heroWait.splice(0).forEach(f => f(m)); ambient.request(); });
  // 페이지마다 캐릭터가 걸치는 것 하나(배경 물체에서): 커튼콜 실크해트, 핀볼 단추 배지, G'olem 머리 옆 말풍선, 학생회장 명찰, QA 왼손 돋보기, 분석서 왼손 둥근 방패
  // [부품 이름, 자리, 크기, 'bot'(바닥을 자리에), 붙일 뼈]. 뼈가 있으면 자리는 그 뼈에서 떨어진 거리이고 뼈를 따라 움직인다(새 캐릭터는 숨쉬며 움직여서)
  const ACC = {cc: ['b3', [0, -.01, -.02], .82, 'bot', 'sock_head'], pinball: ['b1', [.2, .1, .3], .22, null, 'chest'], golem: ['b7', [-.8, 2.45, .05], .5], council: ['b4', [.21, .07, .3], .3, null, 'chest'], qa: ['b0', [-.02, .14, .14], .52, null, 'sock_hand_L'], axe: ['b4', [-.06, .1, .18], .58, null, 'sock_hand_L']}[KIT];
  const acc = new T.Group(); W.add(acc);
  if (ACC) onKit(s => { const n = s.getObjectByName(ACC[0]); if (!n) return; const c = n.clone(true); c.position.set(0, 0, 0); const bb = new T.Box3().setFromObject(c), sz = bb.getSize(new T.Vector3()), ct = bb.getCenter(new T.Vector3()), k = ACC[2] / Math.max(sz.x, sz.y, sz.z);
    c.scale.setScalar(k); c.position.set(-ct.x * k, ACC[3] === 'bot' ? -bb.min.y * k : -ct.y * k, -ct.z * k); acc.add(c);
    if (!ACC[4]) { acc.position.set(...ACC[1]); acc.userData.y = ACC[1][1]; return; }
    acc.visible = false; whenHero(m => { const bn = m.getObjectByName(ACC[4]); if (!bn) return; W.updateMatrixWorld(true);
      acc.position.copy(W.worldToLocal(bn.getWorldPosition(new T.Vector3())).add(new T.Vector3(...ACC[1]))); W.updateMatrixWorld(true); bn.attach(acc); acc.visible = true; }); });
  // 받은 아이템: 캐릭터 오른쪽 위에서 천천히 돈다
  const H = new T.Group(); H.position.set(.78, 2.05, .25); H.visible = false; W.add(H); let hv = 0, ht = 0;
  onKit(s => { const c = new T.Group(); s.children.filter(n => /^p\d+$/.test(n.name)).forEach(n => c.add(n.clone(true))); const bb = new T.Box3().setFromObject(c), sz = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3());
    c.position.sub(ctr); const w = new T.Group(); w.add(c); w.scale.setScalar(.95 / Math.max(sz.x, sz.y, sz.z)); H.add(w); });
  fgEv.addEventListener('got', e => { ht = e.detail ? 1 : 0; if (e.detail) hop = 1; ambient.request(); });
  let w = 0, h = 0;
  const size = () => { const a = cvR.clientWidth, b = cvR.clientHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); const tv = Math.tan(cam.fov * Math.PI / 360), d = Math.max(2.6 / 2 / (tv * cam.aspect), 3.4 / 2 / tv); cam.position.set(0, 1.7, d); cam.lookAt(0, 1.4, 0); } };
  ambient.add((ms, dt, moving) => {
    if (innerWidth <= 1100 || !root.classList.contains('in')) return;
    if (!moving) { hop = 0; hv = ht; }
    const t = ms * ambient.rate / 1000; size(); readGa();
    rim.color.copy(gaC); ring.material.color.lerp(gaC, .05);
    if (mixer) mixer.update(dt * ambient.rate);
    hop = Math.max(0, hop - dt * 1.4); const up = Math.sin(hop * Math.PI);
    W.position.y = Math.sin(t * 1.3) * .03 + up * .35; W.rotation.y = Math.sin(t * .45) * .5 + hop * Math.PI * 2 * (1 - hop) * .5 - .25;
    if (KIT === 'golem' && acc.userData.y) acc.position.y = acc.userData.y + Math.sin(t * 1.8) * .05;
    hv += (ht - hv) * Math.min(1, dt * 3.2); H.visible = hv > .01; H.scale.setScalar(Math.max(.001, back(cl(hv)))); H.rotation.y = t * .7; H.position.y = 2.05 + Math.sin(t * 1.6) * .06;
    gift.color.copy(gaC); gift.position.set(.78, 2.3, 1); gift.intensity = hv * 14;
    rim.intensity = 30 + up * 160 + hv * 40; R.render(scene, cam);
  });
}

// 왼쪽 아이템(전체 화면 캔버스 #ci, 왼쪽 여백 가운데에 그린다)
if (cfg && innerWidth > 1100) {
  const cv = document.createElement('canvas'); cv.id = 'ci'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); root.classList.add('itm');
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), D = 40; cam.position.set(0, 0, D);
  const hemi = new T.HemisphereLight(0xffffff, 0x262a3c, 1.05), key = new T.DirectionalLight(0xffffff, 2.0); key.position.set(-4, 7, 9);
  const glow = new T.PointLight(0x4fd2ff, 0, 30), fill = new T.PointLight(0xffffff, 0, 30); scene.add(hemi, key, glow, fill);
  const G = new T.Group(), IN = new T.Group(); G.add(IN); scene.add(G); G.visible = false;
  const std = (c, o = {}) => new T.MeshPhysicalMaterial(Object.assign({color: c, roughness: .42, metalness: .08, clearcoat: .6, clearcoatRoughness: .35}, o));
  const mesh = (geo, mat, p) => { const m = new T.Mesh(geo, mat); if (p) m.position.set(...p); return m; };
  const LB = std(0xffffff, {emissive: 0x4fd2ff, emissiveIntensity: 1.6, roughness: .3});
  const parts = [], edgeM = new T.LineBasicMaterial({color: root.classList.contains('lt') ? 0x4a5d92 : 0x9fb6ff, transparent: true, opacity: .34}), holoM = new T.MeshBasicMaterial({color: 0x9fb6ff, transparent: true, opacity: .05, depthWrite: false});
  let stand = null, ready = false, SZ = 4;
  onKit(s => { prepMats(s);
    const nodes = s.children.filter(n => /^p\d+$/.test(n.name)).sort((a, b) => +a.name.slice(1) - +b.name.slice(1));
    const all = new T.Group(); nodes.forEach(n => all.add(n.clone(true))); const bb = new T.Box3().setFromObject(all), sz = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3());
    const k = 4 / Math.max(sz.x, sz.y); IN.scale.setScalar(k); IN.position.set(-ctr.x * k, -ctr.y * k, -ctr.z * k); SZ = 4;
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    nodes.forEach((n, i) => { const g = n.clone(true), gh = n.clone(true);
      gh.traverse(m => { if (!m.isMesh) return; m.material = holoM; const e = new T.LineSegments(new T.EdgesGeometry(m.geometry, 28), edgeM); m.add(e); });
      const pb = new T.Box3().setFromObject(g), c = pb.getCenter(new T.Vector3()), a = rnd() * Math.PI * 2;
      IN.add(gh, g); g.visible = false;
      parts.push({g, gh, c, p0: g.position.clone(), from: new T.Vector3(Math.cos(a) * 7 + c.x * .5, 6 + rnd() * 4, 5 + rnd() * 3), t: 0, v: 0, at: 0, snap: 0, ch: pOf[i] ?? -1, nm: cfg[1][i] || ''}); });
    // 받침대와 준비 장면(홈과 같은 결): 받침대가 놓이고 뒤에 격자 설계판이 펼쳐지며 빛줄이 위에서 아래로 훑는다
    const bw = 4 * Math.max(.75, sz.x / Math.max(sz.x, sz.y)), ih = 4 * sz.y / Math.max(sz.x, sz.y), st = new T.Group(); st.position.y = -ih / 2 - .45;
    const SR = root.classList.contains('lt') ? std(0xe6e9ef, {roughness: .8, clearcoat: 0, emissive: 0xc9d0dc, emissiveIntensity: .45}) : std(0x2b2f3d, {roughness: .5}); st.add(mesh(new T.CylinderGeometry(bw * .42, bw * .46, .28, 56), SR, [0, 0, 0]));
    const ringM = new T.MeshBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: .9}), ring = new T.Mesh(new T.TorusGeometry(bw * .43, .05, 8, 72), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = .16; st.add(ring);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; st.add(mesh(new T.SphereGeometry(.08, 12, 8), LB, [Math.cos(a) * bw * .35, .19, Math.sin(a) * bw * .35])); }
    const pw = bw * 1.1 + .5, ph = ih * 1.1 + 1.1, bp = new T.Group(); bp.position.set(0, -.2, -2.2);
    const gridM = new T.LineBasicMaterial({color: root.classList.contains('lt') ? 0x2a7fb8 : 0x4fd2ff, transparent: true, opacity: 0}), gv = [];
    for (let x = -pw / 2; x <= pw / 2 + 1e-6; x += pw / 10) gv.push(x, -ph / 2, 0, x, ph / 2, 0);
    for (let y = -ph / 2; y <= ph / 2 + 1e-6; y += ph / 10) gv.push(-pw / 2, y, 0, pw / 2, y, 0);
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gv, 3)); const grid = new T.LineSegments(gg, gridM);
    const panM = new T.MeshBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: 0, depthWrite: false}), pan = new T.Mesh(new T.PlaneGeometry(pw, ph), panM); pan.position.z = -.02;
    const scanM = new T.MeshBasicMaterial({color: root.classList.contains('lt') ? 0x3d6bff : 0xffffff, transparent: true, opacity: 0, depthWrite: false}), scan = new T.Mesh(new T.PlaneGeometry(pw * 1.04, .08), scanM); scan.position.z = .03;
    bp.add(pan, grid, scan);
    const brM = new T.MeshBasicMaterial({color: root.classList.contains('lt') ? 0x33415f : 0xffffff, transparent: true, opacity: 0}), brs = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const c = new T.Group(); c.add(mesh(new T.BoxGeometry(.8, .08, .08), brM, [-sx * .4, 0, 0]), mesh(new T.BoxGeometry(.08, .8, .08), brM, [0, -sy * .4, 0])); c.userData.p = [sx * (pw / 2 + .15), sy * (ph / 2 + .15)]; bp.add(c); brs.push(c); });
    G.add(bp, st); stand = {g: st, ring: ringM, t: 0, v: 0, fl: 0, bp, grid: gridM, pan: panM, scan, scanM, brM, brs, ph}; ready = true; });

  const it = {sh: 0, fly: 0, dir: 0, ft: 0, gp: null, done: 0, sn: 0};
  let w = 0, h = 0, upp = 1, clipped = false, armed = false, lastU = -1; setTimeout(() => armed = true, 500);
  const size = () => { const a = innerWidth, b = innerHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); upp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / b; } };
  const W2 = (px, py) => new T.Vector3((px - w / 2) * upp, -(py - h / 2) * upp, 0);
  // 왼쪽 여백(가운데 단 바깥)의 가운데. 단 폭은 cc.css, sub.css 와 같은 규칙: min(1040, 화면 - 460)
  // 실제 글 단의 왼쪽 끝을 한 번 재서(페이지마다 단 폭이 조금씩 다르다) 그보다 안쪽으로는 들어가지 않는다
  let colL = 1e9; const meas = () => { let L = 1e9; document.querySelectorAll('main :is(h1,h2,h3,p,li,img,video,figure,table,dl)').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 40 && r.height > 0 && r.left > 60) L = Math.min(L, r.left); }); let G = L; const tp = document.body.dataset.top && document.querySelector(document.body.dataset.top); if (tp) { const r = tp.getBoundingClientRect(); if (r.width > 300 && r.width < innerWidth - 100 && r.left > 60) G = Math.min(G, r.left); } colL = G; if (G < 1e9) document.documentElement.style.setProperty('--colL', Math.round(G) + 'px'); };
  setTimeout(meas, 300); setTimeout(meas, 2500); addEventListener('load', meas); addEventListener('resize', () => setTimeout(meas, 200));
  const margin = () => Math.min((w - Math.min(1040, w - 460)) / 2, colL);
  const place = () => { const m = margin(), px = Math.min(250, m * .68), ax = Math.max(m / 2, px / 2 + 8), ay = h * .4;
    lab.style.left = Math.max(16, ax - 88) + 'px'; lab.style.top = (ay + px * .72 + 10) + 'px';
    // 오른쪽 캐릭터를 왼쪽 아이템과 같은 높이, 같은 크기로(cc.css #fg 가 이 값을 쓴다)
    const ik = [ax, ay, px].map(Math.round).join(','); if (ik !== place.k) { place.k = ik; const RS = document.documentElement.style; RS.setProperty('--ix', Math.round(ax) + 'px'); RS.setProperty('--iy', Math.round(ay) + 'px'); RS.setProperty('--is', Math.round(px) + 'px'); }
    return [ax, ay, px]; };
  addEventListener('resize', () => { w = 0; });
  function step(now, moving) { const vis = root.classList.contains('in');
    // 끝: 완성품이 캐릭터에게 건너간다(되돌리면 돌아온다)
    const gone = endOn;
    if (it.gp === null) { it.gp = gone; it.ft = gone ? 1 : 0; if (gone) fgEv.dispatchEvent(new CustomEvent('got', {detail: true})); }
    else if (gone !== it.gp) { it.gp = gone; it.fly = 1; it.dir = gone ? 1 : -1; say(cfg[0] + (gone ? ' 완성' : '')); if (!gone) fgEv.dispatchEvent(new CustomEvent('got', {detail: false})); }
    const hd = vis && used > 0 || gone; if (hd && !stand.t && armed) stand.fl = 1; stand.t = hd ? 1 : 0;
    // 부품은 장 순서대로 하나씩. 앞 부품이 자리 잡기 시작해야 다음 부품
    let u = 0; parts.forEach((p, k) => { const su = gone || (p.ch >= 0 && p.ch < used);
      if (gone || !armed || !moving) { p.t = su ? 1 : 0; if (p.t && !p.at) p.at = now; if (!p.t) p.at = 0; }
      else if (!su) { p.at = 0; p.t = 0; }
      else if (!p.at) { const pq = parts[k - 1], rd = !k ? stand.v > .85 && stand.fl < .45 : !!pq.at && pq.v > .32;
        if (rd) { p.at = now; say(p.nm); } }
      if (p.at) p.t = 1; if (p.t) u++; });
    if (u !== lastU) { lastU = u; lab.classList.toggle('full', u >= parts.length); }
    it.want = vis ? 1 : 0; }
  ambient.add((ms, dt, moving) => {
    if (!ready || innerWidth <= 1100) return;
    if (!root.classList.contains('in') && it.sh <= .01 && !it.fly) return;
    const t = ms * ambient.rate / 1000; size(); readGa();
    step(ms + 1, moving);
    // Chapter changes still show their completed parts when motion is disabled.
    if (!moving) {
      if (endOn && it.fly) fgEv.dispatchEvent(new CustomEvent('got', {detail:true}));
      it.sh = it.want; it.ft = Number(endOn); it.fly = 0;
      stand.v = stand.t; stand.fl = 0;
      for (const p of parts) { p.v = p.t; p.snap = 0; }
    }
    const [ax, ay, px] = place();
    it.sh += (it.want - it.sh) * Math.min(1, dt * 4);
    if (it.fly) { it.ft += it.dir * dt / (it.dir > 0 ? 1.3 : .9); if (it.ft >= 1 || it.ft <= 0) { it.ft = cl(it.ft); it.fly = 0; if (it.ft >= 1) fgEv.dispatchEvent(new CustomEvent('got', {detail: true})); } }
    const on = it.sh > .01 && !(it.ft >= 1 && !it.fly); G.visible = on; cv.style.visibility = on ? '' : 'hidden'; if (!on) return;
    const S = stand; S.v += (S.t - S.v) * Math.min(1, dt * 4.2); if (Math.abs(S.t - S.v) < .003) S.v = S.t; S.fl = Math.max(0, S.fl - dt * .8);
    S.g.visible = S.v > .01; S.g.scale.setScalar(Math.max(.001, back(cl(S.v)) * (1 - cl(it.ft * 1.6)))); S.g.rotation.y = (1 - ease(cl(S.v))) * 2.2; S.ring.color.copy(gaC); S.ring.opacity = .5 + S.fl * .5 + Math.sin(t * 2.4) * .12;
    const sv = ease(cl(S.v)), fo = 1 - cl(it.ft * 2);
    S.bp.visible = S.v > .01; S.bp.scale.set(1, Math.max(.001, ease(cl(S.v * 1.25))), 1); S.grid.color.copy(gaC); S.pan.color.copy(gaC);
    S.grid.opacity = (.16 + S.fl * .45) * sv * fo * (1 - it.done * .55); S.pan.opacity = (.05 + S.fl * .12) * sv * fo * (1 - it.done * .6);
    S.scan.visible = S.fl > .02; S.scan.position.y = S.ph / 2 - (1 - S.fl) * S.ph; S.scanM.opacity = Math.sin(S.fl * Math.PI) * .9 * fo;
    S.brM.opacity = sv * fo * (.55 + S.fl * .45); S.brs.forEach(c => { const k = 1 + (1 - sv) * 1.4; c.position.set(c.userData.p[0] * k, c.userData.p[1] * k, .05); });
    const gl = (1 + Math.sin(S.fl * Math.PI) * 2.2) * (.35 + .65 * sv);
    edgeM.color.lerp(gaC, .05); holoM.color.lerp(gaC, .05); edgeM.opacity = Math.min(1, .34 * gl) * (1 - it.ft) * sv; holoM.opacity = .05 * gl * (1 - it.ft) * sv;
    let full = 1; parts.forEach(p => { const pv = p.v; p.v += (p.t - p.v) * Math.min(1, dt * 4.8); if (Math.abs(p.t - p.v) < .003) p.v = p.t; if (pv < .93 && p.v >= .93 && p.t === 1) p.snap = 1; p.snap = Math.max(0, p.snap - dt * 2.4);
      const e = p.v <= 0 ? 0 : back(cl(p.v)), f = 1 - ease(cl(p.v)); p.g.visible = p.v > .01; p.gh.visible = p.v < .99;
      p.g.position.copy(p.from).multiplyScalar(f / IN.scale.x); p.g.rotation.set(f * 2.4, f * 3.2, f * 1.2); const s = Math.max(.001, Math.min(1.12, e)) * (1 + Math.sin(p.snap * Math.PI) * .12);
      // 부품은 자기 자리(가운데 c)를 중심으로 커진다
      p.g.scale.setScalar(s); p.g.position.add(p.c.clone().sub(p.p0).multiplyScalar(1 - s)).add(p.p0); if (p.v < .999) full = 0; });
    it.done += (full - it.done) * Math.min(1, dt * 3); it.sn = parts.reduce((a, p) => a + p.snap, 0);
    // 자리: 왼쪽 여백 가운데 → (글 위로 짧게) → 오른쪽 캐릭터
    const fr = cvR && cvR.getBoundingClientRect(), B = fr && fr.width ? [fr.left + fr.width * .7, fr.top + fr.height * .2] : [w - 140, h * .5];
    const k = ease(it.ft), x = ax + (B[0] - ax) * k, y = ay + (B[1] - ay) * k - Math.sin(k * Math.PI) * 90;
    G.position.copy(W2(x, y)); const base = px * upp / (SZ * 1.15), sc = base * (1 - .72 * k) * (it.ft > .9 ? 1 - (it.ft - .9) / .1 : 1) * ease(cl(it.sh));
    G.scale.setScalar(Math.max(.0001, sc)); G.rotation.set(-.1 + Math.sin(t * .8) * .04 + k * .4, -.22 + Math.sin(t * .55) * .24 + k * Math.PI * 2, Math.sin(t * .7) * .03); G.position.y += Math.sin(t * 1.3) * .1 * (1 - k);
    glow.color.lerp(gaC, .1); LB.emissive.lerp(gaC, .1); glow.position.set(G.position.x - 3, G.position.y + 2, 6); glow.intensity = 30 + it.done * 140 + it.sn * 160; fill.position.set(G.position.x + 4, G.position.y - 3, 8); fill.intensity = 26;
    LB.emissiveIntensity = .5 + it.done * 2.2 + Math.sin(t * 3) * .25 * it.done; glowMats.forEach(M => { if (M.userData.e0 === undefined) M.userData.e0 = M.emissiveIntensity; M.emissiveIntensity = M.userData.e0 * (.6 + it.done * .8 + Math.sin(t * 3) * .15 * it.done); });
    // Use the full buffer only during assembly and the final hand-off.
    const narrow = it.ft === 0 && !it.fly && !parts.some(p => p.t !== p.v);
    if (narrow && !clipped) R.clear();
    if (narrow) R.setScissor(0, 0, Math.ceil(ax + px * 1.25), h);
    R.setScissorTest(narrow);
    clipped = narrow;
    R.render(scene, cam);
  });
}
