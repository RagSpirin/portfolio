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
  const links=all('[data-doc]');
  const old=links.find(link=>location.hash==='#'+link.dataset.doc);
  if(old){ location.replace(old.href);return; }

  const menu=one('#menu'),nav=one('#sections');
  function toggleNav(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open?'목차 닫기':'목차 열기');
  }
  document.addEventListener('click',event=>toggleNav(menu.contains(event.target)&&!nav.classList.contains('open')));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&nav.classList.contains('open')){toggleNav(false);menu.focus();}
  });
  document.addEventListener('focusin',e=>{
    if(!nav.contains(e.target)&&!menu.contains(e.target))toggleNav(false);
  });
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
  indicateMotion();
  prefersStatic.addEventListener('change',()=>{
    document.documentElement.dataset.motion=prefersStatic.matches?'off':'on';
    indicateMotion();
  });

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

  const root='../../curtaincall/assets/';
  const clips=all('#project-curtaincall .clip-choice button[data-film]',original);
  const frames=all('.reel [aria-pressed]');
  const sceneNames=['외줄타기','인간 대포','탈출로'];
  const pitches=[
    [one('#blurb').textContent,'외줄타기 완주','1차 테스트 6회 중 0회 → 2차 12회 중 4회','외줄타기 설계 보기'],
    ['한 명이 대포를 타고 날아가는 동안 다른 단원은 기다리기만 했습니다. 지상에 남은 단원이 트램펄린을 옮겨 동료를 받아 주도록 규칙을 바꿨습니다.',
      '인간 대포 성공','1차 테스트 2회 중 0회 → 2차 3회 중 2회','인간 대포 설계 보기'],
    ['테스트 중에 플레이어들이 이동봉 하나 앞에 줄을 섰습니다. 여러 명이 동시에 건널 수 있도록 컨베이어 구간을 세 갈래로 나누고, 다음 구간에서 다시 만나게 했습니다.',
      '담당 업무','탈출로 설계 · 발판과 추격자 구현','탈출로 설계 보기']
  ];
  const captions=[
    '두 단원이 불이 붙은 고리를 피해 외줄 위에서 균형을 잡는 장면',
    '지상에 남은 단원이 트램펄린을 옮겨 대포에서 날아온 동료를 받는 장면',
    '공장에서 추격자를 피해 각자 다른 길을 고르고 다시 모이는 장면'
  ];
  let current=0;
  frames.forEach((btn,i)=>btn.onclick=()=>{
    current=i;
    frames.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    const image=one('#play img');
    one('.theatre').dataset.scene=i;
    flash(one('.screen'),'change');
    flash(one('.pitch'),'change');
    image.src=root+(clips[i].dataset.poster||clips[i].dataset.film)+'.webp';
    image.alt=captions[i];
    one('#play').setAttribute('aria-label','커튼콜 '+sceneNames[i]+' 영상 재생');
    one('#blurb').textContent=pitches[i][0];
    one('#result').replaceChildren(create('b',pitches[i][1]),' '+pitches[i][2]);
    one('#design').firstChild.textContent=pitches[i][3]+' ';
    one('#design').href=links[0].href+'#scene-'+(i+1);
  });
  function play(full=false){
    const file=full?'curtaincall-play':clips[current].dataset.film;
    const video=create('video');
    video.controls=true;video.playsInline=true;
    video.src=root+file+'.mp4';
    const info=create('div');
    if(!full)info.append(create('p',captions[current]));
    const a=create('a','영상 파일 열기 ↗');
    a.href=video.src;a.target='_blank';a.rel='noopener';info.append(a);
    display('커튼콜 · '+(full?'전체 플레이 영상':sceneNames[current]),'movie',video,info);
    video.play().catch(()=>{ /* Native controls remain available. */ });
  }
  one('#play').onclick=()=>play();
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
    choices(selector,links.slice(0,entries.length).map(a=>one('strong',a).textContent),0,i=>{
      const copy=all('.project-spec,.project-work,.analysis-body,.project-still',entries[i]).map(n=>n.cloneNode(true));
      detail.replaceChildren(...copy);
      one('.spec-link,.analysis-link',detail).href=links[i].href;
      const still=one('.project-still',detail);
      if(still)detail.append(still);
      stage.scrollTop=0;
    });
    display('담당 업무와 도구','specs',selector,detail);
  }
  const commands={pdf:()=>display('포트폴리오 PDF','compact',one('#downloads').content.cloneNode(true)),
    full:()=>play(true),contact,specs};
  all('[data-open]').forEach(b=>b.onclick=commands[b.dataset.open]);


  function flash(node,name){
    if(!moving())return;
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
  }
  const spill=one('#sky .spill'), zone=all('main>section');
  const html=document.documentElement;
  const navigation=all('#sections a');
  let queued=false;
  function position(){
    queued=false;
    const y=window.innerHeight*.35;
    const active=zone.filter(s=>s.getBoundingClientRect().top<=y).at(-1);
    const key=active?.id||'top';
    if(html.dataset.zone===key)return;
    html.dataset.zone=key;
    navigation.forEach(a=>{
      if(a.hash==='#'+key)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function followScroll(){
    if(queued)return;
    queued=true;requestAnimationFrame(position);
  }
  addEventListener('scroll',followScroll,{passive:true});
  addEventListener('resize',followScroll);
  addEventListener('load',followScroll);
  followScroll();

  const color=link=>link.style.getPropertyValue('--tint');
  let point=0,x=0,y=0;
  function lightAt(left,top){
    x=left;y=top;
    if(point||!moving())return;
    point=requestAnimationFrame(()=>{
      point=0;
      spill.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
    });
  }
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse'&&!stage.open)lightAt(event.clientX,event.clientY);
  },{passive:true});
  for(const card of links){
    function activate(){
      const r=card.getBoundingClientRect();
      spill.style.setProperty('--spill',color(card));
      spill.classList.add('lit');
      lightAt(r.x+r.width/2,r.y+r.height/2);
    }
    function leave(){
      spill.classList.remove('lit');
      spill.style.removeProperty('--spill');
      card.style.removeProperty('--pitch');
      card.style.removeProperty('--turn');
    }
    card.addEventListener('pointerenter',activate);
    card.addEventListener('focus',activate);
    card.addEventListener('blur',leave);
    card.addEventListener('pointerleave',leave);
    card.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!moving())return;
      const box=card.getBoundingClientRect();
      card.style.setProperty('--turn',((e.clientX-box.x)/box.width-.5)*10+'deg');
      card.style.setProperty('--pitch',(.5-(e.clientY-box.y)/box.height)*9+'deg');
    });
  }

  const evidence=one('#evidence'),skills=all('.skill-cards .skill-card',original);
  const cases=[
    ['커튼콜 탈출로에서 다음 발판을 알려 주는 방법',0,'탈출로 동선 보기','#scene-3',[
      '마지막 탈출 구간을 혼자 설계하고 구현했습니다. 플레이어가 설명을 읽지 않고도 다음 발판을 찾도록 착지점에 조명을 달고 벽에 틈을 냈습니다.',
      '공연에서 익힌 외줄타기, 공중그네, 인간 대포를 탈출로 곳곳에 배치했습니다.',
      '핀볼 게임에서도 첫 판은 단추, 다음 판은 용수철로 연습한 뒤 여러 장치를 함께 쓰도록 순서를 정했습니다.'
    ]],
    ['인간 대포에서 기다리는 사람에게도 역할을 줬습니다',0,'인간 대포 설계 보기','#scene-2',[
      '커튼콜 개발 초기에 기본 도형으로 외줄타기를 구현해 팀원들과 함께 해 봤습니다.',
      '인간 대포를 시험할 때 한 명이 날아가는 동안 동료는 할 일이 없었습니다. 동료가 트램펄린을 밀어 착지 지점을 맞추게 바꿨습니다.',
      '게임을 다시 하고 싶다고 답한 사람은 1차 11명 중 3명, 2차 12명 중 11명, 3차 8명 중 8명이었습니다.'
    ]],
    ['커튼콜에 외줄타기 연습 구간을 제안한 이유',0,'테스트 기록 보기','#scene-1',[
      '첫 테스트에서 외줄타기를 여섯 번 시도했지만 한 번도 끝까지 건너지 못했습니다. 왜 떨어졌는지 모르겠다는 의견도 있었습니다.',
      '공연 전에 짧은 줄에서 함께 연습할 수 있는 리허설을 제안했고, 담당 팀원이 구현했습니다. 연습 중에 떨어지면 바로 다시 시도할 수 있습니다.',
      '두 번째 테스트에서는 12회 중 4회 완주했습니다. 여전히 두 번째 구간의 회전 톱 앞에서 많이 떨어졌습니다.'
    ]],
    ['4인 개발팀과 1,800명 행사에서 역할을 나눈 방법',5,'행사 운영 기록 보기','',[
      '커튼콜 팀장으로 게임 원안과 개발 순서를 정하고 팀원 세 명과 최종 빌드를 완성했습니다.',
      '외줄타기 개발이 늦어지면서 대기실 작업도 멈췄습니다. 각자 맡은 장면을 동시에 만들 수 있도록 일을 다시 나누고, 나중에 장면마다 달랐던 조작 기준을 통일했습니다.',
      '단과대학 학생회장으로 1,800명이 참여한 2박 3일 새내기 배움터를 총괄했습니다. 65개 항목의 진행표에 학과별 이동 시각과 담당자의 연락 시점을 적었습니다.'
    ]],
    ['영화 〈브루탈리스트〉를 보고 설계한 탈출로',0,'공장 내부와 동선 보기','#scene-3',[
      '즐겨 보던 웹툰에서 서커스단이 갇힌다는 설정을 가져왔습니다. 친구끼리 서로의 실수에 웃을 수 있는 협동 게임을 만들고 싶었습니다.',
      '탈출 무대는 거대한 콘크리트 공장입니다. 영화 〈브루탈리스트〉의 건축물과 튀르키예 아야 소피아에서 느낀 공간의 크기를 떠올리며 설계했습니다.'
    ]]
  ];
  choices(one('#abilities'),skills.map(s=>one('h4',s).textContent),2,i=>{
    const skill=skills[i],[heading,index,label,hash,points]=cases[i];
    const text=create('div'),link=create('a',label+' →');
    link.href=links[index].href+hash;
    const list=create('ul');
    list.className='skill-cases';
    for(const line of points)list.append(create('li',line));
    text.append(create('h3',heading),list,link);
    const figure=one('figure',skill).cloneNode(true);
    if(i===2){
      one('figcaption',figure).textContent='두 설문은 질문과 선택지가 다릅니다. 이미지를 누르면 원문을 볼 수 있습니다.';
      one('.skill-survey-q',figure).textContent='다음에 할 일을 알 수 있었다고 답한 인원';
      const totals=all('.skill-survey-num',figure);
      totals[0].textContent='첫 테스트 12명 중 1명';
      totals[1].textContent='마지막 테스트 10명 중 7명';
    }
    for(const img of all('img',figure)){
      const anchor=img.closest('a');
      let trigger=anchor;
      if(!trigger){
        trigger=create('button');
        img.replaceWith(trigger);trigger.append(img);
      }
      trigger.onclick=e=>{e.preventDefault();photo(img,anchor?.getAttribute('href'));};
    }
    evidence.replaceChildren(text,figure);
    flash(evidence,'change');
  });
})();
