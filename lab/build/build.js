(() => {
  const sp = document.getElementById('split'), fr = document.getElementById('fr'), ly = [...fr.querySelectorAll('.ly')], scan = document.getElementById('scan');
  const stepsEl = document.getElementById('steps'), steps = [...stepsEl.children], fin = document.getElementById('fin'), fv = fin.querySelector('video'), root = document.documentElement;
  const secs = ['projects', 'skills', 'career', 'play', 'media', 'fin'].map(id => document.getElementById(id)), nav = [...document.querySelectorAll('.nv a')];
  const cl = x => Math.min(1, Math.max(0, x)), A = [.2, .55], W = .12;
  let tick = false;
  function frame() {
    tick = false; const vh = innerHeight;
    const p = cl(scrollY / Math.max(1, sp.offsetHeight - vh));   // 나뉜 구역 전체에서의 진행
    let cur = 0, sx = -1;
    ly.forEach((el, i) => { const r = cl((p - A[i]) / W); el.style.clipPath = `inset(0 ${(1 - r) * 100}% 0 0)`; if (r > 0 && r < 1) sx = r; if (r >= .5) cur = i + 1; });
    const done = fin.getBoundingClientRect().top < vh * .55; if (done) cur = 3;
    scan.style.opacity = sx < 0 ? 0 : 1; if (sx >= 0) scan.style.left = `calc(${sx * 100}% - 1.5px)`;
    steps.forEach((s, i) => { s.classList.toggle('on', i <= cur); s.classList.toggle('cur', i === cur); });
    stepsEl.style.setProperty('--q', done ? 1 : cl(p / (A[1] + W)) * .667);
    root.style.setProperty('--p', cl(p * 1.1).toFixed(3)); document.body.classList.toggle('s1', cur >= 1);
    if (done) { fin.classList.add('in'); fv.play().catch(() => {}); } else fv.pause();
    let a = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, {passive: true});
  addEventListener('resize', frame); frame();
  const bl = [...document.querySelectorAll('.bld')];
  if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
})();
