// bg.js and aura.js use the same clock as the project pages.
(() => {
  const layers = new Set();
  let frame = 0, last = 0, elapsed = 0;
  const root = document.documentElement;
  const request = () => {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  };
  function draw(now) {
    frame = 0;
    if (document.hidden) return;
    const playing = root.dataset.motion !== 'off';
    if (playing) request();
    if (playing && last && now-last < 32) return;
    const delta = playing && last ? Math.min(60,now-last) : 0;
    last = playing ? now : 0;
    elapsed += delta;
    for (const layer of layers) layer(elapsed,delta/1000,playing);
  }
  window.pfAmbient = {rate:.32, request, add(layer){layers.add(layer);request();}};
  document.addEventListener('visibilitychange',request);
  for(const event of ['resize','pageshow','folio:motion','pf:wave']) addEventListener(event,request);
})();
