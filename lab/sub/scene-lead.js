// Each document includes all its scenes in HTML. Keep the original section IDs and base URL intact.
(() => {
  const root = document.getElementById('scene-lead');
  if (!root) return;

  // Reuse the resolved portfolio URL so the six different base paths also work on mirrors.
  const header = document.getElementById('scene-header');
  const back = header.querySelector('.resume-back');
  const brand = header.querySelector('.me');
  const home = document.createElement('a');
  const address = new URL(back.href);
  const island = new URLSearchParams(location.search).get('from') === 'island';
  if(island){
    address.pathname=address.pathname.replace('/lab/preview/','/lab/home/');
    document.querySelectorAll('a[href]').forEach(a=>{
      const url=new URL(a.href);
      if(url.origin===location.origin && /\/lab\/(cc|sub\/[^/]+)\/index\.html$/.test(url.pathname)){
        url.searchParams.set('from','island');a.href=url.href;
      }
    });
  }
  address.hash = '';
  home.href = address.href;
  home.textContent = brand.textContent;
  home.setAttribute('aria-label', brand.textContent + (island ? ' 포트폴리오 처음으로' : ' 이력서 처음으로'));
  brand.replaceChildren(home);
  const workLabel = island ? '포트폴리오' : '이력서';
  const kit = document.body.dataset.kit;
  const footerBack = document.querySelector('#scene-end .sl-back-home');
  const pages = header.querySelector('.sl-pages');
  pages.setAttribute('aria-label', '작업 목록');
  // The portfolio's project tabs, document switcher and footer follow the same order.
  const workOrder = ['cc','pinball','golem','axe'];
  if (island) {
    const links = new Map(Array.from(pages.querySelectorAll('a'), a => [new URL(a.href).pathname.split('/').at(-2), a]));
    const ordered = [...workOrder, 'qa', 'council'].map(id => links.get(id)).filter(Boolean);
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
  let playing, blocked = false, frame = 0, previous = 0, elapsed = 0, sharedKit;
  function request() {
    if (!frame && !document.hidden && !blocked) frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (document.hidden || blocked) return;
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
  window.pfAmbient = {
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
    request();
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
    blocked = Boolean(document.querySelector('dialog[open]'));
    previous = 0;
    request();
  }
  restoreMotion();
  reduced.addEventListener('change', restoreMotion);
  window.addEventListener('storage', e => { if (e.key === 'portfolio.motion') restoreMotion(); });
  window.addEventListener('folio:motion', e => { if (typeof e.detail === 'boolean') setMotion(e.detail); });
  window.addEventListener('pageshow', restoreMotion);
  document.addEventListener('visibilitychange', visibility);
  new MutationObserver(visibility).observe(document.body, {subtree:true, attributeFilter:['open']});
  window.addEventListener('resize', request);

  // Start the article's fixed frosted backing below the lead, not behind it.
  const main = document.querySelector('main');
  function updateBacking() {
    const top = Math.round(Math.max(0, main.getBoundingClientRect().top)) + 'px';
    if (main.style.getPropertyValue('--sl-start') !== top) main.style.setProperty('--sl-start', top);
    const hideIndex = top !== '0px' || innerHeight + scrollY >= document.documentElement.scrollHeight - 95;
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
    if (!enlarged) screen.scrollTo(0, 0);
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

  // Offer chapter navigation once the inline index has left the viewport.
  // Only mount its links while open. They reuse the resolved URL (including ?from=island).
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
  original.addEventListener('click', () => showCover(!cover.classList.contains('sl-open')));
  index.parentNode.append(original);
  showCover(false);

  const find = document.createElement('button');
  find.type = 'button';
  find.className = 'sl-find';
  find.hidden = true;
  find.append(icon('index'), '목차');
  find.setAttribute('aria-haspopup', 'dialog');
  find.setAttribute('aria-label', '본문 목차 열기');
  const directory = document.createElement('dialog');
  directory.id = 'sl-directory';
  directory.setAttribute('aria-label', '본문 목차');
  const directoryTitle = document.createElement('div');
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.setAttribute('aria-label', '목차 닫기');
  dismiss.append(icon('close'));
  directoryTitle.append(root.querySelector('.sl-kicker').textContent + ' 목차', dismiss);
  directory.append(directoryTitle);
  root.append(find, directory);
  updateBacking();
  new ResizeObserver(updateBacking).observe(root);
  window.addEventListener('scroll', updateBacking, {passive:true});
  find.addEventListener('click', () => {
    const chapters = index.cloneNode(true);
    chapters.className = 'sl-chapters';
    let active, closest = -Infinity;
    for (const link of chapters.querySelectorAll('a')) {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) continue;
      const y = target.getBoundingClientRect().top;
      if (y < innerHeight * .35 && y >= closest) {
        active = link;
        closest = y;
      }
    }
    active?.setAttribute('aria-current', 'location');
    directory.replaceChildren(directoryTitle, chapters);
    directory.showModal();
    active?.focus();
  });
  directory.addEventListener('click', event => {
    if (event.target === directory || event.target.closest('a,button')) directory.close();
  });
  directory.addEventListener('close', () => directory.replaceChildren(directoryTitle));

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
      file.target = '_blank';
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
      if (e.target === player) main.querySelectorAll('video').forEach(v => v.pause());
      else if (e.target.matches('video')) player?.pause();
    }, true);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement) player?.pause();
    }).observe(reel);
    window.addEventListener('pagehide', () => player?.pause());
  }
  function select(i, reveal = true) {
    if (!tabs[i]) return;
    if (player && !figures[i].contains(player)) stopClip();
    tabs.forEach((tab, k) => {
      tab.setAttribute('aria-pressed', k === i);
      for (const node of [figures[k], articles[k]]) {
        node.toggleAttribute('inert', k !== i);
        node.setAttribute('aria-hidden', k !== i);
      }
    });
    const {target, action} = articles[i].dataset;
    jump.href = here(target);
    if (action) jump.replaceChildren(action, icon('down'));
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
  fromHash();
  window.addEventListener('hashchange', fromHash);

  // Compare full-size stills directly. Browsing a photo never starts a film.
  const gallery = document.createElement('nav');
  gallery.className = 'sl-photos';
  gallery.setAttribute('aria-label', '작품 사진 탐색');
  const photos = kit === 'pinball' ? figures.slice(0, -1) : figures;
  let photoIndex = 0;
  function showPhoto(i) {
    photoIndex = (i + photos.length) % photos.length;
    const img = photos[photoIndex].querySelector('img');
    const photo = document.createElement('img');
    photo.alt = caption.textContent = img.alt;
    photo.src = img.src;
    photo.title = '눌러서 크기 전환';
    photo.addEventListener('click', scalePhoto);
    screen.classList.remove('sl-enlarged');
    screen.replaceChildren(photo);
    screen.scrollTo(0,0);
    zoom.textContent = '더 크게';
    for (const [k, b] of [...gallery.children].entries()) b.setAttribute('aria-pressed', String(k === photoIndex));
  }
  for (const i of photos.keys()) {
    const tab = tabs[i];
    const b = document.createElement('button');
    b.type = 'button';
    if (kit === 'cc') b.textContent = tab.querySelector('.cc-clip-name')?.textContent || '공연장';
    else for (const span of tab.querySelectorAll('span')) b.append(span.cloneNode(true));
    b.onclick = () => showPhoto(i);
    gallery.append(b);
  }
  caption.setAttribute('aria-live', 'polite');
  screen.before(gallery);
  // Reserve the exact control height, even after late font loads or device rotation.
  function fitViewer(dialog, bars) {
    const fit = new ResizeObserver(() => {
      if (!dialog.open) return;
      const height = bars.reduce((sum, bar) => sum + bar.offsetHeight, 0);
      dialog.style.setProperty('--viewer-chrome', height + 'px');
    });
    bars.forEach(bar => fit.observe(bar));
  }
  fitViewer(view, [caption.parentElement, gallery]);
  const notes = document.getElementById('note-view');
  if (notes) {
    fitViewer(notes, [notes.querySelector('.note-toolbar'), notes.querySelector('.note-prev')]);
    const openNotes = root.querySelector('[data-all-notes]');
    openNotes?.addEventListener('click', () => {
      // Keep the existing public, redacted six-photo viewer and restore focus to its opener.
      notes.addEventListener('close', () => openNotes.focus({preventScroll:true}), {once:true});
      document.querySelector('.note-gallery a').click();
    });
  }
  const compare = root.querySelector('[data-compare]');
  if (compare) {
    const sheet = document.createElement('dialog');
    sheet.id = 'sl-compare';
    sheet.setAttribute('aria-label', 'PlayStation 공식 전투 가이드 네 장면 비교');
    const bar = document.createElement('header');
    const close = document.createElement('button');
    close.type = 'button';
    close.append('닫기', icon('close'));
    close.onclick = () => sheet.close();
    bar.append('공식 전투 가이드 · 네 장면 비교', close);
    const grid = document.createElement('div');
    for (const [i, frame] of photos.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      const image = frame.querySelector('img').cloneNode();
      const label = document.createElement('span');
      const time = tabs[i].querySelector('.sl-time').cloneNode(true);
      label.append(time, image.alt.split(' · ').at(-1), icon('forward'));
      image.alt = '';
      button.append(image, label);
      button.onclick = () => {
        sheet.close();
        select(i);
        tabs[i].focus({preventScroll:true});
      };
      grid.append(button);
    }
    sheet.append(bar, grid);
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
    root.append(sheet);
    compare.addEventListener('click', () => sheet.showModal());
  }
  view.addEventListener('keydown', e => {
    if (gallery.hidden || e.altKey || e.ctrlKey || e.metaKey || screen.classList.contains('sl-enlarged')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    showPhoto(photoIndex + (e.key === 'ArrowLeft' ? -1 : 1));
    gallery.children[photoIndex].focus({preventScroll:true});
  });

  // Only create a video after the visitor asks to play it. Closing also stops the audio.
  root.addEventListener('click', e => {
    const trigger = e.target.closest('.sl-media,[data-film],[data-enlarge]');
    if (!trigger) return;
    const img = trigger.closest('figure')?.querySelector('img');
    const film = trigger.dataset.film;
    if (reel && film && reel.contains(trigger)) {
      playClip(figures.indexOf(trigger.closest('figure')));
      return;
    }
    player?.pause();
    gallery.hidden = Boolean(film);
    zoom.hidden = Boolean(film);
    zoom.textContent = '더 크게';
    caption.textContent = img?.alt || title.textContent + ' · 플레이 영상';
    if (film) {
      const player = document.createElement('video');
      player.controls = true;
      player.playsInline = true;
      player.autoplay = true;
      player.setAttribute('aria-label', caption.textContent);
      if (img) player.poster = img.src;
      player.src = film;
      player.addEventListener('error', () => {
        const message = document.createElement('p');
        const link = document.createElement('a');
        link.href = player.src;
        link.textContent = '영상 파일 열기 ↗';
        link.target = '_blank';
        link.rel = 'noopener';
        message.append('영상을 재생할 수 없습니다. ', link);
        player.replaceWith(message);
      }, {once:true});
      screen.replaceChildren(player);
    } else {
      showPhoto(figures.indexOf(trigger.closest('figure')));
    }
    view.showModal();
  });
  view.querySelector('[data-close]').onclick = () => view.close();
  view.addEventListener('click', e => { if (e.target === view) view.close(); });
  view.addEventListener('close', () => {
    screen.querySelector('video')?.pause();
    screen.replaceChildren();
    screen.classList.remove('sl-enlarged');
  });
})();
