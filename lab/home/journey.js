// Reuse the live scene. Previewing a chapter never equips an item.
export function createTour(anchor) {
  const canvas=document.querySelector('#cs');
  const root=document.documentElement;
  const all=(q,base=document)=>Array.from(base.querySelectorAll(q));
  const shelves=all('.shelf');
  const chapters=[
    ['작업대','기획과 구현','첫 테스트에서 여섯 번 모두 외줄에서 떨어졌습니다. 조작을 바꿀까, 먼저 연습할 기회를 줄까? 설문을 다시 읽어 봤습니다.',all('.skc .sk')],
    ['집과 길','함께 일한 경험','가슴에 멘 작은 노트는 QA를 하며 손으로 채운 노트에서 따왔습니다. 같은 장면에서 조작에 따라 진행이 달라지면 두 경우를 나란히 적어 뒀습니다.',all('#career .cr')],
    ['점프 발판','플레이 기록','작은 행성을 한 바퀴 돌면 어느새 거꾸로 걷고 있었습니다. 한 가지 장치가 손에 익을 때쯤 새 은하가 기다리고 있었죠.',all('.cv button',shelves[0])],
    ['야외극장','영화와 시리즈','〈브루탈리스트〉를 보고 남은 건 콘크리트 틈으로 쏟아지던 빛이었습니다. 커튼콜의 공장에도 그런 틈을 냈습니다.',all('.cv button',shelves[1])],
    ['작은 서재','독서 노트','“머리로 배우던 조작이 손에 익어 생각보다 먼저 움직일 때 몰입이 생긴다.” 재미이론 수업에서 노트에 적은 문장입니다.',all('.cv button',shelves[2])]
  ];
  let total=0;
  const levels=chapters.map(c=>total+=c[3].length);
  const launch=document.createElement('button');
  launch.className='tour-launch';
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML='<span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M16.8 7.2 14 14 7.2 16.8 10 10Z" fill="currentColor"/></svg>섬 둘러보기</span>';
  const modal=document.createElement('dialog');
  modal.id='expedition';
  modal.setAttribute('aria-labelledby','tour-title');
  modal.innerHTML=`
    <button type="button" class="tour-close" aria-label="섬 닫기" autofocus>×</button>
    <section class="lookout" aria-label="섬 미리보기">
      <div class="tour-sky" aria-hidden="true"></div>
      <div class="turntable" role="group" aria-label="섬 회전">
        <button aria-label="왼쪽으로 회전">‹</button><button aria-label="정면으로 돌리기">정면</button><button aria-label="오른쪽으로 회전">›</button>
      </div>
    </section>
    <section class="atlas">
      <header><h2 id="tour-title">경험의 섬</h2><span></span></header>
      <div class="stops" role="group" aria-label="섬 성장 단계 미리보기"></div>
      <div class="passage" aria-live="polite"><h3></h3><p></p></div>
      <div class="entries"></div>
    </section>`;
  document.body.append(launch,modal);
  const compact=matchMedia('(max-width:1100px)');
  function placeButton(){
    const parent=document.querySelector(compact.matches ? '.hero .profile' : '.toc');
    if(root.classList.contains('folio') && parent)parent.append(launch);
  }
  placeButton();
  addEventListener('load',placeButton,{once:true});
  compact.addEventListener('change',placeButton);
  const find=q=>modal.querySelector(q);
  const view=find('.lookout'), rows=find('.entries');
  const mark=document.createComment('island');
  anchor.before(mark);
  const state={preview:null,yaw:0};
  let current=0, collected=0, lastRect='', grip=null;
  function close(){
    if(!modal.open)return;
    grip=null;
    state.preview=null;
    state.yaw=0;
    mark.after(anchor,canvas);
    modal.close();
    root.classList.remove('on-tour');
  }
  function read(host){
    close();
    const career=host.matches('.cr');
    if(root.classList.contains('folio')){
      if(!career)host.click();
      const section=host.closest('.sec');
      section.scrollIntoView({block:'start',behavior:'instant'});
      const target=career?host.querySelector('button'):host;
      target?.focus({preventScroll:true});
      if(career)target?.click();
      return;
    }
    if(!career)host.click();
    requestAnimationFrame(()=>{
      const dest=career?host:host.closest('.shelf')?.querySelector('.pk')||document.querySelector('.skd');
      dest.tabIndex=-1;
      dest.focus({preventScroll:true});
      const head=dest.closest('.sec').querySelector('.sh');
      scrollTo({top:scrollY+dest.getBoundingClientRect().top-document.querySelector('.top').offsetHeight-head.offsetHeight-15,behavior:'instant'});
    });
  }
  function select(i){
    current=i;
    state.preview=levels[i];
    state.yaw=[.26,-.38,-.47,.47,.12][i];
    const [place,title,blurb,items]=chapters[i];
    stops.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
    find('.passage h3').innerHTML='<small>'+place+'</small>'+title;
    find('.passage p').textContent=blurb;
    rows.replaceChildren();
    items.forEach((host,k)=>{
      const b=document.createElement('button');
      const img=host.querySelector('img');
      const label=host.getAttribute('aria-label')||host.querySelector('h3').textContent.trim();
      const num=document.createElement('small');
      num.textContent=String(k+levels[i]-items.length+1).padStart(2,'0');
      b.append(num);
      if(img&&!host.matches('.cr')){
        const icon=new Image();
        icon.src=img.src;icon.alt='';
        b.append(icon);
      }
      b.append(label);
      b.onclick=()=>read(host);
      rows.append(b);
    });
    rows.scrollTop=0;
  }
  const stops=chapters.map(([place,title],i)=>{
    const b=document.createElement('button');
    b.innerHTML='<i></i>'+['기획','이력','게임','영화','책'][i];
    b.title=place+' · '+title;
    b.onclick=()=>select(i);
    find('.stops').append(b);
    return b;
  });
  launch.onclick=()=>{
    if(modal.open)return;
    find('header span').textContent='모은 경험  '+collected+' / '+total;
    const next=levels.findIndex(n=>n>collected);
    select(next<0?chapters.length-1:next);
    view.append(anchor,canvas);
    modal.showModal();
    root.classList.add('on-tour');
    modal.scrollTop=0;
  };
  find('.tour-close').onclick=close;
  modal.oncancel=e=>{e.preventDefault();close();};
  modal.onclick=e=>{if(e.target===modal)close();};
  const turn=dir=>{state.yaw=dir?state.yaw+dir*Math.PI/4:0;};
  all('.turntable button',modal).forEach((b,i)=>b.onclick=()=>turn(i-1));
  modal.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const dir=e.key==='ArrowLeft'?-1:1;
    if(e.target.closest('.stops')){
      const next=(current+dir+stops.length)%stops.length;
      select(next);stops[next].focus();
    }else turn(dir);
  };
  view.onpointerdown=e=>{
    if(e.button!==0||e.target.closest('button')||grip)return;
    view.setPointerCapture(e.pointerId);
    grip={x:e.clientX,id:e.pointerId,yaw:state.yaw};
  };
  view.onpointermove=e=>{
    if(e.pointerId===grip?.id)state.yaw=grip.yaw+(e.clientX-grip.x)*5/view.clientWidth;
  };
  view.onlostpointercapture=()=>{grip=null;};
  state.update=n=>{
    collected=n;
    if(modal.open || launch.parentNode!==document.body)return;
    const r=anchor.getBoundingClientRect();
    const rect=[r.x,r.y,r.width,r.height].map(Math.round);
    const key=rect.join(',');
    if(key===lastRect)return;
    lastRect=key;
    const [x,y,w,h]=rect;
    Object.assign(launch.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  };
  return state;
}
