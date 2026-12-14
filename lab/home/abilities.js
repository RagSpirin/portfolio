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
      name:'레벨 설계', headline:'빛으로 다음 발판을 알려 주는 탈출로',
      cover:['curtaincall/assets/escape-final-concept.webp','커튼콜 탈출로 구상도'], details:'구상도와 사례',
      notes:[
        '커튼콜의 마지막 탈출로를 설계하고 Unity로 구현했습니다. 공연에서 배운 세 가지 묘기를 연달아 쓰는 구간입니다.',
        '플레이어가 안내 문구 없이 다음 발판을 찾을 수 있도록 벽에 틈을 내고 빛이 들어오게 했습니다.'
      ],
      action:'탈출로 설계', url:'../cc/index.html?from=island#case-route'
    },
    {
      name:'협동 설계', headline:'인간 대포에서 동료의 착지를 돕는 역할',
      cover:['curtaincall/assets/m3-cannon-catch.webp','트램펄린으로 동료를 받는 장면'], details:'두 역할 비교',
      notes:[
        '커튼콜의 인간 대포에서 한 명이 공중을 나는 동안, 지상에 남은 사람은 할 일이 없었습니다.',
        '날아간 사람이 봉을 잡으면 지상의 톱이 멈추도록 규칙을 바꿨습니다. 그사이 동료가 트램펄린을 밀고 관문을 지나 착지할 자리에 놓습니다.'
      ],
      action:'인간 대포 설계', url:'../cc/index.html?from=island#case-cannon'
    },
    {
      name:'플레이테스트', headline:'외줄타기 전에 둘이 연습하는 리허설',
      cover:['curtaincall/assets/played-m2-practice.webp','외줄 리허설 구간'], details:'테스트와 설문',
      notes:[
        '커튼콜 첫 테스트에서 참가자들은 외줄타기에 6번 도전해 모두 떨어졌습니다. 왜 떨어졌는지 모르겠다는 의견을 듣고 짧은 줄에서 연습하는 리허설을 제안했습니다.',
        '담당 팀원이 연습 구간을 구현한 뒤, 두 번째 테스트에서 12회 중 4회 완주했습니다.'
      ],
      action:'외줄 수정 과정', url:'../cc/index.html?from=island#rope-findings'
    },
    {
      name:'팀 운영', headline:'네 명이 동시에 작업하도록 바꾼 분업 방식',
      cover:['curtaincall/assets/pm-wbs-roles.webp','커튼콜 장면별 업무표'], details:'팀장과 학생회 경험',
      notes:[
        '커튼콜에서 기능별로 일을 나누니 외줄타기 개발이 늦어질 때 대기실 담당자까지 기다려야 했습니다.',
        '팀장으로서 공연장과 대기실 등 장면별로 담당자를 정했습니다. 각자 만든 장면을 합친 뒤에는 같은 봉을 잡아도 달랐던 조작을 통일했습니다.'
      ],
      action:'팀 운영 기록', url:'../cc/index.html?from=island#team-log'
    },
    {
      name:'레퍼런스 응용', headline:'탈출로가 높은 콘크리트 공장이 된 이유',
      cover:['assets/hagia-sophia.webp','아야 소피아 대성당 내부'], details:'참고 자료 비교',
      notes:[
        '튀르키예에서 아야 소피아를 올려다봤을 때의 웅장함을 커튼콜의 탈출 장면에 담고 싶었습니다.',
        '영화 〈브루탈리스트〉에서 본 육중한 콘크리트 건축을 참고해 서커스단이 탈출하는 공장을 구상했습니다.'
      ],
      action:'탈출로 설계', url:'../cc/index.html?from=island#case-route'
    }
  ];
  const entries=originals.map((item,i)=>{
    const card=cards[i],page=pages[i];
    const {name,headline,notes,url,cover}=examples[i];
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
    card.setAttribute('aria-label',name+' · '+headline);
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
    $('.lg',page).textContent=notes.join(' ');
    const proof=$('a.proof-link',page);
    if(proof&&i!==3)proof.href=url;
    const list=points.cloneNode(true);
    list.className='pts';
    const old=$('.pts',page);
    if(old)old.replaceWith(list);
    else $('.lg',page).after(list);
    if(i===1&&$('.co-op',page))addPlaytests(page);
    if(i===2&&$('.forms',page)){
      const captions=[
        '왜 떨어졌는지 모르겠다는 의견이 있었습니다.',
        '제가 짧은 연습 구간을 제안했고, 담당 팀원이 구현했습니다.',
        '이번에는 회전 톱 앞에서 많이 떨어져 이 구간부터 손보기로 했습니다.'
      ];
      all('.iterations article p',page).forEach((p,j)=>p.textContent=captions[j]);
      $('.svq',page).textContent='외줄 완주 기록과 별개로, 게임을 하면서 다음 목표를 알 수 있었는지 물었습니다. 두 설문의 문항과 응답 척도는 다릅니다.';
      $('.forms summary',page).textContent='다음 목표에 대한 긍정 응답 · 첫 설문 12명 중 1명, 마지막 설문 10명 중 7명　설문 원본 보기';
    }
    // The interactive survey above already includes the same two images and responses.
    if(i!==2)$('.pts',page).after(original);
    return name;
  });

  let current=-1;
  function show(i){
    if(i===current)return;
    const name=entries[i];
    const {headline,action,url,notes,cover,details}=examples[i];
    panel.setAttribute('aria-label',name+' 사례');
    panel.style.setProperty('--origin-x',((i+.5)/entries.length*100)+'%');
    panel.style.setProperty('--enter-x',Math.sign(i-current)*9+'px');
    current=i;
    const [file,alt]=cover;
    const art=el('a','case-art zm'),image=el('img','');
    image.src=art.href='../../'+file;image.alt=alt;
    const caption=el('span','',alt);
    caption.setAttribute('aria-hidden','true');
    art.setAttribute('aria-haspopup','dialog');
    art.append(image,caption);
    const intro=el('div','ability-intro');
    intro.append(el('b','overline',name),el('h3','',headline));
    const more=button(details,()=>read(name,[detail],'ability-page'));
    more.setAttribute('aria-haspopup','dialog');
    const text=el('div','case-text');
    const points=el('ul','skill-cases');
    for(const note of notes)points.append(el('li','',note));
    text.append(points);
    if(i===2){
      const survey=el('p','ability-survey','별도 설문 · 다음 목표를 알 수 있었다');
      survey.append(el('strong','','첫 설문 12명 중 1명 · 마지막 10명 중 7명'));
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
