// Small, consistent 24px glyphs for navigation and persistent actions.
if(document.documentElement.classList.contains('folio')){
  const paths={
    person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
    stack:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    case:'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm-2 5q10 4 20 0M12 12v3',
    pad:'M8 6h8q4 0 5 5l1 6q-.5 4-4 1l-2.3-2.5H8.3L6 18q-3.5 3-4-1l1-6q1-5 5-5Zm-2 5h4M8 9v4m7-1h.1m2.8-2h.1',
    books:'M4 4v16M8 4v16M12 6v14m3-16 5 16',
    folder:'M2 7V5a1 1 0 0 1 1-1h6l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7ZM2 10h20',
    mail:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 7l9 6 9-6',
    phone:'m7 3 2 5-2 2a15 15 0 0 0 7 7l2-2 5 2v3c0 1-1 2-2 2A19 19 0 0 1 2 5c0-1 1-2 2-2z',
    arrow:'M4 12h15m-6-6 6 6-6 6',
    down:'M12 4v16m-6-6 6 6 6-6',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    chevron:'m6 9 6 6 6-6',
    page:'M5 3h9l5 5v13H5zM14 3v6h5m-11 4h8m-8 4h6',
    graph:'M3 18h18M4 13l5-5 4 4 7-8m-6 0h6v6',
    landscape:'M3 6h18v12H3z',portrait:'M6 3h12v18H6z'
  };
  const icon=name=>{
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
    s.classList.add('glyph');
    const path=document.createElementNS(s.namespaceURI,'path');
    path.setAttribute('d',paths[name]);s.append(path);return s;
  };
  const find=s=>document.querySelector(s);
  const navigation=[...document.querySelectorAll('.toc a')];
  const icons={'#top':'person','#skills':'stack','#career':'case','#play':'pad','#media':'books','#projects':'folder','#goal':'mail'};
  navigation.forEach(a=>a.prepend(icon(icons[a.hash])));
  find('.front-actions a').prepend(icon('page'));
  find('.front-actions a[href$="#rope-findings"]').prepend(icon('graph'));
  find('.front-actions a[href="#projects"]').append(icon('down'));
  find('.top .tbk').prepend(icon('mail'));
  find('.compact-nav').append(icon('chevron'));
  find('.ct a[href^="mailto:"]').prepend(icon('mail'));
  find('.ct a[href^="tel:"]').prepend(icon('phone'));
  find('.ct a[href*="/cc/"]').append(icon('arrow'));

  // PDF formats are directly visible on wide displays. The small header has its own disclosure.
  const formats=find('.top .dl'), holder=document.createElement('div');
  holder.className='download-menu';
  formats.before(holder);
  const show=document.createElement('button');
  show.type='button';show.className='download-toggle';show.append(icon('download'),'PDF');
  show.setAttribute('aria-label','포트폴리오 PDF 다운로드');
  formats.id='download-options';show.setAttribute('aria-controls',formats.id);
  holder.append(show,formats);
  for(const group of [formats,find('.fw .pdf-links')]){
    group.querySelectorAll('a').forEach((a,i)=>{
      a.prepend(icon(i?'portrait':'landscape'));
      a.setAttribute('aria-label','포트폴리오 PDF '+a.textContent.trim()+' 다운로드');
    });
  }
  const setPDF=open=>show.setAttribute('aria-expanded',String(open));
  setPDF(false);
  show.onclick=()=>setPDF(show.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!show.contains(e.target))setPDF(false)});
  holder.addEventListener('keydown',e=>{
    if(e.key==='Escape'){setPDF(false);show.focus()}
  });
  holder.addEventListener('focusout',e=>{if(e.relatedTarget&&!holder.contains(e.relatedTarget))setPDF(false)});
  const contact=find('.tbc');
  contact.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!contact.contains(e.relatedTarget)&&!find('#ctp').hidden)find('.tbk').click();
  });

  // Arrow keys keep focus with the actual selection, including the active 3D gallery.
  const sets=['.topics','.work-select','.switcher','.cv','.skc','.toc'];
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    const parent=e.target.closest(sets.join(','));
    if(!parent)return;
    const toc=parent.matches('.toc'), step=toc?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
    const buttons=[...parent.querySelectorAll('button,[role="button"],a')];
    const at=buttons.indexOf(e.target);
    if(at<0||![...step,'Home','End'].includes(e.key))return;
    e.preventDefault();
    const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:
      (at+(e.key===step[0]?-1:1)+buttons.length)%buttons.length;
    buttons[n].focus({preventScroll:true});
    if(!toc)buttons[n].click();
  });

  // A single moving underline also works with unequal labels and a resized typeface.
  for(const row of document.querySelectorAll('.work-select,.switcher,.skc,.topics')){
    const place=()=>{
      const active=row.querySelector('[aria-pressed=true]');
      if(!active||!row.offsetWidth)return;
      const width=active.offsetWidth, inset=row.matches('.skc')?width*.12:0;
      row.style.setProperty('--mark-x',active.offsetLeft+inset+'px');
      row.style.setProperty('--mark-w',width-inset*2+'px');
    };
    row.classList.add('moving-mark');
    new ResizeObserver(place).observe(row);
    new MutationObserver(place).observe(row,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
    place();
    document.fonts.ready.then(place);
  }

  // Collect pointer updates once per frame. Only the nearby edge of a control catches light.
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const track='.toc a,.skc .sk,.front-links a,.work-pick,.topics .topic,.bio-link,.clip-link,.cv button,.play-reel';
  let current=null,frame=0,x,y;
  const clear=()=>{
    current?.classList.remove('near-pointer');current=null;
    cancelAnimationFrame(frame);frame=0;
  };
  function draw(){
    frame=0;
    const box=current.getBoundingClientRect();
    current.style.setProperty('--px',Math.round(x-box.left)+'px');
    current.style.setProperty('--py',Math.round(y-box.top)+'px');
    current.classList.add('near-pointer');
  }
  document.addEventListener('pointermove',e=>{
    if(!fine.matches||e.pointerType==='touch')return;
    const target=e.target.closest(track);
    if(current!==target){clear();current=target}
    if(!current)return;
    x=e.clientX;y=e.clientY;
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',clear);
  document.addEventListener('scroll',clear,{passive:true});
  window.addEventListener('blur',clear);
}
