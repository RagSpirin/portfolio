// lab/home 오른쪽: 빈 실루엣에서 시작해 구역이 하나씩 들어올 때마다 완성되어 가는 캐릭터 "주형락".
// 능력치(주요 역량)는 선으로 된 몸, 장비(개인 이력)는 회색 몸과 장비, 스킬(플레이 스토리)은 색, 지식(영화와 책)은 빛과 주위를 도는 물건.
import * as T from 'three';
const cv = document.getElementById('cc');
if (cv) {
  const cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const hemi = new T.HemisphereLight(0xffffff, 0x30344a, .95), key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(3, 6, 5);
  const rim = new T.PointLight(0x4fd2ff, 0, 30); rim.position.set(-2.5, 3, -3); const under = new T.PointLight(0xff9a3d, 0, 12); under.position.set(0, .3, 1.2); scene.add(hemi, key, rim, under);
  const W = new T.Group(); scene.add(W);
  const GREY = new T.Color(0x9a9eab), parts = [], gear = [];
  // 몸의 한 덩어리: 선(스케치) → 회색 덩어리 → 색
  function part(geo, pos, col, rot, eg) { const g = new T.Group(); g.position.set(...pos); if (rot) g.rotation.set(...rot);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({color: GREY.clone(), roughness: .7, transparent: true, opacity: 0}));
    const e = new T.LineSegments(new T.EdgesGeometry(eg || geo, 1), new T.LineBasicMaterial({color: 0xbcd2ff, transparent: true, opacity: 0}));
    g.add(m, e); W.add(g); const p = {g, m, e, col: new T.Color(col), i: parts.length, fl: 0}; parts.push(p); return p; }
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14), capE = (r, l) => new T.CapsuleGeometry(r * 1.02, l, 2, 7), sphE = r => new T.SphereGeometry(r * 1.02, 8, 5);
  part(cap(.15, .62), [-.19, .52, 0], 0x2b2e3a, 0, capE(.15, .62)); part(cap(.15, .62), [.19, .52, 0], 0x2b2e3a, 0, capE(.15, .62));          // 다리
  part(cap(.33, .5), [0, 1.42, 0], 0x24262f, 0, capE(.33, .5));                                                        // 몸통
  part(cap(.11, .56), [-.5, 1.42, 0], 0x24262f, [0, 0, .16], capE(.11, .56)); part(cap(.11, .56), [.5, 1.42, 0], 0x24262f, [0, 0, -.16], capE(.11, .56)); // 팔
  part(new T.SphereGeometry(.3, 20, 14), [0, 2.22, 0], 0xe6bb9b, 0, sphE(.3));                                     // 머리
  part(new T.SphereGeometry(.32, 20, 12, 0, Math.PI * 2, 0, Math.PI * .52), [0, 2.26, -.02], 0x15151a, 0, new T.SphereGeometry(.33, 8, 3, 0, Math.PI * 2, 0, Math.PI * .52)); // 머리카락
  part(new T.TorusGeometry(.085, .016, 8, 20), [-.11, 2.24, .28], 0x15151a); part(new T.TorusGeometry(.085, .016, 8, 20), [.11, 2.24, .28], 0x15151a); // 안경
  // 장비 넷: 가방, 허리 주머니, 어깨 보호대, 손에 든 패드
  function equip(geo, pos, col, rot) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({color: GREY.clone(), roughness: .6})); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.scale.setScalar(0); W.add(m); gear.push({m, col: new T.Color(col), pos: new T.Vector3(...pos), rot: rot || [0, 0, 0], t: 0, v: 0, snap: 0}); }
  equip(new T.BoxGeometry(.5, .62, .24), [0, 1.5, -.38], 0x3a55c8);
  equip(new T.BoxGeometry(.72, .12, .7), [0, 1.08, 0], 0x8a5a2b);
  equip(new T.SphereGeometry(.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5), [-.5, 1.72, 0], 0xff6a3d);
  equip(new T.BoxGeometry(.36, .2, .1), [.56, 1.02, .16], 0xf3f2ee, [0, 0, -.2]);
  // 받침과 빛 고리
  const base = new T.Mesh(new T.CylinderGeometry(.95, 1.05, .1, 48), new T.MeshStandardMaterial({color: 0x232634, roughness: .8})); base.position.y = -.05; W.add(base);
  const ring = new T.Mesh(new T.TorusGeometry(1.02, .025, 8, 64), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0})); ring.rotation.x = Math.PI / 2; ring.position.y = .02; W.add(ring);
  // 지식: 고른 영화와 책의 표지가 주위를 돈다
  const orb = [], TL = new T.TextureLoader();
  [0xffd9a8, 0xff9a3d, 0xb6f5d6, 0x9fb6ff].forEach((col, k) => { const m = new T.Mesh(new T.BoxGeometry(.32, .46, .03), new T.MeshStandardMaterial({color: col, roughness: .5, emissive: col, emissiveIntensity: .25})); m.scale.setScalar(0); scene.add(m); orb.push({m, k, p: 0, src: ''}); });
  let orbN = 0;
  const film = d => { if (!d.src) return; const had = orb.find(o => o.src === d.src); if (had) { had.p = 1; return; } const o = orb[orbN++ % orb.length]; o.src = d.src;
    TL.load(d.src, tx => { tx.colorSpace = T.SRGBColorSpace; const M = o.m.material; M.map = tx; M.emissiveMap = tx; M.color.set(0xffffff); M.emissive.set(0xffffff); M.emissiveIntensity = .6; M.needsUpdate = true; o.p = 1; }); };
  // 고른 것마다 다른 반응: 역량은 몸의 그 부분, 게임은 주위 빛의 색, 영화와 책은 도는 표지
  const FL = [[0, 1], [5, 7, 8], [2], [3, 4], [6]]; let pc = null, pcP = 0;
  const onPick = d => { if (!d) return; if (d.sec === 'skills') (FL[d.i] || []).forEach(j => { if (parts[j]) parts[j].fl = 1; }); else if (d.sec === 'play' && d.color) { pc = new T.Color(d.color); pcP = 1; } else if (d.sec === 'media') film(d); };
  addEventListener('pf:pick', e => onPick(e.detail)); if (window.__pk) ['play', 'media'].forEach(k => onPick(window.__pk[k]));
  const LINE = new T.Color(0xbcd2ff), HOT = new T.Color(0xffffff);
  const SEC = ['skills', 'career', 'play', 'media'].map(i => document.getElementById(i)), P = [0, 0, 0, 0], PS = [0, 0, 0, 0];
  const RIM = [0x3d6bff, 0x4fd2ff, 0xa9b0c4, 0x34d28c, 0xff9a3d].map(c => new T.Color(c));
  let w = 0, h = 0, last = 0, pop = 0, popAt = 0, gonePrev = 0, tick = 0;
  const size = () => { const a = cv.clientWidth, b = cv.clientHeight; if (!a || !b) return false; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); const tv = Math.tan(cam.fov * Math.PI / 360), d = Math.max(2.2 / 2 / (tv * cam.aspect), 3.1 / 2 / tv); cam.position.set(0, 1.55, d); cam.lookAt(0, 1.25, 0); } return true; };
  function read() { let gone = 0; SEC.forEach((s, i) => { if (!s) return; const its = s.querySelectorAll('.it'); let u = 0; its.forEach(x => { if (x.classList.contains('used')) u++; }); const g = s.classList.contains('gone'); if (g) gone++; P[i] = g ? 1 : (its.length ? u / its.length * .7 : 0); });
    if (gone > gonePrev) popAt = performance.now() + 850; gonePrev = gone;
    if (SEC[1]) { const ci = SEC[1].querySelectorAll('.it'), cg = SEC[1].classList.contains('gone'); gear.forEach((q, k) => { q.t = cg || (ci[k] && ci[k].classList.contains('used')) ? 1 : 0; }); } }
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
    if (!(tick++ % 6)) read(); if (popAt && ms > popAt) { pop = 1; popAt = 0; }
    for (let i = 0; i < 4; i++) { if (i && PS[i - 1] < .999 && P[i - 1] >= 1) break; PS[i] += (P[i] - PS[i]) * Math.min(1, dt * 3); if (Math.abs(P[i] - PS[i]) < .003) PS[i] = P[i]; }
    if (!size()) return;
    const [s0, s1, s2, s3] = PS, n = parts.length, end = document.documentElement.classList.contains('end') && s3 >= .999;
    parts.forEach(p => { const a = cl(.12 + s0 * (n + .6) - p.i), b = cl(s1 * n - p.i), c = cl(s2 * n - p.i); p.e.material.opacity = (.18 + .82 * ease(a)) * (1 - c * .9); p.m.material.opacity = ease(b); p.m.visible = b > 0; p.m.material.color.copy(GREY).lerp(p.col, ease(c)); p.g.scale.setScalar(.92 + .08 * ease(a) + p.fl * .06); if (p.fl > 0) { p.e.material.opacity = Math.max(p.e.material.opacity, p.fl); p.fl = Math.max(0, p.fl - dt * 1.3); } p.e.material.color.copy(LINE).lerp(HOT, p.fl); p.m.material.emissive.setScalar(p.fl * .45); });
    gear.forEach((q, k) => { const pv = q.v; q.v += (q.t - q.v) * Math.min(1, dt * 3.4); if (Math.abs(q.t - q.v) < .004) q.v = q.t; if (pv < .9 && q.v >= .9 && q.t === 1) q.snap = 1; q.snap = Math.max(0, q.snap - dt * 2.2);
      const e = ease(q.v), f = 1 - e; q.m.position.set(q.pos.x - 1.5 * f, q.pos.y + .6 * f + Math.sin(f * Math.PI) * .5, q.pos.z + 1.3 * f); q.m.rotation.set(q.rot[0] + f * 4, q.rot[1] + f * 6, q.rot[2]);
      q.m.scale.setScalar(Math.min(1, q.v * 2.4) * (1 + Math.sin(q.snap * Math.PI) * .4)); q.m.material.color.copy(GREY).lerp(q.col, ease(cl(s2 * 5 - k))); q.m.material.emissive.setScalar(q.snap * .8); });
    const st = PS.filter(x => x >= .999).length; const tint = st === 2 && pc; rim.color.lerp(tint ? pc : RIM[st], Math.min(1, dt * 3)); rim.intensity = 14 + s3 * 60 + pop * 120 + (tint ? 40 + pcP * 110 : 0); under.color.lerp(tint ? pc : RIM[4], Math.min(1, dt * 3)); under.intensity = s3 * 16 + (tint ? 9 + pcP * 14 : 0); pcP = Math.max(0, pcP - dt * 1.4);
    ring.material.opacity = .15 + s3 * .7 + (tint ? .5 : 0); ring.material.color.copy(rim.color); ring.scale.setScalar(1 + Math.sin(pop * Math.PI) * .25);
    orb.forEach(o => { const a = ease(cl(s3 * 5 - o.k)); o.m.scale.setScalar(a * (1 + Math.sin(o.p * Math.PI) * .45)); o.p = Math.max(0, o.p - dt * 1.6); const ang = t * .7 + o.k * Math.PI / 2; o.m.position.set(Math.cos(ang) * 1.25, 1.5 + Math.sin(t * 1.2 + o.k) * .25 + (o.k - 1.5) * .28, Math.sin(ang) * 1.25); o.m.rotation.set(0, Math.sin(t * .7 + o.k) * .55, Math.sin(t * .9 + o.k * 2) * .08); });
    pop = Math.max(0, pop - dt * 1.8);
    W.rotation.y = Math.sin(t * .45) * .55 + (end ? t * .6 : 0); W.position.y = Math.sin(t * 1.3) * .025; W.scale.setScalar(1 + Math.sin(pop * Math.PI) * .1);
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
