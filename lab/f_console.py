# 게임기 층(12/8): 무대 판 위에 얹는다. 구역이 바뀌면 게임기가 바뀐다(배경 움직임, 포인트 색, 아래 표시줄). 틀, 글꼴, 배치는 그대로. 로고와 실제 UI는 쓰지 않는다.
_cssF = '''
#sys{position:fixed;inset:0;z-index:1;pointer-events:none;transition:opacity .35s}
.hud{position:fixed;left:0;right:0;bottom:0;z-index:25;height:46px;display:flex;align-items:center;gap:14px;padding:0 28px;background:rgba(8,8,10,.74);backdrop-filter:blur(14px);border-top:1px solid var(--ln);font-size:14px;font-weight:600;color:#cfccc5}
.hud .dev{display:flex;align-items:center;gap:12px;color:#fff;font-weight:800;font-size:15px}.hud .dev svg{width:38px;height:26px;color:var(--ac);transition:color .6s}
.hud .sw{display:inline-flex;align-items:center;gap:12px}.hud.ch .sw{animation:hsw .5s cubic-bezier(.2,.7,.2,1)!important}@keyframes hsw{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}
.hud .run em{font-style:normal;color:#fff;font-weight:800}.hud .run::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--ac);margin-right:9px;vertical-align:1px;animation:ping 1.6s ease-out infinite!important}
.hud i{flex:1}.hud .keys{display:flex;gap:18px}.hud .keys span{display:inline-flex;align-items:center;gap:7px}
.hud kbd{font:inherit;font-weight:800;font-size:12.5px;min-width:22px;height:22px;padding:0 5px;display:inline-grid;place-items:center;border-radius:50%;border:1.5px solid currentColor;color:#fff}
.hud[data-fam=ps] kbd{border-color:rgba(255,255,255,.45)}.hud[data-fam=nt] kbd{background:#fff;color:#0a0a0a;border-color:#fff}.hud[data-fam=old] kbd{border-radius:4px;background:var(--ac);color:#0a0a0a;border-color:var(--ac)}
.hud .rail{display:flex;gap:5px;margin-left:8px}.hud .rail b{width:18px;height:4px;border-radius:2px;background:rgba(255,255,255,.2);transition:background .4s,width .4s}.hud .rail b.on{background:var(--ac);width:30px}
.ct{padding-bottom:130px}
h2 small::before{content:attr(data-sys);display:inline-block;margin-right:12px;padding:2px 10px;border:1px solid var(--ac);border-radius:999px;font-size:13px;font-weight:800}
.swt{position:fixed;left:50%;bottom:70px;z-index:26;transform:translate(-50%,30px);opacity:0;pointer-events:none;display:flex;align-items:center;gap:16px;padding:14px 26px 14px 20px;border-radius:14px;background:rgba(14,14,17,.86);backdrop-filter:blur(16px);border:1px solid var(--ac);box-shadow:0 20px 60px rgba(0,0,0,.6);transition:opacity .3s,transform .4s cubic-bezier(.2,.7,.2,1)}
.swt.on{opacity:1;transform:translate(-50%,0)}.swt svg{width:66px;height:46px;color:var(--ac)}.swt small{display:block;font-size:13px;font-weight:700;color:var(--mu)}.swt b{font-size:21px;font-weight:800;letter-spacing:-.02em}
section{position:relative}.wm{position:absolute;right:-30px;top:96px;width:400px;height:274px;color:var(--ac);opacity:.2;pointer-events:none;z-index:-1}.wm svg{width:100%;height:100%}
@media(max-width:860px){.hud .keys,.hud .rail,.wm{display:none}}
'''
_ICON = dict(
 ps5='<path d="M9 6h20c5 0 7 5 7 11 0 4-1 7-4 7-3 0-4-5-7-5H13c-3 0-4 5-7 5-3 0-4-3-4-7C2 11 4 6 9 6z"/><circle cx="12" cy="12.5" r="2.2"/><circle cx="26" cy="12.5" r="2.2"/>',
 ds='<rect x="5" y="2" width="28" height="10.5" rx="2"/><rect x="5" y="13.5" width="28" height="10.5" rx="2"/><rect x="11" y="4" width="16" height="6.5"/><rect x="13" y="15.5" width="12" height="6.5"/><path d="M8 18.7h3M9.5 17.2v3"/>',
 ps2='<rect x="3" y="7" width="32" height="12" rx="1.5"/><path d="M7 7v12M10 7v12M13 7v12M16 7v12M22 13h9M3 21h32"/>',
 nes='<rect x="3" y="6" width="32" height="14" rx="2"/><path d="M9 10v6M6 13h6"/><circle cx="25" cy="14" r="2"/><circle cx="30.5" cy="14" r="2"/><path d="M15.5 14.5h5"/>',
 sw='<rect x="10" y="5" width="18" height="16" rx="1"/><path d="M10 5H7a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h3zM28 5h3a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-3z"/><circle cx="6.5" cy="10" r="1.3"/><circle cx="31.5" cy="15" r="1.3"/>',
 psp='<rect x="2" y="6" width="34" height="14" rx="7"/><rect x="11" y="8.5" width="16" height="9"/><path d="M6.5 11.5v3M5 13h3"/><circle cx="31.5" cy="13" r="1.6"/>',
 gb='<rect x="11" y="1.5" width="16" height="23" rx="2"/><rect x="13.5" y="4" width="11" height="8"/><path d="M16 16v4M14 18h4"/><circle cx="22" cy="17" r="1.2"/><circle cx="24.5" cy="19.5" r="1.2"/>')
