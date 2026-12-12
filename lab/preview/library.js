// Read the published template without moving any source elements.
(() => {
  const source = document.getElementById('published')?.content;
  const section = document.getElementById('library');
  if (!source || !section) return;
  const one = (node, query) => node.querySelector(query);
  const all = (node, query) => Array.from(node.querySelectorAll(query));
  const text = (node, query) => one(node, query)?.textContent.trim() || '';
  const item = (tag, name, content) => {
    const node = document.createElement(tag);
    node.className = 'lib-' + name;
    if (content) node.textContent = content;
    return node;
  };
  const link = (title, href, external = false) => {
    const a = item('a', 'link', title);
    a.href = href;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.append(' ↗');
    }
    return a;
  };
  const button = (name, label, action) => {
    const b = item('button', name);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.addEventListener('click', action);
    return b;
  };
  const number = value => String(value).padStart(2, '0');

  // Pair a short list of related projects with their own detail pages.
  const references = new Map([
    ['젤다의 전설 브레스 오브 더 와일드', ['커튼콜의 탈출로 설계', '../cc/index.html']],
    ['갓 오브 워 라그나로크', ['리바이어던 도끼 분석', '../sub/axe/index.html']],
    ['슈퍼 마리오 갤럭시', ['핀볼의 웨이브 설계', '../sub/pinball/index.html']],
    ['브루탈리스트', ['커튼콜의 공간과 조명', '../cc/index.html']],
    ['라프 코스터의 재미이론', ['커튼콜의 리허설 설계', '../cc/index.html']],
    ['베르나르 베르베르의 상상력 사전', ['QA 때 쓴 손노트', '../sub/qa/index.html']]
  ]);
  const groups = [
    {key:'games', name:'게임', anchor:'play', start:0, title:'플레이 기록'},
    {key:'films', name:'영화·시리즈', anchor:'media', start:3, title:'감상 기록'},
    {key:'books', name:'책', anchor:'books', start:0, title:'독서 노트'}
  ];
  for (const group of groups) {
    const section = one(source, '.medium-' + group.key);
    if (!section) return;
    group.heading = { games:'플레이스테이션 2로 시작한 게임 생활', films:'영화에서 배운 연출', books:'책에서 찾은 게임 소재' }[group.key];
    group.lead = text(section, '.medium-lead');
    group.works = all(section, '.picks .pick').map(pick => ({
      title: text(pick, 'h5'),
      image: one(pick, '.pick-cover img')?.getAttribute('src'),
      review: text(pick, '.pick-note'),
      author: text(pick, '.pick-by'),
      skill: text(pick, '.pick-to b'),
      example: text(pick, '.pick-case'),
      site: one(pick, 'a.pick-top')?.getAttribute('href'),
      ...pick.dataset
    }));
    if (!group.works.length) return;
    group.index = Math.min(group.start, group.works.length - 1);
    if (group.key === 'games') {
      const hours = text(section, '.steam-stats .record-total').replace(/^약\s*/, '약 ');
      const games = text(section, '.steam-games strong');
      group.stats = ['Steam ' + hours + ' · ' + games, ...all(section, '.device-summary').map(
        (device, i) => (i ? '닌텐도·고전 콘솔' : text(device, 'h3')) + ' ' + text(device, '.record-total')
      )];
      group.profile = [ 'Steam 프로필', one(section, '.steam-profile')?.getAttribute('href') ];
    } else if (group.key === 'films') {
      group.stats = all(section, '.cinema-stats div').map(row => text(row, 'dt') + ' ' + text(row, 'dd'));
      group.profile = [ '왓챠피디아', one(section, '.cinema-profile')?.getAttribute('href') ];
    } else {
      group.stats = ['독서 노트 ' + group.works.length + '권', '게임 디자인 · 소설 · 과학 · 인문'];
    }
  }

  function arrowKeys(container, select, count) {
    container.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const index = Array.from(container.children).indexOf(event.target);
      if (index < 0) return;
      const next = {ArrowLeft:(index + count - 1) % count, ArrowRight:(index + 1) % count, Home:0, End:count - 1}[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      event.stopPropagation();
      select(next);
      container.children[next].focus({preventScroll:true});
    });
  }

  function intro(group) {
    const summary = item('div', 'summary');
    const numbers = item('div', 'stats');
    numbers.append(...group.stats.map(value => item('span', 'stat', value)));
    const details = item('details', 'intro');
    const toggle = item('summary', 'more');
    toggle.append(item('span', 'intro-name', group.heading),
      item('span', 'sample', group.lead.split(/(?<=\.)\s/)[0]));
    details.append(toggle, item('p', 'lead', group.lead));
    if (group.profile?.[1]) details.append(link(...group.profile, true));
    summary.append(details, numbers);
    return summary;
  }

  function article(work) {
    const copy = item('div', 'copy');
    const descriptor = item('div', 'descriptor');
    descriptor.append(item('strong', 'aspect', work.aspect));
    const meta = [work.author, ...(work.keys || '').split('|')].filter(s => s && s !== work.aspect);
    descriptor.append(item('span', 'meta', meta.join(' · ')));
    const title = item('h3', 'title', work.title);
    const review = item('p', 'review', work.review);
    const actions = item('div', 'actions');
    const about = item('details', 'about');
    about.append(item('summary', 'more', '작품 소개'), item('p', 'synopsis', work.about));
    if (work.skill) about.append(item('p', 'skill', '이어진 역량　' + work.skill));
    if (work.example) about.append(item('p', 'example', work.example));
    if (work.shot) about.append(link(work.shotAlt || '관련 장면', work.shot, true));
    if (work.site) about.append(link('작품 공식 사이트', work.site, true));
    actions.append(about);
    if (references.has(work.title)) {
      const [caption, dest] = references.get(work.title);
      actions.append(link('관련 작업　' + caption + ' →', dest));
    }
    copy.append(descriptor, title, review, actions);
    return copy;
  }

  const shelf = item('div', 'shelf');
  const heading = item('div', 'head');
  const name = item('h2', 'heading', '게임과 영화, 책');
  name.id = 'lib-heading';
  const tabs = item('div', 'tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', '감상 기록 분류');
  const panel = item('div', 'panel');
  panel.id = 'lib-panel';
  panel.setAttribute('role', 'tabpanel');
  const archive = link('', '');
  archive.className = 'lib-archive';
  heading.append(name, tabs, archive);
  shelf.append(heading, panel);

  function selectGroup(index) {
    const group = groups[index];
    const entries = group.works;
    const total = entries.length;
    Array.from(tabs.children).forEach((tab, n) => {
      tab.tabIndex = n === index ? 0 : -1;
      tab.setAttribute('aria-selected', String(n === index));
    });
    panel.setAttribute('aria-labelledby', tabs.children[index].id);
    archive.href = '../home/index.html#' + group.anchor;
    archive.textContent = '3D ' + group.title + ' ↗';

    const spread = item('div', 'spread');
    const picture = item('div', 'picture');
    const art = item('img', 'poster');
    art.alt = '';
    art.loading = 'lazy';
    picture.append(art);
    const content = item('div', 'content');
    const row = item('div', 'row');
    const covers = item('div', 'covers');
    covers.setAttribute('role', 'group');
    covers.setAttribute('aria-label', '표지로 작품 선택');
    const reading = item('article', 'reading');
    reading.id = 'lib-reading';
    const progress = item('span', 'position');
    progress.setAttribute('aria-live', 'polite');
    progress.setAttribute('aria-atomic', 'true');

    function selectWork(n) {
      group.index = n;
      const work = entries[n];
      art.src = work.image;
      picture.style.setProperty('--lib-cover', 'url("' + work.image + '")');
      progress.replaceChildren(number(n + 1) + ' / ' + number(total), item('span', 'sr', ' ' + work.title));
      reading.replaceChildren(article(work));
      Array.from(covers.children).forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === n));
        b.tabIndex = i === n ? 0 : -1;
      });
      // Keep vertical scroll where the reader left it, even under a sticky header.
      const current = covers.children[n];
      const end = current.offsetLeft + current.offsetWidth + 5;
      if (end > covers.scrollLeft + covers.clientWidth) covers.scrollLeft = end - covers.clientWidth;
      else if (current.offsetLeft - 5 < covers.scrollLeft) covers.scrollLeft = Math.max(0, current.offsetLeft - 5);
    }
    for (const [n, entry] of entries.entries()) {
      const b = button('cover', entry.title, () => selectWork(n));
      b.title = entry.title;
      b.setAttribute('aria-controls', 'lib-reading');
      const img = item('img', 'thumb');
      img.src = entry.image;
      img.loading = 'lazy';
      img.alt = '';
      b.append(img);
      covers.append(b);
    }
    arrowKeys(covers, selectWork, total);
    const controls = item('div', 'controls');
    for (const sign of [-1, 1]) {
      const b = button('arrow', sign < 0 ? '이전 작품' : '다음 작품', () => selectWork((group.index + sign + total) % total));
      b.append(item('span', sign < 0 ? 'previous' : 'next'));
      controls.append(b);
      if (sign < 0) controls.append(progress);
    }
    row.append(covers, controls);
    content.append(row, reading);
    spread.append(picture, content);
    panel.replaceChildren(intro(group), spread);
    selectWork(group.index);
  }

  const hashIndex = () => groups.findIndex(group => '#' + group.key === location.hash);
  function changeTab(i) {
    selectGroup(i);
    if (hashIndex() !== -1) history.replaceState(history.state, '', '#' + groups[i].key);
  }
  groups.forEach((group, i) => {
    const tab = button('tab', group.name + ' ' + group.works.length + (i === 2 ? '권' : '편'), () => changeTab(i));
    tab.setAttribute('role', 'tab');
    tab.id = 'lib-tab-' + group.key;
    tab.setAttribute('aria-controls', 'lib-panel');
    tab.append(group.name, item('span', 'count', group.works.length));
    tabs.append(tab);
  });
  arrowKeys(tabs, changeTab, groups.length);
  section.setAttribute('aria-labelledby', name.id);
  section.append(shelf);
  function followHash() {
    const index = hashIndex();
    if (index >= 0) {
      selectGroup(index);
      section.scrollIntoView({block:'start'});
    } else if (location.hash === '#library' || !panel.hasChildNodes()) selectGroup(0);
  }
  followHash();
  window.addEventListener('hashchange', followHash);
  // The same shortcut can be used again after scrolling away from a deep link.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (hashIndex() < 0 || event.target.closest('a')?.getAttribute('href') !== location.hash) return;
    event.preventDefault();
    followHash();
  });
})();
