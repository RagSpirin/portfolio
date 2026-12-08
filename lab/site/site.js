import * as THREE from 'three';
const root = document.documentElement, rs = root.style, rail = document.getElementById('rail'), lights = document.getElementById('lights');
const cn = document.getElementById('cn'), ct = document.getElementById('ct'), stg = document.getElementById('stg');
const fin = document.getElementById('fin'), fv = document.getElementById('fv'), wallCv = document.getElementById('wall');
const nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;

// ── 재료 목록: 페이지의 항목 그대로 ──
const items = [], txt = el => (el ? el.textContent.trim() : '');
const art = (sel, sec) => document.querySelectorAll(sel).forEach(el => { const im = el.querySelector('img'); items.push({el, sec, name: txt(el.querySelector('h3')), sub: txt(el.querySelector('.ck')), src: im ? im.getAttribute('src') : '', at: () => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height * .3, 120); }}); });
art('#projects .ft, #projects .cd', 0); art('#skills .sk', 1); art('#career .cr', 2);
const shelf = (sh, sec) => { const bs = [...sh.querySelectorAll('.cv button')]; bs.forEach((b, j) => items.push({el: b, sec, name: b.getAttribute('aria-label'), src: b.querySelector('img').getAttribute('src'), at: () => sh.getBoundingClientRect().top + 40 + j * 16})); };
document.querySelectorAll('#play .shelf').forEach(s => shelf(s, 3)); document.querySelectorAll('#media .shelf').forEach(s => shelf(s, 4));
const N = items.length, CNT = [0, 0, 0, 0, 0]; items.forEach(it => CNT[it.sec]++); ct.textContent = N;
const START = CNT.map((_, i) => CNT.slice(0, i).reduce((a, b) => a + b, 0));
items.forEach((it, i) => { it.el.classList.add('it'); const s = document.createElement('i'); if (i && it.sec !== items[i - 1].sec) s.className = 'g'; rail.appendChild(s); it.slot = s; it.el.querySelectorAll('img').forEach(im => im.removeAttribute('loading')); });
// 표지 그림과 대표 색(조명용)
items.forEach(it => { if (!it.src) return; const im = new Image(); im.src = it.src; it.im = im; im.decode().then(() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let best = -1, col = [200, 120, 60]; for (let p = 0; p < d.length; p += 4) { const r = d[p], gg = d[p + 1], b = d[p + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sc = (mx - mn) * (mx > 70 ? 1 : .4); if (sc > best) { best = sc; col = [r, gg, b]; } } it.col = col; it.ready = true; }).catch(() => {}); });