# 구역 id → (기기 키, 이름, 단추 결, 배경 움직임, 포인트 색)
SYS = dict(hero=('ps5', 'PlayStation 5', 'ps', 'dust', None), projects=('ps5', 'PlayStation 5', 'ps', 'dust', None), skills=('ds', 'Nintendo DS', 'nt', 'touch', '#8fd3ff'), career=('ps2', 'PlayStation 2', 'ps', 'cubes', '#7d8bff'),
           play=('nes', '패미컴', 'old', 'stars', '#ff5a52'), films=('sw', 'Nintendo Switch', 'nt', 'joy', '#ff4f5e'), books=('psp', 'PSP', 'ps', 'wave', '#b9c4d6'), goal=('gb', '게임보이', 'old', 'lcd', '#b9d24a'))
_jsF = r'''<script>
(()=>{const SYS=__SYS__,ICON=__ICON__,NAMES=__NAMES__,hud=document.querySelector('.hud'),cv=document.getElementById('sys'),c=cv.getContext('2d'),root=document.documentElement;
let W,H,D=Math.min(devicePixelRatio||1,1.5),mode='dust',t0=performance.now(),mx=-999,my=-999,trail=[];
const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0)};size();addEventListener('resize',size);
const R=(a,b)=>a+Math.random()*(b-a),P=Array.from({length:90},()=>({x:R(0,1),y:R(0,1),s:R(.3,1),p:R(0,6.28),r:R(0,6.28)}));
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(mode==='touch'){trail.push({x:mx,y:my,t:performance.now()});if(trail.length>60)trail.shift()}},{passive:true});
const ac=()=>getComputedStyle(root).getPropertyValue('--ac').trim()||'#fff';
const draw=now=>{const t=(now-t0)/1000,col=ac();c.clearRect(0,0,W,H);c.lineWidth=1;
 if(mode==='dust'){for(const p of P){const y=((p.y-t*.012*p.s)%1+1)%1*H,x=p.x*W+Math.sin(t*.4+p.p)*22,a=.18+.3*(.5+.5*Math.sin(t*1.3+p.p*3));c.globalAlpha=a*p.s;c.fillStyle=p.s>.8?col:'#fff';c.beginPath();c.arc(x,y,p.s*1.9,0,6.28);c.fill()}}
 else if(mode==='touch'){c.globalAlpha=.16;c.fillStyle='#fff';for(let y=20;y<H;y+=28)for(let x=20;x<W;x+=28)c.fillRect(x,y,1.4,1.4);c.globalAlpha=.22;c.strokeStyle='#fff';c.setLineDash([6,8]);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.setLineDash([]);
  trail=trail.filter(p=>now-p.t<900);c.strokeStyle=col;c.lineCap='round';for(let i=1;i<trail.length;i++){const a=1-(now-trail[i].t)/900;c.globalAlpha=a*.85;c.lineWidth=1+a*3.5;c.beginPath();c.moveTo(trail[i-1].x,trail[i-1].y);c.lineTo(trail[i].x,trail[i].y);c.stroke()}}
 else if(mode==='cubes'){for(let i=0;i<22;i++){const p=P[i],s=26+p.s*70,x=p.x*W,y=((p.y-t*.018*p.s)%1+1)%1*(H+200)-100;c.save();c.translate(x,y);c.rotate(p.r+t*.12*(i%2?1:-1));c.globalAlpha=.07+.1*p.s;c.fillStyle=col;c.fillRect(-s/2,-s/2,s,s);c.globalAlpha=.3+.25*p.s;c.strokeStyle=col;c.lineWidth=1.2;c.strokeRect(-s/2,-s/2,s,s);c.restore()}}
 else if(mode==='stars'){for(const p of P){const sp=p.s<.5?18:p.s<.8?46:90,x=((p.x*W-t*sp)%W+W)%W,s=p.s<.5?2:p.s<.8?3:4;c.globalAlpha=p.s<.5?.3:p.s<.8?.5:.8;c.fillStyle=p.p>5?col:'#fff';c.fillRect(Math.round(x),Math.round(p.y*H),s,s)}}
 else if(mode==='joy'){const g=(x,cl,ph)=>{const a=.2+.08*Math.sin(t*1.1+ph),r=c.createLinearGradient(x?W:0,0,x?W-360:360,0);r.addColorStop(0,cl);r.addColorStop(1,'transparent');c.globalAlpha=a;c.fillStyle=r;c.fillRect(x?W-360:0,0,360,H)};g(0,'#ff3b4e',0);g(1,'#19c8e6',1.6);
  c.globalAlpha=.5;c.fillStyle='#ff3b4e';c.fillRect(0,0,5,H);c.fillStyle='#19c8e6';c.fillRect(W-5,0,5,H)}
 else if(mode==='wave'){for(let k=0;k<4;k++){c.beginPath();for(let x=0;x<=W;x+=16){const y=H*(.66+k*.05)+Math.sin(x*.0042+t*(.5+k*.13)+k)*H*.09+Math.sin(x*.011-t*.4+k*2)*H*.025;x?c.lineTo(x,y):c.moveTo(x,y)}c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.globalAlpha=.03+k*.012;c.fillStyle=col;c.fill();c.globalAlpha=.22;c.strokeStyle='#fff';c.lineWidth=.8;c.stroke()}}
 else if(mode==='lcd'){c.globalAlpha=.1;c.fillStyle=col;c.fillRect(0,0,W,H);c.globalAlpha=.22;c.fillStyle='#0a0f02';for(let x=0;x<W;x+=6)c.fillRect(x,0,1,H);for(let y=0;y<H;y+=6)c.fillRect(0,y,W,1);c.globalAlpha=.5+.5*Math.sin(t*3);c.fillStyle='#ff3b3b';c.beginPath();c.arc(26,H-72,4,0,6.28);c.fill()}
 c.globalAlpha=1;requestAnimationFrame(draw)};requestAnimationFrame(draw);
let curId='';const ids=Object.keys(SYS);
window.onZone=z=>{const sec=z.closest('section'),id=sec?sec.id:'hero';if(id===curId)return;const s=SYS[id],prevDev=curId&&SYS[curId][0];curId=id;
 hud.dataset.fam=s[2];hud.querySelector('.run em').textContent=NAMES[id]||'첫 화면';
 [...hud.querySelectorAll('.rail b')].forEach((b,i)=>b.classList.toggle('on',ids[i]===id));
 const k=s[2]==='ps'?['✕','○']:s[2]==='nt'?['A','B']:['A','B'];hud.querySelector('.k1').textContent=k[0];hud.querySelector('.k2').textContent=k[1];
 if(prevDev!==s[0]){hud.querySelector('.dev svg').innerHTML=ICON[s[0]];hud.querySelector('.dev b').textContent=s[1];hud.classList.remove('ch');void hud.offsetWidth;hud.classList.add('ch');const sw=document.querySelector('.swt');if(prevDev){sw.querySelector('svg').innerHTML=ICON[s[0]];sw.querySelector('b').textContent=s[1];sw.classList.add('on');clearTimeout(sw._t);sw._t=setTimeout(()=>sw.classList.remove('on'),1500)}cv.style.opacity=0;setTimeout(()=>{mode=s[3];trail=[];cv.style.opacity=1},prevDev?320:0)}};
})();
</script>'''
def _con(s):
    import json
    names = dict(SEC_E); names['hero'] = '첫 화면'
    hud = '<canvas id="sys" aria-hidden="true"></canvas><div class="hud" data-fam="ps" aria-hidden="true"><span class="sw"><span class="dev"><svg viewBox="0 0 38 26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">%s</svg><b>PlayStation 5</b></span><span class="run">실행 중 <em>첫 화면</em></span></span><span class="rail">%s</span><i></i><span class="keys"><span><kbd class="k1">✕</kbd>선택</span><span><kbd class="k2">○</kbd>뒤로</span><span><kbd>↕</kbd>스크롤</span></span></div>' % (_ICON['ps5'], '<b></b>' * len(SYS))
    hud += '<div class="swt" aria-hidden="true"><svg viewBox="0 0 38 26" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"></svg><span><small>게임기 전환</small><b></b></span></div>'
    s = s.replace('<header class="top">', hud + '<header class="top">', 1)
    for sid, v in SYS.items():
        if sid == 'hero': continue
        i = s.find('<section id="%s"' % sid); j = s.find('<small>', i)
        s = s[:j] + '<small data-sys="%s">' % v[1] + s[j + 7:]
        g = s.find('>', i) + 1; s = s[:g] + '<span class="wm" aria-hidden="true"><svg viewBox="0 0 38 26" fill="none" stroke="currentColor" stroke-width=".45" stroke-linejoin="round" stroke-linecap="round">%s</svg></span>' % _ICON[v[0]] + s[g:]
        if v[4] and sid != 'projects':
            k = s.find('</section>', i); seg = re.sub(r'data-ac="[^"]*"', 'data-ac="%s"' % v[4], s[i:k]); s = s[:i] + seg + s[k:]
    s = s.replace('</style>', _cssF + '</style>', 1)
    s = s.replace("if(z)setAtm(z.dataset.atm,z.dataset.ac)", "if(z){setAtm(z.dataset.atm,z.dataset.ac);window.onZone&&window.onZone(z)}")
    js = _jsF.replace('__SYS__', json.dumps({k: list(v) for k, v in SYS.items()}, ensure_ascii=False)).replace('__ICON__', json.dumps(_ICON)).replace('__NAMES__', json.dumps(names, ensure_ascii=False))
    i = s.rfind('<script>'); s = s[:i] + js + s[i:]   # onZone을 먼저 정의
    return s
