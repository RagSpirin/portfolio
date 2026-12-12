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
  address.hash = '';
  home.href = address.href;
  home.textContent = brand.textContent;
  home.setAttribute('aria-label', brand.textContent + ' 포트폴리오 홈');
  brand.replaceChildren(home);
  const workLabel = '작업 선택';
  const kit = document.body.dataset.kit;
  const key = {pinball:'pin', golem:'go', council:'co'}[kit] || kit;
  const footerBack = document.querySelector('#scene-end a[href$="#work"]');
  back.lastChild.textContent = ' ' + workLabel;
  header.querySelector('.sl-pages').setAttribute('aria-label', '작업 목록');
  footerBack.textContent = workLabel;
  address.hash = 'work-' + key;
  back.href = footerBack.href = address.href;
  try {
    if (localStorage.getItem('jhr-motion') === 'off') document.documentElement.dataset.motion = 'off';
  } catch {}

  const tabs = [...root.querySelectorAll('.sl-steps button')];
  const figures = [...root.querySelectorAll('.sl-stack figure')];
  const articles = [...root.querySelectorAll('.sl-stack article')];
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
