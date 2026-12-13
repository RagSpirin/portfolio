// Point each step to its public record. The dates come from separate checks.
(() => {
  const stage = document.querySelector('#qa-workflow');
  const jump = stage.querySelector('.sl-jump');
  const icons = [...jump.querySelectorAll('svg')];
  const notes = document.querySelector('.notebook details');
  const sync = () => {
    const target = document.getElementById(jump.hash.slice(1));
    if (!target) return;
    const entry = target.querySelector('time');
    const title = entry ? entry.textContent + ' 근무일지 보기' : '공개 손노트 보기';
    jump.replaceChildren(title, ...icons);
  };
  new MutationObserver(sync).observe(jump, {attributeFilter:['href']});
  sync();
  const showNotes = () => {
    if (location.hash === '#notebook-title') notes.open = true;
  };
  jump.addEventListener('click', () => {
    if (jump.hash === '#notebook-title') notes.open = true;
  });
  window.addEventListener('hashchange', showNotes);
  showNotes();
})();
