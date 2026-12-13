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
    if(/^\.\.\/(cc|sub\/[^/]+)\/index\.html(?:#|$)/.test(href))a.setAttribute('href',href.replace('index.html','index.html?from=island'));
  }
  const copyOf=(q,scope=src)=>$(q,scope).cloneNode(true);
  const motion=button('',()=>setMotion(root.dataset.motion==='off'),'motion-toggle');
  function setMotion(on){
    root.dataset.motion=on?'on':'off';
    motion.title=on?'배경 멈추기':'배경 재생';
    motion.setAttribute('aria-label',motion.title);
    motion.setAttribute('aria-pressed',String(on));
    motion.textContent='배경';
    dispatchEvent(new CustomEvent('folio:motion',{detail:on}));
    try{localStorage.setItem('portfolio.motion',root.dataset.motion);}catch{}
  }
  $('.top .tbx').before(motion);
  let play=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{play=(localStorage.getItem('portfolio.motion')??(play?'on':'off'))==='on';}catch{}
  setMotion(play);

  const groups=all('.main:not(.pj)>.sec');
  const brand=$('.top .me');
  const symbol=$('.design-badge svg',src);
  if(symbol)brand.prepend(symbol.cloneNode(true));
  brand.append(el('span','brand-caption','게임 기획 포트폴리오'));
  $('.toc a[href="#skills"] span').textContent='역량과 도구';

  // First screen leads with work. Personal interests stay available by choice.
  const hero=$('.hero'),profile=el('div','profile'), intro=el('div','lead-work');
  const path=$('.hero-path'), introCopy=$('.one',hero);
  const interest=el('div','interest');
  interest.append(copyOf('.intro-copy'),copyOf('.profile-facts'),$('.bdg',hero));
  interest.addEventListener('click',e=>{if(e.target.closest('button'))dialog.close();},true);
  const about=button('소개 전문',()=>read($('.design-badge',src).textContent,[interest],'interests'));
  $('.hero .role').textContent=$('.hero-heading>p',src).textContent;
  profile.append($('.role',hero),$('h1',hero),about);
  const mainPlay=$('.orbit-play',hero);
  mainPlay.className='play-reel';
  mainPlay.innerHTML='<img fetchpriority="high" src="../../curtaincall/assets/m3-tightrope-duet.webp" alt=""><span class="watch"><i aria-hidden="true"></i>전체 영상 <time datetime="PT53S">0:53</time></span><strong>커튼콜</strong><small>2~4인 협동 서커스 탈출 게임</small>';
  const reel=el('div','reel-shell');
  // A tiny, blurred sample carries light from the playing scene onto the surrounding glass.
  const spill=el('canvas','reel-light');
  spill.width=32;spill.height=18;spill.setAttribute('aria-hidden','true');
  const light=spill.getContext('2d');
  const poster=$('img',mainPlay);
  const matte=el('i','reel-matte');
  matte.setAttribute('aria-hidden','true');
  matte.style.setProperty('--still','url("'+poster.src+'")');
  mainPlay.prepend(matte);
  function bounce(frame){
    if(!light||root.dataset.motion==='off'||!reel.isConnected)return;
    light.drawImage(frame,0,0,32,18);
    spill.classList.add('lit');
  }
  poster.addEventListener('load',()=>bounce(poster));
  let lastBounce=-1;

  const movie=el('video','reel-preview');
  movie.muted=true;movie.playsInline=true;movie.loop=true;movie.preload='none';
  movie.setAttribute('aria-hidden','true');
  document.addEventListener('folio:teaser',e=>{teaser=e.detail;updatePreview()});
  let teaser=false;
  mainPlay.querySelector('img').after(movie);
  const progress=el('i','reel-progress');
  progress.setAttribute('aria-hidden','true');
  mainPlay.append(progress);
  movie.addEventListener('timeupdate',()=>{
    if(movie.duration)progress.style.transform='scaleX('+movie.currentTime/movie.duration+')';
    if(visible&&!movie.paused&&movie.readyState>=2&&Math.abs(movie.currentTime-lastBounce)>.36){
      lastBounce=movie.currentTime;bounce(movie);
    }
  });
  const toggle=button('',()=>{autoplay=!autoplay;updatePreview();},'reel-toggle');
  const pauseIcon='<path d="M6 4h4v16H6zm8 0h4v16h-4z"/>';
  const playIcon='<path d="M6 3v18l15-9z"/>';
  function previewLabel(playing){
    toggle.title=playing?'미리보기 멈추기':'미리보기 재생';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+(playing?pauseIcon:playIcon)+'</svg><span>미리보기</span>';
  }
  let autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData, visible=false;
  function updatePreview(){
    if(!autoplay||!visible||document.hidden||$('dialog[open]')||teaser){
      movie.pause();previewLabel(teaser&&autoplay);return;
    }
    if(!movie.hasAttribute('src'))movie.src=$('.top .tbv').dataset.v;
    movie.play().catch(error=>{
      if(error.name==='NotAllowedError'){autoplay=false;previewLabel(false);}
    });
  }
  previewLabel(false);
  movie.addEventListener('playing',()=>{movie.classList.add('ready');previewLabel(true);});
  movie.addEventListener('error',()=>{movie.classList.remove('ready');toggle.hidden=true;});
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.25;updatePreview();
  },{threshold:[0,.25]}).observe(mainPlay);
  new MutationObserver(updatePreview).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',updatePreview);
  // Keep the background control independent of an explicit video pause.
  new IntersectionObserver(([entry])=>{
    root.classList.toggle('past-reel',!entry.isIntersecting && entry.boundingClientRect.bottom<=(entry.rootBounds?.top??52)+1);
  },{rootMargin:'-52px 0px 0px'}).observe(reel);
  reel.append(spill,mainPlay,toggle);
  // The unabridged copy remains in 소개 전문. These are short first-person excerpts.
  const stories=[
    ['외줄을 건너는 것만으로도 재밌을까?',
      '커튼콜의 첫 외줄은 기본 도형으로 만들었습니다. 팀원들과 번갈아 건너며 보상이 없어도 다시 도전하고 싶은지 확인했습니다.'],
    ['대포를 쏘고 나면 땅에 남은 친구는 뭘 할까?',
      '한 명이 날아가는 동안 다른 한 명은 기다리기만 했습니다. 그래서 트램펄린을 들고 달려가 친구를 받게 했습니다.'],
    ['고등학교 축제에서 QR 코드로 보물찾기를 만들었습니다.',
      '제가 기획하고 운영한 행사에서 친구들이 보물을 찾을 때, 지켜보던 제가 더 신났습니다.']
  ];
  const topics=el('div','topics');
  const storyMore=button('소개 전문',()=>about.click(),'read-more story-more');
  const choices=['기획 철학','커튼콜의 시작','나를 만든 경험'].map((s,i)=>button(s,()=>introduce(i),'topic'));
  function introduce(i){
    choose(choices,i);
    introCopy.replaceChildren(el('strong','',stories[i][0]),el('span','',stories[i][1]),storyMore);
  }
  topics.append(...choices);
  introCopy.setAttribute('aria-live','polite');
  introduce(0);
  const front=el('div','front-label');
  front.append(el('span','','대표 프로젝트'),el('span','','Unity 6  ·  4인 팀장'));
  const role=el('p','work-role','외줄타기 규칙을 설계하고 인간 대포와 탈출로를 직접 구현했습니다.');
  const steps=el('div','front-actions');
  const link=(title,url)=>{
    const a=el('a','',title);a.href=url;return a;
  };
  const test=$('a[href="#test"]',path);
  test.replaceChildren('외줄 완주',el('span','','0/6 → 4/12'));
  test.setAttribute('aria-label','외줄타기 완주 기록과 개선 과정, 1차 6회 중 0회에서 2차 12회 중 4회');
  test.href='../cc/index.html?from=island#rope-findings';
  const allWorks=$('a[href="#projects"]',path);
  allWorks.textContent='전체 프로젝트';
  steps.append(link('커튼콜 기획서','../cc/index.html?from=island'),test,allWorks);
  const pins=el('div','front-links');
  const features=[
    [$('a[href*="sub/axe"]',path),'갓 오브 워','전투 분석','../../analysis/leviathan-axe/img/axe-hero.webp','갓 오브 워 분석'],
    [link('','https://youtu.be/BcirzU4BLig'),'Doll Eye Pinball','핀볼 영상','../../pinball/wave-one.webp','핀볼 영상'],
    [link('','../sub/qa/index.html?from=island'),'펄어비스','QA 근무 기록','../../qa-journal/notes/thumb-02.webp?v=privacy-7','펄어비스 QA']
  ];
  for(const [a,title,subtitle,src,compact] of features){
    const image=el('img',''),name=el('span','');
    image.src=src;image.alt='';
    a.setAttribute('aria-label',title+' '+subtitle);
    if(title==='Doll Eye Pinball')a.dataset.preview='../../pinball/gameplay.mp4';
    name.append(el('b','',title),el('small','',subtitle),el('span','compact-name',compact));
    const art=el('span','feature-thumb');
    art.append(image);a.replaceChildren(art,name);pins.append(a);
  }
  intro.append(front,reel,role,steps,pins);
  const story=el('div','story-tabs');
  story.append(topics,introCopy);
  $('.how',hero).remove();$('.orbit-links',hero).remove();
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
  const navNames={'#career':'경력과 경험','#play':'플레이 기록','#projects':'프로젝트','#goal':'목표와 연락'};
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

  const career=$('#career');
  const careers=all('#career .career-entry',src);
  const resume=copyOf('#career>dl');
  $('.career-tools',resume)?.remove();
  const award=$('.award-zoom',resume);
  if(award)award.classList.add('zm');
  $('.sh',career).append(button('전체 이력',()=>read('개인 이력',[resume],'published-bio')));
  const jobs=all('.cr',career);
  jobs.forEach((row,i)=>{
    const body=$(':scope > div',row), date=$('.ck span',row).textContent;
    const next=el('div','bio');
    const original=careers[[2,0,1][i]];
    const name=original?$('.career-heading span',original).textContent.trim():'해병대 만기전역';
    const copy=original?all('.career-facts li',original).map(n=>n.textContent.trim()).join(' · '):'';
    const when=i===1?date+'　·　아르바이트, 계약 기간 만료':i===3?date:$('.ck b',row).textContent;
    if(i===1){
      $('.cw',body).textContent='붉은사막 QA 아르바이트 · 3개월, 계약 기간 만료';
      const proof=el('div','qa-record');
      proof.append(el('h3','','노션 일지 53편 · 손노트 100쪽 이상'),
        el('p','','진행이 멈춘 장면에서 입력을 바꿔 본 결과를 손노트에 적었습니다. 여러 번 다시 시작한 뒤에야 진행된 경우도 따로 표시했습니다.'),
        el('p','','12월 18일에는 제가 여러 번 재현한 오류를 담당자가 더 짧은 경로로 보여 주셨습니다. 저는 이슈를 Jira에 등록하면서, 동료가 같은 현상을 확인하려면 어떤 단계가 꼭 필요한지 배웠습니다.'));
      const gallery=el('div','qa-gallery');
      for(const [id,caption] of [['02','퀘스트 재현과 재검증'],['04','Jira 이슈 등록과 확인']]){
        const base='../../qa-journal/notes/',file=id+'.webp?v=privacy-7';
        const photo=el('a','zm'),im=el('img','');
        photo.href=base+file;im.src=base+'thumb-'+file;im.alt=caption+' 손노트 공개본';im.loading='lazy';
        photo.append(im,el('span','',caption+'　⤢'));gallery.append(photo);
      }
      const journal=$('.lk',body);
      journal.replaceChildren('QA 근무 기록 보기 ↗',el('small','','공개 자료　일지 목록 19편 · 사례 5건 · 업무 정보를 가린 사진 6장'));
      proof.append(gallery,journal);
      $('.cw',body).after(proof);
    }
    const info=el('div','bio-body');
    info.append(el('small','',when),el('strong','',name));
    if(copy)info.append(el('span','career-copy',copy),el('span','brief-career',$('.career-facts li',original).textContent));
    if(i===1)info.append(el('b','qa-hint','일지 53편 · 손노트 100쪽 이상　기록 보기'));
    const b=button('',()=>i===3?read(name,[copyOf('.profile-facts')],'published-bio'):read(name,[body],'bio-page'),'bio-link');
    b.append(info);b.append(el('i','disclose'));next.append(b);
    row.append(next);
  });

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
    read(names[i],parts,'work-page published-work');
  };
  const chooser=el('div','work-select'), spotlight=el('div','spotlight');
  const options=names.map((name,i)=>{
    const b=button(name,()=>{showWork(i);remember('#work-'+i);},'work-pick');
    b.dataset.work=i;return b;
  });
  chooser.append(...options);header.after(chooser,spotlight);
  function showWork(i){
    choose(options,i);
    work.dataset.feature=i;
    work.style.setProperty('--project-hue',['#ff9368','#ff9dd0','#eab87e','#8bd6ff'][i]);
    const p=projects[i],source=$(':scope>.shot,:scope>.ph .shot',p);
    const img=$('img',source).cloneNode();img.loading='lazy';
    const photo=button('',()=>source.click(),'project-image');
    photo.style.setProperty('--still','url("'+img.src+'")');
    if(i===0)photo.dataset.preview=source.dataset.v;
    else if(i===1)photo.dataset.preview='../../pinball/gameplay.mp4';
    photo.append(img,el('span','',i===0?'플레이 영상 · 53초':'이미지 확대'));
    const text=el('div','project-copy');
    const spec=$('.project-spec,.analysis-body',projectSources[i]);
    const title=copyOf('h3',spec),subtitle=$('small',title);
    text.append(el('b','overline',(i===0?'PC · 2~4인 ':'')+subtitle.textContent));
    subtitle.remove();
    const pitch=copyOf('.project-pitch,.analysis-question',spec);
    if(i===0)pitch.textContent='공연으로 돈을 벌고 대기실에서 단서를 찾습니다. 무대에서 익힌 묘기로 서커스를 탈출합니다.';
    text.append(title,pitch);
    const facts=all('dl>div',spec);
    for(const n of i===3?[0,1]:i===0?[0,2,3]:[0,1,2]){
      const fact=el('div','project-fact');
      fact.append(el('b','',$('dt',facts[n]).textContent),el('span','',$('dd',facts[n]).textContent));
      if(n===2){
        fact.classList.add('own-work');
        fact.lastChild.textContent=[
          '4인 팀장 · 외줄타기 규칙 설계, 인간 대포와 탈출로 구현',
          '3인 팀 PM · 수리 부품과 보드 설계, 아트와 사운드 제작',
          '4인 팀장 · 게임 화면에 공략을 띄우는 서비스 기획'
        ][i];
      }
      text.append(fact);
    }
    const actions=el('div','inline-actions'),docLink=$(':scope > a.bt',p).cloneNode();
    docLink.className='project-link';docLink.textContent=['기획서 보기','핀볼 기획서','창업 기록','분석서 읽기'][i];
    actions.append(docLink,button(['담당 업무','담당 업무','기획과 성과','분석 범위'][i],()=>showSpec(i)));
    text.append(actions);
    const block=el('div','project-feature');block.append(photo,text);
    spotlight.replaceChildren(block);
    const tools=all('.project-tools .tool-list > li',spec);
    if(tools.length){
      const strip=el('div','work-tools');
      const list=el('ul','');
      list.setAttribute('aria-label',names[i]+' 사용 도구');
      list.append(...tools.map(tool=>tool.cloneNode(true)));
      strip.append(el('h4','','사용 도구'),list);
      spotlight.append(strip);
    }
    if(i===1){
      const video=link('핀볼 영상','https://youtu.be/BcirzU4BLig');
      video.className='project-link';docLink.className='read-more';
      actions.prepend(video);
    }
    if(i===0){
      const clips=el('div','clip-list');
      all('.clip',p).forEach((c,k)=>{
        const b=button('',()=>c.click(),'clip-link');
        const im=$('img',c).cloneNode();im.alt='';
        const clip=all('.clip-choice button',projectSources[0])[k];
        b.title=clip.dataset.caption;
        b.dataset.preview=c.dataset.v;
        const thumb=el('i','clip-thumb');thumb.append(im);
        b.append(thumb,el('span','',clip.textContent));clips.append(b);
      });
      spotlight.append(clips);
    }
  }
  showWork(0);

  const calm=matchMedia('(prefers-reduced-motion: reduce)');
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
    if(location.hash==='#projects')showWork(0);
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
        if(shelf.querySelector('.review').getBoundingClientRect().bottom<=innerHeight-12)return;
        // Align whole rows of objects and covers, never half of the introductory line.
        const start=shelf.querySelector('.obr .ob')||shelf.querySelector('.cv button');
        const distance=start.getBoundingClientRect().top-head-12;
        if(distance>12)scrollTo({top:scrollY+distance,behavior:calm.matches?'instant':'smooth'});
      });
      return;
    }
    const a=e.target.closest('.nv a,.toc a,.hero a,.orbit-links a,.top a');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const sec=target(a.getAttribute('href'));if(!sec)return;
    if(a.hash==='#test')all('.skc .sk')[2].click();
    if(sec===work)showWork(0);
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
  anchors.forEach((a,i)=>select.add(new Option($('span',a).textContent,i)));

  const sync=()=>{select.selectedIndex=Math.max(0,anchors.findIndex(a=>a.hasAttribute('aria-current')));};
  new MutationObserver(sync).observe($('.toc'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
  select.onchange=()=>anchors[select.selectedIndex]?.click();
  bar.append(select);$('.top .motion-toggle').before(bar);sync();
}
