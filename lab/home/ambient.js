// bg.js and aura.js use the same clock as the project pages.
(() => {
  const layers = new Set();
  let frame = 0, last = 0, elapsed = 0, covered = false;
  const root = document.documentElement;
  const request = () => {
    if (!frame && !document.hidden && !covered) frame = requestAnimationFrame(draw);
  };
  function draw(now) {
    frame = 0;
    if (document.hidden || covered) return;
    const playing = root.dataset.motion !== 'off';
    if (playing) request();
    if (playing && last && now-last < 32) return;
    const delta = playing && last ? Math.min(60,now-last) : 0;
    last = playing ? now : 0;
    elapsed += delta;
    for (const layer of layers) {
      try { layer(elapsed,delta/1000,playing); }
      catch (error) { layers.delete(layer); console.warn('배경 효과를 중단했습니다.', error); }
    }
  }
  window.pfAmbient = {rate:.32, request, add(layer){layers.add(layer);request();}};
  // Leave the last frame in place under a full-screen video or a 3D close-up.
  function visibility(){
    covered = Boolean(document.querySelector('dialog[open]'));
    last = 0;
    request();
  }
  new MutationObserver(visibility).observe(document.body,{subtree:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',visibility);
  for(const event of ['resize','pageshow','folio:motion','pf:wave']) addEventListener(event,request);
})();
