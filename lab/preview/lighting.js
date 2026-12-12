import {createAurora} from './aurora.js';
import {createShowpiece} from './showpiece.js';

const work=document.getElementById('work'),html=document.documentElement;
const sky=document.getElementById('sky'),wall=work.querySelector('.wall');
const surface=document.getElementById('aurora');
const phone=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
const colors={
  cc:[[.33,.53,1],[1,.64,.36]],
  pin:[[.45,.39,1],[1,.39,.65]],
  axe:[[.14,.59,1],[.59,.93,1]],
  go:[[.37,.41,1],[.83,.47,1]],
  qa:[[.3,.62,1],[.98,.76,.46]],
  co:[[.49,.47,1],[1,.49,.31]],
  career:[[.49,.57,1],[1,.57,.72]],
  library:[[.35,.6,1],[.94,.53,1]],
  skills:[[.4,.68,1],[.82,.64,1]],
  about:[[.33,.6,1],[1,.7,.42]]
};
let paused=false,blocked=false,active='',loaded=null;
let last=0,raf=0,slow=0,dirty=true;
const lite=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
const frame={
  time:0,ratio:1,portrait:0,profile:0,width:1,height:1,quality:lite ? .63 : 1,
  pointer:[.5,.5],cold:[...colors.cc[0]],warm:[...colors.cc[1]],pulse:[0,0,4,0]
};
const target=[.5,.5];
const showpiece=createShowpiece(refresh);
const atmosphere=createAurora(surface,refresh);

function request(){
  if(!raf&&!document.hidden&&!blocked)raf=requestAnimationFrame(tick);
}
function refresh(){
  dirty=true;
  request();
}
function pulse(x,y,strength){
  if(paused||blocked)return;
  frame.pulse=[x,y,0,strength];
}
function sync(){
  const profile=work.hidden;
  const key=profile?html.dataset.zone:work.dataset.selected;
  paused=html.dataset.motion==='off';
  blocked=!!document.querySelector('dialog[open]:not(#model-room)');
  frame.profile=+profile;
  if(loaded!==work.dataset.selected&&!profile){
    loaded=work.dataset.selected;
    showpiece.choose(loaded);
  }
  if(key&&key!==active){
    const host=profile?sky:wall;
    if(surface.parentNode!==host)host.append(surface);
    if(active){
      const tab=document.querySelector(profile?'.profile-tabs a[aria-current]':'.works [aria-pressed=true]');
      const b=tab?.getBoundingClientRect();
      if(b)pulse((b.left+b.width/2)/innerWidth,(b.top+b.height/2)/innerHeight,1);
    }
    active=key;
  }
  if(!active)return;
  if(paused){
    frame.pointer=[.5,.5];
    frame.pulse[3]=0;
  }
  if(blocked||document.hidden){
    cancelAnimationFrame(raf);
    last=raf=0;
    return;
  }
  refresh();
}
function measure(){
  frame.width=Math.max(1,surface.clientWidth);
  frame.height=Math.max(1,surface.clientHeight);
  frame.ratio=frame.width/frame.height;
  frame.portrait=+phone.matches;
  if(!work.hidden){
    const y=work.querySelector('#credit').getBoundingClientRect().top-work.getBoundingClientRect().top;
    work.style.setProperty('--copy-top',y+'px');
    const bottom=work.querySelector('.works').getBoundingClientRect().bottom-work.getBoundingClientRect().top;
    work.style.setProperty('--rail-bottom',bottom+'px');
  }
  refresh();
}
function tick(ms){
  raf=0;
  const elapsed=ms-last;
  if(!dirty&&elapsed<(lite||frame.quality<.8?46:30)){request();return;}
  const dt=paused||!last?0:Math.min(elapsed/1000,.095);
  if(!dirty&&last&&elapsed>67&&frame.quality>.6){
    if(++slow>=12){frame.quality*=.76;slow=0;}
  }else slow=Math.max(0,slow-1);
  dirty=false;
  last=ms;
  if(!paused){
    frame.time+=dt;
    frame.pulse[2]+=dt;
    for(let i=0;i<2;i++)frame.pointer[i]+=(target[i]-frame.pointer[i])*(1-Math.exp(-dt*5));
  }
  const tint=colors[active]||colors.cc;
  for(let i=0;i<3;i++){
    const mix=dt?1-Math.exp(-dt*4):1;
    frame.cold[i]+=(tint[0][i]-frame.cold[i])*mix;
    frame.warm[i]+=(tint[1][i]-frame.warm[i])*mix;
  }
  if(!showpiece.open)atmosphere?.(frame);
  if(!frame.profile)showpiece.draw(frame,dt,paused);
  if(!paused)request();
}

const resize=new ResizeObserver(measure);
for(const node of [surface,work,work.querySelector(".works"),work.querySelector('#feature'),work.querySelector('#credit')])resize.observe(node);
phone.addEventListener('change',measure);
const observer=new MutationObserver(sync);
observer.observe(html,{attributes:true,attributeFilter:['data-motion','data-zone']});
observer.observe(work,{attributes:true,attributeFilter:['data-selected']});
observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',sync);
document.addEventListener('pointermove',e=>{
  if(paused||blocked||e.pointerType==='touch'||showpiece.open)return;
  target[0]=e.clientX/innerWidth;target[1]=e.clientY/innerHeight;
},{passive:true});
document.addEventListener('pointerleave',()=>{target[0]=target[1]=.5;});
document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||showpiece.open||e.target.closest('.works,dialog,header'))return;
  pulse(e.clientX/innerWidth,e.clientY/innerHeight,.66);
},{passive:true});
sync();
measure();
