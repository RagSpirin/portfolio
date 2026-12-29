// 12/17 형락 님: 비어 보이는 곳 채우기, 영화와 책을 두 구역으로.
// 다른 스크립트가 구역을 다 만든 뒤(load) 손댄다. 물건과 읽음 판정은 원래 #media 기준 그대로 둔다.
(() => {
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  // 경력 줄마다 근거 그림 한 장(누르면 크게)
  const SHOTS = [
    ['펄어비스', '../../qa-journal/process-repro.webp', '../../qa-journal/process-repro.webp', '조작을 바꿔 가며 오류를 재현한 과정. 일반화해 정리한 그림'],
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
    [shelf.previousElementSibling && shelf.previousElementSibling.matches('.book-row') ? shelf.previousElementSibling : null,
      shelf, shelf.nextElementSibling && shelf.nextElementSibling.matches('.record-host') ? shelf.nextElementSibling : null]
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

  // 프로젝트 카드마다 결과 한 줄(각 상세 쪽에 적힌 숫자 그대로)
  const RESULTS = {
    '커튼콜': ['플레이테스트', '세 번째 테스트(M3 빌드)에서 다시 하고 싶다는 응답 8명 중 8명'],
    'Doll Eye Pinball': ['웹 빌드', '기획한 수리부품 4종 중 3종을 적용해 제출'],
    'G’olem': ['이용자 설문', '설문 응답 53명 중 49명이 공략을 찾느라 화면을 전환할 때 불편을 느낀다고 답변, 대회 입상과 U300 선정'],
    '갓 오브 워': ['분석 방법', '공식 전투 영상을 1.4초부터 2.7초까지 네 장면으로 나눠 투척과 회수를 분석']
  };
  function projectResults() {
    all('#projects .work-tile').forEach(t => {
      const cap = $('.tile-caption', t), name = ($('h3', t) || {}).textContent || '';
      const k = Object.keys(RESULTS).find(n => name.includes(n.replace('’', "'")) || name.includes(n));
      if (!cap || !k || $('.tile-result', cap)) return;
      const p = el('p', 'tile-result'); p.append(el('b', '', RESULTS[k][0]), el('span', '', RESULTS[k][1])); cap.append(p);
    });
    const grid = $('#projects .work-grid'); if (grid) grid.classList.add('lead-first');
  }
  // 역량 카드 다섯 장에 핵심 한 줄씩: 하나를 누르지 않아도 다섯 개를 훑을 수 있게
  const LINES = {'레벨 설계': '빛으로 다음 발판을 알려 주는 탈출로', '협동 설계': '인간 대포에서 동료의 착지를 돕는 역할', '플레이테스트': '외줄타기 전에 둘이 연습하는 리허설', '팀 운영': '네 명이 동시에 작업하도록 바꾼 분업 방식', '레퍼런스 응용': '탈출로가 높은 콘크리트 공장이 된 이유'};
  function skillLines() {
    all('#skills .skc .sk').forEach(c => { const h = $('h3', c); if (!h || $('.sk-line', c)) return;
      const k = Object.keys(LINES).find(n => h.textContent.trim() === n); if (k) h.after(el('span', 'sk-line', LINES[k])); });
  }
  // 플레이 이력(스팀)과 왓챠피디아 프로필은 펼치지 않아도 늘 보이게: 구역 머리의 펼침을 열어 두고 여닫는 단추는 숨김
  function openProfiles() {
    const by = window.scrollBy, into = Element.prototype.scrollIntoView;
    window.scrollBy = () => {}; Element.prototype.scrollIntoView = () => {};
    ['#play', '#media'].forEach(id => { const sec = $(id), t = sec && $('.sh .fold-trigger', sec);
      if (!t || t.getAttribute('aria-expanded') === 'true') return; t.click(); sec.classList.add('profile-open');
      document.getElementById(t.getAttribute('aria-controls'))?.parentElement.classList.add('always-open'); });
    // 여기까지가 로드 뒤에 구역 높이를 바꾸는 마지막 손질이다. folio.js arrive 가 이 표시를 보고 도착 위치를 놓는다
    document.documentElement.classList.add('profiles-set');
    setTimeout(() => { window.scrollBy = by; Element.prototype.scrollIntoView = into; }, 900);
  }
  const run = () => { careerShots(); splitBooks(); projectResults(); skillLines(); setTimeout(openProfiles, 400); };
  if (document.readyState === 'complete') run(); else addEventListener('load', run, {once: true});
})();
