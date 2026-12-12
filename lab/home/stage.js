if (document.documentElement.classList.contains('orbit')) {
  const root=document.documentElement;
  const get=(s,e=document)=>e.querySelector(s), many=(s,e=document)=>Array.from(e.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const go=el=>{
    const y=el.getBoundingClientRect().top+scrollY-get('.top').offsetHeight-12;
    scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'});
  };
  const ccp='../../curtaincall/assets/';
  const skills=many('.skp'), covers=many('.shelf'), projects=many('#projects .ft');
  const button=(label,handler)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',handler);return b;
  };
  function jumpNote(group,index){
    const shelf=covers[group], b=many('.cv button',shelf)[index];
    b.click();go(shelf.closest('.sec'));
  }
  const targets=[
    ()=>go(get('#play')),()=>jumpNote(1,0),()=>jumpNote(2,0),
    ()=>jumpNote(2,4),()=>{many('.skc .sk')[3].click();go(get('#skills'));},()=>{get('[data-work="2"]')?.click();go(get('#projects'));}
  ];
  many('.bdg li').forEach((li,i)=>{
    const b=button('',targets[i]);b.append(...li.childNodes);li.append(b);
    b.title=['플레이 스토리','영화와 시리즈','읽은 책','상상력 사전과 내 노트','팀 운영 사례','창업 프로젝트'][i]+' 보기';
    b.setAttribute('aria-label',b.textContent+' · '+b.title);
  });
  const proof=(el,label,url)=>{
    const a=document.createElement('a');a.className='proof-link';a.href=url;a.textContent=label+' ↗';el.append(a);
  };
  const compare=(el,left,right,caption,help)=>{
    const box=document.createElement('figure');box.className='compare';
    box.innerHTML=`<div class="wipe"><img loading="lazy" alt="${right[1]}" src="${right[0]}">
      <img loading="lazy" alt="${left[1]}" src="${left[0]}"><i aria-hidden="true"></i>
      <span>${left[1]}</span><span>${right[1]}</span>
      <input type="range" aria-label="${caption} 비교선 위치" min="0" max="100" value="48"></div>
      <figcaption><strong>${caption}</strong><span>${help}</span></figcaption>`;
    const input=get('input',box);
    const draw=()=>{box.style.setProperty('--split',input.value+'%');
      input.setAttribute('aria-valuetext',left[1]+' '+input.value+'%, '+right[1]+' '+(100-input.value)+'%');};
    input.oninput=draw;draw();el.append(box);
  };
  const milestones=['시선 유도','착지 규칙','리허설 추가','장면별 담당','공간 연출'];
  many('.skc .sk').forEach((card,i)=>{
    const detail=skills[i], pts=get('.pts',detail);
    card.addEventListener('click',ev=>{
      if(root.classList.contains('folio')||!ev.isTrusted)return;
      if(innerWidth<=850) requestAnimationFrame(()=>{
        if(get('.skd').getBoundingClientRect().top>innerHeight*.72)
          scrollTo({top:scrollY+get('.skd').getBoundingClientRect().top-156,behavior:reduced.matches?'instant':'smooth'});
      });
    });
    const label=document.createElement('small');label.className='case-no';label.textContent='0'+(i+1)+'  /  '+milestones[i];
    get('.lg',detail).before(label);
    card.addEventListener('pointermove',ev=>{
      if(reduced.matches)return;
      const r=card.getBoundingClientRect();card.style.setProperty('--tip',((ev.clientX-r.x)/r.width-.5)*7+'deg');
    });
    card.addEventListener('pointerleave',()=>card.style.setProperty('--tip','0deg'));

    if(!i)proof(detail,'탈출로 기획서와 플레이 영상','../cc/index.html');
    if(i===1){
      const evidence=get('.ev',detail); evidence.replaceChildren();evidence.className='co-op';
      for(const [src,desc] of [['m3-cannon-bar-play','비행자가 봉을 잡으면 관문이 열립니다.'],['m3-cannon-ground-play','동료가 관문을 지나 트램펄린을 옮깁니다.']]){
        evidence.insertAdjacentHTML('beforeend',`<figure><a class="zm" href="${ccp+src}.webp"><img loading="lazy" src="${ccp+src}.webp" alt="${desc}"></a><figcaption>${desc}</figcaption></figure>`);
      }
      const play=button('두 역할을 영상으로 보기 ▶',()=>many('.clips .clip')[1].click());play.className='proof-link'; detail.append(play);
      const metrics=document.createElement('div');metrics.className='metrics';
      metrics.innerHTML='<p>다시 하고 싶다고 답한 사람 <small>게임 전체 설문</small></p><div><span>1차</span><strong>3 / 11명</strong></div><div><span>2차</span><strong>11 / 12명</strong></div><div><span>3차</span><strong>8 / 8명</strong></div>';
      pts.lastElementChild.remove();pts.after(metrics);
    }
    if(i===2){
      const box=document.createElement('div');box.className='iterations';
      [['1차 테스트','0 / 6회 완주','m1-rope'],['변경','리허설 추가','played-m2-practice'],['2차 테스트','4 / 12회 완주','m2-rope']].forEach(([k,n,img],j)=>{
        const li=pts.children[j];
        box.insertAdjacentHTML('beforeend',`<article><a class="zm" href="${ccp+img}.webp"><img loading="lazy" alt="${k} · ${n}" src="${ccp+img}.webp"></a><small>${k}</small><b>${n}</b><p>${li.textContent}</p></article>`);
      });
      pts.replaceWith(box);
      const extra=document.createElement('details');extra.className='forms';
      extra.innerHTML='<summary>다음 목표를 알 수 있었나요?　1차와 3차 설문 원본 보기</summary>';
      extra.append(get('.sv',detail));detail.append(extra);
      get('.svq',detail).textContent='첫 설문과 마지막 설문의 긍정 응답입니다. 외줄 완주 기록과는 별개의 질문입니다.';
      proof(detail,'전체 테스트 기록과 리허설 기획','../cc/index.html');
    }
    if(i===3)proof(detail,'1,800명 행사 진행 기록','../sub/council/index.html');
    if(i===4)proof(detail,'탈출로 설계 과정','../cc/index.html');
  });
  const connections=[
    [0,'커튼콜에서 길을 찾는 방법','../cc/index.html'],
    [2,'갓 오브 워 분석서','../sub/axe/index.html'],
    [5,'핀볼 세 판의 장치 배치','../sub/pinball/index.html'],
    [9,'커튼콜 공장 탈출로','../cc/index.html'],
    [12,'리허설에서 공연까지','../cc/index.html'],
    [17,'플레이테스트에서 확인한 것','../cc/index.html']
  ];
  const notes=many('.shelf .note');
  for(const [i,label,url] of connections){
    const e=notes[i];get('.to',e)?.remove();
    if(i===0)compare(e,[ccp+'m1-explore.webp','첫 테스트'],[ccp+'escape-sightline.png','탈출로의 빛'],'어디로 가야 할까?','가운데 선을 움직여 초반 탐색 장면과 탈출로의 단서를 살펴보세요.');
    if(i===9)compare(e,['../../assets/brutalist-interior.webp','건축 참고 자료'],[ccp+'m3-route.webp','커튼콜 공장'],'콘크리트 벽과 빛','가운데 선을 움직여 참고한 건축과 실제 게임 공간을 비교해 보세요.');
    proof(e,label,url);
  }
  const tests=document.createElement('details');tests.className='forms tests';
  tests.innerHTML='<summary>첫 외줄과 최종 외줄을 나란히 보기</summary>';
  compare(tests,[ccp+'m1-rope.webp','1차 · 첫 외줄'],[ccp+'m3-rope.webp','3차 · 최종 외줄'],'입력을 보여 주는 자리','슬라이더로 두 빌드를 비교해 보세요. 위의 완주 기록은 1차와 2차 결과입니다.');
  get('.iterations').after(tests);
  const clips=many('.clip b');
  ['두 사람의 균형과 점프 타이밍을 맞춰 불타는 링을 통과합니다.','한 명이 봉을 잡아 길을 열면 다른 한 명이 트램펄린을 밀어 착지를 돕습니다.','추격자를 피해 갈림길에서 흩어졌다가 마지막 작업장에서 다시 만납니다.'].forEach((line,i)=>clips[i].textContent=line);
  const projectHeadings=['공연에서 익힌 조작으로 탈출하기','공이 튀는 방향을 익히는 세 판','게임을 떠나지 않고 힌트 얻기','던진 뒤의 손맛을 분석하다'];
  projects.forEach((p,i)=>{
    p.id='work-'+i;
    const link=get('.bt.pri',p);
    const row=document.createElement('div');row.className='work-head';
    row.innerHTML='<span>0'+(i+1)+'</span><strong>'+projectHeadings[i]+'</strong>';
    if(link){const a=link.cloneNode(true);a.textContent=['커튼콜 기획서','핀볼 상세','창업 기록','분석서'][i]+' ↗';row.append(a);}
    p.prepend(row);
  });
  const firstShot=get(':scope > .shot',projects[0]);firstShot.classList.add('opening');
  const show=document.createElement('div');show.className='proscenium';show.setAttribute('aria-hidden','true');
  show.innerHTML='<i></i><i></i><b></b><b></b>';document.body.prepend(show);
  const stage=get('#reveal');
  const route=()=>{
    if(location.hash==='#test'){
      many('.skc .sk')[2].click();
      requestAnimationFrame(()=>scrollTo({top:get('#skills').getBoundingClientRect().top+scrollY-get('.top').offsetHeight-10,behavior:'instant'}));
    }else if(location.hash==='#curtain'){
      requestAnimationFrame(()=>scrollTo({top:stage.getBoundingClientRect().top+scrollY-72,behavior:'instant'}));
    }
  };
  addEventListener('load',route);
  addEventListener('hashchange',route);
  addEventListener('DOMContentLoaded',()=>{
    get('.rv em').textContent='29개의 경험이 모였습니다';
    get('.rv b').textContent='이제, 커튼콜';
    get('.rv span').textContent='친구와 겨우 건넌 외줄이, 이번에는 공장을 탈출할 길이 됩니다.';
    const skip=button('플레이 영상으로 ↓',()=>go(get('#projects')));skip.className='encore';get('.rv').append(skip);
    const levels=['작업대','집과 길','점프 발판','야외극장','작은 서재'];
    get('.toc .sum span').textContent='모은 경험';
    const status=document.createElement('div');status.className='chapter';get('.toc .sum').after(status);
    function progress(){
      const rows=window.pfChar?.got?.();if(!rows)return;
      const n=Object.values(rows).reduce((a,v)=>a+v[0],0);
      const unlocks=[5,9,15,21,29],i=unlocks.findIndex(k=>k>n);
      status.textContent=i===-1?'섬 완성　✦':levels[i]+'까지 '+(unlocks[i]-n)+'개';
    }
    addEventListener('pf:got',progress);progress();
  });
  let raf=0;
  function scene(){
    raf=0;
    const r=stage.getBoundingClientRect(),h=innerHeight;
    const fade=Math.max(0,Math.min(1,(h*.64-r.top)/(h*.24),(r.bottom-h*.54)/(h*.47)));
    show.style.opacity=fade;
    show.style.setProperty('--open',(1-Math.max(0,Math.min(1,(r.bottom/h-.5)/.95)))*96+'%');
    root.classList.toggle('near-stage',fade>.02);
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(scene);};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);scene();
  const face=get('.hero .pt');
  addEventListener('pointermove',e=>{
    if(reduced.matches||scrollY>innerHeight)return;
    face.style.setProperty('--pan',((e.clientX/innerWidth)-.5)*22+'px');
    face.style.setProperty('--lift-y',((e.clientY/innerHeight)-.5)*14+'px');
  },{passive:true});
}
