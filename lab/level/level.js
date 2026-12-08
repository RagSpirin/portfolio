import * as THREE from 'three';
const lv = document.getElementById('lv'), cv = document.getElementById('gl'), cn = document.getElementById('cn'), ct = document.getElementById('ct'), clb = document.getElementById('cl');
const fin = document.getElementById('fin'), fv = fin.querySelector('video'), root = document.documentElement, nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const cl = x => Math.min(1, Math.max(0, x)), back = t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ── 재료 목록: 페이지에 있는 항목 그대로 ──
const items = [], txt = el => (el ? el.textContent.trim() : '');
const art = (sel, kind) => document.querySelectorAll(sel).forEach(el => { const im = el.querySelector('img'); items.push({el, kind, name: txt(el.querySelector('h3')), sub: txt(el.querySelector('.ck')), img: im ? im.currentSrc || im.src : '', at: () => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height * .3, 140); }}); });
art('#projects .ft, #projects .cd', 'screen'); art('#skills .sk', 'board'); art('#career .cr', 'flag');
const shelf = (sh, kind) => { const bs = [...sh.querySelectorAll('.cv button')]; bs.forEach((b, j) => items.push({el: b, kind, name: b.getAttribute('aria-label'), img: b.querySelector('img').getAttribute('src'), at: () => sh.getBoundingClientRect().top + 30 + j * 300 / bs.length})); };
document.querySelectorAll('#play .shelf').forEach(s => shelf(s, 'case')); [...document.querySelectorAll('#media .shelf')].forEach((s, i) => shelf(s, i ? 'book' : 'poster'));
const N = items.length; ct.textContent = N;

