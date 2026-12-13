// The five 3D selectors keep their existing keyboard, animation and reward handlers.
window.restoreAbilities=({src,read,button,el,choose,$,all})=>{
  const section=$('#skills'), detail=$('.skd',section);
  const cards=all('.skc .sk',section), pages=all('.skp',detail);
  const originals=all('#capabilities .skill-cards > li',src);
  const panel=el('div','case-panel ability-panel');
  panel.id='case-panel';
  panel.setAttribute('aria-live','polite');
  detail.before(panel);

  const covers=[
    ['curtaincall/assets/escape-final-concept.webp','커튼콜 탈출로 구상도','30% 50%'],
    ['curtaincall/assets/m3-tightrope-duet.webp','두 단원이 함께 건너는 외줄'],
    ['curtaincall/assets/played-m2-practice.webp','외줄 리허설 구간'],
    ['student-council/weekly-meeting.webp?v=face-edit-3','학생회 주간 회의','58% 50%'],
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

  const examples=[
    ['공연에서 배운 동작을 탈출로에서 다시 쓰게 했습니다.', '탈출로 설계 보기', '../cc/index.html?from=island#case-route'],
    ['친구가 날아가는 동안 남은 한 명도 할 일이 필요했습니다.', '인간 대포 설계 보기', '../cc/index.html?from=island#case-cannon'],
    ['첫 테스트에선 여섯 번 모두 외줄에서 떨어졌습니다.', '외줄 수정 과정', '../cc/index.html?from=island#rope-findings'],
    ['기획과 개발을 따로 맡던 팀을 장면별 담당제로 바꿨습니다.', '학생회 활동 보기', '../sub/council/index.html?from=island'],
    ['여행에서 본 성당의 공간감을 탈출로에 옮겼습니다.', '탈출로 설계 보기','../cc/index.html?from=island#case-route']
  ];
  const entries=originals.map((item,i)=>{
    const card=cards[i],page=pages[i],name=$('h4',item).textContent.trim();
    const summary=$('.skill-line',item),line=summary.textContent.trim();
    const front=summary.dataset.front||line;
    const points=$('.skill-cases',item).cloneNode(true);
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
    return {name,front,line,points};
  });

  function show(i){
    const {name,front,points}=entries[i];
    const [file,alt,position]=covers[i];
    const art=el('a','case-art zm'),image=el('img','');
    image.src=art.href='../../'+file;image.alt=alt;
    if(position)image.style.objectPosition=position;
    art.append(image,el('span','',alt));
    const intro=el('div','ability-intro');
    const [headline,action,url]=examples[i];
    intro.append(el('b','overline',name),el('h3','',headline));
    const more=button(i===2?'테스트 기록과 설문 보기':'기획 과정과 자료 보기',
      ()=>read(name,[detail],'ability-page'));
    const text=el('div','case-text');
    if(i===2){
      points.replaceChildren(
        el('li','','왜 떨어졌는지 모르겠다는 의견을 듣고, 공연 전 둘이 짧은 줄을 건너 보는 리허설을 제안했습니다.'),
        el('li','','담당 팀원이 연습 구간을 구현한 뒤, 두 번째 테스트에서는 12번 중 4번을 완주했습니다.')
      );
    }
    text.append(points);
    if(i===2)text.append(el('p','ability-survey','다음 목표를 알 수 있었다고 답한 사람은 첫 테스트 12명 중 1명, 마지막 테스트 10명 중 7명이었습니다.'));
    const actions=el('div','inline-actions'),see=el('a','read-more',action);
    see.href=url;
    actions.append(more,see);text.append(actions);
    art.title=front;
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
