# B. 기획 노트: 플레이하며 본 것을 적고, 적은 것을 기획으로 옮기는 사람
_cssb = BASE + '''
:root{--ink:#18223d;--pen:#2347c9;--hl:#ffe45c;--line:#c5d2ea;--paper:#fcfdff;--desk:#27324a}
body{background:var(--desk);color:var(--ink);font-size:17px;line-height:1.7}
.hand{font-family:"Nanum Pen Script",cursive;color:var(--pen);font-weight:400;line-height:1.15}
.sheet{position:relative;max-width:1180px;margin:44px auto 80px;background:radial-gradient(circle,var(--line) 1.3px,transparent 1.6px) 0 0/26px 26px,var(--paper);box-shadow:0 2px 0 #dfe6f3,0 4px 0 #fff,0 6px 0 #dfe6f3,0 30px 60px rgba(0,0,0,.45);padding:0 72px 90px 124px}
.sheet::before{content:"";position:absolute;left:92px;top:0;bottom:0;width:2px;background:#f2a9b8}
.sheet::after{content:"";position:absolute;left:30px;top:0;bottom:0;width:30px;background:radial-gradient(circle at 50% 50%,var(--desk) 9px,transparent 10px) 0 18px/30px 66px}
/* 색인 탭 */
.tabs{position:fixed;right:max(8px,calc(50% - 590px - 118px));top:150px;z-index:10;display:grid;gap:8px}
.tabs button{all:unset;cursor:pointer;box-sizing:border-box;width:118px;padding:11px 12px 11px 16px;font-size:15px;font-weight:700;color:var(--ink);background:var(--c);border-radius:0 8px 8px 0;box-shadow:inset 6px 0 6px -6px rgba(0,0,0,.35),0 3px 6px rgba(0,0,0,.25);transition:transform .12s;transform:translateX(-14px)}
.tabs button:hover{transform:translateX(-6px)}.tabs button.on{transform:none;font-weight:800}
.tabs button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.tabs .mail{background:var(--ink);color:#fff;margin-top:14px}
mark{background:linear-gradient(transparent 55%,var(--hl) 55% 92%,transparent 92%);color:inherit;padding:0 .1em}
/* 첫 화면 */
.hero{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:56px;padding:84px 0 30px;align-items:start}
.hero .hand.top{font-size:48px}
.hero h1{font-size:120px;line-height:1.02;font-weight:800;letter-spacing:-.06em;margin:6px 0 4px}
.hero .role{font-size:30px;font-weight:800;letter-spacing:-.03em}
.hero .one{font-size:19px;max-width:27em;margin-top:22px}
.acts{display:flex;gap:14px;flex-wrap:wrap;margin-top:28px;align-items:center}
.btn{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border:2px solid var(--ink);border-radius:255px 18px 225px 18px/18px 225px 18px 255px;background:#fff;color:var(--ink);font-weight:700;font-size:16px;text-decoration:none}
.btn:hover{background:var(--hl)}.btn.k{background:var(--ink);color:#fff}.btn.k:hover{background:var(--pen)}.btn:focus-visible{outline:3px solid var(--pen);outline-offset:3px}
.photo{position:relative;background:#fff;padding:12px 12px 16px;box-shadow:0 8px 22px rgba(24,34,61,.22);transform:rotate(2.2deg)}
.photo img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 20%}
.photo p{font-size:34px;text-align:center;margin-top:8px}
.tape{position:absolute;width:110px;height:30px;background:rgba(255,228,92,.75);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.photo .tape{left:50%;top:-14px;margin-left:-55px;transform:rotate(-4deg)}
.stick{display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin:44px 0 10px}
.stick div{padding:16px 16px 18px;background:#ffef9e;box-shadow:0 6px 12px rgba(24,34,61,.18);transform:rotate(var(--r))}
.stick div:nth-child(2){background:#c9f0d8}.stick div:nth-child(3){background:#ffd3dc}.stick div:nth-child(4){background:#cfe1ff}
.stick small{display:block;font-size:14px;font-weight:700}.stick b{display:block;font-size:38px;line-height:1.15;font-weight:800;letter-spacing:-.04em}.stick b i{font-style:normal;font-size:17px;margin-left:3px}
/* 구역 */
section{padding-top:92px;scroll-margin-top:10px}
h2{font-size:48px;line-height:1.2;font-weight:800;letter-spacing:-.045em;display:inline;background:linear-gradient(transparent 58%,var(--hl) 58% 94%,transparent 94%);padding:0 .12em}
.h2w{margin-bottom:34px;display:flex;align-items:baseline;gap:18px;flex-wrap:wrap}.h2w .hand{font-size:40px}
/* 개인 이력 */
.car{display:grid;gap:0}.car>div{display:grid;grid-template-columns:110px 1fr;gap:20px;padding:18px 0;border-top:1.5px dashed #9fb0d0}
.car dt{font-weight:800}.car h3{font-size:22px;font-weight:800;letter-spacing:-.03em;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}.car h3 small{font-size:15px;font-weight:600;color:#55607c}.car h3 time{margin-left:auto;font-size:15px;font-weight:600;color:#55607c}
.car ul{margin-top:6px}li.c{position:relative;padding-left:26px}li.c::before{content:"";position:absolute;left:2px;top:.42em;width:14px;height:9px;border-left:2.5px solid var(--pen);border-bottom:2.5px solid var(--pen);transform:rotate(-48deg) skew(-6deg)}
.car a{font-weight:700;display:inline-block;margin-top:6px}
/* 주요 역량 */
.sk{display:grid;grid-template-columns:minmax(0,11fr) minmax(0,9fr);gap:44px;padding:30px 0 36px;border-top:1.5px dashed #9fb0d0;align-items:start}
.sk h3{font-size:30px;font-weight:800;letter-spacing:-.04em}.sk .ln{font-size:19px;font-weight:600;margin:8px 0 16px}
.sk ul{display:grid;gap:8px}
.sk figure{margin:6px 0 0;position:relative;background:#fff;padding:10px 10px 6px;box-shadow:0 8px 20px rgba(24,34,61,.2);transform:rotate(var(--r))}
.sk .im{display:grid;gap:8px;grid-auto-flow:column;grid-auto-columns:1fr}.sk .im img{width:100%;aspect-ratio:4/3;object-fit:cover}.sk .im img[src$=".png"]{object-fit:contain}.sk .im.one img{aspect-ratio:16/9}
.sk figcaption{font-size:30px;padding:8px 6px 4px}
.sk figure .tape{left:-26px;top:10px;transform:rotate(-38deg);width:90px}.sk figure .tape.b{left:auto;right:-26px;top:10px;transform:rotate(38deg)}
/* 프로젝트 */
.pj{padding:30px 0 40px;border-top:1.5px dashed #9fb0d0}
.pj .hd{display:grid;grid-template-columns:minmax(0,10fr) minmax(0,10fr);gap:44px;align-items:start}
.pj .shot{position:relative;background:#fff;padding:10px;box-shadow:0 8px 20px rgba(24,34,61,.2);transform:rotate(-1.2deg)}.pj .shot img{width:100%;aspect-ratio:16/10;object-fit:cover}
.pj .shot .tape{left:50%;margin-left:-55px;top:-14px;transform:rotate(3deg)}
.pj .shot .btn{position:absolute;left:24px;bottom:24px}
.pj h3{font-size:40px;font-weight:800;letter-spacing:-.045em;line-height:1.15}.pj .sub{font-size:36px}.pj .d{margin:10px 0 16px}
.pj dl{display:grid;grid-template-columns:auto 1fr;gap:5px 18px;font-size:15.5px}.pj dt{font-weight:800}
.duty{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 44px;margin-top:34px}
.duty h4{font-size:18px;font-weight:800;margin-bottom:6px}.duty h4 span{background:linear-gradient(transparent 55%,#c9f0d8 55%)}.duty ul{display:grid;gap:5px;font-size:16px}
/* 플레이 스토리 */
.story{display:grid;grid-template-columns:230px 1fr;gap:30px;border-top:1.5px dashed #9fb0d0;padding-top:26px}.story h3{font-size:28px;font-weight:800;letter-spacing:-.04em}.story h3 small{display:block;font-size:34px}
.covers{display:grid;grid-template-columns:repeat(6,1fr);gap:22px;margin-top:44px}
.covers li{background:#fff;padding:8px 8px 10px;box-shadow:0 6px 16px rgba(24,34,61,.2);transform:rotate(var(--r))}
.covers img{width:100%;aspect-ratio:2/3;object-fit:cover}.covers b{display:block;font-size:14.5px;line-height:1.35;margin-top:8px}.covers span{font-size:29px;display:block}
/* 목표 */
.goal p{font-size:36px;line-height:1.5;font-weight:800;letter-spacing:-.04em;max-width:21em}
.ct{display:flex;gap:44px;margin-top:44px;font-size:20px;font-weight:700;border-top:1.5px dashed #9fb0d0;padding-top:24px}.ct small{display:block;font-size:14px;color:#55607c}
[data-in] mark,[data-in].hl{background-size:0 100%;background-repeat:no-repeat;transition:background-size .5s ease-out!important}
[data-in].in mark,[data-in].in.hl{background-size:100% 100%}
@media(max-width:1460px){.tabs{right:0}.tabs button{width:104px;font-size:14px}}
@media(max-width:900px){.sheet{padding:0 22px 60px 56px;margin:0}.sheet::before{left:42px}.sheet::after{left:6px}.hero,.sk,.pj .hd,.duty,.story{grid-template-columns:1fr}.hero h1{font-size:76px}.stick{grid-template-columns:repeat(2,1fr)}.covers{grid-template-columns:repeat(3,1fr)}.tabs{display:none}h2{font-size:36px}}
'''
def _ulc(items): return '<ul>%s</ul>' % ''.join('<li class="c">%s</li>' % e(i) for i in items) if items else ''
def _b():
    cols = ['#ffe98a', '#c9f0d8', '#ffd3dc', '#cfe1ff', '#e3d5ff']
    b = '<nav class="tabs" aria-label="구역 이동">%s<button type="button" class="mail" data-go="contact">연락하기</button></nav>' % ''.join('<button type="button" data-go="%s" style="--c:%s">%s</button>' % (s[0], cols[i], s[1]) for i, s in enumerate(SEC))
    b += '<div class="sheet"><div class="hero" data-in><div><p class="hand top">기획 노트</p><h1>%s</h1><p class="role"><mark>재미가 먼저인</mark> 게임 기획자</p><p class="one">%s</p><div class="acts"><button class="btn k" data-v="%s%s">▶ 커튼콜 플레이 영상</button><button class="btn" data-go="projects">프로젝트 보기</button></div></div><div class="photo"><span class="tape"></span><img src="%sassets/joo-portrait.webp" alt="주형락"><p class="hand">4인 팀 팀장, 게임 원안과 구현</p></div></div>' % (NAME, e(ONE), A, PR[0]['v'], A)
    b += '<div class="stick"><div style="--r:-2deg"><small>Steam 누적 플레이</small><b>약 5,461<i>시간</i></b></div><div style="--r:1.4deg"><small>라이브러리 게임</small><b>501<i>개</i></b></div><div style="--r:-1deg"><small>감상한 영화</small><b>814<i>편</i></b></div><div style="--r:2deg"><small>팀 프로젝트 팀장</small><b>3<i>회 모두</i></b></div></div>'
    b += '<section id="career"><div class="h2w"><h2>개인 이력</h2></div><dl class="car">%s</dl></section>' % ''.join('<div><dt>%s</dt><dd><h3>%s<small>%s</small><time>%s</time></h3>%s%s</dd></div>' % (k, e(o), e(r), t, _ulc(li), ('<a href="%s%s">%s 보기</a>' % (A, l[1], l[0])) if l else '') for k, o, r, t, li, l in CAREER)
    rot = ['1.6deg', '-1.4deg', '1.1deg', '-1.8deg', '1.3deg']
    b += '<section id="skills"><div class="h2w"><h2>주요 역량</h2></div>%s</section>' % ''.join('<article class="sk"><div><h3>%s</h3><p class="ln">%s</p>%s</div><figure style="--r:%s"><span class="tape"></span><span class="tape b"></span><div class="im%s">%s</div><figcaption class="hand">%s</figcaption></figure></article>' % (n, e(l), _ulc(bl), rot[i], ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (A, x) for x in im), e(cp)) for i, (n, l, bl, im, cp) in enumerate(SK))
    pj = ''
    for p in PR:
        pj += '<article class="pj"><div class="hd"><div class="shot"><span class="tape"></span><img src="%s%s" alt="" loading="lazy">%s</div><div><h3>%s</h3><p class="sub hand">%s</p><p class="d">%s</p><dl>%s</dl><div class="acts"><a class="btn" href="%s%s">%s</a></div></div></div><div class="duty">%s</div></article>' % (A, p['img'], ('<button class="btn k" data-v="%s%s">▶ 플레이 영상</button>' % (A, p['v'])) if p['v'] else '', e(p['t']), e(p['s']), e(p['d']), ''.join('<dt>%s</dt><dd>%s</dd>' % m for m in p['meta']), A, p['link'], p['ll'], ''.join('<div><h4><span>%s</span></h4>%s</div>' % (h, _ulc(li)) for h, li in p['duty']))
    b += '<section id="projects"><div class="h2w"><h2>프로젝트</h2></div>%s</section>' % pj
    crot = ['-2deg', '1.5deg', '-1deg', '2.2deg', '-1.6deg', '1deg']
    b += '<section id="play"><div class="h2w"><h2>플레이 스토리</h2><span class="hand">Steam 약 5,461시간, 501개</span></div><div class="story"><h3><small class="hand">게임은 저에게</small>%s</h3><p>%s</p></div><ul class="covers">%s</ul></section>' % (PLAY_H, e(PLAY_T), ''.join('<li style="--r:%s"><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><b>%s</b><span class="hand">%s</span></li>' % (crot[i], A, c, n, a) for i, (n, a, c) in enumerate(GAMES)))
    g = GOAL.replace('올해의 게임(GOTY) 무대', '<mark>올해의 게임(GOTY) 무대</mark>')
    b += '<section id="goal"><div class="h2w"><h2>앞으로의 목표</h2></div><div class="goal" data-in><p>%s</p></div><div class="ct" id="contact"><div><small>이메일</small><a href="mailto:%s">%s</a></div><div><small>전화</small>%s</div></div></section></div>' % (g, mail, mail, tel)
    write('notebook', page('주형락 포트폴리오, 기획 노트 시안', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap"><style>%s</style>' % _cssb, b))
_b()
