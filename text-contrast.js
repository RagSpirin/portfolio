/* 글자 명암 보정(12/1): 밝은 바탕 위 옅은 글자를 같은 색조로 더 진하게, 어두운 바탕 위 글자는 더 밝게 맞춘다.
   작은 글자는 대비 7:1, 큰 글자(24px 이상, 굵으면 19px 이상)는 4.5:1 이 기준. 누르는 요소(링크·버튼)는 상태 색이 있어 건드리지 않고 text-contrast.css 에서 따로 맞춘다.
   되돌리려면 각 페이지에서 text-contrast.js 와 text-contrast.css 두 줄을 지운다. */
(() => {
  const run = () => {
    const P = s => { const m = (s.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
    const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
    const over = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const backdrop = el => {
      const stack = [];
      for (let n = el; n; n = n.parentElement) {
        const c = getComputedStyle(n);
        if (c.backgroundImage !== 'none') return null;
        const k = P(c.backgroundColor);
        if (k.a > 0) { stack.push(k); if (k.a === 1) break; }
      }
      let u = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = stack.length - 1; i >= 0; i--) u = over(stack[i], u);
      return u;
    };
    const jobs = [];
    document.querySelectorAll('main *, header *, footer *').forEach(el => {
      if (el.closest('svg, a, button, summary, nav, [role="tab"], dialog')) return;
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) return;
      const c = getComputedStyle(el);
      const bg = backdrop(el); if (!bg) return;
      const raw = P(c.color); if (raw.a < .5) return;
      let fg = over(raw, bg);
      const size = parseFloat(c.fontSize), bold = parseInt(c.fontWeight, 10) >= 700;
      const goal = size >= 24 || (bold && size >= 19) ? 4.5 : 7;
      if (ratio(fg, bg) >= goal) return;
      const dark = lum(bg) < .3;
      for (let i = 0; i < 60 && ratio(fg, bg) < goal; i++) {
        fg = dark ? { r: fg.r + (255 - fg.r) * .06, g: fg.g + (255 - fg.g) * .06, b: fg.b + (255 - fg.b) * .06 } : { r: fg.r * .96, g: fg.g * .96, b: fg.b * .96 };
      }
      jobs.push([el, 'rgb(' + Math.round(fg.r) + ', ' + Math.round(fg.g) + ', ' + Math.round(fg.b) + ')']);
    });
    jobs.forEach(([el, v]) => el.style.setProperty('color', v, 'important'));
    document.documentElement.dataset.textContrast = jobs.length + ' fixed';
  };
  if (document.readyState === 'complete') run(); else addEventListener('load', run);
})();
