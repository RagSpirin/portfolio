// 하위 페이지에서는 왼쪽 여백에 프로젝트별 3D 소품을 조립한다.
// 장을 읽을 때마다 부품을 더하고 끝까지 읽으면 완성품을 그 자리에 남긴다.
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
  studio: ['작업 보드', ['보드 판', '네 칸의 머리띠', '작업 카드', '색 꼬리표', '문서 묶음', '연결 고리']],
  ai: ['로봇 팔과 점검표', ['받침대', '아래 팔', '위 팔과 집게', '점검표', '확인 표시', '확인 도장']],
  map: ['맞물린 방 모듈', ['격자 바닥', '벽 모듈', '모서리 기둥', '난간', '경사 조각', '자석']],
};
const cfg = CFG[KIT];
// 왼쪽 여백은 메인과 같은 구역 목차가 쓰므로 조립 소품은 끈다(12/28). 같은 부품은 배경(bg.js)에서 메인처럼 양옆을 흐른다.
const ITEM = false;
// 장 목록: body data-ch 가 있으면 그 JSON([[id, 이름], ...]), 없으면 main 안 h2 마다 한 장
const CH = (document.body.dataset.ch ? JSON.parse(document.body.dataset.ch).map(([id, nm]) => [document.getElementById(id), nm])
  : [...document.querySelectorAll('main h2')].map(h => [h, h.textContent.trim().replace(/\s+/g, ' ')])).filter(c => c[0]);
