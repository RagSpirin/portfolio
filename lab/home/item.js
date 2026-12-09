// lab/home 왼쪽: 이번 구역의 아이템 하나. 구역을 읽는 만큼 부품이 끼워져 완성되고,
// 구역이 끝나면 완성된 아이템이 가운데 글 뒤로 건너가 오른쪽 캐릭터가 받는다. (지금은 주요 역량 = 패드)
import * as T from 'three';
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
  const G = new T.Group(); scene.add(G);

  // 둥근 판(패드 몸체)을 만드는 도형
  const rr = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const slab = (w, h, r, d, bv) => { const g = new T.ExtrudeGeometry(rr(w, h, r), {depth: d, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 5, curveSegments: 18}); g.translate(0, 0, -d / 2); return g; };
  const std = (c, o = {}) => new T.MeshPhysicalMaterial(Object.assign({color: c, roughness: .42, metalness: .08, clearcoat: .6, clearcoatRoughness: .35}, o));
  const parts = [];
  // 부품 하나: 여러 메시의 묶음. 읽히기 전에는 옅은 선으로만 자리가 보인다
  function part(meshes, from) { const g = new T.Group(), ghost = new T.Group(); meshes.forEach(m => { g.add(m); const e = new T.LineSegments(new T.EdgesGeometry(m.geometry, 24), new T.LineBasicMaterial({color: 0x9fb6ff, transparent: true, opacity: .34})); e.position.copy(m.position); e.rotation.copy(m.rotation); e.scale.copy(m.scale); ghost.add(e); });
    G.add(ghost, g); parts.push({g, ghost, from: new T.Vector3(...from), t: 0, v: 0, snap: 0}); }
  const mesh = (geo, mat, p, r, s) => { const m = new T.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) m.scale.set(...s); return m; };
  const SH = std(0x2b2f3d), SH2 = std(0x20232e), WH = std(0xf1f1ee, {roughness: .5}), DK = std(0x14161d, {roughness: .6});
  // 0 몸체: 가운데 판과 양쪽 손잡이
  part([mesh(slab(4.2, 2.1, .9, .7, .16), SH, [0, .2, 0]), mesh(new T.CapsuleGeometry(.74, 1.5, 10, 24), SH, [-1.86, -.55, 0], [0, 0, -.28]), mesh(new T.CapsuleGeometry(.74, 1.5, 10, 24), SH, [1.86, -.55, 0], [0, 0, .28]), mesh(slab(1.5, .5, .2, .5, .08), SH2, [-1.5, 1.32, -.12]), mesh(slab(1.5, .5, .2, .5, .08), SH2, [1.5, 1.32, -.12])], [0, 0, -9]);
  // 1 십자 단추
  part([mesh(new T.CylinderGeometry(.62, .62, .1, 36), SH2, [-1.6, .5, .5], [Math.PI / 2, 0, 0]), mesh(slab(.9, .3, .07, .2, .04), WH, [-1.6, .5, .62]), mesh(slab(.3, .9, .07, .2, .04), WH, [-1.6, .5, .62])], [-7, 3, 5]);
  // 2 단추 넷
  const BC = [0xff6a3d, 0x34d28c, 0x4fa8ff, 0xffd34f], BP = [[0, .34], [.34, 0], [0, -.34], [-.34, 0]];
  part([mesh(new T.CylinderGeometry(.66, .66, .1, 36), SH2, [1.6, .5, .5], [Math.PI / 2, 0, 0])].concat(BP.map((p, i) => mesh(new T.CylinderGeometry(.17, .17, .22, 24), std(BC[i], {emissive: BC[i], emissiveIntensity: .22}), [1.6 + p[0], .5 + p[1], .6], [Math.PI / 2, 0, 0]))), [7, 4, 5]);
  // 3 조종 막대 둘
  const stick = x => [mesh(new T.CylinderGeometry(.4, .46, .12, 32), SH2, [x, -.5, .5], [Math.PI / 2, 0, 0]), mesh(new T.CylinderGeometry(.14, .16, .3, 20), DK, [x, -.5, .66], [Math.PI / 2, 0, 0]), mesh(new T.SphereGeometry(.3, 28, 18), DK, [x, -.5, .86], 0, [1, 1, .5])];
  part(stick(-.72).concat(stick(.72)), [0, -6, 6]);
  // 4 가운데 빛 띠와 작은 단추 둘
  const LB = std(0xffffff, {emissive: 0x4fd2ff, emissiveIntensity: 1.6, roughness: .3});
  part([mesh(slab(1.3, .2, .09, .12, .03), LB, [0, .92, .5]), mesh(new T.CapsuleGeometry(.07, .22, 6, 12), WH, [-.42, .42, .52], [0, 0, Math.PI / 2]), mesh(new T.CapsuleGeometry(.07, .22, 6, 12), WH, [.42, .42, .52], [0, 0, Math.PI / 2])], [0, 7, 4]);

  const sec = document.getElementById('skills'), sks = sec ? [...sec.querySelectorAll('.sk')] : [], names = sks.map(x => (x.querySelector('h3') || {}).textContent || ''), h2 = sec && sec.querySelector('h2');
  lB.textContent = h2 ? h2.textContent.trim() : '';
  let w = 0, h = 0, upp = 1, last = 0, uPrev = -1, tick = 0, fly = 0, flyDir = 0, flyT = 0, gonePrev = null, show = 0, done = 0, noteT = 0, armed = false; setTimeout(() => armed = true, 900);
  const size = () => { const a = innerWidth, b = innerHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); upp = 2 * D * Math.tan(cam.fov * Math.PI / 360) / b; } };
  const W2 = (px, py) => new T.Vector3((px - w / 2) * upp, -(py - h / 2) * upp, 0);
  const home = () => { const cc = document.getElementById('cc'), r = cc && cc.getBoundingClientRect(); const x = r && r.width ? Math.max(118, w - (r.left + r.width / 2)) : 130; return [x, h * .5 + 6]; };
  const dest = () => { const cc = document.getElementById('cc'), r = cc && cc.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height * .56] : [w - 140, h * .5]; };
  // home.js 가 구역이 끝난 순간 부른다(go = 건너감, 아니면 되돌아옴)
  window.pfItem = {send: go => { fly = 1; flyDir = go ? 1 : -1; flyT = go ? 0 : 1; }, has: s => s === 0};
  const read = () => { const u = sks.filter(x => x.classList.contains('used')).length, gone = sec.classList.contains('gone');
    parts.forEach((p, i) => { p.t = (u > i || gone) && (!i || parts[i - 1].v > .55 || !armed) ? 1 : 0; });
    if (u !== uPrev) { if (u > uPrev && uPrev >= 0 && armed && u >= 1) { lE.textContent = names[u - 1] || ''; lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); } uPrev = u; lS.textContent = u + ' / ' + sks.length; lU.style.width = (sks.length ? u / sks.length * 100 : 0) + '%'; lab.classList.toggle('full', u >= sks.length); }
    if (gonePrev === null) { gonePrev = gone; flyT = gone ? 1 : 0; } else if (gone !== gonePrev) { gonePrev = gone; if (!fly) { fly = 1; flyDir = gone ? 1 : -1; } else flyDir = gone ? 1 : -1; }
    const RC = root.classList; const vis = RC.contains('in') && !(RC.contains('end')) ? 1 : 0; lab.classList.toggle('on', !!vis && !gone && !fly); return vis; };
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden || !sec) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; size();
    const vis = read(); show += (vis - show) * Math.min(1, dt * 4);
    if (fly) { flyT += flyDir * dt / (flyDir > 0 ? 1.75 : 1.2); if (flyT >= 1 || flyT <= 0) { flyT = cl(flyT); fly = 0; } }
    if (show < .01 || (flyT >= 1 && !fly)) { if (cv.style.visibility !== 'hidden') { R.clear(); cv.style.visibility = 'hidden'; } return; } cv.style.visibility = '';
    let full = 1; parts.forEach((p, i) => { const pv = p.v; p.v += (p.t - p.v) * Math.min(1, dt * 3.2); if (Math.abs(p.t - p.v) < .003) p.v = p.t; if (pv < .93 && p.v >= .93 && p.t === 1) p.snap = 1; p.snap = Math.max(0, p.snap - dt * 2.4);
      const e = p.v <= 0 ? 0 : back(cl(p.v)), f = 1 - ease(cl(p.v)); p.g.visible = p.v > .01; p.g.position.copy(p.from).multiplyScalar(f); p.g.rotation.set(f * 2.4, f * 3.2, f * 1.2); p.g.scale.setScalar(Math.max(.001, Math.min(1.12, e)) * (1 + Math.sin(p.snap * Math.PI) * .12));
      p.ghost.children.forEach(c => { c.material.opacity = .34 * (1 - cl(p.v * 1.6)) * (1 - flyT); }); if (p.v < .999) full = 0; });
    done += (full - done) * Math.min(1, dt * 3);
    // 자리: 왼쪽 여백 가운데 → (글 뒤로) → 캐릭터의 손
    const A = home(), B = dest(), k = ease(flyT), px = A[0] + (B[0] - A[0]) * k, py = A[1] + (B[1] - A[1]) * k - Math.sin(k * Math.PI) * 70;
    G.position.copy(W2(px, py)); const base = Math.min(210, A[0] * 2 - 34) * upp / 5.6, sc = base * (1 - .66 * k) * (flyT > .9 ? 1 - (flyT - .9) / .1 : 1) * ease(show);
    G.scale.setScalar(Math.max(.0001, sc * (1 + Math.sin(cl(done) * Math.PI) * .0)));
    G.rotation.set(-.32 + Math.sin(t * .8) * .06 + k * .5, Math.sin(t * .55) * .42 + k * Math.PI * 2, Math.sin(t * .7) * .05); G.position.y += Math.sin(t * 1.3) * .12 * (1 - k);
    const ga = getComputedStyle(root).getPropertyValue('--ga').trim(); if (ga) { glow.color.lerp(new T.Color(ga), .1); LB.emissive.lerp(new T.Color(ga), .1); }
    glow.position.set(G.position.x - 3, G.position.y + 2, 6); glow.intensity = 30 + done * 140 + parts.reduce((a, p) => a + p.snap, 0) * 160; fill.position.set(G.position.x + 4, G.position.y - 3, 8); fill.intensity = 26;
    LB.emissiveIntensity = .5 + done * 2.2 + Math.sin(t * 3) * .25 * done;
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
