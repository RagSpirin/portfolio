// Each document includes all its scenes in HTML. Keep the original section IDs and base URL intact.
(() => {
  const root = document.getElementById('scene-lead');
  if (!root) return;

  // Reuse the resolved portfolio URL so the six different base paths also work on mirrors.
  const header = document.getElementById('scene-header');
  document.querySelectorAll('a[target="_blank"]').forEach(link => link.removeAttribute('target'));
  const back = header.querySelector('.resume-back');
  const brand = header.querySelector('.me');
  const home = document.createElement('a');
  const address = new URL(back.href);
  // 기본은 포트폴리오 홈(lab/home)으로 돌아간다. 이력서 미리보기(lab/preview)에서 들어온 경우에만 그쪽으로 돌려보낸다.
  // 주소에 from 이 없는 채로 바로 열어도(공개 주소, 공유한 링크) 옛 미리보기로 빠지지 않게 한다(12/23).
  const cameFrom = new URLSearchParams(location.search).get('from');
  let viaPreview = cameFrom === 'preview';
  try { if (!cameFrom && document.referrer) { const ref = new URL(document.referrer); viaPreview = ref.origin === location.origin && ref.pathname.includes('/lab/preview/'); } } catch (error) {}
  const island = !viaPreview;
  if(island) address.pathname=address.pathname.replace('/lab/preview/','/lab/home/');
  document.querySelectorAll('a[href]').forEach(a=>{
    const url=new URL(a.href);
    if(url.origin===location.origin && /\/lab\/(cc|sub\/[^/]+)\/index\.html$/.test(url.pathname)){
      url.searchParams.set('from',island?'island':'preview');a.href=url.href;
    }
  });
  address.hash = '';
  home.href = address.href;
  home.textContent = brand.textContent;
  home.setAttribute('aria-label', brand.textContent + (island ? ' 포트폴리오 처음으로' : ' 이력서 처음으로'));
  brand.replaceChildren(home);
  // 홈 머리줄과 같은 표식을 이름 앞에 둔다. 쪽을 오갈 때 머리줄이 달라 보이지 않게(12/22).
  home.insertAdjacentHTML('afterbegin','<svg class="sl-brand" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 20 4.6 13a5.1 5.1 0 0 1 7.4-7 5.1 5.1 0 0 1 7.4 7Z"/><path d="m10.5 8.7 4.2 2.8-4.2 2.8Z"/></svg>');
  const workLabel = island ? '포트폴리오' : '이력서';
  // 홈에서 바로 들어온 경우 "포트폴리오"는 뒤로 가기로 처리해 보던 자리로 돌아간다(새로 열면 맨 위로 가서 불편).
  let cameFromHome = false;
  try { cameFromHome = !!document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname === address.pathname && history.length > 1; } catch (error) {}
  if (cameFromHome) for (const link of document.querySelectorAll('#scene-header a.resume-back, #scene-end .sl-back-home')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.back();
    });
  }
  const kit = document.body.dataset.kit;
  const footerBack = document.querySelector('#scene-end .sl-back-home');
  const pages = header.querySelector('.sl-pages');
  pages.setAttribute('aria-label', '작업 목록');
  // The portfolio's project tabs, document switcher and footer follow the same order.
  const workOrder = ['cc','pinball','golem','axe'];
  if (island) {
    const links = new Map(Array.from(pages.querySelectorAll('a'), a => [new URL(a.href).pathname.split('/').at(-2), a]));
    // 맵 제작 사례는 커튼콜 다음에, AI 협업과 검증은 팀 관리 사이트 다음에 둔다.
    const ordered = ['cc', 'map', ...workOrder.slice(1), 'qa', 'council', 'studio', 'ai'].map(id => links.get(id)).filter(Boolean);
    pages.append(...ordered);
    const current = ordered.findIndex(a => a.hasAttribute('aria-current'));
    const [prev, next] = document.querySelectorAll('#scene-end nav > a');
    if (current >= 0 && prev && next) {
      const before = ordered[(current + ordered.length - 1) % ordered.length];
      const after = ordered[(current + 1) % ordered.length];
      prev.href = before.href;
      prev.textContent = '← 이전 ' + before.textContent;
      next.href = after.href;
      next.textContent = '다음 ' + after.textContent + ' →';
    }
  }
  footerBack.textContent = workLabel;
  back.href = footerBack.href = address.href;
  // Keep labels accessible. The static document uses text arrows if JS is unavailable.
  const paths = {
    pause:'M8 5v14 M16 5v14', play:'M7 4l13 8-13 8z',
    mail:'M3 5h18v14H3z M3 6l9 7 9-7',
    back:'M20 12H4m7-7-7 7 7 7', forward:'M4 12h16m-7-7 7 7-7 7',
    up:'M12 20V4m-7 7 7-7 7 7', down:'M12 4v16m-7-7 7 7 7-7',
    external:'M5 19 19 5 M6 5h13v13', close:'M6 6l12 12 M6 18 18 6',
    expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    index:'M4 6h1m4 0h11 M4 12h1m4 0h11 M4 18h1m4 0h11'
  };
  function icon(key) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'sl-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.dataset.icon = key;
    path.setAttribute('d', paths[key]);
    svg.append(path);
    return svg;
  }
  const arrows = {'←':'back','→':'forward','↓':'down','↑':'up','↗':'external','⤢':'expand','×':'close','▶':'play'};
  for (const link of document.querySelectorAll('#scene-lead .sl-actions > *, #scene-lead [data-enlarge], #scene-lead [data-close], #scene-lead .sl-index a, #scene-end nav a')) {
    const text = link.textContent.trim();
    const mark = text.match(/^[←▶]|[→↓↑↗⤢×]$/)?.[0];
    if (!mark) continue;
    const label = text.replace(mark, '').trim();
    if (text.startsWith(mark)) link.replaceChildren(icon(arrows[mark]), label);
    else link.replaceChildren(label, icon(arrows[mark]));
  }
  // 12/22 형락 님: 같은 쪽 안에서 아래로 뛰는 단추와 목차 줄은 뺀다. 바깥 자료와 화면을 여는 단추만 남긴다.
  const samePage = link => link.tagName === 'A' && link.hash && link.pathname === location.pathname;
  const actionRow = root.querySelector('.sl-actions');
  if (actionRow) {
    for (const item of actionRow.children) if (samePage(item)) item.hidden = true;
    const kept = [...actionRow.children].filter(item => !item.hidden);
    if (!kept.length) actionRow.hidden = true;
    else kept[0].classList.add('sl-main-action');
  }
  for (const link of document.querySelectorAll('#scene-end nav a')) if (samePage(link)) link.hidden = true;
  const jumpStrip = root.querySelector('.sl-index');
  if (jumpStrip && !jumpStrip.closest('.cc-guide')) jumpStrip.hidden = true;
  back.replaceChildren(icon('back'), workLabel);
  header.querySelector('.tbk').prepend(icon('mail'));
  root.querySelectorAll('.sl-play i').forEach(node => node.replaceChildren(icon('play')));
  root.querySelectorAll('.sl-zoom').forEach(node => node.replaceChildren(icon('expand')));
  const selected = pages.querySelector('[aria-current]');
  if (selected && pages.scrollWidth > pages.clientWidth) {
    const offset = selected.getBoundingClientRect().left - pages.getBoundingClientRect().left;
    pages.scrollLeft += offset - (pages.clientWidth - selected.offsetWidth) / 2;
  }

  // A single clock for the background, aura and assembly. A paused
  // scene only repaints when its layout, chapter or loaded assets change.
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.createElement('button');
  motion.type = 'button';
  motion.className = 'sl-motion';
  header.querySelector('.tbx').prepend(motion);
  const layers = new Set();
  let playing, frame = 0, previous = 0, elapsed = 0, sharedKit;
  function request() {
    if (layers.size && !frame && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (document.hidden) return;
    if (playing) request();
    if (playing && previous && now - previous < 32) return;
    const delta = playing && previous ? Math.min(60, now - previous) : 0;
    previous = playing ? now : 0;
    elapsed += delta;
    for (const draw of layers) {
      try { draw(elapsed, delta / 1000, playing); }
      catch (error) { layers.delete(draw); console.warn('배경 효과를 중단했습니다.', error); }
    }
  }
  window.pfAmbient ??= {
    // Slow only idle movement. Input feedback and chapter changes use real time.
    rate: .32,
    add(draw) { layers.add(draw); request(); },
    request,
    kit(loader, url) { return sharedKit ??= loader.loadAsync(url); }
  };
  html.style.setProperty('--sl-drift-rate', window.pfAmbient.rate);
  function setMotion(on) {
    playing = on;
    html.dataset.motion = on ? 'on' : 'off';
    motion.title = on ? '배경 움직임 멈추기' : '배경 움직임 켜기';
    motion.setAttribute('aria-label', motion.title);
    motion.replaceChildren(icon(on ? 'pause' : 'play'));
    previous = 0;
    window.pfAmbient.request();
  }
  function restoreMotion() {
    let option;
    try { option = localStorage.getItem('portfolio.motion') ?? localStorage.getItem('jhr-motion'); } catch {}
    setMotion(option ? option === 'on' : !reduced.matches);
  }
  motion.onclick = () => {
    setMotion(!playing);
    try { localStorage.setItem('portfolio.motion', html.dataset.motion); } catch {}
  };
  function visibility() {
    previous = 0;
    request();
  }
  restoreMotion();
  reduced.addEventListener('change', restoreMotion);
  window.addEventListener('storage', e => { if (e.key === 'portfolio.motion') restoreMotion(); });
  window.addEventListener('folio:motion', e => { if (typeof e.detail === 'boolean') setMotion(e.detail); });
  window.addEventListener('pageshow', restoreMotion);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('resize', request);

  // Start the article's fixed frosted backing below the lead, not behind it.
  const main = document.querySelector('main');
  function updateBacking() {
    // 12/22: 요약 띠(첫 화면 아래 칸)도 본문과 같은 단이라, 유리 판은 그 띠 위에서부터 깐다.
    const band = innerWidth > 1100 ? root.querySelector(':scope > .sl-box') : null;
    // 화면 배율(lab/scale.js)이 걸리면 화면 px 을 배치 px 로 바꿔 넘긴다.
    const zoom = parseFloat(getComputedStyle(document.body).zoom) || 1;
    const top = Math.round(Math.max(0, (band || main).getBoundingClientRect().top) / zoom) + 'px';
    if (main.style.getPropertyValue('--sl-start') !== top) main.style.setProperty('--sl-start', top);
    const hideIndex = Math.round(Math.max(0, main.getBoundingClientRect().top)) !== 0 || innerHeight + scrollY >= document.documentElement.scrollHeight - 95;
    if (find.hidden !== hideIndex) find.hidden = hideIndex;
  }

  const tabs = [...root.querySelectorAll('.sl-steps button')];
  const figures = [...root.querySelectorAll('.sl-stack figure')];
  const articles = [...root.querySelectorAll('.sl-stack article')];
  // Keep the original three scene numbers. The overview is the initial state.
  const full = root.querySelector('#cc-full,#pin-full');
  if (full) {
    tabs.push(full);
    root.querySelectorAll('.cc-thumb i,#cc-full i,#pin-full i').forEach(node => node.replaceChildren(icon('play')));
  }
  // Keep project, genre and contribution together, above the selected scene.
  const title = root.querySelector('.sl-kicker');
  title.setAttribute('role', 'heading');
  title.setAttribute('aria-level', '1');
  root.querySelector('.sl-line').prepend(title);
  // 그림이 도착하면 자리를 채우던 작은 바탕 그림을 걷는다(투명한 부분에 비치지 않게).
  root.querySelectorAll('img[style*="--ph"]').forEach(img => {
    const clear = () => img.style.removeProperty('--ph');
    if (img.complete && img.naturalWidth) clear(); else img.addEventListener('load', clear, {once:true});
  });
  figures.forEach((figure, i) => {
    const img = figure.querySelector('img');
    // Reuse the actual colour frame for light spill. Documents keep a neutral surround.
    if (!figure.querySelector('.sl-paper')) figure.style.setProperty('--echo', 'url("' + img.src + '")');
    if (kit !== 'axe') return;
    const mark = figure.querySelector('figcaption span').textContent.match(/\d+(?:\.\d+)?초/);
    if (!mark) return;
    const time = document.createElement('span');
    time.className = 'sl-time';
    time.textContent = mark[0];
    tabs[i].append(time);
  });
  const jump = root.querySelector('.sl-jump');
  const view = root.querySelector('#sl-view');
  const screen = view.querySelector('.sl-screen');
  const caption = view.querySelector('#sl-caption');
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'sl-scale';
  caption.after(zoom);
  const scalePhoto = () => {
    const enlarged = screen.classList.toggle('sl-enlarged');
    zoom.textContent = enlarged ? '화면 맞춤' : '더 크게';
    zoom.setAttribute('aria-pressed',String(enlarged));
    screen.scrollTo(0, 0);
  };
  zoom.onclick = scalePhoto;

  // A fragment-only href would otherwise navigate to the production page named in <base>.
  const here = hash => {
    const url = new URL(location.href);
    url.hash = hash;
    return url.href;
  };
  for (const a of document.querySelectorAll('#scene-lead a[href*="#"],#scene-end a[href*="#scene-lead"]')) {
    if (a.hash && !a.target) a.href = here(a.hash);
  }

  // 12/22 형락 님: 누른 단추는 화면의 그 자리에 그대로 있어야 한다. 여닫는 동안 브라우저의 스크롤 고정을 끄고
  // (켜 두면 아래 내용을 붙잡느라 화면이 튄다) 누른 단추의 화면 위치를 붙잡아 둔다.
  const topOf = el => {
    const move = getComputedStyle(el).transform;
    return el.getBoundingClientRect().top - (move === 'none' ? 0 : new DOMMatrix(move).m42);
  };
  let pressed = null, pinned = null, held = 0;
  document.addEventListener('click', e => {
    const el = e.target.closest?.('button,a,summary,[role=button]');
    pressed = el ? {el, top:topOf(el), time:performance.now()} : null;
  }, true);
  const release = () => { pinned = null; };
  addEventListener('wheel', release, {passive:true});
  addEventListener('touchmove', release, {passive:true});
  function pin() {
    const page = document.documentElement;
    page.style.overflowAnchor = 'none';
    clearTimeout(held);
    held = setTimeout(() => { page.style.overflowAnchor = ''; }, 800);
    if (!pressed || performance.now() - pressed.time > 500 || !pressed.el.getClientRects().length) return;
    const anchor = pressed.el;
    const state = pinned = {want:pressed.top, until:performance.now() + 600, shift:null};
    const tick = () => {
      if (pinned !== state || !anchor.getClientRects().length) return;
      const now = performance.now();
      let want = state.want;
      if (state.shift) {
        const t = Math.min(1, (now - state.shift.from) / state.shift.time);
        want -= state.shift.by * (1 - (1 - t) ** 3);
      }
      const off = topOf(anchor) - want;
      if (Math.abs(off) > (state.shift ? .75 : 24)) window.scrollBy({top:off, behavior:'instant'});
      if (now < state.until) requestAnimationFrame(tick);
      else pinned = null;
    };
    tick();
  }

  // Animate only the changing block. The surrounding page stays interactive.
  const folds = new WeakMap();
  function fold(panel, open, done) {
    pin();
    const start = panel.getBoundingClientRect().height;
    folds.get(panel)?.cancel();
    panel.hidden = false;
    panel.inert = !open;
    const end = open ? panel.offsetHeight : 0;
    const finish = () => {
      panel.hidden = !open;
      folds.delete(panel);
      done?.();
    };
    if (!playing || reduced.matches || !panel.animate || start === end) return finish();
    const motion = panel.animate([
      {height:start+'px', opacity:open ? 0.16 : 1, overflow:'clip'},
      {height:end+'px', opacity:open ? 1 : 0, overflow:'clip'}
    ], {duration:open ? 360 : 240, easing:'cubic-bezier(.22,.8,.3,1)'});
    folds.set(panel, motion);
    motion.onfinish = () => { if (folds.get(panel) === motion) finish(); };
  }
  // 12/22 형락 님: 펼친 칸과 크게 보기는 누른 곳 바로 아래에서 열고 화면은 옮기지 않는다.
  // 머리줄에 가렸거나 화면 아래로 거의 다 빠졌을 때만, 보일 만큼만 살짝 옮긴다.
  function reveal(panel) {
    const bounds = panel.getBoundingClientRect();
    const top = Math.max(0, header.getBoundingClientRect().bottom);
    let delta = 0;
    if (bounds.top < top) delta = bounds.top - top - 12;
    else if (innerHeight - bounds.top < 120) delta = 220 - (innerHeight - bounds.top);
    if (Math.abs(delta) < 5) return;
    const moving = playing && !reduced.matches;
    if (pinned) {
      const time = moving ? 280 : 1;
      pinned.shift = {by:delta, from:performance.now(), time};
      pinned.until = Math.max(pinned.until, performance.now() + time + 40);
    } else window.scrollBy({top:delta, behavior:moving ? 'smooth' : 'instant'});
  }

  const index = root.querySelector('.sl-index');
  index.parentNode.prepend(index);

  // The full document still starts with its original cover in print and without JS.
  const cover = main.firstElementChild;
  const original = document.createElement('button');
  original.type = 'button';
  original.className = 'sl-original';
  cover.classList.add('sl-cover');
  cover.id ||= 'sl-cover';
  document.body.dataset.top = '#scene-lead';
  original.setAttribute('aria-controls', cover.id);
  function showCover(open) {
    cover.classList.toggle('sl-open', open);
    original.setAttribute('aria-expanded', String(open));
    original.replaceChildren(open ? '원본 표지 접기' : '원본 표지 보기', icon(open ? 'up' : 'down'));
    if (!open) cover.querySelectorAll('video').forEach(video => video.pause());
  }
  original.addEventListener('click', () => {
    const open = original.getAttribute('aria-expanded') !== 'true';
    if (open && !cover.classList.contains('sl-open')) cover.hidden = true;
    showCover(true);
    original.setAttribute('aria-expanded',String(open));
    if (cover.contains(view)) collapse(false);
    fold(cover,open,() => { cover.hidden = false; cover.inert = false; showCover(open); });
  });
  index.parentNode.append(original);
  showCover(false);

  // The chapter list is already on the page. Return to it without a second menu.
  const find = document.createElement('button');
  find.type = 'button';
  find.className = 'sl-find';
  find.hidden = true;
  find.append(icon('index'), '목차', icon('up'));
  find.setAttribute('aria-label', '본문 목차로 돌아가기');
  root.append(find);
  updateBacking();
  new ResizeObserver(updateBacking).observe(root);
  window.addEventListener('scroll', updateBacking, {passive:true});
  find.addEventListener('click', () => {
    index.querySelector('a').focus({preventScroll:true});
    index.scrollIntoView({block:'start', behavior:playing && !reduced.matches ? 'smooth' : 'instant'});
  });

  // Both playable projects use one inline player. Picture and movie buttons
  // can share the same strip without implying that a still is a video.
  const reel = root.querySelector('#cc-player,#pin-player');
  const preview = root.querySelector('.sl-left .sl-stack');
  function revealPreview() {
    // A choice below the fold can leave the new frame behind the sticky header.
    const bounds = preview.getBoundingClientRect();
    const top = Math.max(0, header.getBoundingClientRect().bottom);
    if (bounds.top < top && bounds.height + 8 <= innerHeight - top) {
      window.scrollBy({top:bounds.top - top - 8, behavior:'instant'});
    }
  }
  let player;
  function stopClip(restoreFocus = false) {
    if (!player) return;
    const active = player;
    const figure = active.parentElement;
    player = null;
    active.pause();
    active.removeAttribute('src');
    active.load();
    figure.classList.remove('cc-playing');
    figure.querySelector('.cc-close').remove();
    active.remove();
    if (restoreFocus) figure.querySelector('.sl-media').focus({preventScroll:true});
  }
  function playClip(i) {
    if (root.contains(view) && opener) collapse(false);
    const figure = figures[i];
    const poster = figure.querySelector('.sl-media');
    const focusPlayer = document.activeElement === poster || tabs[i] === full;
    stopClip();
    reel.querySelector('.cc-file')?.remove();
    const video = document.createElement('video');
    player = video;
    video.controls = video.playsInline = true;
    video.poster = poster.querySelector('img').src;
    video.setAttribute('aria-label', poster.getAttribute('aria-label').replace(' 재생,', ','));
    const close = document.createElement('button');
    close.className = 'cc-close';
    close.type = 'button';
    close.setAttribute('aria-label', '영상 닫기');
    close.append('닫기', icon('close'));
    close.addEventListener('click', () => stopClip(true));
    video.addEventListener('error', () => {
      if (video !== player) return;
      const file = document.createElement('a');
      file.className = 'cc-file';
      file.href = poster.dataset.film;
      file.textContent = '재생이 안 되면 영상 파일 열기 ↗';
      file.rel = 'noopener';
      stopClip();
      figure.append(file);
    }, {once:true});
    video.src = poster.dataset.film;
    figure.classList.add('cc-playing');
    figure.append(video, close);
    if (focusPlayer) video.focus({preventScroll:true});
    video.play().catch(() => { /* Native controls remain available if playback needs a second gesture. */ });
    revealPreview();
  }
  if (reel) {
    reel.closest('.sl-left').addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !player || document.fullscreenElement) return;
      stopClip(true);
    });
    document.addEventListener('play', e => {
      if (!e.target.matches('video')) return;
      if (e.target !== player) player?.pause();
      main.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); });
    }, true);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement) player?.pause();
    }).observe(reel);
    window.addEventListener('pagehide', () => player?.pause());
  }
  function select(i, reveal = true) {
    if (!tabs[i]) return;
    if (opener && root.contains(view)) collapse(false);
    if (player && !figures[i].contains(player)) stopClip();
    tabs.forEach((tab, k) => {
      tab.setAttribute('aria-pressed', k === i);
      for (const node of [figures[k], articles[k]]) {
        node.toggleAttribute('inert', k !== i);
        node.setAttribute('aria-hidden', k !== i);
      }
    });
    const {target, action} = articles[i].dataset;
    // AI 협업 쪽은 글마다 제 단추(.sl-main-action)가 있어 함께 쓰는 이동 단추가 없다.
    if (jump) {
      jump.href = here(target);
      if (action) jump.replaceChildren(action, icon('down'));
    }
    if (reveal && !figures[i].querySelector('[data-film]')) revealPreview();
  }

  const activeIndex = () => tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');
  for (const button of root.querySelectorAll('[data-cycle]')) {
    const delta = Number(button.dataset.cycle);
    button.replaceChildren(icon(delta < 0 ? 'back' : 'forward'));
    button.addEventListener('click', () => select((activeIndex() + delta + tabs.length) % tabs.length));
  }
  function fromHash() {
    const found = /^#scene-(\d+)$/.exec(location.hash);
    if (found) {
      // Older bookmarks use the order before the introduction and event photo moved up.
      const old = Number(found[1]) - 1;
      const original = {golem:[1,2,3],council:[1,2,0]};
      select(original[kit]?.[old] ?? old, false);
    }
    const fragment = document.getElementById(location.hash.slice(1));
    if (fragment && cover.contains(fragment)) {
      showCover(true);
      fragment.scrollIntoView({block:'start'});
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      select(i);
      if (reel && figures[i].querySelector('[data-film]')) playClip(i);
    });
    tab.addEventListener('keydown', e => {
      const count = full?.getAttribute('aria-pressed') === 'true' ? tabs.length - 1 : tabs.length;
      const target = {ArrowLeft:(i + count - 1) % count,
        ArrowRight:(i + 1) % count, Home:0, End:count - 1}[e.key];
      if (target === undefined) return;
      e.preventDefault();
      tabs[target].focus({preventScroll:true});
      if (!reel) select(target);
    });
  });

  // One inline reader moves alongside the selected gallery or document.
  const stage = root.querySelector('.sl-stage');
  const closeView = view.querySelector('[data-close]');
  const gallery = document.createElement('nav');
  gallery.className = 'sl-photos';
  gallery.setAttribute('aria-label', '자료 탐색');
  caption.setAttribute('aria-live', 'polite');
  const source = document.createElement('a');
  source.className = 'sl-source';
  source.append('원본', icon('external'));
  zoom.before(source);
  screen.before(gallery);
  let opener, photoIndex, items = [];
  fromHash();
  window.addEventListener('hashchange', fromHash);
  const compare = root.querySelector('[data-compare]');
  const sheet = document.createElement('div');

  function collapse(restore = true) {
    const trigger = opener;
    if (!trigger) return;
    opener = null;
    trigger.setAttribute('aria-expanded', 'false');
    screen.querySelector('video')?.pause();
    fold(view, false, () => screen.replaceChildren());
    if (restore) {
      trigger.focus({preventScroll:true});
      reveal(trigger);
    }
  }
  function setup(trigger, id=view.id) {
    trigger.setAttribute('aria-expanded','false');
    trigger.setAttribute('aria-controls',id);
  }
  function changePhoto(index) {
    photoIndex = (index + items.length) % items.length;
    const item = items[photoIndex];
    const image = document.createElement('img');
    image.src = item.src;
    image.alt = item.alt;
    image.title = '눌러서 크기 전환';
    image.onclick = scalePhoto;
    caption.textContent = item.alt;
    screen.classList.remove('sl-enlarged');
    // data-fit="width": 높이에 맞추지 않고 제 폭(칸보다 넓으면 칸 폭)으로 연다. 세로로 긴 문서 캡처용.
    screen.classList.toggle('sl-fitw', item.fit === 'width');
    zoom.hidden = false;
    if (item.fit === 'width') {
      image.addEventListener('load', () => {
        // 쪽에 zoom 이 걸려 있으면 그만큼 나눠야 화면에서 제 크기가 된다.
        const scale = image.offsetWidth ? image.getBoundingClientRect().width / image.offsetWidth : 1;
        const natural = Math.round(image.naturalWidth / (scale || 1));
        image.style.setProperty('--natural', natural + 'px');
        // 제 크기로 다 보이는 그림은 더 키우지 않는다(늘리면 흐려진다).
        if (natural <= screen.clientWidth) {
          zoom.hidden = true;
          image.onclick = null;
          image.title = '';
          image.style.cursor = 'default';
        }
      }, {once:true});
    }
    screen.replaceChildren(image);
    screen.scrollTo(0, 0);
    zoom.textContent = '더 크게';
    zoom.setAttribute('aria-pressed','false');
    gallery.querySelectorAll('[data-photo]').forEach((tab,i) =>
      tab.setAttribute('aria-pressed', String(i === photoIndex)));
    if (items === notebook) {
      gallery.querySelector('output').textContent = (photoIndex + 1) + ' / ' + items.length;
    }
    if (playing && !reduced.matches) {
      image.animate([{opacity:.36,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:235,easing:'ease-out'});
    }
  }

  function browse(photos, index) {
    items = photos;
    gallery.hidden = photos.length < 2;
    if (photos === notebook) {
      for (const next of [false,true]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = next ? 'note-next' : 'note-prev';
        if (next) gallery.append(document.createElement('output'));
        if (next) button.append('다음', icon('forward'));
        else button.append(icon('back'), '이전');
        button.onclick = () => changePhoto(photoIndex + (next ? 1 : -1));
        gallery.append(button);
      }
    } else if (photos.length > 1) {
      photos.forEach((photo, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.photo = i;
        button.textContent = photo.label;
        button.onclick = () => changePhoto(i);
        gallery.append(button);
      });
    }
    changePhoto(index);
  }
  function expand(trigger, after, draw) {
    if (opener === trigger) return collapse();
    if (opener) {
      opener.setAttribute('aria-expanded','false');
      screen.querySelector('video')?.pause();
      view.hidden = true;
    }
    if (compare?.getAttribute('aria-expanded') === 'true') toggleCompare(false);
    player?.pause();
    opener = trigger;
    trigger.setAttribute('aria-expanded','true');
    if (inside.has(after) || after.matches('.docs-list-rows > li,.notebook,.sl-cover')) after.append(view);
    else after.after(view);
    source.hidden = zoom.hidden = gallery.hidden = true;
    screen.classList.remove('sl-enlarged');
    screen.replaceChildren();
    gallery.replaceChildren();
    items = [];
    draw();
    zoom.hidden = items.length === 0;
    fold(view, true);
    closeView.focus({preventScroll:true});
    reveal(view);
  }
  closeView.onclick = () => collapse();
  view.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.fullscreenElement) {
      e.preventDefault();
      collapse();
      return;
    }
    if (items.length < 2 || e.altKey || e.ctrlKey || e.metaKey || screen.classList.contains('sl-enlarged')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    changePhoto(photoIndex + (e.key === 'ArrowLeft' ? -1 : 1));
    gallery.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  });
  let touch;
  screen.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  screen.addEventListener('touchend', event => {
    if (!touch || items.length < 2 || screen.classList.contains('sl-enlarged')) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) changePhoto(photoIndex + (dx < 0 ? 1 : -1));
  }, {passive:true});

  const photos = (kit === 'pinball' ? figures.slice(0,-1) : figures).map((figure,i) => {
    const img = figure.querySelector('img');
    const tab = tabs[i];
    const label = kit === 'cc' ? tab.querySelector('.cc-clip-name')?.textContent || '공연장'
      : [...tab.querySelectorAll('span')].map(s => s.textContent).join(' ');
    // 첫 장면에는 읽히는 크기로 자른 그림을 두고, 크게 보기에서는 data-full 의 전체 그림을 연다.
    return {src:img.dataset.full ? new URL(img.dataset.full, document.baseURI).href : img.src,alt:img.alt,label,fit:img.dataset.fit};
  });
  root.querySelectorAll('.sl-media:not([data-film]),[data-enlarge]').forEach(trigger => setup(trigger));
  root.addEventListener('click', event => {
    const trigger = event.target.closest('.sl-media,[data-enlarge]');
    if (!trigger) return;
    const index = figures.indexOf(trigger.closest('figure'));
    if (trigger.dataset.film) {
      playClip(index);
      return;
    }
    const anchor = matchMedia('(max-width:760px)').matches ? preview : stage;
    expand(trigger, anchor, () => browse(photos,index));
  });

  function toggleCompare(open) {
    if (open && opener) collapse(false);
    compare.setAttribute('aria-expanded', String(open));
    fold(sheet, open);
    if (open) {
      sheet.querySelector('button').focus({preventScroll:true});
      reveal(sheet);
    } else compare.focus({preventScroll:true});
  }
  if (compare) {
    sheet.id = 'sl-compare';
    sheet.hidden = true;
    sheet.setAttribute('role','region');
    sheet.setAttribute('aria-label','PlayStation 공식 전투 가이드 네 장면 비교');
    setup(compare, sheet.id);
    const bar = document.createElement('header');
    const close = document.createElement('button');
    close.type = 'button';
    close.append('접기', icon('up'));
    close.onclick = () => { toggleCompare(false); reveal(compare); };
    bar.append('공식 전투 가이드, 네 장면 비교', close);
    const grid = document.createElement('div');
    photos.forEach((photo,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      const image = document.createElement('img');
      image.src = photo.src;
      image.alt = '';
      const label = document.createElement('span');
      const time = tabs[i].querySelector('.sl-time').cloneNode(true);
      label.append(time, photo.alt.split(', ').at(-1), icon('forward'));
      button.append(image, label);
      button.onclick = () => {
        toggleCompare(false);
        select(i);
        tabs[i].focus({preventScroll:true});
      };
      grid.append(button);
    });
    sheet.append(bar,grid);
    stage.after(sheet);
    sheet.addEventListener('keydown', event => { if (event.key === 'Escape') close.click(); });
    compare.addEventListener('click', () => toggleCompare(compare.getAttribute('aria-expanded') !== 'true'));
  }

  const notes = [...main.querySelectorAll('.note-gallery a')];
  const notebook = notes.map(a => ({src:a.href,alt:a.querySelector('span').textContent}));
  const allNotes = root.querySelector('[data-all-notes]');
  if (allNotes) {
    setup(allNotes);
    allNotes.onclick = () => expand(allNotes, stage, () => browse(notebook,0));
  }

  // Insert after the current row, not inside a thumbnail or its caption.
  function wideRow(link) {
    return link.closest([
      '.cc-comparison','.docs-list-rows > li','.note-gallery','.sequence','.reel-grid','.story-view','.tl-shots',
      '.case-feature','.archive-grid','.level-plan-body','.route-zones-head','.zone','.pursuer-shots',
      '.chase-review','.pm-step-shots','.doc-originals','.level-source','.pin-loop-photos',
      '.pin-board-photos','.examples','.cue-sheet','.shot-row','.sl-cover'
    ].join(','))
      || link.closest('figure') || link;
  }
  // 12/22 형락 님: 크게 보기는 누른 그림 바로 아래에서 연다. 구역 전체의 끝이 아니라, 누른 그림이
  // 놓인 가로줄(본문 폭을 거의 다 쓰는 가장 가까운 묶음)의 바로 아래가 자리다.
  const beside = el => {
    const c = getComputedStyle(el);
    return c.display.includes('grid') ? c.gridTemplateColumns.split(' ').length > 1
      : c.display.includes('flex') && !c.flexDirection.startsWith('column');
  };
  const inside = new WeakSet();
  function row(link) {
    const wide = wideRow(link);
    if (wide === link || wide.matches('.docs-list-rows > li,.notebook,.sl-cover')) return wide;
    const full = wide.getBoundingClientRect().width * .7;
    let block = link.closest('figure') || link;
    if (!wide.contains(block)) return wide;
    while (block !== wide) {
      const parent = block.parentElement;
      const flow = getComputedStyle(block).display;
      if (!flow.startsWith('inline') && block.getBoundingClientRect().width >= full && !beside(parent)) break;
      // 여러 줄짜리 격자 안이면 격자 끝이 아니라 누른 그림이 있는 줄의 끝에 둔다(크게 보기는 한 줄을 통째로 씀).
      if (getComputedStyle(parent).display.includes('grid') && beside(parent)) {
        const cells = [...parent.children].filter(cell => cell !== view && cell.getClientRects().length);
        if (cells.every(cell => getComputedStyle(cell).gridRowStart === 'auto')) {
          const floor = block.getBoundingClientRect().bottom - 2;
          const last = cells.filter(cell => cell.getBoundingClientRect().top < floor).pop();
          if (last && last !== cells.at(-1)) return last;
        }
      }
      // 옆 칸이 훨씬 길어 줄 끝이 멀면, 그림 칸이 충분히 넓을 때 그 칸 안(그림 바로 아래)에서 연다.
      if (beside(parent) && !flow.startsWith('inline') && block.getBoundingClientRect().width >= 600 &&
          parent.getBoundingClientRect().bottom - block.getBoundingClientRect().bottom > 150) {
        inside.add(block);
        return block;
      }
      block = parent;
    }
    return block;
  }
  for (const link of main.querySelectorAll('a[href]')) {
    if (link.closest('video') || !(link.dataset.original || /\.(webp|jpe?g|png|mp4)(\?|$)/i.test(link.href))) continue;
    setup(link);
    if (!link.querySelector('img') && link.textContent.trim().endsWith('↗')) {
      link.replaceChildren(link.textContent.trim().slice(0,-1).trim(), icon('down'));
    }
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      expand(link, row(link), () => {
        if (notes.includes(link)) return browse(notebook,notes.indexOf(link));
        const label = link.dataset.title || link.querySelector('img')?.alt || link.dataset.description ||
          link.textContent.replace('↗','').trim();
        caption.textContent = label;
        source.href = link.href;
        source.hidden = false;
        if (link.dataset.original) {
          const frame = document.createElement('iframe');
          frame.src = link.dataset.original;
          frame.title = label;
          frame.allowFullscreen = true;
          screen.append(frame);
        } else if (/\.mp4(\?|$)/i.test(link.href)) {
          const video = document.createElement('video');
          video.controls = video.playsInline = true;
          video.setAttribute('aria-label',label);
          video.src = link.href;
          screen.append(video);
          video.play().catch(() => {});
        } else {
          const alt = link.dataset.description || link.querySelector('img')?.alt || link.closest('figure')?.querySelector('img')?.alt || label;
          browse([{src:link.href,alt,fit:link.dataset.fit}],0);
        }
      });
    });
  }
  // Fold a native details block to its actual summary height before closing it.
  for (const details of main.querySelectorAll('details')) {
    const summary = details.querySelector('summary');
    let animation, closing = false;
    summary.addEventListener('click', event => {
      if (!playing || reduced.matches || !details.animate || event.target.closest('a,button')) return;
      event.preventDefault();
      const start = details.offsetHeight;
      animation?.cancel();
      closing = details.open && !closing;
      details.open = !closing;
      const end = details.offsetHeight;
      details.open = true;
      animation = details.animate([
        {height:start+'px',overflow:'clip',boxSizing:'border-box'},
        {height:end+'px',overflow:'clip',boxSizing:'border-box'}
      ], {duration:closing ? 240 : 360,easing:'cubic-bezier(.22,.8,.3,1)'});
      animation.onfinish = () => {
        if (closing) {
          if (details.contains(view)) collapse(false);
          details.open = false;
        }
        closing = false;
      };
    });
  }
  // Keep the existing document categories and animate their inline lists.
  const cards = [...main.querySelectorAll('.docs-card')];
  cards.forEach(card => card.addEventListener('click', () => {
    const opening = card.getAttribute('aria-expanded') !== 'true';
    for (const option of cards) {
      const on = opening && option === card;
      if (on === (option.getAttribute('aria-expanded') === 'true')) continue;
      const panel = document.getElementById(option.getAttribute('aria-controls'));
      if (panel.contains(view)) collapse(false);
      option.setAttribute('aria-expanded',String(on));
      option.querySelector('.docs-card-toggle').textContent = on ? '접기' : '펼치기';
      fold(panel,on);
      if(on)reveal(panel);
    }
  }));
})();
