// Keep selection, teaser and playback on the same surface.
function mountShowcase({intro,$,el,button,choose,link}){
  const root=document.documentElement, header=$('.top .tbv');
  const works=[
    {name:'커튼콜',type:'협동 액션',meta:'Unity 6 · 4인 팀장',subtitle:'2~4인 협동 서커스 탈출 게임',
      evidence:['#rope-findings','외줄 완주 기록','0/6 → 4/12','외줄 완주 기록과 개선 과정, 1차 6회 중 0회에서 2차 12회 중 4회'],
      copy:'외줄타기 규칙을 설계하고 인간 대포와 탈출로를 직접 구현했습니다.',
      art:'../../curtaincall/assets/m3-tightrope-duet.webp',src:header.dataset.v,duration:'0:53',color:'#ed927d',
      url:'../cc/index.html?from=island',action:'기획서 보기'},
    {name:'갓 오브 워',type:'전투 분석',meta:'2018년작 · 라그나로크 비교',subtitle:'전투 분석',
      evidence:['#recall','도끼 회수','장면별 분석'],
      copy:'공식 전투 영상에서 도끼를 던지고 받는 네 장면을 골라, 다음 동작을 어떻게 예측할 수 있는지 분석했습니다.',
      art:'../../analysis/leviathan-axe/img/axe-hero.webp',color:'#84c9ff',
      url:'../sub/axe/index.html?from=island',action:'분석서 읽기'},
    {name:'Doll Eye Pinball',type:'핀볼 로그라이트',meta:'3인 팀 PM · 보드 설계',subtitle:'핀볼 로그라이트',
      evidence:['#brooch','첫 판의 수리 규칙','변경 전후'],
      copy:'인형의 눈을 공처럼 튕겨 장난감을 수리하는 게임입니다. 핀볼 보드와 수리 부품을 설계했습니다.',
      art:'../../pinball/wave-one.webp',src:'../../pinball/gameplay.mp4',duration:'0:13',color:'#f39cca',
      url:'../sub/pinball/index.html?from=island',action:'기획서 보기'},
    {name:'펄어비스',type:'QA 근무 기록',meta:'2025.10 – 2026.01',subtitle:'붉은사막 QA 근무 기록',
      evidence:['#notebook-title','수기 노트','공개본'],
      copy:'퀘스트가 멈출 때와 정상 진행될 때의 조작을 비교하고, 오류 재현 순서를 Jira에 기록했습니다.',
      art:'../../qa-journal/notes/thumb-02.webp?v=privacy-7',color:'#a7dece',
      url:'../sub/qa/index.html?from=island',action:'근무일지 읽기'}
  ];
  const nav=el('div','feature-nav'),front=el('div','front-label'),meta=el('span','');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','대표작 미리보기 선택');
  const tabs=works.map((w,i)=>{
    const b=button('',()=>select(i),'feature-option'),pic=el('img',''),caption=el('span','');
    pic.src=w.art;pic.alt='';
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
  const proof=link('',''), proofLabel=el('span',''), proofNote=el('b','');
  proof.className='proof-link';
  proof.append(proofLabel,proofNote);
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
    current=i;
    const w=works[i];
    choose(tabs,i);
    intro.style.setProperty('--accent',w.color);
    document.dispatchEvent(new CustomEvent('folio:feature',{detail:w.color}));
    movie.pause();movie.classList.remove('ready');
    movie.poster=w.art;
    movie.removeAttribute('src');movie.load();
    progress.style.transform='scaleX(0)';lastBounce=-1;
    spill.classList.remove('lit');
    matte.style.setProperty('--still','url("'+w.art+'")');
    poster.src=w.art;title.textContent=w.name;subtitle.textContent=w.subtitle;
    meta.textContent=w.meta;role.textContent=w.copy;
    actionName.textContent=w.action;
    direct.href=still.href=w.url;
    direct.setAttribute('aria-label',w.name+' '+w.action);
    still.setAttribute('aria-label',w.name+' '+w.action);
    const [hash,label,note,description]=w.evidence;
    proof.href=w.url+hash;
    proofLabel.textContent=label;proofNote.textContent=note;
    proof.setAttribute('aria-label',description||label+' '+note);
    watchLabel.textContent=i===0?'전체 영상':'플레이 영상';
    clock.textContent=w.duration||'';
    movie.setAttribute('aria-label',w.name+' 플레이 영상');
    hit.setAttribute('aria-label',w.name+' '+watchLabel.textContent+' 재생 '+clock.textContent);
    playerState(false);previewLabel(false);sync();
    if(root.dataset.motion==='on'){
      for(const node of [view,content])node.animate([{opacity:.43,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:310,easing:'cubic-bezier(.2,.7,.25,1)'});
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
  movie.addEventListener('playing',()=>{
    if(movie.paused||movie.readyState<2||!works[current]?.src)return;
    movie.classList.add('ready');previewLabel(true);
  });
  movie.addEventListener('ended',()=>{if(full)closePlayer(reel.contains(document.activeElement));});
  movie.addEventListener('error',()=>{
    if(!movie.hasAttribute('src'))return;
    movie.classList.remove('ready');playerState(false);
    toggle.hidden=hit.hidden=true;still.hidden=false;
  });
  reel.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&full&&!document.fullscreenElement)closePlayer(true);
  });
  select(0);
  header.onclick=()=>{
    select(0);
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
