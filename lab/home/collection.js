import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// Each model is bound to the original card, not its current screen position.
const collections={
  skills:['tokens','주요 역량',['길을 밝히는 등불','협동 게임패드','테스트 피드백','팀 깃발','빛의 프리즘']],
  career:['tokens','경력과 경험',['탐험가의 배낭','QA 손노트와 연필','학사모와 졸업장','군번줄']],
  play:['culture','플레이 기록',['시커 스톤','붉은 도트 하트','리바이어던 도끼와 오메가','20면체 주사위','볼트 문양','파워스타와 스타구슬']],
  film:['culture','영화와 시리즈',['데스 스타','Br과 Ba','콘티넨탈 금화','거꾸로 선 자유의 여신상','철왕좌','트로이 목마']],
  read:['reading','독서 노트',['맞물리는 블록','아케이드 게임기','디지털 생명체','범고래와 달','아이디어 수첩','주의와 기억','판단의 저울','밧줄과 닻']]
};

const readingCaptions=[
  '마지막 블록을 어디에 놓을지 보이는 순간이 있습니다. 패턴을 익혀 가는 과정이 재미라는 말이 떠올랐습니다.',
  '오락기 앞에 선 사람은 완성된 게임을 만납니다. 책에서는 그 뒤에 있던 개발팀의 시행착오를 읽었습니다.',
  '「소프트웨어 객체의 생애 주기」에서 만난 디지털 생명체입니다. 서비스가 끝나면 이 친구를 누가 돌봐야 할까요?',
  '범고래와 달이 번갈아 자기 이야기를 들려줍니다. 같은 바다도 화자가 바뀔 때마다 다르게 보였습니다.',
  '열네 살부터 적어 온 노트가 책이 됐다는 이야기가 반가웠습니다. 저도 게임에 쓸 아이디어가 떠오르면 그 자리에서 적습니다.',
  '플레이어가 멈춘 순간을 떠올리며 읽었습니다. 단서를 못 봤을까요? 앞에서 배운 조작을 잊었을까요?',
  '서로 다른 의견을 저울에 올려 봅니다. 지금 겪는 문제에 어떤 조언이 더 잘 맞을지 생각합니다.',
  '닻을 올려야 배가 움직입니다. 일이 막힐 때 핑계를 찾기 전에 지금 할 수 있는 행동 하나를 고릅니다.'
];

