// 홈(lab/home)과 하위 페이지(lab/cc, lab/sub/*) 위 막대 공용.
// 위 막대 "연락하기"(12/12): 누르면 전화와 이메일 작은 창이 열리고, 바깥을 누르거나 Esc 면 닫힌다. 이메일은 복사 단추로 바로 복사한다.
(() => {
  const k = document.querySelector('.tbk'), p = document.getElementById('ctp'); if (!k || !p) return;
  const set = o => { p.hidden = !o; k.setAttribute('aria-expanded', String(o)); };
  k.addEventListener('click', () => set(p.hidden));
  document.addEventListener('click', e => { if (!p.hidden && !e.target.closest('.tbc')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { set(false); k.focus(); } });
  p.querySelectorAll('.cpy').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.copy;
    const done = () => { b.textContent = '복사됨'; b.classList.add('ok'); clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = '복사'; b.classList.remove('ok'); }, 1600); };
    const old = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;opacity:0'; document.body.append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove();
      if (ok) return done(); const s = b.parentNode.querySelector('a span'), r = document.createRange(); r.selectNodeContents(s); const g = getSelection(); g.removeAllRanges(); g.addRange(r); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, old); else old();
  }));
})();
