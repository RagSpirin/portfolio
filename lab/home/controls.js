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
  find('.feature-open').prepend(icon('page'));
  find('.feature-open').append(icon('arrow'));
  find('.proof-link').prepend(icon('graph'));
  find('.proof-link').append(icon('arrow'));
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
  const sets=['.feature-nav','.topics','.work-select','.switcher','.cv','.skc','.toc'];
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

  // Separate the diffuse light from the pointer's precise highlight on each control.
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const root=document.documentElement;
  const glow=document.createElement('div');
  glow.className='pointer-light';glow.setAttribute('aria-hidden','true');document.body.append(glow);
  const track='.toc a,.top :is(button,a),.skc .sk,.feature-option,.feature-actions a,.work-pick,.topic,.bio-link,.clip-link,.cv button,.reel-hit,.review-step,.action-link,.read-more,.project-link,.pick,.ct a,.pdf-links a,.tool-choice,.tool-example,.example-toggle button,.work-proof,.proof-link,.qa-trail,.role-actions button,.inline-actions button';
  const group='.sec,.hero,.top,.toc,.fw';
  let scope,direct;
  let current=null,frame=0,x,y,fx,fy,dirty=false;
  const clear=()=>{
    current?.classList.remove('near-pointer');current=null;
    glow.classList.remove('on');fx=fy=undefined;cancelAnimationFrame(frame);frame=0;
  };
  function draw(){
    frame=0;
    if(dirty){
      let target=direct;
      if(!target&&scope){
        let nearest=34;
        for(const node of scope.querySelectorAll(track)){
          if(node.matches('.reel-hit,:disabled,[inert]')||node.closest('[hidden],[inert]'))continue;
          const box=node.getBoundingClientRect();
          if(!box.width||!box.height)continue;
          const d=Math.hypot(Math.max(0,box.left-x,x-box.right),Math.max(0,box.top-y,y-box.bottom));
          if(d<nearest){target=node;nearest=d;}
        }
      }
      if(current!==target){current?.classList.remove('near-pointer');current=target;}
    }
    if(dirty&&current?.isConnected){
      const box=current.getBoundingClientRect();
      current.style.setProperty('--px',Math.round(x-box.left)+'px');
      current.style.setProperty('--py',Math.round(y-box.top)+'px');
      current.classList.add('near-pointer');
    }
    dirty=false;
    const follow=reduced.matches?1:.20;
    fx+=(x-fx)*follow;fy+=(y-fy)*follow;
    glow.style.transform='translate3d('+fx+'px,'+fy+'px,0) translate(-50%,-50%)';
    if(Math.abs(fx-x)+Math.abs(fy-y)>.6)frame=requestAnimationFrame(draw);
  }
  document.addEventListener('pointermove',e=>{
    if(!fine.matches||e.pointerType==='touch')return;
    if(e.target.closest('video[controls],dialog')){clear();return;}
    direct=e.target.closest(track);scope=direct?null:e.target.closest(group);
    x=e.clientX;y=e.clientY;fx??=x;fy??=y;dirty=true;
    glow.classList.toggle('on',root.dataset.motion!=='off');
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  window.addEventListener('folio:palette',e=>glow.style.setProperty('--glow',e.detail.color));
  window.addEventListener('folio:motion',clear);
  fine.addEventListener('change',clear);
  root.addEventListener('pointerleave',clear);
  document.addEventListener('scroll',clear,{passive:true});
  document.addEventListener('keydown',clear);
  window.addEventListener('blur',clear);
  const arrival=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.intersectionRatio<.12||reduced.matches||root.dataset.motion==='off')continue;
      const heading=entry.target.querySelector('.sh h2,.lb');
      if(heading)heading.animate({opacity:[.66,1],translate:['0 7px','0 0']},{duration:450,easing:'cubic-bezier(.24,.72,.24,1)'});
    }
  },{threshold:.12});
  document.querySelectorAll('.main .sec').forEach(sec=>arrival.observe(sec));
}
