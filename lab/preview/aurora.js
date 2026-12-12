// A single low-resolution light surface. UVs are in screen space,
// with a separate perspective pass for dust crossing the light.
const quad = `
attribute vec2 position;
varying vec2 uv;
void main(){
  uv=vec2(position.x,-position.y)*.5+.5;
  gl_Position=vec4(position,0.,1.);
}`;

const silk = `
precision highp float;
varying vec2 uv;
uniform float time, ratio, portrait, profile;
uniform vec2 pointer;
uniform vec3 cold, warm;
uniform vec4 pulse;

// lab/home/aura.js, the glass theme at its initial scroll position.
// Compose the original four lights and the new specular layer in one pass.
float g(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
vec3 glass(vec2 st,vec2 offset){
  vec3 C0=vec3(180.,99.,127.)/255., C1=vec3(210.,200.,138.)/255.;
  vec3 C2=vec3(28.,111.,115.)/255., C3=vec3(27.,58.,134.)/255.;
  vec3 BA=vec3(12.,26.,62.)/255., BB=vec3(7.,13.,34.)/255.;
  float as=ratio, t=time*.119, s=0.;
  vec2 uv=vec2(st.x,1.-st.y);
  vec2 q=vec2(uv.x*as,uv.y)+offset;
  vec2 cP=vec2(as*(.26+.07*sin(t*1.3+s*.9)),.42+.09*cos(t*1.1)-.04*sin(s*.7));
  vec2 cY=vec2(as*(.52+.06*cos(t*1.0+s*.6)),.46+.08*sin(t*.9+1.3));
  vec2 cT=vec2(as*(.56+.10*sin(t*.7+2.)+.05*sin(s*.5)),.86+.06*cos(t*1.2));
  vec2 cB=vec2(as*(.12+.05*cos(t*.8)),.18+.08*sin(t*.6+s*.4));
  vec3 col=mix(BA,BB,clamp(uv.x*.75+(1.-uv.y)*.35,0.,1.));
  col=mix(col,C3,g(q,cB,vec2(.55,.45))*.75);
  col=mix(col,C2,g(q,cT,vec2(.75,.32))*.8);
  col=mix(col,C0,g(q,cP,vec2(.42,.38))*.8);
  col=mix(col,C1,g(q,cY,vec2(.40,.34))*.74);
  col=mix(col,C2*.75,g(q,vec2(as*.85,.5),vec2(.35,.5))*.35);

  float v=length((uv-vec2(.5,.48))*vec2(as*.85,1.));col*=mix(1.,.55,smoothstep(.45,1.15,v));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  return col;
}
float bell(float x){ return 1./(1.+x*x); }
float glow(vec2 p,vec2 radii){
  vec2 q=p/radii;
  return exp(-dot(q,q));
}
// A soft, asymmetric fold, with a bright edge and very fine strands.
float fold(float y,float w,float s,float t){
  float z=y/w;
  float face=bell(z*1.15)*smoothstep(-.18,.38,z);
  float line=bell(z*22.);
  float comb=pow(.5+.5*cos(z*33.+s*2.+t),6.);
  return face*(.68+.26*comb)+line*.68+bell(z*.53)*.17;
}
void main(){
  float t=time, x=uv.x;
  vec2 v=uv, aspect=vec2(ratio,1.);
  vec2 mouse=pointer-.5;
  vec2 q=(v-pulse.xy)*aspect;
  float age=pulse.z, dist=length(q);
  float wave=bell((dist-age*.69)/(.038+age*.043))*pulse.w*exp(-age*1.82);
  float drift=sin(x*5.+t*.52)*.028+sin(x*8.7-t*.61)*.016;
  v.y+=.028*wave+(.022*mouse.y+.019*mouse.x*cos(x*5.+t*.34));
  x+=mouse.x*.032;
  // Lower waves dip behind the project text and crest at the model's orbit.
  float horizon=mix(.90,.604,portrait);
  horizon=mix(horizon,.94,profile);
  float swing=.077*sin(4.7*x+.5+.91*sin(t*.41))+.032*cos(7.*x+t*.52);
  float y=v.y-horizon-swing-drift;
  float warp=.6+.4*sin(4.4*x+.26*t);
  float w=.028+.047*warp;
  float sub=y+.074*cos(x*4.1+t*.39)+.055*(x-.63);
  float rear=v.y-horizon-.06-.124*sin(4.6*x-.45*t)-.075*cos(x*6.+1.4);
  float crest=fold(y,w,x,t);
  float crossing=fold(sub,.041+.029*cos(3.3*x+t*.52),-x,-t*.68);
  float farFold=fold(rear,.115,x,t*.6);
  vec3 light=mix(cold,warm,smoothstep(-.8,1.,sin(x*5.6-t*.44+1.4)));
  vec3 pale=mix(cold,vec3(.9,.94,1.),.49);
  float space=mix(.26,1.,smoothstep(.29,.65,x));
  float intensity=mix(space,.66+.3*x,portrait);
  vec3 c=(light*crest*.59+pale*crossing*.32+cold*farFold*.22)*intensity;
  // Slowly shifting caustics near the top edge.
  float top=v.y-.085*cos(x*5.+t*.42)-drift+.036;
  c+=cold*bell(top*6.4)*(.13+.11*cos(6.*x+t*.58));
  c+=warm*bell((top+.063*sin(5.*x-t*.49))*28.)*.086;
  c+=cold*glow(v,vec2(.41,.56))*.13;
  c+=warm*glow(v-vec2(.9+.13*cos(t*.34),.12+.09*sin(t*.42)),vec2(.24,.34))*.13;
  c+=light*glow((v-pointer)*aspect,vec2(.25,.21))*.115;
  c+=mix(pale,warm,.38)*wave*.48;
  c*=mix(1.,.56,profile);
  vec2 bend=mouse*vec2(.045,-.035)+vec2(q.x,-q.y)*wave*.05/(dist+.001);
  vec3 base=glass(uv,bend);
  gl_FragColor=vec4(base+c*.41,1.);
}`;

