// The five 3D selectors keep their existing keyboard, animation and reward handlers.
window.restoreAbilities=({src,read,button,el,choose,$,all})=>{
  const section=$('#skills'), detail=$('.skd',section);
  const cards=all('.skc .sk',section), pages=all('.skp',detail);
  const originals=all('#capabilities .skill-cards > li',src);
  const panel=el('div','case-panel ability-panel');
  panel.id='case-panel';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-live','polite');
  panel.setAttribute('aria-atomic','true');
  detail.before(panel);

  // stage.js uses the second gallery for the two players' perspectives.
  // Keep that interaction and restore the three numbered playtest shots beside it.
  function addPlaytests(page){
    const gallery=el('div','ev pr n3');
    [
      ['m1-rope','단색 캐릭터로 먼저 시험한 첫 테스트 빌드의 외줄타기'],
      ['m3-cannon-catch','날아오는 동료를 트램펄린으로 받아 내는 인간 대포'],
      ['m3-rope','3차 테스트 빌드의 외줄타기']
    ].forEach(([file,caption],i)=>{
      const figure=el('figure','prf'),link=el('a','zm'),image=el('img','');
      image.alt=caption;image.loading='lazy';
      image.src=link.href='../../curtaincall/assets/'+file+'.webp';
      link.append(el('span','nb',String(i+1)),image);
      figure.append(link,el('figcaption','',caption));gallery.append(figure);
    });
    $('.co-op',page).before(gallery);
  }

  // Keep the full set of notes and figures in the reader. Each overview follows one decision.
  const projectURL='../cc/index.html?from=island';
  const examples=[
    {
      name:'레벨 설계', headline:'빛으로 다음 발판을 알려 주는 탈출로',
      cover:['curtaincall/assets/escape-final-concept.webp','커튼콜 탈출로 구상도'], details:'구상도와 사례',
      notes:[
        ['만든 것','커튼콜 탈출로의 대포 발사, 외줄 착지, 그네 이동으로 이어지는 구간 설계와 Unity 구현'],
        ['방법','안내 문구 대신 벽 틈과 조명으로 다음 발판에 시선 유도']
      ]
    },
    {
      name:'협동 설계', headline:'인간 대포에서 동료의 착지를 돕는 역할',
      cover:['curtaincall/assets/m3-cannon-catch.webp','트램펄린으로 동료를 받는 장면'], details:'두 역할 비교',
      notes:[
        ['문제','커튼콜 인간 대포 첫 테스트 2회 모두 실패, 동료가 날아가는 동안 지상 단원은 기다리기만 함'],
        ['바꾼 것','비행자가 봉을 잡으면 지상의 톱이 멈추고, 그 틈에 동료가 관문을 지나 트램펄린으로 받는 규칙'],
        ['결과','두 번째 테스트 3회 중 2회 성공, 설문 10명 전원이 본인 역할 이해']
      ]
    },
    {
      name:'플레이테스트', headline:'외줄타기 전에 둘이 연습하는 리허설',
      cover:['curtaincall/assets/played-m2-practice.webp','외줄 리허설 구간'], details:'테스트와 설문',
      notes:[
        ['문제','커튼콜 첫 외줄 공연 6회 모두 추락, 실패 원인을 알기 어렵다는 의견'],
        ['바꾼 것','본 공연 전에 짧은 줄에서 둘이 연습하는 리허설 제안, 담당 팀원이 구현'],
        ['결과','두 번째 테스트 12회 중 4회 완주']
      ]
    },
    {
      name:'팀 운영', headline:'네 명이 동시에 작업하도록 바꾼 분업 방식',
      cover:['curtaincall/assets/pm-wbs-roles.webp','커튼콜 장면별 업무표'], details:'팀장과 학생회 경험',
      notes:[
        ['문제','기능별로 일을 나누자 외줄 개발이 늦어지는 동안 대기실 작업이 멈춤'],
        ['바꾼 것','공연장과 대기실 등 공간별로 담당 지정, 합친 뒤 봉을 잡는 거리와 매달리는 시간 통일']
      ]
    },
    {
      name:'레퍼런스 응용', headline:'탈출로가 높은 콘크리트 공장이 된 이유',
      cover:['assets/hagia-sophia.webp','아야 소피아 대성당 내부'], details:'참고 자료 비교',
      notes:[
        ['참고','아야 소피아의 높은 천장을 올려다본 경험, 영화 〈브루탈리스트〉의 육중한 콘크리트 건축'],
        ['반영','커튼콜 탈출 공간의 규모감과 지하 공장 구상'],
        ['분석','갓 오브 워 공식 전투 영상을 네 장면으로 나눠 도끼 투척과 회수의 손동작과 카메라 움직임 비교']
      ]
    }
  ];
  const entries=originals.map((item,i)=>{
    const card=cards[i],page=pages[i];
    const {name,headline,notes,cover}=examples[i];
    const points=$('.skill-cases',item);
    const title=$('h3',card);
    title.textContent=name;
    if(name==='플레이테스트'){
      const text=el('span','');
      text.append('플레이',document.createElement('wbr'),'테스트');
      title.replaceChildren(text);
    }
    $('.tb img',card).src='../../'+cover[0];
    $('.ln',card).textContent=headline;
    card.setAttribute('aria-controls',panel.id);
    card.setAttribute('aria-label',name+', '+headline);
    // Preserve the original evidence and its caption alongside the interactive examples.
    const original=$('.skill-figure',item).cloneNode(true);
    original.classList.add('original-evidence');
    all('img',original).forEach(image=>{
      const a=image.closest('a')||el('a','');
      a.classList.add('zm');
      if(!a.hasAttribute('href')){
        a.href=image.getAttribute('src');
        image.before(a);a.append(image);
      }
    });
    const label=$('.case-no',page);
    if(label)label.textContent=headline;
    $('.lg',page).textContent=notes.map(n=>n[1]).join(' ');
    const proof=$('a.proof-link',page);
    if(proof&&i!==3){proof.href=projectURL;proof.textContent='커튼콜 기획서 보기 ↗';}
    const list=points.cloneNode(true);
    list.className='pts';
    const old=$('.pts',page);
    if(old)old.replaceWith(list);
    else $('.lg',page).after(list);
    if(i===1&&$('.co-op',page))addPlaytests(page);
    if(i===2&&$('.forms',page)){
      const captions=[
        '추락 원인 파악의 어려움',
        '짧은 연습 구간 제안과 담당 팀원의 구현',
        '추락이 집중된 회전 톱 구간의 우선 검토'
      ];
      all('.iterations article p',page).forEach((p,j)=>p.textContent=captions[j]);
      $('.svq',page).textContent='다음 목표 인지에 관한 별도 설문, 두 회차의 문항과 응답 척도 차이에 유의';
      $('.forms summary',page).textContent='다음 목표에 대한 긍정 응답, 첫 설문 12명 중 1명, 마지막 설문 10명 중 7명　설문 원본 보기';
    }
    // The interactive survey above already includes the same two images and responses.
    if(i!==2)$('.pts',page).after(original);
    return name;
  });

  let current=-1;
  function show(i){
    if(i===current)return;
    read.reset(panel);
    const name=entries[i];
    const {headline,notes,cover,details}=examples[i];
    panel.setAttribute('aria-label',name+' 사례');
    panel.style.setProperty('--origin-x',((i+.5)/entries.length*100)+'%');
    panel.style.setProperty('--enter-x',Math.sign(i-current)*9+'px');
    current=i;
    const [file,alt]=cover;
    const art=el('a','case-art zm'),image=el('img','');
    image.src=art.href='../../'+file;image.alt=alt;
    const caption=el('span','',alt);
    caption.setAttribute('aria-hidden','true');
    read.bind(art);
    art.append(image,caption);
    const intro=el('div','ability-intro');
    intro.append(el('b','overline',name),el('h3','',headline));
    const more=button(details,()=>read(name,[detail],'ability-page',more,panel));
    read.bind(more);
    const text=el('div','case-text');
    const points=el('ul','skill-cases');
    for(const [k,v] of notes){const li=el('li',''),row=el('span','note-row');row.append(el('b','',k),v);li.append(row);points.append(li);}
    text.append(points);
    if(i===2){
      const survey=el('p','ability-survey','별도 설문, 다음 목표를 알 수 있었다');
      survey.append(el('strong','','첫 설문 12명 중 1명, 마지막 10명 중 7명'));
      text.append(survey);
    }
    const actions=el('div','inline-actions'),see=el('a','action-link','커튼콜 기획서');
    see.href=projectURL;
    actions.append(see,more);text.append(actions);
    art.title=alt+' 확대';
    panel.replaceChildren(intro,art,text);
  }

  // home.js emits this for both click and Enter/Space selections.
  window.addEventListener('pf:pick',({detail:d})=>{
    if(d.sec==='skills'&&entries[d.i])show(d.i);
  });
  choose(cards,2);
  pages.forEach((p,i)=>p.hidden=i!==2);
  show(2);
};
