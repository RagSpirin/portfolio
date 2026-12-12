import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createTour} from './journey.js';
import {furnish,actor} from './island.js';

// The same camera, rig, and item models as the original home.
export function createWorld(scene, hero, anchor, texture) {
  const group = (parent,x=0,y=0,z=0) => {
    const g = new T.Group(); parent.add(g); g.position.set(x,y,z); return g;
  };
  const root = group(scene), land = group(root), sky = group(root,0,1.43,-.85);
  const tau = Math.PI*2, gold=0xffcf67, ice=0x7efffa;
  let seed=21;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const basic = color => new T.MeshBasicMaterial({color});
  const mesh = (parent,geo,mat,x,y,z) => {
    const m=new T.Mesh(geo,mat); m.position.set(x,y,z); parent.add(m); return m;
  };
  const block=new T.BoxGeometry(), stone=new T.DodecahedronGeometry(), gem=new T.OctahedronGeometry();
  const cone=new T.ConeGeometry(1,1,7), barrel=new T.CylinderGeometry(1,1,1,11);
  // Bake the little landscape into vertex-coloured geometry, one draw per layer.
  function layer(parent,draw){
    const pos=[],rgb=[],v=new T.Vector3(),mat=new T.Matrix4(),q=new T.Quaternion();
    draw((geo,color,x,y,z,w,h,d,rz=0,ry=0)=>{
      const c=new T.Color(color), a=geo.attributes.position, ix=geo.index;
      q.setFromEuler(new T.Euler(0,ry,rz));
      mat.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
      for(let i=0;i<(ix?ix.count:a.count);i++){
        v.fromBufferAttribute(a,ix?ix.getX(i):i).applyMatrix4(mat);
        pos.push(v.x,v.y,v.z); rgb.push(c.r,c.g,c.b);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    return mesh(parent,g,new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.85,envMapIntensity:.28}),0,0,0);
  }
  const glowMap=texture('#ffffffed','#ffffff00');
  function glow(parent,x,y,z,size,color,opacity){
    const s=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
    parent.add(s); s.scale.setScalar(size);s.position.set(x,y,z);return s;
  }
  const haze=glow(sky,0,.1,-.3,4.1,0x5370ff,.62);
  glow(sky,0,-.6,-.1,2.95,0x2ffce3,.45);
  const rock=[0x40376b,0x35315c,0x25618a,0x534481,0x284669];
  function pine(add,x,z,s) {
    add(barrel,0x79434e,x,.14*s,z,.049*s,.28*s,.049*s);
    [0x126866,0x159479,0x57dfa1].forEach((c,i)=>{
      let r=(.295-.055*i)*s;
      add(cone,c,x,(.38+.213*i)*s,z,r,.52*s,r,0,i*.5);
    });
  }
  // Keep the small procedural island visible during the first download or offline.
  const fallback=layer(land,a=>{
    a(stone,rock[0],0,-.39,0,1.25,.57,1.02);
    for(let i=0;i<15;i++){
      let u=i*tau/15,s=.25+rand()*.27;
      a(stone,rock[i%5],.91*Math.cos(u),-.27,.78*Math.sin(u),.39,s,.37,u,u);
      a(gem,rock[(i+2)%5],.64*Math.cos(u),-.43,.56*Math.sin(u),.31,s+.16,.32,-.3*Math.cos(u));
    }
    a(barrel,0x237465,0,-.12,0,1.24,.19,1.02);
    a(barrel,0x7ae098,0,-.043,0,1.24,.09,1.02);
    for(let i=0;i<21;i++){
      let u=i*tau/21;
      a(stone,i%2?0x41ab7b:0x6bcc84,1.12*Math.cos(u),-.075,.9*Math.sin(u),.22,.125,.2,0,u);
    }
    pine(a,-.87,-.27,1.06);pine(a,-1.08,.02,.58);pine(a,.9,-.23,.62);
    for(let i=0;i<38;i++){
      let x=(rand()-.5)*2, z=(rand()-.3)*1.2;
      if(Math.abs(x)<.44 || x*x+z*z>1.06) continue;
      a(stone,i%3===0?0xffb750:i%3===1?0xffecb4:0x28a780,x,.044,z,.06,.08,.055);
    }
    for(let i=0;i<4;i++) a(barrel,0xffdd9f,.18*Math.sin(i*1.42),.014,.42+.157*i,.174,.035,.076,0,.19);
    for(let i=0;i<7;i++) a(gem,i%2?0x71e5ff:0x9e8aff,-.41+i*.138,-.49-rand()*.31,.77,.12,.28+rand()*.23,.12,(i-3)*.13);
    a(barrel,0xf7d8ae,.83,.66,-.37,.023,1.34,.023);
    a(gem,gold,.83,1.38,-.37,.055,.105,.055);
    a(block,0xf94d56,1.036,1.16,-.37,.403,.247,.036,-.09);
    a(gem,0xffefb1,1.02,1.16,-.34,.069,.097,.025);
  });
  new GLTFLoader().load(new URL('./char/land.glb',import.meta.url).href,({scene:meadow})=>{
    meadow.traverse(o=>{if(o.isMesh)o.material.envMapIntensity=.48;});
    land.add(meadow);
    glow(land,0,-.95,.29,.94,0x29caff,.5);
    land.remove(fallback);
    fallback.geometry.dispose();
    fallback.material.dispose();
  },undefined,()=>console.warn('Using the built-in island while the landscape is unavailable.'));
  const stages=[];
  function unlock(at,x,y,z,draw){
    const g=group(land,x,y,z);layer(g,draw); stages.push({g,at,k:0});return g;
  }
  const grow=furnish({unlock,block,barrel,stone,gem,cone,glow,land});
  const player=actor(), tour=createTour(anchor);
  let angle=0, displayed=-1;
  const rim=mesh(sky,new T.TorusGeometry(1.386,.008,6,120),basic(0x7fe7fe),0,0,0);
  const arc=mesh(sky,new T.TorusGeometry(1.465,.012,6,96,1.26),basic(gold),0,0,0);
  const arc2=arc.clone();sky.add(arc2);
  const dim=basic(0x7199ca),bright=basic(0xffea90);
  const nodes=Array.from({length:29},(_,i)=>{
    let u=(.84-i*.68/28)*Math.PI*2 - Math.PI/2;
    const m=mesh(sky,gem,dim,1.386*Math.cos(u),1.386*Math.sin(u),.02);
    m.rotation.z=u; return m;
  });
  const sparks=Array.from({length:16},(_,i)=>{
    const u=rand()*tau,r=1.37+rand()*.44;
    const m=mesh(sky,gem,i%2?bright:rim.material,r*Math.cos(u),r*Math.sin(u),.1);
    return m;
  });
  const prize=group(root,0,3.03,.15), shine=glow(prize,0,0,-.15,1.29,gold,.56);
  let selected, pickAt=-10, entries=[], prior=-1, ping=-10, clock=0;
  const counts=()=>{
    const result={};
    for(const {p} of entries){const pair=result[p.it.sec.id]??=[0,0]; pair[1]++; if(p.eq)pair[0]++;}
    return result;
  };
  addEventListener('orbit:pick',({detail:p})=>{
    if (!p.gm) return;
    if(selected)prize.remove(selected);
    const c=p.gm.clone(true); c.traverse(o=>o.visible=true);
    c.position.setScalar(0);c.rotation.set(0,0,0);c.scale.setScalar(1);
    const bounds=new T.Box3().setFromObject(c),v=bounds.getSize(new T.Vector3());
    c.position.copy(bounds.getCenter(new T.Vector3())).negate();
    selected=group(prize);selected.add(c); selected.scale.setScalar(.77/Math.max(.01,v.x,v.y,v.z));
    pickAt=clock;ping=clock;player.react(p,clock);
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  return {
    pose:player.pose,
    controls:{got:counts,idle:()=>true,fig:()=>stages.filter(s=>s.k>.5).length,
      entry:()=>{const r=anchor.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.68};}},
    frame(t,dt,list,hs,model){
      clock=t;
      if(list)entries=list;
      const n=entries.reduce((a,e)=>a+Number(!!e.p.eq),0);
      if(n!==prior){
        if(prior>=0 && n>prior)ping=t;
        prior=n;dispatchEvent(new Event('pf:got'));
      }
      tour.update(n);
      const shown=tour.preview??n;
      if(shown!==displayed){
        displayed=shown;
        nodes.forEach((m,i)=>{m.material=i<shown?bright:dim;m.scale.set(i<shown?.076:.035,i<shown?.046:.026,.034);});
      }
      const still=reduced.matches, time=still?0:t, pulse=still?0:Math.max(0,1-(t-ping)*1.9);
      const age=t-pickAt;
      prize.visible=tour.preview===null && age<2.6;
      if(prize.visible){
        prize.scale.setScalar(still?1:Math.min(1,age*6,(2.6-age)*4));
        prize.rotation.y=still?0:Math.sin(age*3)*.59;shine.material.opacity=.4+.15*Math.sin(time*5);
      }
      for(const s of stages){
        s.k+=((s.at<=shown && !(s.g.position.y>2.7 && prize.visible)?1:0)-s.k)*(still?1:Math.min(1,dt*6));
        s.g.visible=s.k>.01;s.g.scale.setScalar(s.k);
      }
      grow(time,shown);
      arc.rotation.z=time*.27;arc2.rotation.z=arc.rotation.z+Math.PI;
      haze.material.opacity=.55+pulse*.41;
      sparks.forEach((m,i)=>{let r=.022+.019*Math.sin(time*1.79+i*2); m.scale.set(r,.069*r/.04,r);});
      root.scale.setScalar(hs);root.position.y=hs*(.82+.045*Math.sin(time*1.66));
      const touring=tour.preview!==null;
      angle+=Math.atan2(Math.sin(tour.yaw-angle),Math.cos(tour.yaw-angle))*(still||!touring?1:Math.min(1,dt*14));
      if(!touring)angle=0;
      land.rotation.y=touring?angle:.09*Math.sin(time*.82);
      hero.scale.setScalar(.75);

      hero.position.y=root.position.y+hs*.115*Math.sin(pulse*Math.PI);
      player.move(time,dt,model,hero,hs,shown,pulse);
      if(touring && model){
        hero.rotation.y+=angle;
        const {x,z}=hero.position;
        hero.position.x=x*Math.cos(angle)+z*Math.sin(angle);
        hero.position.z=z*Math.cos(angle)-x*Math.sin(angle);
      }
    }
  };
}
