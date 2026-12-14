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
    link.textContent = tab.dataset.title + ' 새 창에서 열기 ↗';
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
