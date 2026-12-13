if (document.documentElement.classList.contains('orbit')) {
  const find = s => document.querySelector(s);
  // Show the work before the résumé. Keep the legacy scene and goal section intact.
  const projects=find('#projects').closest('.pj');
  find('.hero').after(projects);
  const navWork=find('.nv a[href="#projects"]');
  if(navWork)find('.nv a[href="#skills"]')?.before(navWork);
  const photo = find('.hero .pt');
  photo.insertAdjacentHTML('afterbegin',`<div class="orbit-portrait" aria-hidden="true"><i></i><i></i><i></i></div>`);
  const how = find('.hero .how');
  how.innerHTML = `<button type="button" class="orbit-play"><span aria-hidden="true"></span><b>커튼콜 플레이 영상<small>4인 팀장 · 기획 및 구현</small></b></button>
    <div class="hero-path"><a href="../sub/axe/index.html">갓 오브 워 전투 분석 <span aria-hidden="true">↗</span></a><a href="#test">외줄 테스트 기록 <span aria-hidden="true">↓</span></a>
    <a href="#projects" class="orbit-projects">전체 프로젝트 <span aria-hidden="true">↓</span></a></div>`;
  how.insertAdjacentHTML('afterend','<nav class="orbit-links" aria-label="구역 바로가기"></nav>');
  const links=find('.orbit-links');
  for(const section of document.querySelectorAll('.main:not(.pj) .sec[id]')){
    const link=document.createElement('a');
    link.href='#'+section.id;
    link.textContent=section.querySelector('h2').textContent;
    link.onclick=e=>{e.preventDefault();section.scrollIntoView({behavior:'smooth'});};
    links.append(link);
  }
  find('.orbit-play').onclick=()=>find('.tbv').click();
  find('.orbit-projects').onclick=e=>{
    const link=find('.toc a[href="#projects"]');
    if(link){e.preventDefault();link.click();}
  };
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
