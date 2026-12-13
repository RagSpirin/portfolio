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
  const key = {pinball:'pin', golem:'go', council:'co'}[kit] || kit;
  const footerBack = document.querySelector('#scene-end a[href$="#work"]');
  back.lastChild.textContent = ' ' + workLabel;
  header.querySelector('.sl-pages').setAttribute('aria-label', '작업 목록');
  footerBack.textContent = workLabel;
  address.hash = island ? ({cc:'work-0',pin:'work-1',go:'work-2',axe:'work-3'}[key] || 'career') : 'work-' + key;
  back.href = footerBack.href = address.href;
  // A single clock for the background, aura, assembly and character. A paused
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
    previous = 0;
    request();
  }
  function restoreMotion() {
    let option;
    try { option = localStorage.getItem('jhr-motion'); } catch {}
    setMotion(option ? option === 'on' : !reduced.matches);
  }
  motion.onclick = () => {
    setMotion(!playing);
    try { localStorage.setItem('jhr-motion', html.dataset.motion); } catch {}
  };
  function visibility() {
    blocked = Boolean(document.querySelector('dialog[open]'));
    previous = 0;
    request();
  }
  restoreMotion();
  reduced.addEventListener('change', restoreMotion);
  window.addEventListener('storage', e => { if (e.key === 'jhr-motion') restoreMotion(); });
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
  }
  updateBacking();
  new ResizeObserver(updateBacking).observe(root);
  window.addEventListener('scroll', updateBacking, {passive:true});

  const tabs = [...root.querySelectorAll('.sl-steps button')];
  const figures = [...root.querySelectorAll('.sl-stack figure')];
  const articles = [...root.querySelectorAll('.sl-stack article')];
  // Link the placement example to the board walkthrough and the retest to the dated journal.
  const related = {pinball: {parts:'overview'}, qa: {'index-title':'lessons-title'}}[kit];
  for (const article of articles) {
    const target = related?.[article.dataset.target];
    if (target && document.getElementById(target)) article.dataset.target = target;
  }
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

  function select(i) {
    if (!tabs[i]) return;
    if (playing && tabs[i].getAttribute('aria-pressed') !== 'true') {
      const r = tabs[i].getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        window.pfAura?.wave(r.left + r.width / 2, r.top + r.height / 2, '#90e8ff', 1.15);
      }
    }
    tabs.forEach((tab, k) => {
      tab.setAttribute('aria-pressed', k === i);
      for (const node of [figures[k], articles[k]]) {
        node.toggleAttribute('inert', k !== i);
        node.setAttribute('aria-hidden', k !== i);
      }
    });
    jump.href = here(articles[i].dataset.target);
  }

  function fromHash() {
    const found = /^#scene-(\d+)$/.exec(location.hash);
    if (found) select(Number(found[1]) - 1);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      select(i);
      history.replaceState(history.state, '', here('scene-' + (i + 1)));
    });
    tab.addEventListener('keydown', e => {
      const target = {ArrowLeft:(i + tabs.length - 1) % tabs.length,
        ArrowRight:(i + 1) % tabs.length, Home:0, End:tabs.length - 1}[e.key];
      if (target === undefined) return;
      e.preventDefault();
      tabs[target].focus({preventScroll:true});
      tabs[target].click();
    });
  });
  fromHash();
  window.addEventListener('hashchange', fromHash);

  // Only create a video after the visitor asks to play it. Closing also stops the audio.
  root.addEventListener('click', e => {
    const trigger = e.target.closest('.sl-media,[data-film],[data-enlarge]');
    if (!trigger) return;
    const img = trigger.closest('figure')?.querySelector('img');
    const film = trigger.dataset.film;
    const player = document.createElement(film ? 'video' : 'img');
    zoom.hidden = Boolean(film);
    zoom.textContent = '더 크게';
    caption.textContent = img?.alt || 'DOLL EYE PINBALL · 게임플레이';
    if (film) {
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
    } else {
      player.alt = img.alt;
      player.src = img.src;
      player.title = '눌러서 원본 크기 전환';
      player.addEventListener('click', scalePhoto);
    }
    screen.replaceChildren(player);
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
