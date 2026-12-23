import * as T from 'three';

// Window, overhead softbox and strip lights reflected in the enamel and metal.
// Bake once per WebGL context, with no external environment-map download.
export function studioLight(renderer,scene){
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;
  const set=new T.Scene();
  set.background=new T.Color(.11,.13,.2);
  const plane=new T.PlaneGeometry();
  function panel(x,y,z,w,h,color,strength){
    const material=new T.MeshBasicMaterial({color,side:T.DoubleSide});
    material.color.multiplyScalar(strength);
    const mesh=new T.Mesh(plane,material);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);
    mesh.lookAt(0,0,0);set.add(mesh);
  }
  panel(-4,3,3,3.8,5.6,0xfff2e7,6);
  panel(1,5,-1,5.5,2.8,0xeeefff,3.5);
  panel(4,.6,2,1.1,5,0xc4d9ff,4);
  panel(2,1,-4,2,6,0xe2f5ff,6);
  panel(-.5,-3,3,5,1,0xffe6cc,1.15);
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(set,.035,.1,30).texture;
  pmrem.dispose();plane.dispose();
  set.children.forEach(mesh=>mesh.material.dispose());
}
