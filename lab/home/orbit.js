if (document.documentElement.classList.contains('orbit')) {
  const find = s => document.querySelector(s);
  // Show the work before the résumé. Keep the legacy scene and goal section intact.
  const projects=find('#projects').closest('.pj');
  find('.hero').after(projects);
  const navWork=find('.nv a[href="#projects"]');
  if(navWork)find('.nv a[href="#skills"]')?.before(navWork);
  const photo = find('.hero .pt');
  photo.insertAdjacentHTML('afterbegin',`<div class="orbit-portrait" aria-hidden="true"><i></i><i></i><i></i></div>`);
  const layout = ()=>{
    const el=document.documentElement;
    const r=photo.getBoundingClientRect();
    el.classList.toggle('orbit-reading',r.bottom<120);
    if(innerWidth<=1100 && r.bottom>=120)
      el.style.setProperty('--portrait-y', Math.round(r.top+r.height*.5)+'px');
  };
  addEventListener('scroll',layout,{passive:true});
  addEventListener('resize',layout);
  addEventListener('load',layout);
  new ResizeObserver(layout).observe(photo);
  layout();
  let last;
  addEventListener('orbit:pick',({detail:p})=>{
    last?.classList.remove('orbit-active');
    last=p.host;last.classList.add('orbit-active');
  });
}
