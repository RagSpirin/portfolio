// Keep enlarged evidence beside the text that prompted the reader to open it.
document.addEventListener('click', e => {
  const link=e.target.closest('a.zm, .skp .ev .shot img');
  if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  // 크게 보기는 누른 그림 바로 아래에서 연다. 줄 단위 격자(경력 줄, 역량 판)는 그 줄 끝에 그대로.
  let holder=link.closest('.qa-record,.bio,.ability-panel');
  if(!holder){
    const limit=link.closest('.reader-page,.ft,.sec');
    if(!limit)return;
    // 그림이 여러 칸짜리 줄 안에 있으면 그 줄 전체의 아래에 둔다(옆 칸을 밀어내지 않게).
    const beside=el=>{const c=getComputedStyle(el);
      return c.display.includes('grid')?c.gridTemplateColumns.split(' ').length>1
        :c.display.includes('flex')&&!c.flexDirection.startsWith('column');};
    // 플레이 기록의 스팀 캡처는 세 칸 줄의 가운데 칸 안쪽에 있다: 칸 안(폭 340px)이 아니라 그 줄 바로 아래에서 연다.
    const spread=link.closest('.record-history>.record-spread');
    let block=spread||link.closest('figure,.shot')||link;
    while(!spread&&block.parentElement!==limit&&beside(block.parentElement))block=block.parentElement;
    if(!spread&&beside(block.parentElement))holder=limit;
    else{
      holder=block.nextElementSibling?.classList.contains('zoom-host')?block.nextElementSibling:null;
      if(!holder){holder=document.createElement('div');holder.className='zoom-host';block.after(holder);}
    }
  }
  e.preventDefault();
  const img=link.matches('img')?link:link.querySelector('img');
  const caption=img?.alt||link.closest('figure')?.querySelector('figcaption')?.textContent||link.textContent.trim();
  window.folioRead.picture(link,holder,link.getAttribute('href')||img.src,caption);
});
// 위 목차: 지금 읽는 구역을 밝히고, "목표와 연락"은 맨 아래 목표와 연락처로 바로 간다(전에는 프로젝트 앞 끝 장면으로 갔음).
(() => {
  const fw = document.querySelector('.fw'), ga = document.querySelector('.nv a[href="#fin"]'); if (fw && ga) { fw.id = 'goal'; ga.setAttribute('href', '#goal'); }
  const NV = [...document.querySelectorAll('.nv a[href^="#"]')].map(a => [a, document.querySelector(a.getAttribute('href'))]).filter(x => x[1]);
  let cur = -2; const on = () => { let k = -1; NV.forEach(([, s], i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 8 && NV.length) k = NV.length - 1;
    if (k !== cur) { cur = k; NV.forEach(([a], i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); } };
  addEventListener('scroll', on, {passive: true}); addEventListener('load', on); on();
})();
