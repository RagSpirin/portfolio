// The 29 models share three files. Cache the in-flight load as well as the
// parsed scene so paging within a set never downloads or decodes it twice.
const sets=new Map();
const tokens=new Set(['lantern','pad','bubble','flag','prism','pack','scroll','cap','tags']);
function fileFor(node){
  if(tokens.has(node))return 'tokens';
  if(/^(play|film)[0-5]$/.test(node))return 'culture';
  if(/^read[0-7]$/.test(node))return 'reading';
  throw new Error('Unknown collectible: '+node);
}
async function loadSet(file){
  const [{GLTFLoader},decoder]=await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    file==='reading'?import('three/addons/libs/meshopt_decoder.module.js'):null
  ]);
  const loader=new GLTFLoader();
  if(decoder)loader.setMeshoptDecoder(decoder.MeshoptDecoder);
  const url=new URL('../home/items/'+file+'.glb',import.meta.url);
  const {scene}=await loader.loadAsync(url.href);
  return scene;
}
function getSet(file){
  if(!sets.has(file))sets.set(file,loadSet(file).catch(error=>{
    sets.delete(file);throw error;
  }));
  return sets.get(file);
}

export function createTurntable(canvas){
  let renderer,camera,room,subject,grip;
  let serial=0,frame=0,width=0,height=0,pitch=0,yaw=0;
  function prepare(T,RoomEnvironment){
    if(renderer)return;
    const view=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    view.setPixelRatio(Math.min(2,devicePixelRatio||1));
    camera=new T.OrthographicCamera(-1,1,1,-1,.1,18);
    camera.position.z=6;
    room=new T.Scene();
    const pm=new T.PMREMGenerator(view),studio=new RoomEnvironment();
    try{room.environment=pm.fromScene(studio,.04).texture;}
    finally{studio.dispose();pm.dispose();}
    const sun=new T.DirectionalLight(0xfff2df,1.85),edge=new T.DirectionalLight(0xb6ddff,2.5);
    sun.position.set(-4,6,7);edge.position.set(4,3,-5);
    room.add(new T.HemisphereLight(0xf5faff,0x615c86,1.42),sun,edge);
    renderer=view;
    new ResizeObserver(draw).observe(canvas);
  }
  function render(){
    frame=0;
    if(!subject)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setSize(w,h,false);
      const aspect=w/h;
      camera.left=-Math.max(1,aspect)*1.29;camera.right=-camera.left;
      camera.top=Math.max(1,1/aspect)*1.29;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
    }
    subject.rotation.set(pitch,yaw,0,'YXZ');
    renderer.render(room,camera);
  }
  function draw(){
    if(subject&&!frame)frame=requestAnimationFrame(render);
  }
  function hide(){
    serial++;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(grip&&canvas.hasPointerCapture(grip.id))canvas.releasePointerCapture(grip.id);
    grip=null;
    if(subject){
      room.remove(subject);subject=null;
      renderer.clear();
    }
  }
  async function show(node){
    hide();
    const ticket=serial;
    try{
      const file=fileFor(node);
      const [T,{RoomEnvironment},set]=await Promise.all([
        import('three'),import('three/addons/environments/RoomEnvironment.js'),getSet(file)
      ]);
      if(ticket!==serial)return false;
      const original=set.getObjectByName(node);
      if(!original)throw new Error('Missing collectible: '+node);
      prepare(T,RoomEnvironment);
      // The transform is private to this viewer. Geometry and materials stay shared.
      const mesh=original.clone(true);
      const box=new T.Box3().setFromObject(mesh),size=box.getSize(new T.Vector3());
      mesh.position.sub(box.getCenter(new T.Vector3()));
      subject=new T.Group();subject.add(mesh);
      subject.scale.setScalar(2/Math.max(size.x,size.y,size.z,.01));
      room.add(subject);
      pitch=node==='play1'?0:.17;yaw=node==='play1'?0:-.23;
      render();
      return true;
    }catch(error){
      if(ticket!==serial)return false;
      hide();throw error;
    }
  }
  function reset(){
    pitch=yaw=0;draw();
  }

  const limit=angle=>Math.max(-1.43,Math.min(1.43,angle));
  canvas.addEventListener('pointerdown',e=>{
    if(!subject||!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  });
  canvas.addEventListener('pointermove',e=>{
    if(grip?.id!==e.pointerId)return;
    yaw=grip.yaw+(e.clientX-grip.x)*.016;
    pitch=limit(grip.pitch+(e.clientY-grip.y)*.012);
    draw();
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(grip?.id===e.pointerId)grip=null;
  });
  canvas.addEventListener('keydown',e=>{
    if(!subject||e.metaKey||e.ctrlKey||e.altKey)return;
    switch(e.key){
      case 'ArrowLeft':yaw-=.24;break;
      case 'ArrowRight':yaw+=.24;break;
      case 'ArrowUp':pitch=limit(pitch-.2);break;
      case 'ArrowDown':pitch=limit(pitch+.2);break;
      case 'Home':reset();break;
      default:return;
    }
    e.preventDefault();e.stopPropagation();draw();
  });
  return {show,reset,hide};
}
