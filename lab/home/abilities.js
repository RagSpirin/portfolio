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

  const covers=[
    ['curtaincall/assets/escape-final-concept.webp','커튼콜 탈출로 구상도'],
    ['curtaincall/assets/m3-cannon-catch.webp','날아오는 동료를 받는 장면'],
    ['curtaincall/assets/played-m2-practice.webp','외줄 리허설 구간'],
    ['student-council/weekly-meeting.webp?v=face-edit-3','학생회 주간 회의'],
    ['assets/hagia-sophia.webp','아야 소피아 대성당 내부']
  ];

  // stage.js uses the second gallery for the two players' perspectives.
  // Keep that interaction and restore the three numbered playtest shots beside it.
  function addPlaytests(page){
    const gallery=el('div','ev pr n3');
    [
      ['m1-rope','단색 캐릭터로 먼저 시험한 첫 테스트 빌드의 외줄타기'],
      ['m3-cannon-catch','날아오는 동료를 트램펄린으로 받아 내는 인간 대포'],
      ['m3-rope','세 차례 테스트를 거친 최종 빌드의 외줄타기']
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
  const examples=[
    {
      headline:'공연에서 익힌 묘기로 공장을 탈출합니다',
      notes:[
        '커튼콜의 마지막 구간을 직접 설계하고 Unity로 구현했습니다. 공연에서 배운 외줄타기, 공중그네, 인간 대포를 이어 쓰는 구간입니다.',
        '플레이어가 다음 발판을 직접 찾도록 벽에 틈을 내고 그 너머로 빛이 들어오게 했습니다.'
      ],
      action:'탈출로 설계', url:'../cc/index.html?from=island#case-route'
    },
    {
      headline:'인간 대포에서 지상에 남은 사람은 뭘 할까?',
      notes:[
        '커튼콜에서 한 명이 공중을 날 때 다른 한 명은 착지를 기다리기만 했습니다.',
        '날아간 사람이 봉을 잡아야 지상의 톱이 멈추게 했습니다. 그사이 동료가 트램펄린을 밀고 관문을 지나 착지를 받쳐 줍니다.'
      ],
      action:'인간 대포 설계', url:'../cc/index.html?from=island#case-cannon'
    },
    {
      headline:'첫 테스트에서 여섯 번 모두 떨어진 외줄',
      notes:[
        '왜 떨어졌는지 모르겠다는 의견을 듣고, 공연 전에 둘이 짧은 줄을 건너 보는 리허설을 제안했습니다.',
        '담당 팀원이 연습 구간을 구현한 뒤, 두 번째 테스트에서는 12번 중 4번을 완주했습니다.'
      ],
      action:'외줄 수정 과정', url:'../cc/index.html?from=island#rope-findings'
    },
    {
      headline:'네 명이 장면을 나눠 맡은 커튼콜',
      notes:[
        '네 명이 동시에 작업할 수 있도록 기획, 개발, 에셋으로 나눴던 일을 공연장, 대기실 등 장면별로 다시 나눴습니다.',
        '팀장으로서 개발 순서를 정하고, 장면마다 달랐던 조작 방식을 하나로 맞춰 최종 빌드를 완성했습니다.'
      ],
      action:'학생회 활동', url:'../sub/council/index.html?from=island'
    },
    {
      headline:'성당에서 느낀 공간감을 공장에 옮겼습니다',
      notes:[
        '튀르키예에서 아야 소피아를 올려다봤을 때의 웅장함을 커튼콜의 탈출 장면에 담고 싶었습니다.',
        '영화 〈브루탈리스트〉에서 본 육중한 콘크리트 건축을 참고해 서커스단이 탈출하는 공장을 구상했습니다.'
      ],
      action:'탈출로 설계', url:'../cc/index.html?from=island#case-route'
    }
  ];
  const entries=originals.map((item,i)=>{
    const card=cards[i],page=pages[i],name=$('h4',item).textContent.trim();
    const summary=$('.skill-line',item),line=summary.textContent.trim();
    const front=summary.dataset.front||line;
    const points=$('.skill-cases',item);
    $('h3',card).textContent=name;
    $('.ln',card).textContent=front;
    card.setAttribute('aria-controls',panel.id);
    card.setAttribute('aria-label',name+' · '+front);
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
    if(label)label.textContent=front;
    $('.lg',page).textContent=line;
    const list=points.cloneNode(true);
    list.className='pts';
    const old=$('.pts',page);
    if(old)old.replaceWith(list);
    else $('.lg',page).after(list);
    if(i===1&&$('.co-op',page))addPlaytests(page);
    if(i===2&&$('.forms',page)){
      const survey=$('.skill-survey',item);
      $('.svq',page).textContent=$('.skill-survey-q',survey).textContent.trim();
      $('.forms summary',page).textContent='다음 목표를 알 수 있었다 · 첫 테스트 1/12명 → 마지막 테스트 7/10명　설문 원본 보기';
    }
    // The interactive survey above already includes the same two images and responses.
    if(i!==2)$('.pts',page).after(original);
    return name;
  });

  let current=-1;
  function show(i){
    if(i===current)return;
    const name=entries[i];
    const {headline,action,url,notes}=examples[i];
    panel.setAttribute('aria-label',name+' 사례');
    panel.style.setProperty('--origin-x',((i+.5)/entries.length*100)+'%');
    panel.style.setProperty('--enter-x',Math.sign(i-current)*9+'px');
    current=i;
    const [file,alt]=covers[i];
    const art=el('a','case-art zm'),image=el('img','');
    image.src=art.href='../../'+file;image.alt=alt;
    const caption=el('span','',alt);
    caption.setAttribute('aria-hidden','true');
    art.setAttribute('aria-haspopup','dialog');
    art.append(image,caption);
    const intro=el('div','ability-intro');
    intro.append(el('b','overline',name),el('h3','',headline));
    const more=button(i===2?'테스트와 설문':'기획 과정과 자료',
      ()=>read(name,[detail],'ability-page'));
    more.setAttribute('aria-haspopup','dialog');
    const text=el('div','case-text');
    const points=el('ul','skill-cases');
    for(const note of notes)points.append(el('li','',note));
    text.append(points);
    if(i===2){
      const survey=el('p','ability-survey','“다음 목표를 알 수 있었다”');
      survey.append(el('strong','','첫 테스트 1/12명 → 마지막 테스트 7/10명'));
      text.append(survey);
    }
    const actions=el('div','inline-actions'),see=el('a','action-link',action);
    see.href=url;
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
