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
      for(const [mark,node] of marks)mark.replaceWith(node);
      root.classList.remove('reading-details');
    },{once:true});
    dialog.showModal();root.classList.add('reading-details');dialog.scrollTop=0;
  }
  const groups=all('.main:not(.pj)>.sec');
  groups.forEach((section,i)=>{
    const h=$('.sh',section);
    h.prepend(el('span','folio-num','0'+(i+2)));
  });

  // First screen leads with work. Personal interests stay available by choice.
  const hero=$('.hero'),profile=el('div','profile'), intro=el('div','lead-work');
  const path=$('.hero-path'), introCopy=$('.one',hero);
  const interest=el('div','interest');
  interest.append($('.bdg',hero));
  interest.addEventListener('click',e=>{if(e.target.closest('button'))dialog.close();},true);
  const about=button('취향과 경험 ＋',()=>read('취향과 경험',[interest],'interests'));
  $('.hero .role').textContent='게임 기획자 · 조작과 전투';
  profile.append($('.role',hero),$('h1',hero),about);
  const mainPlay=$('.orbit-play',hero);
  mainPlay.className='play-reel';
  mainPlay.innerHTML='<img fetchpriority="high" src="../../curtaincall/assets/m3-tightrope-duet.webp" alt=""><span class="watch"><i aria-hidden="true"></i>플레이 영상</span><strong>커튼콜</strong><small>2~4인 협동 서커스 탈출 게임</small>';
  introCopy.textContent='공연에서 배운 묘기로 공장을 탈출합니다. 저는 4인 팀을 이끌며 묘기의 규칙을 짜고 탈출로를 직접 만들었습니다.';
  const front=el('div','front-label');
  front.append(el('span','','대표 프로젝트'),el('span','','Unity 6　·　4인 팀장'));
  const steps=el('div','front-actions');
  const link=(title,url)=>{
    const a=el('a','',title);a.href=url;return a;
  };
  const test=$('a[href="#test"]',path);
  test.textContent='외줄 테스트 0/6 → 4/12';
  test.onclick=e=>{
    e.preventDefault();all('.skc .sk')[2].click();jump($('#skills'));
  };
  steps.append(link('커튼콜 기획서 ↗','../cc/index.html'),test);
  const pins=el('div','front-links');
  pins.append($('a[href*="sub/axe"]',path),link('핀볼 영상 ↗','https://youtu.be/BcirzU4BLig'),$('a[href="#projects"]',path));
  intro.append(front,mainPlay,introCopy,steps,pins);
  $('.how',hero).remove();$('.orbit-links',hero).remove();
  hero.append(profile,intro);
  $('.goal').textContent='친구와 함께 웃었던 순간이 오래 기억에 남는 게임을 만들고 싶습니다.';
  const navNames={'#career':'경력과 경험','#play':'플레이 기록','#projects':'프로젝트','#goal':'목표와 연락'};
  for(const [hash,name] of Object.entries(navNames)){
    for(const node of all('.nv a[href="'+hash+'"],.toc a[href="'+hash+'"] span'))node.textContent=name;
    const title=$(hash+' h2');
    if(title)title.textContent=name;
  }
  $('.fw .ct').append(link('GitHub ↗','https://github.com/RagSpirin'));
  const pdf=$('.dl').cloneNode(true);
  pdf.className='pdf-links';
  pdf.firstChild.textContent='포트폴리오 PDF　';
  $('.fw').append(pdf);
  const sk=$('#skills'), detail=$('.skd'), cards=all('.skc .sk');
  const toolList=$('.tools',sk);
  $('.sh',sk).append(button('사용 도구 ＋',()=>read('작업에 쓰는 도구',[toolList])));
  const cases=[
    ['탈출로 · 레벨 설계와 구현','추격 중에도 다음 발판이 보이도록','추격자가 다가올 때도 갈 길을 찾을 수 있게 벽에 틈을 냈습니다. 틈 너머로 보이는 다음 발판에 빛을 비췄습니다.','공연에서 익힌 묘기를 탈출로에서 다시 씁니다.','escape-sightline.png','벽 틈 사이로 보이는 다음 발판'],
    ['인간 대포 · 협동 규칙과 구현','기다리던 동료에게 착지를 맡겼습니다','첫 테스트 뒤 직접 해 본 게 없다는 의견이 나왔습니다. 한 명이 공중에서 봉을 잡으면 길이 열리고, 그사이 다른 한 명이 트램펄린을 옮겨 받도록 바꿨습니다.','대포 공연 성공　1차 0/2회 → 2차 2/3회','m3-cannon-catch.webp','동료가 착지를 돕는 순간'],
    ['외줄타기 · 테스트와 개선','조작을 바꾸기 전에, 연습할 기회부터','설문 18건 중 조작이 불편하다는 답은 3건, 원하는 동작이 어렵다는 답은 10건이었습니다. 짧은 외줄에서 연습할 기회를 먼저 주기로 했고, 담당 팀원이 리허설을 만들었습니다.','외줄 완주　1차 0/6회 → 2차 4/12회','m3-tightrope-duet.webp','최종 빌드의 외줄 공연'],
    ['커튼콜 · 4인 팀장','같은 봉인데, 장면마다 손맛이 달랐습니다','공연에서 익힌 타이밍대로 뛰어도 탈출로에서 다르게 움직였습니다. 팀원들과 이동과 묘기 규칙을 공통 설정에 모았습니다.','장면별 담당을 정하고 저는 탈출로를 맡았습니다.','m3-escape-cannon-wire-swing.webp','공장의 탈출 구간'],
    ['커튼콜 · 공간 연출','공장 문을 나서는 순간, 시야가 열립니다','〈브루탈리스트〉에서 콘크리트 틈으로 빛이 쏟아지던 순간을 떠올렸습니다. 좁은 통로 끝에서 새벽 하늘과 갈대밭이 한꺼번에 보이도록 배치했습니다.','공간을 구상할 때 출발점이 된 영화입니다.','m3-route.webp','탈출로의 콘크리트 벽과 통로']
  ];
  const casePanel=el('div','case-panel');casePanel.setAttribute('aria-live','polite');detail.before(casePanel);
  function showCase(i){
    const [tag,title,desc,take,file,alt]=cases[i];
    const image=el('img','');image.src='../../curtaincall/assets/'+file;image.alt=alt;
    const art=el('a','case-art zm');art.href=image.src;art.append(image,el('span','',alt+'  ⤢'));
    const text=el('div','case-text');
    const more=button(i===2?'테스트 기록과 설문 보기 ＋':'기획 과정과 자료 보기 ＋',()=>read(tag,[detail]));
    text.append(el('b','overline',tag),el('h3','',title),el('p','',desc),el('strong','result',take),more);
    casePanel.replaceChildren(art,text);
  }
  casePanel.id='case-panel';
  cards.forEach((card,i)=>{
    card.setAttribute('aria-controls',casePanel.id);
    card.addEventListener('click',()=>showCase(i));
  });
  // Pick an evidence-led example without triggering the island's click animation.
  choose(cards,2);
  all('.skp',detail).forEach((n,i)=>n.hidden=i!==2);showCase(2);

  const career=$('#career');
  const bios=[
    ['디벨로켓 게임기획자과정 38기','세 프로젝트에서 팀장을 맡고, 커튼콜의 탈출로를 설계하고 구현했습니다.'],
    ['펄어비스 · 붉은사막 QA','같은 장면에서 어떤 입력으로 진행이 막혔고, 어떤 입력으로 다음 장면이 열렸는지 나란히 적었습니다.'],
    ['한양대학교 ERICA · ICT융합학부','소프트웨어융합대학 학생회장으로 1,800명 규모의 새내기 배움터를 총괄했습니다.'],
    ['해병대 만기전역','']
  ];
  const jobs=all('.cr',career);
  jobs.forEach((row,i)=>{
    const body=$(':scope > div',row), date=$('.ck span',row).textContent;
    const next=el('div','bio');
    const [name,copy]=bios[i];
    const when=i===1?'2025.10.28 – 2026.01.26   ·   아르바이트, 계약 기간 만료':date;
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
    if(copy)info.append(el('span','',copy));
    if(i===1)info.append(el('b','qa-hint','일지 53편 · 손노트 100쪽 이상　기록 보기 ＋'));
    if(i!==3){
      const b=button('',()=>read(name,[body],'bio-page'),'bio-link');
      b.append(info);if(i!==1)b.append(el('i','','＋'));next.append(b);
    }else next.append(info);
    row.append(next);
  });

  const shelves=all('.shelf');
  const media=$('#media');
  const titles=['플레이 기록','영화 감상 기록','독서 노트'];
  const recordGroups=shelves.map((s,i)=>{
    const section=s.closest('.sec'),rec=[],k=i===2?1:0;
    for(const q of ['.mh','.lead','.cap','.rec'])rec.push(all(q,section)[k]);
    return rec.filter(Boolean);
  });
  const openRecord=i=>read(titles[i],recordGroups[i],'history-page');
  $('#play .sh').append(button('플레이 기록 ＋',()=>openRecord(0)));
  const switcher=el('div','switcher');
  const tabs=['영화 6','책 8'].map((title,k)=>button(title,()=>selectShelf(k+1),'pick'));
  switcher.append(...tabs);$('.sh',media).append(switcher);
  const record=button('감상 기록 ＋',()=>openRecord(shelves[1].hidden?2:1));
  $('.sh',media).append(record);
  function selectShelf(i){
    if(i===0)return;
    choose(tabs,i-1);
    shelves[1].hidden=i!==1;shelves[2].hidden=i!==2;
    record.textContent=i===1?'감상 기록 ＋':'독서 노트 ＋';
  }
  shelves.forEach((s,i)=>{
    const pk=$('.pk',s),notes=all('.note',s),covers=all('.cv button',s);
    const hint=el('div','hint','표지를 눌러 기록을 읽어보세요');
    s.prepend(hint);
    const review=el('div','review');review.id='review-'+i;review.setAttribute('aria-live','polite');pk.before(review);
    function render(k){
      const note=notes[k], title=covers[k].getAttribute('aria-label');

      const text=el('div','review-copy');
      text.append(el('b','overline',$('.kd',note)?.textContent||titles[i]),el('h3','',title),
        el('p','',$('.nt',note).textContent),el('p','insight',$('.take',note).textContent));
      const links=el('div','inline-actions');
      const meta=$('.compare',note)?'장면 비교 ＋':i===2?'책 정보 ＋':'작품 정보 ＋';
      links.append(button(meta,()=>read(title,[pk],'full-note')));
      if(i===2&&k===4)links.append(button('제가 쓴 QA 손노트 ＋',()=>$('.bio-link',jobs[1]).click()));
      const proof=$('a.proof-link',note);
      if(proof)links.append(proof.cloneNode(true));
      text.append(links);review.replaceChildren(text);
    }
    covers.forEach((b,k)=>{
      b.title=b.getAttribute('aria-label');
      b.setAttribute('aria-controls','review-'+i);
      b.addEventListener('click',()=>{selectShelf(i);render(k);});
    });
    // Start with the title most closely connected to the player's next decision.
    const start=[2,3,0][i];
    choose(covers,start);
    notes.forEach((n,k)=>n.hidden=k!==start);
    $('.bigc',pk).src=$('img',covers[start]).src;render(start);
  });
  selectShelf(1);

  const work=$('#projects'), projects=all('.ft',work);
  const header=el('header','sh');
  header.append(el('span','folio-num','06'),$('h2',work));work.prepend(header);
  const names=['커튼콜','Doll Eye Pinball','G’olem','갓 오브 워'];
  const tags=['Unity 6  /  4인 팀장 · 원안, 기획, 구현','Godot  /  3인 팀 · PM, 시스템과 레벨 기획','KeyMix  /  4인 팀장 · 서비스 기획','개인 분석  /  갓 오브 워 2018 · 라그나로크'];
  const notes=[
    '4인 팀을 이끌며 묘기 조작을 통일하고 탈출로를 설계해 구현했습니다.',
    '첫 판의 반사각부터 마지막 판의 장치 조합까지, 앞서 배운 것이 다음 판의 공략이 되게 했습니다.',
    '가장 궁금한 순간에 게임을 멈추는 문제를 풀고 싶었습니다. 질문과 힌트가 플레이를 가리지 않도록 화면에서 둘의 자리를 나눴습니다.',
    '회수 동작이 끝나기 전에 회피를 누르면 어떻게 될까요? 묵직한 연출 속에서도 다음 행동을 선택할 수 있는 순간에 주목했습니다.'
  ];
  const chooser=el('div','work-select'), spotlight=el('div','spotlight');
  const options=names.map((name,i)=>{
    const b=button(name,()=>showWork(i),'work-pick');
    b.dataset.work=i;return b;
  });
  chooser.append(...options);header.after(chooser,spotlight);
  function showWork(i){
    choose(options,i);
    const p=projects[i],source=$(':scope>.shot,:scope>.ph .shot',p);
    const img=$('img',source).cloneNode();img.loading='lazy';
    const photo=button('',()=>source.click(),'project-image');
    photo.append(img,el('span','',i===0?'▶　플레이 영상':'이미지 확대　⤢'));
    const text=el('div','project-copy');
    text.append(el('b','overline',tags[i]),el('h3','',$('.fx h3',p).textContent),
      el('p','',i===0?'공연에서 배운 묘기로 공장을 탈출합니다. 각자 다른 길을 달리다 마지막 작업장에서 만납니다.':i===2?notes[i]:$('.fx .ds',p).textContent));
    if(i!==2)text.append(el('p','insight',notes[i]));
    const actions=el('div','inline-actions'),docLink=$(':scope > a.bt',p).cloneNode();
    docLink.className='project-link';docLink.textContent=['기획서 보기','핀볼 상세','창업 기록','분석서 읽기'][i]+' ↗';
    actions.append(docLink,button(i===3?'분석 범위 ＋':'담당 업무 ＋',()=>read(names[i],[$('.project-work',p),$('.fx',p)],'work-page')));
    text.append(actions);
    const block=el('div','project-feature');block.append(photo,text);
    spotlight.replaceChildren(block);
    if(i===1){
      const video=link('▶ 핀볼 영상','https://youtu.be/BcirzU4BLig');
      video.className='project-link';docLink.className='read-more';
      actions.prepend(video);
    }
    if(i===0){
      const clips=el('div','clip-list');
      all('.clip',p).forEach((c,k)=>{
        const b=button('',()=>c.click(),'clip-link');
        const im=$('img',c).cloneNode();im.alt='';
        b.append(im,el('span','',['외줄타기','인간 대포','공장 탈출'][k]+'　▶'));clips.append(b);
      });
      spotlight.append(clips);
    }
  }
  showWork(0);

  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  function jump(sec,instant=false){
    const top=sec===$('.hero')?0:sec.getBoundingClientRect().top+scrollY-$('.top').offsetHeight-10;
    scrollTo({top,behavior:instant||calm.matches?'instant':'smooth'});
  }
  const target=hash=>{
    if(hash==='#top')return $('.hero');
    if(hash==='#goal')return $('.fw');
    return [...groups,work].find(g=>'#'+g.id===hash);
  };
  function route(){
    const match=/^#work-([0-3])$/.exec(location.hash);
    if(match){showWork(+match[1]);jump(work,true);return;}
    const sec=target(location.hash);
    if(sec)jump(sec,true);
  }
  document.addEventListener('click',e=>{
    // Keep a changed overview under the fixed header, even from halfway down a section.
    const choice=e.target.closest('.main .work-pick,.main .pick,.main .cv button,.main .skc .sk');
    if(e.isTrusted&&choice){
      const section=choice.closest('.sec');
      requestAnimationFrame(()=>{
        if(Math.abs(section.getBoundingClientRect().top-$('.top').offsetHeight-10)>3)jump(section,true);
      });
      return;
    }
    const a=e.target.closest('.nv a,.toc a,.hero a,.orbit-links a,.top a');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const sec=target(a.getAttribute('href'));if(!sec)return;
    if(a.matches('.hero .front-links a[href="#projects"]'))showWork(0);
    e.preventDefault();e.stopPropagation();jump(sec);
  },true);
  addEventListener('hashchange',route);addEventListener('load',route);
  root.classList.add('folio');
  const bar=el('nav','compact-nav');
  bar.setAttribute('aria-label','구역 선택');
  const select=el('select','');select.setAttribute('aria-label','이동할 구역');
  const anchors=all('.toc a');
  anchors.forEach((a,i)=>select.add(new Option($('span',a).textContent,i)));
  select.add(new Option('PDF 가로','landscape'));select.add(new Option('PDF 세로','portrait'));
  const sync=()=>{select.selectedIndex=Math.max(0,anchors.findIndex(a=>a.hasAttribute('aria-current')));};
  new MutationObserver(sync).observe($('.toc'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
  select.onchange=()=>{
    if(isNaN(+select.value)){all('.dl a')[select.value==='landscape'?0:1].click();sync();}
    else anchors[+select.value].click();
  };
  bar.append(select);$('.top').append(bar);sync();
}
