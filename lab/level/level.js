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

// ── 겉모습 세 가지 ──
const LK = {day: {bg: 0xdfe8fb, top: 0xffffff, side: {screen: 0x2747f5, board: 0xffc531, flag: 0xff6a4d, 'case': 0x24b36b, poster: 0x8a5cf6, book: 0x16b7d9}, lbg: '#ffffff', lfg: '#0f1115', frame: 0x0f1115, paper: 0xffffff, player: 0xffc531, hemi: 1.15, sun: 1.6, shadow: true, start: 0xffffff, flagbg: '#0f1115'},
  night: {bg: 0x09090c, top: 0x2b2c33, side: {screen: 0x1b1c21, board: 0x1b1c21, flag: 0x1b1c21, 'case': 0x1b1c21, poster: 0x1b1c21, book: 0x1b1c21}, lbg: '#131419', lfg: '#f3f1ec', frame: 0x0a0a0c, paper: 0xe9e4d8, player: 0xf3f1ec, hemi: .28, sun: .12, shadow: true, spot: true, start: 0x2b2c33, flagbg: '#ffb040', flagfg: '#111'},
  blue: {bg: 0x1c3ecf, top: 0x2449e6, side: {screen: 0x1c3ecf, board: 0x1c3ecf, flag: 0x1c3ecf, 'case': 0x1c3ecf, poster: 0x1c3ecf, book: 0x1c3ecf}, lbg: '#1c3ecf', lfg: '#ffffff', frame: 0xffffff, paper: 0xffffff, player: 0xffd84a, hemi: 1.6, sun: .5, edges: true, start: 0x2449e6, flagbg: '#ffd84a', flagfg: '#10257e'}};
