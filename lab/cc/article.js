// Keep the original cover, comparison, build tabs and slide deck. The shared reader handles documents.
const video = document.querySelector("#cover-video");
const play = document.querySelector("#play");
play.hidden = !video.canPlayType("video/mp4");
play.addEventListener("click", async () => {
  if (!video.paused) { video.pause(); return; }
  try { await video.play(); } catch { video.controls = true; play.hidden = true; }
});
video.addEventListener("play", () => { play.textContent = "일시정지"; });
video.addEventListener("pause", () => { play.textContent = "클립 재생"; });
const gameplayVideos = document.querySelectorAll("main video");
const pauseOffscreen = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) entry.target.pause();
  }
});
for (const film of gameplayVideos) {
  pauseOffscreen.observe(film);
  film.addEventListener("play", () => {
    for (const other of gameplayVideos) {
      if (other !== film && !other.paused) other.pause();
    }
  });
}
const slider = document.querySelector(".compare input");
const presets = [...document.querySelectorAll("[data-split]")];
function updateComparison() {
  slider.parentElement.style.setProperty("--split", slider.value + "%");
  slider.setAttribute("aria-valuetext", "M1 " + slider.value + "%, M2 " + (100 - slider.value) + "%");
  presets.forEach(button => button.setAttribute("aria-pressed", button.dataset.split === slider.value));
}
if (slider) {
  presets.forEach(button => button.addEventListener("click", () => { slider.value = button.dataset.split; updateComparison(); }));
  slider.addEventListener("input", updateComparison);
  updateComparison();
}

const mileButtons = [...document.querySelectorAll('[data-mile]')];
mileButtons.forEach(button => button.addEventListener('click', () => {
  for (const option of mileButtons) {
    const selected = option === button;
    option.setAttribute('aria-pressed', String(selected));
    document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
  }
}));

// 이야기마다 빌드 화면 탭: 누른 탭의 화면만 보이고, 같은 단계의 글에 표시
document.querySelectorAll(".build-picks").forEach(group => {
  const buttons = [...group.querySelectorAll("[data-build]")];
  const scope = group.closest(".story, .story-stage") || document;
  buttons.forEach(button => button.addEventListener("click", () => {
    for (const option of buttons) {
      const on = option === button;
      const id = option.getAttribute("aria-controls");
      option.setAttribute("aria-pressed", String(on));
      document.getElementById(id).hidden = !on;
      scope.querySelectorAll(`[data-step="${id}"]`).forEach(step => step.classList.toggle("is-active", on));
    }
  }));
});

for (const viewer of document.querySelectorAll('.deck-viewer')) {
  const tabs = [...viewer.querySelectorAll('[role="tab"]')];
  const iframe = viewer.querySelector('iframe');
  const link = viewer.querySelector('.deck-open');
  const select = (tab) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    }
    iframe.src = tab.dataset.src;
    iframe.title = tab.dataset.title + ' 원본';
    link.href = tab.dataset.href;
    link.textContent = tab.dataset.title + ' 원본 보기 ↗';
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); select(next);
    });
  });
}

(() => {
  // Each pair shows an actual build capture. Keep comparisons inline, including zoom.
  const build = document.getElementById('cc-build');
  const switches = [...build.querySelectorAll('.cc-switch button')];
  const frames = build.querySelectorAll('.cc-frame');
  function setZoom(frame, on) {
    const label = on ? '축소' : '확대';
    frame.setAttribute('aria-expanded', String(on));
    frame.setAttribute('aria-label', frame.querySelector('img').alt + ' ' + label);
    frame.querySelector('.cc-size').textContent = label + (on ? ' ⤡' : ' ⤢');
    const pan = frame.querySelector('.cc-pan');
    pan.scrollLeft = on ? (pan.scrollWidth - pan.clientWidth) / 2 : 0;
  }
  for (const frame of frames) {
    frame.addEventListener('click', () => {
      const zoom = frame.getAttribute('aria-expanded') !== 'true';
      // 12/22 형락 님: 누른 그림은 화면의 그 자리에서 커지고 줄어든다. 화면을 옮기지 않는다.
      const page = document.documentElement;
      const before = frame.getBoundingClientRect().top;
      page.style.overflowAnchor = 'none';
      for (const item of frames) {
        if (item === frame || item.getAttribute('aria-expanded') === 'true') setZoom(item, item === frame && zoom);
      }
      const moved = frame.getBoundingClientRect().top - before;
      if (Math.abs(moved) > 1) window.scrollBy({top:moved, behavior:'instant'});
      requestAnimationFrame(() => { page.style.overflowAnchor = ''; });
    });
    frame.addEventListener('keydown', event => {
      if (frame.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') frame.click();
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        frame.querySelector('.cc-pan').scrollLeft += event.key === 'ArrowLeft' ? -80 : 80;
      }
    });
  }
  switches.forEach((button, i) => {
    button.addEventListener('click', () => {
      for (const frame of build.querySelectorAll('.cc-frame[aria-expanded=true]')) setZoom(frame, false);
      for (const option of switches) {
        option.setAttribute('aria-pressed', String(option === button));
        document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button;
      }
    });
    button.addEventListener('keydown', event => {
      const to = {ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:switches.length - 1}[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const next = switches[(to + switches.length) % switches.length];
      next.focus({preventScroll:true});
      next.click();
    });
  });
})();