export function attachCollection(entries,loader,scene) {
  const sets=new Map(),inventory=[];
  const register=p=>{
    const area=p.it.sec.id;
    const key=area==='media'?(p.cv===1?'read':'film'):area;
    const [file,section,names]=collections[key];
    const node=file==='tokens'?p.gk:key+p.card;
    const info={key,p,node,section,name:names[p.card]};
    if(!sets.has(file))sets.set(file,[]);
    sets.get(file).push(info);inventory.push(info);
  };
  entries.forEach(register);

  const viewer=document.createElement('dialog');
  viewer.className='object-view';viewer.setAttribute('aria-labelledby','object-title');
  viewer.innerHTML=`
    <header><span></span><button type="button" aria-label="소품 닫기">×</button></header>
    <div class="object-stage">
      <canvas tabindex="0" aria-label="소품 회전. 드래그하거나 방향키로 돌릴 수 있습니다."></canvas>
      <button type="button" aria-label="이전 소품">‹</button><button type="button" aria-label="다음 소품">›</button>
    </div>
    <div class="object-tools"><span>드래그해서 돌려보세요</span><button type="button">정면</button></div>
    <div class="object-copy" aria-live="polite"><small></small><h2 id="object-title"></h2><p></p></div>
    <footer><button type="button">관련 기록 보기</button></footer>`;
  document.body.append(viewer);
  const find=q=>viewer.querySelector(q),canvas=find('canvas');
  const [close,prev,next,reset,visit]=viewer.querySelectorAll('button');
  let renderer,room,camera,subject,active,grip,yaw=0,pitch=0,requested=0;
  const render=()=>{
    requested=0;
    if(!viewer.open||!subject)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setSize(width,height,false);
    const aspect=width/height,d=1.29;
    camera.left=-Math.max(1,aspect)*d;camera.right=-camera.left;
    camera.top=Math.max(1,1/aspect)*d;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    subject.rotation.set(pitch,yaw,0,'YXZ');
    renderer.render(room,camera);
  };
  const draw=()=>{if(!requested)requested=requestAnimationFrame(render);};
  const prepare=()=>{
    if(renderer)return;
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
    camera=new T.OrthographicCamera(-1,1,1,-1,.1,18);camera.position.z=6;
    room=new T.Scene();
    const pm=new T.PMREMGenerator(renderer),studio=new RoomEnvironment();
    room.environment=pm.fromScene(studio,.04).texture;
    studio.dispose();pm.dispose();
    const sun=new T.DirectionalLight(0xfff2df,1.85),edge=new T.DirectionalLight(0xb6ddff,2.5);
    sun.position.set(-4,6,7);edge.position.set(4,3,-5);
    room.add(new T.HemisphereLight(0xf5faff,0x615c86,1.42),sun,edge);
    new ResizeObserver(draw).observe(canvas);
  };
  function show(info){
    const {p,section,key,name}=info;
    if(!p.model)return;
    prepare();active=info;
    const row=inventory.filter(it=>it.key===key);
    const title=p.host.getAttribute('aria-label')||p.host.querySelector('.bio-body strong,h3')?.textContent||section;
    const note=p.host.closest('.shelf')?.querySelectorAll('.note')[p.card];
    const caption=(key==='read'&&readingCaptions[p.card])||note?.querySelector('.take')?.textContent||p.host.querySelector('.bio-body span')?.textContent||
      ['벽 사이에 틈을 내고 빛을 비춰 다음 발판을 알려 줍니다.','한 사람이 공중에서 봉을 잡는 동안 동료는 지상에서 착지를 준비합니다.','여섯 번 모두 실패한 외줄에 연습 구간을 넣었습니다.','공연과 탈출로에서 같은 조작이 같은 결과를 내도록 규칙을 모았습니다.','좁은 공장을 지나 새벽 하늘이 보이는 장면을 설계했습니다.'][key==='skills'?p.card:-1]||'';
    find('header span').textContent=section+'　'+(row.indexOf(info)+1)+' / '+row.length;
    find('small').textContent=name;
    find('h2').textContent=title.replace(/↗/g,'').trim();
    find('p').textContent=caption;
    visit.textContent=key==='career'?'이력 보기 →':key==='skills'?'기획 사례 보기 →':'기록 보기 →';
    if(subject)room.remove(subject);
    subject=new T.Group();const mesh=p.model.clone(true);
    const box=new T.Box3().setFromObject(mesh),sz=box.getSize(new T.Vector3());
    mesh.position.sub(box.getCenter(new T.Vector3()));subject.add(mesh);
    subject.scale.setScalar(2/Math.max(sz.x,sz.y,sz.z,.01));room.add(subject);
    if(!viewer.open)viewer.showModal();
    viewer.scrollTop=0;
    const front=info.node==='play1';
    pitch=front?0:.17;yaw=front?0:-.23;draw();
  }
  function cycle(step){
    const group=inventory.filter(i=>i.key===active.key&&i.p.model);
    show(group[(group.indexOf(active)+step+group.length)%group.length]);
  }
  prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1);
  close.onclick=()=>viewer.close();
  reset.onclick=()=>{pitch=yaw=0;draw();};
  visit.onclick=()=>{
    const {p,key}=active;
    viewer.close();
    if(key!=='career')p.host.click();
    p.it.sec.scrollIntoView({block:'start',behavior:'instant'});
    const target=key==='career'?p.host.querySelector('.bio-link'):p.host;
    target?.focus({preventScroll:true});
    if(key==='career')target?.click();
  };
  viewer.onclick=e=>{if(e.target===viewer)viewer.close();};
  viewer.onclose=()=>{grip=null;};
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
    if(grip?.id!==e.pointerId)return;
    yaw=grip.yaw+(e.clientX-grip.x)*.016;
    pitch=T.MathUtils.clamp(grip.pitch+(e.clientY-grip.y)*.012,-1.43,1.43);draw();
  };
  canvas.onlostpointercapture=()=>{grip=null;};
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.24:.24;
    else pitch=T.MathUtils.clamp(pitch+(e.key==='ArrowUp'?-.2:.2),-1.43,1.43);
    draw();
  };
  function enable(key){
    const group=inventory.filter(i=>i.key===key&&i.p.model);
    if(!group.length)return;
    const first=group[0].p;
    const bar=first.host.closest('.shelf')?.querySelector('.hint')||first.it.sec.querySelector('.sh');
    const inspect=document.createElement('button');
    inspect.type='button';inspect.className='inspect-model';inspect.textContent='3D 소품 보기 ⤢';
    inspect.setAttribute('aria-haspopup','dialog');
    inspect.onclick=()=>show(group.find(i=>i.p.host.matches('[aria-pressed=true],.orbit-active'))||group[0]);
    bar.append(inspect);
    for(const info of group){
      const {p,name}=info;
      p.ob.title=key==='skills'?name+' · 기획 사례 선택':name+' · 크게 보기';
      p.ob.classList.add('model-ready');
      p.ob.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.altKey)return;
        // Cover controls already select their text. Let skill cards keep that same behavior.
        if(key==='skills')return;
        show(info);
      });
    }
  }
  for(const [file,group] of sets){
    loader.load('items/'+file+'.glb',g=>{
      for(const info of group){
        const {p,node,name}=info,model=g.scene.getObjectByName(node);
        if(!model)continue;
        if(p.d){scene.remove(p.d.S);p.d=null;}
        p.gm=p.model=model;p.nm=name;p.sr=0;
        p.ob.dataset.model=node;
      }
      for(const key of new Set(group.map(i=>i.key)))enable(key);
    },undefined,()=>console.warn('3D 소품을 불러오지 못했습니다.',file));
  }
}