const L = LK[document.documentElement.dataset.look] || LK.day;
// ── 3D 레벨 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true}); } catch (e) {}
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 4.5, .1, 300); scene.background = new THREE.Color(L.bg); scene.fog = new THREE.Fog(L.bg, 26, 60); if (R && L.shadow) { R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; }
scene.add(new THREE.HemisphereLight(0xffffff, L.spot ? 0x202028 : 0xb9c2d6, L.hemi)); const sun = new THREE.DirectionalLight(0xffffff, L.sun); scene.add(sun, sun.target);
if (L.shadow) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 14; sc.bottom = -10; sc.near = 1; sc.far = 60; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; }
const spot = L.spot ? new THREE.SpotLight(0xffc27a, 520, 40, .62, .55, 1.3) : null; if (spot) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0006; scene.add(spot, spot.target); }
const STEP = 3.4, HS = [0, 0, .5, 1, .5, 0, -.4, 0, .5, .5, 1, 1.5, 1, .5, 0], topY = i => HS[((i % 15) + 15) % 15], INK = '#15161a';
const TONE = L.side;
const loader = new THREE.TextureLoader();
function label(s, w = 640, h = 150, bg = L.lbg, fg = L.lfg) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let fs = h * .46; g.font = `800 ${fs}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; while (g.measureText(s).width > w - 40 && fs > 18) { fs -= 2; g.font = `800 ${fs}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function pic(url, aspect) { const m = new THREE.MeshBasicMaterial({color: 0x9a9892}); if (url) loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const ia = t.image.width / t.image.height; if (ia > aspect) { t.repeat.x = aspect / ia; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = ia / aspect; t.offset.y = (1 - t.repeat.y) / 2; } m.map = t; m.color.set(0xffffff); m.needsUpdate = true; }); return m; }
const grey = c => new THREE.MeshStandardMaterial({color: c, roughness: .85}), dark = grey(L.frame), white = grey(L.paper), topM = grey(L.top);
const edge = new THREE.LineBasicMaterial({color: 0xffffff});
const box = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !!L.shadow; p.add(o); if (L.edges) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), edge)); return o; };
function build(it, i) {
  const g = new THREE.Group(), ty = topY(i), base = grey(TONE[it.kind]), H = 6;
  // 바닥 블록: 앞면에 항목 이름
  const front = new THREE.MeshBasicMaterial({map: label(it.name)}); const gb = box(3.2, H, 3, [base, base, topM, base, base, base], 0, ty - H / 2, 0, g);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, .7), front); pl.position.set(0, ty - .5, 1.505); g.add(pl);
  const z = -.55;
  if (it.kind === 'screen') { box(.14, 1, .14, dark, -.9, ty + .5, z, g); box(.14, 1, .14, dark, .9, ty + .5, z, g); box(2.9, 1.72, .12, dark, 0, ty + 1.7, z, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.52), pic(it.img, 2.7 / 1.52)); p.position.set(0, ty + 1.7, z + .07); g.add(p); }
  else if (it.kind === 'board') { const e = new THREE.Group(); e.position.set(0, ty, z); e.rotation.x = -.22; g.add(e); box(.1, 2.3, .1, dark, -.8, 1.1, -.1, e); box(.1, 2.3, .1, dark, .8, 1.1, -.1, e); box(2.5, 1.5, .08, white, 0, 1.45, 0, e); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), pic(it.img, 2.3 / 1.3)); p.position.set(0, 1.45, .05); e.add(p); }
  else if (it.kind === 'flag') { box(.12, 2.9, .12, dark, -.9, ty + 1.45, z, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .8), new THREE.MeshBasicMaterial({map: label(it.sub || it.name, 380, 160, L.flagbg, L.flagfg || '#fff'), side: THREE.DoubleSide})); p.position.set(.1, ty + 2.4, z); g.add(p); }
  else { const book = it.kind === 'book', w = 1.5, h = 2.2, d = book ? .42 : it.kind === 'case' ? .2 : .08; const o = new THREE.Group(); o.position.set(0, ty + h / 2 + (it.kind === 'poster' ? .5 : 0), z); o.rotation.y = book ? -.35 : it.kind === 'case' ? .18 : 0; g.add(o);
    const side = book ? white : dark; const b = box(w, h, d, [side, dark, side, side, pic(it.img, w / h), dark], 0, 0, 0, o); if (it.kind === 'poster') { box(.1, .5, .1, dark, -.5, -h / 2 - .25, 0, o); box(.1, .5, .1, dark, .5, -h / 2 - .25, 0, o); box(w + .16, h + .16, .04, dark, 0, 0, -.04, o); } }
  g.position.x = i * STEP; g.visible = false; scene.add(g); return g;
}
items.forEach(it => { it.a = 0; it.on = false; it.g = null; });
// 출발 발판과 캐릭터
{ const s = new THREE.Group(); box(3.2, 6, 3, grey(L.start), 0, -3, 0, s); s.position.x = -STEP; scene.add(s); }
const player = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .8, 6, 14), new THREE.MeshStandardMaterial({color: L.player, roughness: .5, emissive: L.spot ? 0x555555 : 0})); player.castShadow = !!L.shadow; scene.add(player);
let K = 0, px = -1, camX = -1, last = 0, runT = 0;
const hAt = x => { const f = Math.floor(x), u = x - f, a = f < 0 ? 0 : topY(f), b = f + 1 < 0 ? 0 : topY(f + 1), s = cl((u - .35) / .3); return a + (b - a) * s; };
function size() { if (!R) return; const w = lv.clientWidth, h = lv.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function loop(ms) { requestAnimationFrame(loop); if (!R || document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
  items.forEach((it, i) => { const tg = it.on ? 1 : 0; if (it.a !== tg) { if (tg && !it.g) it.g = build(it, i); it.a = cl(it.a + (tg ? dt / .5 : -dt / .2)); } if (it.g) { it.g.visible = it.a > 0; it.g.position.y = (1 - back(it.a)) * 7; } });
  const done = K === N; let tx = K - 1; if (done) { runT += dt; tx = (runT * 2.4) % (N + 1) - 1; if (tx > N - 1) tx = N - 1; px = Math.abs(tx - px) > 3 && runT > 1 ? tx : px + (tx - px) * Math.min(1, dt * 8); } else { runT = 0; px += (tx - px) * Math.min(1, dt * 5); }
  const moving = Math.abs(tx - px) > .02; player.position.set(px * STEP, hAt(px) + .78 + (moving ? Math.abs(Math.sin(t * 11)) * .28 : Math.sin(t * 3) * .03), .85); player.rotation.z = moving ? -.18 * Math.sign(tx - px) : 0;
  const view = 2 * 13.5 * Math.tan(15 * Math.PI / 180) * cam.aspect, lead = view * .2; camX += ((px * STEP - lead * (done ? 0 : 1) - camX)) * Math.min(1, dt * 4);
  cam.position.set(camX - 2.2, 4.3, 13.5); cam.lookAt(camX, 1.5, 0);
  sun.position.set(camX - 7, 13, 9); sun.target.position.set(camX, 0, 0); if (spot) { spot.position.set(player.position.x - 1.5, 11, 6); spot.target.position.set(player.position.x - 2.5, 1, -.3); }
  R.render(scene, cam); }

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
