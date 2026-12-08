# 반응성 층(12/8): 배경 타일, 기울기, 조립 등장, 숫자, 미니맵 탐색, 외줄타기 미니 게임
_css3 = '''
#bg{position:fixed;inset:0;z-index:0;pointer-events:none}main,.map,.top{position:relative}.map,.top{position:fixed}main{z-index:1}
.top .xy{font-size:13px;font-weight:700;color:#9da2aa;font-variant-numeric:tabular-nums;letter-spacing:.02em;min-width:150px}
.blk,.brag button,.goal{transition:transform .14s cubic-bezier(.2,.8,.2,1),box-shadow .14s,opacity .3s}
.js .blk.rise.in:hover,.blk:hover{transform:translateY(-3px);box-shadow:0 11px 0 var(--slab2),0 11px 0 2px var(--ink)}
.tilt{transform-style:preserve-3d;will-change:transform}
.js .rise{opacity:0;transform:translateY(34px)}.js .rise.in{opacity:1;transform:none}
.dim{position:relative;transform-origin:0 50%}.js .dim{transform:scaleX(0);transition:transform .5s cubic-bezier(.2,.8,.2,1)}.js .dim.in{transform:none}
.dim span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:var(--bg);padding:0 10px;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}
.map p span{font-variant-numeric:tabular-nums}.map button.seen::before{content:"";position:absolute;left:-2px;top:-2px;width:8px;height:8px;background:var(--bl);border:2px solid var(--ink)}
.map .bar{height:10px;border:2px solid var(--ink);margin-top:14px;background:#fff}.map .bar i{display:block;height:100%;width:0;background:var(--or);transition:width .2s}
.map .gm{all:unset;cursor:pointer;box-sizing:border-box;display:block;width:100%;margin-top:12px;padding:8px 10px;font-size:13.5px;font-weight:800;border:2px dashed var(--ink);text-align:center}.map .gm:hover{background:var(--or);color:#fff;border-style:solid}
.shelf .row button{transition:transform .14s}.shelf .row button:hover{transform:translateY(-8px)}
.pj .shot img,.ax .shot img{transition:transform .5s cubic-bezier(.2,.8,.2,1)}.pj .shot:hover img,.ax:hover .shot img{transform:scale(1.05)}.pj .shot,.ax .shot{overflow:hidden}
.toast{position:fixed;right:24px;bottom:24px;z-index:30;background:#fff;border:2px solid var(--ink);box-shadow:0 8px 0 var(--or),0 8px 0 2px var(--ink);padding:16px 18px;width:300px;transform:translateY(160%);transition:transform .35s cubic-bezier(.2,.8,.2,1)}.toast.on{transform:none}
.toast b{display:block;font-size:17px;font-weight:800}.toast p{font-size:14.5px;margin:4px 0 12px}.toast div{display:flex;gap:10px}.toast .btn{padding:7px 12px;font-size:14px;box-shadow:0 3px 0 var(--ink)}
/* 미니 게임 */
.game{margin:0}.game .bar{display:flex;align-items:center;gap:10px;padding:9px 14px;border-bottom:2px solid var(--ink);background:var(--slab);font-size:14.5px;font-weight:600}.game .bar b{font-weight:800}.game .bar em{margin-left:auto;font-style:normal;font-weight:800;font-variant-numeric:tabular-nums}
.game canvas{display:block;width:100%;height:auto;background:#eceef0;cursor:pointer}
.game .ctl{display:flex;gap:10px;align-items:center;padding:12px 14px;border-top:2px solid var(--ink);font-size:14.5px;font-weight:600}.game .ctl .btn{padding:7px 14px;font-size:15px;box-shadow:0 3px 0 var(--ink);user-select:none;touch-action:none}.game .ctl span{margin-left:auto;color:#5d626b}
'''
_js3 = r'''<script>
(()=>{const $=(s,r=document)=>[...r.querySelectorAll(s)];document.documentElement.classList.add('js');
/* 1. 배경: 커서 주변 격자 타일이 솟고, 누르면 물결 */
const cv=document.getElementById('bg'),cx=cv.getContext('2d');let W,H,D=Math.min(devicePixelRatio||1,2),mx=-999,my=-999,last=0,rip=[],run=0;const S=32,R=190;
const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;cx.setTransform(D,0,0,D,0,0)};size();addEventListener('resize',size);
const xy=document.querySelector('.xy');
const draw=t=>{run=0;cx.clearRect(0,0,W,H);const oy=-(scrollY%S),now=performance.now();rip=rip.filter(r=>now-r.t<1400);
 const idle=now-last>1200;const x0=Math.floor((mx-R)/S),x1=Math.ceil((mx+R)/S),y0=Math.floor((my-R-oy)/S),y1=Math.ceil((my+R-oy)/S);
 const cell=(i,j,h,hot)=>{if(h<.6)return;const x=i*S,y=j*S+oy;cx.fillStyle='#aeb2b9';cx.fillRect(x+1,y+1,S-1,S-1);cx.fillStyle=hot>.55?'#f26a1b':hot>.25?'#f8b48a':'#fff';cx.fillRect(x+1,y+1-h,S-1,S-1);cx.strokeStyle='#1d2024';cx.lineWidth=1.5;cx.strokeRect(x+1,y+1-h,S-1,S-1)};
 if(!idle)for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=Math.hypot(i*S+S/2-mx,j*S+oy+S/2-my);if(d<R){const k=1-d/R;cell(i,j,k*k*16,k*k)}}
 for(const r of rip){const a=(now-r.t)/1400,rad=a*520,ry=r.y-(scrollY-r.s);const i0=Math.floor((r.x-rad-S)/S),i1=Math.ceil((r.x+rad+S)/S),j0=Math.floor((ry-rad-S-oy)/S),j1=Math.ceil((ry+rad+S-oy)/S);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*S+S/2-r.x,j*S+oy+S/2-ry),k=1-Math.abs(d-rad)/46;if(k>0)cell(i,j,k*12*(1-a),k*(1-a))}}
 if(!idle||rip.length)kick()};
const kick=()=>{if(!run)run=requestAnimationFrame(draw)};
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;last=performance.now();if(xy)xy.textContent='X '+String(Math.round(mx)).padStart(4,'0')+'  Y '+String(Math.round(my+scrollY)).padStart(5,'0');kick()},{passive:true});
addEventListener('pointerdown',e=>{rip.push({x:e.clientX,y:e.clientY,s:scrollY,t:performance.now()});kick()},{passive:true});
addEventListener('scroll',kick,{passive:true});
/* 2. 기울기 */
$('.brag button,.view,.goty li,.stats .blk').forEach(el=>{el.classList.add('tilt');el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(900px) rotateX('+(-py*7).toFixed(2)+'deg) rotateY('+(px*7).toFixed(2)+'deg) translateY(-4px)'});el.addEventListener('pointerleave',()=>el.style.transform='')});
/* 3. 조립되듯 등장, 치수선, 숫자 */
const cnt=el=>{const n=el.firstChild;if(!n||n.nodeType!==3)return;const m=n.nodeValue.match(/^(\D*?)([\d,]+)$/);if(!m)return;const to=+m[2].replace(/,/g,''),t0=performance.now(),f=()=>{const a=Math.min(1,(performance.now()-t0)/700),v=Math.round(to*(1-Math.pow(1-a,3)));n.nodeValue=m[1]+v.toLocaleString('en-US');if(a<1)requestAnimationFrame(f)};f()};
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const el=x.target;el.classList.add('in');io.unobserve(el);$('.stats b,.nums b',el).concat(el.matches('.brag button')?$('b',el):[]).forEach(cnt);if(el.matches('.stats .blk'))$('b',el).forEach(cnt)}),{rootMargin:'0px 0px -6% 0px'});
$('.blk,.brag button,.shelf .row button,.goty li,.tl li,.goal,h2,.h3').forEach((el,i)=>{if(el.closest('.hero')||el.closest('.note')||(el.matches('.blk')&&el.closest('.tl')))return;el.classList.add('rise');const sib=[...el.parentNode.children].indexOf(el);el.style.transitionDelay=(el.matches('.brag button,.shelf .row button,.goty li,.stats .blk')?sib*55:0)+'ms';el.addEventListener('transitionend',()=>el.style.transitionDelay='',{once:true});io.observe(el)});
$('.dim').forEach(d=>{const s=document.createElement('span');d.appendChild(s);const f=()=>s.textContent=Math.round(d.offsetWidth)+' px';f();addEventListener('resize',f);io.observe(d)});
/* 4. 미니맵 탐색 기록 */
const seen=new Set(),tot=$('.map ol button').length,lab=document.querySelector('.map p span'),bar=document.querySelector('.map .bar i'),toast=document.querySelector('.toast');let done=0;
window.onCur=c=>{if(!c)return;seen.add(c);$('.map ol button').forEach(b=>b.classList.toggle('seen',seen.has(b.dataset.go)));lab.textContent='탐색 '+seen.size+' / '+tot;if(seen.size===tot&&!done){done=1;setTimeout(()=>toast.classList.add('on'),900)}};
addEventListener('scroll',()=>{bar.style.width=Math.min(100,scrollY/(document.documentElement.scrollHeight-innerHeight)*100)+'%'},{passive:true});
toast.querySelector('[data-tx]').onclick=()=>toast.classList.remove('on');
/* 5. 외줄타기 미니 게임 */
const g=document.querySelector('.game canvas'),c=g.getContext('2d'),st=document.querySelector('.game em'),GW=1120,GH=420;g.width=GW;g.height=GH;
let on=0,p=0,a=0,va=0,inp=0,msg='눌러서 시작',tries=0,wins=0,lt=0,gust=0,gt=0;
const X0=190,X1=930,RY=190;
const box=(x,y,w,h,top,side)=>{c.fillStyle=side;c.fillRect(x,y+14,w,h);c.fillStyle=top;c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);c.strokeRect(x,y+h,w,14)};
const paint=()=>{c.clearRect(0,0,GW,GH);c.lineWidth=2.5;c.strokeStyle='#1d2024';c.lineJoin='round';
 c.strokeStyle='#c3c7cd';c.lineWidth=1;for(let x=0;x<GW;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,GH);c.stroke()}for(let y=0;y<GH;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(GW,y);c.stroke()}
 c.strokeStyle='#1d2024';c.lineWidth=2.5;box(40,RY+60,170,130,'#d5d8dc','#959aa2');box(910,RY+60,170,130,'#d5d8dc','#959aa2');
 box(X0-12,RY-10,24,70,'#f58a3c','#c45a12');box(X1-12,RY-10,24,70,'#f58a3c','#c45a12');
 c.lineWidth=4;c.beginPath();c.moveTo(X0,RY);c.quadraticCurveTo((X0+X1)/2,RY+16,X1,RY);c.stroke();
 c.lineWidth=2.5;c.beginPath();c.moveTo(1010,RY+60);c.lineTo(1010,RY-40);c.stroke();c.fillStyle='#f26a1b';c.beginPath();c.moveTo(1010,RY-40);c.lineTo(1052,RY-26);c.lineTo(1010,RY-10);c.closePath();c.fill();c.stroke();
 const fall=on===2,x=p<0?120:X0+(X1-X0)*p,y=p<0?RY+60:RY+16*4*p*(1-p)*.5+(fall?gt*gt*900:0);
 c.save();c.translate(x,y);c.rotate(a*.9);c.fillStyle='#fff';c.beginPath();c.roundRect(-14,-64,28,64,14);c.fill();c.stroke();c.fillStyle='#1d2024';c.fillRect(0,-50,14,6);
 c.lineWidth=3;c.beginPath();c.moveTo(-70,-34);c.lineTo(70,-34);c.stroke();c.restore();
 const bx=360,bw=400,by=350;const seg=[['#d63a2f',.15],['#f2b01b',.15],['#27a243',.4],['#f2b01b',.15],['#d63a2f',.15]];let o=bx;c.lineWidth=2.5;for(const[s,w]of seg){c.fillStyle=s;c.fillRect(o,by,bw*w,22);o+=bw*w}c.strokeRect(bx,by,bw,22);
 const mk=bx+bw/2+Math.max(-1,Math.min(1,a))*bw/2;c.fillStyle='#fff';c.beginPath();c.moveTo(mk,by+16);c.lineTo(mk-11,by-12);c.lineTo(mk+11,by-12);c.closePath();c.fill();c.stroke();
 c.fillStyle='#1d2024';c.font='800 22px "Pretendard Variable",sans-serif';c.textAlign='center';c.fillText('A',bx-24,by+19);c.fillText('D',bx+bw+24,by+19);
 if(on!==1){c.fillStyle='#1d2024';c.fillRect(GW/2-190,70,380,58);c.fillStyle='#fff';c.font='800 24px "Pretendard Variable",sans-serif';c.fillText(msg,GW/2,108)}};
const step=t=>{const dt=Math.min(.033,(t-lt)/1000);lt=t;
 if(on===1){gust-=dt;if(gust<0){gust=.5+Math.random()*.9;va+=(Math.random()-.5)*(1.1+p*1.6)}va+=(a*2.6+inp*5.2)*dt;va*=.985;a+=va*dt;if(Math.abs(a)<.62)p+=dt*.085*(1-Math.abs(a));
  if(Math.abs(a)>=1){on=2;gt=0;msg='떨어졌습니다. 눌러서 다시';}else if(p>=1){on=0;p=1.06;a=0;wins++;msg='탈출 성공! 눌러서 한 번 더'}}
 else if(on===2){gt+=dt;a+=Math.sign(a)*dt*3;if(gt>.7){on=0}}
 st.textContent='시도 '+tries+'  성공 '+wins;paint();if(on)requestAnimationFrame(step)};
const start=()=>{if(on)return;on=1;p=0;a=0;va=(Math.random()-.5)*.5;gust=.6;tries++;lt=performance.now();requestAnimationFrame(step)};
g.addEventListener('click',start);document.querySelector('.game [data-start]').onclick=start;
const key=(e,d)=>{const k=e.key.toLowerCase(),v=k==='a'||k==='arrowleft'?-1:k==='d'||k==='arrowright'?1:0;if(!v||on!==1)return;if(k.startsWith('arrow'))e.preventDefault();inp=d?v:(inp===v?0:inp)};
addEventListener('keydown',e=>key(e,1));addEventListener('keyup',e=>key(e,0));
$('.game [data-dir]').forEach(b=>{const v=+b.dataset.dir;b.addEventListener('pointerdown',e=>{e.preventDefault();inp=v;if(!on)start()});['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>{if(inp===v)inp=0}))});
document.fonts&&document.fonts.ready.then(paint);paint();
const gm=document.querySelector('.map .gm');gm.onclick=()=>document.querySelector('.game').scrollIntoView({behavior:'smooth',block:'center'});
})();
</script>'''
def _live(html_):
    s = html_
    s = s.replace('<header class="top">', '<canvas id="bg" aria-hidden="true"></canvas><header class="top">', 1)
    s = s.replace('<i></i><a class="btn g"', '<em class="xy" style="font-style:normal">X 0000  Y 00000</em><i></i><a class="btn g"', 1)
    s = s.replace('<span>누르면 이동</span>', '<span>탐색 0 / 7</span>', 1)
    s = s.replace('</ol></nav>', '</ol><div class="bar"><i></i></div><button type="button" class="gm">외줄타기 해 보기</button></nav>', 1)
    game = '<div class="blk game"><div class="bar"><b>외줄타기</b>커튼콜의 외줄타기를 기본 도형으로 줄인 미니 게임<em>시도 0  성공 0</em></div><canvas role="img" aria-label="외줄타기 미니 게임"></canvas><div class="ctl"><button type="button" class="btn" data-dir="-1">A 왼쪽</button><button type="button" class="btn" data-dir="1">D 오른쪽</button><button type="button" class="btn k" data-start>시작</button><span>표시가 초록 안에 있어야 앞으로 갑니다</span></div></div>'
    i = s.find('<svg class="iso"', s.find('id="goal"')); j = s.find('</svg>', i) + 6
    s = s[:i] + game + s[j:]
    s = s.replace('</main>', '</main><div class="toast" role="status"><b>일곱 구역을 모두 둘러보셨습니다</b><p>끝까지 봐 주셔서 감사합니다.</p><div><button type="button" class="btn k" data-contact>연락하기</button><button type="button" class="btn" data-tx>닫기</button></div></div>', 1)
    s = s.replace('</style>', _css3 + '</style>', 1)
    s = s.replace('</body>', _js3 + '</body>')
    return s
