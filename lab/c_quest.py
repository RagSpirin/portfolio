# C. 게임 메뉴: 20년 플레이한 게이머가 자기 기록을 게임 메뉴 화면처럼 펼쳐 보이는 안
_cssc = BASE + '''
:root{--bg:#15133a;--pn:#1f1c52;--ln:#3d3996;--tx:#f4f2ff;--mu:#b9b5ea;--ye:#ffd23f;--co:#ff7a6b;--ink:#15133a}
body{background:repeating-linear-gradient(115deg,rgba(255,255,255,.022) 0 2px,transparent 2px 26px),var(--bg);color:var(--tx);font-size:17px;line-height:1.65}
.dp{font-family:"Black Han Sans","Pretendard Variable",sans-serif;font-weight:400;letter-spacing:-.01em}
/* 왼쪽 메뉴 */
.menu{position:fixed;left:0;top:0;bottom:0;z-index:10;width:250px;padding:36px 0 30px;background:linear-gradient(90deg,#100e2e,rgba(16,14,46,.0));display:flex;flex-direction:column}
.menu p{padding:0 0 0 34px;font-size:15px;font-weight:700;color:var(--mu);margin-bottom:22px}.menu p b{display:block;font-size:26px;color:var(--tx)}
.menu button{all:unset;cursor:pointer;position:relative;display:block;width:214px;box-sizing:border-box;padding:11px 0 11px 56px;color:var(--mu)}
.menu button b{display:block;font-size:22px;line-height:1.2}.menu button small{font-size:13px;font-weight:600;opacity:.8}
.menu button::before{content:"";position:absolute;inset:3px 0 3px -20px;background:var(--ye);transform:skewX(-14deg) scaleX(0);transform-origin:0 50%;transition:transform .16s ease-out;z-index:-1}
.menu button::after{content:"";position:absolute;left:30px;top:50%;margin-top:-8px;border:8px solid transparent;border-left:12px solid var(--ink);opacity:0}
.menu button:hover{color:var(--tx)}.menu button.on{color:var(--ink)}.menu button.on::before{transform:skewX(-14deg) scaleX(1)}.menu button.on::after{opacity:1}
.menu button:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.menu i{flex:1}.menu .cta{margin-left:34px}
.btn{display:inline-block;position:relative;padding:12px 26px;font-weight:800;font-size:16px;color:var(--tx);text-decoration:none;border:0;background:none;isolation:isolate}
.btn::before{content:"";position:absolute;inset:0;z-index:-1;transform:skewX(-14deg);background:transparent;box-shadow:inset 0 0 0 2px var(--tx);transition:transform .1s,background .1s}
.btn:hover::before{background:rgba(255,255,255,.14)}.btn.k{color:var(--ink)}.btn.k::before{background:var(--ye);box-shadow:5px 5px 0 var(--co)}.btn.k:hover::before{background:#ffe27a}.btn:active::before{transform:skewX(-14deg) translate(3px,3px);box-shadow:none}
.btn:focus-visible{outline:3px solid #fff;outline-offset:4px}
main{margin-left:max(250px,calc(50% - 595px));max-width:1190px;padding:0 56px 120px 30px}
/* 첫 화면 */
.hero{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:50px;align-items:center;padding:70px 0 54px}
.hero .role{font-size:22px;font-weight:800;color:var(--ye)}
.hero h1{font-size:168px;line-height:.98;margin:8px 0 26px;position:relative;display:inline-block}
.hero h1::after{content:"";position:absolute;left:-10px;right:-26px;bottom:6px;height:26px;background:var(--co);transform:skewX(-14deg);z-index:-1}
.hero .one{font-size:19px;line-height:1.7;max-width:27em;color:#e6e3ff}
.acts{display:flex;gap:22px;flex-wrap:wrap;margin-top:32px;padding-left:6px}
.card{position:relative}.card .ph{clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);background:var(--ye)}.card img{width:100%;aspect-ratio:1/1.08;object-fit:cover;object-position:50% 18%;display:block}
.card::before{content:"";position:absolute;inset:14px -14px -14px 14px;clip-path:polygon(14% 0,100% 0,86% 100%,0 100%);background:var(--co);z-index:-1}
.st{margin-top:34px;display:grid;gap:0}.st div{display:flex;align-items:baseline;gap:10px;padding:9px 0;border-bottom:2px solid var(--ln)}.st span{font-weight:700;color:var(--mu)}.st i{flex:1}.st b{font-size:24px;font-variant-numeric:tabular-nums}.st b small{font-size:14px;margin-left:3px}
/* 구역 */
section{padding-top:96px;scroll-margin-top:0}
.h2{display:flex;align-items:center;gap:18px;margin-bottom:34px}
.h2 h2{position:relative;font-size:46px;line-height:1.1;color:var(--ink);padding:10px 34px 8px 26px;isolation:isolate}
.h2 h2::before{content:"";position:absolute;inset:0;background:var(--ye);transform:skewX(-14deg);z-index:-1;box-shadow:6px 6px 0 var(--co)}
.h2 span{font-size:17px;font-weight:800;color:var(--mu)}
.pn{background:var(--pn);border:2px solid var(--ln);position:relative;margin-bottom:26px}
.pn::before{content:"";position:absolute;left:-2px;top:-2px;width:34px;height:8px;background:var(--ye)}
/* 개인 이력 */
.car>div{display:grid;grid-template-columns:120px 1fr;gap:20px;padding:20px 28px;border-top:2px solid var(--ln)}.car>div:first-child{border-top:0}
.car dt{font-weight:800;color:var(--ye)}.car h3{font-size:22px;font-weight:800;letter-spacing:-.03em;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}.car h3 small{font-size:15px;font-weight:600;color:var(--mu)}.car h3 time{margin-left:auto;font-size:15px;font-weight:600;color:var(--mu)}
.car ul{margin-top:6px}li.q{position:relative;padding-left:22px}li.q::before{content:"";position:absolute;left:2px;top:.55em;width:9px;height:9px;background:var(--ye);transform:rotate(45deg)}
.car a{font-weight:800;color:var(--ye);display:inline-block;margin-top:8px}
/* 주요 역량 */
.sk{display:grid;grid-template-columns:minmax(0,11fr) minmax(0,9fr)}
.sk .tx{padding:28px 30px 30px}.sk h3{font-size:32px;line-height:1.2;color:var(--ye)}.sk .ln{font-size:18.5px;font-weight:700;margin:8px 0 16px}
.sk ul{display:grid;gap:8px;color:#e6e3ff}
.sk figure{margin:0;padding:24px 24px 20px;border-left:2px solid var(--ln);background:#18164a}
.sk .im{display:grid;gap:8px;grid-auto-flow:column;grid-auto-columns:1fr}.sk .im img{width:100%;aspect-ratio:4/3;object-fit:cover;border:2px solid var(--ln);background:#fff}.sk .im img[src$=".png"]{object-fit:contain}.sk .im.one img{aspect-ratio:16/9}
.sk figcaption{font-size:14.5px;line-height:1.5;color:var(--mu);margin-top:12px}
/* 프로젝트 */
.tags{display:flex;gap:8px;margin-bottom:12px}.tags span{font-size:14px;font-weight:800;padding:3px 12px;background:var(--co);color:var(--ink);transform:skewX(-14deg)}.tags span+span{background:none;box-shadow:inset 0 0 0 2px var(--mu);color:var(--tx)}
.pj .hd{display:grid;grid-template-columns:minmax(0,10fr) minmax(0,10fr)}
.pj .shot{position:relative;min-height:350px;border-right:2px solid var(--ln)}.pj .shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.pj .shot .btn{position:absolute;left:30px;bottom:28px}
.pj .info{padding:28px 30px}.pj h3{font-size:44px;line-height:1.1}.pj .sub{font-weight:800;color:var(--ye);margin-top:6px}.pj .d{margin:12px 0 16px;color:#e6e3ff}
.pj dl{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;font-size:15.5px;border-top:2px solid var(--ln);padding-top:14px}.pj dt{font-weight:800;color:var(--mu)}
.pj .acts{margin-top:24px}
.duty{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:2px solid var(--ln)}
.duty div{padding:20px 30px 22px;border-top:2px solid var(--ln)}.duty div:nth-child(-n+2){border-top:0}.duty div:nth-child(odd){border-right:2px solid var(--ln)}
.duty h4{font-size:17px;font-weight:800;color:var(--ye);margin-bottom:8px}.duty ul{display:grid;gap:6px;font-size:15.5px;color:#e6e3ff}
/* 플레이 스토리 */
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-bottom:26px}.stats .pn{margin:0;padding:18px 20px}.stats small{display:block;font-size:14px;font-weight:700;color:var(--mu)}.stats b{display:block;font-size:46px;line-height:1.15;margin-top:4px;color:var(--ye)}.stats b i{font-style:normal;font-size:17px;margin-left:4px;color:var(--tx);font-family:"Pretendard Variable",sans-serif;font-weight:700}
.story{padding:28px 30px;display:grid;grid-template-columns:210px 1fr;gap:26px}.story h3{font-size:30px;line-height:1.2}.story h3 small{display:block;font:800 15px/1.6 "Pretendard Variable",sans-serif;color:var(--ye)}.story p{color:#e6e3ff}
.covers{display:grid;grid-template-columns:repeat(6,1fr);gap:18px}
.covers li{background:var(--pn);border:2px solid var(--ln);transition:transform .12s,border-color .12s}.covers li:hover{transform:translateY(-6px);border-color:var(--ye)}
.covers img{width:100%;aspect-ratio:2/3;object-fit:cover}.covers div{padding:10px 12px 12px}.covers b{display:block;font-size:14.5px;line-height:1.35}.covers span{display:inline-block;margin-top:6px;font-size:13.5px;font-weight:800;color:var(--ink);background:var(--ye);padding:1px 9px;transform:skewX(-14deg)}
/* 목표 */
.goal p{font-size:44px;line-height:1.35;max-width:19em}.goal p em{font-style:normal;color:var(--ye)}
.ct{display:flex;gap:44px;margin-top:48px;font-size:20px;font-weight:800;border-top:2px solid var(--ln);padding-top:24px}.ct small{display:block;font-size:14px;color:var(--mu)}
@media(max-width:1180px){.menu{display:none}main{margin-left:0;padding-left:28px;padding-right:28px}.hero h1{font-size:110px}}
@media(max-width:820px){.hero,.sk,.pj .hd,.duty,.story{grid-template-columns:1fr}.sk figure,.pj .shot{border:0;border-top:2px solid var(--ln)}.duty div{border-right:0!important;border-top:2px solid var(--ln)!important}.stats{grid-template-columns:repeat(2,1fr)}.covers{grid-template-columns:repeat(3,1fr)}.car>div{grid-template-columns:1fr;gap:4px}.h2 h2{font-size:34px}.hero h1{font-size:84px}}
'''
def _ulq(items): return '<ul>%s</ul>' % ''.join('<li class="q">%s</li>' % e(i) for i in items) if items else ''
def _c():
    cap = dict(career='상태', skills='스킬', projects='퀘스트', play='도감', goal='최종 목표')
    b = '<nav class="menu" aria-label="구역 이동"><p><b class="dp">%s</b>게임 기획자</p>%s<i></i><button type="button" class="btn k cta" data-go="contact" style="all:revert;font:inherit" hidden></button><a class="btn k cta" href="#contact">연락하기</a></nav>' % (NAME, ''.join('<button type="button" data-go="%s"><b class="dp">%s</b><small>%s</small></button>' % (s[0], s[1], cap[s[0]]) for s in SEC))
    b += '<main><div class="hero"><div><p class="role">%s</p><h1 class="dp">%s</h1><p class="one">%s</p><div class="acts"><button class="btn k" data-v="%s%s">▶ 커튼콜 플레이 영상</button><button class="btn" data-go="projects">프로젝트 보기</button></div></div><div><div class="card"><div class="ph"><img src="%sassets/joo-portrait.webp" alt="주형락"></div></div><div class="st"><div><span>Steam 누적 플레이</span><i></i><b class="dp">약 5,461<small>시간</small></b></div><div><span>라이브러리 게임</span><i></i><b class="dp">501<small>개</small></b></div><div><span>감상한 영화</span><i></i><b class="dp">814<small>편</small></b></div></div></div></div>' % (ROLE, NAME, e(ONE), A, PR[0]['v'], A)
    H = lambda i, t: '<div class="h2"><h2 class="dp">%s</h2><span>%s</span></div>' % (t, cap[i])
    b += '<section id="career">%s<dl class="pn car">%s</dl></section>' % (H('career', '개인 이력'), ''.join('<div><dt>%s</dt><dd><h3>%s<small>%s</small><time>%s</time></h3>%s%s</dd></div>' % (k, e(o), e(r), t, _ulq(li), ('<a href="%s%s">%s 보기</a>' % (A, l[1], l[0])) if l else '') for k, o, r, t, li, l in CAREER))
    b += '<section id="skills">%s%s</section>' % (H('skills', '주요 역량'), ''.join('<article class="pn sk"><div class="tx"><h3 class="dp">%s</h3><p class="ln">%s</p>%s</div><figure><div class="im%s">%s</div><figcaption>%s</figcaption></figure></article>' % (n, e(l), _ulq(bl), ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (A, x) for x in im), e(cp)) for n, l, bl, im, cp in SK))
    tg = [('메인 퀘스트', '진행 중'), ('서브 퀘스트', '완료'), ('서브 퀘스트', '완료')]
    pj = ''
    for i, p in enumerate(PR):
        pj += '<article class="pn pj"><div class="hd"><div class="shot"><img src="%s%s" alt="" loading="lazy">%s</div><div class="info"><div class="tags"><span>%s</span><span>%s</span></div><h3 class="dp">%s</h3><p class="sub">%s</p><p class="d">%s</p><dl>%s</dl><div class="acts"><a class="btn" href="%s%s">%s</a></div></div></div><div class="duty">%s</div></article>' % (A, p['img'], ('<button class="btn k" data-v="%s%s">▶ 플레이 영상</button>' % (A, p['v'])) if p['v'] else '', tg[i][0], tg[i][1], e(p['t']), e(p['s']), e(p['d']), ''.join('<dt>%s</dt><dd>%s</dd>' % m for m in p['meta']), A, p['link'], p['ll'], ''.join('<div><h4>%s</h4>%s</div>' % (h, _ulq(li)) for h, li in p['duty']))
    b += '<section id="projects">%s%s</section>' % (H('projects', '프로젝트'), pj)
    b += '<section id="play">%s<div class="stats"><div class="pn"><small>Steam 누적 플레이 시간</small><b class="dp">약 5,461<i>시간</i></b></div><div class="pn"><small>Steam 라이브러리 게임</small><b class="dp">501<i>개</i></b></div><div class="pn"><small>PlayStation (PS2, PS4, PS5)</small><b class="dp">50<i>개 이상</i></b></div><div class="pn"><small>닌텐도와 고전 콘솔 게임</small><b class="dp">40<i>개 이상</i></b></div></div><div class="pn story"><h3 class="dp"><small>게임은 저에게</small>%s</h3><p>%s</p></div><ul class="covers">%s</ul></section>' % (H('play', '플레이 스토리'), PLAY_H, e(PLAY_T), ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><div><b>%s</b><span>%s</span></div></li>' % (A, c, n, a) for n, a, c in GAMES))
    g = GOAL.replace('올해의 게임(GOTY) 무대', '<em>올해의 게임(GOTY) 무대</em>')
    b += '<section id="goal">%s<div class="goal"><p class="dp">%s</p></div><div class="ct" id="contact"><div><small>이메일</small><a href="mailto:%s">%s</a></div><div><small>전화</small>%s</div></div></section></main>' % (H('goal', '앞으로의 목표'), g, mail, mail, tel)
    b = b.replace('<button type="button" class="btn k cta" data-go="contact" style="all:revert;font:inherit" hidden></button>', '')
    write('quest', page('주형락 포트폴리오, 게임 메뉴 시안', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap"><style>%s</style>' % _cssc, b))
_c()
