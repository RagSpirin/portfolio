// 창 폭에 맞춰 화면 전체 배율을 정한다. 공개 사이트(claude-polish.js)와 같은 생각:
// 1900px 창에서 1배, 창이 좁아지면 같은 비율로 줄여 한 화면에 담기는 양과 글 줄 길이를 지킨다.
// 좁은 창(1100px 이하, 한 단 배치)은 그대로 둔다.
(() => {
  const root = document.documentElement;
  const fit = () => {
    const w = innerWidth;
    // 1536px 이상은 위 비율 그대로. 그보다 좁은 PC 창은 .75배까지 줄어 글씨가 12px 아래로 내려가므로,
    // 줄어든 창 폭만큼 배율을 되돌려(1400px 이하 .9배) 본문 폭은 비슷하게 두고 글씨만 읽히게 한다.
    const near = Math.min(.9, .9 - (w - 1400) * .000674);
    const z = w <= 1100 ? 1 : Math.min(1, Math.max(w / 1900, near));
    root.style.setProperty('--page-zoom', z.toFixed(3));
    // 배율이 걸리면 미디어 쿼리가 보는 폭(실제 창)과 배치에 쓰이는 폭(창 / 배율)이 달라진다.
    root.dataset.span = w / z >= 1700 ? 'wide' : 'base';
  };
  fit(); addEventListener('resize', fit);
})();
