(() => {
  const root = document.getElementById('interests');
  if (!root) return;
  const nav = root.querySelector('.journal-tabs');
  const tabs = [...nav.querySelectorAll('button')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function select(index, focus = false) {
    if (index < 0) return;
    tabs.forEach((tab, i) => {
      const active = index === i;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (focus) tabs[index].focus({preventScroll: true});
  }
  function indexFor(hash) {
    const anchor = document.getElementById(hash.slice(1));
    return anchor ? panels.findIndex(panel => panel.contains(anchor)) : -1;
  }
  function switchTo(i) {
    select(i, true);
    if (indexFor(location.hash) >= 0) {
      history.replaceState(history.state, '', '#' + panels[i].id);
    }
  }
  tabs.forEach((tab, i) => {
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => switchTo(i));
    tab.addEventListener('keydown', event => {
      const keys = {ArrowLeft: (i - 1 + tabs.length) % tabs.length,
        ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1};
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      switchTo(keys[event.key]);
    });
  });
  nav.hidden = false;
  select(Math.max(0, indexFor(location.hash)));

  // A link to a specific shelf must reveal its panel before the anchor scrolls.
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    select(indexFor(a.hash));
  }, true);
  window.addEventListener('hashchange', () => {
    const i = indexFor(location.hash);
    if (i < 0 || !panels[i].hidden) return;
    select(i);
    panels[i].scrollIntoView({block: 'start'});
  });

  const profile = root.querySelector('#watcha-profile-view');
  root.querySelector('[aria-controls="watcha-profile-view"]').addEventListener('click', () => profile.showModal());

  // Each spine uses the edge of its own cover, without extra image requests.
  root.querySelectorAll('.pick-card-cover img').forEach(img => {
    const cover = img.parentElement;
    cover.style.setProperty('--case-ratio', img.getAttribute('width') + '/' + img.getAttribute('height'));
    cover.style.setProperty('--case-src', 'url("' + img.src + '")');
  });

  // Legacy decks each start at "pick-title-1"; give every dialog its own accessible heading IDs.
  document.querySelectorAll('.pick-dialog').forEach((dialog, i) => {
    const heading = panels[i]?.querySelector('.journal-kind');
    if (heading) dialog.setAttribute('aria-label', heading.textContent);
    dialog.querySelectorAll('.pick-big').forEach((article, j) => {
      const title = article.querySelector('h3');
      title.id = 'journal-title-' + i + '-' + j;
      article.setAttribute('aria-labelledby', title.id);
      if (heading) article.querySelector('.pick-big-kind').textContent = heading.textContent;
    });
  });
})();
