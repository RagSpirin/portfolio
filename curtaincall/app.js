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

const lightbox = document.querySelector("#lightbox");
const fullImage = lightbox.querySelector("img");
const caption = document.querySelector("#light-title");
const original = document.querySelector("#original");
const zoom = document.querySelector("#capture-zoom");
const imagePane = lightbox.querySelector(".light-image");

function setCaptureZoom(enlarged) {
  lightbox.classList.toggle("capture-enlarged", enlarged);
  zoom.setAttribute("aria-pressed", String(enlarged));
  zoom.textContent = enlarged ? "화면에 맞추기" : "글자 확대";
  imagePane.scrollTo(0, 0);
}

document.querySelectorAll("[data-expand]").forEach(link => link.addEventListener("click", event => {
  if (!lightbox.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const isCapture = link.classList.contains("doc-link");
  const title = isCapture ? link.textContent.trim() : link.querySelector("img").alt;
  caption.textContent = title;
  fullImage.src = link.href;
  fullImage.alt = link.dataset.description || title;
  original.href = link.href;
  original.hidden = isCapture;
  zoom.hidden = !isCapture;
  lightbox.classList.toggle("capture-view", isCapture);
  lightbox.classList.toggle("long-view", link.hasAttribute("data-long"));
  setCaptureZoom(false);
  lightbox.showModal();
}));
zoom.addEventListener("click", () => setCaptureZoom(!lightbox.classList.contains("capture-enlarged")));
document.querySelector("#close-light").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", event => {
  const rect = lightbox.getBoundingClientRect();
  if (event.target === lightbox && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) lightbox.close();
});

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

// 기획서 원문: 분류 카드를 누르면 그 분류의 목록만 펼침, 다시 누르면 접힘
const docCards = [...document.querySelectorAll(".docs-card")];
docCards.forEach(card => card.addEventListener("click", () => {
  const opening = card.getAttribute("aria-expanded") !== "true";
  for (const other of docCards) {
    const on = opening && other === card;
    other.setAttribute("aria-expanded", String(on));
    other.querySelector(".docs-card-toggle").textContent = on ? "접기" : "펼치기";
    document.getElementById(other.getAttribute("aria-controls")).hidden = !on;
  }
}));
