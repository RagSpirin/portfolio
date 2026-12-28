// Each project already has a Blender kit in the document. Keep the authored
// transforms of its p* parts, so the same model assembles on the work screen.
const kits={
  cc:['cc','서커스 천막',.22,-.32],
  pin:['pinball','핀볼판',.10,-.25],
  axe:['axe','서리 도끼',.09,-.23],
  go:['golem','돌 골렘',.11,-.29],
  qa:['qa','QA 근무 기록',.14,-.28],
  co:['council','행사 무대',.21,-.28]
};

export function createShowpiece(refresh){
  const button=document.getElementById('showpiece');
  const bay=button.querySelector('.miniature');
  const room=document.getElementById('model-room');
  const stand=room.querySelector('.model-stage');
  const canvas=button.querySelector('canvas');
  const models=new Map();
  const title=room.querySelector('h2');
  const project=room.querySelector('.model-project');
  const close=room.querySelector('.model-close');
  const reset=room.querySelector('.model-reset');
  const coarse=matchMedia('(pointer:coarse)');
  let setup,scene,camera,renderer,keyLight,accent,model,active,serial=0;
  let width=0,height=0,yaw=0,pitch=0,grip,auto=true,hover=0,focus=0;
  let shownAt=null,ratio=1;

  async function prepare(){
    const [T,{GLTFLoader},{MeshoptDecoder},{RoomEnvironment}]=await Promise.all([
      import('three'),import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),import('three/addons/environments/RoomEnvironment.js')
    ]);
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)throw Error('WebGL 2');
    renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.91;
    scene=new T.Scene();
    camera=new T.PerspectiveCamera(27,1,.1,36);
    camera.position.z=6.1;
    const studio=new RoomEnvironment(),env=new T.PMREMGenerator(renderer);
    try{scene.environment=env.fromScene(studio,.03).texture;}
    finally{studio.dispose();env.dispose();}
    keyLight=new T.DirectionalLight(0xffeedc,1.65);
    accent=new T.DirectionalLight(0xb4dcff,3.3);
    keyLight.position.set(-4,6,6);
    accent.position.set(3,4,-3);
    scene.add(keyLight,accent,new T.HemisphereLight(0xfffaff,0x8d84bd,1.12));
    return async id=>{
      const url=new URL('../sub/kits/'+kits[id][0]+'.glb',import.meta.url);
      const file=await loader.loadAsync(url.href);
      const group=new T.Group();
      for(const part of file.scene.children.slice()){
        if(!/^p\d+$/.test(part.name))continue;
        if(id==='axe'&&Number(part.name.slice(1))>=13)continue;
        group.add(part);
      }
      dressKit(T,id,group);
      const box=new T.Box3().setFromObject(group,true);
      if(box.isEmpty())throw Error('Empty model');
      const size=box.getSize(new T.Vector3());
      group.position.sub(box.getCenter(new T.Vector3()));
      const pivot=new T.Group();
      pivot.add(group);
      // The maximum projected width may vary while turning.
      pivot.userData.factor=1.99/Math.max(size.y,size.x,size.z);
      return pivot;
    };
  }

  function face(){
    if(!active)return;
    pitch=kits[active][2];
    yaw=kits[active][3];
    auto=true;
    refresh();
  }
  async function choose(id){
    if(!kits[id])return;
    const ticket=++serial;
    active=id;
    button.classList.remove('ready','no-model');
    button.disabled=true;
    focus=hover=0;
    if(model){scene.remove(model);model=null;}
    try{
      const build=await (setup??=prepare());
      if(ticket!==serial)return;
      if(!models.has(id))models.set(id,build(id));
      const group=await models.get(id);
      if(ticket!==serial)return;
      model=group;
      scene.add(model);
      shownAt=null;
      title.textContent=kits[id][1];
      project.textContent=document.querySelector('#feature h1').textContent;
      button.setAttribute('aria-label',kits[id][1]+' 3D 모형 확대');
      button.title=kits[id][1]+' 크게 보기';
      button.disabled=false;
      button.classList.add('ready');
      face();
    }catch(error){
      models.delete(id);
      if(ticket===serial){
        button.classList.remove('ready');
        button.classList.add('no-model');
        console.warn('작품 모형을 불러오지 못했습니다.',error);
      }
    }
  }

  function draw(frame,dt,paused){
    if(!model||!renderer)return;
    const full=room.open;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,full?1.65:2,850/Math.max(w,h));
    if(w!==width||h!==height||ratio!==dpr){
      width=w;height=h;ratio=dpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.position.z=6.1/Math.min(1,camera.aspect);
      camera.updateProjectionMatrix();
    }
    const t=frame.time;
    shownAt??=t;
    const entering=paused||full?0:Math.exp(-6.7*(t-shownAt));
    focus=paused?0:focus+(hover-focus)*(1-Math.exp(-dt*7));
    const idle=paused||!auto?0:1;
    const lookX=full?0:frame.pointer[0]-.5;
    const lookY=full?0:frame.pointer[1]-.5;
    model.rotation.set(
      pitch+idle*(.06*Math.sin(t*.88)+lookY*.29),
      yaw+idle*((full ? .42 : .27)*Math.sin(t*.75)+lookX*.45+focus*.30)-entering*.92,
      idle*.052*Math.cos(t*.69)-entering*.10,'YXZ');
    model.position.y=idle*(.097*Math.sin(t*1.68)+focus*.1)-entering*.24;
    model.scale.setScalar(model.userData.factor*(1+focus*.105-entering*.31));
    keyLight.position.x=-3.6+1.8*Math.sin(t*.71);
    accent.color.setRGB(.42+.36*frame.cold[0],.55+.38*frame.cold[1],1);
    renderer.render(scene,camera);
  }
  function open(){
    if(!model||room.open)return;
    grip=null;
    focus=hover=0;
    stand.append(canvas);
    canvas.tabIndex=0;
    room.style.setProperty('--glow',getComputedStyle(document.getElementById('work')).getPropertyValue('--glow'));
    room.showModal();
    canvas.focus({preventScroll:true});
    refresh();
  }
  button.addEventListener('click',open);
  button.addEventListener('pointerenter',()=>{if(!coarse.matches)hover=1;});
  button.addEventListener('pointerleave',()=>{hover=0;});
  button.addEventListener('focus',()=>{hover=1;});
  button.addEventListener('blur',()=>{hover=0;});
  close.onclick=()=>room.close();
  reset.onclick=face;
  room.addEventListener('click',e=>{
    if(e.target===room)room.close();
  });
  room.addEventListener('close',()=>{
    if(room.open)return;
    grip=null;
    canvas.removeAttribute('tabindex');
    bay.append(canvas);
    face();
    button.focus({preventScroll:true});
  });
  function turn(dx,dy){
    yaw+=dx;
    pitch=Math.min(1.4,Math.max(-1.4,pitch+dy));
    auto=false;
    refresh();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!room.open||e.button!==0||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({preventScroll:true});
    grip={id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.classList.add('rotating');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!grip||e.pointerId!==grip.id)return;
    turn((e.clientX-grip.x)*.014,(e.clientY-grip.y)*.012);
    grip.x=e.clientX;grip.y=e.clientY;
  });
  canvas.addEventListener('lostpointercapture',()=>{
    grip=null;
    canvas.classList.remove('rotating');
  });
  room.addEventListener('keydown',e=>{
    const delta={ArrowLeft:[-.23,0],ArrowRight:[.23,0],ArrowUp:[0,-.17],ArrowDown:[0,.17]}[e.key];
    if(!delta||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    turn(...delta);
  });
  new ResizeObserver(refresh).observe(canvas);
  canvas.addEventListener('webglcontextrestored',refresh);
  return {choose,draw,get open(){return room.open;}};
}

