(() => {
  const root = document.documentElement;
  const motion = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion(on) {
    root.dataset.motion = on ? 'on' : 'off';
    motion.textContent = on ? '배경 정지' : '배경 재생';
    motion.setAttribute('aria-pressed', String(on));
    window.dispatchEvent(new Event('folio:motion'));
  }
  function restore() {
    let setting;
    try { setting = localStorage.getItem('portfolio.motion'); } catch {}
    setMotion(setting ? setting === 'on' : !reduced.matches);
  }
  restore();
  motion.onclick = () => {
    setMotion(root.dataset.motion !== 'on');
    try { localStorage.setItem('portfolio.motion',root.dataset.motion); } catch {}
  };
  reduced.addEventListener('change', restore);
  addEventListener('storage',e => { if(e.key === 'portfolio.motion') restore(); });

  const feature = document.querySelector('#feature');
  const cover = document.querySelector('.watch');
  const videos = document.querySelectorAll('video');
  const featureButtons = [...document.querySelectorAll('.reel button,.takes button')];
  function play() {
    cover.hidden = true;
    feature.controls = true;
    feature.play().catch(() => { feature.controls = true; });
  }
  feature.controls = false;
  cover.onclick = play;
  featureButtons.forEach(button => {
    button.onclick = () => {
      featureButtons.forEach(other => other.setAttribute('aria-pressed',String(button === other)));
      const name = button.querySelector('span').textContent;
      document.querySelector('#film-label').textContent = button.dataset.image ?
        'M4 개발용 빌드 · 4인 로컬 자동 입력 · ' + name : '공모전 팀 시연 · 0.9.5 · ' + name;
      feature.setAttribute('aria-label',name);
      if(feature.getBoundingClientRect().top < 0) feature.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
      feature.poster = button.dataset.image || button.querySelector('img').src;
      if (feature.getAttribute('src') !== button.dataset.src) feature.setAttribute('src',button.dataset.src);
      else feature.currentTime = 0;
      play();
    };
  });
  const pauseAway = new IntersectionObserver(items => {
    for(const item of items) if(!item.isIntersecting && !item.target.matches(':fullscreen')) item.target.pause();
  });
  for(const v of videos) {
    pauseAway.observe(v);
    v.addEventListener('play',() => videos.forEach(other => { if(other !== v) other.pause(); }));
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) videos.forEach(v=>v.pause());});

  function animate(node) {
    if(!node || reduced.matches) return;
    node.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
      {duration:260,easing:'cubic-bezier(.22,.72,.24,1)'});
  }
  for(const d of document.querySelectorAll('details')) {
    d.ontoggle = () => {
      if(!d.open) {
        d.querySelectorAll('video').forEach(v=>v.pause());
        d.querySelectorAll('iframe').forEach(f=>f.removeAttribute('src'));
        return;
      }
      d.querySelectorAll('iframe[data-src]').forEach(f=>{
        if(!f.closest('details:not([open])') && !f.getAttribute('src')) f.src=f.dataset.src;
      });
      animate(d.querySelector(':scope > .inside'));
    };
  }
  for(const button of document.querySelectorAll('.shot')) {
    button.onclick = () => {
      const figure = button.closest('figure');
      const on = figure.classList.toggle('expanded');
      button.setAttribute('aria-expanded', String(on));
      button.setAttribute('aria-label',button.querySelector('img').alt+(on?' 축소':' 크게 보기'));
      animate(figure);
      const bounds = figure.getBoundingClientRect();
      if(bounds.top<56 || bounds.top>innerHeight*.58) figure.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    };
    button.onkeydown = e => {if(e.key==='Escape' && button.getAttribute('aria-expanded')==='true') button.click();};
  }

  const gallery = document.querySelector('.gallery');
  const artview = gallery.querySelector('.artview');
  const photo = gallery.querySelector('.still');
  const compare = gallery.querySelector('.original');
  const looks = [...gallery.querySelectorAll('.switch button')];
  function showLook(chosen) {
    looks.forEach(b=>b.setAttribute('aria-pressed',String(chosen===b)));
    const pair = artview.classList.contains('comparing');
    const {img,title,copy} = chosen.dataset;
    const shot = (file,name,alt) => {
      const image = new Image();
      image.src = file;
      image.alt = alt;
      if(!pair) return image;
      const frame = document.createElement('div');
      frame.className='old-new';
      const label = document.createElement('span');
      label.textContent = name;
      frame.append(image,label);
      return frame;
    };
    const current = shot(img,chosen.textContent,title);
    if(pair) photo.replaceChildren(shot('../lab/cc/media/art/show-raw.webp','원본','조명과 화면 효과 적용 전 외줄 공연장'),current);
    else photo.replaceChildren(current);
    gallery.querySelector('.notes h3').textContent=title;
    gallery.querySelector('.notes p').textContent=copy;
    animate(photo);
  }
  looks.forEach(b=>b.onclick=()=>showLook(b));
  compare.onclick=()=>{
    const pair=artview.classList.toggle('comparing');
    compare.setAttribute('aria-pressed',String(pair));
    compare.textContent=pair?'한 장으로 보기':'원본과 비교';
    showLook(looks.find(b=>b.getAttribute('aria-pressed')==='true'));
  };
  for (const row of [looks,featureButtons]) row.forEach((b,i)=>{
    b.onkeydown=e=>{
      const at={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:row.length-1}[e.key];
      if(at==null)return;
      e.preventDefault();
      const next=row[(at+row.length)%row.length];
      next.focus();
      if(row===looks)next.click();
    };
  });
  const guide=document.querySelector('.guide');
  const links=[...guide.querySelectorAll('a')];
  // A <base> points to the shared asset directory. Keep navigation within this document.
  for(const a of [...links,document.querySelector('footer a[href$="#scene-lead"]')]) {
    if(a) a.href = location.pathname + location.search + a.hash;
  }
  const sections=links.map(a=>document.getElementById(a.dataset.id));
  let active=-1,scheduled=false;
  function highlight(){
    scheduled=false;
    let n=0;
    for(let i=1;i<sections.length;i++) if(sections[i].getBoundingClientRect().top<innerHeight*.36)n=i;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)n=links.length-1;
    if(n===active)return;
    active=n;
    links.forEach((a,i)=>i===n?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    const a=links[n];
    guide.scrollLeft=a.offsetLeft+(a.offsetWidth-guide.clientWidth)/2;
  }
  function update(){if(!scheduled){scheduled=true;requestAnimationFrame(highlight);}}
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  highlight();
  if(new URLSearchParams(location.search).get('from')==='island'){
    for (const a of document.querySelectorAll('.resume-back,.sl-back-home')) a.href='../lab/home/index.html';
  }
})();
