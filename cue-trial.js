/* 12/2 눌림 표시 시안 비교용(?cue=2, ?cue=3): 카드 줄이 화면에 들어오면 차례로 한 번 들썩인다. */
(function () {
  var cue = document.documentElement.dataset.cue;
  if (cue !== '2' && cue !== '3') return;
  function arm() {
    var rows = document.querySelectorAll('.deck-row');
    if (!rows.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { e.target.classList.remove('cue-wave'); return; }
        e.target.classList.add('cue-wave');
      });
    }, {threshold: 0.45});
    rows.forEach(function (r) {
      Array.prototype.forEach.call(r.children, function (li, i) { li.style.setProperty('--cue-i', i); });
      io.observe(r);
    });
  }
  window.addEventListener('load', function () { setTimeout(arm, 600); });
})();
