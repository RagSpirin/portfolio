exec(open(os.path.join(ROOT, 'f_console.py'), encoding='utf-8').read())
# E. 무대(12/8): 어두운 바탕, 구역마다 배경과 색이 바뀌고 커서가 조명이 된다. 참고 결: annapurnainteractive.com, brittanychiang.com, contralabs 보고서(세기는 낮춤)
_cssE = BASE + '''
@property --ac{syntax:"<color>";inherits:true;initial-value:#ff5b45}
:root{--bg:#08080a;--tx:#e9e7e2;--mu:#a09d96;--ln:rgba(255,255,255,.14);--ac:#ff5b45;transition:--ac .9s}
html{background:var(--bg)}body{color:var(--tx);font-size:17px;line-height:1.7;background:transparent}
::selection{background:var(--ac);color:#000}
/* 배경 무대 */
#atm{position:fixed;inset:0;z-index:0;overflow:hidden;background:var(--bg);--mx:50vw;--my:40vh}
#atm i{position:absolute;inset:-8%;background:center/cover no-repeat;filter:blur(18px) saturate(1.2);opacity:0;transition:opacity 1.1s ease;will-change:opacity}
#atm i.on{opacity:1}
#atm::after{content:"";position:absolute;inset:0;background:radial-gradient(620px circle at var(--mx) var(--my),rgba(8,8,10,.2),rgba(8,8,10,.62) 55%,rgba(8,8,10,.8))}
#atm b{position:absolute;inset:0;z-index:2;background:radial-gradient(420px circle at var(--mx) var(--my),color-mix(in srgb,var(--ac) 16%,transparent),transparent 70%);mix-blend-mode:screen}
.top,.nav,main,.hero,footer{position:relative;z-index:2}
/* 위 막대 */
.top{position:fixed;inset:0 0 auto 0;z-index:30;display:flex;align-items:center;gap:12px;padding:18px 36px;transition:background .3s,padding .3s}
.top.s{background:rgba(8,8,10,.72);backdrop-filter:blur(14px);padding-block:11px;border-bottom:1px solid var(--ln)}
.top .me{display:flex;align-items:center;gap:12px;font-weight:800;font-size:17px;text-decoration:none}.top .me small{font-weight:500;color:var(--mu);font-size:14.5px}
.top i{flex:1}
.pill{display:inline-flex;align-items:center;gap:9px;padding:10px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.55);background:transparent;color:#fff;font-weight:700;font-size:15px;text-decoration:none;transition:background .2s,color .2s,border-color .2s,transform .2s}
.pill:hover{background:#fff;color:#000;border-color:#fff}.pill:active{transform:scale(.96)}
.pill.k{background:var(--ac);border-color:var(--ac);color:#0a0a0a}.pill.k:hover{background:#fff;border-color:#fff}
.pill svg{width:13px;height:13px}.pill:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--ac);outline-offset:4px}
.pill.big{padding:15px 28px;font-size:17px}
/* 왼쪽 목차 */
.nav{position:fixed;left:36px;top:50%;transform:translateY(-50%);z-index:20;display:grid;gap:4px;transition:opacity .4s}.nav.h{opacity:0;pointer-events:none}
.nav button{all:unset;cursor:pointer;display:flex;align-items:center;gap:14px;padding:8px 0;font-size:15px;font-weight:700;color:#c4c1ba;transition:color .2s}
.nav button::before{content:"";width:26px;height:1px;background:currentColor;transition:width .25s,background .2s,height .2s}
.nav button:hover,.nav button.on{color:#fff}.nav button:hover::before{width:48px}.nav button.on::before{width:64px;height:3px;background:var(--ac)}.nav button.on{font-size:17px;font-weight:800}
/* 첫 화면 */
.hero{height:100vh;min-height:720px;display:grid;grid-template-rows:1fr auto;overflow:hidden;padding:0 72px}
.hero .scr{all:unset;cursor:pointer;position:absolute;right:5vw;top:50%;width:min(60vw,calc((100vh - 250px)*16/9));aspect-ratio:16/9;transform:translateY(-54%);border-radius:10px;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.12);transition:transform .5s cubic-bezier(.2,.7,.2,1),box-shadow .4s}
.hero .scr:hover{transform:translateY(-54%) scale(1.025);box-shadow:0 40px 120px rgba(0,0,0,.7),0 0 0 2px var(--ac)}
.hero .scr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero .scr::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(8,8,10,.82),rgba(8,8,10,.2) 38%,transparent 60%),linear-gradient(0deg,rgba(8,8,10,.6),transparent 30%)}
.hero .scr .cap{position:absolute;right:18px;bottom:16px;z-index:2;display:flex;align-items:center;gap:12px;font-size:14.5px;color:#e9e7e2;text-align:right}.hero .scr .cap b{color:#fff}
.hero .scr .go{position:absolute;right:16px;top:16px;z-index:2;width:46px;height:46px;display:grid;place-items:center;background:var(--ac);color:#0a0a0a;border-radius:6px;transition:transform .3s}.hero .scr:hover .go{transform:scale(1.15)}.hero .scr .go svg{width:16px;height:16px}
.hero .in{position:relative;z-index:3;align-self:center;max-width:620px;pointer-events:none;padding-top:40px}.hero .in *{pointer-events:auto}
.hero .role{font-size:22px;font-weight:700;color:var(--ac);display:flex;align-items:center;gap:16px}.hero .role img{width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:50% 12%;border:2px solid rgba(255,255,255,.7)}
.hero h1{font-size:clamp(88px,10.5vw,164px);line-height:.98;font-weight:800;letter-spacing:-.055em;margin:14px 0 20px -.04em;text-shadow:0 4px 40px rgba(0,0,0,.6)}
.hero .one{font-size:18.5px;max-width:27em;color:#e2dfd8;text-shadow:0 2px 16px rgba(0,0,0,.8)}
.hero .acts{margin-top:28px}
.toc{position:relative;z-index:3;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:0 0 34px}
.toc small{font-size:14px;font-weight:700;color:var(--mu);margin-right:8px}
.toc button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:10px;padding:11px 20px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);font-size:15.5px;font-weight:700;backdrop-filter:blur(8px);transition:background .2s,color .2s,transform .25s,border-color .2s}
.toc button::after{content:"↓";font-size:13px;opacity:.6;transition:transform .2s}
.toc button:hover{background:var(--ac);border-color:var(--ac);color:#0a0a0a;transform:translateY(-4px)}.toc button:hover::after{transform:translateY(3px);opacity:1}
.scrolldn{display:none;position:absolute;left:50%;bottom:18px;z-index:1;width:1px;height:34px;background:linear-gradient(#fff,transparent);animation:dn 1.8s ease-in-out infinite!important}@keyframes dn{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
main{max-width:1160px;margin:0 auto;padding:0 40px 0 max(40px,calc(230px - (100vw - 1160px)/2 + 40px))}
@media(min-width:1700px){main{padding-left:40px}}
/* 강점 */
.brag{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;padding:56px 0 0}
.brag button{all:unset;cursor:pointer;display:block;border-top:1px solid var(--ln);padding:18px 0 0;position:relative;transition:border-color .25s}
.brag button::before{content:"";position:absolute;left:0;top:-1px;height:2px;width:0;background:var(--ac);transition:width .35s}
.brag button:hover::before{width:100%}
.brag b{display:block;font-size:54px;line-height:1.05;font-weight:800;letter-spacing:-.045em;font-variant-numeric:tabular-nums}.brag b i{font-style:normal;font-size:19px;letter-spacing:-.01em;margin-left:5px;font-weight:700}
.brag span{display:block;margin-top:10px;font-size:15.5px;line-height:1.6;color:var(--mu);transition:color .2s}.brag button:hover span{color:var(--tx)}
.brag em{display:inline-block;margin-top:12px;font-style:normal;font-size:14px;font-weight:700;color:var(--ac)}.brag em::after{content:" ↓";display:inline-block;transition:transform .2s}.brag button:hover em::after{transform:translateY(4px)}
/* 구역 */
section{padding-top:150px;scroll-margin-top:0}
h2{font-size:clamp(54px,6.2vw,92px);line-height:1.02;font-weight:800;letter-spacing:-.05em;margin-bottom:54px}
h2 small{display:block;font-size:17px;font-weight:700;letter-spacing:0;color:var(--ac);margin-bottom:14px}
.h3{font-size:30px;font-weight:800;letter-spacing:-.035em;margin:96px 0 28px}
.rv{opacity:0;transform:translateY(26px);transition:opacity .6s ease,transform .6s cubic-bezier(.2,.7,.2,1)}.rv.in{opacity:1;transform:none}
/* 프로젝트 */
.pj{padding:0 0 110px}.pj+.pj{padding-top:10px}
.pj .hd{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:44px;align-items:center}
.media{all:unset;cursor:pointer;display:block;position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:6px;background:#111;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.media img,.media video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1),opacity .4s}
.media video{opacity:0}.media.pv video{opacity:1}.media:hover img,.media:hover video{transform:scale(1.04)}
.media .pill{position:absolute;left:20px;bottom:20px;pointer-events:none;background:rgba(8,8,10,.55);backdrop-filter:blur(8px)}.media:hover .pill{background:var(--ac);border-color:var(--ac);color:#000}.media{transition:transform .45s cubic-bezier(.2,.7,.2,1),box-shadow .3s}.media:hover{transform:scale(1.045);box-shadow:0 30px 90px rgba(0,0,0,.7),0 0 0 2px var(--ac)}.media::after{content:"↗";position:absolute;right:0;top:0;width:44px;height:44px;display:grid;place-items:center;font-size:20px;font-weight:800;background:var(--ac);color:#0a0a0a;border-radius:0 6px 0 8px;opacity:0;transform:scale(.6);transform-origin:100% 0;transition:.25s}.media:hover::after{opacity:1;transform:none}div.media::after{display:none}div.media:hover{transform:none;box-shadow:0 30px 80px rgba(0,0,0,.55)}
div.media{cursor:default}
.pj h3{font-size:clamp(40px,4.4vw,64px);line-height:1.05;font-weight:800;letter-spacing:-.045em;color:var(--ac)}
.pj .sub{font-weight:700;font-size:17px;margin-top:10px}.pj .d{margin:14px 0 20px;color:#d2cfc8}
.pj dl{display:grid;grid-template-columns:auto 1fr;gap:7px 18px;font-size:15px;border-top:1px solid var(--ln);padding-top:16px}.pj dt{color:var(--mu);font-weight:600}
.acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.duty{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;margin-top:44px}.duty.n3{grid-template-columns:repeat(3,minmax(0,1fr))}.duty.n2{grid-template-columns:repeat(2,minmax(0,1fr))}
.duty div{border-top:1px solid var(--ln);padding-top:16px}.duty h4{font-size:16.5px;font-weight:800;margin-bottom:10px}
.duty ul,.sk ul,.tl ul{display:grid;gap:8px;font-size:15px;line-height:1.6;color:#cfccc5}
.duty li,.sk li,.tl li li,.ax li{position:relative;padding-left:15px}.duty li::before,.sk li::before,.tl li li::before,.ax li::before{content:"";position:absolute;left:0;top:.72em;width:5px;height:5px;border-radius:50%;background:var(--ac)}
.ax dl{grid-template-columns:76px 1fr}.ax ul{display:grid;gap:4px}
/* 주요 역량 */
.sks{display:grid}.sk{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,5fr) minmax(0,4fr);gap:36px;padding:38px 0;border-top:1px solid var(--ln);transition:opacity .3s}
.sks:hover .sk:not(:hover){opacity:.38}
.sk h3{font-size:34px;line-height:1.15;font-weight:800;letter-spacing:-.04em;transition:color .25s}.sk:hover h3{color:var(--ac)}
.sk .ln{font-size:15.5px;line-height:1.6;color:var(--mu);margin-top:10px}
.sk figure{margin:0}.sk .im{display:grid;gap:8px;grid-auto-flow:column;grid-auto-columns:1fr}.sk .im img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:4px;background:#fff;filter:saturate(.75) brightness(.8);transition:filter .3s,transform .5s}.sk:hover .im img{filter:none}.sk .im.one img{aspect-ratio:16/9}.sk .im img[src$=".png"]{object-fit:contain}
.sk figcaption{font-size:13.5px;line-height:1.5;color:var(--mu);margin-top:10px}
/* 타임라인 */
.tl{padding:0;margin:0;list-style:none;display:grid}.tl>li{display:grid;grid-template-columns:190px 1fr;gap:28px;padding:26px 24px;margin:0 -24px;border-radius:8px;transition:background .25s,opacity .25s;position:relative}
.tl:hover>li:not(:hover){opacity:.42}.tl>li:hover{background:rgba(255,255,255,.055)}
.tl .when{font-size:14px;font-weight:700;color:var(--mu);padding-top:7px;font-variant-numeric:tabular-nums}.tl .when small{display:block;color:var(--ac);font-size:13.5px;margin-top:2px}
.tl h3{font-size:24px;font-weight:800;letter-spacing:-.03em;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;transition:color .25s}.tl>li:hover h3{color:var(--ac)}.tl h3 small{font-size:15px;font-weight:600;color:var(--mu)}
.tl ul{margin-top:10px}.tl .pill{margin-top:16px;padding:7px 16px;font-size:14px}
.tl>li:not(:last-child)::after{content:"↓";position:absolute;left:24px;bottom:-9px;font-size:14px;color:var(--mu)}
.tools{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 28px}.tools div{border-top:1px solid var(--ln);padding-top:14px}
.tools h4{font-size:14.5px;font-weight:700;color:var(--mu);margin-bottom:12px}.tools ul{display:flex;flex-wrap:wrap;gap:8px}.tools li{display:flex;align-items:center;gap:7px;font-size:14px;font-weight:700;padding:5px 12px 5px 8px;background:#ecebe7;color:#111;border-radius:999px;transition:transform .2s}.tools li:hover{transform:translateY(-3px)}.tools img{width:17px;height:17px;object-fit:contain}
/* 플레이 스토리, 영화, 책 */
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-bottom:60px}.stats div{border-top:1px solid var(--ln);padding-top:14px}
.stats small,.nums small{display:block;font-size:14px;font-weight:600;color:var(--mu)}.stats b,.nums b{display:block;font-size:56px;line-height:1.1;font-weight:800;letter-spacing:-.045em;font-variant-numeric:tabular-nums;margin-top:4px}.stats b i,.nums b i{font-style:normal;font-size:18px;font-weight:700;margin-left:5px;letter-spacing:0}
.story{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:44px;align-items:start}.story h3{font-size:44px;line-height:1.12;font-weight:800;letter-spacing:-.045em}.story h3 small{display:block;font-size:16px;font-weight:700;color:var(--ac);letter-spacing:0;margin-bottom:8px}.story p{font-size:18px;color:#d9d6cf}
.story .nums{display:flex;gap:36px;margin-top:22px}.story .nums a{font-size:14px;font-weight:700;color:var(--ac)}
.shelf .hint{display:inline-flex;align-items:center;gap:10px;font-size:15px;font-weight:700;color:#fff;margin-bottom:22px}.shelf .hint::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 0 var(--ac);animation:ping 1.6s ease-out infinite!important}@keyframes ping{to{box-shadow:0 0 0 12px transparent}}
.shelf .row{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:16px}
.shelf .row button{all:unset;cursor:pointer;display:block;position:relative;transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .3s}
.shelf .row img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:4px;box-shadow:0 18px 40px rgba(0,0,0,.5);transition:box-shadow .3s,filter .3s;filter:brightness(.82)}
.shelf .row span{display:block;padding-top:12px}.shelf .row b{display:block;font-size:14.5px;line-height:1.35}.shelf .row i{font-style:normal;font-size:13.5px;font-weight:700;color:var(--mu);transition:color .2s}
.shelf .row:hover button:not(:hover){opacity:.28}
.shelf .row button:hover{transform:scale(1.3);z-index:5}.shelf .row button:hover span{opacity:0}.shelf .row button span{transition:opacity .2s}.shelf .row button:hover img{box-shadow:0 30px 70px rgba(0,0,0,.75)}.shelf .row button:hover img,.shelf .row button[aria-pressed=true] img{filter:none}
.shelf .row button[aria-pressed=true] img{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ac),0 24px 50px rgba(0,0,0,.6)}.shelf .row button[aria-pressed=true] i{color:var(--ac)}
.shelf .row button::after{content:"↓";position:absolute;right:0;top:0;width:34px;height:34px;display:grid;place-items:center;font-size:17px;font-weight:800;background:var(--ac);color:#0a0a0a;border-radius:0 4px 0 6px;opacity:0;transform:scale(.6);transform-origin:100% 0;transition:.25s}.shelf .row button:hover::after{opacity:1;transform:none}.shelf .row button[aria-pressed=true]::after{content:"읽는 중";width:auto;padding:0 10px;font-size:12.5px;opacity:1;transform:none}
.note{margin-top:40px;display:grid;grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:44px;border-top:1px solid var(--ln);padding-top:28px;animation:nin .45s ease!important}@keyframes nin{from{opacity:0;transform:translateY(14px)}}
.note[hidden]{display:none}.note h4{font-size:32px;line-height:1.15;font-weight:800;letter-spacing:-.04em}.note .by{font-size:15px;color:var(--mu);margin-top:4px}.note .ab{font-size:15px;line-height:1.6;color:var(--mu);margin-top:14px}
.note .keys{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}.note .keys li{font-size:13px;font-weight:700;padding:2px 10px;border:1px solid var(--ln);border-radius:999px}.note a{display:inline-block;margin-top:14px;font-size:14.5px;font-weight:700;color:var(--ac)}.note>p{font-size:18px;line-height:1.8;color:#e4e1da}
/* 목표, 연락 */
.goalp{font-size:clamp(40px,4.6vw,68px);line-height:1.22;font-weight:800;letter-spacing:-.045em;max-width:17em}
.sub{font-size:15px;font-weight:700;color:var(--mu);margin:72px 0 18px}
.goty{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}.goty li{cursor:default;transition:opacity .3s,transform .35s}.goty:hover li:not(:hover){opacity:.4}.goty li:hover{transform:scale(1.18);z-index:3}
.goty img{width:100%;aspect-ratio:3/2;object-fit:cover;border-radius:4px}.goty small{display:block;font-size:13px;font-weight:800;color:var(--ac);margin-top:10px}.goty b{font-size:14px;line-height:1.35;display:block}
.ct{margin-top:140px;border-top:1px solid var(--ln);padding:44px 0 90px;display:grid;grid-template-columns:1fr 1fr auto;gap:36px;align-items:end}
.ct small{display:block;font-size:14px;font-weight:600;color:var(--mu)}.ct>div>a{font-size:clamp(26px,2.6vw,38px);font-weight:800;letter-spacing:-.03em;text-decoration:none;transition:color .2s}.ct>div>a:hover{color:var(--ac)}.ct .pd{display:flex;gap:10px}
/* 창 */
.cd{border:1px solid var(--ln);border-radius:10px;padding:0;width:min(460px,92vw);background:#121214;color:var(--tx);box-shadow:0 40px 120px rgba(0,0,0,.7)}.cd::backdrop{background:rgba(0,0,0,.7);backdrop-filter:blur(6px)}
.cd h3{font-size:20px;font-weight:800;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ln)}.cd h3 button{all:unset;cursor:pointer;font-size:14px;font-weight:700;color:var(--mu)}
.cd dl{padding:6px 22px 18px}.cd dl div{display:grid;grid-template-columns:1fr auto;gap:2px 14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--ln)}.cd dl div:last-child{border:0}.cd dt{grid-column:1/-1;font-size:13.5px;color:var(--mu)}.cd dd{font-size:21px;font-weight:800}.cd dd a{text-decoration:none}.cd .pill{padding:6px 14px;font-size:13.5px}
.vd{border-radius:8px;overflow:hidden}.vd button{border-radius:999px}
@media(max-width:1280px){.nav{display:none}main{padding-left:40px}}
@media(max-width:860px){.hero{padding:0 22px;height:auto;min-height:0;grid-template-rows:auto}.hero .scr{position:relative;right:0;top:0;transform:none;width:100%;margin-top:84px;order:-1}.hero .scr:hover{transform:none}.brag,.stats{grid-template-columns:1fr 1fr}.pj .hd,.sk,.story,.note,.ct{grid-template-columns:1fr}.duty,.duty.n3,.tools{grid-template-columns:1fr 1fr}.tl>li{grid-template-columns:1fr;gap:6px}.shelf .row,.goty{grid-template-columns:repeat(3,1fr)}main{padding:0 22px}.top{padding:12px 18px}.top .g,.top .me small{display:none}section{padding-top:96px}}
'''
SEC_E = [('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '경력과 교육'), ('play', '플레이 스토리'), ('films', '영화와 시리즈'), ('books', '책'), ('goal', '목표와 연락')]
ACC = dict(hero='#ff5b45', cc='#ff5b45', pb='#b08cff', gl='#6fdc8c', ax='#7cc4ff', skills='#ffb547', career='#e9e7e2', play='#5fd0c5', films='#f4c95d', books='#d9b48f', goal='#ffd166')
_jsE = r'''<script>
(()=>{const $=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,atm=document.getElementById('atm'),L=$('i',atm);let cur='',k=0;
const setAtm=(img,ac)=>{if(ac)root.style.setProperty('--ac',ac);if(img===cur)return;cur=img;const n=L[k^=1],o=L[k^1];n.style.backgroundImage=img?'url("'+img+'")':'none';n.classList.add('on');o.classList.remove('on')};
/* 커서 조명 */
let mx=innerWidth/2,my=innerHeight*.4,tx=mx,ty=my,raf=0;const tick=()=>{mx+=(tx-mx)*.14;my+=(ty-my)*.14;atm.style.setProperty('--mx',mx+'px');atm.style.setProperty('--my',my+'px');raf=Math.abs(tx-mx)+Math.abs(ty-my)>.5?requestAnimationFrame(tick):0};
addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
/* 구역이 바뀌면 배경과 색이 바뀐다 */
const zones=$('[data-atm]');let lock=null,sr=0;
const pick=()=>{sr=0;document.querySelector('.top').classList.toggle('s',scrollY>40);document.querySelector('.nav').classList.toggle('h',scrollY<innerHeight*.7);if(lock){const r=lock.el.getBoundingClientRect();if(r.bottom<innerHeight*.2||r.top>innerHeight*.8)lock=null;else return}
 const y=innerHeight*.5;let z=null;for(const el of zones){const r=el.getBoundingClientRect();if(r.top<=y&&r.bottom>=y)z=el}if(z)setAtm(z.dataset.atm,z.dataset.ac)};
addEventListener('scroll',()=>{if(!sr)sr=requestAnimationFrame(pick)},{passive:true});pick();
/* 표지나 장면을 고르면 그 그림이 배경이 된다 */
$('.shelf').forEach(sh=>{const sec=sh.closest('section');$('[data-i]',sh).forEach(b=>b.addEventListener('click',()=>{const im=b.querySelector('img').src;lock={el:sh};setAtm(im,sec.dataset.ac)}))});
$('.goty li').forEach(li=>li.addEventListener('pointerenter',()=>{lock={el:li.parentNode};setAtm(li.querySelector('img').src)}));
/* 프로젝트 화면: 올리면 바로 재생 */
$('.media[data-pv]').forEach(m=>{let v;m.addEventListener('pointerenter',()=>{if(!v){v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.src=m.dataset.pv;m.insertBefore(v,m.querySelector('.pill'))}v.play().then(()=>m.classList.add('pv')).catch(()=>{})});m.addEventListener('pointerleave',()=>{m.classList.remove('pv');v&&v.pause()})});
/* 등장, 숫자 */
const cnt=el=>{const n=el.firstChild;if(!n||n.nodeType!==3)return;const m=n.nodeValue.match(/^(\D*?)([\d,]+)$/);if(!m)return;const to=+m[2].replace(/,/g,''),t0=performance.now(),f=()=>{const a=Math.min(1,(performance.now()-t0)/900),v=Math.round(to*(1-Math.pow(1-a,3)));n.nodeValue=m[1]+v.toLocaleString('en-US');if(a<1)requestAnimationFrame(f)};f()};
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;x.target.classList.add('in');io.unobserve(x.target);if(x.target.matches('.brag button,.stats div,.nums div'))$('b',x.target).forEach(cnt)}),{rootMargin:'0px 0px -7% 0px'});
$('h2,.h3,.pj .hd,.duty div,.sk,.tl>li,.tools div,.stats div,.nums div,.story,.shelf .row button,.goalp,.goty li,.ct,.brag button').forEach(el=>{el.classList.add('rv');const s=[...el.parentNode.children].indexOf(el);if(el.matches('.brag button,.duty div,.stats div,.shelf .row button,.goty li,.tools div'))el.style.transitionDelay=s*60+'ms';el.addEventListener('transitionend',()=>el.style.transitionDelay='',{once:true});io.observe(el)});
/* 연락 창 */
const c=document.querySelector('.cd');$('[data-contact]').forEach(x=>x.addEventListener('click',()=>c.showModal()));c.querySelector('[data-cx]').onclick=()=>c.close();c.addEventListener('click',e=>{if(e.target===c)c.close()});$('[data-copy]',c).forEach(x=>x.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(x.dataset.copy);x.textContent='복사됨'});
})();
</script>'''
def _e():
    PDF_L, PDF_P = A + 'pdf/joo-hyungrak-portfolio-landscape.pdf', A + 'pdf/joo-hyungrak-portfolio-portrait.pdf'
    p0 = PR[0]
    b = '<div id="atm" aria-hidden="true"><i></i><i></i><b></b></div>'
    b += '<header class="top"><a class="me" href="#">%s<small>게임 기획자</small></a><i></i><a class="pill g" href="%s" download>%s PDF 가로</a><a class="pill g" href="%s" download>%s PDF 세로</a><button class="pill k" data-contact>연락하기</button></header>' % (NAME, PDF_L, _dl, PDF_P, _dl)
    b += '<nav class="nav" aria-label="구역 이동">%s</nav>' % ''.join('<button type="button" data-go="%s">%s</button>' % s for s in SEC_E)
    b += '<div class="hero" data-atm="%s%s" data-ac="%s"><button type="button" class="scr" data-v="%s%s" aria-label="커튼콜 플레이 영상을 소리와 함께 보기"><video autoplay muted loop playsinline preload="auto" poster="%s%s" src="%s%s"></video><span class="go">%s</span><span class="cap"><span><b>커튼콜</b>, 팀장으로 만든 협동 서커스 탈출 게임<br>누르면 소리와 함께 처음부터 봅니다</span></span></button>' % (A, p0['img'], ACC['hero'], A, p0['v'], A, p0['img'], A, p0['v'], _play)
    b += '<div class="in"><p class="role"><img src="../../assets/joo-portrait.webp" alt="">%s</p><h1>%s</h1><p class="one">%s</p><div class="acts"><button class="pill k big" data-v="%s%s">%s 플레이 영상 보기</button><button class="pill big" data-contact>연락하기</button></div></div>' % (ROLE, NAME, e(ONE), A, p0['v'], _play)
    b += '<div class="toc"><small>바로 가기</small>%s</div></div>' % ''.join('<button type="button" data-go="%s">%s</button>' % x for x in SEC_E)
    b += '<main><div class="brag">%s</div>' % ''.join('<button type="button" data-go="%s"><b>%s</b><span>%s</span><em>%s</em></button>' % (g, n, e(t), l) for n, t, g, l in BRAG)
    pj = ''
    for k, p in enumerate(PR):
        ac = [ACC['cc'], ACC['pb'], ACC['gl']][k]
        media = ('<button type="button" class="media" data-v="%s%s" data-pv="%s%s" aria-label="%s 플레이 영상 보기"><img src="%s%s" alt="" loading="lazy"><span class="pill">%s 플레이 영상 보기</span></button>' % (A, p['v'], A, p['v'], e(p['t']), A, p['img'], _play)) if p['v'] else '<div class="media"><img src="%s%s" alt="" loading="lazy"></div>' % (A, p['img'])
        extra = '<a class="pill" href="https://youtu.be/BcirzU4BLig" target="_blank" rel="noopener">유튜브에서 보기</a>' if p['t'].startswith('DOLL') else ('<a class="pill" href="https://drive.google.com/drive/folders/1nY7pFpd959c3cjdBxQ5fDnqlyLNOH_pG" target="_blank" rel="noopener">기획서 원본 보기</a>' if k == 0 else '')
        pj += '<article class="pj" data-atm="%s%s" data-ac="%s"><div class="hd">%s<div><h3>%s</h3><p class="sub">%s</p><p class="d">%s</p><dl>%s</dl><div class="acts"><a class="pill k" href="%s%s">%s</a>%s</div></div></div><div class="duty n%d">%s</div></article>' % (A, p['img'], ac, media, e(p['t']), e(p['s']), e(p['d']), ''.join('<dt>%s</dt><dd>%s</dd>' % m for m in p['meta']), A, p['link'], p['ll'], extra, len(p['duty']), ''.join('<div><h4>%s</h4>%s</div>' % (h, ul(li)) for h, li in p['duty']))
    pj += '<article class="pj ax" data-atm="%s%s" data-ac="%s"><div class="hd"><a class="media" href="%s%s" aria-label="분석서 읽기"><img src="%s%s" alt="" loading="lazy"><span class="pill">분석서 읽기</span></a><div><h3>%s</h3><p class="sub">분석서, %s</p><p class="d">%s</p><dl>%s</dl><div class="acts"><a class="pill k" href="%s%s">분석서 읽기</a></div></div></div></article>' % (A, AXE['img'], ACC['ax'], A, AXE['link'], A, AXE['img'], AXE['t'], AXE['s'], AXE['d'], ''.join('<dt>%s</dt><dd>%s</dd>' % (k, ul(v) if len(v) > 1 else e(v[0])) for k, v in AXE['rows']), A, AXE['link'])
    b += '<section id="projects" data-atm="%s%s" data-ac="%s"><h2><small>직접 기획하고 만든 것</small>프로젝트</h2>%s</section>' % (A, p0['img'], ACC['cc'], pj)
    b += '<section id="skills" data-atm="%s%s" data-ac="%s"><h2><small>다섯 가지, 근거와 함께</small>주요 역량</h2><div class="sks">%s</div></section>' % (A, SK[0][3][0], ACC['skills'], ''.join('<article class="sk" data-atm="%s%s" data-ac="%s"><div><h3>%s</h3><p class="ln">%s</p></div>%s<figure><div class="im%s">%s</div><figcaption>%s</figcaption></figure></article>' % (A, im[-1] if not im[0].endswith('.png') else 'curtaincall/assets/m3-route.webp', ACC['skills'], n, e(l), ul(bl), ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (A, i) for i in im), e(cp)) for n, l, bl, im, cp in SK))
    tl = ''.join('<li><p class="when">%s<small>%s</small></p><div><h3>%s<small>%s</small></h3>%s%s</div></li>' % (t.replace(' — ', ' – ') or '2026.02 졸업', k, e(o), e(r.replace(', 2026.02 졸업', '')), ul(li), ('<a class="pill" href="%s%s">%s 보기</a>' % (A, l[1], l[0])) if l else '') for k, o, r, t, li, l in TL)
    b += '<section id="career" data-atm="%sstudent-council/orientation-stage-solo.webp" data-ac="%s"><h2><small>최근 순서로</small>경력, 경험, 교육</h2><ol class="tl">%s</ol><h3 class="h3">활용 가능한 도구</h3><div class="tools">%s</div></section>' % (A, ACC['career'], tl, ''.join('<div><h4>%s</h4><ul>%s</ul></div>' % (c, ''.join('<li><img src="%sassets/skills/%s" alt="">%s</li>' % (A, f, n) for n, f in it)) for c, it in TOOLS))
    b += '<section id="play" data-atm="%s%s" data-ac="%s"><h2><small>여덟 살부터 지금까지</small>플레이 스토리</h2><div class="stats"><div><small>Steam 누적 플레이 시간</small><b>약 5,461<i>시간</i></b></div><div><small>Steam 라이브러리 게임</small><b>501<i>개</i></b></div><div><small>PlayStation (PS2, PS4, PS5)</small><b>50<i>개 이상</i></b></div><div><small>닌텐도와 고전 콘솔 게임</small><b>40<i>개 이상</i></b></div></div><div class="story"><h3><small>게임은 저에게</small>%s</h3><p>%s</p></div><h3 class="h3">기획의 밑거름이 된 게임</h3>%s</section>' % (A, P_GAMES[0]['img'], ACC['play'], PLAY_H, e(PLAY_T), _shelf(P_GAMES, '표지를 눌러 보세요. 배경이 그 게임으로 바뀌고, 거기서 배운 것이 아래에 펼쳐집니다.'))
    b += '<section id="films" data-atm="%s%s" data-ac="%s"><h2><small>이야기 공부</small>감상한 영화와 시리즈</h2><div class="story"><div><h3><small>영화와 시리즈는 저에게</small>이야기 공부</h3><div class="nums"><div><small>영화</small><b>814<i>편</i></b></div><div><small>시리즈</small><b>93<i>편</i></b></div></div><a class="pill" style="margin-top:18px" href="https://pedia.watcha.com/ko/users/6NW5QGZQwq1Yo" target="_blank" rel="noopener">왓챠피디아에서 보기</a></div><p>%s</p></div><h3 class="h3">이야기와 상상력을 키운 영화와 시리즈</h3>%s</section>' % (A, P_FILMS[0]['img'], ACC['films'], e(FILM_T), _shelf(P_FILMS, '포스터를 눌러 보세요. 글이 아래에 펼쳐집니다.'))
    b += '<section id="books" data-atm="%s%s" data-ac="%s"><h2><small>나와 대화하는 시간</small>읽은 책</h2><div class="story"><h3><small>책은 저에게</small>나와 대화하는 시간</h3><p>%s</p></div><h3 class="h3">기획에 영향을 준 책</h3>%s</section>' % (A, P_BOOKS[0]['img'], ACC['books'], e(BOOK_T), _shelf(P_BOOKS, '표지를 눌러 보세요. 글이 아래에 펼쳐집니다.'))
    b += '<section id="goal" data-atm="%sassets/play-records/closing-elden-ring.webp" data-ac="%s"><h2><small>앞으로의 목표</small></h2><p class="goalp">%s</p><p class="sub">그 무대에 먼저 선 게임들, 더 게임 어워드 ‘올해의 게임’ 수상작</p><ul class="goty">%s</ul>' % (A, ACC['goal'], GOAL, ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><small>%s 올해의 게임</small><b>%s</b></li>' % (A, c, y, n) for y, n, c in GOTY))
    b += '<div class="ct" id="contact"><div><small>전화</small><a href="tel:%s">%s</a></div><div><small>이메일</small><a href="mailto:%s">%s</a></div><div class="pd"><a class="pill" href="%s" download>%s PDF 가로</a><a class="pill" href="%s" download>%s PDF 세로</a></div></div></section></main>' % (tel.replace('-', ''), tel, mail, mail, PDF_L, _dl, PDF_P, _dl)
    b += '<dialog class="cd"><h3>연락하기<button type="button" data-cx>닫기</button></h3><dl><div><dt>전화</dt><dd><a href="tel:%s">%s</a></dd><button type="button" class="pill" data-copy="%s">복사</button></div><div><dt>이메일</dt><dd><a href="mailto:%s">%s</a></dd><button type="button" class="pill" data-copy="%s">복사</button></div></dl></dialog>' % (tel.replace('-', ''), tel, tel, mail, mail, mail)
    s = page('주형락, 게임 기획자 포트폴리오', '<style>%s</style>' % _cssE, b).replace('</body>', _jsE + '</body>')
    write('stage', _con(s))
_e()
