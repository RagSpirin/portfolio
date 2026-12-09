// lab/home 왼쪽: 이번 구역의 아이템 하나. 구역을 읽는 만큼 부품이 끼워져 완성되고,
// 구역이 끝나면 완성된 아이템이 가운데 글 뒤로 건너가 오른쪽 캐릭터가 받는다.
// 주요 역량 = 패드, 개인 이력 = 배지, 플레이 스토리 = 게임 팩, 영화와 책 = 필름과 책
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
  const SH = std(0x2b2f3d), SH2 = std(0x20232e), WH = std(0xf1f1ee, {roughness: .5}), DK = std(0x14161d, {roughness: .6}), GOLD = std(0xe0aa3e, {metalness: .65, roughness: .3}), STEEL = std(0xb9bfcc, {metalness: .5, roughness: .35});
  const LB = std(0xffffff, {emissive: 0x4fd2ff, emissiveIntensity: 1.6, roughness: .3});

  const items = [];
  // 아이템 하나: sec = 구역, sel = 그 구역의 항목, wu = 폭(단위), ty = 캐릭터에게 닿는 높이
  const GL = q.get('fig') !== '0' ? new GLTFLoader() : null;
  function item(id, sel, wu, ty, build, file) { const sec = document.getElementById(id); if (!sec) return; const G = new T.Group(), parts = []; scene.add(G);
    const part = (meshes, from) => { const g = new T.Group(), ghost = new T.Group(); meshes.forEach(m => { g.add(m); const e = new T.LineSegments(new T.EdgesGeometry(m.geometry, 24), new T.LineBasicMaterial({color: 0x9fb6ff, transparent: true, opacity: .34})); e.position.copy(m.position); e.rotation.copy(m.rotation); e.scale.copy(m.scale); ghost.add(e); });
      G.add(ghost, g); parts.push({g, ghost, from: new T.Vector3(...from), t: 0, v: 0, snap: 0}); };
    build(part);
    parts.forEach(p => { p.c = new T.Box3().setFromObject(p.g).getCenter(new T.Vector3()); });
    // 구역의 시작도 재료: 구역 머리가 화면 가운데에 오면 아이템 아래에 빛나는 받침대가 놓이고 설계선이 한 번 밝아진다.
    const bb = new T.Box3().setFromObject(G), bw = Math.max(bb.max.x - bb.min.x, 2.4), st = new T.Group(); st.position.y = bb.min.y - .55;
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
    G.add(bp, st); const stand = {g: st, ring: ringM, t: 0, v: 0, fl: 0, bp, grid: gridM, pan: panM, scan, scanM, brM, brs, ph};
    // Blender로 만든 같은 부품(items/<file>.glb 의 p0, p1, ...)이 오면 메시만 바꾼다. 옅은 선(자리)은 그대로 둔다.
    if (GL && file) GL.load('items/' + file + '.glb', g => parts.forEach((p, k) => { const n = g.scene.getObjectByName('p' + k); if (!n) return;
      [...p.g.children].forEach(c => p.g.remove(c)); [...n.children].forEach(c => { c.traverse(m => { if (m.isMesh && m.material && m.material.name === 'light') m.material = LB; }); p.g.add(c); }); }));
    const els = [...sec.querySelectorAll(sel)], h2 = sec.querySelector('h2');
    const nm = el => el.getAttribute('aria-label') || ((el.querySelector('h3') || {}).textContent || '').trim();
    items.push({sec, G, parts, stand, pics: els.map(el => { const im = el.querySelector('img'); return im ? im.getAttribute('src') : ''; }), hd: sec.querySelector(':scope > .sh'), els, names: els.map(nm), title: h2 ? h2.textContent.trim() : '', wu, ty, fly: 0, dir: 0, ft: 0, gp: null, up: -1, sh: 0, done: 0}); G.visible = false; }

  // 주요 역량: 패드 (부품 5)
  item('skills', '.sk', 5.6, .56, part => {
    part([mesh(slab(4.2, 2.1, .9, .7, .16), SH, [0, .2, 0]), mesh(new T.CapsuleGeometry(.74, 1.5, 10, 24), SH, [-1.86, -.55, 0], [0, 0, -.28]), mesh(new T.CapsuleGeometry(.74, 1.5, 10, 24), SH, [1.86, -.55, 0], [0, 0, .28]), mesh(slab(1.5, .5, .2, .5, .08), SH2, [-1.5, 1.32, -.12]), mesh(slab(1.5, .5, .2, .5, .08), SH2, [1.5, 1.32, -.12])], [0, 0, -9]);
    part([mesh(cyl(.62, .1, 36), SH2, [-1.6, .5, .5]), mesh(slab(.9, .3, .07, .2, .04), WH, [-1.6, .5, .62]), mesh(slab(.3, .9, .07, .2, .04), WH, [-1.6, .5, .62])], [-7, 3, 5]);
    const BC = [0xff6a3d, 0x34d28c, 0x4fa8ff, 0xffd34f], BP = [[0, .34], [.34, 0], [0, -.34], [-.34, 0]];
    part([mesh(cyl(.66, .1, 36), SH2, [1.6, .5, .5])].concat(BP.map((p, i) => mesh(cyl(.17, .22, 24), std(BC[i], {emissive: BC[i], emissiveIntensity: .22}), [1.6 + p[0], .5 + p[1], .6]))), [7, 4, 5]);
    const stick = x => [mesh(new T.CylinderGeometry(.4, .46, .12, 32), SH2, [x, -.5, .5], [Math.PI / 2, 0, 0]), mesh(new T.CylinderGeometry(.14, .16, .3, 20), DK, [x, -.5, .66], [Math.PI / 2, 0, 0]), mesh(new T.SphereGeometry(.3, 28, 18), DK, [x, -.5, .86], 0, [1, 1, .5])];
    part(stick(-.72).concat(stick(.72)), [0, -6, 6]);
    part([mesh(slab(1.3, .2, .09, .12, .03), LB, [0, .92, .5]), mesh(new T.CapsuleGeometry(.07, .22, 6, 12), WH, [-.42, .42, .52], [0, 0, Math.PI / 2]), mesh(new T.CapsuleGeometry(.07, .22, 6, 12), WH, [.42, .42, .52], [0, 0, Math.PI / 2])], [0, 7, 4]);
  }, 'pad');

  // 개인 이력: 배지 (부품 4: 리본, 금 원판, 안쪽 판, 별)
  item('career', '.cr', 4.4, .44, part => {
    const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .36 : .82; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } star.closePath();
    const tail = (x, rot, c) => { const s = new T.Shape(); s.moveTo(-.5, 1.1); s.lineTo(.5, 1.1); s.lineTo(.5, -1.1); s.lineTo(0, -.7); s.lineTo(-.5, -1.1); s.closePath(); return mesh(ext(s, .12, .03), std(c, {roughness: .7, clearcoat: .1}), [x, 1.55, -.22], [0, 0, rot]); };
    part([tail(-.62, .32, 0xff6a3d), tail(.62, -.32, 0x3a55c8), mesh(slab(1.9, .5, .12, .3, .06), GOLD, [0, 2.45, -.1])], [0, 8, -4]);
    part([mesh(cyl(1.55, .32, 56), GOLD, [0, -.5, 0]), mesh(new T.TorusGeometry(1.55, .13, 12, 56), GOLD, [0, -.5, .12])], [-8, -2, 4]);
    part([mesh(cyl(1.2, .12, 48), std(0x1f2a4a), [0, -.5, .2]), mesh(new T.TorusGeometry(1.2, .05, 8, 48), WH, [0, -.5, .27])], [8, 0, 5]);
    part([mesh(ext(star, .16, .05), std(0xffffff, {emissive: 0xffd9a0, emissiveIntensity: .5}), [0, -.52, .38])], [0, -7, 7]);
  }, 'badge');

  // 플레이 스토리: 게임 팩 (부품 6: 몸체, 손잡이 홈, 라벨 판, 라벨 그림, 단자, 빛)
  item('play', '.cv button', 4.6, .56, part => {
    part([mesh(slab(3.5, 3.9, .32, .62, .12), std(0x8d93a6), [0, .1, 0]), mesh(slab(2.5, .5, .1, .5, .06), std(0x7b8194), [0, -2.05, 0])], [0, 0, -9]);
    part([0, 1, 2].map(i => mesh(slab(2.5, .1, .04, .1, .02), SH2, [0, 1.72 - i * .22, .37])), [0, 8, 3]);
    part([mesh(slab(2.9, 2.3, .14, .08, .03), WH, [0, -.1, .38])], [-8, 0, 5]);
    part([mesh(slab(2.6, 1.0, .08, .06, .02), std(0xff7a3d, {emissive: 0xff7a3d, emissiveIntensity: .18}), [0, .4, .44]), mesh(cyl(.36, .08, 32), std(0x34d28c), [-.82, -.68, .44]), mesh(slab(1.4, .16, .06, .06, .01), std(0x3a55c8), [.45, -.52, .44]), mesh(slab(1.0, .16, .06, .06, .01), std(0x3a55c8), [.25, -.84, .44])], [8, 2, 6]);
    part([mesh(slab(2.3, .34, .03, .16, .01), std(0x1f6b4a), [0, -2.34, 0])].concat([0, 1, 2, 3, 4, 5].map(i => mesh(new T.BoxGeometry(.2, .3, .2), GOLD, [-.9 + i * .36, -2.34, 0]))), [0, -8, 3]);
    part([mesh(new T.CapsuleGeometry(.08, .5, 6, 12), LB, [1.1, 1.72, .38], [0, 0, Math.PI / 2]), mesh(cyl(.12, .1, 20), DK, [-1.35, 1.6, .36])], [6, 7, 5]);
  }, 'pack');

  // 영화와 책: 필름과 책 (부품 14: 필름 릴 6 + 책 8)
  item('media', '.cv button', 6.2, .2, part => {
    const ry = 1.55, fl = new T.Shape(); fl.absarc(0, 0, 1.5, 0, Math.PI * 2, false); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 5, h = new T.Path(); h.absarc(Math.cos(a) * .9, Math.sin(a) * .9, .34, 0, Math.PI * 2, true); fl.holes.push(h); }
    part([mesh(cyl(1.5, .08, 56), STEEL, [0, ry, -.24])], [0, 4, -9]);
    part([mesh(cyl(1.08, .38, 48), DK, [0, ry, 0])], [-8, 4, 3]);
    part([mesh(ext(fl, .08, .02), STEEL, [0, ry, .24])], [8, 5, 5]);
    part([mesh(cyl(.3, .66, 28), std(0xff9a3d, {emissive: 0xff9a3d, emissiveIntensity: .3}), [0, ry, 0]), mesh(new T.SphereGeometry(.2, 20, 12), WH, [0, ry, .36], 0, [1, 1, .4])], [0, 9, 6]);
    const a = -.62, cx = 2.0, cy = .95, ca = Math.cos(a), sa = Math.sin(a);
    part([mesh(slab(2.5, .56, .04, .06, .01), DK, [cx, cy, 0], [0, 0, a])], [9, 0, 2]);
    part([0, 1, 2, 3].map(k => mesh(slab(.42, .34, .04, .04, .01), std(0xffe9c4, {emissive: 0xffd9a0, emissiveIntensity: .45}), [cx + ca * (k - 1.5) * .58, cy + sa * (k - 1.5) * .58, .05], [0, 0, a])), [9, -3, 6]);
    const BH = [2.1, 2.5, 1.9, 2.4, 2.2, 2.6, 2.0, 2.3], BCc = [0x3a55c8, 0xff6a3d, 0xf1f1ee, 0x34d28c, 0x7c4dff, 0xffd34f, 0xe2506a, 0x2b9fd8];
    BH.forEach((h, i) => { const x = -1.96 + i * .56, y = -2.62 + h / 2; part([mesh(slab(.5, h, .05, 1.1, .03), std(BCc[i], {roughness: .65, clearcoat: .2}), [x, y, 0]), mesh(new T.BoxGeometry(.5, .16, .02), i === 2 || i === 5 ? DK : WH, [x, y + h * .28, .59]), mesh(new T.BoxGeometry(.3, .07, .02), i === 2 || i === 5 ? DK : WH, [x, y - h * .3, .59])], [(i - 3.5) * 2.4, -8, 4]); });
  }, 'media');

  // 게임과 영화와 책(형락 님 12/10 "하나하나 무언가 부품이 되게"): 작품 하나가 부품 하나. 그 작품의 표지가 왼쪽에 떠올라 자기 부품 자리로 줄어 들어가고,
  // 이어서 부품이 끼워진다. 아래 이름표에 "작품 → 부품"이 남는다. 다음 작품은 앞 작품이 들어가기 시작하고 0.55초 뒤.
  const PN = {play: ['몸체', '손잡이 홈', '라벨 판', '라벨 그림', '단자', '불빛'], media: ['릴 뒤판', '릴 몸통', '릴 앞판', '릴 심', '필름 띠', '필름 칸', '책 1', '책 2', '책 3', '책 4', '책 5', '책 6', '책 7', '책 8']};
  items.forEach(it => { const id = it.sec.id; if (PN[id]) { it.pn = PN[id]; it.cards = []; } });
  const spawn = (it, k) => { const c = document.createElement('i'); c.className = 'ipc'; c.setAttribute('aria-hidden', 'true'); if (it.pics[k]) c.innerHTML = `<img src="${it.pics[k]}" alt="">`; else c.classList.add('nop'); document.body.append(c);
    it.cards.push({el: c, k, t0: performance.now()}); lE.textContent = (it.names[k] || '') + ' → ' + (it.pn[k] || ''); lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); };
  const LIFT = 620, GAP = 550;
  let w = 0, h = 0, upp = 1, last = 0, armed = false, labCur = -2; setTimeout(() => armed = true, 400);
  const size = () => { const a = innerWidth, b = innerHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); upp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / b; } };
  const W2 = (px, py) => new T.Vector3((px - w / 2) * upp, -(py - h / 2) * upp, 0);
  const ccr = () => { const cc = document.getElementById('cc'), r = cc && cc.getBoundingClientRect(); return r && r.width ? r : null; };
  window.pfItem = {has: s => s >= 0 && s < items.length};
  const read = () => { const RC = root.classList, vis = RC.contains('in') && !RC.contains('end'); let cur = -1;
    items.forEach((it, i) => { const gone = it.sec.classList.contains('gone'), u = it.els.filter(x => x.classList.contains('used')).length; if (!gone && cur < 0) cur = i;
      const hd = gone || !!(it.hd && it.hd.classList.contains('used')); if (hd && !it.stand.t && armed) it.stand.fl = 1; it.stand.t = hd ? 1 : 0;
      if (it.cards) { const now = performance.now();
        it.parts.forEach((p, k) => { const ready = k ? !!it.parts[k - 1].st && now - it.parts[k - 1].st > GAP : it.stand.v > .85 && it.stand.fl < .45, want = u > k && (ready || !!p.st);
          if (gone || !armed) { p.t = gone || u > k ? 1 : 0; if (!p.st && p.t) p.st = now - 9e3; return; }
          if (want && !p.st) { p.st = now; spawn(it, k); } if (!(u > k)) p.st = 0; p.t = p.st && now - p.st > LIFT ? 1 : 0; }); }
      else it.parts.forEach((p, k) => { p.t = gone || (u > k && (k ? it.parts[k - 1].v > .32 : it.stand.v > .85 && it.stand.fl < .45) || !armed && u > k) ? 1 : 0; });
      if (it.gp === null) { it.gp = gone; it.ft = gone ? 1 : 0; } else if (gone !== it.gp) { it.gp = gone; it.fly = 1; it.dir = gone ? 1 : -1; }
      it.u = u; it.gone = gone; });
    items.forEach((it, i) => { it.want = vis && (i === cur || it.fly) ? 1 : 0; });
    const it = items[cur]; lab.classList.toggle('on', !!(vis && it && !it.fly && (it.stand.t || it.u)));
    if (it) { if (labCur !== cur) { labCur = cur; lB.textContent = it.title; it.up = -1; lab.classList.remove('nw'); }
      if (it.u !== it.up) { if (it.u > it.up && it.up >= 0 && armed && it.u >= 1 && !it.cards) { lE.textContent = it.names[it.u - 1] || ''; lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); } it.up = it.u; lS.textContent = it.u + ' / ' + it.els.length; lU.style.width = (it.els.length ? it.u / it.els.length * 100 : 0) + '%'; lab.classList.toggle('full', it.u >= it.els.length); } } };
  let tick = 0, gaC = new T.Color(0x4fd2ff), blank = false;
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; size();
    if (!(tick++ % 1)) { read(); const ga = getComputedStyle(root).getPropertyValue('--ga').trim(); if (ga) gaC.set(ga); }
    const r = ccr(), A = [r ? Math.max(118, w - (r.left + r.width / 2)) : 130, h * .5 + 6]; let any = false, lead = null;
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
        p.ghost.children.forEach(c => { c.material.opacity = Math.min(1, .34 * gl) * (1 - cl(p.v * 1.6)) * (1 - it.ft); }); if (p.v < .999) full = 0; });
      it.done += (full - it.done) * Math.min(1, dt * 3); it.sn = it.parts.reduce((a, p) => a + p.snap, 0);
      // 자리: 왼쪽 여백 가운데 → (글 뒤로) → 캐릭터
      const B = r ? [r.left + r.width / 2, r.top + r.height * it.ty] : [w - 140, h * .5], k = ease(it.ft), px = A[0] + (B[0] - A[0]) * k, py = A[1] + (B[1] - A[1]) * k - Math.sin(k * Math.PI) * 70;
      it.G.position.copy(W2(px, py)); const base = Math.min(210, A[0] * 2 - 34) * upp / (it.wu * 1.2), sc = base * (1 - .66 * k) * (it.ft > .9 ? 1 - (it.ft - .9) / .1 : 1) * ease(cl(it.sh));
      it.G.scale.setScalar(Math.max(.0001, sc)); it.G.rotation.set(-.3 + Math.sin(t * .8) * .06 + k * .5, Math.sin(t * .55) * .42 + k * Math.PI * 2, Math.sin(t * .7) * .05); it.G.position.y += Math.sin(t * 1.3) * .12 * (1 - k); });
    items.forEach(it => { if (!it.cards || !it.cards.length) return; const now = performance.now();
      it.G.updateMatrixWorld(); it.cards = it.cards.filter(c => { const u = (now - c.t0) / (LIFT + 260); if (u >= 1 || !it.G.visible) { c.el.remove(); return false; }
        const pp = it.parts[c.k], q = it.G.localToWorld(pp.c.clone()).project(cam), X = (q.x + 1) / 2 * w, Y = (1 - q.y) / 2 * h, g = it.G.position.clone().project(cam), gx = (g.x + 1) / 2 * w, gy = (1 - g.y) / 2 * h - 190;
        let x, y, sc, o; if (u < .32) { const e = back(u / .32); x = gx; y = gy; sc = .5 + .5 * e; o = Math.min(1, u / .12); } else { const e = ease(cl((u - .32) / .6)); x = gx + (X - gx) * e; y = gy + (Y - gy) * e; sc = 1 - .85 * e; o = 1 - cl((u - .8) / .2); }
        c.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc})`; c.el.style.opacity = o; return true; }); });
    if (!any) { if (!blank) { R.clear(); cv.style.visibility = 'hidden'; blank = true; } return; } if (blank) { cv.style.visibility = ''; blank = false; }
    glow.color.lerp(gaC, .1); LB.emissive.lerp(gaC, .1); const P = lead.G.position;
    glow.position.set(P.x - 3, P.y + 2, 6); glow.intensity = 30 + lead.done * 140 + (lead.sn || 0) * 160; fill.position.set(P.x + 4, P.y - 3, 8); fill.intensity = 26;
    LB.emissiveIntensity = .5 + lead.done * 2.2 + Math.sin(t * 3) * .25 * lead.done;
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
