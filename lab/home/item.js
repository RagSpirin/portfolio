// lab/home 물건: 항목마다 자기 물건 하나가 글 단 안, 그 항목 바로 위에 떠 있다(형락 님 12/11 17:44 "왼쪽 오브젝트를 내용 쪽 위나 아래에, 넘어가면 오른쪽으로 합쳐지게, 누르면 작동").
// 역량 카드 위, 이력 줄 오른쪽, 게임과 영화와 책 표지 줄 위. 누르면 물건마다 다른 동작, 구역을 지나면 하나씩 오른쪽 캐릭터에게 날아가 장착된다(영화는 캐릭터 뒤 배경, 책은 주문서).
// 기본 홈의 29개 소품은 collection.js에서 tokens, culture, reading 모델에 연결한다. 이전 모드의 조립용 모델은 별도로 유지한다.
// 아래 item() 의 부품 묶음은 오른쪽 캐릭터 이야기(작업대, 배낭, 게임 팩 복제, char.js grab)와 장착용 복제(gm)에 그대로 쓴다. 화면에는 so 부품의 복제만 그린다
import * as T from 'three';
import {attachCollection} from './collection.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {studioLight} from './studio.js';
const root = document.documentElement, q = new URLSearchParams(location.search);
if (!root.classList.contains('tv') && q.get('l') !== 'shelf' && (innerWidth > 1100 || root.classList.contains('orbit'))) {
  const cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x), back = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const cv = document.createElement('canvas'); cv.id = 'ci'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  root.classList.add('itm');
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); const ratio=Math.max(1.35,devicePixelRatio || 1);
  R.setPixelRatio(Math.min(2,ratio,Math.max(1,Math.sqrt(3400000/(innerWidth*innerHeight)))));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), D = 40; cam.position.set(0, 0, D);
  studioLight(R,scene); // 금속(금화, 도끼 날, 경첩)이 검게 죽지 않게 방 빛을 비춤(12/11)
  R.toneMappingExposure=1.05;
  const hemi = new T.HemisphereLight(0xf4f6ff, 0x443056, .48), key = new T.DirectionalLight(0xffeddc, 2.65); key.position.set(-6, 7, 5);
  const glow = new T.PointLight(0x4fd2ff, 0, 30), fill = new T.PointLight(0xffffff, 0, 30); scene.add(hemi, key, glow, fill);
  // 윤곽 빛(12/11 18시 "물건이 배경에 가려져 잘 안 보임"): 뒤 위에서 비춰 물건 테두리가 밝게 떠서 어두운 유리 위 어두운 물건, 흰 판 위 흰 물건 모두 모양이 읽힘. 어두운 판(lt 없음)이면 전체 빛도 조금 올림
  const rim = new T.DirectionalLight(0xaed4ff, root.classList.contains('lt') ? 2.2 : 3.1);
  rim.position.set(5, 2, -5); scene.add(rim);

  const rr = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const ext = (shape, d, bv) => { const g = new T.ExtrudeGeometry(shape, {depth: d, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: 4, curveSegments: 22}); g.translate(0, 0, -d / 2); return g; };
  const slab = (w, h, r, d, bv) => ext(rr(w, h, r), d, bv);
  const cyl = (r, d, n = 40) => { const g = new T.CylinderGeometry(r, r, d, n); g.rotateX(Math.PI / 2); return g; };
  const std = (c, o = {}) => new T.MeshPhysicalMaterial(Object.assign({color: c, roughness: .42, metalness: .08, clearcoat: .6, clearcoatRoughness: .35}, o));
  const mesh = (geo, mat, p, r, s) => { const m = new T.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) m.scale.set(...s); return m; };
  const SH2 = std(0x20232e), WH = std(0xf1f1ee, {roughness: .5}), DK = std(0x14161d, {roughness: .6}), GOLD = std(0xe0aa3e, {metalness: .65, roughness: .3}), STEEL = std(0xb9bfcc, {metalness: .5, roughness: .35});
  const LB = std(0xffffff, {emissive: 0x4fd2ff, emissiveIntensity: 1.6, roughness: .3});
  // 실제 그림(표지, 포스터, 캡처)을 붙인 판: 그림 비율이 판과 달라도 가운데를 잘라 채운다
  const TL = new T.TextureLoader(), ANI = R.capabilities.getMaxAnisotropy();
  const fit = (t, a) => { const im = t.image; if (!im || !im.width) return; const ia = im.width / im.height; if (ia > a) { t.repeat.set(a / ia, 1); t.offset.set((1 - a / ia) / 2, 0); } else { t.repeat.set(1, ia / a); t.offset.set(0, (1 - ia / a) / 2); } t.needsUpdate = true; };
  const pic = (src, w, h, e = .28) => { const t = TL.load(src, () => fit(t, w / h)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANI;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({map: t, roughness: .55, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: e})); };
  const Q = (s, sel, i = 0) => s.querySelectorAll(sel)[i];

  const items = [];
  // 아이템 하나: id = 구역, wu = 폭(단위), ty = 캐릭터에게 닿는 높이, ST = 덩어리 목록({f: 구역 → 요소들, n: 덩어리 이름, pn: 부품 이름}),
  // build(part, cvs) 가 부품을 만든다. part(메시들, 날아오는 자리, {s: 덩어리 번호, g: glb 노드 이름, card: 표지 번호, cv: 표지 줄 번호, nm: 부품 이름, fx: v => …})
  const GL = q.get('fig') !== '0' ? new GLTFLoader().setMeshoptDecoder(MeshoptDecoder) : null;
  const gallery=GL&&root.classList.contains('orbit')&&q.get('char')!=='old';
  function item(id, wu, ty, ST, build, file, oy = 0) { const sec = document.getElementById(id); if (!sec) return; const G = new T.Group(), IN = new T.Group(), parts = []; IN.position.y = oy; G.add(IN); scene.add(G);
    const cvs = [...sec.querySelectorAll('.cv')].map(c => [...c.querySelectorAll('button')].map(b => { const im = b.querySelector('img'); return {src: im ? im.getAttribute('src') : '', nm: b.getAttribute('aria-label') || ''}; }));
    // 12/11 14:09 형락 님 "왼쪽에 역량이나 그런게 해당 오브젝트가 되게끔, 왼쪽 막 그렇게 하는 거 별로": 큰 조립(작업대, 설계판, 받침대, 옅은 자리 선)은 왼쪽에 보이지 않는다.
    // 항목 하나(so)가 카드에서 자기 물건으로 바뀌어 그 하나만 가운데 보였다가 캐릭터에게 날아간다. hid 부품은 오른쪽 캐릭터 이야기(작업대, 배낭, 게임 팩 복제)에만 쓴다
    const part = (meshes, from, o = {}) => { const g = new T.Group(), ghost = new T.Group(); meshes.forEach(m => g.add(m));
      (o.add || []).forEach(m => { m.userData.keep = 1; g.add(m); });
      IN.add(g); parts.push(Object.assign({g, ghost, from: new T.Vector3(...from), t: 0, v: 0, snap: 0, at: 0, s: 0, nm: ''}, o)); };
    build(part, cvs);
    parts.forEach((p, k) => { p.c = new T.Box3().setFromObject(p.g).getCenter(new T.Vector3()); p.first = !k || parts[k - 1].s !== p.s; });
    // 장착용 복제: 물건 메시를 그 가운데 기준으로 모은 보이지 않는 묶음(날아갈 때와 캐릭터 몸에 붙일 때 이걸 복제한다)
    parts.forEach(p => { if (!p.gself) return; const G2 = new T.Group(); G2.position.copy(p.c); p.g.children.forEach(c => { if (!c.isMesh) return; const m = c.clone(); m.position.sub(p.c); G2.add(m); }); G2.visible = false; G2.userData.keep = 1; p.g.add(G2); p.gm = G2; });
    // 구역의 시작: 구역 머리가 화면 가운데에 오면 아이템 아래에 빛나는 받침대가 놓이고 설계선이 한 번 밝아진다.
    const bb = new T.Box3().setFromObject(IN); bb.min.y -= oy; bb.max.y -= oy; const bw = Math.min(Math.max(bb.max.x - bb.min.x, 2.4), 5.6), st = new T.Group(); st.position.y = bb.min.y - .55;
    const SR = root.classList.contains('lt') ? std(0xe6e9ef, {roughness: .8, clearcoat: 0, emissive: 0xc9d0dc, emissiveIntensity: .45}) : std(0x2b2f3d, {roughness: .5}); st.add(mesh(new T.CylinderGeometry(bw * .46, bw * .5, .3, 56), SR, [0, 0, 0]));
    const ringM = new T.MeshBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: .9}); const ring = new T.Mesh(new T.TorusGeometry(bw * .47, .06, 8, 72), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = .17; st.add(ring);
    [0, 1, 2, 3, 4, 5].forEach(i => { const a = i / 6 * Math.PI * 2; st.add(mesh(new T.SphereGeometry(.09, 12, 8), LB, [Math.cos(a) * bw * .38, .2, Math.sin(a) * bw * .38])); });
    // 준비 장면: 아이템 뒤에 설계판(격자)이 위아래로 펼쳐지고, 네 모서리 틀이 바깥에서 모여들고, 빛줄 하나가 위에서 아래로 훑는다
    const bh = Math.max(bb.max.y - bb.min.y, 2.4), pw = bw * 1.1 + .5, ph = bh * 1.1 + 1.1, pz = bb.min.z - .6, cy = (bb.max.y + bb.min.y) / 2 - .25, bp = new T.Group(); bp.position.set(0, cy, pz);
    const gridM = new T.LineBasicMaterial({color: root.classList.contains('lt') ? 0x2a7fb8 : 0x4fd2ff, transparent: true, opacity: 0}), gv = [];
    for (let x = -pw / 2; x <= pw / 2 + 1e-6; x += pw / 10) gv.push(x, -ph / 2, 0, x, ph / 2, 0);
    for (let y = -ph / 2; y <= ph / 2 + 1e-6; y += ph / 10) gv.push(-pw / 2, y, 0, pw / 2, y, 0);
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gv, 3)); const grid = new T.LineSegments(gg, gridM);
    const panM = new T.MeshBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: 0, depthWrite: false}), pan = new T.Mesh(new T.PlaneGeometry(pw, ph), panM); pan.position.z = -.02;
    const scanM = new T.MeshBasicMaterial({color: root.classList.contains('lt') ? 0x3d6bff : 0xffffff, transparent: true, opacity: 0, depthWrite: false}), scan = new T.Mesh(new T.PlaneGeometry(pw * 1.04, .09), scanM); scan.position.z = .03;
    bp.add(pan, grid, scan);
    const brM = new T.MeshBasicMaterial({color: root.classList.contains('lt') ? 0x33415f : 0xffffff, transparent: true, opacity: 0}), brs = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const c = new T.Group(); c.add(mesh(new T.BoxGeometry(.9, .09, .09), brM, [-sx * .45, 0, 0]), mesh(new T.BoxGeometry(.09, .9, .09), brM, [0, -sy * .45, 0])); c.userData.p = [sx * (pw / 2 + .15), sy * (ph / 2 + .15)]; bp.add(c); brs.push(c); });
    const stand = {g: st, ring: ringM, t: 0, v: 0, fl: 0, bp, grid: gridM, pan: panM, scan, scanM, brM, brs, ph};
    // Blender로 만든 같은 부품(items/<file>.glb 의 p0, p1, ...)이 오면 메시만 바꾼다. 옅은 선(자리)과 그림 판(keep)은 그대로 둔다.
    if (GL && file && !gallery) GL.load('items/' + file + '.glb', g => parts.forEach(p => { const n = p.g && p.gn && g.scene.getObjectByName(p.gn); if (!n) return;
      [...p.g.children].forEach(c => { if (!c.userData.keep) p.g.remove(c); }); [...n.children].forEach(c => { c.traverse(m => { if (m.isMesh && m.material && m.material.name === 'light') m.material = LB; }); p.g.add(c); }); }));
    const h2 = sec.querySelector('h2');
    items.push({sec, G, IN, parts, stand, ST, B: null, SU: ST.map(() => 0), cvs, hd: sec.querySelector(':scope > .sh'), title: h2 ? h2.textContent.trim() : '', wu, ty, fly: 0, dir: 0, ft: 0, gp: null, up: -1, sh: 0, done: 0, u: 0}); G.visible = false; }

  // ───── 주요 역량: 기획자의 작업대(형락 님 12/10 카드 선택). 역량 카드 다섯이 가운데를 지나면 카드 그림이 하나씩 떠올라 자기 물건이 되어 책상 위에 놓인다.
  // 12/11부터 물건이 하나씩 캐릭터에게 날아가 장착된다(아래)
  // 근거 = 모니터(실제 근거 화면), 다루는 도구 여섯 갈래 = 책상 소품 여섯(키보드, 노트와 펜, 탁상 달력, 서랍장, 그림 태블릿, AI 보조 로봇)
  item('skills', 6.0, .5, [
    {f: s => [Q(s, '.skc')], n: '역량 카드 다섯', pn: '작업대'},
    {f: s => [Q(s, '.skd')], n: '역량 근거', pn: '모니터'},
    {f: s => [Q(s, 'h3.th'), Q(s, '.tools')], n: '다루는 도구', pn: '책상 소품 여섯'}], (part, cvs) => {
    cvs[9] = [...document.querySelectorAll('#skills .skc .sk')].map(a => { const im = a.querySelector('.tb img'), h = a.querySelector('h3'); return {src: im ? im.getAttribute('src') : '', nm: h ? h.textContent.trim() : ''}; });
    const TOP = -.87, WOOD = std(0xd49a5c, {roughness: .55, clearcoat: .3}), LEG = std(0x3b4150, {roughness: .5, metalness: .2}), PAPER = std(0xf4f5f7, {roughness: .7, clearcoat: .1});
    const vcyl = (r, h, n = 32, r2) => new T.CylinderGeometry(r, r2 ?? r, h, n);
    // 묶음(그룹)을 만든 뒤 변형을 메시마다 풀어 넣는다(부품은 메시 목록을 받는다)
    const flat = (g, p, r) => { if (p) g.position.set(...p); if (r) g.rotation.set(...r); g.updateMatrix(); const out = [...g.children]; out.forEach(c => { c.applyMatrix4(g.matrix); g.remove(c); }); return out; };
    // 작업대: 상판, 양옆 다리, 뒤 가로대
    part([mesh(slab(5.7, .26, .1, 2.5, .04), WOOD, [0, -1.0, 0]), mesh(slab(.24, 2.0, .06, 2.2, .03), LEG, [-2.6, -2.13, 0]), mesh(slab(.24, 2.0, .06, 2.2, .03), LEG, [2.6, -2.13, 0]), mesh(slab(5.0, .3, .05, .12, .02), LEG, [0, -1.6, -.95])], [0, -8, 2], {s: 0, hid: 1});
    // 역량은 역량 물건으로(형락 님 12/11 13:48 "역량은 역량대로"): 카드 한 장이 작업대 위 자기 물건이 되고, 잠깐 머문 뒤 글 뒤로 날아가 캐릭터에게 장착된다(gself: 그 물건의 복제가 날아감, char.js 가 p.eq 를 본다)
    // 플레이어 학습 설계 = 등불, 게이머의 시선 = 게임패드, 피드백 수용 = 말풍선, 리더십 = 깃발, 재해석 = 프리즘
    // 등불: 받침, 빛나는 유리, 기둥 넷, 지붕, 손잡이
    const glassM = std(0xffd27a, {emissive: 0xffa53d, emissiveIntensity: 1.3, roughness: .15, clearcoat: 1, transparent: true, opacity: .92});
    const lan = new T.Group(); lan.add(mesh(vcyl(.34, .1), LEG, [0, .05, 0]), mesh(vcyl(.24, .56, 24), glassM, [0, .4, 0]), mesh(vcyl(.1, .26, 6, .36), LEG, [0, .82, 0]), mesh(new T.TorusGeometry(.15, .035, 8, 24), GOLD, [0, 1.04, 0]));
    [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + Math.PI / 4; lan.add(mesh(vcyl(.03, .58, 8), GOLD, [Math.cos(a) * .27, .4, Math.sin(a) * .27])); });
    part(flat(lan, [-2.2, TOP, -.6]), [0, 1.3, .9], {s: 0, card: 0, cv: 9, ip: 1, nm: '등불', gk: 'lantern', gself: 1, so: 1, fx: (v, t) => { glassM.emissiveIntensity = (1.1 + Math.sin(t * 2.2) * .25) * v; }});
    // 게임패드: 몸통과 손잡이, 십자 단추, 색 단추 넷, 엄지 막대 둘. 어두운 바탕에서도 보이게 흰 몸통(형락 님 12/11 "패드 쥐는 게 이상"). 책상 앞쪽에 비스듬히 세워 둔다
    const pad = new T.Group(), PB = std(0xe9ecf2, {roughness: .45}), cap = new T.Mesh(new T.CapsuleGeometry(.3, .62, 8, 20), PB); cap.rotation.z = Math.PI / 2; pad.add(cap);
    [-1, 1].forEach(sx => pad.add(mesh(new T.SphereGeometry(.3, 20, 14), PB, [sx * .5, -.2, 0], 0, [1, 1.15, .9])));
    pad.add(mesh(new T.BoxGeometry(.3, .09, .06), DK, [-.4, .03, .29]), mesh(new T.BoxGeometry(.09, .3, .06), DK, [-.4, .03, .29]));
    [[0, .12, 0xff5b5b], [.12, 0, 0x4fd2ff], [0, -.12, 0xffd24a], [-.12, 0, 0x34d28c]].forEach(([x, y, c]) => pad.add(mesh(new T.SphereGeometry(.055, 12, 8), std(c, {emissive: c, emissiveIntensity: .35}), [.4 + x, .04 + y, .27])));
    [-1, 1].forEach(sx => { pad.add(mesh(cyl(.085, .1, 18), DK, [sx * .16, -.13, .28]), mesh(cyl(.11, .03, 18), SH2, [sx * .16, -.13, .25])); });
    part(flat(pad, [-1.4, TOP + .38, .72], [-.55, .25, .08]), [0, 1.3, .9], {s: 0, card: 1, cv: 9, ip: 1, nm: '게임패드', gk: 'pad', gself: 1, so: 1});
    // 말풍선: 책상 위에 떠 있고 점 셋이 차례로 튄다
    const bub = new T.Group(), tail = new T.Shape(); tail.moveTo(-.18, 0); tail.lineTo(.12, 0); tail.lineTo(-.28, -.42); tail.closePath();
    const dots = [0, 1, 2].map(i => mesh(new T.SphereGeometry(.09, 14, 10), DK, [-.3 + i * .3, 0, .14]));
    bub.add(mesh(slab(1.45, .92, .38, .22, .04), WH, [0, 0, 0]), mesh(ext(tail, .18, .03), WH, [-.2, -.4, 0]), ...dots);
    const bubM = flat(bub, [.35, 1.95, -.3], [0, -.1, 0]), bubY = bubM.map(m => m.position.y);
    part(bubM, [0, 1.1, .9], {s: 0, card: 2, cv: 9, ip: 1, nm: '말풍선', gk: 'bubble', gself: 1, so: 1, fx: (v, t) => { bubM.forEach((m, i) => { m.position.y = bubY[i] + Math.sin(t * 1.5) * .07 * v; }); dots.forEach((d, i) => { d.position.y = bubY[2 + i] + Math.sin(t * 1.5) * .07 * v + Math.max(0, Math.sin(t * 5 - i * .9)) * .08 * v; }); }});
    // 깃발: 받침, 깃대, 물결치는 천
    const clothG = new T.PlaneGeometry(1.1, .72, 16, 4); clothG.translate(-.55, 0, 0); const cp = clothG.attributes.position, cx0 = Float32Array.from(cp.array);
    const cloth = mesh(clothG, std(0xe5502a, {side: T.DoubleSide, roughness: .6, clearcoat: .2}), [2.3, TOP + 2.95, -.7]);
    part([mesh(vcyl(.24, .1), LEG, [2.3, TOP + .05, -.7]), mesh(vcyl(.035, 3.35, 10), STEEL, [2.3, TOP + 1.72, -.7]), mesh(new T.SphereGeometry(.08, 12, 8), GOLD, [2.3, TOP + 3.42, -.7]), cloth], [0, 1.1, .9],
      {s: 0, card: 3, cv: 9, ip: 1, nm: '깃발', gk: 'flag', gself: 1, so: 1, fx: (v, t) => { for (let i = 0; i < cp.count; i++) { const x = cx0[i * 3]; cp.array[i * 3 + 2] = Math.sin(-x * 4.2 - t * 4) * .1 * (-x / 1.1) * v; } cp.needsUpdate = true; clothG.computeVertexNormals(); }});
    // 프리즘: 흰 빛줄이 들어가 여러 색으로 갈라져 나온다
    const PZ = [1.55, TOP + .25, .55], rays = [];
    const prz = [mesh(vcyl(.5, .7, 3), std(0xd8f0ff, {transparent: true, opacity: .7, roughness: .04, clearcoat: 1, emissive: 0x7fc4ff, emissiveIntensity: .28, flatShading: true}), PZ, [-Math.PI / 2, 0, 0]),
      mesh(new T.BoxGeometry(.85, .035, .035), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .9}), [PZ[0] - .7, PZ[1] + .05, PZ[2]])];
    [0xff4d4d, 0xffa53d, 0xffe14d, 0x4fd27a, 0x4f9dff, 0x9a6bff].forEach((c, i) => { const a = .2 - i * .085, L = .95, m = mesh(new T.BoxGeometry(L, .03, .03), new T.MeshBasicMaterial({color: c, transparent: true, opacity: .9}), [PZ[0] + .22 + Math.cos(a) * L / 2, PZ[1] + .05 + Math.sin(a) * L / 2, PZ[2]], [0, 0, a]); rays.push(m); prz.push(m); });
    part(prz, [0, 1.3, .9], {s: 0, card: 4, cv: 9, ip: 1, nm: '프리즘', gk: 'prism', gself: 1, so: 1, fx: (v, t) => rays.forEach((m, i) => { m.material.opacity = (.55 + .4 * Math.sin(t * 3 + i)) * v; })});
    // 근거: 모니터 화면에 실제 근거 그림(탈출 구간 시선 유도 화면). 켜지면 등불과 단추가 함께 밝아진다
    const proofs = [...document.querySelectorAll('#skills .skd .prf img, #skills .skd .svp img')].map(i => i.getAttribute('src')).filter(Boolean).slice(0, 10), mon = new T.Group(); let scr = null;
    mon.add(mesh(slab(.9, .08, .03, .55, .02), LEG, [0, TOP + .04, 0]), mesh(slab(.14, .9, .04, .1, .02), LEG, [0, TOP + .5, -.02]), mesh(slab(2.6, 1.6, .1, .12, .03), DK, [0, .55, .04]));
    if (proofs.length) { scr = pic(proofs[0], 2.42, 1.42, .45); scr.position.set(0, .55, .16); mon.add(scr); }
    const texs = proofs.map((s, i) => { if (!i && scr) return scr.material.map; const tx = TL.load(s, () => fit(tx, 2.42 / 1.42)); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = ANI; return tx; }); let shown = 0;
    part(flat(mon, [-.3, 0, -.55]), [0, 9, -2], {s: 1, hid: 1, fx: (v, t) => { if (!scr || v < .9) return; const k = Math.floor(t / 2.6) % texs.length; if (k !== shown && texs[k].image) { shown = k; scr.material.map = scr.material.emissiveMap = texs[k]; scr.material.needsUpdate = true; } }});
    // 다루는 도구 여섯 갈래 = 책상 소품 여섯
    const kb = new T.Group(); kb.add(mesh(slab(1.55, .1, .04, .56, .02), std(0xe9ebef), [0, 0, 0])); [0, 1, 2].forEach(r => kb.add(mesh(new T.BoxGeometry(1.32 - r * .1, .04, .12), DK, [0, .06, -.17 + r * .17])));
    part(flat(kb, [.25, TOP + .06, .78], [.1, 0, 0]), [-2, -8, 7], {s: 2, hid: 1});
    const nb = new T.Group(); nb.add(mesh(slab(.92, .08, .04, .64, .02), std(0x3a6bd8, {roughness: .6}), [0, 0, 0]), mesh(slab(.86, .03, .03, .58, .01), PAPER, [0, .055, 0]), mesh(cyl(.025, .8, 10), GOLD, [.05, .1, 0], [0, .5, 0]));
    part(flat(nb, [-2.05, TOP + .05, .02], [0, .2, 0]), [-9, -2, 5], {s: 2, hid: 1});
    const cal = new T.Group(); cal.add(mesh(slab(.66, .6, .05, .06, .02), PAPER, [0, 0, 0]), mesh(new T.BoxGeometry(.66, .14, .07), std(0xe5502a), [0, .25, 0]), mesh(new T.BoxGeometry(.6, .5, .05), LEG, [0, -.06, -.16], [.5, 0, 0]));
    [0, 1, 2].forEach(r => [0, 1, 2, 3].forEach(c => cal.add(mesh(new T.BoxGeometry(.08, .06, .02), DK, [-.2 + c * .13, .08 - r * .12, .04]))));
    part(flat(cal, [1.45, TOP + .32, -.72], [-.2, -.25, 0]), [5, 8, -2], {s: 2, hid: 1});
    const dr = new T.Group(); dr.add(mesh(slab(1.4, 1.55, .06, 2.0, .03), std(0xe4e7ec), [0, 0, 0])); [0, 1, 2].forEach(i => { dr.add(mesh(slab(1.24, .42, .05, .06, .02), std(0xf6f7f9), [0, .5 - i * .5, 1.01]), mesh(new T.BoxGeometry(.4, .05, .06), GOLD, [0, .5 - i * .5, 1.06])); });
    part(flat(dr, [1.7, -1.93, .05]), [9, -6, 4], {s: 2, hid: 1});
    const tb = new T.Group(); tb.add(mesh(slab(1.0, 1.3, .08, .07, .02), DK, [0, 0, 0]), mesh(new T.PlaneGeometry(.82, 1.08), std(0x7fa8ff, {emissive: 0x4f7dff, emissiveIntensity: .35}), [0, 0, .04]), mesh(cyl(.02, .9, 8), WH, [.62, -.1, .02], [0, 0, .3]));
    part(flat(tb, [-1.5, -2.45, -.35], [-.22, .15, 0]), [-9, -9, 3], {s: 2, hid: 1});
    const bot = new T.Group(); bot.add(mesh(slab(.6, .44, .14, .4, .04), WH, [0, 0, 0]), mesh(new T.SphereGeometry(.06, 12, 8), LB, [-.13, .03, .21]), mesh(new T.SphereGeometry(.06, 12, 8), LB, [.13, .03, .21]), mesh(vcyl(.018, .2, 8), STEEL, [0, .32, 0]), mesh(new T.SphereGeometry(.05, 12, 8), std(0xe5502a, {emissive: 0xe5502a, emissiveIntensity: .5}), [0, .44, 0]));
    part(flat(bot, [-1.05, 1.62, -.55], [0, .3, 0]), [-4, 10, 0], {s: 2, hid: 1});
  }, null, .27); Object.assign(items[items.length - 1], {sw: .45, tx: .3});

  // ───── 개인 이력: 배지. 줄 하나가 덩어리 하나(실무 경력 → 리본, 교육 → 금 원판, 학력 → 안쪽 판, 병역 → 별)
  // ───── 개인 이력: 모험가의 배낭(형락 님 12/10 23:41 "개인 이력도 오브젝트 바꿔줘"). 이력 줄 하나 = 카드 한 장(기관 이름 → 물건)이 배낭의 자기 자리로 들어간다.
  // 실무 경력 → 배낭 몸체와 옆주머니의 돋보기(QA), 교육 → 덮개 위 기획 두루마리, 학력 → 맨 위 학사모, 병역 → 앞 끈에 걸린 군번줄. 완성되면 캐릭터가 메는 가방으로 이어진다
  item('career', 4.6, .44, ['교육', '실무 경력', '학력', '병역'].map((n, i) => ({f: s => [Q(s, 'article.cr', i)], n, pn: ['배낭', '두루마리', '학사모', '군번줄'][i]})), (part, cvs) => {
    cvs[8] = [...document.querySelectorAll('#career article.cr')].map(a => { const h = a.querySelector('h3'); return {src: '', nm: h ? h.textContent.trim() : ''}; });
    const vcyl = (r, h, n = 32, r2) => new T.CylinderGeometry(r, r2 ?? r, h, n);
    const flat = (g, p, r) => { if (p) g.position.set(...p); if (r) g.rotation.set(...r); g.updateMatrix(); const out = [...g.children]; out.forEach(c => { c.applyMatrix4(g.matrix); g.remove(c); }); return out; };
    const CAN = std(0xc8763c, {roughness: .82, clearcoat: .05}), CAN2 = std(0x9a5427, {roughness: .8, clearcoat: .05}), STRAP = std(0x3a2c24, {roughness: .7, clearcoat: .1}), NAVY = std(0x1d2435, {roughness: .6});
    // 배낭: 본체, 윗덮개, 앞 덮개, 앞주머니, 옆주머니, 앞 끈 둘과 고리, 손잡이
    const pk = [mesh(slab(2.4, 2.9, .5, 1.2, .1), CAN, [0, -.25, 0]), mesh(slab(2.5, .7, .3, 1.32, .08), CAN2, [0, 1.2, 0]), mesh(slab(2.0, .9, .35, .2, .05), CAN2, [0, .82, .72]),
      mesh(slab(1.7, 1.05, .32, .36, .06), CAN2, [0, -.95, .85]), mesh(slab(.42, 1.1, .16, .8, .05), CAN2, [1.42, -.75, 0]),
      mesh(slab(.18, 1.25, .05, .06, .02), STRAP, [-.55, .55, .9]), mesh(slab(.18, 1.25, .05, .06, .02), STRAP, [.55, .55, .9]),
      mesh(slab(.3, .22, .05, .08, .02), STEEL, [-.55, .02, .95]), mesh(slab(.3, .22, .05, .08, .02), STEEL, [.55, .02, .95]),
      mesh(new T.TorusGeometry(.3, .06, 8, 24, Math.PI), STRAP, [0, 1.6, 0])];
    // 실무 경력(QA): 옆주머니에 꽂힌 돋보기
    const glass = std(0xcfe8ff, {transparent: true, opacity: .5, roughness: .05, clearcoat: 1, emissive: 0x9fd0ff, emissiveIntensity: .3});
    const mg = new T.Group(); mg.add(mesh(new T.TorusGeometry(.36, .07, 12, 40), GOLD, [0, 0, 0]), mesh(cyl(.33, .04), glass, [0, 0, 0]), mesh(vcyl(.1, .16), GOLD, [0, -.44, 0]), mesh(vcyl(.075, .9), STRAP, [0, -.95, 0]));
    part(pk.concat(flat(mg, [1.6, .5, .2], [0, -.35, -.28])), [0, 1.3, .9], {s: 0, card: 0, cv: 8, nm: '배낭', gk: 'pack', gself: 1, so: 1, ss: .7, fx: (v, t) => { glass.emissiveIntensity = (.3 + Math.max(0, Math.sin(t * 1.7)) * .5) * v; }});
    // 교육: 윗덮개에 묶인 기획 두루마리(종이 말이, 양끝 손잡이, 붉은 끈)
    const sc = new T.Group(), roll = mesh(vcyl(.24, 2.5, 28), std(0xf3ead2, {roughness: .7, clearcoat: .1}), [0, 0, 0]); roll.rotation.z = Math.PI / 2; sc.add(roll);
    const WD = std(0x5a3b22, {roughness: .5}); [-1, 1].forEach(sx => { const k = mesh(vcyl(.1, .24, 16), WD, [sx * 1.36, 0, 0]); k.rotation.z = Math.PI / 2; sc.add(k, mesh(new T.SphereGeometry(.13, 16, 12), WD, [sx * 1.52, 0, 0])); });
    const tie = mesh(new T.TorusGeometry(.26, .045, 8, 28), std(0xc0392b, {roughness: .5}), [.35, 0, 0]); tie.rotation.y = Math.PI / 2; sc.add(tie, mesh(slab(.5, .36, .05, .015, .005), std(0xf3ead2, {roughness: .7}), [-.4, -.33, .2], [-.3, 0, .05]));
    part(flat(sc, [0, 1.88, .12]), [0, 1.3, .9], {s: 1, card: 1, cv: 8, nm: '두루마리', gk: 'scroll', gself: 1, so: 1});
    // 학력: 맨 위에 비스듬히 얹은 학사모와 금색 술
    const cap = new T.Group(); cap.add(mesh(vcyl(.42, .32, 28, .46), NAVY, [0, 0, 0]), mesh(new T.BoxGeometry(1.25, .07, 1.25), NAVY, [0, .19, 0]), mesh(new T.SphereGeometry(.06, 12, 8), GOLD, [0, .25, 0]));
    const cord = mesh(new T.BoxGeometry(.03, .03, .78), GOLD, [.28, .245, .28]); cord.rotation.y = Math.PI / 4; cap.add(cord, mesh(vcyl(.02, .42, 8), GOLD, [.56, .03, .56]), mesh(vcyl(.03, .26, 10, .08), GOLD, [.56, -.28, .56]));
    part(flat(cap, [-.45, 2.32, .05]), [0, 1.3, .9], {s: 2, card: 2, cv: 8, nm: '학사모', gk: 'cap', gself: 1, so: 1, ss: .6});
    // 병역: 왼쪽 끈 고리에 걸린 군번줄(구슬 줄 + 인식표 둘)
    const MT = std(0xd5dae3, {metalness: .8, roughness: .25}), dt = [];
    for (let i = 0; i < 12; i++) { const u = i / 11, x = -.55 - .38 * u, y = -.06 - .5 * u + Math.sin(u * Math.PI) * .06; dt.push(mesh(new T.SphereGeometry(.035, 8, 6), MT, [x, y, .99 + .04 * u])); }
    dt.push(mesh(slab(.44, .68, .13, .05, .012), MT, [-.95, -.86, 1.06], [0, 0, .12]), mesh(slab(.44, .68, .13, .05, .012), MT, [-1.1, -.93, 1.01], [0, 0, -.12]));
    part(dt, [0, 1.1, .9], {s: 3, card: 3, cv: 8, nm: '군번줄', gk: 'tags', gself: 1, so: 1, ss: .6});
  }, null, -.35); Object.assign(items[items.length - 1], {sw: .8, tx: .12});

  // ───── 플레이 스토리: 게임 팩. 첫 문단 → 몸체, 플레이 캡처 → 라벨(캡처가 라벨 그림), 플레이 기록 → 단자, 인생 게임 여섯 → 라벨의 표지 칸 여섯, 고른 게임 이야기 → 전원 불빛
  item('play', 4.6, .56, [
    {f: s => [Q(s, 'h4.mh'), Q(s, 'p.lead')], n: '게임은 저에게', pn: '몸체'},
    {f: s => [Q(s, 'figure.cap')], n: '직접 캡처한 플레이 장면', pn: '라벨'},
    {f: s => [Q(s, 'ul.rec')], n: '플레이 기록', pn: '단자'},
    {f: s => [Q(s, '.cv')], n: '인생 게임 여섯', pn: '표지 칸'},
    {f: s => [Q(s, '.pk')], n: '고른 게임 이야기', pn: '전원 불빛'}], (part, cvs) => {
    const sec = document.getElementById('play'), capIm = sec.querySelector('figure.cap img'), tiles = [];
    part([mesh(slab(3.5, 3.9, .32, .62, .12), std(0x8d93a6), [0, .1, 0]), mesh(slab(2.5, .5, .1, .5, .06), std(0x7b8194), [0, -2.05, 0])], [0, 0, -9], {s: 0, hid: 1, gn: 'p0'});
    part([0, 1, 2].map(i => mesh(slab(2.5, .1, .04, .1, .02), SH2, [0, 1.72 - i * .22, .37])), [0, 8, 3], {s: 0, hid: 1, gn: 'p1'});
    part([mesh(slab(2.9, 2.3, .14, .08, .03), WH, [0, -.1, .38])], [-8, 0, 5], {s: 1, hid: 1, gn: 'p2'});
    if (capIm) { const b = pic(capIm.getAttribute('src'), 2.6, .98, .3); b.position.set(0, .5, .47); tiles.push(b); part([b], [8, 4, 6], {s: 1, hid: 1, nm: '라벨 그림'}); }
    part([mesh(slab(2.3, .34, .03, .16, .01), std(0x1f6b4a), [0, -2.34, 0])].concat([0, 1, 2, 3, 4, 5].map(i => mesh(new T.BoxGeometry(.2, .3, .2), GOLD, [-.9 + i * .36, -2.34, 0]))), [0, -8, 3], {s: 2, hid: 1, gn: 'p4'});
    // 게임은 게임 아이템으로(형락 님 12/11 "게임은 게임대로"): 표지가 자기 칸에 들어가면 그 게임의 아이템이 칸에서 튀어나와 캐릭터에게 날아가 장착된다(gx: 표지 칸은 그대로 남음)
    // 젤다 야숨 = 트라이포스, 언더테일 = 빨간 하트 영혼, 갓 오브 워 라그나로크 = 서리 도끼, 발더스 게이트 3 = 스무 면 주사위, 보더랜드 2 = 외바퀴 노란 로봇, 슈퍼 마리오 갤럭시 = 파워 스타
    // (형락 님 12/11 21:40 "진짜 그 게임의 대표 상징으로", 21:48 "젤다는 트라이포스로". 공식 디자인을 베끼지 않고 알아볼 특징만, items/gear.glb)
    const GI = [['tri', '트라이포스', .66], ['soul', '빨간 하트 영혼', .55], ['axe', '서리 도끼'], ['d20', '스무 면 주사위', .6], ['bot', '외바퀴 노란 로봇', .72], ['star', '파워 스타', .62]];
    (cvs[0] || []).forEach((c, i) => { const m = pic(c.src, .4, .6, .3), x = -1.1 + i * .44; m.position.set(x, -.62, .47); tiles.push(m); const gi = GI[i] || [];
      part([m], [(i - 2.5) * 3, -7, 6], {s: 3, card: i, cv: 0, nm: gi[1] || '표지 칸 ' + (i + 1), gk: gi[0], so: 1, ss: gi[2] || .8}); });
    part([mesh(new T.CapsuleGeometry(.08, .5, 6, 12), LB, [1.1, 1.72, .38], [0, 0, Math.PI / 2]), mesh(cyl(.12, .1, 20), DK, [-1.35, 1.6, .36])], [6, 7, 5],
      {s: 4, hid: 1, gn: 'p5', fx: v => tiles.forEach(m => m.material.emissiveIntensity = .3 + .3 * v)});
  }, 'pack');

  // ───── 영화와 책: 필름과 책. 영화 첫 문단 → 릴, 감상 기록 → 릴 앞판과 심, 영화 여섯 → 필름 띠와 포스터 칸, 고른 영화 → 영사 빛,
  // 책 첫 문단 → 책꽂이, 책 여덟 → 책 여덟 권(등에 표지), 고른 책 → 책갈피
  item('media', 6.2, .2, [
    {f: s => [Q(s, 'h4.mh'), Q(s, 'p.lead')], n: '영화와 시리즈는 저에게', pn: '필름 릴'},
    {f: s => [Q(s, 'figure.cap'), Q(s, 'ul.rec')], n: '감상 기록', pn: '릴 앞판과 심'},
    {f: s => [Q(s, '.cv')], n: '영화 여섯', pn: '필름 띠'},
    {f: s => [Q(s, '.pk')], n: '고른 영화 이야기', pn: '영사 빛'},
    {f: s => [Q(s, 'h4.mh', 1), Q(s, 'p.lead', 1)], n: '책은 저에게', pn: '책꽂이'},
    {f: s => [Q(s, '.cv', 1)], n: '책 여덟', pn: '책'},
    {f: s => [Q(s, '.pk', 1)], n: '고른 책 이야기', pn: '책갈피'}], (part, cvs) => {
    const ry = 1.55, fl = new T.Shape(); fl.absarc(0, 0, 1.5, 0, Math.PI * 2, false); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 5, h = new T.Path(); h.absarc(Math.cos(a) * .9, Math.sin(a) * .9, .34, 0, Math.PI * 2, true); fl.holes.push(h); }
    part([mesh(cyl(1.5, .08, 56), STEEL, [0, ry, -.24])], [0, 4, -9], {s: 0, hid: 1, gn: 'p0'});
    part([mesh(cyl(1.08, .38, 48), DK, [0, ry, 0])], [-8, 4, 3], {s: 0, hid: 1, gn: 'p1'});
    part([mesh(ext(fl, .08, .02), STEEL, [0, ry, .24])], [8, 5, 5], {s: 1, hid: 1, gn: 'p2'});
    part([mesh(cyl(.3, .66, 28), std(0xff9a3d, {emissive: 0xff9a3d, emissiveIntensity: .3}), [0, ry, 0]), mesh(new T.SphereGeometry(.2, 20, 12), WH, [0, ry, .36], 0, [1, 1, .4])], [0, 9, 6], {s: 1, hid: 1, gn: 'p3'});
    // 영화는 영화 물건으로(형락 님 12/11 "영화는 영화대로"): 포스터 카드가 그 영화의 물건이 되어 캐릭터에게 가고, 캐릭터 뒤 배경이 그 영화의 장면으로 바뀐다(char.js PANO, items/film.glb)
    // 스타워즈 = 빛 검, 브레이킹 배드 = 낡은 캠핑카, 존 윅 = 금화, 브루탈리스트 = 거꾸로 선 자유의 여신상, 왕좌의 게임 = 철 왕좌, 오디세이 = 트로이 목마
    const FO = [['saber', '빛 검', 1, .7], ['rv', '낡은 캠핑카'], ['coin', '금화', .6], ['liberty', '거꾸로 선 자유의 여신상', .82], ['throne', '철 왕좌', .8], ['horse', '트로이 목마', .8]];
    const a = -.62, cx = 2.0, cy = .95, ca = Math.cos(a), sa = Math.sin(a), frames = [];
    part([mesh(slab(2.5, .56, .04, .06, .01), DK, [cx, cy, 0], [0, 0, a])], [9, 0, 2], {s: 2, hid: 1, gn: 'p4'});
    (cvs[0] || []).forEach((c, k) => { const m = pic(c.src, .3, .45, .3); m.position.set(cx + ca * (k - 2.5) * .41, cy + sa * (k - 2.5) * .41, .07); m.rotation.z = a; frames.push(m); const fo = FO[k] || []; part([m], [9, -3 + k, 6], {s: 2, card: k, cv: 0, nm: fo[1] || '필름 칸 ' + (k + 1), gk: fo[0], gf: 'film', so: 1, ss: fo[2] || .8, sr: fo[3] || 0, to: '배경'}); });
    // 영사 빛: 릴에서 위로 퍼지는 빛줄기. 붙으면 필름 칸이 뒤에서 비친 듯 밝아진다
    const bm = new T.MeshBasicMaterial({color: 0xfff0cc, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending});
    const bg = new T.ConeGeometry(1.5, 4.2, 40, 1, true), beam = new T.Mesh(bg, bm), d = new T.Vector3(-.62, .7, .36).normalize();
    beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().negate()); beam.position.set(0, ry, 0).addScaledVector(d, 2.3);
    const lens = mesh(new T.SphereGeometry(.24, 20, 12), std(0xffffff, {emissive: 0xfff0cc, emissiveIntensity: 2}), [0, ry, .5], 0, [1, 1, .5]);
    part([beam, lens], [-6, 8, 4], {s: 3, hid: 1, fx: (v, t) => { frames.forEach(m => m.material.emissiveIntensity = .3 + .45 * v); bm.opacity = (.13 + Math.sin(t * 9) * .02 + Math.sin(t * 2.3) * .03) * v; }});
    // 책꽂이: 책이 설 판과 양 끝 받침
    part([mesh(slab(4.9, .16, .04, 1.3, .02), std(0x7a5236, {roughness: .7, clearcoat: .15}), [0, -2.71, 0]), mesh(slab(.12, 1.3, .03, 1.0, .02), STEEL, [-2.4, -1.98, 0]), mesh(slab(.12, 1.3, .03, 1.0, .02), STEEL, [2.4, -1.98, 0])], [0, -9, 2], {s: 4, hid: 1});
    const BH = [2.1, 2.5, 1.9, 2.4, 2.2, 2.6, 2.0, 2.3], BCc = [0x3a55c8, 0xff6a3d, 0xf1f1ee, 0x34d28c, 0x7c4dff, 0xffd34f, 0xe2506a, 0x2b9fd8];
    BH.forEach((h, i) => { const x = -1.96 + i * .56, y = -2.62 + h / 2, c = (cvs[1] || [])[i], add = [];
      if (c && c.src) { const m = pic(c.src, .42, .63, .3); m.position.set(x, y + .02, .615); add.push(m); }
      part([mesh(slab(.5, h, .05, 1.1, .03), std(BCc[i], {roughness: .65, clearcoat: .2}), [x, y, 0]), mesh(new T.BoxGeometry(.5, .16, .02), i === 2 || i === 5 ? DK : WH, [x, y + h * .28, .59]), mesh(new T.BoxGeometry(.3, .07, .02), i === 2 || i === 5 ? DK : WH, [x, y - h * .3, .59])], [(i - 3.5) * 2.4, -8, 4],
        {s: 5, card: i, cv: 1, gn: 'p' + (6 + i), nm: '책', gk: 'book', gself: 1, so: 1, ss: .62, to: '주문서', add}); });
    // 책갈피: 가장 키 큰 책 위로 나와 앞으로 늘어진 붉은 끈과 금색 술
    const bx = -1.96 + 5 * .56, bt = -2.62 + 2.6, curve = new T.CatmullRomCurve3([new T.Vector3(bx + .04, bt - .15, .1), new T.Vector3(bx + .07, bt + .26, .28), new T.Vector3(bx + .13, bt + .1, .66), new T.Vector3(bx + .16, bt - .52, .7)]);
    const tip = curve.getPoint(1);
    part([new T.Mesh(new T.TubeGeometry(curve, 28, .035, 6), std(0xe2324a, {roughness: .55})), mesh(new T.ConeGeometry(.08, .2, 12), GOLD, [tip.x, tip.y - .1, tip.z], [Math.PI, 0, 0]), mesh(new T.SphereGeometry(.06, 12, 8), GOLD, [tip.x, tip.y + .02, tip.z])], [3, 7, 5], {s: 6, hid: 1});
  }, 'media');

  // 게임 아이템 모델: 자리(ga)에 크기(gsz)로 맞춰 넣는다(표지 칸의 것은 날아가기 전까지 숨김)
  // 게임 아이템(items/gear.glb)과 영화 물건(items/film.glb): 크기 1로 맞춰 부품 안에 넣는다. 왼쪽에서는 이것 하나만 보인다(카드에서 바뀐 물건)
  if (GL && !gallery) [['gear', p => !p.gf], ['film', p => p.gf === 'film']].forEach(([f, ok]) => GL.load('items/' + f + '.glb', g => { g.scene.updateMatrixWorld(true); items.forEach(it => it.parts.forEach(p => { if (!p.gk || p.gself || !ok(p)) return; const n = g.scene.getObjectByName(p.gk); if (!n) return;
    const c = n.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(c), cc = bb.getCenter(new T.Vector3()), v = bb.getSize(new T.Vector3()), s = 1 / Math.max(v.x, v.y, v.z);
    c.scale.setScalar(s); c.position.copy(cc).multiplyScalar(-s); const G2 = new T.Group(); G2.add(c); G2.userData.keep = 1; p.g.add(G2); p.gm = G2; p.sk = 0; })); }));
  // ───── 물건은 글 단 안, 그 항목 바로 위에(형락 님 12/11 17:44 "왼쪽 오브젝트를 내용 쪽 위나 아래에 보이게, 넘어가면 오른쪽으로 합쳐지게,
  // 누를 때마다 위에 떠 있는 오브젝트가 작동"). 자리(.ob)는 역량 카드 위, 이력 줄 오른쪽, 표지 줄 위의 띠(.obr)에 둔다. 3D 는 화면 전체 캔버스(#ci)에서 그 자리의 화면 위치에 그린다.
  // 자리가 화면에 들어오면 물건이 하나씩 튀어나와 떠 있다. 누르면 물건마다 다른 동작(ACT), 올리면 살짝 들썩. 구역을 지나면(gone) 하나씩 캐릭터에게 날아가 장착(p.eq, char.js)
  const SO = [], now0 = () => performance.now();
  const ob0 = () => { const e = document.createElement('i'); e.className = 'ob'; e.setAttribute('aria-hidden', 'true'); return e; };
  const orbit = root.classList.contains('orbit');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // The neutral fill keeps material hues readable under a changing rim light.
  const rimBase=rim.color.clone(),rimGoal=rim.color.clone();
  const rimHue=new T.Color();
  const updateRim=color=>{
    if(!color)return;
    rimGoal.copy(rimBase).lerp(rimHue.set(color),.58);
    if(calm.matches||root.dataset.motion==='off')rim.color.copy(rimGoal);
  };
  updateRim(root.style.getPropertyValue('--folio-light'));
  addEventListener('folio:palette',e=>updateRim(e.detail.color));
  items.forEach(it => { const id = it.sec.id, cvs = [...it.sec.querySelectorAll('.cv')];
    const rows = cvs.map(c => { const r = document.createElement('div'); r.className = 'obr'; r.style.setProperty('--n', c.children.length); for (let i = 0; i < c.children.length; i++) r.append(ob0()); c.before(r); return r; });
    it.parts.forEach(p => { if (!p.so) return; let host = null, ob = null;
      if (id === 'skills') { host = Q(it.sec, '.skc .sk', p.card); if (host) host.prepend(ob = ob0()); }
      else if (id === 'career') { host = Q(it.sec, 'article.cr', p.card); if (host) host.append(ob = ob0()); }
      else { const c = cvs[p.cv]; host = c && c.children[p.card]; ob = rows[p.cv] && rows[p.cv].children[p.card]; if (ob && host) ob.addEventListener('click', () => { if (!ob.classList.contains('model-ready')) host.click(); }); }
      if (!host || !ob) return; host.classList.add('hob'); Object.assign(p, {host, ob, it, a0: 0, hv: 0, ht: 0, tiltX: 0, tiltY: 0, aimX: 0, aimY: 0, k0: 0, f0: 0, fq: 0});
      // 누르면 동작. 한 번이라도 누르면 줄마다 첫 물건의 누르기 표시(home.css .ob::after)가 모두 사라진다(root.obk)
      const go = () => { p.k0 = now0(); if (orbit) dispatchEvent(new CustomEvent('orbit:pick', {detail:p})); root.classList.add('obk'); ob.classList.add('tried'); }; host.addEventListener('click', go); host.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(); });
      [host,ob].forEach(el=>{
        el.addEventListener('pointerenter',e=>{
          if(e.pointerType==='touch')return;
          p.ht=1;ob.classList.add('hv');
        });
        el.addEventListener('pointermove',e=>{
          if(!p.ht||calm.matches||root.dataset.motion==='off')return;
          const rect=el.getBoundingClientRect();
          p.aimX=((e.clientX-rect.left)/Math.max(1,rect.width)-.5)*.62;
          p.aimY=((e.clientY-rect.top)/Math.max(1,rect.height)-.5)*.36;
        },{passive:true});
        el.addEventListener('pointerleave',()=>{p.ht=0;p.aimX=p.aimY=0;ob.classList.remove('hv');});
      });
      SO.push(p); }); });
  if(gallery){
    const display=()=>attachCollection(SO,GL,scene);
    if(document.readyState==='complete')display();
    else if(document.querySelector('.shelf .hint'))display();
    else document.addEventListener('DOMContentLoaded',display,{once:true});
  }
  // 보이는 물건: 장착용 묶음(gm)을 복제해 크기 1로 맞춘다(gm 은 glb 가 늦게 오면 그때 생김)
  // Broad reflections hold up on the small shelf. Leave the original materials for the full viewer.
  const miniMaterials=new WeakMap();
  function miniature(material){
    if(!material?.isMeshStandardMaterial||material.transparent)return material;
    if(miniMaterials.has(material))return miniMaterials.get(material);
    const m=material.clone();
    if(m.metalness>.45){
      m.roughness=Math.min(.55,Math.max(.28,m.roughness));
      m.envMapIntensity*=1.14;
    }else if(!m.roughnessMap)m.roughness=Math.max(.42,m.roughness);
    miniMaterials.set(material,m);
    return m;
  }
  const mkD = p => { const c = p.gm.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.traverse(o => {
      o.visible=true;
      if(p.model&&o.isMesh)o.material=Array.isArray(o.material)?o.material.map(miniature):miniature(o.material);
    }); c.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(c), v = bb.getSize(new T.Vector3()), s = 1 / Math.max(v.x, v.y, v.z, 1e-3); c.scale.setScalar(s); c.position.copy(bb.getCenter(new T.Vector3())).multiplyScalar(-s);
    const S = new T.Group(), Rt = new T.Group(); Rt.add(c); S.add(Rt); S.visible = false; scene.add(S); return {S, Rt}; };
  // 누르면 하는 동작(e: 0 → 1, 1.3초). y, x 는 물건 크기 배, r* 는 라디안, s 는 크기 배, fl 은 그 자리 빛
  const PI = Math.PI, J = e => Math.sin(cl(e) * PI), Wb = (e, f) => Math.sin(e * f * PI * 2) * (1 - e), O3 = e => 1 - Math.pow(1 - cl(e), 3);
  const ACT = {
    lantern: e => ({y: .18 * J(e), s: 1 + .12 * J(e), ry: O3(e) * PI * 2, fl: 1.6 * (1 - e)}),
    pad: e => ({x: .07 * Wb(e, 6), rz: .3 * Wb(e, 5), y: .12 * J(e), fl: .6 * (1 - e)}),
    bubble: e => ({s: 1 + .3 * Math.max(0, Wb(e, 2.5)), y: .2 * J(e)}),
    flag: e => ({rz: .35 * Wb(e, 3), ry: .5 * Wb(e, 2), y: .1 * J(e)}),
    prism: e => ({ry: O3(e) * PI * 2, y: .16 * J(e), fl: 1.2 * (1 - e)}),
    pack: e => ({y: .4 * J(e), rz: .22 * Wb(e, 2), s: 1 - .1 * Wb(e, 3)}),
    scroll: e => ({ry: O3(e) * PI * 2, rx: .4 * Wb(e, 2), y: .22 * J(e)}),
    cap: e => ({y: 1.25 * J(e), ry: O3(e) * PI * 4, rx: O3(e) * PI * 2}),
    tags: e => ({rz: .55 * Wb(e, 3.5), y: .06 * J(e)}),
    tri: e => ({y: .4 * J(e), ry: O3(e) * PI * 2, s: 1 + .1 * J(e), fl: 2.2 * (1 - e)}),
    soul: e => ({s: 1 + .32 * Math.max(0, Math.sin(e * PI * 4)) * (1 - e), fl: 1.1 * (1 - e)}),
    axe: e => ({x: 1.5 * J(e), y: .25 * J(e), rz: -O3(e) * PI * 4}),
    d20: e => ({y: .55 * J(e), rx: O3(e) * PI * 5, ry: O3(e) * PI * 3}),
    bot: e => ({y: .32 * Math.abs(Math.sin(e * PI * 3)) * (1 - e), rz: .3 * Wb(e, 2.5), x: .12 * Wb(e, 1)}),
    star: e => ({ry: O3(e) * PI * 4, y: .3 * J(e), s: 1 + .2 * J(e), fl: 1.8 * (1 - e)}),
    saber: e => ({ry: O3(e) * PI * 4, y: .2 * J(e), fl: 1.5 * (1 - e)}),
    rv: e => ({x: .35 * Wb(e, 1.2), y: .05 * Math.abs(Math.sin(e * PI * 10)) * (1 - e)}),
    coin: e => ({y: .75 * J(e), rx: O3(e) * PI * 6, fl: .8 * (1 - e)}),
    liberty: e => ({rz: PI * J(e), y: .12 * J(e)}),
    throne: e => ({y: .16 * J(e), x: .04 * Wb(e, 7), s: 1 + .06 * J(e), fl: 1.3 * (1 - e)}),
    horse: e => ({x: .32 * Wb(e, 1.2), y: .05 * Math.abs(Math.sin(e * PI * 10)) * (1 - e), rz: .08 * Wb(e, 3)}),
    book: e => ({ry: O3(e) * PI * 2, y: .3 * J(e)})};
  function pickMotion(p,k){
    // Keep oversized gestures within the card. Book sculptures have distinct silhouettes.
    const wave=J(k),swing=Math.sin(k*PI*2)*(1-k)**2;
    const sign=p.card%2?-1:1;
    return {x:sign*.04*swing,y:.11*wave,ry:sign*(p.gk==='book' ? .66 : .86)*swing,
      rz:sign*.18*swing,rx:-.12*wave,s:1+.08*wave,fl:.32*wave};
  }
  const pop = new T.PointLight(0xffe2a8, 0, 8); scene.add(pop);
  // 날아가는 물건 뒤 빛 꼬리(형락 님 12/11 21:40 "연출 강화"): 구역 색 점이 0.55초 동안 옅어짐
  const NT = 140, tPo = new Float32Array(NT * 3), tCo = new Float32Array(NT * 4), tK = new Float32Array(NT * 3), tL = new Float32Array(NT); let tI = 0, tA = 0;
  const tGe = new T.BufferGeometry(); tGe.setAttribute('position', new T.BufferAttribute(tPo, 3)); tGe.setAttribute('color', new T.BufferAttribute(tCo, 4));
  const dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffffffa0'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const TRL = new T.Points(tGe, new T.PointsMaterial({size: 26, sizeAttenuation: false, map: dotT, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending})); TRL.frustumCulled = false; TRL.renderOrder = 5; scene.add(TRL);
  const SCOL = {skills: 0xff9cc0, career: 0xffd27a, play: 0x72e6d2, media: 0x9ab8ff}, _tc = new T.Color();
  const trail = (pos, id, n) => { _tc.setHex(SCOL[id] || 0xffe2a8); for (let k = 0; k < n; k++) { const i = tI++ % NT; tPo.set([pos.x + (Math.random() - .5) * .3, pos.y + (Math.random() - .5) * .3, pos.z], i * 3); tK.set([_tc.r, _tc.g, _tc.b], i * 3); tL[i] = .55; } tA = .6; };
  let w = 0, h = 0, upp = 1, last = 0, armed = false, ikL = ''; setTimeout(() => armed = true, 400);
  const size = () => { const a = document.documentElement.clientWidth, b = innerHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); upp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / b; } };
  const W2 = (px, py) => new T.Vector3((px - w / 2) * upp, -(py - h / 2) * upp, 0);
  const mainCol = document.querySelector('.main .sec') || document.querySelector('.col.main');
  const ccr = () => { const cc = document.getElementById('cc'), r = cc && cc.getBoundingClientRect(); return r && r.width ? r : null; };
  // 덩어리가 화면 가운데를 지났는지(구역 머리줄의 읽음 표시 data-bu / data-bn 용)
  const blockOn = els => { let t = 1e9, b = -1e9; els.forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0) { t = Math.min(t, r.top); b = Math.max(b, r.bottom); } }); if (b <= t) return 0; return t + Math.min(b - t, innerHeight * .8) / 2 < innerHeight * .5 ? 1 : 0; };
  window.pfItem = {has: s => s >= 0 && s < items.length, dbg: () => items, so: () => SO, wait: () => SO.filter(p => p.rd && !p.eq && !p.f0 && !p.fq).length};
  items.forEach(it => { it.G.visible = false; it.gp = null; });
  const read = now => { items.forEach(it => { const gone = it.sec.classList.contains('gone'); if (!it.B || (it.Bn = (it.Bn || 0) + 1) < 90) it.B = it.ST.map(s => s.f(it.sec).filter(Boolean));
      let pv = 0; it.SU = it.B.map(els => pv = gone ? 1 : els.length ? blockOn(els) : pv); const u = it.SU.reduce((a, x) => a + x, 0);
      if (it.sec.dataset.bu !== String(u)) { it.sec.dataset.bu = u; it.sec.dataset.bn = it.B.length; }
      it.parts.forEach(p => { if (p.hid) { p.t = it.SU[p.s] ? 1 : 0; if (p.t && !p.at) p.at = now; if (!p.t) p.at = 0; } });
      const ps = it.parts.filter(p => p.so && p.ob);
      // 형락 님 12/11 21:40 "싱크가 못 따라와": 구역이 다 지나간 뒤 한꺼번에 2초 간격으로 날리던 것을 바꿈. 물건 자리가 읽는 줄(화면 위에서 42%)을 지나면 받을 차례(p.rd),
      // 다시 화면 60% 아래로 내려오면(위로 되돌림) 장착을 풀고 제자리에서 다시 튀어나온다. 처음 열 때 이미 지난 것은 바로 장착. 보내는 순서와 빠르기는 loop 의 send()
      const first = it.gp === null || !armed; it.gp = gone;
      ps.forEach(p => { const r = p.ob.getBoundingClientRect(), H = innerHeight, on = r.height > 0;
        const card = orbit ? p.host.getBoundingClientRect() : r;
        const compact = orbit && root.classList.contains('folio');
        const passed = compact ? it.sec.getBoundingClientRect().bottom < H * .82 : on && card.top + card.height / 2 < H * .42;
        const pass = gone || passed;
        const back = !gone && (compact ? it.sec.getBoundingClientRect().bottom > H * .91 : on && (orbit ? card.top + card.height / 2 > H * .53 : r.top > H * .6));
        if (pass) { if (!p.rd) { p.rd = now; if (first || orbit && (calm.matches || !window.pfChar)) { p.eq = 1; p.fq = 0; p.f0 = 0; } } }
        else if (back && (p.rd || p.eq || p.fq || p.f0)) { p.rd = 0; p.eq = 0; p.fq = 0; p.f0 = 0; p.a0 = 0; p.qk = 0; }
        p.lag = gone || compact && !on || on && r.bottom < 56; });
      const pend = ps.some(p => p.fq || p.f0 || p.rd && !p.eq); if (pend && !it.sec.dataset.ih) it.sec.dataset.ih = '1'; else if (!pend && it.sec.dataset.ih) delete it.sec.dataset.ih;
      // 자리가 화면 아래 90% 선을 넘으면 그 줄의 물건이 앞에서부터 하나씩 튀어나온다
      ps.forEach(p => { if (p.a0 || gone) return; const r = p.ob.getBoundingClientRect(); if (r.top < innerHeight * .9 && r.bottom > 0) p.a0 = now + (armed ? p.card * (orbit ? (calm.matches||root.dataset.motion==='off'?0:34) : 110) : 0); });
      // 자리 표시: up = 물건이 떠 있음(누를 수 있음), eqd = 캐릭터에게 감(빈 자리 점선과 화살)
      ps.forEach(p => { const c = (!orbit && p.eq) || p.f0 ? 'eqd' : p.a0 && now >= p.a0 ? 'up' : ''; if (p.cs !== c) { p.cs = c; p.ob.classList.toggle('eqd', c === 'eqd'); p.ob.classList.toggle('up', c === 'up'); } }); }); };
  // 보내기: 이미 화면 위로 지나간 줄이나 지나간 구역의 밀린 물건은 0.12초 간격으로 빨리(p.qk, 캐릭터는 받기 연출 없이 바로 자리로),
  // 지금 읽는 줄의 물건은 캐릭터가 앞 연출을 거의 끝냈을 때(pfChar.idle) 하나씩 제 연출로
  const send = now => { let k = 0; SO.forEach(p => { if (p.rd && p.lag && !p.eq && !p.fq && !p.f0) { if (orbit) { p.eq = 1; return; } p.fq = now + k++ * 120; p.qk = 1; p.fd = 560; } });
    const ch = window.pfChar; if (ch && ch.idle && !ch.idle(.9)) return; if (SO.some(p => (p.fq || p.f0 && (!orbit || now - p.f0 < 145)) && !p.qk)) return;
    const n = SO.find(p => p.rd && !p.eq && !p.fq && !p.f0); if (n) { n.fq = now; n.qk = 0; n.fd = orbit ? 640 : 1050; } };
  const gaC = new T.Color(0x4fd2ff), vT = new T.Vector3(); let blank = false;
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; size(); const now = now0();
    read(now); if(!orbit || window.pfChar)send(now); const ga = getComputedStyle(root).getPropertyValue('--ga').trim(); if (ga) gaC.set(ga);
    // 오른쪽 캐릭터 자리와 크기(home.css :root.mt #cc 가 --ix, --iy, --is 를 씀). 왼쪽 물건은 없어졌지만 캐릭터 크기와 높이는 그대로 둔다
    const colL = (mainCol && mainCol.getBoundingClientRect().left) || 230, A = [Math.max(100, colL / 2), h * .5 + 6], BS = Math.min(250, colL * .62);
    const ik = Math.round(A[0]) + ',' + Math.round(A[1]) + ',' + Math.round(BS); if (ik !== ikL) { ikL = ik; root.style.setProperty('--ix', Math.round(A[0]) + 'px'); root.style.setProperty('--iy', Math.round(A[1]) + 'px'); root.style.setProperty('--is', Math.round(BS) + 'px'); }
    const still = orbit && (calm.matches || root.dataset.motion === 'off');
    if (!gallery) items.forEach(it => it.parts.forEach(p => { if (p.fx) p.fx(1, t); }));
    // 위쪽 가림: 머리줄과 지금 붙어 있는 구역 머리줄(.sh) 아래로만 그린다(물건이 글 머리 위로 올라오지 않게)
    let clipTop = 52; document.querySelectorAll('.main .sec > .sh').forEach(sh => { const r = sh.getBoundingClientRect(); if (r.top < 70 && r.bottom > 52) clipTop = Math.max(clipTop, r.bottom); });
    const E = window.pfChar && window.pfChar.entry && window.pfChar.entry(), rc = ccr(), EP = [E ? E.x : rc ? rc.left + rc.width / 2 : w - 140, E ? E.y : h * .4];
    rim.color.lerp(rimGoal,still?1:Math.min(1,dt*4));
    let any = false, flash = 0, fpos = null;
    SO.forEach(p => { if (!p.gm) return; if (!p.d) p.d = mkD(p); const {S, Rt} = p.d;
      const r = p.ob.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, side = Math.min(r.width, r.height) * (p.model ? .95 : p.cv === 1 ? .9 : .84);
      const weight=still?1:Math.min(1,dt*9);
      p.hv+=((still?0:p.ht)-p.hv)*weight;
      p.tiltX+=((still?0:p.aimX)-p.tiltX)*weight;
      p.tiltY+=((still?0:p.aimY)-p.tiltY)*weight;
      if (p.fq && now >= p.fq) { p.fq = 0; p.f0 = now; p.fp = [cx, Math.max(clipTop + side * .55, Math.min(h - side * .55, cy))]; p.fsd = side; }
      if (p.f0) { const u = cl((now - p.f0) / (p.fd || 1050)), e = ease(u), px = p.fp[0] + (EP[0] - p.fp[0]) * e, py = p.fp[1] + (EP[1] - p.fp[1]) * e - Math.sin(u * PI) * 90;
        S.visible = true; any = true; S.position.copy(W2(px, py)); S.scale.setScalar(p.fsd * upp * (1 + .25 * Math.sin(u * PI) - .62 * e)); Rt.rotation.set(.15, u * PI * 3, p.sr || 0); trail(S.position, p.it.sec.id, p.qk ? 1 : 3);
        if (u >= 1) { p.f0 = 0; p.eq = 1; S.visible = false; } return; }
      if ((!orbit && p.eq) || !p.a0 || now < p.a0 || r.bottom < clipTop - side || r.top > h + side) { S.visible = false; return; }
      const ap = still ? 1 : cl((now - p.a0) / (orbit?360:520)), ae = orbit ? .72+.28*ease(ap) : back(ap), k = p.k0 && !still ? (now - p.k0) / 1300 : 1, A2 = k < 1 ? (p.model ? pickMotion(p,k) : (ACT[p.gk] || ACT.book)(k)) : {};
      if (k >= 1) p.k0 = 0;
      const sz = side * upp, bob = still ? 0 : Math.sin(t * 1.4 + p.card * .9) * .035;
      S.visible = true; any = true; S.position.copy(W2(cx, cy)); S.position.x += (A2.x || 0) * sz; S.position.y += ((A2.y || 0) + bob + p.hv * .08) * sz;
      S.scale.setScalar(Math.max(1e-4, sz * ae * (A2.s || 1) * (1 + p.hv * .06)));
      Rt.rotation.set(.14 + p.tiltY + (A2.rx || 0) + (1 - ap) * .6, (still ? 0 : Math.sin(t * .52 + p.card) * (p.model ? .17 : .38)) + (A2.ry || 0) + (1 - ap) * .45 + p.tiltX + p.hv * .09, (p.sr || 0) + (A2.rz || 0));
      if (A2.fl && A2.fl > flash) { flash = A2.fl; fpos = S.position.clone(); fpos.z += sz * .9; } });
    if (tA > 0) { tA -= dt; for (let i = 0; i < NT; i++) { const f = Math.max(0, tL[i]) / .55; tL[i] -= dt; tCo[i * 4] = tK[i * 3]; tCo[i * 4 + 1] = tK[i * 3 + 1]; tCo[i * 4 + 2] = tK[i * 3 + 2]; tCo[i * 4 + 3] = f * f; } tGe.attributes.position.needsUpdate = true; tGe.attributes.color.needsUpdate = true; any = true; }
    if (!any) { if (!blank) { R.setScissorTest(false); R.clear(); cv.style.visibility = 'hidden'; blank = true; } return; } if (blank) { cv.style.visibility = ''; blank = false; }
    pop.intensity = flash * 18; if (fpos) pop.position.copy(fpos);
    glow.color.lerp(gaC, .1); glow.position.set(-6, 6, 10); glow.intensity = 12; fill.position.set(6, -4, 12); fill.intensity = 17; LB.emissive.lerp(gaC, .1); LB.emissiveIntensity = 1.2 + Math.sin(t * 3) * .2;
    R.setScissorTest(false); R.clear(); R.setScissorTest(true); R.setScissor(0, 0, w, Math.max(0, h - clipTop)); R.render(scene, cam); }
  R.autoClear = false;
  requestAnimationFrame(loop);
}
