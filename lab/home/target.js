// lab/home 비교판: 빛이 흘러가 모이는 대상 세 가지. 주소 끝 ?t=a 스킬 트리 별자리, ?t=b 게임 한 장(케이스와 디스크), ?t=d 빛의 코어
import * as T from 'three';
const mode = (new URLSearchParams(location.search).get('t') || 'b').toLowerCase(), cv = document.getElementById('cc');
if (cv && 'abd'.includes(mode) && mode) {
  const RC = document.documentElement.classList, SID = ['skills', 'career', 'play', 'media'], SEC = SID.map(i => document.getElementById(i));
  const COL = ['#6f9bff', '#4fd2ff', '#34d28c', '#ff9a3d'], cl = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
  // 항목 하나하나의 상태: 읽히면 빛이 도착할 즈음(1.1초 뒤) 켜진다. 구역이 사라지면 빛이 다 들어온 뒤(1.35초) 완성으로 친다
  const IT = []; let armed = false; setTimeout(() => armed = true, 900);
  const build = () => { if (IT.length) return; SEC.forEach((s, si) => [...s.querySelectorAll('.it')].forEach((el, k) => { const h = el.querySelector('h3'), im = el.querySelector('img'); IT.push({el, s: si, k, name: h ? h.textContent.trim() : el.getAttribute('aria-label') || '', src: im ? im.getAttribute('src') : '', on: 0, at: 0, v: 0}); })); };
  const G = [0, 0, 0, 0].map(() => ({on: 0, at: 0, v: 0})); let hit = 0, mk = 0, last = 0, lastLit = null, litAt = 0;
  addEventListener('pf:hit', () => { hit = 1; }); addEventListener('pf:make', () => { mk = 1; });
  function read(now) { build(); IT.forEach(o => { const on = SEC[o.s].classList.contains('gone') ? 1 : 0; if (on !== o.on) { o.on = on; o.at = on && armed ? now + 1250 + o.k * 90 : 0; } });
    SEC.forEach((s, i) => { const on = s.classList.contains('gone') ? 1 : 0; if (on !== G[i].on) { G[i].on = on; G[i].at = on && armed ? now + 1350 : 0; if (on && armed) setTimeout(() => dispatchEvent(new Event('pf:evo')), 1350); } }); }
  function step(now, dt) { IT.forEach(o => { const tg = o.on && now >= o.at ? 1 : 0; if (tg && o.v < .02 && armed) { lastLit = o; litAt = now; } o.v += (tg - o.v) * Math.min(1, dt * 4); if (Math.abs(tg - o.v) < .004) o.v = tg; });
    G.forEach(g => { const tg = g.on && now >= g.at ? 1 : 0; g.v += (tg - g.v) * Math.min(1, dt * 1.6); if (Math.abs(tg - g.v) < .003) g.v = tg; }); hit = Math.max(0, hit - dt * 1.5); mk = Math.max(0, mk - dt * 1.2); }
  const isEnd = () => RC.contains('end') && G[3].v > .98, dpr = Math.min(devicePixelRatio || 1, 2);
  const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };

  // ---------- A: 스킬 트리 별자리 ----------
  if (mode === 'a') {
    const x = cv.getContext('2d'); let W = 0, H = 0, m = 0; build();
    const n = IT.length, CY = [.86, .66, .45, .2];
    // 읽는 동안의 자리: 구역마다 한 무리, 아래에서 위로 자라는 나무
    const tree = IT.map(o => { const cnt = IT.filter(q => q.s === o.s).length, per = cnt > 7 ? 7 : cnt, r = Math.floor(o.k / per), c = o.k % per, rowN = Math.min(per, cnt - r * per), u = rowN > 1 ? c / (rowN - 1) - .5 : 0; return [.5 + u * .74 + (r % 2 ? .04 : 0), CY[o.s] - r * .085 + Math.cos(u * 3.14) * -.045 + ((o.k * 7) % 3 - 1) * .012]; });
    // 끝의 자리: 게임 패드 모양 별자리(바깥선 23개, 안쪽 십자와 단추 6개)
    const OUT = 23, pad = IT.map((o, g) => { if (g < OUT) { const a = g / OUT * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), grip = Math.max(0, Math.abs(c) - .42) / .58; let y = s * .2; if (s > 0) y = s * (.2 + grip * .5); return [.5 + c * .44, .44 + y]; }
      return [[.3, .43], [.3, .53], [.25, .48], [.7, .43], [.75, .48], [.7, .53]][g - OUT] || [.5, .47]; });
    const size = () => { const a = cv.clientWidth, b = cv.clientHeight; if (a !== W || b !== H) { W = a; H = b; cv.width = a * dpr; cv.height = b * dpr; } return a && b; };
    const star = (px, py, r, col, a) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.3); x.fill(); };
    const loop = ms => { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; read(ms); step(ms, dt); if (!size()) return;
      m += ((isEnd() ? 1 : 0) - m) * Math.min(1, dt * 2.4); const e = ease(cl(m)), big = Math.min(W / 250, 1.8);
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      const P = IT.map((o, g) => { const a = tree[g], b = pad[g], sw = Math.sin(t * .6 + g) * .006; const ty = a[1] * H, py = H * .47 + (b[1] - .47) * W * 1.05; return [(a[0] + (b[0] - a[0]) * e + sw) * W, ty + (py - ty) * e + Math.cos(t * .5 + g * 1.7) * 2]; });
      const line = (i, j, a, col, w) => { if (a < .01) return; x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(P[i][0], P[i][1]); x.lineTo(P[j][0], P[j][1]); x.stroke(); };
      for (let g = 0; g < n - 1; g++) { const A = IT[g], B = IT[g + 1], same = A.s === B.s, a = same ? Math.min(A.v, B.v) * (.35 + .5 * G[A.s].v) : G[A.s].v * B.v * .6; line(g, g + 1, a * (g >= OUT - 1 ? 1 - e : 1), COL[A.s], 1 + G[A.s].v * .8 + e * .6); }
      line(OUT - 1, 0, e * IT[0].v * .85, COL[3], 1.8); [[23, 24], [26, 27], [27, 28]].forEach(([i, j]) => { if (P[j]) line(i, j, e * .5, '#ffffff', 1); });
      IT.forEach((o, g) => { const [px, py] = P[g], tw = .8 + Math.sin(t * 2.2 + g * 2.1) * .2, done = G[o.s].v; x.globalAlpha = .28; x.strokeStyle = '#aab4d8'; x.lineWidth = 1; x.beginPath(); x.arc(px, py, 2.6, 0, 6.3); x.stroke();
        if (o.v > .01) { const pulse = lastLit === o ? Math.max(0, 1 - (ms - litAt) / 900) : 0; star(px, py, (11 + done * 5 + pulse * 22 + e * 4) * big * o.v, COL[o.s], .75 * tw * o.v); star(px, py, (3.2 + pulse * 3) * o.v, '#ffffff', o.v); } });
      // 방금 켜진 별의 이름
      if (lastLit && e < .5) { const a = cl(1 - (ms - litAt - 1700) / 700) * cl((ms - litAt) / 250); if (a > 0) { const g = IT.indexOf(lastLit), [px, py] = P[g]; x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.font = '700 11.5px Pretendard, sans-serif'; const tx = lastLit.name.length > 16 ? lastLit.name.slice(0, 15) + '…' : lastLit.name, tw = x.measureText(tx).width, lx = Math.min(W - tw - 6, Math.max(6, px - tw / 2)); x.fillStyle = 'rgba(11,12,18,.78)'; x.fillRect(lx - 5, py - 27, tw + 10, 18); x.fillStyle = '#fff'; x.fillText(tx, lx, py - 14); } }
      x.globalAlpha = 1; };
    requestAnimationFrame(loop);
  } else {
    // ---------- 공통(3D) ----------
    const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(dpr); const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100); let w = 0, h = 0;
    const size = (fw, fh) => { const a = cv.clientWidth, b = cv.clientHeight; if (!a || !b) return false; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); const tv = Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 0, Math.max(fw / 2 / (tv * cam.aspect), fh / 2 / tv)); cam.lookAt(0, 0, 0); } return true; };
    const GT = glowTex(), glow = (col, s) => { const sp = new T.Sprite(new T.SpriteMaterial({map: GT, color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false})); sp.scale.setScalar(s); return sp; };
    scene.add(new T.HemisphereLight(0xffffff, 0x20243a, 1.0)); const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(2, 4, 5); scene.add(key); const pl = new T.PointLight(0x6f9bff, 0, 20); pl.position.set(0, 0, 2.5); scene.add(pl);
    if (mode === 'b') {
      // ---------- B: 게임 한 장. 표지의 빈칸이 읽은 것들로 채워지고, 구역이 끝날 때마다 디스크가 올라온다 ----------
      build(); const cw = 512, ch = 720, cc = document.createElement('canvas'); cc.width = cw; cc.height = ch; const x = cc.getContext('2d'), tex = new T.CanvasTexture(cc); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      IT.forEach(o => { if (o.src) { o.img = new Image(); o.img.src = o.src; } });
      const ROW = [{y: 118, h: 78, per: 5}, {y: 248, h: 64, per: 4}, {y: 362, h: 118, per: 6}, {y: 520, h: 84, per: 7}], H2 = SID.map(i => document.querySelector('#' + i + ' h2').textContent.trim()), name = document.querySelector('.hero h1').textContent.trim();
      const draw = end => { const g = x.createLinearGradient(0, 0, cw, ch); g.addColorStop(0, '#141829'); g.addColorStop(1, '#0b0c12'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, cw, ch);
        x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = '800 64px Pretendard, sans-serif'; x.globalAlpha = .25 + .75 * end; x.fillText(end > .5 ? name : '? ? ?', 30, 78);
        ROW.forEach((r, s) => { const its = IT.filter(o => o.s === s), gap = 8, bw = (cw - 60 - gap * (r.per - 1)) / r.per; x.globalAlpha = .5 + .5 * G[s].v; x.fillStyle = COL[s]; x.font = '700 17px Pretendard, sans-serif'; x.fillText(H2[s], 30, r.y - 10); x.fillRect(30, r.y - 4, (cw - 60) * G[s].v, 2);
          its.forEach((o, k) => { const bx = 30 + (k % r.per) * (bw + gap), by = r.y + Math.floor(k / r.per) * (r.h + gap); x.globalAlpha = .3; x.strokeStyle = '#8f98bd'; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.strokeRect(bx + 1, by + 1, bw - 2, r.h - 2); x.setLineDash([]);
            if (o.v > .01) { x.globalAlpha = o.v; if (o.img && o.img.complete && o.img.naturalWidth) { const iw = o.img.naturalWidth, ih = o.img.naturalHeight, sc = s === 1 ? Math.min(bw * .7 / iw, r.h * .7 / ih) : Math.max(bw / iw, r.h / ih), dw = iw * sc, dh = ih * sc; if (s === 1) { x.fillStyle = '#fff'; x.fillRect(bx, by, bw, r.h); } x.save(); x.beginPath(); x.rect(bx, by, bw, r.h); x.clip(); x.drawImage(o.img, bx + (bw - dw) / 2, by + (bh0(r) - dh) / 2, dw, dh); x.restore(); }
              else { x.fillStyle = COL[s]; x.fillRect(bx, by, bw, r.h); x.fillStyle = '#0b0c12'; x.font = '800 15px Pretendard, sans-serif'; x.fillText(o.name.slice(0, 6), bx + 8, by + r.h / 2 + 5); }
              x.globalAlpha = o.v * (lastLit === o ? Math.max(0, 1 - (performance.now() - litAt) / 900) : 0); x.fillStyle = '#fff'; x.fillRect(bx, by, bw, r.h); } }); });
        tex.needsUpdate = true; };
      const bh0 = r => r.h;
      const box = new T.Group(); scene.add(box); const CW = 1.5, CH = CW * ch / cw;
      const body = new T.Mesh(new T.BoxGeometry(CW + .08, CH + .08, .16), new T.MeshStandardMaterial({color: 0x1c2030, roughness: .35, metalness: .3})); body.position.z = -.085;
      const face = new T.Mesh(new T.PlaneGeometry(CW, CH), new T.MeshStandardMaterial({map: tex, roughness: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .45}));
      const sheen = new T.Mesh(new T.PlaneGeometry(CW, CH), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending})); sheen.position.z = .002; box.add(body, face, sheen);
      const disc = new T.Group(), dm = new T.Mesh(new T.RingGeometry(.14, .66, 64), new T.MeshStandardMaterial({color: 0xdfe6ff, roughness: .15, metalness: .95, side: T.DoubleSide})), dl = new T.Mesh(new T.RingGeometry(.14, .3, 48), new T.MeshBasicMaterial({color: 0x6f9bff, side: T.DoubleSide})); dl.position.z = .002;
      const arcs = COL.map((c, i) => { const a = new T.Mesh(new T.RingGeometry(.34, .62, 32, 1, i * Math.PI / 2 + .06, Math.PI / 2 - .12), new T.MeshBasicMaterial({color: c, transparent: true, opacity: 0, side: T.DoubleSide})); a.position.z = .003; return a; });
      disc.add(dm, dl, ...arcs); disc.position.z = -.1; scene.add(disc); const dg = glow(0x6f9bff, 0); dg.position.z = -.3; scene.add(dg);
      let spin = 0, e = 0;
      const loop = ms => { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; read(ms); step(ms, dt); if (!size(2.3, 4.3)) return;
        e += ((isEnd() ? 1 : 0) - e) * Math.min(1, dt * 1.5); draw(e); const gs = G.reduce((a, g) => a + ease(g.v), 0), up = Math.sin(mk * Math.PI);
        box.position.y = -.55 + Math.sin(t * 1.1) * .03; box.rotation.y = Math.sin(t * .5) * .38 - .12; box.rotation.x = Math.sin(t * .37) * .06; box.scale.setScalar(1 + hit * .035); sheen.material.opacity = hit * .16;
        disc.position.y = box.position.y + CH / 2 - .5 + gs * .29 + up * .2; disc.position.x = Math.sin(t * .5) * -.05; spin += dt * (.3 + gs * .5 + up * 9 + e * 1.2); disc.rotation.z = spin; disc.rotation.y = box.rotation.y * .6; disc.scale.setScalar(.2 + .8 * cl(gs * 2 + IT.filter(o => o.v > .5).length / 6));
        arcs.forEach((a, i) => a.material.opacity = G[i].v * .9); dg.position.copy(disc.position); dg.position.z = -.3; dg.scale.setScalar(gs * .9 + up * 2.5 + e); dg.material.color.set(COL[Math.max(0, Math.min(3, Math.ceil(gs) - 1))]); pl.intensity = 6 + hit * 20 + up * 40;
        R.render(scene, cam); };
      requestAnimationFrame(loop);
    } else {
      // ---------- D: 빛의 코어. 읽은 항목은 주위를 도는 빛 하나가 되고, 구역이 끝나면 껍질 한 겹이 된다 ----------
      build(); const W = new T.Group(); scene.add(W);
      const core = new T.Mesh(new T.IcosahedronGeometry(.42, 1), new T.MeshStandardMaterial({color: 0x1a2040, emissive: 0x6f9bff, emissiveIntensity: .6, roughness: .3, flatShading: true})), cg = glow(0x6f9bff, 1.6); W.add(core, cg);
      const shells = COL.map((c, i) => { const m = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(.62 + i * .17, i < 2 ? 1 : 2)), new T.LineBasicMaterial({color: c, transparent: true, opacity: 0, blending: T.AdditiveBlending})); m.rotation.set(i * 1.1, i * .7, 0); W.add(m); return m; });
      const motes = IT.map((o, g) => { const sp = glow(COL[o.s], 0), cnt = IT.filter(q => q.s === o.s).length; W.add(sp); return {sp, o, a: o.k / cnt * Math.PI * 2, r: .78 + o.s * .17, tilt: o.s * .9 + .4, sp2: .5 + o.s * .12}; });
      const cur = new T.Color(COL[0]), tgt = new T.Color(); let e = 0;
      const loop = ms => { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; read(ms); step(ms, dt); if (!size(3.1, 3.6)) return;
        e += ((isEnd() ? 1 : 0) - e) * Math.min(1, dt * 1.5); const gs = G.reduce((a, g) => a + ease(g.v), 0), up = Math.sin(mk * Math.PI), lit = IT.reduce((a, o) => a + o.v, 0) / IT.length, st = Math.min(3, G.filter(g => g.v > .5).length);
        tgt.set(COL[st]); cur.lerp(tgt, Math.min(1, dt * 2)); core.material.emissive.copy(cur); core.material.emissiveIntensity = .5 + lit * 1.4 + hit * 1.2 + up * 2; core.scale.setScalar(.7 + lit * .5 + gs * .08 + hit * .1 + up * .25 + Math.sin(t * 2) * .02); core.rotation.set(t * .3, t * .45, 0);
        cg.material.color.copy(cur); cg.scale.setScalar(1.2 + lit * 2.2 + hit * .8 + up * 2 + e * .8); cg.material.opacity = .5 + lit * .4;
        shells.forEach((m, i) => { const v = ease(G[i].v); m.material.opacity = v * (.55 + .25 * Math.sin(t * 1.5 + i)); m.scale.setScalar(.6 + .4 * v + up * .15); m.rotation.y += dt * (.25 + i * .1) * (i % 2 ? -1 : 1); m.rotation.x += dt * .12; });
        motes.forEach(q => { const done = ease(G[q.o.s].v), a = q.a + t * q.sp2 * (1 + done), r = q.r * (1 - done * .12) + Math.sin(t * 1.3 + q.a * 3) * .04, cx = Math.cos(a) * r, cz = Math.sin(a) * r, ct = Math.cos(q.tilt), stl = Math.sin(q.tilt); q.sp.position.set(cx, cz * stl, cz * ct);
          const pulse = lastLit === q.o ? Math.max(0, 1 - (ms - litAt) / 900) : 0; q.sp.scale.setScalar(q.o.v * (.2 + pulse * .45 - done * .06)); });
        W.rotation.y = t * .12; W.rotation.z = Math.sin(t * .3) * .12; pl.color.copy(cur); pl.intensity = 4 + hit * 10;
        R.render(scene, cam); };
      requestAnimationFrame(loop);
    }
  }
}
