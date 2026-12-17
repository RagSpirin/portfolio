// 12/17 형락 님: 비어 보이는 곳 채우기, 영화와 책을 두 구역으로.
// 다른 스크립트가 구역을 다 만든 뒤(load) 손댄다. 물건과 읽음 판정은 원래 #media 기준 그대로 둔다.
(() => {
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  // 경력 줄마다 근거 그림 한 장(누르면 크게)
  const SHOTS = [
    ['펄어비스', '../../qa-journal/notes/thumb-02.webp?v=privacy-7', '../../qa-journal/notes/02.webp?v=privacy-7', '퀘스트 재현과 재검증 손노트 공개본'],
    ['디벨로켓', '../../assets/develrocket-award.webp', '../../assets/develrocket-award.webp', '디벨로켓 공로상 상장'],
    ['한양대학교', '../../student-council/weekly-meeting.webp?v=face-edit-3', '../../student-council/weekly-meeting.webp?v=face-edit-3', '학생회 주간 회의']
  ];
  function careerShots() {
    all('#career article.cr').forEach(cr => {
      const bio = $('.bio', cr), name = ($('.bio strong', cr) || {}).textContent || '';
      if (!bio || $('.bio-shot', cr)) return;
      const s = SHOTS.find(([k]) => name.includes(k)); if (!s) return;
      const a = el('a', 'zm bio-shot'), img = el('img');
      a.href = s[2]; img.src = s[1]; img.alt = s[3]; img.loading = 'lazy'; a.append(img);
      a.setAttribute('aria-label', s[3] + ' 크게 보기');
      bio.append(a);
    });
  }

  function splitBooks() {
    const media = $('#media'), shelf = $('#media .shelf[data-medium="books"]');
    if (!media || !shelf || $('#books')) return;
    const sec = el('section', 'sec'); sec.id = 'books';
    const head = el('header', 'sh'); head.append(el('h2', '', '책')); sec.append(head);
    // 책 선반과 그 아래 읽기 칸만 옮긴다(숨은 소개 두 줄은 #media 에 둠). 선반 CSS 는 :is(#media,#books) 로 같이 받는다
    [shelf, shelf.nextElementSibling && shelf.nextElementSibling.matches('.record-host') ? shelf.nextElementSibling : null]
      .filter(Boolean).forEach(n => sec.append(n));
    media.after(sec);
    media.classList.add('films-only');
    const h2 = $('#media > .sh h2'); if (h2) h2.textContent = '영화와 시리즈';

    // 목차: 영화 줄 다음에 "책"
    const ma = $('.toc a[href="#media"]'); if (!ma) return;
    $('span', ma).textContent = '영화와 시리즈';
    const li = ma.closest('li').cloneNode(true), a = li.firstElementChild;
    li.classList.remove('on', 'got'); a.removeAttribute('aria-current'); a.href = '#books'; $('span', a).textContent = '책';
    const g = $('svg path', a); if (g) g.setAttribute('d', 'M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5v-15ZM4 19.5A1.5 1.5 0 0 0 5.5 21H20M8 7h8');
    ma.closest('li').after(li);
    const top = () => ($('.top') || {}).offsetHeight || 0;
    a.addEventListener('click', e => { e.preventDefault(); scrollTo({top: sec.getBoundingClientRect().top + scrollY - top() - 10, behavior: 'smooth'}); a.blur(); });
    // 목차 표시: toc.js 는 #media 까지만 알므로, 책 구역에 있을 때만 이 줄로 옮겨 준다
    const mk = $('.toc .mk'), mli = ma.closest('li'), next = $('#fin') || $('.fw');
    const sync = () => {
      const r = sec.getBoundingClientRect(), n = next ? next.getBoundingClientRect().top : 1e9;
      const here = r.top < innerHeight * .4 && n >= innerHeight * .4;
      li.classList.toggle('on', here); li.classList.toggle('got', $('#media').classList.contains('gone'));
      if (here) { mli.classList.remove('on'); ma.removeAttribute('aria-current'); a.setAttribute('aria-current', 'true');
        if (mk) { mk.style.height = li.offsetHeight + 'px'; mk.style.transform = `translateY(${li.offsetTop}px)`; } }
      else if (a.hasAttribute('aria-current')) { a.removeAttribute('aria-current');
        if (mli && r.top >= innerHeight * .4 && $('#media').getBoundingClientRect().top < innerHeight * .4) { mli.classList.add('on'); ma.setAttribute('aria-current', 'true');
          if (mk) { mk.style.height = mli.offsetHeight + 'px'; mk.style.transform = `translateY(${mli.offsetTop}px)`; } } }
    };
    addEventListener('scroll', () => requestAnimationFrame(sync), {passive: true}); sync();
  }
  const run = () => { careerShots(); splitBooks(); };
  if (document.readyState === 'complete') run(); else addEventListener('load', run, {once: true});
})();
