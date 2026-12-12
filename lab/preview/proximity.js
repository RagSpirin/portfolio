// Highlight the closest control without moving its target or changing how a click works.
(() => {
  const selector = 'a[href],button:enabled,summary';
  let current, frame, x, y;
  function mark(next) {
    if (current === next) return;
    current?.classList.remove('near');
    current = next;
    current?.classList.add('near');
  }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    mark(null);
  }
  function update() {
    frame = 0;
    const at = (dx,dy) => document.elementFromPoint(x + dx, y + dy)?.closest(selector);
    const direct = at(0,0);
    if (direct) return mark(direct);
    let nearest, distance = 15;
    for (const target of new Set([at(14,0),at(-14,0),at(0,14),at(0,-14)])) {
      if (!target) continue;
      const rect = target.getBoundingClientRect();
      const d = Math.hypot(Math.max(0,rect.left-x,x-rect.right),Math.max(0,rect.top-y,y-rect.bottom));
      if (d < distance) { distance = d; nearest = target; }
    }
    mark(nearest);
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return clear();
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(update);
  }, {passive:true});
  document.addEventListener('pointerleave', clear);
  document.addEventListener('keydown', clear);
  document.addEventListener('close', clear, true);
  document.addEventListener('scroll', clear, {capture:true,passive:true});
  window.addEventListener('blur', clear);
})();
