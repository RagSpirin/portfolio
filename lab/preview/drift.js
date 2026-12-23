// A single transparent canvas, with a small viewport per console. The centre
// stays clear even at the widest tilt and the narrowest desktop breakpoint.
const drift=document.getElementById('drift');
const work=document.getElementById('work');
const deck=work?.querySelector('.deck'),profile=document.querySelector('#profile #projects');
if(drift&&deck&&profile)startDrift(drift);

function startDrift(canvas){
  const root=document.documentElement;
  const mobile=matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)');
  const desktop=matchMedia('(min-width: 1100px)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>root.dataset.motion==='off'||(reduced.matches&&root.dataset.motion!=='on');
  const lite=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  let blocked=!!document.querySelector('dialog[open]');
  let inView=false,loading=false,stage,frame=0,last=0,time=0;
  let width=0,height=0,left=0,right=0,home=false,portrait=false,top=0,band=0;
  const allowed=()=>inView&&!blocked&&!document.hidden&&height>=220&&
    (portrait?band>=166&&left>=29:!mobile.matches&&(!home||desktop.matches)&&Math.min(left,right)>=40);

  function measure(){
    home=root.dataset.zone==='work';
    const bounds=canvas.getBoundingClientRect();
    const box=(home?deck:profile).getBoundingClientRect();
    width=Math.floor(bounds.width);height=Math.floor(bounds.height);
    const limit=home?width*.055:width;
    left=Math.floor(Math.min(limit,box.left-bounds.left-6));
    right=Math.floor(Math.min(limit,bounds.right-box.right-6));
    portrait=mobile.matches&&home;
    if(portrait){
      const media=work.querySelector('.screen').getBoundingClientRect();
      top=media.top;
      band=media.height;
      // A landscape phone uses the side-by-side layout, so the left edge of
      // the movie may be in the middle of the page. Only use real gutters.
      left=right=Math.min(left,right,media.left-bounds.left-2,bounds.right-media.right-2);
    }
    if(!allowed())stage?.clear();
    update();
  }
  function update(){
    cancelAnimationFrame(frame);frame=last=0;
    if(!allowed())return;
    if(!stage){
      if(loading)return;
      loading=true;
      build(canvas,lite).then(result=>{stage=result;update();})
        .catch(error=>console.warn('게임기 배경을 불러오지 못했습니다.',error));
      return;
    }
    if(!stage.lost())frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!allowed()||stage.lost())return;
    const fixed=still();
    if(!fixed&&last&&now-last<(lite?62:32)){frame=requestAnimationFrame(draw);return;}
    if(last&&!fixed)time+=.22*Math.min(.09,(now-last)/1000);
    last=now;
    stage.render(width,height,left,right,time,home,work.dataset.selected,portrait,top,band);
    if(!fixed)frame=requestAnimationFrame(draw);
  }
  const resize=new ResizeObserver(measure);
  for(const element of [canvas,deck,profile,work.querySelector('.screen'),work.querySelector(".works")])resize.observe(element);
  document.addEventListener('scroll',()=>{if(portrait)measure();},{passive:true});
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();}).observe(canvas);
  new MutationObserver(measure).observe(root,{attributeFilter:['data-zone','data-motion']});
  new MutationObserver(update).observe(work,{attributeFilter:['data-selected']});
  new MutationObserver(()=>{
    blocked=!!document.querySelector('dialog[open]');
    update();
  }).observe(document.body,{subtree:true,attributeFilter:['open']});
  mobile.addEventListener('change',measure);
  desktop.addEventListener('change',measure);
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  canvas.addEventListener('webglcontextrestored',measure);
  measure();
}

async function build(canvas,lite){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:!lite,powerPreference:'low-power'});
  if(!gl)throw new Error('WebGL 2');
  const [T,{GLTFLoader}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js')]);
  const url=new URL('../home/items/consoles.glb',import.meta.url);
  const {scene:objects}=await new GLTFLoader().loadAsync(url.href);
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:!lite});
  renderer.autoClear=false;
  const camera=new T.PerspectiveCamera(30,1,.1,8);
  const scene=new T.Scene();
  const key=new T.DirectionalLight(0xfff3de,2.15),rim=new T.DirectionalLight(0xa3ffeb,3.25);
  key.position.set(-3,5,5);rim.position.set(4,3,-3);
  scene.add(key,rim,new T.HemisphereLight(0xedfbff,0x817397,1.45));

  // A radius of .5 fits the 30° lens at a camera distance of 1.94 or more.
  // Keep all geometry and materials shared across route changes.
  const models={};
  for(const id of [0,1,3,4,7,9,10,11]){
    const model=objects.getObjectByName('c'+id);
    const bounds=new T.Box3().setFromObject(model).getBoundingSphere(new T.Sphere());
    model.scale.setScalar(.5/bounds.radius);
    model.traverse(o=>{
      if(!o.isMesh)return;
      o.material.side=T.FrontSide;
      if(o.material.name==='Display')o.material.emissive.setHex(0x0a2430);
    });
    model.visible=false;scene.add(model);models[id]=model;
  }
  const sets={
    cc:[0,11,7],pin:[7,0,1],axe:[11,9,0],go:[4,10,11],qa:[3,11,0],co:[10,4,7]
  };
  let w=0,h=0;
  function clear(){
    renderer.setScissorTest(false);renderer.clear();
  }
  function render(width,height,left,right,time,home,selected,portrait,start,band){
    if(width!==w||height!==h){
      w=width;h=height;
      const budget=lite?1200000:2100000;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,lite?1:1.35,Math.sqrt(budget/(w*h))));
      renderer.setSize(w,h,false);
    }
    clear();renderer.setScissorTest(true);
    function float(id,side,y,size,roll,phase){
      const span=side?right:left;
      const unit=Math.min(span-4,home?h*.15:h*.26,155);
      const edge=Math.floor(unit*size);
      const a=phase+time*(.54+.07*size);
      const x=Math.round((span-edge)*(.5+.24*Math.sin(a*.73)));
      const wave=.78*Math.sin(a)+.22*Math.sin(1.8*a);
      const top=Math.round(y*h+wave*(home ? .034*h : unit*.10)-edge/2);
      const px=side?w-edge-x:x,py=h-top-edge;
      renderer.setViewport(px,py,edge,edge);
      renderer.setScissor(px,py,edge,edge);
      camera.position.z=home?2.08+.09*Math.cos(a*.8)+(1-size)*.56:1.97;
      const model=models[id];
      const pitch=id===7 ? .58 : id===10 ? .23 : .14;
      model.rotation.set(pitch+.13*Math.cos(a), (side?-.31:.31)+.32*Math.sin(a*.8),
        roll+.16*Math.sin(a*.68),'ZXY');
      model.visible=true;
      renderer.render(scene,camera);
      model.visible=false;
    }
    if(home){
      const [first,second,third]=sets[selected]||sets.cc;
      if(portrait){
        float(first,0,(start+.26*band)/h,.94,.32,.5);
        float(second,1,(start+.59*band)/h,.92,-.28,3.72);
        return;
      }
      float(first,0,.53,.96,.28,.4);
      float(second,1,.31,.98,-.32,2.6);
      if(!lite&&h>=580)float(third,1,.625,.75,.24,4.3);
    }else{
      float(0,0,.24,.94,.27,.4);float(7,0,.76,.82,-.22,3.1);
      float(11,1,.30,.94,-.34,2.1);float(10,1,.80,.81,.32,5.2);
    }
  }
  return {render,clear,lost:()=>gl.isContextLost()};
}
