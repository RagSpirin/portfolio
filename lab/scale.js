// 창 폭에 맞춰 화면 전체 배율을 정한다. 공개 사이트(claude-polish.js)와 같은 생각:
// 1900px 창에서 1배, 창이 좁아지면 같은 비율로 줄여 한 화면에 담기는 양과 글 줄 길이를 지킨다.
// 0.75배 아래로는 줄이지 않고, 좁은 창(1100px 이하, 한 단 배치)은 그대로 둔다.
(() => {
  const root = document.documentElement;
  const fit = () => {
    const w = innerWidth, z = w <= 1100 ? 1 : Math.min(1, Math.max(.75, w / 1900));
    root.style.setProperty('--page-zoom', z.toFixed(3));
    // 배율이 걸리면 미디어 쿼리가 보는 폭(실제 창)과 배치에 쓰이는 폭(창 / 배율)이 달라진다.
    root.dataset.span = w / z >= 1700 ? 'wide' : 'base';
  };
  fit(); addEventListener('resize', fit);
})();
