// Compact views reference the original notes, evidence and media controls.
if(document.documentElement.classList.contains('orbit')){
  const root=document.documentElement;
  const $=(q,el=document)=>el.querySelector(q);
  const all=(q,el=document)=>[...el.querySelectorAll(q)];
  const el=(tag,cls,text)=>{
    const x=document.createElement(tag);x.className=cls;
    if(text)x.textContent=text;return x;
  };
  const button=(text,handler,cls='read-more')=>{
    const b=el('button',cls,text);b.type='button';b.onclick=handler;return b;
  };
  const choose=(buttons,i)=>buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  const read=window.folioRead;
  const src=$('#published').content;
  // Keep links in copied reports inside this version of the portfolio.
  const articles={'curtaincall':'cc','pinball':'sub/pinball','golem':'sub/golem',
    'student-council':'sub/council','qa-journal':'sub/qa','analysis/leviathan-axe':'sub/axe'};
  for (const a of [...all('a[href]',src),...all('a[href]')]) {
    if(a.target==='_blank')a.removeAttribute('target');
    let href=a.getAttribute('href');
    for(const [from,to] of Object.entries(articles)) {
      if(href==='../../'+from+'/index.html')href='../'+to+'/index.html';
    }
    const article=href.match(/^(\.\.\/(?:cc|sub\/[^/]+)\/index\.html)(?:[?#]|$)/);
    if(article)a.setAttribute('href',article[1]+'?from=island');
  }
  const copyOf=(q,scope=src)=>$(q,scope).cloneNode(true);
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=button('',()=>{
    setMotion(root.dataset.motion==='off');
    try{localStorage.setItem('portfolio.motion',root.dataset.motion);}catch{}
  },'motion-toggle');
  function setMotion(on){
    root.dataset.motion=on?'on':'off';
    motion.title=on?'배경 멈추기':'배경 켜기';
    motion.setAttribute('aria-label',motion.title);
    motion.setAttribute('aria-pressed',String(on));
    motion.textContent=on?'배경':motion.title;
    dispatchEvent(new CustomEvent('folio:motion',{detail:on}));
  }
  $('.top .tbx').before(motion);
  function restoreMotion(){
    let option;
    try{option=localStorage.getItem('portfolio.motion');}catch{}
    setMotion(option ? option==='on' : !calm.matches);
  }
  restoreMotion();
  calm.addEventListener('change',restoreMotion);
  addEventListener('storage',e=>{if(e.key==='portfolio.motion')restoreMotion();});
  addEventListener('pageshow',e=>{if(e.persisted)restoreMotion();});

  const groups=all('.main:not(.pj)>.sec');
  const brand=$('.top .me');
  const symbol=$('.design-badge svg',src);
  if(symbol)brand.prepend(symbol.cloneNode(true));
  brand.append(el('span','brand-caption','게임 기획 포트폴리오'));
  $('.toc a[href="#skills"] span').textContent='기획 역량';
  $('#skills .sh h2').textContent='기획 역량';

  // First screen leads with work. Personal interests stay available by choice.
  const hero=$('.hero'),profile=el('div','profile'), intro=el('div','lead-work');
  const introCopy=$('.one',hero);
  const interest=el('div','interest');
  interest.append(copyOf('.intro-copy'),copyOf('.profile-facts'),$('.bdg',hero));
  $('.hero .role').textContent=$('.hero-heading>p',src).textContent;
  const link=(title,url)=>{const a=el('a','',title);a.href=url;return a;};
  profile.append($('.role',hero),$('h1',hero),el('p','profile-focus','시스템, 콘텐츠 기획'));
  // 읽는 사람이 맡은 직무에 따라 먼저 볼 상세로 바로 간다.
  const byField=el('nav','field-links');
  byField.setAttribute('aria-labelledby','field-links-title');
  const fieldTitle=el('p','','분야별로 먼저 볼 기록');fieldTitle.id='field-links-title';
  byField.append(fieldTitle,link('게임 기획','../cc/index.html?from=island'),link('QA','../sub/qa/index.html?from=island'),
    link('팀 운영','../cc/index.html?from=island#team-log'),link('AI 협업','../sub/ai/index.html?from=island'));
  profile.append(byField);
  mountShowcase({intro,$,el,button,choose,link});
  // 12/22 형락 님: 첫 화면의 소개 발췌 줄(주제 셋과 한 줄)은 없앤다. 소개 전문은 경력과 경험 머리에서 연다.
  introCopy.remove();
  $('.how',hero).remove();
  hero.append(profile,intro);
  // 도구는 첫 화면 소개 바로 아래 한 곳에만 둔다(12/22 형락 님: 두 번 나오고 로고만 있어 안 읽힘).
  // 묶음 여섯을 한 줄로 놓고 로고 옆에 이름을 늘 보여 준다.
  const toolSource=$('.career-tool-groups',src);
  if(toolSource){
    const tools=el('section','hero-tools');
    tools.setAttribute('aria-labelledby','hero-tools-title');
    const title=el('h2','','활용 가능한 도구');title.id='hero-tools-title';
    const grid=el('div','hero-tool-grid');
    const labels={'게임 개발':'게임 구현','기획과 문서':'기획서와 발표 자료','일정, 이슈, 소통':'일정 관리와 이슈 공유','버전 관리':'버전 관리','아트와 사운드':'이미지와 음성 제작','AI 개발 보조':'AI 개발 보조'};
    const lists=new Map();
    for(const group of toolSource.children){
      const key=group.firstElementChild.textContent.trim();
      const list=document.createElement('ul');
      for(const item of group.querySelectorAll('li')){
        const li=document.createElement('li'),img=item.querySelector('img').cloneNode();
        img.alt='';li.append(img,el('span','',item.textContent.trim()));list.append(li);
      }
      lists.set(key,list);
      const box=el('div','hero-tool-group');
      box.append(el('h3','',labels[key]||key),list);
      grid.append(box);
    }
    const move=(from,to,name,index)=>{
      const tool=[...lists.get(from)?.children||[]].find(item=>item.textContent.trim()===name);
      if(tool&&lists.get(to))lists.get(to).insertBefore(tool,lists.get(to).children[index]||null);
    };
    move('게임 개발','게임 개발','C#',1);
    move('기획과 문서','일정, 이슈, 소통','스프레드시트');
    tools.append(title,grid);
    hero.append(tools);
  }
  $('.goal').textContent=$('.closing-copy',src).textContent;
  const shortGoal=el('div','short-goal');
  const goalMore=read.bind(button('목표 전문',()=>read('앞으로의 목표',[copyOf('.closing-copy')],'goal-page',goalMore,shortGoal)));
  shortGoal.append(el('span','','제가 만든 게임도 누군가의 올해의 게임이 됐으면 좋겠습니다.'),goalMore);
  $('.goal').after(shortGoal);
  $('.gl').textContent=$('.closing-lead',src).textContent;
  const shots=all('.closing-shots li',src);
  all('.goty li').forEach((li,i)=>{
    $('span',li).textContent=$('.closing-year',shots[i]).textContent;
    $('b',li).textContent=$('b',shots[i]).textContent;
    $('img',li).alt=$('img',shots[i]).alt;
  });
  const navNames={'#career':'경력과 경험','#play':'플레이 기록','#projects':'프로젝트와 분석','#goal':'목표와 연락'};
  for(const [hash,name] of Object.entries(navNames)){
    for(const node of all('.nv a[href="'+hash+'"],.toc a[href="'+hash+'"] span'))node.textContent=name;
    const title=$(hash+' h2');
    if(title)title.textContent=name;
  }
  $('.fw .ct').append(link('GitHub','https://github.com/RagSpirin'));
  const pdf=$('.dl').cloneNode(true);
  pdf.className='pdf-links';
  pdf.firstChild.textContent='포트폴리오 PDF　';
  $('.fw').append(pdf);
  window.restoreAbilities({src,read,button,el,choose,$,all});

  mountExperience({src,read,button,el,copyOf,$,all,interest});
  window.restoreRecords({src,read,button,el,choose,$,all});

  const work=$('#projects'), projects=all('.ft',work);
  const header=el('header','sh');
  header.append($('h2',work));work.prepend(header);
  const names=['커튼콜','Doll Eye Pinball','G’olem','갓 오브 워'];
  const projectSources=all('#projects .resume-project,#analysis .analysis-entry',src);
  const showSpec=(i,trigger)=>{
    const source=projectSources[i],parts=[copyOf('.project-spec,.analysis-body',source)];
    // Tools are already visible with the selected project.
    $('.project-tools',parts[0])?.parentElement.remove();
    if($('.project-work',source))parts.push(copyOf('.project-work',source));
    const scene=$('figure',source);
    if(scene){
      const explanation=el('div','published-caption');
      explanation.append(...all('figcaption',scene).map(n=>n.cloneNode(true)));
      if(i!==0)parts.push(explanation);
    }
    if(i===0){
      const captions=el('dl','clip-captions');
      for(const btn of all('.clip-choice button',source)){
        captions.append(el('dt','',btn.textContent),el('dd','',btn.dataset.caption));
      }
      parts.push(captions);
    }
    if(i===1){
      const youtube=el('a','spec-link','YouTube에서 핀볼 영상 보기 ↗');
      youtube.href='https://youtu.be/BcirzU4BLig';
      parts.push(youtube);
    }
    read(names[i]+', '+trigger.textContent,parts,'work-page published-work',trigger,spotlight);
  };
  // Each card opens the full project from the start. Its footer previews the work here.
  const chooser=el('div','work-select'), spotlight=el('div','spotlight');
  const grid=el('div','work-grid');
  const galleryBack=button('전체 목록',()=>{
    const origin=Number(work.dataset.feature);
    compareWorks();remember('#projects');jump(work,true);
    $('.work-inspect',devTiles[origin]).focus({preventScroll:true});
  },'read-more gallery-back');
  header.append(galleryBack);
  const works=[
    ['4인 팀장, 협동 액션','서커스 단원들이 무대에서 익힌 묘기로 지하 공장을 빠져나가는 2~4인 협동 게임. 게임 원안과 외줄타기 규칙을 설계하고, 공장 탈출로와 추격자는 단독으로 제작',
      'Unity 6, C#, Jira','담당 업무와 영상','#ffac91'],
    ['3인 팀 PM, 핀볼 로그라이트','인형의 유리눈을 튕겨 장난감을 수리하는 핀볼 게임. 단추 두 개를 맞힌 공이 브로치로 돌아오도록 직접 꾸미는 핀볼판',
      'Godot, GDScript','13초 영상 재생','#ffaed7'],
    ['4인 팀장, 창업 프로젝트','게임 화면을 떠나지 않고 공략을 물어보는 AI 도우미 기획안. 지금 가진 재료로 만들 수 있는 아이템까지 답하는 대화창',
      'PowerPoint, 한글','시안과 성과','#f3cf93'],
    ['개인 분석, 2018년작과 라그나로크','던진 도끼가 손으로 돌아오는 순간을 플레이어가 어떻게 알아차리는지, 손동작과 카메라 움직임으로 비교한 분석',
      '공식 영상, 개발자 강연','분석 범위','#9edaff']
  ];
  const projectActions=['프로젝트 보기','보드 설계 보기','시안과 설문 보기','장면별 분석 보기'];
  // 펼쳐 보는 개발 카드 넷. 사이에 다른 카드가 끼어도 번호로 찾게 따로 모아 둔다.
  const devTiles=[];
  function inspectWork(i){
    showWork(i);remember('#work-'+i);jump(work,true);
    if(i===1) screenFilm($('.project-image.has-film',spotlight),names[i]+' 플레이 영상');
    else options[i].focus({preventScroll:true});
  }
  projects.forEach((p,i)=>{
    const [role,story,tools,action,color]=works[i];
    const card=el('article','work-tile'),open=link('',$(':scope > a.bt',p).getAttribute('href'));
    card.style.setProperty('--accent',color);
    open.className='work-story';
    const source=$(':scope>.shot,:scope>.ph .shot',p);
    const picture=$('img',source).cloneNode();
    picture.alt='';picture.loading='lazy';
    const scene=el('span','tile-art');
    scene.append(picture);
    if(i<2)open.dataset.preview=i===0?source.dataset.v:'../../pinball/gameplay.mp4';
    const caption=el('div','tile-caption');
    const title=el('h3','',names[i]);
    title.id='work-title-'+i;
    caption.append(el('span','tile-credit',role),title,el('p','',story));
    open.append(scene,caption);
    open.setAttribute('aria-label',names[i]+' '+projectActions[i]);
    card.setAttribute('aria-labelledby',title.id);
    const foot=el('footer','tile-foot');
    const inspect=button(action,()=>inspectWork(i),'work-inspect');
    if(i===1)inspect.classList.add('play-now');
    inspect.setAttribute('aria-label',names[i]+' '+action);
    inspect.setAttribute('aria-controls','selected-work');
    foot.append(el('span','',tools),inspect);
    card.append(open,foot);grid.append(card);devTiles.push(card);
  });
  chooser.setAttribute('role','group');
  chooser.setAttribute('aria-label','프로젝트 선택');
  spotlight.id='selected-work';
  spotlight.setAttribute('role','region');
  spotlight.setAttribute('aria-labelledby','work-heading');
  header.after(grid);
  const options=names.map((name,i)=>{
    const b=button(name,()=>{showWork(i);remember('#work-'+i);},'work-pick');
    b.setAttribute('aria-controls',spotlight.id);
    const thumb=copyOf(':scope>.shot img,:scope>.ph .shot img',projects[i]);
    thumb.alt='';thumb.loading='lazy';
    b.prepend(thumb);
    b.dataset.work=i;return b;
  });
  chooser.append(...options);header.after(chooser,spotlight);

  // 두 묶음: 위는 만든 것(프로젝트 개발), 아래는 팀과 일정을 꾸린 것(프로젝트 관리).
  // 관리 카드는 이 자리에서 펼치지 않고 그 기록이 있는 쪽으로 간다. 결과 줄을 직접 달아 split.js 가 커튼콜 결과를 붙이지 않게 한다.
  const managed=[
    ['커튼콜 팀 운영','4인 팀장, 일정과 협업 관리',
      '작업 관리 도구와 문서 도구, 팀 대화방을 직접 개설해 사용법을 매뉴얼로 남기고, 네 명이 맡은 작업을 개발 단계별로 관리',
      ['작업 관리','단계마다 할 일과 담당, 기한을 정하고 플레이테스트 결과로 다음 작업 결정'],'Jira, Confluence, Discord','팀 운영 기록 보기',
      '../cc/index.html#team-log','../../curtaincall/assets/pm-jira-timeline.webp','#ffac91','left top'],
    ['Studio OS','커튼콜 팀 관리 사이트',
      'Jira와 Confluence에 흩어진 팀 업무를 한곳에서 관리하는 사이트. 기능과 화면은 직접 정하고, 구현과 자료 이전은 AI 코딩 도구가 담당',
      ['첫 제안부터 개설 기록까지','달력으로 8일'],'Codex, Cloudflare Workers, MCP','제작 사례 보기',
      '../sub/studio/index.html','../../studio-os/card.webp','#c5b3ff','left top'],
    ['AI 협업과 검증','게임, 리소스, 웹 제작',
      '게임 기획과 리소스, 웹 제작에서 직접 정한 조건과 AI에게 맡긴 일을 나누고, 결과를 확인한 범위까지 남긴 기록',
      ['먼저 볼 세 사례','팀 자료 저장 시험, 소품 35종 교체 검사, 옛 첫 화면 오류'],'ChatGPT, Codex, Claude, Tripo','협업 기록 보기',
      '../sub/ai/index.html','../../ai-practice/props-top.webp','#ece38a','right top'],
    ['새내기 배움터 운영','학생회장, 두 단과대학 공동 행사',
      '입구가 하나뿐인 강당에 사람이 한꺼번에 몰리지 않도록 학과별 출발 시각을 나눈 행사 운영',
      ['동선과 일정','출발지와 도착지 담당자가 연락할 시점까지 65개 항목 진행표에 정리'],'공동 진행표, 강당 배치도','운영 기록 보기',
      '../sub/council/index.html','../../student-council/retreat-hall-card.webp','#ffcf8a','center top']
  ];
  // 개발 묶음의 제작 과정 사례. 커튼콜 대기실 일이라 커튼콜 카드 옆에 두고, 관리 카드처럼 그 기록이 있는 쪽으로 간다.
  const processCase=['맵 제작 방식 개선','커튼콜 대기실',
    '구조물 사이의 틈을 발견하고, 고치기 전에 의도한 배치인지부터 확인해 대기실 전체로 넓힌 점검',
    ['자동 검사','시험용 대기실의 구조물 원본 289종에서 외형을 떼었다 붙여도 배치 유지. 실제 모델 교체와 4인 플레이는 다음 단계'],'Unity, Codex','제작 과정 보기',
    '../sub/map/index.html','../../map-process/card.webp','#a9e58f','center top'];
  const groupOf=text=>el('h3','work-group',text);
  const buildGroup=groupOf('프로젝트 개발'), manageGroup=groupOf('프로젝트 관리'), manageGrid=el('div','work-grid manage-grid');
  const linkedCard=([name,role,story,[mark,result],tools,action,href,art,color,crop],id)=>{
    const card=el('article','work-tile linked-tile'),open=link('',href);
    card.style.setProperty('--accent',color);
    open.className='work-story';
    const picture=el('img');
    picture.src=art;picture.alt='';picture.loading='lazy';picture.decoding='async';
    if(crop)picture.style.objectPosition=crop;
    const scene=el('span','tile-art');
    scene.append(picture);
    const caption=el('div','tile-caption'),title=el('h3','',name),outcome=el('p','tile-result');
    title.id=id;
    outcome.append(el('b','',mark),el('span','',result));
    caption.append(el('span','tile-credit',role),title,el('p','',story),outcome);
    open.append(scene,caption);
    open.setAttribute('aria-label',name+', '+action);
    card.setAttribute('aria-labelledby',title.id);
    // 아래 줄의 글자는 같은 곳으로 가는 눈에 보이는 안내다. 건너뛰기 순서와 읽어 주기에는 위 링크 하나만 남긴다.
    const foot=el('footer','tile-foot'),go=link(action,href);
    go.className='work-inspect';go.tabIndex=-1;go.setAttribute('aria-hidden','true');
    foot.append(el('span','',tools),go);
    card.append(open,foot);return card;
  };
  managed.forEach((item,i)=>manageGrid.append(linkedCard(item,'manage-title-'+i)));
  devTiles[0].after(linkedCard(processCase,'process-title-0'));
  // 카드 제목은 묶음 제목(h3) 아래 단계로 읽히게 한다
  all('.tile-caption h3',grid).concat(all('.tile-caption h3',manageGrid)).forEach(h=>h.setAttribute('aria-level','4'));
  grid.before(buildGroup);grid.after(manageGroup,manageGrid);
  const workGroups=[buildGroup,manageGroup,manageGrid];

  // One native player for every clip. Keep its dimensions identical to the poster.
  const deck=el('div','work-player'), film=el('video','work-film');
  film.controls=true;film.playsInline=true;film.preload='none';film.tabIndex=0;
  const returnToCover=button('닫기',()=>stopWorkFilm(true),'work-return');
  returnToCover.setAttribute('aria-label','영상 닫고 소개 화면으로 돌아가기');
  const filmLabel=el('span','film-label');
  deck.append(film,filmLabel,returnToCover);
  deck.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.fullscreenElement)stopWorkFilm(true);
  });
  // Scrubbing the seek bar must not swipe to the next project.
  deck.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
  const onScreen=new IntersectionObserver(entries=>{
    if(!entries.at(-1).isIntersecting)film.pause();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
  document.addEventListener('play',e=>{
    if(e.target!==film&&!e.target.muted)film.pause();
  },true);
  let movieSource;
  function stopWorkFilm(restoreFocus=false){
    if(!deck.isConnected)return;
    onScreen.disconnect();
    film.pause();film.removeAttribute('src');film.load();
    deck.remove();
    const screen=$('.project-screen',spotlight);
    screen.classList.remove('screening');
    for(const b of all('[data-film-url]',spotlight))b.dataset.preview=b.dataset.filmUrl;
    all('button',screen).forEach(b=>b.inert=false);
    all('.clip-link',spotlight).forEach(b=>b.setAttribute('aria-pressed','false'));
    if(restoreFocus)movieSource.focus({preventScroll:true});
    movieSource=null;
  }
  function screenFilm(control,label){
    const screen=$('.project-screen',spotlight);
    movieSource=control;
    screen.classList.add('screening');
    all('.clip-link',spotlight).forEach(b=>b.setAttribute('aria-pressed',b===control));
    if(!deck.isConnected){
      all('button',screen).forEach(b=>b.inert=true);
      for(const b of all('[data-preview]',spotlight)){
        b.dataset.filmUrl=b.dataset.preview;
        delete b.dataset.preview;
      }
      screen.append(deck);
      onScreen.observe(deck);
    }
    film.src=control.dataset.filmUrl;
    filmLabel.textContent=label;
    film.setAttribute('aria-label',label);
    film.focus({preventScroll:true});
    const box=screen.getBoundingClientRect();
    if(box.top<$('.top').offsetHeight||box.bottom>innerHeight){
      screen.scrollIntoView({behavior:'instant',block:'center'});
    }
    film.play().catch(()=>{}); // Native controls remain available if automatic start is blocked.
  }
  function showWork(i){
    const previous=work.dataset.feature;
    if(previous===String(i)&&spotlight.childElementCount)return;
    read.reset(spotlight);
    stopWorkFilm();
    grid.hidden=true;workGroups.forEach(g=>g.hidden=true);
    galleryBack.hidden=chooser.hidden=spotlight.hidden=false;
    choose(options,i);
    work.dataset.feature=i;
    work.style.setProperty('--project-hue',['#ff9368','#ff9dd0','#eab87e','#8bd6ff'][i]);
    spotlight.style.setProperty('--enter-x',previous>i?'-15px':'15px');
    const p=projects[i],source=$(':scope>.shot,:scope>.ph .shot',p);
    const img=$('img',source).cloneNode();img.loading='lazy';
    const screen=el('div','project-screen');
    const zoom=e=>read.picture(e.currentTarget,spotlight,source.getAttribute('href')||img.src,img.alt||names[i]);
    const photo=button('',zoom,'project-image');
    photo.style.setProperty('--still','url("'+img.src+'")');
    screen.append(photo);
    photo.append(img);
    if(i<2){
      photo.dataset.preview=i===0?source.dataset.v:'../../pinball/gameplay.mp4';
      photo.onclick=()=>screenFilm(photo,names[i]+' 플레이 영상');
      photo.classList.add('has-film');
      const caption=el('span','',i===0?'전체 영상':'플레이 영상');
      const seconds=i===0?53:13;
      const duration=el('time','','0:'+seconds);
      duration.dateTime='PT'+seconds+'S';
      photo.setAttribute('aria-label',names[i]+' '+caption.textContent+' 재생, '+seconds+'초');
      caption.append(duration);
      photo.append(caption);
      if(i===1)screen.append(read.bind(button('첫 보드 확대',zoom,'work-zoom')));
    }else read.bind(photo).append(el('span','',i===2?'초기 시안 확대':'게임 화면 확대'));
    const text=el('div','project-copy');
    const spec=$('.project-spec,.analysis-body',projectSources[i]);
    const title=copyOf('h3',spec),subtitle=$('small',title);
    title.id='work-heading';
    const overline=el('b','overline',['PC, 2~4인, ','웹, ','학생 창업, ',''][i]+subtitle.textContent);
    subtitle.remove();
    const pitch=copyOf('.project-pitch,.analysis-question',spec);
    if(i===0)pitch.textContent='공연에서 익힌 묘기를 대기실과 지하 탈출에 다시 쓰는 협동 게임. 공연 수익으로 치료비와 장비를 마련하고, 대기실에서 단서를 찾아 폐공장 밖으로 탈출';
    if(i===2)pitch.textContent='게임 화면에서 바로 공략을 묻는 서비스. 공략을 찾느라 게임 화면을 전환할 때 불편을 느낀 적이 있다는 답이 설문 응답 53명 중 49명(가끔 33명, 매우 자주 16명)';
    if(i===3)pitch.textContent='도끼가 돌아오는 1초 동안 손동작과 화면 구도가 달라지는 과정';
    text.append(overline,title,pitch);
    const actions=el('div','inline-actions'),docLink=$(':scope > a.bt',p).cloneNode();
    docLink.className='project-link';docLink.textContent=projectActions[i];
    docLink.setAttribute('aria-label',names[i]+' '+docLink.textContent);
    const facts=all('dl>div',spec);
    const fact=(label,content,style='')=>{
      const row=el('div','project-fact '+style),body=el('span','');
      body.append(content);row.append(el('b','',label),body);text.append(row);
    };
    if(i<3){
      fact($('dt',facts[0]).textContent,$('dd',facts[0]).textContent);
      fact('내 역할',[
        '4인 팀장, 외줄타기 규칙 설계, 인간 대포와 탈출로 구현',
        '3인 팀 PM, 수리 부품과 보드 설계, 아트와 사운드 제작',
        'KeyMix 4인 팀장, 서비스 기획 총괄, 대화창과 자동 알림 설계'
      ][i],'own-work');
    }else fact($('dt',facts[1]).textContent,$('dd',facts[1]).textContent,'own-work');
    const [key,result]=[
      ['외줄타기 테스트','첫 공연 6회 모두 추락, 리허설 제안 후 두 번째 테스트에서 12회 중 4회 완주'],
      ['수리 부품','기획한 4종 중 3종을 게임에 적용'],
      ['팀 성과','교내 창업아이디어 대회 입상, 학생창업유망팀 300 선정'],
      ['분석 사례','공식 영상 네 장면으로 살펴본 투척과 회수 동작']
    ][i];
    fact(key,result,'work-result');
    const details=button(['담당 업무','담당 업무','기획과 성과','분석 범위'][i],()=>{film.pause();showSpec(i,details)});
    read.bind(details);
    actions.append(docLink,details);text.append(actions);
    const block=el('div','project-feature');block.append(screen,text);
    spotlight.replaceChildren(block);
    const tools=all('.project-tools .tool-list > li',spec);
    if(tools.length){
      const strip=el('div','work-tools');
      const list=el('ul','');
      list.setAttribute('aria-label',names[i]+' 활용 가능한 도구');
      list.append(...tools.map(tool=>tool.cloneNode(true)));
      strip.append(el('h4','','활용 가능한 도구'),list);
      spotlight.append(strip);
    }
    if(i===0){
      const clips=el('div','clip-list');
      clips.setAttribute('role','group');clips.setAttribute('aria-label','커튼콜 장면별 영상');
      clips.append(el('h4','','장면별 영상'));
      const labels=all('.clip-choice button',projectSources[0]);
      all('.clip',p).forEach((c,k)=>{
        const clip=labels[k],seconds=[8,9,34][k];
        const b=button('',()=>screenFilm(b,'커튼콜, '+clip.textContent),'clip-link');
        const im=$('img',c).cloneNode();im.alt='';
        b.title=clip.dataset.caption;
        b.dataset.preview=c.dataset.v;
        b.setAttribute('aria-pressed','false');
        b.setAttribute('aria-label',clip.textContent+' 영상 재생, '+seconds+'초');
        const thumb=el('i','clip-thumb');thumb.append(im);
        const duration=el('time','','0:'+String(seconds).padStart(2,'0'));
        duration.dateTime='PT'+seconds+'S';
        thumb.append(duration);
        b.append(thumb,el('span','',clip.textContent));
        clips.append(b);
      });
      screen.after(clips);
    }
  }
  function compareWorks(){
    read.reset(spotlight);
    stopWorkFilm();
    delete work.dataset.feature;
    choose(options,-1);
    spotlight.replaceChildren();
    work.style.setProperty('--project-hue','#aacaff');
    galleryBack.hidden=chooser.hidden=spotlight.hidden=true;
    grid.hidden=false;workGroups.forEach(g=>g.hidden=false);
  }
  compareWorks();

  function remember(hash){
    if(location.hash!==hash)history.pushState(null,'',hash);
  }
  function jump(sec,instant=false){
    const top=sec===$('.hero')?0:sec.getBoundingClientRect().top+scrollY-$('.top').offsetHeight-10;
    scrollTo({top,behavior:instant||calm.matches?'instant':'smooth'});
  }
  const target=hash=>{
    if(hash==='#top')return $('.hero');
    if(hash==='#test')return $('#skills');
    if(hash==='#goal'||hash==='#fin')return $('.fw');
    return [work,...groups].find(g=>'#'+g.id===hash);
  };
  // 도착한 구역을 돌려준다(처음 열 때 자리를 한 번 더 맞추는 데 쓴다).
  function route(){
    if(location.hash==='#test')all('.skc .sk')[2].click();
    if(location.hash==='#books'){
      const shelf=innerWidth<=900?$('#media .shelf.bk'):$('#media');
      jump(shelf,true);
      return shelf;
    }
    if(location.hash==='#analysis'){showWork(3);jump(work,true);return work;}
    const match=/^#work-([0-3])$/.exec(location.hash);
    if(match){showWork(+match[1]);jump(work,true);return work;}
    if(location.hash==='#projects')compareWorks();
    if(location.hash==='#curtain'){showWork(0);jump(work,true);return work;}
    const sec=target(location.hash);
    if(sec)jump(sec,true);
    return sec;
  }
  // 주소 끝에 #구역이 붙은 채 열면 브라우저가 스스로 하는 부드러운 스크롤이 위 jump 와 겹쳐
  // 도착 위치가 수백 px 밀렸고, 로드 0.4초 뒤 split.js 가 플레이 이력을 펼치면 아래 구역이 또 밀렸다.
  // 처음 도착할 때는 부드러운 스크롤을 끄고(index.html 머리), 그 펼침이 끝나고(profiles-set)
  // 배치가 0.6초 동안 그대로일 때까지 그 구역에 붙어 있는다. 사용자가 움직이면 바로 놓고, 길어도 5초 뒤에는 놓는다.
  // load 는 그림과 영상까지 다 받아야 오므로 느린 연결에서는 1분 넘게 첫 화면에 머물렀다.
  // 그래서 화면이 짜인 직후 한 번 맞추고, load 뒤에는 사용자가 움직이지 않았을 때만 다시 맞춘다.
  let moved=false, landed;
  for(const type of ['wheel','touchstart','keydown','pointerdown'])
    addEventListener(type,()=>{moved=true;},{once:true,passive:true});
  function arrive(sec){
    const release=()=>{root.style.scrollBehavior='';};
    if(!sec||!location.hash){release();return;}
    root.style.scrollBehavior='auto';
    const began=performance.now();
    let held=true, settled=began, still=0, height=root.scrollHeight;
    const let_go=()=>{held=false;};
    for(const type of ['wheel','touchstart','keydown','pointerdown'])
      addEventListener(type,let_go,{once:true,passive:true});
    const hold=now=>{
      if(!held){release();return;}
      const before=scrollY;
      jump(sec,true);
      if(!root.classList.contains('profiles-set')||Math.abs(scrollY-before)>1||root.scrollHeight!==height){
        settled=now;still=0;height=root.scrollHeight;
      }else still++;
      if((still>3&&now-settled>600)||now-began>5000){release();return;}
      requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);
  }
  document.addEventListener('click',e=>{
    // Preserve the pointer's position while changing the selected card.
    const choice=e.target.closest('.main .work-pick,.main .pick,.main .cv button,.main .skc .sk');
    if(choice&&e.isTrusted){
      const section=choice.closest('.sec');
      requestAnimationFrame(()=>{
        const rect=section.getBoundingClientRect(),head=$('.top').offsetHeight;
        if(rect.height<=innerHeight-head){
          if(rect.top<head||rect.bottom>innerHeight+1)jump(section,true);
          return;
        }
        // Reveal the new review on a phone without scrolling the selected cover under the header.
        // Keyboard navigation, swipes and detail actions retain their reading position.
        if(!choice.matches('.cv button')||!choice.closest('.shelf')||!e.detail||innerWidth>660)return;
        const shelf=choice.closest('.shelf');
        const review=shelf.querySelector('.review').getBoundingClientRect();
        // Keep the grid still if the new heading and opening lines are already visible.
        if(review.top+Math.min(168,review.height)<=innerHeight-12)return;
        // Align whole rows of objects and covers, never half of the introductory line.
        const start=shelf.querySelector('.obr .ob')||shelf.querySelector('.cv button');
        const distance=start.getBoundingClientRect().top-head-12;
        if(distance>12)scrollTo({top:scrollY+distance,behavior:calm.matches?'instant':'smooth'});
      });
      return;
    }
    const a=e.target.closest('.nv a,.toc a,.hero a,.top a');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const sec=target(a.getAttribute('href'));if(!sec)return;
    if(a.hash==='#test')all('.skc .sk')[2].click();
    if(sec===work)compareWorks();
    e.preventDefault();e.stopPropagation();remember(a.hash);jump(sec);
    const title=$('h1,h2,.lb',sec);
    if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
  },true);
  addEventListener('hashchange',route);
  requestAnimationFrame(()=>{
    const hash=location.hash, ready=document.readyState==='complete';
    if(!moved)arrive(landed=route());
    if(!ready)addEventListener('load',()=>{if(!moved&&location.hash===hash)arrive(landed);},{once:true});
  });

  // Re-align a chapter on rotation or window resize only if it was already lined up.
  // Scrolling partway through a longer section leaves the reader in control.
  const chapters=[work,...groups,$('.fw')];
  let aligned, width=innerWidth, height=innerHeight;
  function trackChapter(){
    if(innerWidth!==width||innerHeight!==height)return;
    const top=$('.top').offsetHeight+10;
    aligned=chapters.find(node=>Math.abs(node.getBoundingClientRect().top-top)<12);
    // A mobile reader can also be aligned with the top row of covers.
    if(!aligned&&width<=660){
      const row=all('.shelf:not([hidden]) .obr .ob:first-child').find(el=>Math.abs(el.getBoundingClientRect().top-top)<12);
      aligned=row?.closest('.sec');
    }
  }
  addEventListener('load',trackChapter);
  addEventListener('onscrollend' in window?'scrollend':'scroll',trackChapter,{passive:true});
  addEventListener('resize',()=>{
    const reflow=width!==innerWidth||(innerWidth>760&&height!==innerHeight);
    width=innerWidth;height=innerHeight;
    if(aligned&&reflow)jump(aligned,true);
  });
  root.classList.add('folio');
  const bar=el('nav','compact-nav');
  bar.setAttribute('aria-label','구역 선택');
  const select=el('button','section-name');
  select.type='button';
  const links=el('div','bar-links');
  links.id='section-options';
  const anchors=all('.toc a');
  const shortNames={'#projects':'프로젝트','#skills':'역량과 도구'};
  const sectionsMenu=anchors.map(a=>button(shortNames[a.hash]||$('span',a).textContent,()=>{
    select.click();
    a.click();
  },'section-link'));
  links.append(...sectionsMenu);
  const sync=()=>{
    const i=Math.max(0,anchors.findIndex(a=>a.hasAttribute('aria-current')));
    sectionsMenu.forEach((o,j)=>j===i?o.setAttribute('aria-current','location'):o.removeAttribute('aria-current'));
    select.textContent=sectionsMenu[i].textContent;
    select.setAttribute('aria-label','구역 선택, '+select.textContent);
  };
  new MutationObserver(sync).observe($('.toc'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
  window.headerFold(select,links);
  bar.append(select);$('.top .motion-toggle').before(bar);sync();
}
