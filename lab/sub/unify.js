// 하위 페이지 공용: 메인과 같은 바탕색, 왼쪽 구역 이동, 현재 구역 표시.
(() => {
  // 배경 빛은 메인의 기본색으로 맞춘다(aura.js 가 페이지별 색 대신 이 값을 쓴다).
  dispatchEvent(new CustomEvent('folio:palette', {detail: {color: '#e88774'}}));

  const list = document.querySelector('#scene-lead .sl-index');
  const lead = document.getElementById('scene-lead');
  if (!list || !lead) return;
  const rows = [...list.querySelectorAll('a')].map(a => ({id: decodeURIComponent(a.hash.slice(1)), name: a.textContent.trim()}))
    .map(r => ({...r, target: document.getElementById(r.id)}))
    .filter(r => r.target && r.id !== 'main')
    .sort((a, b) => a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  if (!rows.length) return;
  rows.unshift({id: 'scene-lead', name: '소개', target: lead});
  const nav = document.createElement('nav');
  nav.className = 'u-toc' + (rows.length > 9 ? ' long' : '');
  nav.setAttribute('aria-label', '이 페이지의 구역');
  const ol = document.createElement('ol');
  for (const row of rows) {
    const li = document.createElement('li');
    row.link = document.createElement('a');
    // base 주소가 옛 폴더를 가리키므로 현재 주소에 구역 이름만 붙인다.
    row.link.href = location.pathname + location.search + '#' + row.id;
    row.link.textContent = row.name;
    li.append(row.link);
    ol.append(li);
  }
  nav.append(ol);
  document.getElementById('scene-header').after(nav);

  let now;
  function mark() {
    let found = rows[0];
    for (const row of rows) {
      const box = (row.target.matches('h2,h3') ? row.target : row.target.querySelector('h2') || row.target).getBoundingClientRect();
      if (row !== rows[0] && box.height && box.top < innerHeight * .42) found = row;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) found = rows.at(-1);
    if (found === now) return;
    now?.link.removeAttribute('aria-current');
    now = found;
    now.link.setAttribute('aria-current', 'true');
  }
  let queued = false;
  const later = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mark(); });
  };
  addEventListener('scroll', later, {passive: true});
  addEventListener('resize', later);
  mark();
})();
