// A disclosure belongs to its own row. Keep the live controls (sliders, videos,
// canvases) when a detail moves into the reading area and back to its source.
(() => {
  const open = new WeakMap();
  const owners = new WeakMap();
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const animate = () => !reduced.matches && document.documentElement.dataset.motion !== 'off';
  const ease = 'cubic-bezier(.22,.77,.21,1)';
  let count = 0;

  // 여닫는 동안에는 브라우저의 스크롤 고정(scroll anchoring)을 끈다. 켜 두면 아래쪽 내용을 붙잡느라
  // 화면이 펼친 칸 높이만큼 튀어 올라 단추와 방금 편 글이 화면 밖으로 나간다(12/22).
  let held = 0;
  function hold() {
    const root = document.documentElement;
    root.style.overflowAnchor = 'none';
    clearTimeout(held);
    held = setTimeout(() => { root.style.overflowAnchor = ''; }, 800);
  }
  function bind(button) {
    button.removeAttribute('aria-haspopup');
    button.setAttribute('aria-expanded','false');
    button.classList.add('fold-trigger');
    return button;
  }
  function reveal(panel,height) {
    const header = document.querySelector('.top').offsetHeight;
    const rect = panel.getBoundingClientRect();
    const room = innerHeight - header - 76;
    const visible = Math.min(height, room, 390);
    const distance = Math.min(rect.top-header-62, rect.top+height-innerHeight+15);
    if (rect.top < header || rect.top + visible > innerHeight - 12) {
      const delta = rect.top < header ? rect.top-header-16 : Math.max(0,distance);
      if (Math.abs(delta)>4) window.scrollBy({top:delta,behavior:animate()?'smooth':'instant'});
    }
  }
  function reset(host) {
    const entry = open.get(host);
    if (!entry) return;
    const {button,panel,marks,animation} = entry;
    open.delete(host);
    animation?.cancel();
    for(const video of panel.querySelectorAll('.film-page video')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    for (const child of panel.querySelectorAll('.fold')) reset(child.parentElement);
    for (const [mark,node] of marks) {
      if (mark.parentNode) mark.replaceWith(node);
      else node.remove();
    }
    button.setAttribute('aria-expanded','false');
    button.removeAttribute('aria-controls');
    panel.remove();
  }
  function close(host) {
    const entry=open.get(host);
    if (!entry || entry.closing) return;
    entry.closing=true;
    hold();
    const {button,panel}=entry;
    button.setAttribute('aria-expanded','false');
    if (panel.contains(document.activeElement)) button.focus({preventScroll:true});
    const box=button.getBoundingClientRect();
    if (box.top < document.querySelector('.top').offsetHeight && box.height) {
      button.scrollIntoView({block:'center',behavior:animate()?'smooth':'instant'});
    }
    const height=panel.offsetHeight;
    entry.animation?.cancel();
    if (!height || !animate()) return reset(host);
    panel.inert=true;
    panel.style.overflow='clip';
    entry.animation=panel.animate([{height:height+'px',opacity:1},{height:'0px',opacity:0}],
      {duration:270,easing:'cubic-bezier(.4,0,.22,1)'});
    entry.animation.onfinish=()=>{if(open.get(host)===entry)reset(host);};
  }
  function read(title,nodes,group='',button,host) {
    const existing=open.get(host);
    if(existing?.button===button && !existing.closing) { close(host);return; }
    hold();
    const start=existing?.panel.offsetHeight||0;
    reset(host);
    const id='fold-'+(++count);
    const panel=document.createElement('section');
    panel.id=id;
    panel.className='reader fold';
    panel.setAttribute('aria-labelledby',id+'-title');
    panel.innerHTML='<header class="reader-head"><h3></h3><button type="button" class="dismiss">접기</button></header><div class="reader-page"></div>';
    const label=panel.querySelector('h3');
    label.id=id+'-title';
    label.textContent=title;
    const dismiss=panel.querySelector('button');
    dismiss.setAttribute('aria-label',title+' 접기');
    dismiss.onclick=()=>close(host);
    const page=panel.lastElementChild;
    page.className+=' '+group;
    const marks=nodes.filter(Boolean).map(node=>{
      const mark=document.createComment('source');
      node.before(mark);
      page.append(node);
      return [mark,node];
    });
    bind(button);
    button.setAttribute('aria-controls',id);
    button.setAttribute('aria-expanded','true');
    const entry={panel,button,marks};
    open.set(host,entry);
    owners.set(panel,host);
    host.append(panel);
    if(button.matches(':focus-visible'))dismiss.focus({preventScroll:true});
    if(panel.offsetHeight>Math.min(innerHeight-120,620)){
      const bottom=dismiss.cloneNode(true);
      bottom.classList.add('fold-end');
      bottom.onclick=dismiss.onclick;
      panel.append(bottom);
    }
    // Measure in normal flow so text wrapping and late image loads can grow freely.
    const end=panel.offsetHeight;
    if (animate() && end) {
      panel.style.overflow='clip';
      entry.animation=panel.animate({height:[start+'px',end+'px']},{duration:410,easing:ease});
      page.animate([{opacity:0,transform:'translateY(-9px)'},{opacity:1,transform:'none'}],
        {duration:330,delay:65,fill:'backwards',easing:ease});
      entry.animation.onfinish=()=>{panel.style.overflow=''; entry.animation=null;};
    }
    requestAnimationFrame(()=>{
      if(open.get(host)!==entry||entry.closing)return;
      reveal(panel,end);
    });
  }
  function picture(trigger,host,src,alt,title=alt) {
    const frame=document.createElement('div');
    frame.className='fold-picture';
    const image=new Image();
    image.alt=alt;
    image.src=src;
    const thumb=trigger.querySelector('img');
    if(thumb?.naturalWidth && thumb.naturalHeight){
      image.width=thumb.naturalWidth;
      image.height=thumb.naturalHeight;
    }
    const scale=document.createElement('button');
    scale.type='button';
    scale.textContent='원본 크기';
    scale.onclick=()=>{
      const large=frame.classList.toggle('full');
      scale.textContent=large?'화면에 맞추기':'원본 크기';
      frame.scrollTo(0,0);
    };
    image.onclick=scale.onclick;
    frame.append(image);
    read(title||'자료 확대',[scale,frame],'picture-page',trigger,host);
  }
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.isComposing||e.defaultPrevented||document.fullscreenElement)return;
    const controlled=document.getElementById(e.target.getAttribute('aria-controls'));
    const panel=owners.has(controlled)?controlled:e.target.closest('.fold');
    const host=owners.get(panel);
    if(host){e.preventDefault();close(host);}
  });
  window.folioRead=Object.assign(read,{bind,reset,close,picture});
})();
