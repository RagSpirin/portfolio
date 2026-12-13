// Only fetch video for the focused work. Reuse one player and leave images in place on slow connections.
if(document.documentElement.classList.contains('folio')){
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const spotlight=document.querySelector('.spotlight');
  const project=document.getElementById('projects');
  const menu=document.querySelector('.toc');
  const shades={'#top':'#e88774','#skills':'#709ede','#career':'#c8966f',
    '#play':'#8294ef','#media':'#bc8bbd','#goal':'#dda364'};
  shades['#top']=document.querySelector('.lead-work').style.getPropertyValue('--accent')||shades['#top'];
  let tint;
  document.addEventListener('folio:feature',e=>{shades['#top']=e.detail;palette();});
  function palette(){
    const current=menu.querySelector('[aria-current]')?.hash;
    const shelf=current==='#play'||current==='#media'?document.querySelector(current+' .shelf:not([hidden])'):null;
    const color=current==='#projects'?project.style.getPropertyValue('--project-hue'):
      shelf?.style.getPropertyValue('--scene-color')||shades[current];
    if(color&&color!==tint){
      tint=color;root.style.setProperty('--folio-light',color);
      window.dispatchEvent(new CustomEvent('folio:palette',{detail:{color}}));
    }
  }
  new MutationObserver(palette).observe(menu,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  const lights=new MutationObserver(palette);
  for(const shelf of document.querySelectorAll('.shelf'))lights.observe(shelf,{attributes:true,attributeFilter:['style','hidden']});
  palette();
  const player=document.createElement('video');
  player.className='hover-film';
  player.muted=true;player.playsInline=true;player.loop=true;player.preload='none';
  player.setAttribute('aria-hidden','true');
  let current=null,timer;
  function stop(){
    if(!current)return;
    current=null;clearTimeout(timer);
    player.pause();player.classList.remove('ready');
    if(player.parentNode){
      player.remove();
      document.dispatchEvent(new CustomEvent('folio:teaser',{detail:false}));
    }
  }
  function preview(target){
    if(current===target)return;
    stop();
    if(!target||!target.dataset.preview||root.dataset.motion==='off'||navigator.connection?.saveData||document.hidden)return;
    current=target;
    timer=setTimeout(()=>{
      if(!target.isConnected||!target.dataset.preview||document.querySelector('dialog[open],.project-screen.screening'))return stop();
      const anchor=target.querySelector('.clip-thumb')||target;
      if(player.getAttribute('src')!==target.dataset.preview)player.src=target.dataset.preview;
      anchor.append(player);
      document.dispatchEvent(new CustomEvent('folio:teaser',{detail:true}));
      player.play().then(()=>{
        if(current===target)player.classList.add('ready');
      }).catch(()=>{if(current===target)stop()});
    },190);
  }
  const match='[data-preview]';
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='touch')preview(e.target.closest(match));
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    if(current&&!current.contains(e.relatedTarget))stop();
  },{passive:true});
  document.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible'))preview(e.target.closest(match));
  });
  document.addEventListener('focusout',e=>{if(current===e.target)stop()});
  document.addEventListener('play',e=>{if(e.target!==player&&!e.target.muted)stop();},true);
  document.addEventListener('visibilitychange',stop);
  window.addEventListener('scroll',stop,{passive:true});
  window.addEventListener('blur',stop);
  window.addEventListener('folio:motion',stop);
  reduce.addEventListener('change',stop);
  new MutationObserver(()=>{stop();palette()}).observe(spotlight,{childList:true});
  // The controls are real buttons and links. Swiping the image is an optional shortcut.
  function swipe(surface,group){
    let start;
    surface.addEventListener('touchstart',e=>{
      start=e.touches.length===1&&!e.target.closest('video,.work-player,.review-nav')?e.touches[0]:null;
    },{passive:true});
    surface.addEventListener('touchmove',e=>{
      if(e.touches.length!==1)start=null;
    },{passive:true});
    surface.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)<52||Math.abs(dx)<Math.abs(dy)*1.65)return;
      const buttons=Array.from(group.querySelectorAll('button,[role=button]'));
      const at=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
      if(at<0)return;
      if(e.cancelable)e.preventDefault();
      buttons[(at+(dx<0?1:-1)+buttons.length)%buttons.length].click();
    },{passive:false});
  }
  swipe(spotlight,project.querySelector('.work-select'));
  swipe(document.querySelector('.reel-shell'),document.querySelector('.feature-nav'));
  document.querySelectorAll('.shelf').forEach(s=>{
    const review=s.querySelector('.review');
    if(review)swipe(review,s.querySelector('.cv'));
  });
}
