// A regular link and portrait stay usable even if WebGL or the models fail.
const guide=document.querySelector('.guide canvas#guide');
if(guide)mount(guide).catch(error=>console.warn('섬 미리보기 대신 프로필을 표시합니다.',error));

async function mount(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)return;
  const [T,{GLTFLoader},{MeshoptDecoder}]=await Promise.all([
    import('three'),import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js')
  ]);
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const file=name=>loader.loadAsync(new URL('../home/char/'+name+'.glb',import.meta.url).href);
  const [{scene:hero,animations},{scene:land}]=await Promise.all([file('hero'),file('land')]);
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const camera=new T.OrthographicCamera(-2,2,2,-2,.1,16);
  const scene=new T.Scene(),pivot=new T.Group(),island=new T.Group();
  scene.add(pivot);pivot.add(island);
  island.position.y=-.70;
  island.add(hero,land);
  camera.position.set(0,2.04,8);
  camera.lookAt(0,.70,0);
  hero.scale.setScalar(.89);
  hero.position.set(0,.018,.09);
  hero.traverse(o=>{
    if(/^strap[LR]$/.test(o.name))o.visible=false;
    if(o.isSkinnedMesh)o.frustumCulled=false;
  });
  land.scale.set(1.19,.84,1.19);
  // A broad studio reflection keeps the enamel and headphones readable
  // at thumbnail scale. Three filters the small panorama once.
  const studio=document.createElement('canvas');
  studio.width=256;studio.height=128;
  const ctx=studio.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,128);
  sky.addColorStop(0,'#e7edff');sky.addColorStop(.52,'#6c849b');sky.addColorStop(1,'#342242');
  ctx.fillStyle=sky;ctx.fillRect(0,0,256,128);
  ctx.fillStyle='#fff';ctx.fillRect(25,25,35,28);ctx.fillRect(149,13,72,22);ctx.fillRect(122,42,9,34);
  const env=new T.CanvasTexture(studio);
  env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;
  scene.environment=env;
  scene.add(new T.HemisphereLight(0xfffaff,0x786394,1.08));
  function light(color,intensity,x,y,z){
    const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
  }
  light(0xffeedc,2.03,-3,5,5);
  light(0xc6ddff,.76,4,1,4);
  light(0xa8ffea,3.8,2,3,-4);

  const shade=document.createElement('canvas');
  shade.width=shade.height=64;
  const pen=shade.getContext('2d'),fade=pen.createRadialGradient(32,32,1,32,32,32);
  fade.addColorStop(0,'#102532c9');fade.addColorStop(.45,'#10253280');fade.addColorStop(1,'#10253200');
  pen.fillStyle=fade;pen.fillRect(0,0,64,64);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.6,1.15),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(.06,.008,.07);island.add(shadow);

  // Two glints pick up the compass and island colours outside the silhouette.
  const shape=new T.Shape();
  shape.moveTo(0,1);shape.quadraticCurveTo(.04,.1,.73,0);
  shape.quadraticCurveTo(.04,-.1,0,-1);shape.quadraticCurveTo(-.04,-.1,-.73,0);
  shape.quadraticCurveTo(-.04,.1,0,1);
  const star=new T.ShapeGeometry(shape);
  const glints=[[-1.09,1.74,0xffdf80],[1.01,2.03,0xbafaa4]].map(([x,y,color])=>{
    const m=new T.Mesh(star,new T.MeshBasicMaterial({color}));m.position.set(x,y,-.12);scene.add(m);return m;
  });

  // Blender exports every bone in each action. Replace only the arm tracks
  // in idle so the default pose keeps its breathing and blinking.
  const get=name=>T.AnimationClip.findByName(animations,name);
  const rest=get('idle').clone();
  for(const side of ['L','R']){
    const arm=new RegExp('^(upperarm|forearm|hand)_'+side+'\\.');
    rest.tracks=rest.tracks.filter(t=>!arm.test(t.name)).concat(get('arm'+side+'_rest').tracks.filter(t=>arm.test(t.name)));
  }
  const mixer=new T.AnimationMixer(hero),idle=mixer.clipAction(rest).play();
  const salute=mixer.clipAction(get('salute')).setLoop(T.LoopOnce,1);
  salute.clampWhenFinished=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const still=()=>root.dataset.motion==='off'||(reduced.matches&&root.dataset.motion!=='on');
  const target=new T.Vector2(),tilt=new T.Vector2();
  let blocked=!!document.querySelector('dialog[open]');
  let inside=false,frame=0,last=0,time=0,angle=0,drag=null,suppress=false;
  const active=()=>inside&&!blocked&&canvas.isConnected&&!document.hidden&&!gl.isContextLost();
  function request(){
    if(!frame&&active())frame=requestAnimationFrame(draw);
  }
  function refresh(){
    if(frame)cancelAnimationFrame(frame);
    frame=last=0;
    if(still()||!active())target.set(0,0);
    if(still()){
      salute.stop();idle.reset().play().setEffectiveWeight(1);
      time=0;tilt.set(0,0);
    }
    request();
  }
  function greet(){
    if(!still()&&!drag&&!salute.isRunning())salute.reset().play();
    request();
  }
  function draw(now){
    frame=0;
    if(!active())return;
    const frozen=still();
    if(!frozen&&!drag&&last&&now-last<31){request();return;}
    const dt=frozen||!last?0:Math.min(.06,(now-last)/1000);
    last=now;time+=dt;
    if(!drag&&!frozen){
      angle*=Math.exp(-dt*3.5);
      if(Math.abs(angle)<.001)angle=0;
    }
    const blend=salute.isRunning()?T.MathUtils.clamp(Math.min(salute.time,get('salute').duration-salute.time)*5,0,1):0;
    idle.setEffectiveWeight(1-blend);salute.setEffectiveWeight(blend);mixer.update(dt);
    hero.rotation.y=-.28+.06*Math.sin(time*.92)+.22*blend;
    island.rotation.y=angle+.052*Math.sin(time*.8);
    // Keep the drag axis local to the island. The whole diorama leans
    // about its centre while the two background glints stay in place.
    tilt.lerp(target,1-Math.exp(-dt*6));
    pivot.rotation.set(.09*tilt.y,.10*tilt.x,-.08*tilt.x,'ZXY');
    pivot.position.set(.053*tilt.x,.70+.033*Math.sin(time*1.7)-.034*tilt.y,0);
    glints.forEach((s,i)=>s.scale.setScalar(.117-.025*i+.025*Math.sin(time*2.4+i*3)));
    renderer.render(scene,camera);
    canvas.classList.add('ready');
    if(!frozen)request();
  }
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setPixelRatio(Math.min(2.5,Math.max(1.75,devicePixelRatio||1)));
    renderer.setSize(width,height,false);
    const aspect=width/height,half=Math.max(1.88,1.68/aspect);
    camera.left=-half*aspect;camera.right=half*aspect;camera.bottom=-half;camera.top=half;
    camera.updateProjectionMatrix();request();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;refresh();}).observe(canvas);
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-motion']});
  new MutationObserver(()=>{
    blocked=!!document.querySelector('dialog[open]');
    refresh();
  }).observe(document.body,{subtree:true,attributeFilter:['open']});
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  canvas.addEventListener('webglcontextlost',()=>{canvas.classList.remove('ready');refresh();});
  canvas.addEventListener('webglcontextrestored',resize);

  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!active()||still()||drag)return;
    target.set(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1).clampScalar(-1,1);
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)target.set(0,0);});
  canvas.addEventListener('dragstart',e=>e.preventDefault());
  canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')greet();});
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    target.set(0,0);
    suppress=false;
    drag={id:e.pointerId,x:e.clientX,start:angle};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    if(!suppress&&Math.abs(dx)<6)return;
    suppress=true;
    angle=drag.start+dx*4.5/canvas.clientWidth;
    request();
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;angle=Math.atan2(Math.sin(angle),Math.cos(angle));
    request();
  });
  canvas.addEventListener('click',e=>{
    if(suppress&&e.detail){e.preventDefault();e.stopPropagation();}
    suppress=false;
  });
  resize();
}
