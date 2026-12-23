// lab/home: 빛 알갱이 흐름. 읽은 항목이나 사라지는 구역에서 빛이 흘러나와 곡선을 그리며 캐릭터로 들어간다(되돌릴 때는 반대로).
(() => {
  // Only the legacy character view needs the particle canvas.
  if (document.documentElement.classList.contains('orbit')) return;
  const cv = document.createElement('canvas'); cv.className = 'pfxc'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const x = cv.getContext('2d'), P = []; let W = 0, H = 0, dpr = 1, run = false, idle = 0;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }; addEventListener('resize', size); size();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, R = () => Math.random();
  // r: 시작 영역(사각형), to: 도착점 [x, y], col: 색, n: 개수, back: 거꾸로(도착점에서 영역으로 퍼짐), spread: 출발 시간 폭(ms)
  function flow(r, to, col, n, back, spread = 500, jit = 1) { const now = performance.now();
    for (let i = 0; i < n; i++) { const s = [r.left + R() * r.width, r.top + R() * r.height], e = [to[0] + (R() - .5) * 36 * jit, to[1] + (R() - .5) * 90 * jit], a = back ? e : s, b = back ? s : e;
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, bend = (R() - .35) * L * .5;
      P.push({a, b, c: [(a[0] + b[0]) / 2 - dy / L * bend, (a[1] + b[1]) / 2 + dx / L * bend - 40 - R() * 80], t0: now + R() * spread, d: 1000 + R() * 700, col, s: .8 + R() * 2, px: 0, py: 0, on: false}); }
    if (!run) { run = true; requestAnimationFrame(tick); } }
  function tick(now) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i], u = (now - p.t0) / p.d; if (u < 0) continue; if (u >= 1) { P.splice(i, 1); continue; }
      const k = ease(u), q = 1 - k, X = q * q * p.a[0] + 2 * q * k * p.c[0] + k * k * p.b[0], Y = q * q * p.a[1] + 2 * q * k * p.c[1] + k * k * p.b[1], f = Math.min(1, u * 5) * Math.min(1, (1 - u) * 4);
      if (p.on) { x.globalAlpha = .85 * f; x.strokeStyle = p.col; x.lineWidth = p.s; x.beginPath(); x.moveTo(p.px, p.py); x.lineTo(X, Y); x.stroke(); x.globalAlpha = .9 * f; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, p.s * .55, 0, 6.3); x.fill(); }
      p.px = X; p.py = Y; p.on = true; }
    if (P.length) { idle = 0; requestAnimationFrame(tick); } else if (idle++ < 40) requestAnimationFrame(tick); else { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); run = false; idle = 0; } }
  window.pfx = {flow};
})();