// Small details for the reusable dioramas. Coordinates use the kit's native
// units. Draw lettering on the actual signs so it follows the viewing angle.
function dressKit(T,id,group){
  const piece=key=>group.getObjectByName(key);
  function surface(w,h,x,y,z,paint){
    const texture=document.createElement('canvas');
    texture.width=512;
    texture.height=Math.round(512*h/w);
    const ctx=texture.getContext('2d');
    paint(ctx,texture.width,texture.height);
    const map=new T.CanvasTexture(texture);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    panel.position.set(x,y,z);
    group.add(panel);
    return panel;
  }
  function sign(label,w,h,x,y,z,fg,bg){
    surface(w,h,x,y,z,(c,W,H)=>{
      if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H);}
      c.textBaseline='middle';
      c.textAlign='center';
      c.fillStyle=fg;
      c.font='900 '+Math.round(H*.78)+'px Pretendard, Arial, sans-serif';
      c.fillText(label,W/2,H*.54,W*.92);
    });
  }
  if(id==='cc'){
    const roof=piece('p2');
    const fabric=new T.MeshStandardMaterial({color:0xffe6b2,roughness:.66,side:T.DoubleSide});
    // Widen the thin cream roof ribs into alternating panels.
    for(const child of roof.children)if(child.material?.name==='cream')child.visible=false;
    for(let i=0;i<8;i++){
      const cone=new T.CylinderGeometry(.08,2.36,1.365,7,1,true,i*Math.PI/4-.19,.38);
      const stripe=new T.Mesh(cone,fabric);
      stripe.position.set(0,1.614,-.2);
      roof.add(stripe);
    }
    const exit=piece('p6').children.find(item=>item.material.name==='exit');
    exit.material.emissive.setHex(0x613112);
    exit.material.color.setHex(0x852739);
    const floor=surface(3.12,3.12,0,-1.81,0,(c,w,h)=>{
      const g=c.createRadialGradient(256,253,0,256,256,256);
      g.addColorStop(0,'#ffcd76');g.addColorStop(.75,'#ec9443');g.addColorStop(1,'#7d3622');
      c.fillStyle=g;c.beginPath();c.arc(256,256,254,0,Math.PI*2);c.fill();
      c.strokeStyle='#ffdb9a';c.lineWidth=5;
      c.beginPath();c.arc(256,256,228,0,Math.PI*2);c.stroke();
      for(let i=0;i<12;i++){
        c.translate(w/2,h/2);c.rotate(Math.PI/6);c.translate(-w/2,-h/2);
        c.fillStyle='#ffe5a866';c.beginPath();c.moveTo(256,256);c.lineTo(231,34);c.lineTo(281,34);c.fill();
      }
    });
    floor.rotation.x=-Math.PI/2;
    floor.material.polygonOffset=true;
    floor.material.polygonOffsetFactor=-2;
    floor.material.polygonOffsetUnits=-2;
    piece('p8').traverse(o=>{
      if(o.material?.name==='light')o.material.emissive.setHex(0xffb440);
    });
  }
  if(id==='pin'){
    sign('DOLL EYE',2.15,.59,0,3.05,.04,'#87fff9','#0c2b40');
    const brass=new T.MeshStandardMaterial({color:0xffbd54,metalness:.65,roughness:.26});
    const stud=new T.SphereGeometry(.055,10,6);
    for(let i=0;i<2;i++)for(let j=0;j<7;j++){
      const pin=new T.Mesh(stud,brass);
      pin.position.set((i?1:-1)*1.58,1.96-j*.5,.11);
      group.add(pin);
    }
  }
  if(id==='qa'){
    sign('QA LOG',1.45,.38,-1.03,1.07,.29,'#19304a');
    const binding=new T.MeshStandardMaterial({color:0x344465,metalness:.55,roughness:.45});
    const hoop=new T.TorusGeometry(.163,.028,6,16);
    for(let i=0;i<8;i++){
      const ring=new T.Mesh(hoop,binding);
      ring.position.set(0,1.08-i*.31,.23);
      ring.rotation.x=Math.PI*.5;
      group.add(ring);
    }
    // Align the nib with the angled pencil in the source kit.
    const nib=piece('p4').children.find(c=>c.material.name==='gold');
    nib.geometry=new T.ConeGeometry(.071,.18,14);
    nib.position.set(-.698,-1.311,.45);
    nib.rotation.z=1.21;
    const glass=piece('p5').children.find(c=>c.material.name==='lens');
    glass.material.transparent=true;glass.material.opacity=.32;
    glass.material.depthWrite=false;
  }
  if(id==='co'){
    const banner=piece('p4');
    for(const part of banner.children){
      if(part.material.name==='cream')part.visible=false;
      if(part.material.name==='steel'){
        part.scale.y*=1.25;
        part.position.y+=.375;
      }else part.position.y+=.75;
    }
    piece('p2').position.y-=.14;
    sign('새내기 배움터',2.83,.57,0,1.29,-.96,'#fffbee');
    sign('ERICA',.86,.33,0,-.9,.895,'#302651');
  }
}
