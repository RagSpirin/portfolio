import * as T from 'three';

// Only the inspector needs relief. Reuse a seamless height (R) and roughness
// (G) tile for every surface of the same finish, including across GLBs.
const tiles=new Map(), finishes=new WeakMap();
function tile(kind){
  if(tiles.has(kind))return tiles.get(kind);
  const size=256,data=new Uint8Array(size*size*4),step=Math.PI*2/size;
  let seed=129;
  const grain=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  for(let y=0;y<size;y++){
    const row=grain(),v=y*step;
    for(let x=0;x<size;x++){
      const u=x*step,i=(y*size+x)*4;
      let h=grain();
      if(kind==='brush')h=.26*h+.74*row;
      if(kind==='weave')h=.2*h+.2*(Math.sin(40*u)+Math.sin(40*v));
      if(kind==='wood')h=.28*h+.36*Math.sin(28*v+3*Math.sin(2*u+Math.sin(4*v)));
      if(kind==='bronze')h=.4*h+.3*Math.cos(5*u+Math.sin(11*v))*Math.sin(8*v);
      data[i]=128+240*h;
      data[i+1]=218+70*h;
      data[i+3]=255;
    }
  }
  const map=new T.DataTexture(data,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  tiles.set(kind,map);
  return map;
}

export function finishCloseup(node){
  if(!node.isMesh)return;
  node.castShadow=node.receiveShadow=true;
  const m=node.material;
  let kind='grain',depth=.00065;
  if(m.metalness>.7){kind='brush';depth=.0011;}
  else if(m.name==='Oiled timber'){kind='wood';depth=.0035;}
  else if(m.name==='Patinated bronze'){kind='bronze';depth=.002;}
  else if(/Canvas|Linen/.test(m.name)){kind='weave';depth=.0026;}
  else if(/paper/i.test(m.name))depth=.0016;
  else if(m.roughness<.36)return; // Leave polished enamel and jewels smooth.

  // These vertex-painted miniatures have no UVs. An oblique projection keeps
  // the pattern continuous around bevels without changing the original colors.
  const geo=node.geometry;
  if(!geo.attributes.uv){
    const p=geo.attributes.position,uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){
      uv[2*i]=(p.getX(i)+.52*p.getZ(i))*.65;
      uv[2*i+1]=(p.getY(i)+.38*p.getZ(i))*.65;
    }
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  }
  if(!finishes.has(m)){
    const surface=m.clone();
    surface.bumpMap=surface.roughnessMap=tile(kind);
    surface.bumpScale=depth;
    surface.roughness*=255/218;
    finishes.set(m,surface);
  }
  node.material=finishes.get(m);
}
