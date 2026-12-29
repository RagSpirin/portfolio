// Keep selection, teaser and playback on the same surface.
function mountShowcase({intro,$,el,button,choose,link}){
  const root=document.documentElement, header=$('.top .tbv');
  const works=[
    {name:'커튼콜',type:'협동 액션',meta:'PC, Unity 6',subtitle:'2~4인 협동 탈출 게임',
      copy:'AI의 감시 아래 공연을 강요받는 서커스 단원들, 무대에서 익힌 묘기로 지하 공장을 빠져나가는 2~4인 협동 탈출 게임',
      art:'../cc/media/demo-095-lead.webp',ph:'data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAwBACdASoUAAsAPt1apkyopSOiMAgBEBuJQBOiP/wG0DOBRsU9sevrlgAA/uNWCgRXyhCARhHcmxUVBDRxvL5sK9LPMLAs/Xpa+wd54t643kVqxHPDB9UTnYwB02/WLuAYCBFuOPp9xZosQAA=',src:'../cc/media/demo-095.mp4',preview:'../cc/media/demo-095-preview.mp4',duration:'2:19',color:'#ed927d',
      url:'../cc/index.html?from=island',action:'프로젝트 보기',
      facts:[['역할','4인 팀 팀장, 게임 기획 및 구현'],['맡은 일','게임 원안과 외줄타기 규칙 설계, 공장 탈출로와 추격자 단독 제작'],['결과','세 번째 테스트(M3 빌드)에서 다시 하고 싶다는 응답 8명 중 8명']]},
    {name:'갓 오브 워',type:'전투 분석',meta:'2018년작, 라그나로크 비교',subtitle:'리바이어던 도끼 전투 분석',
      copy:'던진 도끼가 돌아오는 동안 플레이어가 무엇을 보고 다음 행동을 정하는지, 공식 전투 영상 속 적의 반응과 카메라 움직임으로 살펴본 분석',
      art:'../../analysis/leviathan-axe/img/axe-hero-lead.webp',ph:'data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAACQAwCdASoUAAsAPt1apkyopSOiMAgBEBuJQBOgAg1yUVB/ADAAAP6jcB2WRyuePYGiZeYIgtBM/im+OSS6Sc1r/yR7/hM2dxSTYy4THNdgOi7JWp88j7he28JMygjgoqXY1MQOmy4AAA==',color:'#84c9ff',
      url:'../sub/axe/index.html?from=island',action:'장면별 분석 보기',
      facts:[['형식','개인 분석, 2018년작과 라그나로크 비교'],['질문','도끼가 돌아오는 동안 플레이어는 누구를 보고 있어야 할까'],['정리','도끼를 여덟 부품으로 나눈 구조와 아홉 단계 구현 순서']]},
    {name:'Doll Eye Pinball',type:'핀볼 로그라이트',meta:'웹, Godot',subtitle:'핀볼 로그라이트',
      copy:'인형의 유리눈을 공처럼 튕겨 저주받은 장난감을 고치는 게임. 부품마다 수리 조건이 달라, 공이 어디로 튈지 생각하며 직접 꾸미는 핀볼판',
      art:'../../pinball/wave-one.webp',ph:'data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAACQAwCdASoUAAsAPt1cpkyopSOiMAgBEBuJZ0wAU0ATew1x4ZrQAP7v6jkYqi4Jw6iVIR51c3vDYczLCIOZvi5dBr3uLlXVUpdukt6OGZ4Eb4GmAd0oAAAA',src:'../../pinball/gameplay.mp4',duration:'0:13',color:'#f39cca',
      url:'../sub/pinball/index.html?from=island',action:'프로젝트 보기',
      facts:[['역할','3인 팀 PM, 시스템과 레벨 기획'],['맡은 일','수리부품의 발동 조건과 판마다 부품을 놓을 자리 설계'],['결과','기획한 수리부품 4종 중 3종을 웹 빌드에 적용해 제출']]},
    {name:'펄어비스',type:'QA 근무 기록',meta:'2025.10 – 2026.01',subtitle:'붉은사막 QA 근무 기록',
      copy:'펄어비스에서 세 달간 《붉은사막》을 테스트한 경험. 같은 퀘스트에서 어떤 조작을 했을 때 진행이 멈추는지 좁혀 간 과정',
      art:'../../qa-journal/process-repro.webp',ph:'data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAABwAwCdASoUAAkAPt1eqE0opSQiMAgBEBuJYwC7Ef/gUISZ9gAA/u/FSmfTK+lxRrm7mdHybxTizvU4kxdDl8+ekUkF9nRRPSbJbYeViMwnjvSSK5US38Wxd/vD+B8gAAA=',color:'#a7dece',
      url:'../sub/qa/index.html?from=island',action:'재현 과정 보기',
      facts:[['역할','붉은사막 QA 아르바이트, 약 3개월, 계약 기간 만료'],['맡은 일','챕터 검수, 진행 오류 재현과 Jira 등록'],['이후 업무','아이템 점검, 시퀀스 더빙 검수']]}
  ];
  // 그림을 받는 동안 검은 빈칸 대신 같은 그림을 아주 작게 줄인 색을 보여 준다.
  const wash=(img,w,fit)=>{img.style.background='url('+w.ph+') center/'+fit+' no-repeat';};
  const nav=el('div','feature-nav'),front=el('div','front-label'),meta=el('span','');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','대표작 미리보기 선택');
  const tabs=works.map((w,i)=>{
    const b=button('',()=>select(i),'feature-option'),pic=el('img',''),caption=el('span','');
    wash(pic,w,'cover');pic.src=w.art;pic.alt='';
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
  const title=el('strong',''),subtitle=el('small',''),summary=el('dl','work-intro work-facts');
  const actions=el('div','feature-actions'),direct=link('',''),actionName=el('span','');
  direct.className='feature-open';
  direct.append(actionName);
  actions.append(direct);
  poster.alt='';poster.fetchPriority='high';
  spill.width=32;spill.height=18;spill.setAttribute('aria-hidden','true');
  const light=spill.getContext('2d');
  let lastBounce=-1;
  function bounce(frame){
    if(!light||root.dataset.motion==='off'||!reel.isConnected)return;
    light.drawImage(frame,0,0,32,18);spill.classList.add('lit');
  }
  poster.addEventListener('load',()=>{poster.style.background='';bounce(poster);});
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
  content.append(summary,actions);
  intro.append(front,reel,content,nav);
  let autoplay=root.dataset.motion==='on'&&!navigator.connection?.saveData,visible=false,teaser=false,full=false,current=-1;
  function previewLabel(playing){
    toggle.title=playing?'미리보기 멈추기':'미리보기 재생';
    toggle.setAttribute('aria-label',toggle.title);
    const d=playing?'M6 4h4v16H6zm8 0h4v16h-4z':'M6 3v18l15-9z';
    toggle.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg><span>미리보기</span>';
  }
  function use(url){
    if(movie.getAttribute('src')!==url)movie.src=url;
  }
  function sync(){
    const w=works[current];
    if(!w?.src)return;
    if(!visible||document.hidden||$('dialog[open]')||teaser){
      movie.pause();previewLabel(false);return;
    }
    if(full)return;
    if(!autoplay){movie.pause();previewLabel(false);return;}
    use(w.preview||w.src); // The muted loop uses a light copy; the full film keeps sound and detail.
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
    use(w.src);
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
    wash(poster,w,'cover');poster.src=w.art;title.textContent=w.name;subtitle.textContent=w.subtitle;
    meta.textContent=w.meta;summary.replaceChildren(...w.facts.flatMap(([k,v])=>[el('dt','',k),el('dd','',v)]));summary.setAttribute('aria-label',w.name+' 요약');
    actionName.textContent=w.action;
    direct.href=still.href=w.url;
    direct.setAttribute('aria-label',w.name+' '+w.action);
    still.setAttribute('aria-label',w.name+' '+w.action);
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
