// These comparisons use the existing first scene. The still viewer and the
// individual build records keep their original images and interactions.
(() => {
  const lead = document.getElementById('scene-lead');
  const scene = lead?.querySelector('#sl-still-0');
  if (!scene) return;

  const media = scene.querySelector('.sl-media');
  const compare = scene.querySelector('.rope-pair');
  const route = scene.querySelector('.board-check');
  let openCase;

  if (compare) {
    const toggle = scene.querySelector('.case-toggle');
    const slider = compare.querySelector('input');
    const enlarge = scene.querySelector('[data-enlarge]');
    const label = scene.querySelector('.rope-label');
    const guide = scene.querySelector('#rope-guide');
    function split() {
      const left = slider.valueAsNumber;
      compare.style.setProperty('--split', left + '%');
      slider.setAttribute('aria-valuetext', '1차 화면 ' + left + '%, 2차 화면 ' + (100 - left) + '%');
    }
    function show(compareOn) {
      media.hidden = label.hidden = enlarge.hidden = compareOn;
      compare.hidden = guide.hidden = !compareOn;
      toggle.setAttribute('aria-expanded', String(compareOn));
      toggle.querySelector('b').textContent = compareOn ? '3차 영상으로' : '1·2차 비교';
    }
    slider.addEventListener('input', split);
    split();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const opening = compare.hidden;
      show(opening);
      if (opening) slider.focus({preventScroll: true});
    });
    slider.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      show(false);
      toggle.focus({preventScroll: true});
    });
    openCase = () => show(true);
  }

  if (route) {
    const buttons = [...route.querySelectorAll('[data-sequence]')];
    const result = route.querySelector('#board-outcome');
    const paths = [...media.querySelectorAll('.board-route')];
    function draw(sequence) {
      const repeated = sequence === 'aa';
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.sequence === sequence));
      for (const g of paths) g.classList.toggle('traced', g.dataset.path === sequence);
      result.querySelector('strong').textContent = repeated ? '한 칸만 인정' : '두 칸 모두 인정';
      result.querySelector('span').textContent = repeated
        ? 'A를 또 맞혀도 한 칸입니다. B를 맞혀야 다음 칸이 찹니다.'
        : '서로 다른 두 단추를 거쳐 브로치로 돌아오면 수리가 끝납니다.';
    }
    scene.querySelector('.board-trace').textContent = '첫 번째 보드 · 단추를 맞히는 순서';
    for (const b of buttons) b.addEventListener('click', () => draw(b.dataset.sequence));
    route.hidden = false;
    draw('ab');
  }

  // A deep link can also arrive via Back/Forward after switching to another scene.
  const target = scene.closest('.sl-stage');
  function followLink() {
    if (location.hash !== '#' + target.id) return;
    const button = lead.querySelector('.sl-steps [data-step="0"]');
    if (button.getAttribute('aria-pressed') !== 'true') {
      const href = location.href;
      button.click();
      history.replaceState(history.state, '', href);
    }
    openCase?.();
  }
  followLink();
  window.addEventListener('hashchange', followLink);
})();
