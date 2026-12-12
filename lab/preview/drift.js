// Four collectibles from the main island. Draw only into two narrow, clipped
// strips of the viewport, even while the viewport or type size changes.
const drift=document.getElementById('drift');
const content=document.querySelector('.theatre .wrap');
if(drift&&content)startDrift(drift,content);

function startDrift(canvas,wrap){
  const root=document.documentElement;
  const small=matchMedia('(max-width: 760px)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>root.dataset.motion==='off'||(reduced.matches&&root.dataset.motion!=='on');
  let blocked=!!document.querySelector('dialog[open]');
  let inView=false,loading=false,stage,frame=0,last=0,time=0;
  let width=0,height=0,left=0,right=0;
  const allowed=()=>inView&&!blocked&&!document.hidden&&!small.matches&&Math.min(left,right)>=40&&height>=220;

  function measure(){
    const bounds=canvas.getBoundingClientRect(),box=wrap.getBoundingClientRect();
    width=Math.floor(bounds.width);height=Math.floor(bounds.height);
    left=Math.floor(box.left-bounds.left-6);
    right=Math.floor(bounds.right-box.right-6);
    stage?.clear();
    update();
  }
  function update(){
    cancelAnimationFrame(frame);frame=last=0;
    if(!allowed())return;
    if(!stage){
      if(loading)return;
      loading=true;
      build(canvas).then(result=>{stage=result;update();})
        .catch(error=>console.warn('게임기 배경을 불러오지 못했습니다.',error));
      return;
    }
    if(!stage.lost())frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!allowed()||stage.lost())return;
    const fixed=still();
    if(!fixed&&last&&now-last<40){frame=requestAnimationFrame(draw);return;}
    if(last&&!fixed)time+=Math.min(.08,(now-last)/1000);
    last=now;
    stage.render(width,height,left,right,time);
    if(!fixed)frame=requestAnimationFrame(draw);
  }
  const resize=new ResizeObserver(measure);
  resize.observe(canvas);resize.observe(wrap);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();}).observe(canvas);
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-motion']});
  new MutationObserver(()=>{
    blocked=!!document.querySelector('dialog[open]');
    update();
  }).observe(document.body,{subtree:true,attributeFilter:['open']});
  small.addEventListener('change',measure);
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  canvas.addEventListener('webglcontextrestored',measure);
  measure();
}

async function build(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)throw new Error('WebGL 2');
  const [T,{GLTFLoader}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js')]);
  const url=new URL('../home/items/consoles.glb',import.meta.url);
  const {scene:objects}=await new GLTFLoader().loadAsync(url.href);
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,1400);
  camera.position.z=700;
  const scene=new T.Scene();
  const key=new T.DirectionalLight(0xfff3de,2.15),rim=new T.DirectionalLight(0xa3ffeb,3.25);
  key.position.set(-3,5,5);rim.position.set(4,3,-3);
  scene.add(key,rim,new T.HemisphereLight(0xedfbff,0x817397,1.45));
  // Size each piece by its full turning envelope. The models are centred
  // at their origins, so every tilt fits inside this sphere.
  function piece(id,y,size,pitch,yaw,roll,phase){
    const model=objects.getObjectByName('c'+id);
    const bounds=new T.Box3().setFromObject(model).getBoundingSphere(new T.Sphere());
    model.traverse(o=>{
      if(!o.isMesh)return;
      o.material.side=T.FrontSide;
      if(o.material.name==='Display')o.material.emissive.setHex(0x0a2430);
    });
    scene.add(model);
    return {model,y,scale:size/(2*bounds.radius),pitch,yaw,roll,phase};
  }
  const pairs=[
    [piece(0,.24,.94,.11,.28,.27,.4),piece(7,.76,.82,.58,.36,-.22,3.1)],
    [piece(11,.30,.94,.20,-.36,-.34,2.1),piece(10,.80,.81,.21,-.3,.32,5.2)]
  ];
  let w=0,h=0;
  function clear(){
    renderer.setScissorTest(false);renderer.clear();
  }
  function render(width,height,left,right,time){
    if(width!==w||height!==h){
      w=width;h=height;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5,2304/w));
      renderer.setSize(w,h,false);
    }
    renderer.setScissorTest(true);
    for(let i=0;i<2;i++){
      const span=i?right:left,edge=i?w-span:0;
      const unit=Math.min(span-4,h*.26,155);
      renderer.setViewport(edge,0,span,h);
      renderer.setScissor(edge,0,span,h);
      camera.left=0;camera.right=span;camera.top=h;camera.bottom=0;camera.updateProjectionMatrix();
      for(const p of pairs[1-i])p.model.visible=false;
      for(const p of pairs[i]){
        const a=p.phase+time*.49;
        const x=span*.5+.026*unit*Math.sin(a);
        const o=p.model;o.visible=true;
        o.position.set(i?span-x:x,h*(1-p.y)+unit*.10*Math.sin(a*1.44),0);
        o.scale.setScalar(unit*p.scale);
        o.rotation.set(p.pitch+.09*Math.cos(a),p.yaw+.27*Math.sin(a*.86),p.roll+.12*Math.sin(a*.77),'ZXY');
      }
      renderer.render(scene,camera);
    }
  }
  return {render,clear,lost:()=>gl.isContextLost()};
}
