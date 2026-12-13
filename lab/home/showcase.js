// Keep selection, teaser and playback on the same surface.
function mountShowcase({intro,$,el,button,choose,link}){
  const root=document.documentElement, header=$('.top .tbv');
  const works=[
    {name:'커튼콜',type:'협동 액션',meta:'Unity 6 · 4인 팀장',subtitle:'2~4인 협동 서커스 탈출 게임',
      copy:'외줄타기 규칙을 설계하고 인간 대포와 탈출로를 직접 구현했습니다.',
      art:'../../curtaincall/assets/m3-tightrope-duet.webp',src:header.dataset.v,duration:'0:53',color:'#ed927d',
      url:'../cc/index.html?from=island',action:'기획서 보기'},
    {name:'갓 오브 워',type:'전투 분석',meta:'2018년작 · 라그나로크 비교',subtitle:'전투 분석',
      copy:'도끼가 손을 떠나 돌아올 때까지 카메라가 무엇을 비추는지 네 장면으로 나눠 분석했습니다.',
      art:'../../analysis/leviathan-axe/img/axe-hero.webp',color:'#84c9ff',
      url:'../sub/axe/index.html?from=island',action:'분석서 읽기'},
    {name:'Doll Eye Pinball',type:'핀볼 로그라이트',meta:'3인 팀 PM · 보드 설계',subtitle:'핀볼 로그라이트',
      copy:'인형의 눈을 튕겨 장난감을 고칩니다. 서로 다른 단추 두 개를 맞혀야 수리가 끝나도록 설계했습니다.',
      art:'../../pinball/wave-one.webp',src:'../../pinball/gameplay.mp4',duration:'0:13',color:'#f39cca',
      url:'../sub/pinball/index.html?from=island',action:'기획서 보기'},
    {name:'펄어비스',type:'QA 근무 기록',meta:'2025.10 – 2026.01',subtitle:'붉은사막 QA 근무 기록',
      copy:'퀘스트가 멈출 때와 정상 진행될 때의 조작을 비교하고, 오류 재현 순서를 Jira에 기록했습니다.',
      art:'../../qa-journal/notes/02.webp?v=privacy-7',thumbnail:'../../qa-journal/notes/thumb-02.webp?v=privacy-7',color:'#a7dece',
      url:'../sub/qa/index.html?from=island',action:'근무일지 읽기'}
  ];
  const nav=el('div','feature-nav'),front=el('div','front-label'),meta=el('span','');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','대표작 미리보기 선택');
  const tabs=works.map((w,i)=>{
    const b=button('',()=>select(i),'feature-option'),pic=el('img',''),caption=el('span','');
    pic.src=w.thumbnail||w.art;pic.alt='';
    caption.append(el('b','',w.name),el('small','',w.type));
    b.style.setProperty('--accent',w.color);
    b.setAttribute('aria-label',w.name+' '+w.type);b.setAttribute('aria-controls','feature-screen');
    b.append(pic,caption);return b;
  });
  nav.append(...tabs);
  front.append(el('span','','대표작과 실무 경험'),meta);
  const reel=el('div','reel-shell'), view=el('div','play-reel'), matte=el('i','reel-matte');
  reel.id='feature-screen';
  const spill=el('canvas','reel-light'),poster=el('img',''),movie=el('video','reel-preview');
  const title=el('strong',''),subtitle=el('small',''),role=el('p','work-role');
  const actions=el('div','feature-actions'),direct=link('',''),actionName=el('span','');
  direct.className='feature-open';
  direct.append(actionName);
  const evidence=[
    ['외줄 완주','0/6 → 4/12','rope-compare','1차 6회 중 0회와 2차 12회 중 4회 비교'],
    ['카메라 분석','4장면','camera-timeline','도끼를 던지고 회수하는 네 장면 비교'],
    ['수리 경로','A·B 비교','brooch-routes','같은 단추와 다른 단추를 맞힌 결과 비교'],
    ['QA 일지','53편','qa-workflow','일지 53편 중 공개한 사례로 보는 검수 과정']
  ];
  const proof=link('',works[0].url),metric=el('span',''),result=el('b','');
  proof.className='proof-link';proof.append(metric,result);
  actions.append(direct,proof);
  poster.alt='';poster.fetchPriority='high';
  spill.width=32;spill.height=18;spill.setAttribute('aria-hidden','true');
  const light=spill.getContext('2d');
  let lastBounce=-1;
  function bounce(frame){
    if(!light||root.dataset.motion==='off'||!reel.isConnected)return;
    light.drawImage(frame,0,0,32,18);spill.classList.add('lit');
  }
  poster.addEventListener('load',()=>bounce(poster));
  const progress=el('i','reel-progress');
  const hit=button('',openPlayer,'reel-hit'),still=link('','');
  still.className='reel-hit';
  const watch=el('span','watch'),clock=el('time',''),watchLabel=el('span','');
  watch.append(el('i',''),watchLabel,clock);
  hit.append(watch);
  still.innerHTML='<span class="still-arrow" aria-hidden="true">↗</span>';
  const toggle=button('',()=>{autoplay=!autoplay;sync();},'reel-toggle');
  const back=button('미리보기로',()=>closePlayer(true),'reel-toggle reel-back');
  back.setAttribute('aria-label','영상 닫고 미리보기로 돌아가기');
  movie.muted=true;movie.playsInline=true;movie.loop=true;movie.preload='none';
  movie.setAttribute('aria-hidden','true');
  view.append(matte,poster,movie,title,subtitle,progress,hit,still);
  reel.append(spill,view,toggle,back);
  const content=el('div','feature-info');
  content.setAttribute('aria-live','polite');content.setAttribute('aria-atomic','true');
  content.append(role,actions);
  intro.append(front,reel,content,nav);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let autoplay=root.dataset.motion==='on'&&!navigator.connection?.saveData,visible=false,teaser=false,full=false,current=-1;
  function previewLabel(playing){
    toggle.title=playing?'미리보기 멈추기':'미리보기 재생';
    toggle.setAttribute('aria-label',toggle.title);
    const d=playing?'M6 4h4v16H6zm8 0h4v16h-4z':'M6 3v18l15-9z';
    toggle.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg><span>미리보기</span>';
  }
  function sync(){
    const w=works[current];
    if(!w?.src)return;
    if(!visible||document.hidden||$('dialog[open]')||teaser){
      movie.pause();previewLabel(false);return;
    }
    if(full)return;
    if(!autoplay){movie.pause();previewLabel(false);return;}
    if(!movie.hasAttribute('src'))movie.src=w.src;
    movie.play().catch(error=>{
      if(error.name==='NotAllowedError'&&!full){autoplay=false;previewLabel(false);}
    });
  }
  function playerState(active){
    full=active;
    const w=works[current];
    reel.classList.toggle('playing',active);
    back.hidden=!active;toggle.hidden=active||!w.src;
    hit.hidden=active||!w.src;still.hidden=!!w.src;
    movie.controls=active;movie.muted=!active;movie.loop=!active;
    if(active)movie.removeAttribute('aria-hidden');
    else movie.setAttribute('aria-hidden','true');
  }
  function openPlayer(){
    const w=works[current];
    if(!w.src)return;
    if(!movie.hasAttribute('src'))movie.src=w.src;
    playerState(true);
    if(movie.currentTime)movie.currentTime=0;
    movie.play().catch(()=>{}); // Native controls remain available if playback is blocked.
    movie.focus({preventScroll:true});
  }
  function closePlayer(focus){
    movie.pause();playerState(false);
    if(focus)hit.focus({preventScroll:true});
    sync();
  }
  function select(i){
    if(i===current)return;
    const prev=current;
    current=i;
    const w=works[i];
    const stillFrame=prev>=0&&poster.complete&&poster.naturalWidth?poster.cloneNode():null;
    view.querySelector('.past-frame')?.remove();
    if(stillFrame){
      stillFrame.className='past-frame';
      poster.after(stillFrame);
      const fade=()=>{
        if(current!==i||!stillFrame.isConnected)return;
        stillFrame.animate({opacity:[1,0]},{duration:reduce.matches?140:380,easing:'ease-out'}).onfinish=()=>stillFrame.remove();
      };
      poster.src=w.art;
      poster.decode().then(fade,fade);
    }
    choose(tabs,i);
    intro.style.setProperty('--accent',w.color);
    document.dispatchEvent(new CustomEvent('folio:feature',{detail:w.color}));
    movie.pause();movie.removeAttribute('src');movie.load();
    movie.classList.remove('ready');progress.style.transform='scaleX(0)';lastBounce=-1;
    spill.classList.remove('lit');
    matte.style.setProperty('--still','url("'+w.art+'")');
    if(!stillFrame)poster.src=w.art;
    title.textContent=w.name;subtitle.textContent=w.subtitle;
    meta.textContent=w.meta;role.textContent=w.copy;
    actionName.textContent=w.action;
    direct.href=still.href=w.url;
    direct.setAttribute('aria-label',w.name+' '+w.action);
    still.setAttribute('aria-label',w.name+' '+w.action);
    const [what,number,hash,description]=evidence[i];
    proof.href=w.url+'#'+hash;metric.textContent=what;result.textContent=number;
    proof.setAttribute('aria-label',w.name+' '+description);
    if(w.src)lastFilm=current;
    if(prev>=0)document.dispatchEvent(new CustomEvent('folio:work',{detail:[0,3,1,null][i]}));
    updateShortcut();
    watchLabel.textContent=i===0?'전체 영상':'플레이 영상';
    clock.textContent=w.duration||'';
    movie.setAttribute('aria-label',w.name+' 플레이 영상');
    hit.setAttribute('aria-label',w.name+' '+watchLabel.textContent+' 재생 '+clock.textContent);
    playerState(false);previewLabel(false);sync();
    if(prev>=0){
      for(const node of [title,subtitle,content]){
        node.getAnimations().filter(a=>a.id==='feature-copy').forEach(a=>a.cancel());
        node.animate(reduce.matches?{opacity:[.6,1]}:
          {opacity:[.4,1],transform:['translateY(6px)','none']},
          {id:'feature-copy',duration:reduce.matches?130:390,easing:'cubic-bezier(.2,.7,.25,1)'});
      }
    }
  }
  movie.addEventListener('timeupdate',()=>{
    if(movie.duration)progress.style.transform='scaleX('+movie.currentTime/movie.duration+')';
    if(visible&&!movie.paused&&movie.readyState>=2&&Math.abs(movie.currentTime-lastBounce)>.36){
      lastBounce=movie.currentTime;bounce(movie);
    }
  });
  document.addEventListener('play',e=>{
    if(e.target!==movie&&!e.target.muted)movie.pause();
  },true);
  movie.addEventListener('playing',()=>{movie.classList.add('ready');previewLabel(true);});
  movie.addEventListener('ended',()=>{if(full)closePlayer(reel.contains(document.activeElement));});
  movie.addEventListener('error',()=>{
    if(!movie.hasAttribute('src'))return;
    movie.classList.remove('ready');playerState(false);
    toggle.hidden=hit.hidden=true;still.hidden=false;
  });
  reel.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&full&&!document.fullscreenElement)closePlayer(true);
  });
  // Match the shortcut to the film in view. Stills keep a named shortcut to the last film.
  let lastFilm=0;
  const menu=$('.toc');
  function shortcut(){
    const projects=$('#projects').getBoundingClientRect();
    const inView=projects.top<=innerHeight*.35&&projects.bottom>innerHeight*.5;
    const screen=inView&&$('.project-screen');
    const film=screen&&$('.project-image.has-film',screen);
    if(film)return {screen,film,id:Number($('#projects').dataset.feature)===1?2:0};
    return {id:lastFilm};
  }
  function updateShortcut(){
    const {id}=shortcut();
    header.lastChild.textContent=id===2?'핀볼 영상':'커튼콜 영상';
    header.title=works[id].name+' 플레이 영상';
    header.setAttribute('aria-label',header.title);
  }
  // A single marker follows focus across both desktop and wrapped mobile rows.
  function placeMarker(){
    const at=tabs[current];
    if(!at?.offsetWidth)return;
    nav.style.setProperty('--slot',at.offsetLeft+'px');
    nav.style.setProperty('--baseline',at.offsetTop+at.offsetHeight+'px');
    nav.style.setProperty('--slot-width',at.offsetWidth+'px');
  }
  select(0);
  new ResizeObserver(placeMarker).observe(nav);
  new MutationObserver(placeMarker).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  new MutationObserver(updateShortcut).observe(menu,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  new MutationObserver(updateShortcut).observe($('#projects'),{attributes:true,attributeFilter:['data-feature']});
  header.onclick=()=>{
    const {screen,film,id}=shortcut();
    lastFilm=id;
    if(film){
      if(screen.classList.contains('screening'))$('.work-return',screen).click();
      film.click();return;
    }
    select(id);
    $('.toc a[href="#top"]').click();
    openPlayer();
  };
  window.addEventListener('folio:motion',e=>{
    if(!e.detail||!navigator.connection?.saveData){autoplay=e.detail;if(!full)sync();}
  });
  document.addEventListener('folio:teaser',e=>{teaser=e.detail;sync();});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.25;sync();
  },{threshold:[0,.25]}).observe(reel);
  new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([entry])=>{
    root.classList.toggle('past-reel',!entry.isIntersecting&&entry.boundingClientRect.bottom<=(entry.rootBounds?.top??52)+1);
  },{rootMargin:'-52px 0px 0px'}).observe(reel);
}
