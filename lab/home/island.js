// Small scenes share the island's batched geometry and the imported character rig.
import * as T from 'three';

export function furnish({unlock,block,barrel,stone,gem,cone,glow,land}) {
  const wood=0x995042, gold=0xffce61;
  const desk=unlock(5,-.77,0,.46,a=>{
    for(const x of [-.22,.22])for(const z of [-.1,.1])a(block,wood,x,.146,z,.045,.29,.045);
    a(block,0xf8aa55,0,.31,0,.61,.07,.33);
    a(block,0x303557,0,.47,-.083,.086,.32,.08);
    a(block,0x282442,-.03,.567,-.108,.48,.33,.052);
    a(block,0x3ae5fb,-.03,.567,-.074,.422,.27,.016);
    for(let i=0;i<3;i++)a(block,0x2768b0,-.13+i*.065,.51+i*.035,-.062,.05,.045+i*.064,.01);
    a(block,0xfff5dc,-.05,.354,.074,.3,.02,.106);
    a(barrel,0xf54535,.203,.419,.05,.05,.14,.05);
  });desk.rotation.y=.4;
  glow(desk,-.02,.56,.02,.65,0x38dfff,.38);
  unlock(9,.79,0,.29,a=>{
    a(block,0xf8cc8c,0,.204,0,.48,.405,.395);
    a(cone,0xf1533d,0,.54,0,.405,.392,.394,0,.12);
    a(block,0x743849,-.084,.144,.204,.112,.28,.02);
    a(block,0xffe497,.117,.247,.212,.134,.141,.024);
    a(block,0x824054,.135,.536,-.069,.078,.313,.09);
    for(let i=0;i<4;i++)a(barrel,0xffdc8c,-.145-i*.132,.024,.304+.079*i,.092,.03,.052,0,-.37);
  });
  const platform=unlock(15,1.19,1.76,-.41,a=>{
    a(stone,0x634995,0,-.13,0,.34,.22,.275);
    a(barrel,0x64f1bb,0,0,0,.324,.082,.253);
    for(let i=0;i<3;i++) a(block,0x6e619e,-.29-i*.122,-.18-i*.119,.073,.156,.059,.164);
    a(gem,gold,0,.297,0,.133,.21,.12);
  });
  glow(platform,0,.3,0,.55,gold,.6);
  const cinema=unlock(21,-1.14,1.65,-.51,a=>{
    a(stone,0x484c92,0,-.1,0,.387,.19,.32);
    a(block,0x8c243d,0,.193,0,.7,.43,.1);
    a(block,0xffdcaf,0,.193,.06,.56,.327,.022);
    a(block,0xf7484b,0,.442,0,.74,.083,.13);
    for(let i=-3;i<=3;i++)a(gem,0xffea81,i*.09,.448,.078,.023,.029,.026);
    for(let i=-1;i<=1;i++)a(block,0xe04445,i*.143,.015,.208,.112,.12,.111);
  });
  cinema.rotation.y=.24;
  const play=new T.Shape();play.moveTo(-.053,.075);play.lineTo(.07,0);play.lineTo(-.053,-.075);
  const badge=new T.Mesh(new T.ShapeGeometry(play),new T.MeshBasicMaterial({color:0xc32a46,side:T.DoubleSide}));
  cinema.add(badge);badge.position.set(0,.197,.078);
  const books=unlock(29,.9,.34,.63,a=>{
    a(block,wood,0,.19,0,.52,.414,.166);
    for(let j=0;j<2;j++){
      for(let i=0;i<6;i++)a(block,[0x45b2dc,0xfcab44,0xf25770,0xa991ff,0xffdc8b,0x59d9b2][(i+j)%6],-.178+i*.072,.104+j*.182,.097,.059,.135-(i%3)*.016,.054,(i%2)*.11);
      a(block,0xffcc71,0,.014+j*.175,.09,.528,.025,.112);
    }
  });
  books.rotation.y=-.35;
  unlock(29,0,2.807,-.17,a=>{
    a(block,gold,0,0,0,.44,.081,.122);
    for(let i=-1;i<=1;i++)a(gem,gold,i*.18,.098,0,.093,i?.148:.215,.1,-i*.4);
  });
  // A small point of light follows the monitor.
  const lamp=new T.PointLight(0x59dfff,0,1.62);
  lamp.position.set(-.52,.79,.64);land.add(lamp);
  return (time,n)=>{
    platform.position.y=1.76+.066*Math.sin(time*1.34);
    cinema.position.y=1.65+.044*Math.cos(time*1.49);
    lamp.intensity=n>=5?.32+.08*Math.sin(time*2):0;
  };
}

