// The guide is available as five stills. The control steps through captured
// positions, never interpolated gameplay or estimated input times.
(() => {
  const stage = document.querySelector('#camera-timeline');
  const steps = stage.querySelector('.sl-steps');
  const buttons = [...steps.querySelectorAll('button')];
  const figures = [...stage.querySelectorAll('.sl-stack figure')];
  const track = stage.querySelector('.cut-track');
  const slider = track.querySelector('input');
  // Right hand in each 1280 × 720 capture, in source pixels.
  const hands = [[473, 482], [432, 543], [551, 352], [538, 440], [540, 347]];
  const toggles = figures.map((figure, index) => {
    const [x, y] = hands[index];
    const marker = document.createElement('span');
    marker.className = 'hand-mark';
    marker.setAttribute('aria-hidden', 'true');
    marker.style.setProperty('--hx', x / 1280 * 100 + '%');
    marker.style.setProperty('--hy', y / 720 * 100 + '%');
    figure.querySelector('.sl-media').append(marker);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mark-toggle';
    toggle.textContent = '손 위치 표시';
    toggle.setAttribute('aria-pressed', 'true');
    toggle.addEventListener('click', () => {
      const visible = !stage.classList.toggle('marks-off');
      for (const button of toggles) button.setAttribute('aria-pressed', String(visible));
    });
    figure.querySelector('[data-enlarge]').before(toggle);
    return toggle;
  });

  // Reuse the shared selector for keyboard, deep links, gallery and dragging.
  slider.max = buttons.length - 1;
  const sync = () => {
    const index = buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    if (index < 0) return;
    slider.value = index;
    slider.setAttribute('aria-valuetext', figures[index].querySelector('img').alt);
    track.style.setProperty('--progress', 100 * index / (buttons.length - 1) + '%');
  };
  slider.addEventListener('input', () => buttons[slider.valueAsNumber].click());
  new MutationObserver(sync).observe(steps, {subtree:true, attributeFilter:['aria-pressed']});
  sync();
  track.hidden = false;
})();
