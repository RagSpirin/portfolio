(() => {
  const one=(selector,root=document)=>root.querySelector(selector);
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const original=one('#published').content;
  const from=selector=>one(selector,original);
  const create=(tag,content)=>{
    const node=document.createElement(tag);
    if(content)node.textContent=content;
    return node;
  };
  const tiles=all('.works button');
  const links=tiles.map(b=>new URL(b.dataset.url,document.baseURI));
  const legacy=tiles.findIndex(b=>location.hash==='#'+b.dataset.doc);
  if(legacy>=0){location.replace(links[legacy].href);return;}

  const motion=one('#motion'),prefersStatic=matchMedia('(prefers-reduced-motion: reduce)');
  const moving=()=>document.documentElement.dataset.motion!=='off';
  function indicateMotion(){
    motion.hidden=false;
    motion.title=moving()?'배경 움직임 멈추기':'배경 움직임 켜기';
    motion.setAttribute('aria-label',motion.title);
    one('path',motion).setAttribute('d',moving()?'M3 2h3.5v12H3zm6.5 0H13v12H9.5z':'M3 1v14l11-7Z');
  }
  motion.onclick=()=>{
    const next=moving()?'off':'on';
    document.documentElement.dataset.motion=next;
    try{localStorage.setItem('jhr-motion',next);}catch{}
    indicateMotion();
  };
  function restoreMotion(){
    let option;
    try{option=localStorage.getItem('jhr-motion');}catch{}
    document.documentElement.dataset.motion=option||(prefersStatic.matches?'off':'on');
    indicateMotion();
  }
  restoreMotion();
  prefersStatic.addEventListener('change',restoreMotion);
  window.addEventListener('pageshow',restoreMotion);
  window.addEventListener('storage',e=>{if(e.key==='jhr-motion')restoreMotion();});

  const stage=one('#reader'),title=one('#reader-title'),sheets=one('#sheets');
  function display(name,type,...children){
    title.textContent=name;
    stage.className=type;
    sheets.replaceChildren(...children);
    stage.showModal();
    stage.scrollTop=0;
  }
  one('#close').onclick=()=>stage.close();
  stage.onclick=e=>{
    if(e.target!==stage)return;
    const box=stage.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)stage.close();
  };
  stage.onclose=()=>{
    const video=one('video',stage);
    if(video){video.pause();video.removeAttribute('src');video.load();}
    sheets.replaceChildren();
  };
  function photo(img,url){
    const large=img.cloneNode();
    large.loading='eager';
    large.src=url||img.getAttribute('src');
    display('자료 크게 보기','photo',large,create('p',img.alt));
  }
  function contact(){
    const channels=one('.channels').cloneNode(true);
    const copy=create('button','이메일 주소 복사');
    copy.onclick=async()=>{
      const email=one('a',channels).textContent;
      try{await navigator.clipboard.writeText(email);copy.textContent='이메일 주소를 복사했습니다';}
      catch{
        const range=document.createRange();
        range.selectNodeContents(one('a',channels));
        const sel=window.getSelection();
        sel.removeAllRanges();sel.addRange(range);
        copy.textContent='선택한 이메일 주소를 복사해 주세요';
      }
    };
    display('주형락 · 게임 기획자','compact',channels,copy);
  }

  const clips=[
    ['외줄타기','m3-tightrope','두 명이 같은 줄 위에서 균형을 맞추며 불붙은 고리를 피합니다.'],
    ['인간 대포','m3-cannon-catch','한 명이 대포를 타고 날아오면 동료가 트램펄린을 옮겨 받아 줍니다.'],
    ['탈출로','m3-escape-cannon-conveyor-chase','추격자를 피해 세 갈래로 흩어진 단원들이 다음 구간에서 다시 만납니다.'],
    ['전체 영상','curtaincall-play','커튼콜 전체 플레이 영상']
  ];
  function play(){
    const video=create('video');
    video.controls=true;
    video.playsInline=true;
    const info=create('div'),note=create('p'),file=create('a','영상 파일 열기 ↗');
    file.target='_blank';
    file.rel='noopener';
    info.append(note,file);
    function loadVideo(path,description){
      video.src=path+'.mp4';
      file.href=video.src;
      note.textContent=description;
      video.play().catch(()=>{ /* Native playback controls are available. */ });
    }
    if(current===1){
      display('DOLL EYE PINBALL · 플레이 영상','movie',video,info);
      loadVideo('../../pinball/gameplay','첫 웨이브부터 곰 인형 보스전까지의 플레이입니다.');
      return;
    }
    const menu=create('nav');
    menu.className='choices';
    menu.setAttribute('aria-label','장면 선택');
    display('커튼콜 · 플레이 영상','movie',video,menu,info);
    choices(menu,clips.map(c=>c[0]),0,i=>{
      loadVideo('../../curtaincall/assets/'+clips[i][1],clips[i][2]);
    });
  }
  one('#play').onclick=play;
  function choices(holder,names,initial,onChange){
    const buttons=names.map((label,i)=>{
      const b=create('button',label);
      b.onclick=()=>select(i);
      b.onkeydown=e=>{
        const next={ArrowLeft:(i+names.length-1)%names.length,ArrowRight:(i+1)%names.length,Home:0,End:names.length-1}[e.key];
        if(next===undefined)return;
        e.preventDefault();buttons[next].focus();select(next);
      };
      return b;
    });
    function select(i){
      buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',i===k));
      onChange(i);
    }
    holder.replaceChildren(...buttons);
    select(initial);
  }
  function specs(){
    const entries=['#project-curtaincall','#project-pinball','#analysis .analysis-entry','#project-golem'].map(from);
    const selector=create('div'),detail=create('article');
    selector.className='choices';selector.setAttribute('role','group');selector.setAttribute('aria-label','프로젝트 선택');
    choices(selector,tiles.slice(0,entries.length).map(b=>b.getAttribute('aria-label')),current,i=>{
      const copy=all('.project-spec,.project-work,.analysis-body,.project-still',entries[i]).map(n=>n.cloneNode(true));
      detail.replaceChildren(...copy);
      one('.spec-link,.analysis-link',detail).href=links[i].href;
      const analysis=one('.analysis-body',detail);
      if(analysis){
        one('.analysis-question',analysis).textContent='공식 전투 영상에서 도끼를 던지고, 적을 맞히고, 다시 받는 장면을 나눠 봤습니다. 화면에서 확인한 동작과 제가 추정한 게임 규칙을 구분해 정리했습니다.';
        const observations=[
          '도끼를 던진 직후 크레토스의 팔과 화면 중앙의 조준점이 가리키는 방향',
          '도끼가 적에게 박힐 때 뒤로 젖혀지는 적의 몸과 크레토스의 빈손',
          '크레토스가 손을 내민 뒤 도끼가 곡선을 그리며 돌아오는 경로'
        ];
        const list=one('.work-points',analysis);
        one('dt',list.closest('dd').parentElement).textContent='영상에서 확인한 점';
        list.replaceChildren(...observations.map(s=>create('li',s)));
        one('dl>div:last-child dt',analysis).textContent='구현 제안';
        one('dl>div:last-child dd',analysis).textContent='도끼의 기능을 여덟 부분으로 나누고, 필요한 데이터와 구현 순서를 아홉 단계로 정리했습니다.';
      }
      const still=one('.project-still',detail);
      if(still)detail.append(still);
      stage.scrollTop=0;
    });
    display('담당 업무와 도구','specs',selector,detail);
  }
  const commands={pdf:()=>display('포트폴리오 PDF','compact',one('#downloads').content.cloneNode(true)),
    contact,specs};
  all('[data-open]').forEach(b=>b.onclick=commands[b.dataset.open]);


  function flash(node,name){
    if(!moving())return;
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
  }
  // Each tile controls one scene. Only the chosen detail link leaves this screen.
  const works=[
    {
      credit:'2~4인 협동 게임  ·  4인 팀장  ·  Unity',
      blurb:'서커스 단원들이 공연에서 익힌 묘기로 함께 탈출하는 게임입니다. 외줄타기와 인간 대포의 협동 규칙을 만들고, 마지막 탈출 구간을 혼자 설계하고 구현했습니다.',
      action:'기획 과정 보기',caption:'탈출로 콘셉트 아트',glow:'#859bff',
      source:['기획서 원본 ↗','https://drive.google.com/drive/folders/1nY7pFpd959c3cjdBxQ5fDnqlyLNOH_pG']
    },{
      credit:'핀볼 로그라이트  ·  3인 팀 PM  ·  Godot',
      blurb:'인형의 유리눈을 공처럼 튕겨 장난감을 수리하는 게임입니다. 플레이어가 공의 궤적을 바꿀 수 있도록 수리 부품의 기능과 웨이브별 배치를 설계했습니다.',
      action:'시스템 설계 보기',caption:'곰 인형 보스전',glow:'#d598ff',
      source:['웹에서 플레이 ↗','https://mohodu.github.io/godot-pinball-pjt/']
    },{
      credit:'갓 오브 워  ·  갓 오브 워 라그나로크  ·  개인 분석',
      blurb:'〈갓 오브 워〉 두 작품에서 도끼를 던지고 회수할 때 적의 반응과 카메라 움직임을 비교했습니다. 영상만으로 입력 시점을 판단하기 어려운 구간은 따로 표시했습니다.',
      action:'전투 분석서 보기',caption:'갓 오브 워',glow:'#75caff',
      jump:['회수 장면 분석','#recall']
    },{
      credit:'AI 게임 어시스턴트  ·  팀장  ·  서비스 기획',
      blurb:'마인크래프트에서 건물을 짓다가 다음 단계를 보려고 매번 영상으로 돌아갔습니다. 게임 안에서 바로 질문하고, 필요한 순간에 알림을 받는 서비스를 기획했습니다.',
      action:'서비스 기획 보기',caption:'서비스 콘셉트',glow:'#a9b0ff',
      jump:['사용 흐름 보기','#flow']
    },{
      credit:'붉은사막  ·  QA 아르바이트  ·  2025.10 – 2026.01',
      blurb:'같은 장면에서 어떤 조작을 하면 진행이 막히는지, 다시 시작하면 달라지는지 비교했습니다. 챕터 검수부터 Jira 이슈 등록까지 세 달간의 경험을 일지 53편에 남겼습니다.',
      action:'QA 근무일지 보기',caption:'펄어비스 웰컴 키트',glow:'#cbb8a0',
      jump:['업무에서 배운 점','#lessons-title']
    },{
      credit:'한양대학교 ERICA  ·  소프트웨어융합대학 학생회장',
      blurb:'두 단과대학의 1,800명 규모 새내기 배움터를 2박 3일간 총괄했습니다. 65개 항목의 진행표에 학과별 이동 시간과 담당자에게 연락할 시점을 정리했습니다.',
      action:'학생회 활동 보기',caption:'신입생 환영 행사',glow:'#ffa279',
      jump:['행사 준비 과정','#prep-title']
    }
  ];
  const work=one('#work'),profile=one('#profile'),rail=one('.works');
  const art=all('.art'),feature=one('#feature'),detail=one('#detail'),source=one('#source-link');
  let current=-1,hoverTimer;
  const indexOf=key=>tiles.findIndex(b=>b.dataset.doc===key);
  const cacheKey='jhr-selected-work';
  function reveal(btn){
    // Scroll the strip only. Moving the page would hide the top navigation.
    const b=btn.getBoundingClientRect(),r=rail.getBoundingClientRect();
    const distance=b.right>r.right-14 ? b.right-r.right+14 : Math.min(0,b.left-r.left-14);
    if(distance)rail.scrollBy({left:distance,behavior:moving()?'smooth':'instant'});
  }
  function select(index,remember=true){
    clearTimeout(hoverTimer);hoverTimer=0;
    const i=(index+tiles.length)%tiles.length;
    if(current===i){reveal(tiles[i]);return;}
    const btn=tiles[i],item=works[i];
    current=i;
    const image=one('img',art[i]);
    if(!image.src)image.src=image.dataset.src;
    const show=()=>{if(current===i)art.forEach((el,k)=>el.classList.toggle('current',k===i))};
    image.onerror=()=>{
      image.onerror=null;
      image.src=one('img',btn).src;
    };
    if(image.complete&&image.naturalWidth)show();
    else{
      if(!remember)art.forEach(el=>el.classList.remove('current'));
      image.onload=show;
    }
    tiles.forEach((b,k)=>{b.setAttribute('aria-pressed',i===k);b.tabIndex=i===k?0:-1;});
    work.dataset.selected=btn.dataset.doc;
    work.style.setProperty('--glow',item.glow);
    one('h1',feature).textContent=btn.getAttribute('aria-label');
    one('#credit').textContent=item.credit;
    one('#blurb').textContent=item.blurb;
    one('#play').hidden=i>1;
    one('[data-open="specs"]').hidden=i>3;
    detail.classList.toggle('primary',i>1);
    detail.textContent=item.action;
    detail.href=links[i].href;
    source.textContent=(item.source||item.jump)[0];
    source.href=item.source ? item.source[1] : detail.href+item.jump[1];
    source.target=item.source?'_blank':'_self';
    image.alt=item.caption;
    one('#caption').title=item.caption;
    one('#caption').setAttribute('aria-label',item.caption+' 이미지 보기');
    one('.counter b').textContent=String(i+1).padStart(2,'0');
    if(remember){
      flash(one('.copy',feature),'change');
      history.replaceState(history.state,'','#work-'+btn.dataset.doc);
    }
    try{sessionStorage.setItem(cacheKey,btn.dataset.doc);}catch{}
    reveal(btn);
  }
  function route(){
    const hash=location.hash.slice(1);
    const pane=['games','films','books'].includes(hash)?'library':hash==='profile'?'career':hash;
    const panes=all('#profile>section');
    const isProfile=panes.some(p=>p.id===pane);
    work.hidden=isProfile;
    profile.hidden=!isProfile;
    document.documentElement.dataset.zone=isProfile?pane:'work';
    one('.skip').href=isProfile?'#'+pane:'#work';
    for(const a of all('#sections a,.profile-tabs a')){
      if(a.hash==='#'+(a.closest('#sections')?(isProfile?'profile':'work'):pane))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    for(const p of panes)p.hidden=p.id!==pane;
    if(!isProfile){
      let i=hash.startsWith('work-')?indexOf(hash.slice(5)):-1;
      if(i<0&&hash==='work'){
        i=current;
        if(i<0)try{i=indexOf(sessionStorage.getItem(cacheKey));}catch{}
      }
      select(Math.max(0,i),false);
    }
    window.scrollTo(0,0);
  }
  route();
  window.addEventListener('hashchange',route);
  window.addEventListener('resize',()=>{if(!work.hidden)reveal(tiles[current]);});
  tiles.forEach((btn,i)=>{
    btn.onclick=()=>select(i);
    // A stationary cursor may land on a new tile after resize or navigation.
    // Only intentional mouse movement should start a preview.
    btn.onpointermove=e=>{
      if(e.pointerType!=='mouse'||e.buttons||!matchMedia('(hover:hover)').matches||i===current)return;
      if(!e.movementX&&!e.movementY)return;
      if(hoverTimer)return;
      hoverTimer=setTimeout(()=>{
        hoverTimer=0;
        if(!work.hidden&&!stage.open&&btn.matches(':hover')){
          select(i);
          if(rail.contains(document.activeElement))btn.focus({preventScroll:true});
        }
      },120);
    };
    btn.onpointerleave=()=>{clearTimeout(hoverTimer);hoverTimer=0;};
    btn.onkeydown=e=>{
      if(e.key==='Enter'&&i===current){e.preventDefault();detail.click();}
    };
    btn.onfocus=()=>{if(btn.matches(':focus-visible'))select(i);};
  });
  document.addEventListener('keydown',e=>{
    if(work.hidden||one('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return;
    const next={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:tiles.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    select(next);
    tiles[current].focus({preventScroll:true});
  });
  all('.counter button').forEach((b,i)=>b.onclick=()=>select(current+(i?1:-1)));
  let start;
  work.addEventListener('touchstart',e=>{
    start=!e.target.closest('button,a,.works')&&e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  work.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX;
    if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY))select(current+(dx<0?1:-1));
    start=null;
  },{passive:true});
  one('#caption').onclick=()=>photo(one('img',art[current]));

  const evidence=one('#evidence'),skills=all('.skill-cards .skill-card',original);
  const cases=[
    ['커튼콜 탈출로에서 다음 발판을 알려 주는 방법',0,'탈출로 동선 보기','#scene-3',[
      '마지막 탈출 구간을 혼자 설계하고 구현했습니다. 플레이어가 설명을 읽지 않고도 다음 발판을 찾도록 착지점에 조명을 달고 벽에 틈을 냈습니다.',
      '공연에서 익힌 외줄타기, 공중그네, 인간 대포를 탈출로 곳곳에 배치했습니다.',
      '핀볼 게임에서도 첫 판은 단추, 다음 판은 용수철로 연습한 뒤 여러 장치를 함께 쓰도록 순서를 정했습니다.'
    ]],
    ['인간 대포에서 동료가 착지를 돕도록 바꾼 이유',0,'인간 대포 설계 보기','#scene-2',[
      '첫 테스트에서 한 명이 대포를 타고 날아가는 동안 지상에 남은 동료는 기다리기만 했습니다. 두 번의 공연은 모두 실패했습니다.',
      '날아간 단원이 봉을 잡고 있는 동안만 지상의 톱이 멈추도록 바꿨습니다. 그사이 동료가 트램펄린을 밀고 지나가 착지할 자리에 맞춰야 합니다.',
      '두 번째 테스트에서는 세 번 중 두 번 성공했습니다. 설문에 답한 10명 모두 자신이 맡은 역할을 이해했다고 답했습니다.'
    ]],
    ['커튼콜에 외줄타기 연습 구간을 제안한 이유',0,'테스트 기록 보기','#scene-1',[
      '첫 테스트에서 외줄타기를 여섯 번 시도했지만 한 번도 끝까지 건너지 못했습니다. 왜 떨어졌는지 모르겠다는 의견도 있었습니다.',
      '공연 전에 짧은 줄에서 함께 연습할 수 있는 리허설을 제안했고, 담당 팀원이 구현했습니다. 연습 중에 떨어지면 바로 다시 시도할 수 있습니다.',
      '두 번째 테스트에서는 12회 중 4회 완주했습니다. 여전히 두 번째 구간의 회전 톱 앞에서 많이 떨어졌습니다.'
    ]],
    ['개발팀과 학생회에서 역할을 나눈 방법',5,'행사 운영 기록 보기','',[
      '커튼콜 팀장으로 게임 원안과 개발 순서를 정하고 팀원 세 명과 최종 빌드를 완성했습니다.',
      '외줄타기 개발이 늦어지면서 대기실 작업도 멈췄습니다. 각자 맡은 장면을 동시에 만들 수 있도록 일을 다시 나누고, 나중에 장면마다 달랐던 조작 기준을 통일했습니다.',
      '단과대학 학생회장으로 1,800명 규모의 새내기 배움터를 2박 3일간 운영했습니다. 65개 항목의 진행표에 학과별 이동 시각과 담당자의 연락 시점을 적었습니다.'
    ]],
    ['영화 〈브루탈리스트〉를 보고 설계한 탈출로',0,'공장 내부와 동선 보기','#scene-3',[
      '즐겨 보던 웹툰에서 서커스단이 갇힌다는 설정을 가져왔습니다. 친구끼리 서로의 실수에 웃을 수 있는 협동 게임을 만들고 싶었습니다.',
      '탈출 무대는 거대한 콘크리트 공장입니다. 영화 〈브루탈리스트〉의 건축물과 튀르키예 아야 소피아에서 느낀 공간의 크기를 떠올리며 설계했습니다.'
    ]]
  ];
  function playtestFigure(caption,...shots){
    const figure=create('figure'),pair=create('span');
    figure.className='skill-figure skill-figure-pair';
    for(const [file,description] of shots){
      const img=create('img');
      img.alt=description;
      img.style.aspectRatio='16 / 9';
      img.src='../../curtaincall/assets/'+file+'.webp';
      pair.append(img);
    }
    figure.append(pair,create('figcaption',caption));
    return figure;
  }
  choices(one('#abilities'),skills.map(s=>one('h4',s).textContent),2,i=>{
    const skill=skills[i],[heading,index,label,hash,points]=cases[i];
    const text=create('div'),link=create('a',label+' →');
    link.href=links[index].href+hash;
    const list=create('ul');
    list.className='skill-cases';
    for(const line of points)list.append(create('li',line));
    text.append(create('h3',heading),list,link);
    let figure=one('figure',skill).cloneNode(true);
    if(i===1){
      figure=playtestFigure('공중에서 봉을 잡는 순간(왼쪽)과 지상에서 동료를 받아 주는 순간(오른쪽)',
        ['m3-cannon-bar-play','한 명이 봉에 매달린 동안 동료가 트램펄린 손잡이를 잡고 있습니다.'],
        ['m3-cannon-catch','날아오는 동료를 트램펄린으로 받아 주는 장면입니다.']);
    }else if(i===2){
      const survey=figure,more=create('details'),summary=create('summary','게임 전체 설문과 플레이어 의견 보기');
      summary.className='skill-survey-q';
      summary.style.cursor='pointer';
      one('figcaption',survey).textContent='두 설문은 질문과 선택지가 달라 응답 비율을 직접 비교하기 어렵습니다. 이미지를 누르면 원문을 볼 수 있습니다.';
      one('.skill-survey-q',survey).textContent='플레이 중 다음에 할 일을 알 수 있었다고 답한 인원';
      const totals=all('.skill-survey-num',survey);
      totals[0].textContent='첫 테스트 12명 중 1명';
      totals[1].textContent='마지막 테스트 10명 중 7명';
      const replay=create('a','세 차례의 테스트에서 다시 플레이하고 싶다고 답한 인원 보기 →');
      replay.href=links[0].href+'#overview';
      replay.className='skill-survey-num';
      more.append(summary,survey,replay);
      figure=create('div');
      figure.append(playtestFigure('첫 테스트의 본 공연(왼쪽)과 두 번째 테스트에 추가한 연습용 외줄(오른쪽)',
        ['played-m1-rope','첫 테스트에서는 공연을 시작하자마자 건널 줄을 고릅니다.'],
        ['played-m2-practice','두 번째 테스트에서는 공연 전에 짧은 줄에서 점프와 균형 잡기를 연습합니다.']),more);
    }
    figure.style.minWidth='0';
    for(const img of all('img',figure)){
      const anchor=img.closest('a');
      let trigger=anchor;
      if(!trigger){
        trigger=create('button');
        img.replaceWith(trigger);trigger.append(img);
      }
      trigger.style.minWidth='0';
      trigger.onclick=e=>{e.preventDefault();photo(img,anchor?.getAttribute('href'));};
    }
    evidence.replaceChildren(text,figure);
    flash(evidence,'change');
  });
})();