export function actor(){
  let rest=[], rig, x=0, heading=-.33, look=0, gesture, start=-10, walk=0;
  let gamepad,book,nextIdle=8;
  const left=new T.Vector3(), right=new T.Vector3();
  // One shared prop per action, anchored to the animated hands.
  function makeProps(hero){
    const part=(g,c,x,y,z,w,h,d,angle=0)=>{
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.6}));
      m.position.set(x,y,z);m.rotation.y=angle;g.add(m);
    };
    gamepad=new T.Group();book=new T.Group();
    hero.add(gamepad,book);
    part(gamepad,0x17234a,0,0,0,.396,.154,.166);
    for(const side of [-1,1]){
      part(gamepad,0x212d5b,.191*side,-.039,0,.11,.175,.163);
      part(gamepad,0xffae50,.151*side,.091,0,.063,.041,.065);
      part(book,0xdf4c3b,.155*side,0,0,.33,.338,.044,side*.23);
      part(book,0xffedcc,.154*side,.022,-.028,.29,.327,.048,side*.23);
    }
    part(book,0xffbd54,0,0,.045,.035,.333,.05);
    book.rotation.x=.43;
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  addEventListener('pointermove',e=>{look=(e.clientX/innerWidth-.65)*.34;},{passive:true});
  const colors={hood:0x366acb,cord:0xffedab,shoe:0xff8744,sole:0xfff5cc,pants:0x242648,hair:0x302134};
  function init(model){
    rig={};
    model.traverse(o=>{
      if(o.isBone)rig[o.name]=o;
      if(o.isMesh&&o.material?.name in colors){
        o.material.color.setHex(colors[o.material.name]);
        o.material.roughness=.68;
        o.material.envMapIntensity=.56;
      }
    });
  }
  return {
    react(p,t){
      start=t;
      gesture=p.it.sec.id==='play'?'pad':p.it.sec.id==='media'?(p.cv===1?'read':'heart'):p.it.sec.id==='career'?'salute':'think';
    },
    pose(t,clips,only){
      for(const [bone,rotation] of rest)bone.quaternion.copy(rotation);
      if(!motion.matches && t>nextIdle && t-start>4){
        gesture='think';start=t;nextIdle=t+12;
      }
      const a=clips[gesture],age=t-start;
      if(motion.matches||!a || age>=a.getClip().duration){only(null,0);return;}
      only(gesture,age);
    },
    move(t,dt,model,hero,hs,n,pulse){
      if(!model)return;
      if(!rig){
        init(model);makeProps(hero);
        rest=['head','thigh_L','thigh_R','shin_L','shin_R'].map(name=>rig[name]).filter(Boolean).map(bone=>[bone,bone.quaternion.clone()]);
      }
      for(const [bone,rotation] of rest) rotation.copy(bone.quaternion);
      const still=motion.matches, finale=document.documentElement.classList.contains('near-stage');
      const elapsed=t-start;
      const goal=still||finale?0:elapsed<2.6?-.075:n>=5?-.17:.04;
      const reading=gesture==='read', prop=reading?book:gamepad;
      gamepad.visible=book.visible=false;
      const until=reading?1.75:1.04;
      if(!still && (reading||gesture==='pad') && elapsed>.17 && elapsed<until && rig.sock_hand_L && rig.sock_hand_R){
        rig.sock_hand_L.getWorldPosition(left);rig.sock_hand_R.getWorldPosition(right);
        prop.position.copy(hero.worldToLocal(left.lerp(right,.5)));prop.position.z+=.032;
        prop.scale.setScalar(Math.min(1,(elapsed-.17)*11,(until-elapsed)*10));prop.visible=true;
      }
      const dx=T.MathUtils.clamp(goal-x,-dt*.35,dt*.35);
      x+=dx;
      const speed=dt>0?Math.abs(dx)/dt:0;
      walk+=Math.abs(dx)*24;
      const swing=Math.min(1,speed/.32);
      const target=finale?0:swing>.09?Math.sign(dx)*.84:n>=5?-.51:-.31;
      heading+= (target-heading)*Math.min(1,dt*5);
      hero.rotation.y=heading+(still?0:.09*Math.sin(t*1.17)+.18*pulse);
      hero.position.x=x*hs;
      hero.position.z=.055*hs;
      hero.position.y+=hs*swing*Math.abs(Math.sin(walk))*.032;
      if(rig.head&&!still){
        rig.head.rotateY(look+.12*Math.sin(t*.92));
        rig.head.rotateX(.034*Math.cos(t*1.8));
      }
      for(const side of ['L','R']){
        const phase=walk+(side==='R'?Math.PI:0);
        const bend=Math.max(0,Math.cos(phase))*swing*.49;
        rig['thigh_'+side]?.rotateX(-Math.sin(phase)*swing*.36-bend*.42);
        rig['shin_'+side]?.rotateX(bend);
      }
    }
  };
}
