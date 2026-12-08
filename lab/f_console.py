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

# 화면 틀(12/8 12:29 형락 님 "게임기에서 실행되는 것처럼"): 창 전체가 그 게임기의 화면이 된다. 가장자리 두께, 색, 모서리, 양옆 조작부가 구역마다 바뀐다. 내용 배치와 스크롤은 그대로.
_cssG = '''
html{scrollbar-width:none}html::-webkit-scrollbar{display:none}
@property --bt{syntax:"<length>";inherits:true;initial-value:12px}@property --bb{syntax:"<length>";inherits:true;initial-value:12px}@property --bl{syntax:"<length>";inherits:true;initial-value:12px}@property --br{syntax:"<length>";inherits:true;initial-value:12px}@property --bc{syntax:"<color>";inherits:true;initial-value:#000}@property --rad{syntax:"<length>";inherits:true;initial-value:22px}
body{--bt:12px;--bb:12px;--bl:12px;--br:12px;--bc:#000;--rad:22px;--rim:rgba(120,170,255,.5);transition:--bt .5s cubic-bezier(.2,.7,.2,1),--bb .5s cubic-bezier(.2,.7,.2,1),--bl .5s cubic-bezier(.2,.7,.2,1),--br .5s cubic-bezier(.2,.7,.2,1),--bc .5s,--rad .5s}
body[data-dev=ds]{--bt:28px;--bb:28px;--bl:58px;--br:58px;--bc:#cfd4db;--rad:8px;--rim:rgba(0,0,0,.55)}
body[data-dev=ps2]{--bt:16px;--bb:16px;--bl:16px;--br:16px;--bc:#07070d;--rad:4px;--rim:rgba(90,110,255,.7)}
body[data-dev=nes]{--bt:30px;--bb:30px;--bl:34px;--br:34px;--bc:#e7e0d2;--rad:44px;--rim:#a3212b}
body[data-dev=sw]{--bt:16px;--bb:16px;--bl:66px;--br:66px;--bc:#141416;--rad:10px;--rim:rgba(255,255,255,.14)}
body[data-dev=psp]{--bt:18px;--bb:18px;--bl:84px;--br:84px;--bc:#0d0d11;--rad:6px;--rim:rgba(255,255,255,.22)}
body[data-dev=gb]{--bt:36px;--bb:40px;--bl:50px;--br:50px;--bc:#bfc2c6;--rad:10px;--rim:rgba(0,0,0,.6)}
.bz{position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden}
.bz::before{content:"";position:absolute;inset:var(--bt) var(--br) var(--bb) var(--bl);border-radius:var(--rad);box-shadow:0 0 0 3px var(--rim),0 0 0 240px var(--bc),inset 0 0 0 1px rgba(255,255,255,.07),inset 0 0 60px rgba(0,0,0,.45)}
body[data-dev=gb] .bz::before{border-bottom-right-radius:54px}
.bz .sd{position:absolute;top:0;bottom:0;display:grid;place-items:center;align-content:center;gap:38px;opacity:0;transition:opacity .35s}.bz .sd.l{left:0;width:var(--bl)}.bz .sd.r{right:0;width:var(--br)}
body[data-dev=ds] .bz .ds,body[data-dev=nes] .bz .nes,body[data-dev=sw] .bz .sw,body[data-dev=psp] .bz .psp,body[data-dev=gb] .bz .gb,body[data-dev=ps5] .bz .ps5,body[data-dev=ps2] .bz .ps2{opacity:1;transition-delay:.25s}
.bz .sd.ds{align-content:end;padding-bottom:20vh}.bz .sw.l{background:#ff3b4e;border-radius:0 0 0 0}.bz .sw.r{background:#16c3e2}
.bz svg{display:block}.bz .mk{position:absolute;opacity:0;transition:opacity .35s}
.bz .hinge{left:0;right:0;top:50%;height:0}.bz .hinge::before,.bz .hinge::after{content:"";position:absolute;top:-54px;width:var(--bl);height:108px;background:#aab0b9;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}.bz .hinge::before{left:0;border-radius:0 10px 10px 0}.bz .hinge::after{right:0;border-radius:10px 0 0 10px}
.bz .lbl{left:0;right:0;font-size:11.5px;font-weight:800;letter-spacing:.04em;text-align:center}
.bz .lbl.t{top:0;height:var(--bt);line-height:var(--bt)}.bz .lbl.b{bottom:0;height:var(--bb);line-height:var(--bb)}
.bz .led{left:16px;top:38%;width:9px;height:9px;border-radius:50%;background:#ff3030;box-shadow:0 0 10px #ff3030;animation:ledb 2.4s ease-in-out infinite!important}@keyframes ledb{50%{background:#a31818;box-shadow:0 0 3px #ff3030}}
.bz .bar5{left:50%;bottom:3px;width:180px;height:4px;margin-left:-90px;border-radius:2px;background:#9cc4ff;box-shadow:0 0 14px #6fa8ff}
.bz .ps2l{right:26px;bottom:2px;display:flex;gap:7px;align-items:center}.bz .ps2l i{width:7px;height:7px;border-radius:50%;background:#35e06a;box-shadow:0 0 8px #35e06a}.bz .ps2l i+i{background:#3b6cff;box-shadow:0 0 8px #3b6cff}
.top{top:var(--bt);left:var(--bl);right:var(--br);inset-inline:var(--bl) var(--br);transition:background .3s,padding .3s,top .5s,left .5s,right .5s}
.hud{left:var(--bl);right:var(--br);bottom:var(--bb);transition:left .5s,right .5s,bottom .5s}
.nav{left:calc(36px + var(--bl))}.toc{padding-bottom:78px}
.swt{bottom:calc(70px + var(--bb))}
main{padding-left:max(40px,calc(250px - (100vw - 1160px)/2 + 40px))}
@media(max-width:1280px){main{padding-left:calc(40px + var(--bl));padding-right:calc(40px + var(--br))}}
@media(max-width:860px){.bz{display:none}.top{top:0;left:0;right:0}.hud{left:0;right:0;bottom:0}main{padding:0 22px}}
'''
def _pad(dark):  # 십자 단추
    c = '#2a2a30' if dark else '#3a3d44'
    return '<svg width="40" height="40" viewBox="0 0 40 40"><path d="M14 2h12v12h12v12H26v12H14V26H2V14h12z" fill="%s" stroke="rgba(0,0,0,.35)"/></svg>' % c
