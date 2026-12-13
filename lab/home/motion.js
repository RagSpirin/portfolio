// Keep feedback on the control, without painting over the page or the video.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('folio') && !document.querySelector('#scene-lead')) return;

  // Only run decorative loops in the visible sections. The header stays fixed.
  const visible = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      target.classList.toggle('motion-visible', isIntersecting);
    }
  }, {rootMargin:'-48px 0px -12px'});
  document.querySelectorAll('.hero,.main>.sec,.fin .fw,#scene-lead,#scene-end')
    .forEach(section => visible.observe(section));

  const control = 'button:enabled,a[href],summary,[role="button"],.compact-nav select';
  const quiet = 'dialog,video[controls],[inert],.sl-motion,.motion-toggle,[aria-disabled="true"]';
  const motions = new Map();

  function settle(event) {
    if (root.dataset.motion !== 'on' || document.hidden || event.target.closest(quiet)) return;
    const button = event.target.closest('.skc .sk') || event.target.closest(control);
    if (!button) return;
    // Keep full-bleed media and its hit area still. Move only the play symbol.
    const el = button.matches('.reel-hit,.sl-play,.project-image')
      ? button.querySelector('.watch i,.still-arrow,.sl-play i,.project-image > span') : button;
    if (!el || !el.getClientRects().length) return;
    motions.get(el)?.cancel();
    const choice = button.matches('[aria-pressed],.review-step');
    const animation = el.animate([
      {scale:choice ? '.965' : '.975', translate:'0 1px'},
      {scale:choice ? '1.018' : '1.008', translate:choice ? '0 -2px' : '0 -1px', offset:.47},
      {scale:'1', translate:'0 0'}
    ], {duration:choice ? 420 : 300, easing:'cubic-bezier(.22,.65,.32,1)'});
    motions.set(el, animation);
    animation.onfinish = animation.oncancel = () => {
      if (motions.get(el) === animation) motions.delete(el);
    };
  }

  // Arrow-key navigation forwards a click. The skill cards also handle keys directly.
  addEventListener('click', settle, true);
  addEventListener('keydown', e => {
    if (!e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.matches('.skc .sk')) settle(e);
  }, true);
  addEventListener('change', e => {
    if (e.target.matches('.compact-nav select')) settle(e);
  }, true);
  function stop() {
    for (const motion of motions.values()) motion.cancel();
    motions.clear();
  }
  new MutationObserver(() => {
    if (root.dataset.motion !== 'on') stop();
  }).observe(root, {attributes:true, attributeFilter:['data-motion']});
  addEventListener('pagehide', stop);
})();
