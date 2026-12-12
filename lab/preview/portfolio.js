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
    if(video){
      const position=video.currentTime;
      const same=preview&&video.src===preview.src;
      video.pause();
      video.removeAttribute('src');
      video.load();
      if(same&&Number.isFinite(position))preview.currentTime=position;
    }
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
    ['플레이 영상','curtaincall-gameplay','세 번째 플레이테스트에서 외줄타기와 인간 대포, 대기실, 공장 탈출 장면을 순서대로 모았습니다.'],
    ['외줄타기','m3-tightrope','두 명이 같은 줄 위에서 균형을 맞추며 불붙은 고리를 피합니다.'],
    ['인간 대포','m3-cannon-catch','한 명이 대포를 타고 날아오면 동료가 트램펄린을 옮겨 받아 줍니다.'],
    ['탈출로','m3-escape-cannon-conveyor-chase','대포와 컨베이어 벨트를 지나 공장에서 추격자를 피해 달아나는 구간입니다.'],
  ];
  const clipPath=i=>(i===0?'./':'../../curtaincall/assets/')+clips[i][1];
  function play(clip=0,offset=0){
    const video=create('video');
    video.controls=true;
    video.playsInline=true;
    const info=create('div'),note=create('p'),file=create('a','영상 파일 열기 ↗');
    file.target='_blank';
    file.rel='noopener';
    info.append(note,file);
    function loadVideo(path,description){
      video.src=path+'.mp4';
      if(offset)video.currentTime=offset;
      offset=0;
      if(current!==1)file.href=video.src;
      note.textContent=description;
      video.play().catch(()=>{ /* Native playback controls are available. */ });
    }
    if(current===1){
      file.href='https://youtu.be/BcirzU4BLig';
      file.textContent='YouTube에서 보기 ↗';
      display('DOLL EYE PINBALL · 플레이 영상','movie',video,info);
      loadVideo('../../pinball/gameplay','첫 판부터 곰 인형 보스전까지, 주요 장면을 모았습니다.');
      return;
    }
    const menu=create('nav');
    menu.className='choices';
    menu.setAttribute('aria-label','장면 선택');
    display('커튼콜 · 플레이 영상','movie',video,menu,info);
    choices(menu,clips.map(c=>c[0]),clip,i=>{
      loadVideo(clipPath(i),clips[i][2]);
    });
  }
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
      credit:'2~4인 협동 탈출 게임  ·  팀장  ·  Unity',
      blurb:'서커스 공연에서 배운 묘기로 공장을 탈출합니다. 저는 4인 팀을 이끌며 외줄타기와 인간 대포의 협동 규칙을 설계했습니다. 마지막 탈출로는 Unity로 직접 만들었습니다.',
      action:'기획 과정 보기',glow:'#859bff',
      source:['기획서 원본 ↗','https://drive.google.com/drive/folders/1nY7pFpd959c3cjdBxQ5fDnqlyLNOH_pG']
    },{
      credit:'핀볼 로그라이트  ·  3인 팀 PM  ·  Godot',
      blurb:'인형의 유리눈을 튕겨 장난감을 수리하는 게임입니다. 처음엔 서로 다른 종류의 부품을 맞혀야 했는데, 첫 판엔 단추뿐이었습니다. 그래서 위치가 다른 단추 두 개를 맞혀도 수리되게 바꿨습니다.',
      action:'시스템 설계 보기',glow:'#d598ff',
      source:['웹에서 플레이 ↗','https://mohodu.github.io/godot-pinball-pjt/']
    },{
      credit:'갓 오브 워 두 작품의 전투 비교  ·  개인 분석',
      blurb:'도끼가 손에 닿자 크레토스의 팔이 살짝 뒤로 밀립니다. 이 짧은 반동에서 도끼의 무게가 느껴져, 두 작품에서 도끼를 던지고 다시 받는 동작을 장면별로 비교했습니다.',
      action:'전투 분석서 보기',glow:'#75caff',
      jump:['회수 장면 분석','#recall']
    },{
      credit:'게임 내 AI 공략 도우미  ·  팀장  ·  서비스 기획',
      blurb:'마인크래프트에서 건물을 지을 때마다 게임과 유튜브를 번갈아 봤습니다. 게임 안에서 바로 질문하고, 가진 재료로 뭘 만들 수 있는지 확인하는 대화창을 기획했습니다.',
      action:'서비스 기획 보기',glow:'#a9b0ff',
      jump:['사용 흐름 보기','#flow']
    },{
      credit:'붉은사막  ·  QA 아르바이트  ·  근무일지 53편',
      blurb:'제가 여러 단계를 거쳐 재현한 퀘스트 오류를 담당자분은 버튼 몇 번으로 보여 주셨습니다. 그 뒤로는 꼭 필요한 조작만 추려서 Jira에 적었습니다.',
      action:'QA 근무일지 보기',glow:'#cbb8a0',
      jump:['업무에서 배운 점','#lessons-title']
    },{
      credit:'한양대학교 ERICA  ·  소프트웨어융합대학 학생회장',
      blurb:'두 단과대학이 함께 연 1,800명 규모의 새내기 배움터를 총괄했습니다. 마지막 날엔 무대에 오르기 직전까지 무전으로 학과별 도착 상황을 확인하고 사회를 봤습니다.',
      action:'학생회 활동 보기',glow:'#ffa279',
      jump:['행사 준비 과정','#prep-title']
    }
  ];
  const work=one('#work'),profile=one('#profile'),rail=one('.works');
  const feature=one('#feature'),detail=one('#detail'),source=one('#source-link');
  let current=-1,hoverTimer;
  const indexOf=key=>tiles.findIndex(b=>b.dataset.doc===key);
  const cacheKey='jhr-selected-work';
  const still=(name,path,alt,fit='contain')=>({name,src:'../../'+path+'.webp',alt,fit});
  const ccScene=(i,poster)=>({
    ...still(clips[i][0],'curtaincall/assets/'+poster,clips[i][2]),
    video:clipPath(i)+'.mp4',clip:i
  });
  // Selections lead straight to the related evidence on each project page.
  const scenes={
    cc:[
      ccScene(0,'m3-tightrope-duet'),
      {...ccScene(1,'m3-tightrope-duet'),section:'#scene-1',action:'외줄 테스트 보기',
        text:'처음엔 공연이 시작된 뒤에야 둘이 균형을 맞춰 볼 수 있었습니다. 여섯 번 모두 떨어지는 걸 보고 공연 전에 짧은 줄에서 연습하는 시간을 제안했습니다.'},
      {...ccScene(2,'m3-cannon-catch'),section:'#scene-2',action:'협동 규칙 보기',
        text:'한 사람이 날아가면 다른 사람은 구경만 했습니다. 그래서 공중에 있는 사람이 봉을 잡으면 지상의 톱이 멈추게 했습니다. 그 틈에 동료가 트램펄린을 옮겨 받아 줍니다.'},
      {...ccScene(3,'m3-reel-chase'),section:'#scene-3',action:'탈출로 설계 보기',
        text:'이동봉이 하나뿐이라 뒤에 온 동료들이 줄을 서서 기다렸습니다. 컨베이어 구간을 세 갈래로 나누고, 먼저 건넌 사람이 추격자를 유인해 시간을 벌 수 있게 했습니다.'}
    ],
    pin:[
      {...still('플레이 영상','pinball/wave-one','첫 판부터 곰 인형 보스전까지'),video:'../../pinball/gameplay.mp4'},
      {...still('부품 배치','pinball/place-brooch','첫 판에서 브로치를 끼울 위치를 고르는 장면'),section:'#scene-2',
        text:'브로치를 단추 옆에 끼우면 둘을 연달아 맞히기 좋습니다. 플리퍼에서 바로 노릴 수 있는 자리도 두고 싶어서, 직접 공을 튕겨 보며 위치를 조정했습니다.'},
      {...still('세 번째 판','pinball/wave-three','장난감 북과 태엽 대포가 있는 세 번째 판'),section:'#scene-3',
        text:'첫 판의 단추로 반사각을, 다음 판의 용수철로 튕기는 거리를 익힙니다. 세 번째 판부터는 공을 곧장 돌려보내는 북과 공을 받아 다시 쏘는 대포를 섞었습니다.'},
      {...still('보스전','pinball/teddy-boss','곰 인형을 수리하는 마지막 판'),section:'#scene-4',
        text:'곰 인형의 팔에 맞으면 공이 엉뚱한 쪽으로 튑니다. 인형을 수리하는 게 목표인데, 제출 당일 점수를 올려야 하는지 인형을 맞혀야 하는지 헷갈렸다는 말을 들었습니다.'}
    ],
    axe:[
      still('회수 장면','analysis/leviathan-axe/img/recall-fly','PlayStation 공식 전투 가이드 2.6초 · 손으로 돌아오는 도끼'),
      {...still('회수 분석','analysis/leviathan-axe/img/fig-return','리바이어던 도끼의 회수 과정 분석'),section:'#scene-3',
        text:'크레토스가 빈손을 내밀고 0.1초 뒤, 손과 도끼가 한 화면에 들어옵니다. 도끼가 아직 손에 닿기 전인데도 둘 사이의 거리를 보고 잡을 순간을 짐작할 수 있었습니다.'},
      {...still('투척','analysis/leviathan-axe/img/throw-release','PlayStation 공식 전투 가이드 1.4초 · 투척 직후'),section:'#scene-1',
        text:'도끼가 손을 떠난 뒤에도 크레토스의 팔은 적을 향해 있습니다. 팔과 조준점이 같은 방향을 가리켜서 도끼를 잠깐 놓쳐도 어디로 날아갔는지 알 수 있었습니다.'},
      {...still('명중','analysis/leviathan-axe/img/throw-hit','PlayStation 공식 전투 가이드 1.9초 · 적의 반응'),section:'#scene-2',
        text:'도끼가 박힌 적은 뒤로 젖혀지고, 화면 앞에는 빈손이 남습니다. 공격이 맞았다는 것과 다음 공격에 쓸 도끼가 아직 돌아오지 않았다는 걸 한 화면에서 읽을 수 있습니다.'}
    ],
    go:[
      still('대화 시안','golem/portal-concept','게임 안에서 포털에 관해 질문하는 화면 시안'),
      {...still('초반 안내','golem/first-steps-concept','처음 게임을 시작하는 플레이어에게 보여 주는 안내 시안'),section:'#flow',
        text:'처음 게임을 켜면 무엇부터 물어봐야 할지도 막막합니다. 지금 가진 재료로 할 수 있는 일을 먼저 보여 주고, 왜 그 순서가 좋은지도 읽을 수 있게 구성했습니다.'},
      {...still('알림 시안','golem/flow-alert','화살 부족과 가방 용량 알림의 표시 위치'),section:'#scene-2',
        text:'가방이 가득 찼다는 사실은 묻기 전에 알고 싶었습니다. 왼쪽에서 공략을 읽는 중에도 알림을 놓치지 않도록 오른쪽에 한 줄로 띄웠습니다.'},
      {...still('설문 결과','golem/survey-priorities','게임 특화 AI 선택 기준 · 대학생 53명, 복수 응답'),section:'#scene-3',
        text:'설문에 참여한 대학생 53명 중 50명이 공략의 신뢰성을 중요하게 봤습니다. 그래서 추천 행동 옆에 지금 가진 재료와 추천 이유도 함께 보여 주기로 했습니다.'}
    ],
    qa:[
      {name:'오류 재현',src:'../../qa-journal/notes/02.webp?v=privacy-7',alt:'퀘스트 오류 재현 및 재검증 기록 · 업무 정보 가림'},
      {name:'Jira 기록',src:'../../qa-journal/notes/04.webp?v=privacy-7',alt:'Jira 이슈 등록과 확인 절차를 정리한 수기 노트 · 업무 정보 가림',section:'#scene-2',
        text:'진행이 멈춘 때와 다음 장면으로 넘어간 때의 조작을 나란히 적었습니다. Jira에서 같은 오류가 이미 올라왔는지 찾아본 뒤, 오류가 생긴 쪽의 조작 순서를 등록했습니다.'},
      {name:'재검수',src:'../../qa-journal/notes/06.webp?v=privacy-7',alt:'챕터 검수와 녹화 과정을 정리한 수기 노트 · 업무 정보 가림',section:'#scene-3',
        text:'이미 보고된 오류가 제 차례에는 나타나지 않았습니다. 가끔씩만 생길 수 있다는 설명을 듣고, 다음 검수에서 같은 구간을 다시 확인할 수 있게 기록해 뒀습니다.'},
      {...still('웰컴 키트','qa-journal/notes/welcome-kit','펄어비스 입사 당시 받은 웰컴 키트'),section:'#index-title',
        text:'2025년 10월부터 이듬해 1월까지 붉은사막 QA로 일했습니다. 처음에는 챕터를 플레이하며 녹화했고, 나중에는 더빙 검수에 쓰일 장면을 골라 녹화했습니다.'}
    ],
    co:[
      still('행사 현장','student-council/retreat-hall','새내기 배움터 마지막 날 무대에서 본 강당','cover'),
      {...still('좌석 배치','student-council/retreat-assembly-map','첫날 신입생에게 보여 준 학과별 강당 배치도'),section:'#scene-1',
        text:'신입생이 처음 온 강당에서 바로 알아볼 수 있는 건 자기 학과 이름이었습니다. 모일 자리를 학과별로 색을 나눠 표시하고, 버스 번호는 출발할 때 따로 안내했습니다.'},
      {...still('진행표','student-council/retreat-cue-sheet','첫날 선발대 집합과 숙소 준비를 정리한 공동 진행표'),section:'#scene-2',
        text:'학과별로 강당까지 걸리는 시간이 달랐습니다. 전체 행사 시작 시각에서 거꾸로 계산해 출발 시간과 담당자끼리 연락할 시점을 65개 항목의 진행표에 적었습니다.'},
      {...still('환영 행사','student-council/orientation-stage','신입생 환영 행사에서 마이크를 들고 진행하는 모습'),section:'#events-title',
        text:'단과대학 학생회장으로 신입생 환영 행사를 진행했습니다. 정기 회의에서는 학과별로 열고 싶은 행사와 필요한 지원을 물어보고, 그 의견을 행사와 복지 사업에 반영했습니다.'}
    ]
  };
  const reel=one('.reel'),openMedia=one('#media-open'),footage=one('.footage');
  const takeList=one('.takes'),bar=one('.transport'),toggle=one('#media-toggle');
  const [elapsed,total]=all('time',bar),track=one('input',bar);
  let take,preview=null,manualPause=prefersStatic.matches&&!moving(),inView=true;
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function reflect(){
    const isPlaying=preview&&!preview.paused&&!preview.ended;
    toggle.setAttribute('aria-label',isPlaying?'미리보기 일시정지':'미리보기 재생');
    one('path',toggle).setAttribute('d',isPlaying?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 3v14l12-7z');
    reel.classList.toggle('playing',!!isPlaying);
    if(!preview)return;
    const t=preview.currentTime||0,d=Number.isFinite(preview.duration)?preview.duration:0;
    elapsed.textContent=clock(t);
    total.textContent=clock(Math.round(d));
    track.disabled=!d;
    track.max=d||1;
    track.value=t;
    track.style.setProperty('--played',(d?t/d*100:0)+'%');
    track.setAttribute('aria-valuetext',clock(t)+' / '+clock(Math.round(d)));
  }
  function syncPreview(){
    if(!preview)return;
    if(manualPause||document.hidden||work.hidden||!inView||one('dialog[open]')){
      preview.pause();
      return;
    }
    if(!preview.paused)return;
    const next=preview;
    next.play().catch(()=>{
      // Autoplay may be blocked. Keep the poster and manual controls available.
      if(next===preview)reflect();
    });
  }
  function picture(entry){
    const img=create('img');
    img.alt=entry.alt;
    img.src=entry.src;
    img.style.objectFit=entry.fit||'contain';
    img.onerror=()=>{
      img.onerror=null;
      img.src=one('img',tiles[current]).src;
      img.alt=tiles[current].getAttribute('aria-label');
    };
    footage.replaceChildren(img);
    openMedia.setAttribute('aria-label',entry.name+' 이미지 크게 보기');
  }
  function release(){
    if(!preview)return;
    const retired=preview;
    preview=null;
    retired.pause();
    retired.removeAttribute('src');
    retired.load();
  }
  function showTake(entry){
    if(entry===take)return;
    release();
    take=entry;
    const item=works[current];
    one('#blurb').textContent=entry.text||item.blurb;
    detail.href=links[current].href+(entry.section||'');
    detail.textContent=entry.action||item.action;
    bar.hidden=!entry.video;
    reel.classList.remove('playing');
    reel.style.setProperty('--poster','url("'+entry.src+'")');
    if(entry.video){
      const v=preview=create('video');
      v.muted=true;
      v.defaultMuted=true;
      v.playsInline=true;
      v.loop=true;
      v.poster=entry.src;
      v.preload=manualPause?'metadata':'auto';
      v.setAttribute('aria-label',entry.alt);
      for(const type of ['play','pause','loadedmetadata','timeupdate','ended']){
        v.addEventListener(type,()=>{if(v===preview)reflect();});
      }
      v.onerror=()=>{
        if(v!==preview)return;
        preview=null;
        bar.hidden=true;
        reel.classList.remove('playing');
        picture(entry);
      };
      openMedia.setAttribute('aria-label',entry.name.replace(/ 영상$/,'')+' 영상 크게 보기');
      footage.replaceChildren(v);
      v.src=entry.video;
      reflect();
      syncPreview();
    }else picture(entry);
    flash(footage,'fresh');
  }
  function showWork(key){
    const entries=scenes[key];
    reel.classList.toggle('has-movie',!!entries[0].video);
    choices(takeList,entries.map(item=>item.name),0,i=>showTake(entries[i]));
    for(const [i,button] of all('button',takeList).entries()){
      button.title=entries[i].alt;
      button.setAttribute('aria-controls','media-open');
    }
  }
  toggle.onclick=()=>{
    if(!preview)return;
    manualPause=!preview.paused;
    syncPreview();
  };
  track.oninput=()=>{if(preview)preview.currentTime=Number(track.value);};
  openMedia.onclick=()=>{
    if(preview)play(take.clip,preview.currentTime);
    else photo(one('img',footage));
  };
  new MutationObserver(syncPreview).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    syncPreview();
  }).observe(footage);
  window.addEventListener('pagehide',()=>preview?.pause());
  window.addEventListener('pageshow',syncPreview);
  document.addEventListener('visibilitychange',syncPreview);
  prefersStatic.addEventListener('change',()=>{
    manualPause=prefersStatic.matches;
    syncPreview();
  });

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
    tiles.forEach((b,k)=>{b.setAttribute('aria-pressed',i===k);b.tabIndex=i===k?0:-1;});
    work.dataset.selected=btn.dataset.doc;
    work.style.setProperty('--glow',item.glow);
    one('h1',feature).textContent=btn.getAttribute('aria-label');
    one('#credit').textContent=item.credit;
    one('[data-open="specs"]').hidden=i>3;
    showWork(btn.dataset.doc);
    source.textContent=(item.source||item.jump)[0];
    source.href=item.source ? item.source[1] : detail.href+item.jump[1];
    source.target=item.source?'_blank':'_self';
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
    syncPreview();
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
      },220);
    };
    btn.onpointerleave=()=>{clearTimeout(hoverTimer);hoverTimer=0;};
    btn.onkeydown=e=>{
      if(e.key==='Enter'&&i===current){e.preventDefault();detail.click();}
    };
    btn.onfocus=()=>{if(btn.matches(':focus-visible'))select(i);};
  });
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.target===track||work.hidden||one('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return;
    const next={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:tiles.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    select(next);
    tiles[current].focus({preventScroll:true});
  });
  all('.counter button').forEach((b,i)=>b.onclick=()=>select(current+(i?1:-1)));
  let start;
  work.addEventListener('touchstart',e=>{
    start=!e.target.closest('button,a,input,.works')&&e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  work.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX;
    if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY))select(current+(dx<0?1:-1));
    start=null;
  },{passive:true});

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
