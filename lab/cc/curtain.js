// M4 lighting studies. Keep the comparison aligned to the same camera.
(() => {
  function animate(node) {
    if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.animate([{opacity:.48, transform:'translateY(4px)'},{opacity:1, transform:'none'}],
      {duration:240, easing:'ease-out'});
  }
  const gallery = document.getElementById('stage-looks');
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
  looks.forEach((b,i)=>{
    b.onkeydown=e=>{
      const at={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:looks.length-1}[e.key];
      if(at==null)return;
      e.preventDefault();
      const next=looks[(at+looks.length)%looks.length];
      next.focus();
      next.click();
    };
  });
})();

// Keep the existing chapter links in view, including on narrow screens.
(() => {
  const guide = document.querySelector('.cc-guide');
  const nav = guide.querySelector('.sl-index');
  const links = Array.from(nav.querySelectorAll('a'));
  const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
  const header = document.getElementById('scene-header');
  const root = document.documentElement;
  const original = guide.querySelector('.sl-original');
  if (original) document.getElementById('cc-build').after(original);
  if (chapters.some(chapter => !chapter)) return;

  let current = -1, bar = 0, ticket = 0;
  function refresh() {
    ticket = 0;
    const pinned = guide.getBoundingClientRect().top <= bar;
    const limit = bar + guide.offsetHeight + Math.min(120, innerHeight * .2);
    let at = 0;
    while (at + 1 < chapters.length && chapters[at + 1].getBoundingClientRect().top <= limit) at++;
    if (Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 2) at = chapters.length - 1;
    guide.classList.toggle('pinned', pinned);
    if (current === at) return;
    current = at;
    for (const link of links) link.removeAttribute('aria-current');
    const link = links[at];
    link.setAttribute('aria-current','location');
    if (nav.scrollWidth > nav.clientWidth && !nav.querySelector(':focus-visible')) {
      nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    }
  }
  function schedule() {
    if (!ticket) ticket = requestAnimationFrame(refresh);
  }
  function edges() {
    nav.classList.toggle('off-left',nav.scrollLeft > 2);
    nav.classList.toggle('off-right',nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 2);
  }
  nav.addEventListener('scroll',edges,{passive:true});
  function measure() {
    edges();
    bar = getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    root.style.setProperty('--bar', bar + 'px');
    current = -1;
    schedule();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  observer.observe(guide);
  guide.classList.add('ready');
  addEventListener('scroll',schedule,{passive:true});
  measure();

  // The same inline reader is shared by photos, clips and documents.
  // Close stale media only when its source is about to disappear.
  function closePreview(group) {
    const opener = group?.querySelector('[aria-controls="sl-view"][aria-expanded="true"]');
    if (opener) opener.click();
  }
  const groups = ['.build-picks','.region-buttons','.switches'];
  for (const group of document.querySelectorAll(groups.join(','))) {
    const buttons = Array.from(group.querySelectorAll('button'));
    group.addEventListener('keydown',event => {
      const i = buttons.indexOf(event.target.closest('button'));
      if (i < 0) return;
      const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = buttons[(next + buttons.length) % buttons.length];
      target.focus({preventScroll:true});
      target.click();
    });
    group.addEventListener('click',event => {
      const target = event.target.closest('button');
      if (!target || target.getAttribute('aria-pressed') === 'true') return;
      const selected = group.querySelector('[aria-pressed=true]');
      const panel = selected?.getAttribute('aria-controls');
      if (panel) closePreview(document.getElementById(panel));
      else if (group.matches('.region-buttons')) closePreview(group.closest('.route-zones')?.querySelector('.zone:not([hidden])'));
    },true);
  }
})();
