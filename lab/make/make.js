(() => {
  const trk = document.getElementById('trk'), fr = document.getElementById('fr'), ly = [...fr.querySelectorAll('.ly')], scan = document.getElementById('scan');
  const steps = [...document.querySelectorAll('#steps li')], caps = [...document.querySelectorAll('#caps p')], vid = fr.querySelector('video'), root = document.documentElement;
  const cl = x => Math.min(1, Math.max(0, x)), A = [.06, .38, .7], W = .22;
  let tick = false;
  function frame() {
    tick = false;
    const p = cl((scrollY - trk.offsetTop) / (trk.offsetHeight - innerHeight));
    let cur = 0, sx = -1;
    ly.forEach((el, i) => { const r = cl((p - A[i]) / W); el.style.clipPath = `inset(0 ${(1 - r) * 100}% 0 0)`; if (r > 0 && r < 1) sx = r; if (r >= .5) cur = i + 1; });
    scan.style.opacity = sx < 0 ? 0 : 1; if (sx >= 0) scan.style.left = `calc(${sx * 100}% - 1.5px)`;
    steps.forEach((s, i) => s.classList.toggle('on', i <= cur)); caps.forEach((c, i) => c.classList.toggle('on', i === cur));
    root.style.setProperty('--p', cl((p - .1) / .8).toFixed(3)); document.getElementById('steps').style.setProperty('--q', cl((p - .03) / (A[2] + W - .03)).toFixed(3));
    const done = p >= A[2] + W; document.body.classList.toggle('done', done);
    if (done) vid.play().catch(() => {}); else vid.pause();
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, {passive: true});
  addEventListener('resize', frame); frame();
  const bl = [...document.querySelectorAll('.bld')];
  if ('IntersectionObserver' in window) { bl.forEach(b => b.classList.add('pre')); const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const b = en.target; io.unobserve(b); const go = () => { b.classList.remove('pre'); b.classList.add('built'); }; const im = b.querySelector('img'); if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); } } }), {rootMargin: '0px 0px -12% 0px'}); bl.forEach(b => io.observe(b)); }
})();
