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
  const dialog=el('dialog','reader');
  const head=el('header','reader-head'),label=el('h2','');
  label.id='reader-title';dialog.setAttribute('aria-labelledby',label.id);
  const close=button('×',()=>dialog.close(),'dismiss');
  close.setAttribute('aria-label','상세 닫기');head.append(label,close);
  const page=el('div','reader-page');dialog.append(head,page);document.body.append(dialog);
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  // Move, don't clone, so comparison sliders and media retain state and listeners.
  function read(title,nodes,group=''){
    if(dialog.open)return;
    const marks=nodes.filter(Boolean).map(node=>{
      const mark=document.createComment('detail');
      node.before(mark);page.append(node);return [mark,node];
    });
    label.textContent=title;page.className='reader-page '+group;
    dialog.addEventListener('close',()=>{
      for(const [mark,node] of marks){
        if(mark.parentNode)mark.replaceWith(node);
        else node.remove();
      }
      root.classList.remove('reading-details');
    },{once:true});
    dialog.showModal();root.classList.add('reading-details');dialog.scrollTop=0;
  }
  const src=$('#published').content;
  // Keep links in copied reports inside this version of the portfolio.
  const articles={'curtaincall':'cc','pinball':'sub/pinball','golem':'sub/golem',
    'student-council':'sub/council','qa-journal':'sub/qa','analysis/leviathan-axe':'sub/axe'};
  for (const a of [...all('a[href]',src),...all('a[href]')]) {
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
  $('.toc a[href="#skills"] span').textContent='기획 역량과 도구';
  $('#skills .sh h2').textContent='기획 역량과 도구';

  // First screen leads with work. Personal interests stay available by choice.
  const hero=$('.hero'),profile=el('div','profile'), intro=el('div','lead-work');
  const introCopy=$('.one',hero);
  const interest=el('div','interest');
  interest.append(copyOf('.intro-copy'),copyOf('.profile-facts'),$('.bdg',hero));
  interest.addEventListener('click',e=>{if(e.target.closest('button'))dialog.close();},true);
  const about=button('소개 전문',()=>read($('.design-badge',src).textContent,[interest],'interests'));
  $('.hero .role').textContent=$('.hero-heading>p',src).textContent;
  const link=(title,url)=>{const a=el('a','',title);a.href=url;return a;};
  const track=el('div','profile-track');
  for(const [label,path] of [
    ['펄어비스 · 붉은사막 QA','../sub/qa/index.html?from=island'],
    ['커튼콜 · 4인 팀장','../cc/index.html?from=island'],
    ['한양대 ERICA · 단과대 학생회장','../sub/council/index.html?from=island']
  ])track.append(link(label,path));
  profile.append($('.role',hero),$('h1',hero),el('p','profile-focus','시스템 · 콘텐츠 기획'),track,about);
  mountShowcase({intro,$,el,button,choose,link});
  // The unabridged copy remains in 소개 전문. These are short first-person excerpts.
  const stories=[
    ['보상이 없어도 한 번 더 건너고 싶을까?',
      '커튼콜에서 가장 먼저 만든 건 외줄 하나였습니다. 기본 도형으로 줄을 놓고 팀원들과 번갈아 건너며, 둘이 균형을 잡는 것만으로도 재미있는지 확인했습니다.'],
    ['한 명이 대포를 타고 날아가는 동안, 남은 친구는 뭘 할까?',
      '처음엔 착지를 기다릴 수밖에 없었습니다. 그래서 날아간 사람이 봉을 잡아 길을 열면, 동료가 트램펄린을 밀고 달려가 받아 주도록 바꿨습니다.'],
    ['고등학교 축제에서 QR 코드로 보물찾기를 만들었습니다.',
      '제가 기획하고 운영한 행사였는데, 친구들이 보물을 찾을 때마다 지켜보던 제가 더 신났습니다.']
  ];
  const topics=el('div','topics');
  const storyMore=button('소개 전문',()=>about.click(),'read-more story-more');
  const choices=['재미의 기준','협동 설계','첫 기획 경험'].map((s,i)=>button(s,()=>introduce(i),'topic'));
  function introduce(i){
    choose(choices,i);
    introCopy.replaceChildren(el('strong','',stories[i][0]),el('span','',stories[i][1]),storyMore);
  }
  topics.append(...choices);
  introCopy.setAttribute('aria-live','polite');
  introduce(0);
  const story=el('div','story-tabs');
  story.append(topics,introCopy);
  $('.how',hero).remove();
  hero.append(profile,intro,story);
  $('.goal').textContent=$('.closing-copy',src).textContent;
  const shortGoal=el('div','short-goal');
  shortGoal.append(el('span','','제가 만든 게임도 누군가의 올해의 게임이 됐으면 좋겠습니다.'),button('목표 전문',()=>read('앞으로의 목표',[copyOf('.closing-copy')])));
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

  mountExperience({src,read,button,el,copyOf,$,all});
  window.restoreRecords({src,read,button,el,choose,$,all});

  const work=$('#projects'), projects=all('.ft',work);
  const header=el('header','sh');
  header.append($('h2',work));work.prepend(header);
  const names=['커튼콜','Doll Eye Pinball','G’olem','갓 오브 워'];
  const projectSources=all('#projects .resume-project,#analysis .analysis-entry',src);
  const showSpec=i=>{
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
    read(names[i],parts,'work-page published-work');
  };
  // Each card opens the full project from the start. Its footer previews the work here.
  const chooser=el('div','work-select'), spotlight=el('div','spotlight');
  const grid=el('div','work-grid');
  const galleryBack=button('네 작품 비교',()=>{
    const origin=Number(work.dataset.feature);
    compareWorks();remember('#projects');jump(work,true);
    $('.work-inspect',grid.children[origin]).focus({preventScroll:true});
  },'read-more gallery-back');
  header.append(galleryBack);
  const works=[
    ['4인 팀장 · 협동 액션','첫 테스트에서 외줄을 건넌 팀이 없어 리허설을 제안했습니다. 두 번째 테스트에선 12번 중 4번 완주했습니다.',
      'Unity 6 · C# · Jira','담당 업무와 영상','#ffac91'],
    ['3인 팀 PM · 핀볼 로그라이트','첫 판에는 단추 범퍼만 있어 브로치를 수리할 수 없었습니다. 서로 다른 단추 두 개를 거쳐 브로치로 돌아오면 수리되도록 바꿨습니다.',
      'Godot · GDScript','13초 영상 재생','#ffaed7'],
    ['4인 팀장 · 창업 프로젝트','대학생 53명 중 49명이 공략을 찾느라 창을 오가는 게 불편하다고 했습니다. 게임 안에서 바로 질문할 수 있는 대화창을 설계했습니다.',
      'PowerPoint · 한글','시안과 성과','#f3cf93'],
    ['개인 분석 · 2018년작과 라그나로크','도끼가 돌아오는 순간을 어떻게 알아챌까요? 공식 영상에서 네 장면을 골라 손동작과 카메라 움직임을 비교했습니다.',
      '공식 영상 · 개발자 강연','분석 범위','#9edaff']
  ];
  const projectActions=['프로젝트 보기','보드 설계 보기','시안과 설문 보기','장면별 분석 보기'];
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
    card.append(open,foot);grid.append(card);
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
    stopWorkFilm();
    grid.hidden=true;
    galleryBack.hidden=chooser.hidden=spotlight.hidden=false;
    choose(options,i);
    work.dataset.feature=i;
    work.style.setProperty('--project-hue',['#ff9368','#ff9dd0','#eab87e','#8bd6ff'][i]);
    spotlight.style.setProperty('--enter-x',previous>i?'-15px':'15px');
    const p=projects[i],source=$(':scope>.shot,:scope>.ph .shot',p);
    const img=$('img',source).cloneNode();img.loading='lazy';
    const screen=el('div','project-screen');
    const photo=button('',()=>source.click(),'project-image');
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
      if(i===1)screen.append(button('첫 보드 확대',()=>source.click(),'work-zoom'));
    }else photo.append(el('span','',i===2?'초기 시안 확대':'게임 화면 확대'));
    const text=el('div','project-copy');
    const spec=$('.project-spec,.analysis-body',projectSources[i]);
    const title=copyOf('h3',spec),subtitle=$('small',title);
    title.id='work-heading';
    const overline=el('b','overline',['PC · 2~4인 · ','웹 · ','학생 창업 · ',''][i]+subtitle.textContent);
    subtitle.remove();
    const pitch=copyOf('.project-pitch,.analysis-question',spec);
    if(i===0)pitch.textContent='공연으로 돈을 벌고 대기실에서 단서를 찾습니다. 무대에서 익힌 묘기로 서커스를 탈출합니다.';
    if(i===2)pitch.textContent='게임 화면에서 바로 공략을 묻는 서비스입니다. 대학생 53명 중 49명이 공략을 찾을 때 창을 오가는 게 불편하다고 답했습니다.';
    if(i===3)pitch.textContent='도끼가 돌아오는 1초 동안 손동작과 화면 구도가 어떻게 달라지는지 살펴봤습니다.';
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
        '4인 팀장 · 외줄타기 규칙 설계, 인간 대포와 탈출로 구현',
        '3인 팀 PM · 수리 부품과 보드 설계, 아트와 사운드 제작',
        'KeyMix 4인 팀장 · 서비스 기획 총괄, 대화창과 자동 알림 설계'
      ][i],'own-work');
    }else fact($('dt',facts[1]).textContent,$('dd',facts[1]).textContent,'own-work');
    const [key,result]=[
      ['외줄 완주','1차 6회 중 0회 → 2차 12회 중 4회'],
      ['수리 부품','기획한 4종 중 3종을 게임에 적용'],
      ['팀 성과','교내 창업아이디어 대회 입상 · 학생창업유망팀 300 선정'],
      ['분석 사례','공식 영상 네 장면으로 살펴본 투척과 회수 동작']
    ][i];
    fact(key,result,'work-result');
    const details=button(['담당 업무','담당 업무','기획과 성과','분석 범위'][i],()=>{film.pause();showSpec(i)});
    details.setAttribute('aria-haspopup','dialog');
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
        const b=button('',()=>screenFilm(b,'커튼콜 · '+clip.textContent),'clip-link');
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
    stopWorkFilm();
    delete work.dataset.feature;
    choose(options,-1);
    spotlight.replaceChildren();
    work.style.setProperty('--project-hue','#aacaff');
    galleryBack.hidden=chooser.hidden=spotlight.hidden=true;
    grid.hidden=false;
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
  function route(){
    if(location.hash==='#test')all('.skc .sk')[2].click();
    if(location.hash==='#books'){
      $('#media .switcher .pick:last-child')?.click();
      jump($('#media'),true);
      return;
    }
    if(location.hash==='#analysis'){showWork(3);jump(work,true);return;}
    const match=/^#work-([0-3])$/.exec(location.hash);
    if(match){showWork(+match[1]);jump(work,true);return;}
    if(location.hash==='#projects')compareWorks();
    if(location.hash==='#curtain'){showWork(0);jump(work,true);return;}
    const sec=target(location.hash);
    if(sec)jump(sec,true);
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
        // Keyboard navigation, swipes and dialog actions retain their reading position.
        if(!choice.matches('.cv button')||!e.detail||innerWidth>660)return;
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
  addEventListener('hashchange',route);addEventListener('load',route);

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
    if(aligned&&reflow&&!$('dialog[open]'))jump(aligned,true);
  });
  root.classList.add('folio');
  const bar=el('nav','compact-nav');
  bar.setAttribute('aria-label','구역 선택');
  const select=el('select','');select.setAttribute('aria-label','이동할 구역');
  const anchors=all('.toc a');
  const shortNames={'#projects':'프로젝트','#skills':'역량과 도구'};
  anchors.forEach((a,i)=>select.add(new Option(shortNames[a.hash]||$('span',a).textContent,i)));

  const sync=()=>{select.selectedIndex=Math.max(0,anchors.findIndex(a=>a.hasAttribute('aria-current')));};
  new MutationObserver(sync).observe($('.toc'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
  select.onchange=()=>anchors[select.selectedIndex]?.click();
  bar.append(select);$('.top .motion-toggle').before(bar);sync();
}