// 부품이 없는 장(출처)은 빼고, 부품을 장에 고르게 나눈다(부품 수 = 장 수면 하나씩, 두 배면 둘씩)
const PCH = CH.map((c, i) => i).filter(i => !/^(출처|참고)/.test(CH[i][1]));
const NP = cfg ? cfg[1].length : 0, pOf = [];
PCH.forEach((ci, j) => { for (let k = Math.floor(j * NP / PCH.length); k < Math.floor((j + 1) * NP / PCH.length); k++) pOf[k] = ci; });
const lab = document.querySelector('.chp'), lE = lab.querySelector('em'), lB = lab.querySelector('b'), lU = lab.querySelector('u');
// 장 진행 카드는 3D 장식의 이름표라 본문 글로 읽히지 않게 함
lab.setAttribute('aria-hidden', 'true');
if (cfg) lE.textContent = cfg[0];
let cur = -1, used = 0, endOn = false;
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
  if (k === cur) return;
  cur = k;
  lB.textContent = k >= 0 ? CH[k][1] : '';
  lU.style.width = ((k + 1) / CH.length * 100) + '%';
  lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw');
};
// 원본 CSS 가 밝은 바탕을 직접 칠한 판(정리 글 상자 등)은 어둡게 덮는다. 그림과 영상은 그대로.
const lum = c => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) return 0; return (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255; };
// 밝은 테마(:root.lt)에서는 덮지 않는다(밝은 판이 그대로 어울림)
if (!root.classList.contains('lt')) document.querySelectorAll('main *:not(img):not(video):not(canvas):not(svg *)').forEach(e => { if (e.closest('button, [role=tab], .primary, .docs-jump, .pin-actions a')) return; const cs = getComputedStyle(e);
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
if (ITEM && cfg && innerWidth > (document.body.dataset.kit === 'cc' ? 1520 : 1100)) ambient.kit(GL, kitUrl).then(g => {
  kitScene = g.scene;
  kitWait.forEach(f => f(kitScene));
  ambient.request();
}).catch(error => console.warn('챕터 소품을 불러오지 못했습니다.', error));
const onKit = f => kitScene ? f(kitScene) : kitWait.push(f);
// 밝은 부품(이름 light, exit 등 빛나는 재질)은 배경 빛 색을 따라 함께 밝아진다
const glowMats = new Set();
const prepMats = s => s.traverse(m => { if (!m.isMesh) return; const M = m.material; if (M && M.emissive && M.emissiveIntensity > 0 && M.emissive.getHex() !== 0) glowMats.add(M); });

// 왼쪽 아이템(전체 화면 캔버스 #ci, 왼쪽 여백 가운데에 그린다)
if (ITEM && cfg && innerWidth > 1100) {
  const cv = document.createElement('canvas'); cv.id = 'ci'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); root.classList.add('itm');
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1, 1600 / Math.max(innerWidth, innerHeight)));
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

  const it = {sh: 0, want: 0, complete: false, done: 0, sn: 0};
  let w = 0, h = 0, upp = 1, clipped = false, armed = false, lastU = -1; setTimeout(() => armed = true, 500);
  const size = () => { const a = innerWidth, b = innerHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); upp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / b; } };
  const W2 = (px, py) => new T.Vector3((px - w / 2) * upp, -(py - h / 2) * upp, 0);
  // 본문 왼쪽 여백 안에서만 소품과 현재 장을 보여 준다.
  const article = document.querySelector('main');
  let colL = article.getBoundingClientRect().left;
  addEventListener('resize', () => { colL = article.getBoundingClientRect().left; });
  // 화면 배율(lab/scale.js): 캔버스는 실제 화면 px, 이름표(.chp)와 본문은 배율이 걸린 배치 px 을 쓴다.
  let zoom = 1; const rezoom = () => { zoom = parseFloat(getComputedStyle(document.body).zoom) || 1; };
  rezoom(); addEventListener('resize', rezoom);
  // 배치 px 로 잰 왼쪽 여백
  const margin = () => root.dataset.tone === 'glass' ? colL / zoom : (w / zoom - Math.min(1040, w / zoom - 460)) / 2;
  // 넓은 창에서는 소품을 여백 한가운데가 아니라 본문 판 바로 왼쪽에 붙여, 왼쪽 끝이 첫 화면 안쪽 선과 맞게 한다(scene-lead.css data-span=wide 규칙과 짝).
  const wide = matchMedia('(min-width:1700px)');
  const isWide = () => root.dataset.span ? root.dataset.span === 'wide' : wide.matches;
  const place = () => { const m = margin(), px = Math.min(250, m * .68),
    ax = isWide() && root.dataset.tone === 'glass' ? m - 99 - px / 2 : Math.max(m / 2, px / 2 + 8), ay = h / zoom * .4;
    lab.style.left = Math.max(16, ax - 88) + 'px'; lab.style.top = (ay + px * .72 + 10) + 'px';
    return [ax * zoom, ay * zoom, px * zoom]; };
  addEventListener('resize', () => { w = 0; });
  function step(now, moving) { const vis = root.classList.contains('in');
    if (endOn !== it.complete) {
      it.complete = endOn;
      say(cfg[0] + (endOn ? ' 완성' : ''));
    }
    const hd = vis && used > 0 || endOn; if (hd && !stand.t && armed) stand.fl = 1; stand.t = hd ? 1 : 0;
    // 부품은 장 순서대로 하나씩. 앞 부품이 자리 잡기 시작해야 다음 부품
    let u = 0; parts.forEach((p, k) => { const su = endOn || (p.ch >= 0 && p.ch < used);
      if (endOn || !armed || !moving) { p.t = su ? 1 : 0; if (p.t && !p.at) p.at = now; if (!p.t) p.at = 0; }
      else if (!su) { p.at = 0; p.t = 0; }
      else if (!p.at) { const pq = parts[k - 1], rd = !k ? stand.v > .85 && stand.fl < .45 : !!pq.at && pq.v > .32;
        if (rd) { p.at = now; say(p.nm); } }
      if (p.at) p.t = 1; if (p.t) u++; });
    if (u !== lastU) { lastU = u; lab.classList.toggle('full', u >= parts.length); }
    it.want = vis ? 1 : 0; }
  ambient.add((ms, dt, moving) => {
    if (!ready || innerWidth <= 1100) return;
    if (!root.classList.contains('in') && it.sh <= .01) return;
    const t = ms * ambient.rate / 1000; size(); readGa();
    step(ms + 1, moving);
    // Chapter changes still show their completed parts when motion is disabled.
    if (!moving) {
      it.sh = it.want;
      stand.v = stand.t; stand.fl = 0;
      for (const p of parts) { p.v = p.t; p.snap = 0; }
    }
    const [ax, ay, px] = place();
    it.sh += (it.want - it.sh) * Math.min(1, dt * 4);
    const on = it.sh > .01; G.visible = on; cv.style.visibility = on ? '' : 'hidden'; if (!on) return;
    const S = stand; S.v += (S.t - S.v) * Math.min(1, dt * 4.2); if (Math.abs(S.t - S.v) < .003) S.v = S.t; S.fl = Math.max(0, S.fl - dt * .8);
    S.g.visible = S.v > .01; S.g.scale.setScalar(Math.max(.001, back(cl(S.v)))); S.g.rotation.y = (1 - ease(cl(S.v))) * 2.2; S.ring.color.copy(gaC); S.ring.opacity = .5 + S.fl * .5 + Math.sin(t * 2.4) * .12;
    const sv = ease(cl(S.v));
    S.bp.visible = S.v > .01; S.bp.scale.set(1, Math.max(.001, ease(cl(S.v * 1.25))), 1); S.grid.color.copy(gaC); S.pan.color.copy(gaC);
    S.grid.opacity = (.16 + S.fl * .45) * sv * (1 - it.done * .55); S.pan.opacity = (.05 + S.fl * .12) * sv * (1 - it.done * .6);
    S.scan.visible = S.fl > .02; S.scan.position.y = S.ph / 2 - (1 - S.fl) * S.ph; S.scanM.opacity = Math.sin(S.fl * Math.PI) * .9;
    S.brM.opacity = sv * (.55 + S.fl * .45); S.brs.forEach(c => { const k = 1 + (1 - sv) * 1.4; c.position.set(c.userData.p[0] * k, c.userData.p[1] * k, .05); });
    const gl = (1 + Math.sin(S.fl * Math.PI) * 2.2) * (.35 + .65 * sv);
    edgeM.color.lerp(gaC, .05); holoM.color.lerp(gaC, .05); edgeM.opacity = Math.min(1, .34 * gl) * sv; holoM.opacity = .05 * gl * sv;
    let full = 1; parts.forEach(p => { const pv = p.v; p.v += (p.t - p.v) * Math.min(1, dt * 4.8); if (Math.abs(p.t - p.v) < .003) p.v = p.t; if (pv < .93 && p.v >= .93 && p.t === 1) p.snap = 1; p.snap = Math.max(0, p.snap - dt * 2.4);
      const e = p.v <= 0 ? 0 : back(cl(p.v)), f = 1 - ease(cl(p.v)); p.g.visible = p.v > .01; p.gh.visible = p.v < .99;
      p.g.position.copy(p.from).multiplyScalar(f / IN.scale.x); p.g.rotation.set(f * 2.4, f * 3.2, f * 1.2); const s = Math.max(.001, Math.min(1.12, e)) * (1 + Math.sin(p.snap * Math.PI) * .12);
      // 부품은 자기 자리(가운데 c)를 중심으로 커진다
      p.g.scale.setScalar(s); p.g.position.add(p.c.clone().sub(p.p0).multiplyScalar(1 - s)).add(p.p0); if (p.v < .999) full = 0; });
    it.done += (full - it.done) * Math.min(1, dt * 3); it.sn = parts.reduce((a, p) => a + p.snap, 0);
    G.position.copy(W2(ax, ay));
    G.scale.setScalar(Math.max(.0001, px * upp / (SZ * 1.15) * ease(cl(it.sh))));
    G.rotation.set(-.1 + Math.sin(t * .8) * .04, -.22 + Math.sin(t * .55) * .24, Math.sin(t * .7) * .03);
    G.position.y += Math.sin(t * 1.3) * .1;
    glow.color.lerp(gaC, .1); LB.emissive.lerp(gaC, .1); glow.position.set(G.position.x - 3, G.position.y + 2, 6); glow.intensity = 30 + it.done * 140 + it.sn * 160; fill.position.set(G.position.x + 4, G.position.y - 3, 8); fill.intensity = 26;
    LB.emissiveIntensity = .5 + it.done * 2.2 + Math.sin(t * 3) * .25 * it.done; glowMats.forEach(M => { if (M.userData.e0 === undefined) M.userData.e0 = M.emissiveIntensity; M.emissiveIntensity = M.userData.e0 * (.6 + it.done * .8 + Math.sin(t * 3) * .15 * it.done); });
    // Use the full buffer only while parts are moving into place.
    const narrow = !parts.some(p => p.t !== p.v);
    if (narrow && !clipped) R.clear();
    if (narrow) R.setScissor(0, 0, Math.ceil(ax + px * 1.25), h);
    R.setScissorTest(narrow);
    clipped = narrow;
    R.render(scene, cam);
  });
}
