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
