// The published template remains intact for the home page and its other readers.
(() => {
  const source = document.getElementById('published')?.content;
  const career = document.getElementById('career');
  const about = document.getElementById('about');
  if (!source || !career || !about) return;
  const one = (sel, root = source) => root.querySelector(sel);
  const all = (sel, root = source) => Array.from(root.querySelectorAll(sel));
  const text = (sel, root) => one(sel, root).textContent.trim();
  function make(tag, cls, label) {
    const node = document.createElement(tag);
    node.className = 'pr-' + cls;
    if (label) node.textContent = label;
    return node;
  }
  function link(cls, url, label) {
    const a = make('a', cls, label);
    a.href = url;
    return a;
  }
  function button(cls, label, action) {
    const b = make('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  function section(root, title) {
    const head = make('div', 'head');
    const name = make('h2', 'title', title);
    name.id = 'pr-title-' + root.id;
    root.classList.add('pr-section');
    root.setAttribute('aria-labelledby', name.id);
    head.append(name);
    root.append(head);
    return head;
  }

  // Use a native dialog for both the full certificate and the six closing photographs.
  function enlarge(items, start) {
    const dialog = make('dialog', 'viewer');
    const bar = make('div', 'bar');
    const title = make('p', 'caption');
    title.id = 'pr-view-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const pane = make('div', 'pane');
    const photo = make('img', 'full');
    const scale = button('scale', '더 크게', () => {
      scale.textContent = pane.classList.toggle('pr-scaled') ? '화면 맞춤' : '더 크게';
    });
    const close = button('close', '닫기 ×', () => dialog.close());
    close.autofocus = true;
    bar.append(title, scale, close);
    pane.append(photo);
    dialog.append(bar, pane);
    let index = start;
    function show(n) {
      index = (n + items.length) % items.length;
      const entry = items[index];
      title.textContent = entry.label;
      pane.classList.remove('pr-scaled');
      scale.textContent = '더 크게';
      photo.src = entry.url;
      photo.alt = entry.alt;
      pane.scrollTop = pane.scrollLeft = 0;
    }
    if (items.length > 1) {
      const nav = make('div', 'nav');
      nav.append(button('prev', '← 이전', () => show(index - 1)), button('next', '다음 →', () => show(index + 1)));
      dialog.append(nav);
      dialog.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(index + (event.key === 'ArrowRight' ? 1 : -1));
      });
    }
    show(start);
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    document.body.append(dialog);
    dialog.showModal();
  }
  function imageLink(entry, items, index) {
    const trigger = link('enlarge', entry.url);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-label', entry.label + ' 크게 보기');
    trigger.append(entry.image.cloneNode(true));
    trigger.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      enlarge(items, index);
    });
    return trigger;
  }

  const careerHead=section(career, '경력과 경험');
  const inspect=document.createElement('button');
  inspect.type='button';
  inspect.className='inspect';
  inspect.textContent='3D 소품 보기 ⤢';
  inspect.dataset.objects='career';
  inspect.setAttribute('aria-haspopup','dialog');
  careerHead.append(inspect);
  const columns = make('div', 'career');
  const timeline = make('div', 'timeline');
  const entries = all('#career .career-entry');
  // Graduation in February follows the January end of the QA role.
  for (const [index, url] of [[2], [1,'../sub/council/index.html'], [0,'../sub/qa/index.html']]) {
    const entry = entries[index];
    const row = make('article', 'row');
    const details = make('div', 'details');
    const meta = make('div', 'meta');
    meta.append(make('span', 'type', text('dt', entry.closest('dd').parentElement)));
    const date = one('time', entry);
    if (date) meta.append(date.cloneNode(true));
    const heading = make('h3', 'company');
    heading.append(one('.career-heading span', entry).cloneNode(true));
    const facts = one('.career-facts', entry).cloneNode(true);
    facts.className = 'pr-facts';
    details.append(meta, heading, facts);
    row.append(one('.career-icon', entry).cloneNode(), details);
    if (url) {
      const jump = link('jump', url);
      jump.append(make('strong', 'action', text('.card-label strong', entry)),
        make('small', 'context', index === 0 ? '퀘스트 검수와 오류 재현' : '새내기 배움터 운영'));
      row.append(jump);
    } else {
      const image = one('.award-zoom img', entry);
      const award = {label:text('.award-cert figcaption', entry), url:one('.award-zoom', entry).getAttribute('href'), image, alt:image.alt};
      const full = imageLink(award, [award], 0);
      full.append(make('span', 'action', award.label + ' ⤢'));
      row.append(full);
    }
    timeline.append(row);
  }
  // Project summaries also appear in the printable résumé.
  const samples = all('#career .print-project');
  if (samples.length) {
    const disclosure = make('details', 'samples');
    const summary = make('summary', 'toggle', samples.map(x => text('dt', x)).join(' · '));
    disclosure.append(summary);
    samples.forEach((project, i) => {
      const summaryLink = link('sample', i === 0 ? '../cc/index.html' : '../sub/pinball/index.html');
      summaryLink.append(one('h3', project).cloneNode(true), one('p', project).cloneNode(true));
      disclosure.append(summaryLink);
    });
    timeline.append(disclosure);
  }
  const tools = make('div', 'tools');
  tools.append(make('h3', 'subtitle', text('#career .career-tools dt')));
  const groups = make('dl', 'groups');
  all('#career .career-tool-group').forEach(group => {
    const part = make('div', 'group');
    const names = make('dd', 'names');
    const list = one('ul', group).cloneNode(true);
    list.className = 'pr-tool-list';
    names.append(list);
    part.append(make('dt', 'category', text('h3', group)), names);
    groups.append(part);
  });
  tools.append(groups);
  columns.append(timeline, tools);
  career.append(columns);

  const aboutHeader = section(about, '자기소개');
  const badge = make('div', 'badge');
  badge.append(one('#work .design-badge svg').cloneNode(true), '협동 게임 기획 · 레벨 설계');
  const topics = make('nav', 'topics');
  const destinations = ['#games','#films','#books','../sub/qa/index.html','../sub/council/index.html','../sub/golem/index.html'];
  topics.setAttribute('aria-label', one('#work .profile-badges').getAttribute('aria-label'));
  all('#work .profile-badges li:not(.design-badge)').forEach((entry, i) => {
    const a = link('topic', destinations[i]);
    a.append(one('svg', entry).cloneNode(true), ['게임 기록', '영화 감상', '독서 노트', 'QA 일지', '학생회 활동', '창업 프로젝트'][i] + ' ↗');
    topics.append(a);
  });
  aboutHeader.append(badge, topics);
  const bio = make('div', 'bio');
  const identity = make('div', 'identity');
  const portrait = make('div', 'portrait');
  const photo = one('#work .profile-portrait img').cloneNode();
  photo.src = '../home/joo-cut.webp';
  photo.removeAttribute('fetchpriority');
  photo.loading = 'lazy';
  portrait.append(photo, make('strong', 'name', text('#work h1')));
  const facts = one('#work .profile-facts dl').cloneNode(true);
  facts.className = 'pr-credentials';
  facts.setAttribute('aria-label', '기본 이력');
  identity.append(portrait, facts);

  const story = make('div', 'story');
  const tabs = make('div', 'tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', '자기소개');
  const reader = make('div', 'reader');
  const paragraphs = all('#work .intro-copy p');
  const labels = ['플레이테스트', '커튼콜의 시작', '학교 축제'];
  const stories = [
    '제가 만든 게임을 다른 사람이 할 때는 어디서 웃는지, 언제 손을 멈추는지 봅니다. 제가 예상하지 못한 방법으로 친구와 호흡을 맞추는 모습을 볼 때 가장 즐겁습니다. 그래서 기본 도형만으로 먼저 한 판을 만들어 봅니다. 직접 해 보고 다른 사람의 플레이도 본 뒤에 규칙을 고칩니다.',
    '서커스 무대에서 친구들과 떠들며 묘기를 부리면 어떨까 싶었습니다. 특히 인간 대포를 떠올렸을 때는 대포에 들어간 저와 건너편에서 저를 받아 줄 친구가 그려졌습니다. 둘이 언제 쏠지 신호를 맞추는 순간부터 재미있을 것 같았습니다. 제가 팀장을 맡아 네 명이 함께 만든 게임이 〈커튼콜〉입니다.',
    '고등학교 축제에서 QR 코드 보물찾기를 기획하고 운영했습니다. 제가 만든 놀이를 다른 사람이 즐기는 모습을 보니 제가 더 신났습니다. 그때부터 새로운 경험을 할 때마다 게임에 써 보고 싶은 장면이 떠오르면 노트에 적어 둡니다.'
  ];
  function select(n) {
    Array.from(tabs.children).forEach((tab, i) => {
      tab.tabIndex = i === n ? 0 : -1;
      tab.setAttribute('aria-selected', i === n);
      reader.children[i].setAttribute('aria-hidden', i !== n);
      reader.children[i].tabIndex = i === n ? 0 : -1;
    });
  }
  paragraphs.forEach((p, i) => {
    const tab = button('tab', labels[i], () => select(i));
    const panel = p.cloneNode(false);
    panel.textContent = stories[i] || p.textContent;
    tab.id = 'pr-tab-' + i;
    panel.id = 'pr-text-' + i;
    tab.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('keydown', event => {
      const total = paragraphs.length;
      const next = {ArrowRight:(i+1)%total, ArrowLeft:(i+total-1)%total, Home:0, End:total-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs.children[next].focus({preventScroll:true});
    });
    tabs.append(tab);
    reader.append(panel);
  });
  select(0);
  story.append(tabs, reader);
  const goal = make('div', 'goal');
  goal.append(make('h3', 'subtitle', text('#closing-title')), make('p', 'closing', '친구들이 몇 년 뒤에도 같이 플레이한 장면을 떠올리며 웃을 수 있는 협동 게임을 만들고 싶습니다.'));
  const original = document.createElement('details');
  original.className = 'pr-original';
  original.append(make('summary','more','자기소개 전문 읽기'), ...paragraphs.map(p=>p.cloneNode(true)), one('.closing-copy').cloneNode(true));
  story.append(original);
  bio.append(identity, story, goal);
  about.append(bio);
  const photos = make('div', 'photos');
  photos.append(make('p', 'lead', '더 게임 어워드 역대 올해의 게임 수상작'));
  const strip = make('ul', 'strip');
  strip.setAttribute('aria-label', one('.closing-shots').getAttribute('aria-label'));
  const stills = all('.closing-shots li').map(li => {
    const image = one('img', li);
    const year = text('.closing-year', li);
    const work = text('b', li);
    return {image, url:image.getAttribute('src'), alt:image.alt, label:year + ' · ' + work, year, work};
  });
  stills.forEach((entry, i) => {
    const li = make('li', 'still');
    const a = imageLink(entry, stills, i);
    a.append(make('small', 'year', entry.year), make('b', 'game', entry.work));
    li.append(a);
    strip.append(li);
  });
  photos.append(strip);
  about.append(photos);
})();