const motes = `
precision highp float;
attribute vec4 seed;
uniform float time, ratio, height, portrait, profile;
uniform vec2 pointer;
uniform vec3 cold, warm;
varying vec3 light;
void main(){
  float z=seed.z, t=time*(.32+.38*z), k=seed.w*6.283185;
  vec2 p=vec2(seed.x,fract(seed.y-time*(.009+.021*z)));
  p.x+=sin(t+k+.4*cos(t*.48))*mix(.012,.035,z)/ratio;
  float shimmer=.52+.48*sin(t*1.58+k+p.y);
  float fade=smoothstep(.0,.13,p.y)*(1.-smoothstep(.87,1.,p.y));
  float space=mix(.33,1.,smoothstep(.27,.71,p.x));
  float power=fade*mix(space,.88,portrait)*mix(1.,.65,profile);
  // Near specks move further with the observer and defocus.
  p-=(pointer-.5)*(.017+z*z*.086);
  light=mix(warm,cold,smoothstep(.3,.72,seed.w));
  light=mix(light,vec3(1.),.3)*power*(.18+.79*shimmer);
  float blur=smoothstep(.87,1.,z);
  light*=1.-.65*blur;
  gl_PointSize=clamp(height*(.003+.004*z+blur*.018),1.8,17.);
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
}`;
const flare = `
precision mediump float;
varying vec3 light;
void main(){
  vec2 v=gl_PointCoord-.5;
  float d=dot(v,v);
  gl_FragColor=vec4(light*(exp(-d*28.)+.25*exp(-d*10.)),1.);
}`;

function build(gl,vertex,fragment,name,values,stride){
  const pipeline=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(pipeline,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(pipeline);
  if(!gl.getProgramParameter(pipeline,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pipeline));
  const attr=gl.getAttribLocation(pipeline,name),buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
  const uniforms={};
  for(const key of ['cold','warm','pointer','pulse','time','portrait','ratio','height','profile'])
    uniforms[key]=gl.getUniformLocation(pipeline,key);
  return (frame,mode)=>{
    gl.useProgram(pipeline);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr,stride,gl.FLOAT,false,0,0);
    for(const key of ['time','ratio','portrait','profile','height'])gl.uniform1f(uniforms[key],frame[key]);
    gl.uniform3fv(uniforms.cold,frame.cold);
    gl.uniform3fv(uniforms.warm,frame.warm);
    gl.uniform2fv(uniforms.pointer,frame.pointer);
    gl.uniform4fv(uniforms.pulse,frame.pulse);
    gl.drawArrays(mode,0,values.length/stride);
    gl.disableVertexAttribArray(attr);
  };
}

export function createAurora(canvas,invalidate){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
  if(!gl)return null;
  let flow,dust;
  function setup(){
    try{
      flow=build(gl,quad,silk,'position',new Float32Array([-1,-1,3,-1,-1,3]),2);
      const count=window.innerWidth<700?65:132;
      dust=build(gl,motes,flare,'seed',Float32Array.from({length:4*count},()=>Math.random()),4);
      gl.blendFunc(gl.ONE,gl.ONE);
      canvas.classList.add('ready');
      invalidate();
    }catch(error){
      canvas.classList.remove('ready');
      console.warn('배경 조명 대신 기본 효과를 표시합니다.',error);
      flow=null;
    }
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    canvas.classList.remove('ready');
    flow=null;
  });
  canvas.addEventListener('webglcontextrestored',setup);
  setup();
  return frame=>{
    if(!flow)return;
    const {width,height,quality}=frame;
    const factor=Math.min(.88,Math.sqrt(540000/(width*height)))*quality;
    const w=Math.round(width*factor),h=Math.round(height*factor);
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w;
      canvas.height=h;
      gl.viewport(0,0,w,h);
    }
    gl.disable(gl.BLEND);
    flow(frame,gl.TRIANGLES);
    gl.enable(gl.BLEND);
    dust(frame,gl.POINTS);
  };
}
