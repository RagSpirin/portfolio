/* Native image links and full articles remain accessible without script. */
(() => {
  const section = document.getElementById('capabilities');
  const list = section?.querySelector('.case-browser');
  if (!list) return;
  const mobile = matchMedia('(max-width: 820px)');
  const controls = [...list.querySelectorAll('h3 > button')];
  const panels = controls.map(control => document.getElementById(control.getAttribute('aria-controls')));

  function select(current, align = false) {
    controls.forEach((control, i) => {
      control.setAttribute('aria-expanded', String(current === control));
      panels[i].hidden = current !== control;
    });
    if (align) {
      const target = mobile.matches ? current : section;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function fromHash() {
    const target = controls.find(control => '#' + control.id === location.hash);
    if (target) select(target, true);
  }

  // Keep the old #skill-… links working, including links from other pages.
  select(controls[0]);
  list.classList.add('cases-ready');
  mobile.addEventListener('change', () => {
    if (!mobile.matches && panels.every(panel => panel.hidden)) select(controls[0]);
  });
  controls.forEach((control, i) => {
    control.addEventListener('click', () => {
      if (mobile.matches && !panels[i].hidden) {
        select(null);
        history.replaceState(history.state, '', '#capabilities');
        return;
      }
      select(control, mobile.matches || list.getBoundingClientRect().top < 65);
      history.replaceState(history.state, '', '#' + control.id);
    });
    control.addEventListener('keydown', event => {
      const index = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: controls.length - 1 }[event.key];
      if (index === undefined) return;
      event.preventDefault();
      controls[(index + controls.length) % controls.length].focus();
    });
  });

  const viewer = document.createElement('dialog');
  viewer.className = 'case-viewer';
  viewer.setAttribute('aria-label', '기획 사례 자료 확대');
  viewer.innerHTML = `
    <form method="dialog"><a target="_blank" rel="noopener">원본 열기 ↗</a>
      <button type="submit" autofocus>닫기 ✕</button></form>
    <img alt="">
    <div>
      <button type="button" aria-label="이전 자료">←</button>
      <p aria-live="polite"></p>
      <button type="button" aria-label="다음 자료">→</button>
    </div>`;
  document.body.append(viewer);
  const [previous, next] = viewer.querySelectorAll('div > button');
  let step;
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });

  const plainClick = e => !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.button === 0;
  for (const gallery of list.querySelectorAll('figure')) {
    const links = [...gallery.querySelectorAll('a')];
    const thumbs = document.createElement('div');
    thumbs.className = 'case-thumbs';
    thumbs.append(...links);
    const cover = document.createElement('a');
    cover.className = 'case-cover';
    cover.innerHTML = '<img loading="lazy" alt=""><span aria-hidden="true">확대 ↗</span>';
    const caption = document.createElement('figcaption');
    caption.setAttribute('aria-live', 'polite');
    gallery.append(cover, thumbs, caption);

    let current;
    function setImage(index) {
      current = (index + links.length) % links.length;
      const link = links[current];
      const image = link.querySelector('img');
      const desc = image.alt;
      const label = (current + 1) + ' / ' + links.length + '　' + desc;
      cover.href = link.href;
      cover.setAttribute('aria-label', desc + ' 확대');
      cover.firstElementChild.src = image.src;
      if (viewer.open) {
        viewer.querySelector('img').src = link.href;
        viewer.querySelector('img').alt = desc;
        viewer.querySelector('a').href = link.href;
        viewer.querySelector('p').textContent = label;
      }
      caption.textContent = label;
      links.forEach(item => {
        if (item === link) item.setAttribute('aria-current', 'true');
        else item.removeAttribute('aria-current');
      });
    }

    links.forEach((link, i) => {
      link.title = link.querySelector('img').alt;
      link.addEventListener('click', e => {
        if (!plainClick(e)) return;
        e.preventDefault();
        setImage(i);
      });
    });
    cover.addEventListener('click', e => {
      if (!plainClick(e) || !viewer.showModal) return;
      e.preventDefault();
      step = delta => setImage(current + delta);
      viewer.showModal();
      step(0);
    });
    setImage(0);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
