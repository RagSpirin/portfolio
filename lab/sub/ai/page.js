{
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 검사 건수를 칸 수로 표시
  for (const g of $$('.grid')) {
    const { n, f } = g.dataset;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      if (i < f) c.className = 'f';
      g.append(c);
    }
  }

  // 조건을 누르면 요청문의 해당 문장 표시
  const conds = $$('[data-cond]');
  const pick = id => {
    for (const b of conds) b.setAttribute('aria-pressed', String(b.dataset.cond === id));
    for (const s of $$('[data-c]')) s.classList.toggle('on', s.dataset.c === id);
  };
  for (const b of conds) {
    // 좁은 화면에서는 요청문이 멀리 있어 단추 안에도 같은 문장 표시
    const em = document.createElement('em');
    em.textContent = document.querySelector(`[data-c="${b.dataset.cond}"]`).textContent;
    b.append(em);
    b.addEventListener('click', () => pick(b.dataset.cond));
  }
  pick('0');

  // 탭 묶음(탈출로 순서, 저장 방식 비교, 작업 기록): 방향키, Home, End
  const show = (t, focus) => {
    for (const x of $$('[role=tab]', t.parentElement)) {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) t.focus();
  };
  for (const list of $$('[role=tablist]')) {
    const tabs = $$('[role=tab]', list);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        const to = step ? (i + step + tabs.length) % tabs.length : { Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        show(tabs[to], true);
      });
    });
    show(tabs[0]);
  }
  // 주소의 구역(#)이 탭 안에 있으면 그 탭부터 선택(접힌 사례를 여는 일은 ../unify.js)
  const reveal = id => {
    const t = id && document.getElementById(id);
    if (!t) return;
    const panel = t.closest('[role=tabpanel]');
    if (panel) show(document.getElementById(panel.getAttribute('aria-labelledby')));
  };
  const fromHash = () => reveal(decodeURIComponent(location.hash.slice(1)));
  addEventListener('hashchange', fromHash);
  fromHash();

  // 작업을 고르면 다섯 단계의 내용 표시
  const picks = $$('[data-m]');
  for (const b of picks) b.addEventListener('click', () => {
    for (const x of picks) x.setAttribute('aria-pressed', String(x === b));
    for (const s of $$('[data-v]')) s.textContent = s.dataset.v.split('|')[b.dataset.m];
  });

  // 그림 확대: 처음에는 화면 너비에 맞추고, 더 큰 원본은 단추로 전환
  const box = document.getElementById('zoom'), big = box.querySelector('img');
  const view = box.querySelector('div'), size = box.querySelector('.size'), hint = box.querySelector('.hint');
  let from;
  const scale = full => {
    box.classList.toggle('full', full);
    size.textContent = full ? '화면에 맞추기' : '원본 크기로 보기';
    hint.textContent = full ? '좌우로 밀어 자세히 보기' : '';
    // 요청문이 오른쪽에 있는 대화 화면은 그 첫 글자부터 표시
    view.scrollTo(full ? view.scrollWidth * (from.dataset.start || 0) : 0, 0);
  };
  const fits = () => { size.hidden = !box.classList.contains('full') && big.naturalWidth <= big.clientWidth; };
  big.addEventListener('load', fits);
  addEventListener('resize', fits);
  size.addEventListener('click', () => scale(!box.classList.contains('full')));
  for (const b of $$('[data-zoom]')) b.addEventListener('click', () => {
    from = b;
    size.hidden = true;
    big.src = b.dataset.zoom;
    big.alt = b.querySelector('img')?.alt || b.textContent;
    box.showModal();
    scale(false);
    box.querySelector('.close').focus();
  });
  box.addEventListener('click', e => { if (e.target === view || e.target.closest('.close')) box.close(); });
  box.addEventListener('close', () => { big.removeAttribute('src'); from?.focus(); });
}
