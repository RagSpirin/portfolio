// lab/home 배경: 3D 공간에 게임과 영화를 떠올리게 하는 물체와 파티클이 은은하게 떠 있다. 구역이 하나 완성될 때마다 빛과 파티클 색이 바뀐다.
import * as T from 'three';
const cv = document.getElementById('bg');
if (cv) {
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 80); cam.position.set(0, 0, 9);
  scene.fog = new T.Fog(0x0b0c12, 9, 30);
  // 단계별 색: [빛 하나, 빛 둘, 파티클]
  const PAL = [[0x3d6bff, 0x8a5bff, 0x9fb6ff], [0x4fd2ff, 0x3d6bff, 0xbfe9ff], [0xa9b0c4, 0x6674ff, 0xd9dcea], [0x34d28c, 0x2aa7ff, 0xb6f5d6], [0xff9a3d, 0xff3d6a, 0xffd9a8]].map(p => p.map(c => new T.Color(c)));
  const amb = new T.AmbientLight(0xffffff, .22), la = new T.PointLight(0xffffff, 260, 60), lb = new T.PointLight(0xffffff, 220, 60); la.position.set(-9, 5, 2); lb.position.set(9, -4, 0); scene.add(amb, la, lb);
  const M = () => new T.MeshStandardMaterial({color: 0xd9dbe6, roughness: .55, metalness: .15});
  const box = (w, h, d) => new T.Mesh(new T.BoxGeometry(w, h, d), M()), cyl = (r, h, s = 28) => new T.Mesh(new T.CylinderGeometry(r, r, h, s), M());
  const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  // 물체: 십자 단추, 패드, 조이스틱, 주사위, 영화 릴, 슬레이트, 고리, 뿔, 책
  const mk = [
    () => { const g = new T.Group(); g.add(box(1.5, .5, .32), box(.5, 1.5, .32)); return g; },
    () => { const g = new T.Group(), b = new T.Mesh(new T.CapsuleGeometry(.48, 1.3, 8, 20), M()); b.rotation.z = Math.PI / 2; g.add(b, put(cyl(.17, .16), -.6, .1, .44), put(cyl(.17, .16), .6, .1, .44)); g.children.slice(1).forEach(c => c.rotation.x = Math.PI / 2); return g; },
    () => { const g = new T.Group(); g.add(cyl(.62, .22), put(cyl(.07, .85, 12), 0, .5, 0), put(new T.Mesh(new T.SphereGeometry(.24, 24, 16), M()), 0, 1, 0)); return g; },
    () => { const g = new T.Group(); g.add(box(1, 1, 1)); [[0, 0, .51], [.26, .26, .51], [-.26, -.26, .51]].forEach(p => g.add(put(new T.Mesh(new T.SphereGeometry(.09, 12, 8), new T.MeshStandardMaterial({color: 0x15161c})), ...p))); return g; },
    () => { const g = new T.Group(), a = cyl(.95, .1, 40), b = cyl(.95, .1, 40); a.position.y = .16; b.position.y = -.16; g.add(a, b, cyl(.3, .42)); g.rotation.x = Math.PI / 2; const w = new T.Group(); w.add(g); return w; },
    () => { const g = new T.Group(), t = box(1.6, .22, .08); t.position.set(-.05, .68, 0); t.rotation.z = .28; g.add(box(1.6, 1, .08), t); return g; },
    () => new T.Mesh(new T.TorusGeometry(.7, .2, 16, 40), M()),
    () => new T.Mesh(new T.ConeGeometry(.6, 1.2, 4), M()),
    () => { const g = new T.Group(); g.add(box(1.1, 1.5, .22), put(box(1.02, 1.42, .2), .05, 0, 0)); return g; },
  ];
  const objs = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const o = mk[i % mk.length](), side = i % 2 ? 1 : -1, x = side * (2.6 + rnd() * 8.5), y = (rnd() - .5) * 13, z = -2 - rnd() * 16; o.position.set(x, y, z); o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); const s = .7 + rnd() * .9; o.scale.setScalar(s);
    scene.add(o); objs.push({o, y, x, ph: rnd() * 6, sp: .12 + rnd() * .2, rx: (rnd() - .5) * .25, ry: (rnd() - .5) * .3}); }
  const N = 520, pg = new T.BufferGeometry(), pa = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pa[i * 3] = (rnd() - .5) * 34; pa[i * 3 + 1] = (rnd() - .5) * 22; pa[i * 3 + 2] = -18 + rnd() * 24; } pg.setAttribute('position', new T.BufferAttribute(pa, 3));
  const pm = new T.PointsMaterial({color: 0x9fb6ff, size: .07, transparent: true, opacity: .8, sizeAttenuation: true}), pts = new T.Points(pg, pm); scene.add(pts);
  const size = () => { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  let mx = 0, my = 0, sx = 0, sy = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, {passive: true});
  const cur = PAL[0].map(c => c.clone()); let last = 0, st = 0, kick = 0, pst = 0;
  const root = document.documentElement;
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
    st = Math.min(4, document.querySelectorAll('.main .sec.gone').length); if (st !== pst) { kick = 1; pst = st; root.dataset.st = st; }
    kick = Math.max(0, kick - dt * .9);
    cur.forEach((c, i) => c.lerp(PAL[st][i], Math.min(1, dt * 1.4))); la.color.copy(cur[0]); lb.color.copy(cur[1]); pm.color.copy(cur[2]);
    la.intensity = 260 + kick * 500; lb.intensity = 220 + kick * 400; pm.size = .07 + kick * .08;
    root.style.setProperty('--ga', '#' + cur[0].getHexString()); root.style.setProperty('--gb', '#' + cur[1].getHexString());
    sx += (mx - sx) * Math.min(1, dt * 2); sy += (my - sy) * Math.min(1, dt * 2);
    const sc = scrollY / innerHeight; cam.position.set(sx * 1.4, -sy * 1 - (sc % 40) * .0, 9); cam.lookAt(sx * .4, -sy * .3, 0);
    objs.forEach(b => { const yy = b.y + Math.sin(t * b.sp + b.ph) * .5 + sc * (.5 + b.sp * 2); b.o.position.y = ((yy + 8) % 16 + 16) % 16 - 8; b.o.position.x = b.x + Math.cos(t * b.sp * .7 + b.ph) * .3; b.o.rotation.x += b.rx * dt; b.o.rotation.y += b.ry * dt; });
    pts.rotation.y = t * .012 + sx * .1; pts.position.y = (sc * .6) % 3;
    R.render(scene, cam); }
  requestAnimationFrame(loop);
}