def _btn4(cols, r=6, line=False):  # 네 단추
    pts = [(20, 6), (34, 20), (20, 34), (6, 20)]
    return '<svg width="40" height="40" viewBox="0 0 40 40">%s</svg>' % ''.join(('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="%s" stroke-width="1.6"/>' if line else '<circle cx="%d" cy="%d" r="%d" fill="%s" stroke="rgba(0,0,0,.3)"/>') % (x, y, r, col) for (x, y), col in zip(pts, cols))
def _stick(c='#1b1b1f'): return '<svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="%s" stroke="rgba(0,0,0,.4)" stroke-width="2"/><circle cx="20" cy="20" r="8" fill="none" stroke="rgba(255,255,255,.18)"/></svg>' % c
def _two(c, w=34): return '<svg width="%d" height="64" viewBox="0 0 %d 64"><circle cx="%d" cy="14" r="11" fill="%s" stroke="rgba(0,0,0,.3)"/><circle cx="%d" cy="50" r="11" fill="%s" stroke="rgba(0,0,0,.3)"/></svg>' % (w, w, w // 2, c, w // 2, c)
_BZ = ('<div class="bz" aria-hidden="true">'
 '<div class="sd l ds">%s</div><div class="sd r ds">%s</div><div class="mk hinge ds"></div>'
 '<div class="sd l sw">%s%s</div><div class="sd r sw">%s%s</div>'
 '<div class="sd l psp">%s%s</div><div class="sd r psp">%s</div>'
 '<div class="sd l gb"></div><div class="mk led gb"></div><div class="sd r gb"></div>'
 '<div class="mk lbl t nes" style="color:#a3212b">1 PLAYER</div>'
 '<div class="mk bar5 ps5"></div><div class="mk ps2l ps2"><i></i><i></i></div>'
 '</div>') % (_pad(False), _btn4(['#4b4f57'] * 4, 5),
              _stick('#c9202f'), _btn4(['#a9182a'] * 4, 5), _btn4(['#0e98b3'] * 4, 5), _stick('#0e9ab5'),
              _pad(True), '<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#1c1c22" stroke="rgba(255,255,255,.15)"/></svg>', _btn4(['rgba(255,255,255,.55)'] * 4, 6, True))
_con0 = _con
def _con(s):
    s = _con0(s)
    s = s.replace('<body>', '<body data-dev="ps5">', 1).replace('<canvas id="sys"', _BZ + '<canvas id="sys"', 1)
    s = s.replace('</style>', _cssG + '</style>', 1)
    s = s.replace("hud.dataset.fam=s[2];", "hud.dataset.fam=s[2];document.body.dataset.dev=s[0];")
    return s