// ── 사이트가 바뀌는 단계 ──
const STG = ['뼈대', '설계선', '입체', '연출', '색과 분위기', '완성'];
const GREY = [139, 138, 132], OR = [240, 86, 43], LP = [[7, 16], [93, 30], [5, 62], [95, 78], [10, 92], [90, 8], [3, 38], [97, 52], [14, 74], [86, 94], [8, 6], [92, 66], [4, 84], [96, 20]];
let K = 0, shown = [0, 0, 0, 0, 0];
function theme() {
  const k = CNT.map((n, s) => cl((K - START[s]) / n));
  rs.setProperty('--k1', k[0].toFixed(3)); rs.setProperty('--k2', k[1].toFixed(3)); rs.setProperty('--k3', k[2].toFixed(3)); rs.setProperty('--k4', k[3].toFixed(3));
  rs.setProperty('--nfill', `color-mix(in srgb, var(--ink) ${Math.round(k[0] * 100)}%, var(--bg))`);
  rs.setProperty('--p', (k[4] > 0 ? 1 : k[0] * .55).toFixed(3));
  const o = GREY.map((g, i) => Math.round(lerp(g, OR[i], ease(k[1])))); rs.setProperty('--or', `rgb(${o})`);
  root.classList.toggle('b1', k[0] >= .25); root.classList.toggle('juice', k[3] > 0); root.classList.toggle('dark', k[4] > 0); rs.setProperty('--dk', k[4] > 0 ? 1 : 0);
  let cur = k.findIndex(v => v < 1); if (cur < 0) cur = 5; stg.textContent = STG[cur]; cn.textContent = K;
}
function spark(el, n) { const r = el.getBoundingClientRect(); for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'spk'; document.body.appendChild(s); const x = r.left + Math.random() * Math.min(r.width, 260), y = r.top + 4, a = -Math.PI / 2 + (Math.random() - .5) * 1.6, d = 40 + Math.random() * 70; s.animate([{transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1}, {transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d + 30}px) rotate(160deg)`, opacity: 0}], {duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.3,1)'}).onfinish = () => s.remove(); } }
function make(i) { const it = items[i]; it.el.classList.add('made'); it.slot.classList.add('in'); if (it.src) it.slot.style.backgroundImage = `url("${it.src}")`;
  if (root.classList.contains('juice') && it.sec >= 3) spark(it.el, 5);
  if (it.sec === 4) { const j = i - START[4], l = document.createElement('i'), p = LP[j % LP.length]; l.style.left = p[0] + '%'; l.style.top = p[1] + '%'; const c = it.col || [220, 120, 60]; l.style.setProperty('--c', `rgb(${c})`); lights.appendChild(l); requestAnimationFrame(() => requestAnimationFrame(() => l.classList.add('on'))); } }
let target = 0, stepT = 0;
function step(ms) { requestAnimationFrame(step); if (K < target && ms - stepT > 85) { stepT = ms; make(K); K++; theme(); if (K === N) wall.ready(); } }
function frame() {
  const vh = innerHeight, line = vh * .72; let k = target; while (k < N && items[k].at() < line) k++; target = k;
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  const fr = fin.getBoundingClientRect(); if (fr.top < vh * .45) { fin.classList.add('in'); wall.go(); }
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});

// ── 완성: 재료 33개가 모여 한 장의 게임 화면 ──
const wall = (() => {
  let R = null; try { R = new THREE.WebGLRenderer({canvas: wallCv, antialias: true, alpha: true}); } catch (e) { root.classList.add('nogl'); }
  const o = {ready() {}, go() {}}; if (!R) { o.go = () => { fv.play().catch(() => {}); fin.classList.add('done'); }; return o; }
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 16 / 9, .1, 100), COLS = 11, ROWS = 3, TW = 16 / COLS, TH = 9 / ROWS, D = 4.5 / Math.tan(17.5 * Math.PI / 180);
  const stage = wallCv.parentElement, PADX = 1.24, PADY = 1.2; // 캔버스가 화면판보다 넓어 조각이 밖에서 날아든다
  function size() { const w = stage.clientWidth * PADX, h = stage.clientHeight * PADY; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = 2 * Math.atan(Math.tan(17.5 * Math.PI / 180) * PADY) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.position.set(0, 0, D); }
  const vt = new THREE.VideoTexture(fv); vt.colorSpace = THREE.SRGBColorSpace; const poster = new THREE.TextureLoader().load(fv.getAttribute('poster'), t => { t.colorSpace = THREE.SRGBColorSpace; });
  const backM = new THREE.MeshBasicMaterial({map: poster}); fv.addEventListener('playing', () => { backM.map = vt; backM.needsUpdate = true; });
  function face(it) { const c = document.createElement('canvas'), W = 256, H = Math.round(W * TH / TW); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = it.im ? '#16151a' : '#f0562b'; g.fillRect(0, 0, W, H);
    if (it.im && it.ready) { const ia = it.im.naturalWidth / it.im.naturalHeight, ta = W / H; let sw, sh; if (ia > ta) { sh = it.im.naturalHeight; sw = sh * ta; } else { sw = it.im.naturalWidth; sh = sw / ta; } g.drawImage(it.im, (it.im.naturalWidth - sw) / 2, (it.im.naturalHeight - sh) * .3, sw, sh, 0, 0, W, H); }
    g.fillStyle = 'rgba(12,11,15,.82)'; g.fillRect(0, H - 92, W, 92); g.fillStyle = '#f4f1ea'; g.font = '700 25px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif'; g.textBaseline = 'top';
    const words = (it.name || '').split(' '); let ln = '', y = H - 80, n = 0; for (const w of words) { const t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > W - 28 && ln) { g.fillText(ln, 14, y); y += 31; ln = w; if (++n >= 1) { } } else ln = t; } g.fillText(ln, 14, y);
    if (!it.im) { g.font = '800 30px "Pretendard Variable",Pretendard,sans-serif'; g.fillStyle = '#fff'; g.fillText(it.sub || '', 14, 20); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  const tiles = [], rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  let built = false;
  function build() { if (built) return; built = true; size();
    items.forEach((it, i) => { const c = i % COLS, r = Math.floor(i / COLS), g = new THREE.Group();
      const f = new THREE.Mesh(new THREE.PlaneGeometry(TW - .06, TH - .06), new THREE.MeshBasicMaterial({map: face(it)})); g.add(f);
      const bg = new THREE.PlaneGeometry(TW, TH), uv = bg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (c + uv.getX(k)) / COLS, (ROWS - 1 - r + uv.getY(k)) / ROWS);
      const b = new THREE.Mesh(bg, backM); b.rotation.y = Math.PI; b.position.z = -.01; g.add(b);
      const home = new THREE.Vector3(-8 + TW * (c + .5), 4.5 - TH * (r + .5), 0), a = rnd(i, 1) * Math.PI * 2, rad = 9 + rnd(i, 2) * 5;
      const from = new THREE.Vector3(Math.cos(a) * rad * 1.5, Math.sin(a) * rad * .8, -6 - rnd(i, 3) * 10);
      tiles.push({g, home, from, rot: new THREE.Vector3((rnd(i, 4) - .5) * 2.4, (rnd(i, 5) - .5) * 3, (rnd(i, 6) - .5) * 1.6), d: i * .045, fd: (c + r * 1.5) * .07}); g.position.copy(from); scene.add(g); }); }
  let t0 = 0, going = false, last = 0;
  function loop(ms) { requestAnimationFrame(loop); if (!built) return; const r = stage.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const t = ms / 1000; if (going && !t0) t0 = t; const e = going ? t - t0 : 0;
    tiles.forEach((o, i) => { const a = going ? ease(cl((e - o.d) / 1.1)) : 0, f = going ? ease(cl((e - 2.9 - o.fd) / .7)) : 0, idle = 1 - a;
      o.g.position.lerpVectors(o.from, o.home, a); o.g.position.y += Math.sin(t * .6 + i) * .25 * idle;
      o.g.rotation.set(o.rot.x * idle, o.rot.y * idle + Math.PI * f, o.rot.z * idle); o.g.position.z += Math.sin(f * Math.PI) * 1.2; });
    if (going && e > 2.9 && fv.paused) fv.play().catch(() => {}); if (going && e > 4.6) fin.classList.add('done');
    R.render(scene, cam); }
  o.ready = build; o.go = () => { build(); going = true; }; addEventListener('resize', () => { if (built) size(); }); requestAnimationFrame(loop); return o;
})();
addEventListener('resize', frame); theme(); frame(); requestAnimationFrame(step);
