// 하위 페이지 공용: 메인과 같은 바탕색, 왼쪽 구역 이동, 현재 구역 표시.
(() => {
  // 배경 빛은 메인의 기본색으로 맞춘다(aura.js 가 페이지별 색 대신 이 값을 쓴다).
  // aura.js 는 이 파일보다 늦게 실행되므로 문서 준비가 끝난 뒤 알린다.
  const palette = () => dispatchEvent(new CustomEvent('folio:palette', {detail: {color: '#e88774'}}));
  document.readyState === 'complete' ? palette() : document.addEventListener('DOMContentLoaded', palette, {once: true});

  // 주소의 구역(#)이 접힌 곳 안에 있으면 먼저 열고 그 자리로 이동한다.
  const openHash = () => {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
    const target = id && document.getElementById(id);
    const folded = target && (target.matches('details') ? target : target.closest('details'));
    if (!folded) return;
    for (let d = folded; d; d = d.parentElement.closest('details')) d.open = true;
    target.scrollIntoView({behavior: 'instant'});
  };
  addEventListener('hashchange', openHash);
  addEventListener('load', openHash, {once: true});
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (a && a.href === location.href) openHash();
  });
  addEventListener('beforeprint', () => { for (const d of document.querySelectorAll('main details')) d.open = true; });
  openHash();

  // 좁은 화면에서는 옆으로 잘리던 작업 메뉴를 펼치는 목록으로 바꾼다.
  const pages = document.querySelector('#scene-header .sl-pages');
  if (pages) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'u-works';
    pages.id ||= 'u-pages';
    toggle.setAttribute('aria-controls', pages.id);
    toggle.append(Object.assign(document.createElement('b'), {textContent: pages.querySelector('[aria-current]')?.textContent || ''}),
      Object.assign(document.createElement('span'), {textContent: '작업 목록'}));
    const set = open => {
      pages.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    set(false);
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
    document.getElementById('scene-header').addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !pages.classList.contains('open')) return;
      set(false);
      toggle.focus();
    });
    pages.before(toggle);
    document.documentElement.classList.add('works-ready');
  }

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
