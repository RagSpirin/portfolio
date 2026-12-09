// 근거 그림 크게 보기: a.zm(설문 원본, 상장, 캡처, 프로젝트 그림)과 펼친 근거의 사진을 누르면 한 창에서 크게 본다.
(() => {
  const d = document.createElement('dialog'); d.className = 'lbx'; d.innerHTML = '<button type="button">닫기</button><img alt=""><p></p>'; document.body.append(d);
  const im = d.querySelector('img'), cap = d.querySelector('p');
  const open = (src, alt) => { im.src = src; im.alt = alt || ''; cap.textContent = alt || ''; d.showModal(); };
  d.querySelector('button').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a.zm'); if (a) { e.preventDefault(); const i = a.querySelector('img'); open(a.getAttribute('href'), i && i.alt); return; }
    const s = e.target.closest('.skp .ev .shot img'); if (s) open(s.getAttribute('src'), (s.closest('figure').querySelector('figcaption') || {}).textContent);
  });
})();
// 영상(형락 님 12/10 "영상 진입하면 자동 재생"): 영상이 걸린 그림은 화면에 들어오면 소리 없이 제자리에서 재생하고, 벗어나면 멈춘다.
// 브라우저는 소리 있는 자동 재생을 막으므로 소리는 끈 채로 재생하고, 누르면 지금처럼 큰 창에서 소리와 함께 본다.
(() => {
  const vids = [];
  document.querySelectorAll('[data-v]').forEach(b => { const sh = b.matches('.shot') ? b : b.querySelector('.shot'), im = sh && sh.querySelector('img'); if (!im) return;
    const v = document.createElement('video'); v.className = 'av'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true');
    v.poster = im.getAttribute('src'); v.src = b.dataset.v; im.after(v); vids.push(v);
    const lb = b.querySelector(':scope > span:not(.shot)'); if (lb && lb.textContent.trim() === '영상 보기') lb.textContent = '소리 켜고 보기'; });
  if (!vids.length || !('IntersectionObserver' in window)) return;
  // 프로젝트 영상은 캐릭터가 만든 상자가 펼쳐진 뒤(.made)부터 재생한다
  const ok = v => { const f = v.closest('#projects .ft'); return (!f || f.classList.contains('made')) && !document.querySelector('dialog.vd[open]'); };
  const seen = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) seen.add(v); else seen.delete(v); if (e.isIntersecting && ok(v)) v.play().catch(() => {}); else v.pause(); }), {threshold: .45});
  vids.forEach(v => io.observe(v));
  const mo = new MutationObserver(() => vids.forEach(v => { if (seen.has(v) && ok(v)) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused && v.closest('#projects .ft:not(.made)')) v.pause(); }));
  document.querySelectorAll('#projects .ft').forEach(f => mo.observe(f, {attributes: true, attributeFilter: ['class']}));
  document.querySelectorAll('dialog.vd').forEach(d => { d.addEventListener('close', () => vids.forEach(v => { const r = v.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) v.play().catch(() => {}); })); });
  document.addEventListener('click', e => { if (e.target.closest('[data-v]')) vids.forEach(v => v.pause()); }, true);
})();
