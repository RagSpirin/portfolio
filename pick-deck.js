/* 기획에 영향을 준 게임·영화·책: 주요 역량과 같은 카드 넘기기 (11/27 18:05·18:34 형락 님). 카드 줄은 펼치기 안에.
   글과 표지는 페이지 안 목록(ul.picks > li.pick)에서 읽는다. 작품을 바꿀 때는 그 목록만 고치면 카드와 큰 카드가 같이 바뀐다.
   li.pick 의 data-shot(커튼콜 화면 경로), data-shot-alt, data-shot-pos, data-shot-zoom 은 큰 카드의 화면 한 장. 없으면 화면 없이 글만. */
(() => {
  const D = window.CardDeck;
  if (!D) return;
  const { el, img, mark, shot } = D;
  /* 구역마다 카드 색은 그 구역 색(게임 초록, 영화 자주, 책 남색)을 따른다 */
  const BLOCKS = ['.medium-games', '.medium-films', '.medium-books'];

  BLOCKS.forEach(sel => {
    /* 책은 펼치기 없이 카드 줄이 바로 보인다(11/30 형락 님) */
    const block = document.querySelector(sel + ' .picks-block');
    const list = block && block.querySelector('ul.picks');
    if (!list || !list.children.length) return;
    const title = block.querySelector('.picks-head h4');
    const kind = title ? title.textContent.trim() : '기획에 영향을 준 작품';
    const cs = getComputedStyle(block);
    const items = [...list.children].map(li => {
      const cover = li.querySelector('.pick-cover img');
      const slot = li.querySelector('.cover-slot');
      const link = li.querySelector('a.pick-top');
      const to = li.querySelector('.pick-to');
      const toIcon = to && to.querySelector('img');
      return {
        name: li.querySelector('h5').textContent.trim(),
        /* data-aspect: 작품이 영향을 준 부분(레벨 디자인, 스토리텔링 등). 있으면 앞면 카드와 큰 카드 글 제목에 쓴다 */
        aspect: li.dataset.aspect || '',
        cover: cover && { src: cover.getAttribute('src'), w: +cover.getAttribute('width'), h: +cover.getAttribute('height') },
        /* 표지 그림이 아직 없는 책은 제목과 저자를 적은 표지 자리 */
        slot: !cover && slot && { node: slot, bg: getComputedStyle(slot).backgroundColor },
        href: link && link.getAttribute('href'),
        note: (li.querySelector('.pick-note') || {}).textContent || '',
        toLabel: to ? to.querySelector('span').textContent.trim() : '',
        toIcon: toIcon && toIcon.getAttribute('src'),
        toName: to ? to.querySelector('b').textContent.trim() : '',
        use: (li.querySelector('.pick-case') || {}).textContent || '',
        /* 책은 저자. 영향 글이 아직 없을 때 앞면 카드 아랫줄에 대신 쓴다 */
        by: ((li.querySelector('.pick-by') || {}).textContent || '').trim(),
        about: li.dataset.about || '',
        keys: (li.dataset.keys || '').split('|').filter(Boolean),
        shot: li.dataset.shot && { src: li.dataset.shot, cap: li.dataset.shotAlt || '', pos: li.dataset.shotPos, zoom: li.dataset.shotZoom }
      };
    });
    /* 글이 없는 책은 표지 카드만(누르지 않음), 글이 생기면 다른 구역처럼 눌러서 큰 카드로 (11/30 밤) */
    const still = block.classList.contains('picks-static') && !items.some(it => it.note.trim());
    const fillCover = (box, it) => {
      if (it.cover) box.append(img(it.cover.src, it.cover.w, it.cover.h));
      else if (it.slot) {
        const c = it.slot.node.cloneNode(true);
        c.style.background = it.slot.bg;
        box.classList.add('has-slot'); box.append(c);
      }
      return box;
    };
    const coverBox = (it, cls) => fillCover(el('span', cls), it);
    const skill = (it, cls) => {
      const p = el('span', cls);
      if (it.toIcon) p.append(mark(it.toIcon));
      p.append(el('span', null, it.toName));
      return p;
    };

    const deck = D.make({
      items,
      kind: 'pick',
      static: still,
      label: kind, prevLabel: '이전 작품', nextLabel: '다음 작품',
      /* 카드 줄은 원래 "펼치기" 안에 둔다: 접힌 채로 시작하고, 펼치면 카드가 차례로 놓인다 (11/27 18:44 형락 님) */
      place(rail) {
        list.before(rail);
        block.classList.add('is-decked', 'pick-deck');
      },
      front(it, i, b) {
        const open = el('span', 'deck-plus'); open.setAttribute('aria-hidden', 'true');
        const line = it.aspect ? el('span', 'pick-card-skill pick-card-aspect', it.aspect)
          : it.toName ? skill(it, 'pick-card-skill') : el('span', 'pick-card-skill pick-card-by', it.by);
        b.append(coverBox(it, 'pick-card-cover'), el('span', 'pick-card-name', it.name), line);
        /* 노선도 모양(route-line.css)에서만 보이는 이어진 역량 표시 */
        if (it.toName) { b.classList.add('is-transfer'); b.append(el('span', 'pick-card-transfer', (it.toLabel || '이어진 역량') + ', ' + it.toName)); }
        if (!still) b.append(open);
      },
      /* 큰 카드는 세로형: 표지(포스터)가 세로라 카드도 세로로 (11/27 18:30 형락 님) */
      big(it, i, big) {
        const art = fillCover(el('div', 'pick-big-art'), it);
        const body = el('div', 'pick-big-body');
        const head = el('header', 'pick-big-head');
        head.append(el('p', 'pick-big-kind', kind), el('h3', null, it.name));
        if (it.by) head.append(el('p', 'pick-big-by', it.by));
        if (it.href) {
          const a = el('a', 'pick-big-out', '작품 정보 ↗'); a.href = it.href; a.target = '_blank'; a.rel = 'noopener';
          head.append(a);
        }
        if (it.toName) {
          const to = el('p', 'pick-big-to');
          to.append(el('span', 'pick-label', it.toLabel || '이어진 역량'), skill(it, 'pick-big-skill'));
          head.append(to);
        }
        /* 제목 오른쪽: 작품을 모르는 사람을 위한 한 줄 줄거리와 키워드 (12/2 형락 님) */
        if (it.about || it.keys.length) {
          const side = el('aside', 'pick-big-about');
          if (it.about) side.append(el('p', null, it.about));
          if (it.keys.length) { const ul = el('ul'); it.keys.forEach(k => ul.append(el('li', null, k))); side.append(ul); }
          const wrap = el('div', 'pick-big-top'); wrap.append(head, side); body.append(wrap);
        } else
        body.append(head);
        /* 영향 글이 아직 없는 작품은 글 칸을 만들지 않는다 */
        if (it.note.trim()) {
          const learn = el('section', 'pick-big-learn');
          learn.append(el('h4', 'pick-label' + (it.aspect ? ' pick-aspect-label' : ''), it.aspect || '배운 점'), el('p', 'pick-big-note', it.note.trim()));
          body.append(learn);
        }
        if (it.use.trim() || it.shot) {
          const use = el('section', 'pick-big-use');
          const rowEl = el('div', 'pick-big-use-row' + (it.shot ? '' : ' is-text'));
          rowEl.append(el('p', 'pick-big-case', it.use.trim()));
          if (it.shot) rowEl.append(shot(it.shot));
          use.append(el('h4', 'pick-label', '기획에 반영'), rowEl);
          body.append(use);
        }
        big.append(art, body);
      }
    });
    /* 큰 카드는 body 아래에 붙어 구역 색을 물려받지 못하므로 색을 옮겨 준다 */
    const accent = cs.getPropertyValue('--mp-accent').trim(), tint = cs.getPropertyValue('--mp-mark').trim();
    if (deck.dialog && accent) deck.dialog.style.setProperty('--pk-accent', accent);
    if (deck.dialog && tint) deck.dialog.style.setProperty('--pk-tint', tint);
  });
})();
