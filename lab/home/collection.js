import * as T from 'three';
import {studioLight} from './studio.js';
import {finishCloseup} from './patina.js';

// Each model is bound to the original card, not its current screen position.
const collections={
  skills:['tokens','주요 역량',['길을 밝히는 등불','협동 게임패드','테스트 피드백','팀 깃발','빛의 프리즘']],
  career:['tokens','경력과 경험',['탐험가의 배낭','QA 손노트와 연필','학사모와 졸업장','군번줄']],
  play:['culture','플레이 기록',['초록빛 루피','붉은 도트 하트','리바이어던 도끼와 오메가','20면체 주사위','황무지의 볼트 금고문','파워스타와 스타구슬']],
  film:['culture','영화와 시리즈',['데스 스타','Br과 Ba','콘티넨탈 금화','거꾸로 선 자유의 여신상','철왕좌','트로이 목마']],
  read:['reading','독서 노트',['맞물리는 블록','아케이드 게임기','디지털 생명체','범고래와 달','아이디어 수첩','주의와 기억','판단의 저울','밧줄과 닻']]
};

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

  const viewer=document.createElement('div');
  viewer.className='object-view';
  viewer.innerHTML=`
    <div class="object-stage">
      <canvas tabindex="0" aria-label="소품 회전. 드래그하거나 방향키로 돌릴 수 있습니다."></canvas>
      <button type="button" aria-label="이전 소품">‹</button><button type="button" aria-label="다음 소품">›</button>
    </div>
    <div class="object-tools"><span>드래그해서 돌려보세요</span><button type="button">정면</button></div>
    <div class="object-copy" aria-live="polite"><small></small><h2 id="object-title"></h2><p></p></div>
    <footer><button type="button">관련 기록 보기</button></footer>`;

  const find=q=>viewer.querySelector(q),canvas=find('canvas');
  const [prev,next,reset,visit]=viewer.querySelectorAll('button');
  let renderer,room,camera,subject,active,grip,yaw=0,pitch=0,requested=0;
  const render=()=>{
    requested=0;
    if(!viewer.isConnected||!subject)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    if(canvas.width!==2*width||canvas.height!==2*height)renderer.setSize(width,height,false);
    const aspect=width/height,d=T.MathUtils.clamp(width/Math.max(1,width-96),1.24,1.58);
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
    // Supersample this small, on-demand canvas even on 1x displays.
    renderer.setPixelRatio(2);
    camera=new T.OrthographicCamera(-1,1,1,-1,.1,18);camera.position.z=6;
    room=new T.Scene();
    studioLight(renderer,room);
    renderer.toneMappingExposure=1.03;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    const sun=new T.DirectionalLight(0xffefe0,2.75),edge=new T.DirectionalLight(0x9bcaff,3.15);
    sun.position.set(-6,7,4);edge.position.set(5,1,-4);
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{near:6,far:15,left:-1.65,right:1.65,top:1.65,bottom:-1.65});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.normalBias=.008;
    sun.shadow.bias=-.0003;
    room.add(new T.HemisphereLight(0xeef4ff,0x71577c,.4),sun,edge);
    new ResizeObserver(draw).observe(canvas);
  };
  let place;
  function show(info,cycleOnly=false){
    const {p,section,key,name}=info;
    if(!p.model)return;
    prepare();active=info;
    const row=inventory.filter(it=>it.key===key);
    const title=p.host.querySelector('.bio-body strong,h3')?.textContent||p.host.getAttribute('aria-label')||section;
    const caption=p.host.dataset.take||p.host.querySelector('.bio-body span')?.textContent||
      ['벽 사이에 틈을 내고 빛을 비춰 다음 발판을 알려 줍니다.','한 사람이 공중에서 봉을 잡는 동안 동료는 지상에서 착지를 준비합니다.','여섯 번 모두 실패한 외줄에 연습 구간을 넣었습니다.','공연과 탈출로에서 같은 조작이 같은 결과를 내도록 규칙을 모았습니다.','좁은 공장을 지나 새벽 하늘이 보이는 장면을 설계했습니다.'][key==='skills'?p.card:-1]||'';
    find('small').textContent=name+', '+(row.indexOf(info)+1)+' / '+row.length;
    find('h2').textContent=title.replace(/↗/g,'').trim();
    find('p').textContent=caption;
    visit.textContent=key==='career'?'이력 보기 →':key==='skills'?'기획 사례 보기 →':'기록 보기 →';
    if(subject)room.remove(subject);
    subject=new T.Group();const mesh=p.model.clone(true);
    mesh.traverse(finishCloseup);
    const box=new T.Box3().setFromObject(mesh),sz=box.getSize(new T.Vector3());
    mesh.position.sub(box.getCenter(new T.Vector3()));subject.add(mesh);
    subject.scale.setScalar(2/Math.max(sz.x,sz.y,sz.z,.01));room.add(subject);
    if(!cycleOnly) {
      // 선반의 소품 보기는 소품 줄 바로 아래에서 연다(전에는 선반 맨 아래라 400px 넘게 떨어져 열림).
      const shelfHost=()=>{
        const shelf=p.host.closest('.shelf'),row=p.ob.closest('.obr')||p.ob;
        let h=shelf.querySelector('.model-host');
        if(!h){h=document.createElement('div');h.className='record-host model-host';row.after(h);}
        return h;
      };
      const host=key==='career'?p.host.querySelector('.bio'):shelfHost();
      if(key==='film'||key==='read'){
        for(const other of document.querySelectorAll('#media .record-host')){
          if(other!==host)window.folioRead.reset(other);
        }
      }
      if(viewer.isConnected && place!==host)window.folioRead.reset(place);
      place=host;
      window.folioRead(section+', 소품 회전',[viewer],'model-page',p.ob,host);
    }
    const front=['play1','play3'].includes(info.node);
    pitch=front?0:.1;yaw=front?0:-.18;
    if(info.node==='play3')pitch=-.06;
    draw();
  }
  function cycle(step){
    const group=inventory.filter(i=>i.key===active.key&&i.p.model);
    show(group[(group.indexOf(active)+step+group.length)%group.length],true);
  }
  prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1);

  reset.onclick=()=>{pitch=yaw=0;draw();};
  visit.onclick=()=>{
    const {p,key}=active;
    window.folioRead.reset(place);
    if(key!=='career')p.host.click();
    p.host.scrollIntoView({block:'center',behavior:'instant'});
    const target=key==='career'?p.host.querySelector('.bio-link'):p.host;
    target?.focus({preventScroll:true});
    if(key==='career')target?.click();
    // Open the full text directly, even when it falls below two rows of covers.
    p.host.closest('.shelf')?.querySelector('.open-meta')?.click();
  };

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
    for(const info of group){
      const {p,name}=info;
      p.ob.title=key==='skills'?name+', 기획 사례 선택':name+', 크게 보기';
      p.ob.classList.add('model-ready');
      // On skills the entire card is already a single interactive control.
      if(key==='skills')continue;
      p.ob.removeAttribute('aria-hidden');
      p.ob.setAttribute('role','button');
      p.ob.setAttribute('aria-expanded','false');
      p.ob.setAttribute('aria-label',p.ob.title);
      p.ob.tabIndex=0;
      p.ob.addEventListener('keydown',e=>{
        if(e.key!=='Enter'&&e.key!==' ')return;
        e.preventDefault();e.stopPropagation();
        if(!e.repeat)p.ob.click();
      });
      p.ob.addEventListener('click',e=>{
        e.stopPropagation();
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
