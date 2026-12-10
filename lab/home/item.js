// lab/home 왼쪽: 이번 구역의 아이템 하나. 구역 안의 덩어리(카드 줄, 근거, 도구, 기록, 표지 줄 같은 묶음)가 화면 가운데를 지날 때마다
// 같은 아이템에 한 단계씩 더해져 완성된다(형락 님 12/10 02:19). 한 덩어리 안의 여러 항목(역량 카드 다섯, 표지 여섯)은 덩어리가 가운데에 오면
// 스크롤을 더 하지 않아도 차례로 저절로 모인다. 구역이 끝나면 완성된 아이템이 가운데 글 뒤로 건너가 오른쪽 캐릭터가 받는다.
// 주요 역량 = 역량 별, 개인 이력 = 배지, 플레이 스토리 = 게임 팩, 영화와 책 = 필름과 책
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const root = document.documentElement, q = new URLSearchParams(location.search);
if (!root.classList.contains('tv') && q.get('l') !== 'shelf' && innerWidth > 1100) {
  const cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x), back = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const cv = document.createElement('canvas'); cv.id = 'ci'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const lab = document.createElement('p'); lab.className = 'itl'; lab.setAttribute('aria-hidden', 'true'); lab.innerHTML = '<em></em><b></b><span></span><i><u></u></i>'; document.body.append(lab);
  const lE = lab.querySelector('em'), lB = lab.querySelector('b'), lS = lab.querySelector('span'), lU = lab.querySelector('u');
  root.classList.add('itm');
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), D = 40; cam.position.set(0, 0, D);
  const hemi = new T.HemisphereLight(0xffffff, 0x262a3c, 1.0), key = new T.DirectionalLight(0xffffff, 1.9); key.position.set(-4, 7, 9);
  const glow = new T.PointLight(0x4fd2ff, 0, 30), fill = new T.PointLight(0xffffff, 0, 30); scene.add(hemi, key, glow, fill);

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
  const GL = q.get('fig') !== '0' ? new GLTFLoader() : null;
  function item(id, wu, ty, ST, build, file, oy = 0) { const sec = document.getElementById(id); if (!sec) return; const G = new T.Group(), IN = new T.Group(), parts = []; IN.position.y = oy; G.add(IN); scene.add(G);
    const cvs = [...sec.querySelectorAll('.cv')].map(c => [...c.querySelectorAll('button')].map(b => { const im = b.querySelector('img'); return {src: im ? im.getAttribute('src') : '', nm: b.getAttribute('aria-label') || ''}; }));
    const part = (meshes, from, o = {}) => { const g = new T.Group(), ghost = new T.Group(); meshes.forEach(m => { g.add(m); const e = new T.LineSegments(new T.EdgesGeometry(m.geometry, 24), new T.LineBasicMaterial({color: 0x9fb6ff, transparent: true, opacity: .34})); e.position.copy(m.position); e.rotation.copy(m.rotation); e.scale.copy(m.scale); ghost.add(e); });
      (o.add || []).forEach(m => { m.userData.keep = 1; g.add(m); });
      IN.add(ghost, g); parts.push(Object.assign({g, ghost, from: new T.Vector3(...from), t: 0, v: 0, snap: 0, at: 0, s: 0, nm: ''}, o)); };
    build(part, cvs);
    parts.forEach((p, k) => { p.c = new T.Box3().setFromObject(p.g).getCenter(new T.Vector3()); p.first = !k || parts[k - 1].s !== p.s; });
    // 구역의 시작: 구역 머리가 화면 가운데에 오면 아이템 아래에 빛나는 받침대가 놓이고 설계선이 한 번 밝아진다.
    const bb = new T.Box3().setFromObject(IN); bb.min.y -= oy; bb.max.y -= oy; const bw = Math.max(bb.max.x - bb.min.x, 2.4), st = new T.Group(); st.position.y = bb.min.y - .55;
    const SR = std(0x2b2f3d, {roughness: .5}); st.add(mesh(new T.CylinderGeometry(bw * .46, bw * .5, .3, 56), SR, [0, 0, 0]));
    const ringM = new T.MeshBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: .9}); const ring = new T.Mesh(new T.TorusGeometry(bw * .47, .06, 8, 72), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = .17; st.add(ring);
    [0, 1, 2, 3, 4, 5].forEach(i => { const a = i / 6 * Math.PI * 2; st.add(mesh(new T.SphereGeometry(.09, 12, 8), LB, [Math.cos(a) * bw * .38, .2, Math.sin(a) * bw * .38])); });
    // 준비 장면: 아이템 뒤에 설계판(격자)이 위아래로 펼쳐지고, 네 모서리 틀이 바깥에서 모여들고, 빛줄 하나가 위에서 아래로 훑는다
    const bh = Math.max(bb.max.y - bb.min.y, 2.4), pw = bw * 1.1 + .5, ph = bh * 1.1 + 1.1, pz = bb.min.z - .6, cy = (bb.max.y + bb.min.y) / 2 - .25, bp = new T.Group(); bp.position.set(0, cy, pz);
    const gridM = new T.LineBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: 0}), gv = [];
    for (let x = -pw / 2; x <= pw / 2 + 1e-6; x += pw / 10) gv.push(x, -ph / 2, 0, x, ph / 2, 0);
    for (let y = -ph / 2; y <= ph / 2 + 1e-6; y += ph / 10) gv.push(-pw / 2, y, 0, pw / 2, y, 0);
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gv, 3)); const grid = new T.LineSegments(gg, gridM);
    const panM = new T.MeshBasicMaterial({color: 0x4fd2ff, transparent: true, opacity: 0, depthWrite: false}), pan = new T.Mesh(new T.PlaneGeometry(pw, ph), panM); pan.position.z = -.02;
    const scanM = new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0, depthWrite: false}), scan = new T.Mesh(new T.PlaneGeometry(pw * 1.04, .09), scanM); scan.position.z = .03;
    bp.add(pan, grid, scan);
    const brM = new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0}), brs = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const c = new T.Group(); c.add(mesh(new T.BoxGeometry(.9, .09, .09), brM, [-sx * .45, 0, 0]), mesh(new T.BoxGeometry(.09, .9, .09), brM, [0, -sy * .45, 0])); c.userData.p = [sx * (pw / 2 + .15), sy * (ph / 2 + .15)]; bp.add(c); brs.push(c); });
    IN.add(bp, st); const stand = {g: st, ring: ringM, t: 0, v: 0, fl: 0, bp, grid: gridM, pan: panM, scan, scanM, brM, brs, ph};
    // Blender로 만든 같은 부품(items/<file>.glb 의 p0, p1, ...)이 오면 메시만 바꾼다. 옅은 선(자리)과 그림 판(keep)은 그대로 둔다.
    if (GL && file) GL.load('items/' + file + '.glb', g => parts.forEach(p => { const n = p.g && p.gn && g.scene.getObjectByName(p.gn); if (!n) return;
      [...p.g.children].forEach(c => { if (!c.userData.keep) p.g.remove(c); }); [...n.children].forEach(c => { c.traverse(m => { if (m.isMesh && m.material && m.material.name === 'light') m.material = LB; }); p.g.add(c); }); }));
    const h2 = sec.querySelector('h2');
    items.push({sec, G, IN, parts, stand, ST, B: null, SU: ST.map(() => 0), cvs, hd: sec.querySelector(':scope > .sh'), title: h2 ? h2.textContent.trim() : '', wu, ty, fly: 0, dir: 0, ft: 0, gp: null, up: -1, sh: 0, done: 0, u: 0}); G.visible = false; }

  // ───── 주요 역량: 역량 별. 카드 다섯 → 별 다섯 갈래, 근거 → 별 가운데 빛나는 심, 다루는 도구 → 별 받침대(도구 여섯 묶음 = 여섯 조각)
  item('skills', 6.0, .5, [
    {f: s => [Q(s, '.skc')], n: '역량 카드 다섯', pn: '별 다섯 갈래'},
    {f: s => [Q(s, '.skd')], n: '역량 근거', pn: '빛나는 별 심'},
    {f: s => [Q(s, 'h3.th'), Q(s, '.tools')], n: '다루는 도구', pn: '별 받침대'}], part => {
    const R1 = 2.6, R2 = 1.12, D = .72, HUE = [0xffb347, 0xff7a59, 0x4fd2ff, 0x9a86ff, 0x4fe3a1], P = (a, r) => [Math.sin(a) * r, Math.cos(a) * r], pm = [];
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, [tx, ty] = P(a, R1), [lx, ly] = P(a - Math.PI / 5, R2), [rx, ry] = P(a + Math.PI / 5, R2);
      const v = [0, 0, D, lx, ly, 0, tx, ty, 0, 0, 0, D, tx, ty, 0, rx, ry, 0, 0, 0, -D, tx, ty, 0, lx, ly, 0, 0, 0, -D, rx, ry, 0, tx, ty, 0];
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
      const m = std(HUE[i], {flatShading: true, metalness: .35, roughness: .28, clearcoat: 1, emissive: HUE[i], emissiveIntensity: .12}); pm.push(m);
      part([mesh(g, m)], [Math.sin(a) * 8, Math.cos(a) * 8, 5], {s: 0}); }
    // 근거: 별 앞뒤 가운데에 빛나는 심이 박히고 별 둘레에 빛 고리가 생긴다. 붙으면 다섯 갈래가 함께 밝아진다
    const coreM = std(0xfff6e0, {emissive: 0xffd28a, emissiveIntensity: 1.1, metalness: .2, roughness: .12, clearcoat: 1, flatShading: true});
    const haloM = new T.MeshBasicMaterial({color: 0xffe3a6, transparent: true, opacity: .85});
    const halo = mesh(new T.TorusGeometry(3.0, .05, 8, 120), haloM, [0, .12, 0], [.32, 0, 0]);
    part([mesh(new T.OctahedronGeometry(.5, 0), coreM, [0, 0, .74], 0, [1, 1, .55]), mesh(new T.OctahedronGeometry(.5, 0), coreM, [0, 0, -.74], 0, [1, 1, .55]), halo], [0, 0, 12],
      {s: 1, fx: (v, t) => { pm.forEach(m => m.emissiveIntensity = .12 + .5 * v); coreM.emissiveIntensity = 1.1 + Math.sin(t * 2.6) * .35 * v; halo.rotation.z = t * .35; }});
    // 도구: 별 아래 여섯 조각 받침대. 조각마다 바깥 면에 불이 하나씩
    const PR = 1.85, PH = .7, top = -2.34;
    for (let i = 0; i < 6; i++) { const a0 = Math.PI / 6 + i * Math.PI / 3, a1 = a0 + Math.PI / 3, am = (a0 + a1) / 2, sh = new T.Shape();
      sh.moveTo(0, 0); sh.lineTo(Math.cos(a0) * PR, Math.sin(a0) * PR); sh.lineTo(Math.cos(a1) * PR, Math.sin(a1) * PR); sh.closePath();
      const g = new T.ExtrudeGeometry(sh, {depth: PH, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 2}); g.rotateX(-Math.PI / 2); g.translate(0, top - PH, 0);
      const r = PR * Math.cos(Math.PI / 6) + .03, lamp = mesh(new T.BoxGeometry(.62, .08, .05), LB, [Math.cos(am) * r, top - PH / 2, -Math.sin(am) * r], [0, am - Math.PI / 2, 0]);
      part([mesh(g, std(0x59617a, {roughness: .38, metalness: .45})), lamp], [Math.cos(am) * 7, -6, -Math.sin(am) * 7], {s: 2}); }
   }, null, .95);

  // ───── 개인 이력: 배지. 줄 하나가 덩어리 하나(실무 경력 → 리본, 교육 → 금 원판, 학력 → 안쪽 판, 병역 → 별)
  item('career', 4.4, .44, ['실무 경력', '교육', '학력', '병역'].map((n, i) => ({f: s => [Q(s, 'article.cr', i)], n, pn: ['리본', '금 원판', '안쪽 판', '별'][i]})), part => {
    const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .36 : .82; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } star.closePath();
    const tail = (x, rot, c) => { const s = new T.Shape(); s.moveTo(-.5, 1.1); s.lineTo(.5, 1.1); s.lineTo(.5, -1.1); s.lineTo(0, -.7); s.lineTo(-.5, -1.1); s.closePath(); return mesh(ext(s, .12, .03), std(c, {roughness: .7, clearcoat: .1}), [x, 1.55, -.22], [0, 0, rot]); };
    part([tail(-.62, .32, 0xff6a3d), tail(.62, -.32, 0x3a55c8), mesh(slab(1.9, .5, .12, .3, .06), GOLD, [0, 2.45, -.1])], [0, 8, -4], {s: 0, gn: 'p0'});
    part([mesh(cyl(1.55, .32, 56), GOLD, [0, -.5, 0]), mesh(new T.TorusGeometry(1.55, .13, 12, 56), GOLD, [0, -.5, .12])], [-8, -2, 4], {s: 1, gn: 'p1'});
    part([mesh(cyl(1.2, .12, 48), std(0x1f2a4a), [0, -.5, .2]), mesh(new T.TorusGeometry(1.2, .05, 8, 48), WH, [0, -.5, .27])], [8, 0, 5], {s: 2, gn: 'p2'});
    part([mesh(ext(star, .16, .05), std(0xffffff, {emissive: 0xffd9a0, emissiveIntensity: .5}), [0, -.52, .38])], [0, -7, 7], {s: 3, gn: 'p3'});
  }, 'badge');

  // ───── 플레이 스토리: 게임 팩. 첫 문단 → 몸체, 플레이 캡처 → 라벨(캡처가 라벨 그림), 플레이 기록 → 단자, 인생 게임 여섯 → 라벨의 표지 칸 여섯, 고른 게임 이야기 → 전원 불빛
  item('play', 4.6, .56, [
    {f: s => [Q(s, 'h4.mh'), Q(s, 'p.lead')], n: '게임은 저에게', pn: '몸체'},
    {f: s => [Q(s, 'figure.cap')], n: '직접 캡처한 플레이 장면', pn: '라벨'},
    {f: s => [Q(s, 'ul.rec')], n: '플레이 기록', pn: '단자'},
    {f: s => [Q(s, '.cv')], n: '인생 게임 여섯', pn: '표지 칸'},
    {f: s => [Q(s, '.pk')], n: '고른 게임 이야기', pn: '전원 불빛'}], (part, cvs) => {
    const sec = document.getElementById('play'), capIm = sec.querySelector('figure.cap img'), tiles = [];
    part([mesh(slab(3.5, 3.9, .32, .62, .12), std(0x8d93a6), [0, .1, 0]), mesh(slab(2.5, .5, .1, .5, .06), std(0x7b8194), [0, -2.05, 0])], [0, 0, -9], {s: 0, gn: 'p0'});
    part([0, 1, 2].map(i => mesh(slab(2.5, .1, .04, .1, .02), SH2, [0, 1.72 - i * .22, .37])), [0, 8, 3], {s: 0, gn: 'p1'});
    part([mesh(slab(2.9, 2.3, .14, .08, .03), WH, [0, -.1, .38])], [-8, 0, 5], {s: 1, gn: 'p2'});
    if (capIm) { const b = pic(capIm.getAttribute('src'), 2.6, .98, .3); b.position.set(0, .5, .47); tiles.push(b); part([b], [8, 4, 6], {s: 1, nm: '라벨 그림'}); }
    part([mesh(slab(2.3, .34, .03, .16, .01), std(0x1f6b4a), [0, -2.34, 0])].concat([0, 1, 2, 3, 4, 5].map(i => mesh(new T.BoxGeometry(.2, .3, .2), GOLD, [-.9 + i * .36, -2.34, 0]))), [0, -8, 3], {s: 2, gn: 'p4'});
    (cvs[0] || []).forEach((c, i) => { const m = pic(c.src, .4, .6, .3); m.position.set(-1.1 + i * .44, -.62, .47); tiles.push(m); part([m], [(i - 2.5) * 3, -7, 6], {s: 3, card: i, cv: 0, nm: '표지 칸 ' + (i + 1)}); });
    part([mesh(new T.CapsuleGeometry(.08, .5, 6, 12), LB, [1.1, 1.72, .38], [0, 0, Math.PI / 2]), mesh(cyl(.12, .1, 20), DK, [-1.35, 1.6, .36])], [6, 7, 5],
      {s: 4, gn: 'p5', fx: v => tiles.forEach(m => m.material.emissiveIntensity = .3 + .3 * v)});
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
    part([mesh(cyl(1.5, .08, 56), STEEL, [0, ry, -.24])], [0, 4, -9], {s: 0, gn: 'p0'});
    part([mesh(cyl(1.08, .38, 48), DK, [0, ry, 0])], [-8, 4, 3], {s: 0, gn: 'p1'});
    part([mesh(ext(fl, .08, .02), STEEL, [0, ry, .24])], [8, 5, 5], {s: 1, gn: 'p2'});
    part([mesh(cyl(.3, .66, 28), std(0xff9a3d, {emissive: 0xff9a3d, emissiveIntensity: .3}), [0, ry, 0]), mesh(new T.SphereGeometry(.2, 20, 12), WH, [0, ry, .36], 0, [1, 1, .4])], [0, 9, 6], {s: 1, gn: 'p3'});
    const a = -.62, cx = 2.0, cy = .95, ca = Math.cos(a), sa = Math.sin(a), frames = [];
    part([mesh(slab(2.5, .56, .04, .06, .01), DK, [cx, cy, 0], [0, 0, a])], [9, 0, 2], {s: 2, gn: 'p4'});
    (cvs[0] || []).forEach((c, k) => { const m = pic(c.src, .3, .45, .3); m.position.set(cx + ca * (k - 2.5) * .41, cy + sa * (k - 2.5) * .41, .07); m.rotation.z = a; frames.push(m); part([m], [9, -3 + k, 6], {s: 2, card: k, cv: 0, nm: '필름 칸 ' + (k + 1)}); });
    // 영사 빛: 릴에서 위로 퍼지는 빛줄기. 붙으면 필름 칸이 뒤에서 비친 듯 밝아진다
    const bm = new T.MeshBasicMaterial({color: 0xfff0cc, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending});
    const bg = new T.ConeGeometry(1.5, 4.2, 40, 1, true), beam = new T.Mesh(bg, bm), d = new T.Vector3(-.62, .7, .36).normalize();
    beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().negate()); beam.position.set(0, ry, 0).addScaledVector(d, 2.3);
    const lens = mesh(new T.SphereGeometry(.24, 20, 12), std(0xffffff, {emissive: 0xfff0cc, emissiveIntensity: 2}), [0, ry, .5], 0, [1, 1, .5]);
    part([beam, lens], [-6, 8, 4], {s: 3, fx: (v, t) => { frames.forEach(m => m.material.emissiveIntensity = .3 + .45 * v); bm.opacity = (.13 + Math.sin(t * 9) * .02 + Math.sin(t * 2.3) * .03) * v; }});
    // 책꽂이: 책이 설 판과 양 끝 받침
    part([mesh(slab(4.9, .16, .04, 1.3, .02), std(0x7a5236, {roughness: .7, clearcoat: .15}), [0, -2.71, 0]), mesh(slab(.12, 1.3, .03, 1.0, .02), STEEL, [-2.4, -1.98, 0]), mesh(slab(.12, 1.3, .03, 1.0, .02), STEEL, [2.4, -1.98, 0])], [0, -9, 2], {s: 4});
    const BH = [2.1, 2.5, 1.9, 2.4, 2.2, 2.6, 2.0, 2.3], BCc = [0x3a55c8, 0xff6a3d, 0xf1f1ee, 0x34d28c, 0x7c4dff, 0xffd34f, 0xe2506a, 0x2b9fd8];
    BH.forEach((h, i) => { const x = -1.96 + i * .56, y = -2.62 + h / 2, c = (cvs[1] || [])[i], add = [];
      if (c && c.src) { const m = pic(c.src, .42, .63, .3); m.position.set(x, y + .02, .615); add.push(m); }
      part([mesh(slab(.5, h, .05, 1.1, .03), std(BCc[i], {roughness: .65, clearcoat: .2}), [x, y, 0]), mesh(new T.BoxGeometry(.5, .16, .02), i === 2 || i === 5 ? DK : WH, [x, y + h * .28, .59]), mesh(new T.BoxGeometry(.3, .07, .02), i === 2 || i === 5 ? DK : WH, [x, y - h * .3, .59])], [(i - 3.5) * 2.4, -8, 4],
        {s: 5, card: i, cv: 1, gn: 'p' + (6 + i), nm: '책 ' + (i + 1), add}); });
    // 책갈피: 가장 키 큰 책 위로 나와 앞으로 늘어진 붉은 끈과 금색 술
    const bx = -1.96 + 5 * .56, bt = -2.62 + 2.6, curve = new T.CatmullRomCurve3([new T.Vector3(bx + .04, bt - .15, .1), new T.Vector3(bx + .07, bt + .26, .28), new T.Vector3(bx + .13, bt + .1, .66), new T.Vector3(bx + .16, bt - .52, .7)]);
    const tip = curve.getPoint(1);
    part([new T.Mesh(new T.TubeGeometry(curve, 28, .035, 6), std(0xe2324a, {roughness: .55})), mesh(new T.ConeGeometry(.08, .2, 12), GOLD, [tip.x, tip.y - .1, tip.z], [Math.PI, 0, 0]), mesh(new T.SphereGeometry(.06, 12, 8), GOLD, [tip.x, tip.y + .02, tip.z])], [3, 7, 5], {s: 6});
  }, 'media');

  // 표지가 자기 부품이 되는 연출: 표지가 아이템 위로 떠올라 자기 칸으로 줄어 들어가고 그 뒤 부품이 끼워진다. 아래 이름표에 "작품 → 부품"
  const say = s => { lE.textContent = s; lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); };
  const spawn = (it, p) => { const c = (it.cvs[p.cv] || [])[p.card] || {}, el = document.createElement('i'); el.className = 'ipc'; el.setAttribute('aria-hidden', 'true'); if (c.src) el.innerHTML = `<img src="${c.src}" alt="">`; else el.classList.add('nop'); document.body.append(el);
    (it.cards = it.cards || []).push({el, p, t0: performance.now()}); say((c.nm || '') + ' → ' + p.nm); };
  const LIFT = 520, GAP = 380;
  let w = 0, h = 0, upp = 1, last = 0, armed = false, labCur = -2; setTimeout(() => armed = true, 400);
  const size = () => { const a = innerWidth, b = innerHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); upp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / b; } };
  const W2 = (px, py) => new T.Vector3((px - w / 2) * upp, -(py - h / 2) * upp, 0);
  const mainCol = document.querySelector('.main .sec') || document.querySelector('.col.main');
  const ccr = () => { const cc = document.getElementById('cc'), r = cc && cc.getBoundingClientRect(); return r && r.width ? r : null; };
  // 덩어리가 화면 가운데를 지났는지: 덩어리(여러 요소면 합친 범위)의 가운데가 화면 50% 선 위로 올라가면. 화면보다 긴 덩어리는 위쪽 80%만 본다
  const blockOn = els => { let t = 1e9, b = -1e9; els.forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0) { t = Math.min(t, r.top); b = Math.max(b, r.bottom); } }); if (b <= t) return 0; return t + Math.min(b - t, innerHeight * .8) / 2 < innerHeight * .5 ? 1 : 0; };
  window.pfItem = {has: s => s >= 0 && s < items.length};
  const read = () => { const RC = root.classList, vis = RC.contains('in') && !RC.contains('end'), now = performance.now(); let cur = -1;
    items.forEach((it, i) => { const gone = it.sec.classList.contains('gone'); if (!it.B || (it.Bn = (it.Bn || 0) + 1) < 90) it.B = it.ST.map(s => s.f(it.sec).filter(Boolean)); if (!gone && cur < 0) cur = i;
      let pv = 0; it.SU = it.B.map(els => pv = gone ? 1 : els.length ? blockOn(els) : pv); const u = it.SU.reduce((a, x) => a + x, 0);
      if (it.sec.dataset.bu !== String(u)) { it.sec.dataset.bu = u; it.sec.dataset.bn = it.B.length; }
      const hd = gone || !!(it.hd && it.hd.classList.contains('used')); if (hd && !it.stand.t && armed) it.stand.fl = 1; it.stand.t = hd ? 1 : 0;
      // 부품은 덩어리 순서대로 하나씩 이어 붙는다. 앞 부품이 자리 잡기 시작해야 다음 부품(표지면 앞 표지가 들어가고 0.38초 뒤)
      it.parts.forEach((p, k) => { const su = !!it.SU[p.s];
        if (gone || !armed) { p.t = su ? 1 : 0; if (p.t && !p.at) p.at = now - 9e3; if (!p.t) p.at = 0; return; }
        if (!su) { p.at = 0; p.t = 0; return; }
        if (!p.at) { const pq = it.parts[k - 1], ready = !k ? it.stand.v > .85 && it.stand.fl < .45 : pq.card != null ? !!pq.at && now - pq.at > GAP : !!pq.at && pq.v > .32;
          if (ready) { p.at = now; if (p.card != null) spawn(it, p); else if (p.first) say(it.ST[p.s].n + ' → ' + it.ST[p.s].pn); } }
        p.t = p.at && (p.card == null || now - p.at > LIFT) ? 1 : 0; });
      if (it.gp === null) { it.gp = gone; it.ft = gone ? 1 : 0; } else if (gone !== it.gp) { it.gp = gone; it.fly = 1; it.dir = gone ? 1 : -1; }
      it.u = u; it.gone = gone; });
    items.forEach((it, i) => { it.want = vis && (i === cur || it.fly) ? 1 : 0; });
    const it = items[cur]; lab.classList.toggle('on', !!(vis && it && !it.fly && (it.stand.t || it.u)));
    if (it) { if (labCur !== cur) { labCur = cur; lB.textContent = it.title; it.up = -1; lab.classList.remove('nw'); }
      if (it.u !== it.up) { it.up = it.u; lS.textContent = it.u + ' / ' + it.B.length; lU.style.width = (it.B.length ? it.u / it.B.length * 100 : 0) + '%'; lab.classList.toggle('full', it.u >= it.B.length); } } };
  let gaC = new T.Color(0x4fd2ff), blank = false;
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; size();
    read(); const ga = getComputedStyle(root).getPropertyValue('--ga').trim(); if (ga) gaC.set(ga);
    const r = ccr(), colL = (mainCol && mainCol.getBoundingClientRect().left) || 230, A = [Math.max(100, colL / 2), h * .5 + 6]; let any = false, lead = null;
    items.forEach(it => {
      it.sh += (it.want - it.sh) * Math.min(1, dt * 4);
      if (it.fly) { it.ft += it.dir * dt / (it.dir > 0 ? 1.3 : .9); if (it.ft >= 1 || it.ft <= 0) { it.ft = cl(it.ft); it.fly = 0; } }
      const on = it.sh > .01 && !(it.ft >= 1 && !it.fly); it.G.visible = on; if (!on) return; any = true; if (!lead || it.fly) lead = it;
      const S = it.stand; S.v += (S.t - S.v) * Math.min(1, dt * 4.2); if (Math.abs(S.t - S.v) < .003) S.v = S.t; S.fl = Math.max(0, S.fl - dt * .8);
      S.g.visible = S.v > .01; S.g.scale.setScalar(Math.max(.001, back(cl(S.v)) * (1 - cl(it.ft * 1.6)))); S.g.position.x = 0; S.g.rotation.y = (1 - ease(cl(S.v))) * 2.2; S.ring.color.copy(gaC); S.ring.opacity = .5 + S.fl * .5 + Math.sin(t * 2.4) * .12;
      const sv = ease(cl(S.v)), fo = 1 - cl(it.ft * 2);
      S.bp.visible = S.v > .01; S.bp.scale.set(1, Math.max(.001, ease(cl(S.v * 1.25))), 1); S.grid.color.copy(gaC); S.pan.color.copy(gaC);
      S.grid.opacity = (.16 + S.fl * .45) * sv * fo * (1 - it.done * .55); S.pan.opacity = (.05 + S.fl * .12) * sv * fo * (1 - it.done * .6);
      S.scan.visible = S.fl > .02; S.scan.position.y = S.ph / 2 - (1 - S.fl) * S.ph; S.scanM.opacity = Math.sin(S.fl * Math.PI) * .9 * fo;
      S.brM.opacity = sv * fo * (.55 + S.fl * .45); S.brs.forEach(c => { const k = 1 + (1 - sv) * 1.4; c.position.set(c.userData.p[0] * k, c.userData.p[1] * k, .05); });
      const gl = (1 + Math.sin(S.fl * Math.PI) * 2.2) * (.35 + .65 * ease(cl(S.v)));
      let full = 1; it.parts.forEach(p => { const pv = p.v; p.v += (p.t - p.v) * Math.min(1, dt * 4.8); if (Math.abs(p.t - p.v) < .003) p.v = p.t; if (pv < .93 && p.v >= .93 && p.t === 1) p.snap = 1; p.snap = Math.max(0, p.snap - dt * 2.4);
        const e = p.v <= 0 ? 0 : back(cl(p.v)), f = 1 - ease(cl(p.v)); p.g.visible = p.v > .01; p.g.position.copy(p.from).multiplyScalar(f); p.g.rotation.set(f * 2.4, f * 3.2, f * 1.2); p.g.scale.setScalar(Math.max(.001, Math.min(1.12, e)) * (1 + Math.sin(p.snap * Math.PI) * .12));
        if (p.fx) p.fx(cl(p.v), t);
        p.ghost.children.forEach(c => { c.material.opacity = Math.min(1, .34 * gl) * (1 - cl(p.v * 1.6)) * (1 - it.ft); }); if (p.v < .999) full = 0; });
      it.done += (full - it.done) * Math.min(1, dt * 3); it.sn = it.parts.reduce((a, p) => a + p.snap, 0);
      // 자리: 왼쪽 여백 가운데 → (글 뒤로) → 캐릭터
      const B = r ? [r.left + r.width / 2, r.top + r.height * it.ty] : [w - 140, h * .5], k = ease(it.ft), px = A[0] + (B[0] - A[0]) * k, py = A[1] + (B[1] - A[1]) * k - Math.sin(k * Math.PI) * 70;
      it.G.position.copy(W2(px, py)); const base = Math.min(200, A[0] * 2 - 56) * upp / (it.wu * 1.2), sc = base * (1 - .66 * k) * (it.ft > .9 ? 1 - (it.ft - .9) / .1 : 1) * ease(cl(it.sh));
      it.G.scale.setScalar(Math.max(.0001, sc)); it.G.rotation.set(-.3 + Math.sin(t * .8) * .06 + k * .5, Math.sin(t * .55) * .42 + k * Math.PI * 2, Math.sin(t * .7) * .05); it.G.position.y += Math.sin(t * 1.3) * .12 * (1 - k); });
    items.forEach(it => { if (!it.cards || !it.cards.length) return; const now = performance.now();
      it.G.updateMatrixWorld(true); it.cards = it.cards.filter(c => { const u = (now - c.t0) / (LIFT + 260); if (u >= 1 || !it.G.visible) { c.el.remove(); return false; }
        const q2 = it.IN.localToWorld(c.p.c.clone()).project(cam), X = (q2.x + 1) / 2 * w, Y = (1 - q2.y) / 2 * h, g = it.G.position.clone().project(cam), gx = (g.x + 1) / 2 * w, gy = (1 - g.y) / 2 * h - 190;
        let x, y, sc, o; if (u < .32) { const e = back(u / .32); x = gx; y = gy; sc = .5 + .5 * e; o = Math.min(1, u / .12); } else { const e = ease(cl((u - .32) / .6)); x = gx + (X - gx) * e; y = gy + (Y - gy) * e; sc = 1 - .85 * e; o = 1 - cl((u - .8) / .2); }
        c.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc})`; c.el.style.opacity = o; return true; }); });
    if (!any) { if (!blank) { R.clear(); cv.style.visibility = 'hidden'; blank = true; } return; } if (blank) { cv.style.visibility = ''; blank = false; }
    glow.color.lerp(gaC, .1); LB.emissive.lerp(gaC, .1); const P = lead.G.position;
    glow.position.set(P.x - 3, P.y + 2, 6); glow.intensity = 30 + lead.done * 140 + (lead.sn || 0) * 160; fill.position.set(P.x + 4, P.y - 3, 8); fill.intensity = 26;
    LB.emissiveIntensity = .5 + lead.done * 2.2 + Math.sin(t * 3) * .25 * lead.done;
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