// ── 3D 레벨 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true}); } catch (e) {}
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 4.5, .1, 300); scene.background = new THREE.Color(0xd9d8d2); scene.fog = new THREE.Fog(0xd9d8d2, 26, 60);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8d86, 1.5)); const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(-5, 10, 8); scene.add(sun);
const STEP = 3.4, HS = [0, 0, .5, 1, .5, 0, -.4, 0, .5, .5, 1, 1.5, 1, .5, 0], topY = i => HS[((i % 15) + 15) % 15], INK = '#15161a';
const TONE = {screen: 0xc9c8c2, board: 0xbdbcb6, flag: 0xb2b1ab, 'case': 0xc9c8c2, poster: 0xbdbcb6, book: 0xb2b1ab};
const loader = new THREE.TextureLoader();
function label(s, w = 640, h = 150, bg = '#e9e8e3', fg = INK) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let fs = h * .46; g.font = `800 ${fs}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; while (g.measureText(s).width > w - 40 && fs > 18) { fs -= 2; g.font = `800 ${fs}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function pic(url, aspect) { const m = new THREE.MeshBasicMaterial({color: 0x9a9892}); if (url) loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const ia = t.image.width / t.image.height; if (ia > aspect) { t.repeat.x = aspect / ia; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = ia / aspect; t.offset.y = (1 - t.repeat.y) / 2; } m.map = t; m.color.set(0xffffff); m.needsUpdate = true; }); return m; }
const grey = c => new THREE.MeshStandardMaterial({color: c, roughness: .9}), dark = grey(0x2a2b30), white = grey(0xf1efe9);
const box = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
function build(it, i) {
  const g = new THREE.Group(), ty = topY(i), base = grey(TONE[it.kind]), H = 6;
  // 바닥 블록: 앞면에 항목 이름
  const front = new THREE.MeshBasicMaterial({map: label(it.name)}); const gb = box(3.2, H, 3, [base, base, base, base, base, base], 0, ty - H / 2, 0, g);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, .7), front); pl.position.set(0, ty - .5, 1.505); g.add(pl);
  const z = -.55;
  if (it.kind === 'screen') { box(.14, 1, .14, dark, -.9, ty + .5, z, g); box(.14, 1, .14, dark, .9, ty + .5, z, g); box(2.9, 1.72, .12, dark, 0, ty + 1.7, z, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.52), pic(it.img, 2.7 / 1.52)); p.position.set(0, ty + 1.7, z + .07); g.add(p); }
  else if (it.kind === 'board') { const e = new THREE.Group(); e.position.set(0, ty, z); e.rotation.x = -.22; g.add(e); box(.1, 2.3, .1, dark, -.8, 1.1, -.1, e); box(.1, 2.3, .1, dark, .8, 1.1, -.1, e); box(2.5, 1.5, .08, white, 0, 1.45, 0, e); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), pic(it.img, 2.3 / 1.3)); p.position.set(0, 1.45, .05); e.add(p); }
  else if (it.kind === 'flag') { box(.12, 2.9, .12, dark, -.9, ty + 1.45, z, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .8), new THREE.MeshBasicMaterial({map: label(it.sub || it.name, 380, 160, '#f0562b', '#fff'), side: THREE.DoubleSide})); p.position.set(.1, ty + 2.4, z); g.add(p); }
  else { const book = it.kind === 'book', w = 1.5, h = 2.2, d = book ? .42 : it.kind === 'case' ? .2 : .08; const o = new THREE.Group(); o.position.set(0, ty + h / 2 + (it.kind === 'poster' ? .5 : 0), z); o.rotation.y = book ? -.35 : it.kind === 'case' ? .18 : 0; g.add(o);
    const side = book ? white : dark; const b = box(w, h, d, [side, dark, side, side, pic(it.img, w / h), dark], 0, 0, 0, o); if (it.kind === 'poster') { box(.1, .5, .1, dark, -.5, -h / 2 - .25, 0, o); box(.1, .5, .1, dark, .5, -h / 2 - .25, 0, o); box(w + .16, h + .16, .04, dark, 0, 0, -.04, o); } }
  g.position.x = i * STEP; g.visible = false; scene.add(g); return g;
}
items.forEach(it => { it.a = 0; it.on = false; it.g = null; });
// 출발 발판과 캐릭터
{ const s = new THREE.Group(); box(3.2, 6, 3, grey(0xa9a8a2), 0, -3, 0, s); s.position.x = -STEP; scene.add(s); }
const player = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .8, 6, 14), new THREE.MeshStandardMaterial({color: 0xf0562b, roughness: .55})); scene.add(player);
let K = 0, px = -1, camX = -1, last = 0, runT = 0;
const hAt = x => { const f = Math.floor(x), u = x - f, a = f < 0 ? 0 : topY(f), b = f + 1 < 0 ? 0 : topY(f + 1), s = cl((u - .35) / .3); return a + (b - a) * s; };
function size() { if (!R) return; const w = lv.clientWidth, h = lv.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function loop(ms) { requestAnimationFrame(loop); if (!R || document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
  items.forEach((it, i) => { const tg = it.on ? 1 : 0; if (it.a !== tg) { if (tg && !it.g) it.g = build(it, i); it.a = cl(it.a + (tg ? dt / .5 : -dt / .2)); } if (it.g) { it.g.visible = it.a > 0; it.g.position.y = (1 - back(it.a)) * 7; } });
  const done = K === N; let tx = K - 1; if (done) { runT += dt; tx = (runT * 2.4) % (N + 1) - 1; if (tx > N - 1) tx = N - 1; px = Math.abs(tx - px) > 3 && runT > 1 ? tx : px + (tx - px) * Math.min(1, dt * 8); } else { runT = 0; px += (tx - px) * Math.min(1, dt * 5); }
  const moving = Math.abs(tx - px) > .02; player.position.set(px * STEP, hAt(px) + .78 + (moving ? Math.abs(Math.sin(t * 11)) * .28 : Math.sin(t * 3) * .03), .85); player.rotation.z = moving ? -.18 * Math.sign(tx - px) : 0;
  const view = 2 * 13.5 * Math.tan(15 * Math.PI / 180) * cam.aspect, lead = view * .2; camX += ((px * STEP - lead * (done ? 0 : 1) - camX)) * Math.min(1, dt * 4);
  cam.position.set(camX - 2.2, 4.3, 13.5); cam.lookAt(camX, 1.5, 0); R.render(scene, cam); }

// ── 스크롤: 항목이 기준선을 지나는 순간 블록이 놓인다 ──
function frame() {
  const vh = innerHeight, lb = lv.getBoundingClientRect().bottom, line = lb + (vh - lb) * .62;
  let k = 0; while (k < N && items[k].at() < line) k++;
  if (k !== K) { items.forEach((it, i) => { const on = i < k; if (on && !it.on) { it.el.classList.remove('used'); void it.el.offsetWidth; it.el.classList.add('used'); } it.on = on; }); K = k; cn.textContent = K; clb.textContent = K === 0 ? '읽고 지나가는 항목이 하나씩 블록이 되어 이 레벨에 놓입니다' : K === N ? N + '개의 재료로 만든 레벨을 달리는 중' : '방금 놓인 블록: ' + items[K - 1].name; }
  const fd = fin.getBoundingClientRect().top < vh * .55; if (fd) { fin.classList.add('in'); fv.play().catch(() => {}); } else fv.pause();
  root.style.setProperty('--p', cl(scrollY / Math.max(1, fin.offsetTop - vh)).toFixed(3));
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .6) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); size(); (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(frame); frame(); requestAnimationFrame(loop);
const bl = [...document.querySelectorAll('.bld')];
if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
