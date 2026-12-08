# lab/best: 홈 전체. 큰 첫 화면(커튼콜 영상 + 이름), 위쪽 목차, 큰 구역 제목, 흰 프로젝트 카드.
_B = '../../'
_NAV = [('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '이력'), ('play', '플레이 스토리'), ('contact', '연락')]
_cssB = BASE + '''
:root{--a:#18191c;--b:#101113;--ink:#fff;--mut:rgba(255,255,255,.62);--dim:rgba(255,255,255,.4);--ln:rgba(255,255,255,.14);--ac:#ff5a3c;--pn:#1f2024;--k:#18191c}
html{scroll-padding-top:76px}
body{background:var(--a);color:var(--ink);font-size:17px;line-height:1.7}
.w{width:min(1136px,calc(100% - 80px));margin:0 auto}
.top{position:fixed;left:0;right:0;top:0;z-index:30;transition:background-color .25s,border-color .25s;border-bottom:1px solid transparent}
.top.s{background:rgba(16,17,19,.94);border-color:var(--ln)}
.top .w{height:76px;display:flex;align-items:center;gap:36px}
.top .me{display:flex;align-items:center;gap:12px;font-size:17px;font-weight:700;border:0;background:none;color:inherit;padding:0;margin-right:auto}
.top .me img{width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:50% 20%}
.top nav{display:flex;gap:30px}
.top nav button{border:0;background:none;color:inherit;font-size:15px;font-weight:500;padding:8px 0;position:relative}
.top nav button::after{content:"";position:absolute;left:50%;bottom:-2px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--ink);transform:scale(0);transition:transform .2s}
.top nav button:hover::after,.top nav button.on::after{transform:scale(1)}
.pill{display:inline-flex;align-items:center;gap:10px;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:9px 18px;font-size:15px;font-weight:600;color:inherit;background:none;text-decoration:none;transition:background-color .2s,color .2s,border-color .2s}
.pill:hover{background:var(--ink);color:var(--k);border-color:var(--ink)}
.hero{position:relative;height:100vh;min-height:620px;overflow:hidden;background:#000}
.hero video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.5) saturate(.9)}
.hero .now{position:absolute;left:0;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:18px;background:var(--k);color:var(--ink);border:0;border-radius:0 999px 999px 0;padding:14px 16px 14px 36px;text-align:left;font-size:15px;line-height:1.45;font-weight:600;transition:padding .25s}
.hero .now:hover{padding-left:52px}
.hero .now i{width:56px;height:56px;border-radius:50%;background:var(--ac);display:grid;place-items:center;flex:none}
.hero .now i::before{content:"";border-left:14px solid #fff;border-top:9px solid transparent;border-bottom:9px solid transparent;margin-left:4px}
.hero .now small{display:block;font-size:13px;font-weight:500;color:var(--mut)}
.hero .who{position:absolute;right:max(40px,calc(50% - 568px));top:36%;font-size:34px;line-height:1.3;font-weight:500;letter-spacing:-.02em}
.mq{position:absolute;left:0;bottom:3vh;white-space:nowrap;display:flex;font-size:clamp(110px,15.5vw,230px);line-height:1.1;font-weight:500;letter-spacing:-.04em;animation:mq 26s linear infinite;will-change:transform}
.mq span{padding-right:.35em}
@keyframes mq{to{transform:translateX(-50%)}}
section.band{padding:150px 0}section.band.b{background:var(--b)}
.intro{padding:120px 0 130px}
.intro .g{display:grid;grid-template-columns:6fr 5fr;gap:72px;align-items:start}
.intro h1{font-size:44px;line-height:1.3;letter-spacing:-.03em;font-weight:700}
.intro p{color:var(--mut)}
.go{display:flex;align-items:center;gap:16px;margin-top:34px}
.round{width:150px;height:150px;border-radius:50%;border:0;background:var(--ac);color:#fff;font-size:15px;font-weight:700;display:grid;place-items:center;text-decoration:none;transition:transform .35s cubic-bezier(.2,.8,.2,1),background-color .2s}
.round:hover{transform:scale(1.08)}
.brief{margin-top:84px;display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--ln);border-radius:14px;background:var(--pn)}
.brief div{padding:24px 26px;border-left:1px solid var(--ln)}.brief div:first-child{border-left:0}
.brief small{display:block;font-size:13px;color:var(--dim)}.brief b{display:block;font-size:17px;margin-top:4px;line-height:1.45}.brief span{display:block;font-size:15px;color:var(--mut);line-height:1.5}
.hd{display:flex;align-items:flex-end;justify-content:space-between;gap:40px;padding-bottom:40px;border-bottom:1px solid var(--ln);margin-bottom:64px}
.hd h2{font-size:88px;line-height:1.08;letter-spacing:-.045em;font-weight:500}
.hd p{font-size:15px;line-height:1.6;color:var(--mut);max-width:330px;text-align:right;padding-bottom:10px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.card{position:relative;background:#fff;color:#1c1d20;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.card:hover{transform:translateY(-8px)}
.card .m{position:relative;aspect-ratio:16/10;background:#000;overflow:hidden}
.card .m img,.card .m video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.card:hover .m img,.card:hover .m video{transform:scale(1.05)}
.play{position:absolute;z-index:3;left:16px;bottom:16px;display:flex;align-items:center;gap:10px;border:0;border-radius:999px;background:#fff;color:#1c1d20;font-size:15px;font-weight:700;padding:8px 16px 8px 8px;transition:background-color .2s,color .2s}
.play i{width:30px;height:30px;border-radius:50%;background:var(--ac);display:grid;place-items:center}.play i::before{content:"";border-left:9px solid #fff;border-top:6px solid transparent;border-bottom:6px solid transparent;margin-left:2px}
.play:hover{background:#1c1d20;color:#fff}
.card .c{padding:26px 28px 24px;display:flex;flex-direction:column;flex:1}
.card .r1{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:#6b7280}
.tag{background:#ffe9e3;color:#b3270f;font-weight:700;font-size:13px;padding:4px 11px;border-radius:999px}
.card h3{font-size:30px;line-height:1.2;letter-spacing:-.03em;font-weight:800;margin-top:16px}
.card h3 a{text-decoration:none}.card h3 a::after{content:"";position:absolute;inset:0;z-index:2}
.card .d{font-size:15px;line-height:1.6;color:#4b5060;margin-top:8px}
.card .role{margin-top:18px;background:#f4f5f7;border-left:3px solid var(--ac);border-radius:10px;padding:13px 16px}
.card .role small{display:block;font-size:13px;font-weight:700;color:#b3270f}.card .role b{display:block;font-size:15px;line-height:1.5;margin-top:2px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.chips span{font-size:13px;line-height:1.4;border:1px solid #dfe1e6;background:#f7f8fa;color:#33363f;border-radius:6px;padding:4px 10px}
.card .ft{margin-top:auto;padding-top:18px}.card .ft div{border-top:1px solid #e6e8ec;padding-top:16px;display:flex;justify-content:space-between;font-size:15px;color:#6b7280}
.card .ft b{color:#b3270f;font-weight:700}
.card.big{grid-column:1/-1;flex-direction:row}
.card.big .m{flex:0 0 58%;aspect-ratio:auto;min-height:430px}
.card.big .c{padding:36px 40px 30px}.card.big h3{font-size:44px}.card.big .d{font-size:17px}
.card .x{position:relative;z-index:3;display:inline-flex;margin-top:14px;font-size:15px;font-weight:600;color:#33363f;text-underline-offset:5px}
.rows{border-top:1px solid var(--ln)}
.sk{border-bottom:1px solid var(--ln)}
.sk>button{width:100%;border:0;background:none;color:inherit;text-align:left;display:grid;grid-template-columns:44px 5fr 6fr 44px;gap:24px;align-items:center;padding:34px 0}
.sk>button em{font-style:normal;font-size:13px;color:var(--dim);font-variant-numeric:tabular-nums}
.sk>button b{font-size:30px;line-height:1.3;letter-spacing:-.03em;font-weight:600;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.sk>button:hover b{transform:translateX(10px)}
.sk>button span{font-size:15px;line-height:1.6;color:var(--mut)}
.sk>button i{justify-self:end;width:40px;height:40px;border:1px solid rgba(255,255,255,.3);border-radius:50%;position:relative;transition:background-color .2s,border-color .2s,transform .3s}
.sk>button i::before,.sk>button i::after{content:"";position:absolute;left:50%;top:50%;width:14px;height:2px;margin:-1px 0 0 -7px;background:#fff}.sk>button i::after{transform:rotate(90deg);transition:transform .3s}
.sk.op>button i{background:var(--ac);border-color:var(--ac)}.sk.op>button i::after{transform:rotate(0)}
.sk .bd{display:none;grid-template-columns:5fr 6fr;gap:24px;padding:0 68px 44px 68px}.sk.op .bd{display:grid}
.pts{font-size:15px;line-height:1.65;color:var(--mut)}.pts li{position:relative;padding-left:16px;margin-top:8px}.pts li::before{content:"";position:absolute;left:0;top:.7em;width:5px;height:5px;border-radius:50%;background:var(--dim)}
.sk figure{margin:0}.sk .im{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sk .im.one{grid-template-columns:1fr}.sk .im img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px}
.sk figcaption{font-size:13px;line-height:1.5;color:var(--dim);margin-top:10px}
.tl{position:relative}
.tl>li{display:grid;grid-template-columns:190px 24px 1fr;gap:20px;margin-bottom:20px}
.tl .when{padding-top:22px;font-size:15px;color:var(--mut);font-variant-numeric:tabular-nums}
.tl .when small{display:inline-block;font-size:13px;font-weight:700;color:var(--k);background:#fff;border-radius:999px;padding:2px 10px;margin-bottom:8px}
.tl .dot{position:relative}.tl .dot::before{content:"";position:absolute;left:11px;top:0;bottom:-20px;width:1px;background:var(--ln)}.tl>li:last-child .dot::before{display:none}
.tl .dot::after{content:"";position:absolute;left:6px;top:28px;width:11px;height:11px;border-radius:50%;border:2px solid var(--ac);background:var(--b)}
.tl .box{background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:24px 28px}
.tl h3{font-size:22px;line-height:1.35;letter-spacing:-.02em}.tl .r{font-size:15px;color:var(--ac);font-weight:700;margin-bottom:6px}
.tl .pill{margin-top:16px;font-size:13px;padding:6px 14px}
.tools{margin-top:70px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.tools>div{background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:20px 22px 22px}
.tools h3{font-size:13px;color:var(--dim);font-weight:700;margin-bottom:12px}
.tools .chips span{background:rgba(255,255,255,.06);border-color:var(--ln);color:#e6e7ea}
.lead{display:grid;grid-template-columns:5fr 6fr;gap:72px;align-items:start}
.lead p{font-size:22px;line-height:1.65;letter-spacing:-.01em}
.facts{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.facts div{background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:20px 22px;font-size:13px;color:var(--dim);line-height:1.5}.facts b{display:block;font-size:30px;line-height:1.25;color:var(--ink);font-weight:600;letter-spacing:-.03em}
.line{position:relative;margin:90px 0 0;height:190px;display:flex;align-items:flex-end;justify-content:space-around;border-bottom:1px solid var(--ln)}
.line figure{margin:0;position:relative}.line img{width:auto;max-width:none;filter:brightness(1.12)}
.line figcaption{position:absolute;left:50%;top:calc(100% + 14px);transform:translateX(-50%);white-space:nowrap;font-size:13px;color:var(--dim)}
.sub3{margin:130px 0 0}.sub3>h3{font-size:34px;line-height:1.3;letter-spacing:-.03em;font-weight:600}.sub3>p{margin-top:12px;max-width:720px;color:var(--mut);font-size:15px;line-height:1.65}.sub3>p a{color:var(--ink);text-underline-offset:5px}
.sel{margin-top:36px}
.cv{display:flex;gap:16px}
.cv button{border:0;padding:0;background:#000;flex:1;aspect-ratio:2/3;position:relative;border-radius:8px;transform-origin:50% 100%;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .2s}
.cv button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:8px}
.cv:hover button{opacity:.4}.cv button:hover{opacity:1;transform:scale(1.08);z-index:2}
.cv button[aria-pressed=true]{opacity:1}.cv button[aria-pressed=true]::after{content:"";position:absolute;left:50%;bottom:-18px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:var(--ac)}
.note{margin-top:44px;display:grid;grid-template-columns:4fr 7fr;gap:40px;align-items:start;background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:30px 34px}.note[hidden]{display:none}
.note h4{font-size:22px;line-height:1.35;letter-spacing:-.02em}.note .by{font-size:15px;color:var(--dim);margin-top:4px}.note .chips{margin-top:14px}.note .chips span{background:rgba(255,255,255,.06);border-color:var(--ln);color:#e6e7ea}
.note p.t{font-size:15px;line-height:1.75;color:rgba(255,255,255,.82)}
.goalp{font-size:60px;line-height:1.22;letter-spacing:-.04em;font-weight:500;max-width:1000px}
.goty{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-top:56px}.goty img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px}
.goty small{display:block;font-size:13px;color:var(--dim);margin-top:10px}.goty b{display:block;font-size:13px;line-height:1.45;font-weight:600;color:var(--mut)}
.mailrow{position:relative;margin:150px 0 0;border-top:1px solid var(--ln);height:0}
.mailrow .round{position:absolute;right:90px;top:-75px}
.ways{display:flex;flex-wrap:wrap;gap:12px;margin-top:110px}
.way{display:flex;align-items:center;gap:14px;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:12px 26px 12px 14px;background:none;color:inherit;text-align:left;text-decoration:none;font-size:15px;line-height:1.35;font-weight:700;transition:background-color .2s,color .2s,border-color .2s}
.way i{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.1);display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:700;flex:none}
.way small{display:block;font-size:13px;font-weight:500;color:var(--mut)}
.way:hover{background:#fff;color:var(--k);border-color:#fff}.way:hover small{color:#5b5f6a}.way:hover i{background:var(--k);color:#fff}
.cred{margin-top:120px;padding-top:26px;border-top:1px solid var(--ln);font-size:13px;color:var(--dim);display:flex;justify-content:space-between;gap:30px}
.cred button{border:0;background:none;color:var(--mut);font-size:13px;padding:0}
.vd{border-radius:12px;overflow:hidden}
:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
@media(max-width:1000px){.hd h2{font-size:60px}.cards{grid-template-columns:1fr 1fr}.card.big{flex-direction:column}.card.big .m{flex:none;min-height:0;aspect-ratio:16/9}.brief{grid-template-columns:1fr 1fr}.brief div:nth-child(3){border-left:0}.brief div:nth-child(n+3){border-top:1px solid var(--ln)}.tools{grid-template-columns:1fr 1fr}.goalp{font-size:44px}.intro .g,.lead{gap:40px}}
@media(max-width:720px){.w{width:calc(100% - 40px)}.top nav{display:none}.hero .who{font-size:22px;right:20px;top:24%}.hero .now{top:auto;bottom:34vh;transform:none}.intro .g,.lead,.note,.sk .bd{grid-template-columns:1fr;gap:20px}.sk .bd{padding:0 0 30px}.intro h1{font-size:30px}.hd{display:block;margin-bottom:40px}.hd h2{font-size:44px}.hd p{text-align:left;margin-top:14px;max-width:none}.cards,.tools,.brief{grid-template-columns:1fr}.brief div{border-left:0;border-top:1px solid var(--ln)}.brief div:first-child{border-top:0}.sk>button{grid-template-columns:1fr 40px;gap:8px 16px}.sk>button em{display:none}.sk>button span{grid-column:1;grid-row:2}.sk>button i{grid-row:1/3;grid-column:2}.sk>button b{font-size:22px}.tl>li{grid-template-columns:1fr}.tl .dot{display:none}.tl .when{padding-top:0}.lead p{font-size:17px}.goalp{font-size:30px}.goty{grid-template-columns:repeat(3,1fr)}.cv{gap:8px}section.band{padding:90px 0}.mailrow .round{right:10px;width:120px;height:120px;top:-60px}.round{width:120px;height:120px}.line{height:120px}.line img{height:auto!important;width:19vw}.line figure:last-child img{width:8vw}.sub3{margin-top:90px}.sub3>h3{font-size:22px}.cred{display:block}}
'''
def _sel(items):
    o = '<div class="sel"><div class="cv">%s</div>' % ''.join('<button type="button" data-i="%d" aria-pressed="%s" aria-label="%s"><img src="%s%s" alt="" loading="lazy"></button>' % (i, 'true' if i == 0 else 'false', e(g['name']), _B, g['img']) for i, g in enumerate(items))
    for i, g in enumerate(items):
        o += '<div class="note" data-p%s><div><h4>%s</h4>%s<div class="chips">%s</div></div><p class="t">%s</p></div>' % ('' if i == 0 else ' hidden', e(g['name']), ('<p class="by">%s</p>' % e(g['by'])) if g.get('by') else '', ''.join('<span>%s</span>' % e(k) for k in g['keys']), e(g['note']))
    return o + '</div>'
def _hd(t, p): return '<div class="hd"><h2>%s</h2><p>%s</p></div>' % (e(t), e(p))
def _card(p, big=False):
    team, role = p['meta'][2][1].split(' / ', 1)
    if p['v']: m = '<video src="%s%s" poster="%s%s" muted loop playsinline preload="none" data-auto></video><button type="button" class="play" data-v="%s%s"><i></i>영상 보기</button>' % (_B, p['v'], _B, p['img'], _B, p['v'])
    else: m = '<img src="%s%s" alt="" loading="lazy">' % (_B, p['img'])
    x = ''
    if big: x = '<a class="x" href="https://drive.google.com/drive/folders/1nY7pFpd959c3cjdBxQ5fDnqlyLNOH_pG" target="_blank" rel="noopener">기획서 원본 보기</a>'
    if p['t'].startswith('DOLL'): x = '<a class="x" href="https://youtu.be/BcirzU4BLig" target="_blank" rel="noopener">유튜브에서 보기</a>'
    return '<article class="card%s"><div class="m">%s</div><div class="c"><div class="r1"><span class="tag">%s</span><span>%s</span></div><h3><a href="%s%s">%s</a></h3><p class="d">%s</p><div class="role"><small>맡은 역할</small><b>%s</b></div><div class="chips">%s</div>%s<div class="ft"><div><span>%s</span><b>자세히 보기</b></div></div></div></article>' % (' big' if big else '', m, e(p['s']), e(p['meta'][0][1]), _B, p['link'], e(p['t']), e(p['d']), e(role), ''.join('<span>%s</span>' % e(h) for h, _ in p['duty']), x, e(team))
def _best_page():
    PDF_L, PDF_P = _B + 'pdf/joo-hyungrak-portfolio-landscape.pdf', _B + 'pdf/joo-hyungrak-portfolio-portrait.pdf'
    teln = tel.replace('-', ''); cc = PR[0]
    b = '<header class="top"><div class="w"><button type="button" class="me" data-go="home"><img src="%sassets/joo-portrait.webp" alt="">%s</button><nav aria-label="구역 이동">%s</nav><a class="pill" href="%s" download>PDF 받기</a></div></header>' % (_B, e(NAME), ''.join('<button type="button" data-go="%s">%s</button>' % x for x in _NAV), PDF_L)
    b += '<section class="hero" id="home"><video src="%s%s" poster="%s%s" muted loop playsinline autoplay preload="auto"></video><button type="button" class="now" data-v="%s%s"><span>커튼콜 플레이 영상<small>소리 켜고 보기</small></span><i></i></button><p class="who">재미가 먼저인<br>게임 기획자</p><div class="mq" aria-hidden="true">%s</div></section>' % (_B, cc['v'], _B, cc['img'], _B, cc['v'], '<span>주형락 Joo Hyungrak</span>' * 4)
    b += '<section class="intro"><div class="w"><div class="g"><h1>%s, %s입니다.</h1><div><p>%s</p><div class="go"><button type="button" class="round" data-go="projects">프로젝트 보기</button><a class="pill" href="mailto:%s">메일 보내기</a></div></div></div>' % (e(ROLE), e(NAME), e(ONE), mail)
    b += '<div class="brief"><div><small>실무 경력</small><b>펄어비스</b><span>붉은사막 QA</span></div><div><small>교육</small><b>디벨로켓</b><span>게임기획자과정 38기, 공로상</span></div><div><small>학력</small><b>한양대학교 ERICA</b><span>ICT융합학부, 단과대학 학생회장</span></div><div><small>대표 프로젝트</small><b>커튼콜</b><span>4인 팀 팀장, Steam 출시 준비 중</span></div></div></div></section>'
    # 프로젝트
    b += '<section class="band b" id="projects"><div class="w">%s<div class="cards">%s%s%s' % (_hd('프로젝트', '카드를 누르면 기획 의도와 과정을 볼 수 있습니다. 영상은 그림 위 단추로 바로 볼 수 있습니다.'), _card(PR[0], True), _card(PR[1]), _card(PR[2]))
    b += '<article class="card"><div class="m"><img src="%s%s" alt="" loading="lazy"></div><div class="c"><div class="r1"><span class="tag">분석서</span><span>%s</span></div><h3><a href="%s%s">%s</a></h3><p class="d">%s</p><div class="role"><small>찾은 것</small><b>%s</b></div><div class="chips">%s</div><div class="ft"><div><span>개인</span><b>자세히 보기</b></div></div></div></article></div></div></section>' % (_B, AXE['img'], e(AXE['s']), _B, AXE['link'], e(AXE['t']), e(AXE['d']), e(AXE['rows'][2][1][2]), ''.join('<span>%s</span>' % e(x) for x in ['조준 보조', '투척과 회수', '구현 순서']))
    # 주요 역량
    b += '<section class="band" id="skills"><div class="w">%s<div class="rows">' % _hd('주요 역량', '줄을 누르면 근거가 된 경험과 화면이 펼쳐집니다.')
    for i, (n, l, bl, im, cp) in enumerate(SK):
        b += '<div class="sk%s"><button type="button" aria-expanded="%s"><em>%d</em><b>%s</b><span>%s</span><i></i></button><div class="bd">%s<figure><div class="im%s">%s</div><figcaption>%s</figcaption></figure></div></div>' % (' op' if i == 0 else '', 'true' if i == 0 else 'false', i + 1, e(n), e(l), ul(bl, 'pts'), ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (_B, x) for x in im), e(cp))
    b += '</div></div></section>'
    # 이력
    b += '<section class="band b" id="career"><div class="w">%s<ol class="tl">' % _hd('이력', '실무 경력, 교육, 학력을 최근 순서로 정리했습니다.')
    for kind, o, r, t, li, l in TL:
        b += '<li><p class="when"><small>%s</small><br>%s</p><span class="dot"></span><div class="box"><p class="r">%s</p><h3>%s</h3>%s%s</div></li>' % (e(kind), e(t.replace(' — ', ' – ') or '2026.02 졸업'), e(r.replace(', 2026.02 졸업', '')) or e(kind), e(o), ul(li, 'pts'), ('<a class="pill" href="%s%s">%s 보기</a>' % (_B, l[1], e(l[0]))) if l else '')
    b += '</ol><div class="tools">%s</div></div></section>' % ''.join('<div><h3>%s</h3><div class="chips">%s</div></div>' % (e(c), ''.join('<span>%s</span>' % e(n) for n, f in it)) for c, it in TOOLS)
    # 플레이 스토리
    b += '<section class="band" id="play"><div class="w">%s<div class="lead"><div class="facts"><div><b>약 5,461시간</b>Steam 누적 플레이</div><div><b>501개</b>Steam 라이브러리</div><div><b>50개 이상</b>PlayStation (PS2, PS4, PS5)</div><div><b>40개 이상</b>닌텐도와 고전 콘솔</div></div><p>%s</p></div>' % (_hd('플레이 스토리', '표지를 누르면 그 작품에서 무엇을 배웠는지 볼 수 있습니다.'), e(PLAY_T))
    b += '<div class="line">%s</div>' % ''.join('<figure><img src="../shelf/img/%s.webp" alt="%s" style="height:%dpx" loading="lazy"><figcaption>%s</figcaption></figure>' % x for x in [('fc', '패미컴', 96, '패미컴'), ('ps2', 'PlayStation 2', 104, 'PlayStation 2'), ('sw', 'Nintendo Switch', 100, 'Nintendo Switch'), ('ps5', 'PlayStation 5', 172, 'PlayStation 5')])
    b += '<div class="sub3"><h3>기획의 밑거름이 된 게임</h3>%s</div>' % _sel(P_GAMES)
    b += '<div class="sub3"><h3>이야기와 상상력을 키운 영화와 시리즈</h3><p>%s</p><p>영화 814편, 시리즈 93편. <a href="https://pedia.watcha.com/ko/users/6NW5QGZQwq1Yo" target="_blank" rel="noopener">왓챠피디아에서 보기</a></p>%s</div>' % (e(FILM_T), _sel(P_FILMS))
    b += '<div class="sub3"><h3>기획에 영향을 준 책</h3><p>%s</p>%s</div></div></section>' % (e(BOOK_T), _sel(P_BOOKS))
    # 목표와 연락
    b += '<section class="band b" id="contact"><div class="w"><p class="goalp">%s</p><ul class="goty">%s</ul>' % (e(GOAL), ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><small>%s 올해의 게임</small><b>%s</b></li>' % (_B, c, y, e(n)) for y, n, c in GOTY))
    b += '<div class="mailrow"><a class="round" href="mailto:%s">메일 보내기</a></div><div class="ways"><button type="button" class="way" data-copy="%s"><i>@</i><span>%s<small>누르면 복사</small></span></button><button type="button" class="way" data-copy="%s"><i>T</i><span>%s<small>누르면 복사</small></span></button><a class="way" href="%s" download><i>PDF</i><span>포트폴리오 가로<small>화면으로 볼 때</small></span></a><a class="way" href="%s" download><i>PDF</i><span>포트폴리오 세로<small>인쇄할 때</small></span></a></div>' % (mail, mail, mail, tel, tel, PDF_L, PDF_P)
    b += '<div class="cred"><span>게임기 사진: Evan Amos (퍼블릭 도메인), PlayStation 5 사진: Osh33m 촬영, Soberian 보정 (CC BY-SA 4.0). 출처 위키미디어 공용.</span><button type="button" data-go="home">맨 위로</button></div></div></section>'
    js = '''<script>
document.querySelectorAll('.sel').forEach(s=>{const bs=[...s.querySelectorAll('[data-i]')],ps=[...s.querySelectorAll('[data-p]')];const set=i=>{bs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));ps.forEach((p,k)=>p.hidden=k!==i)};bs.forEach((b,i)=>b.onclick=()=>set(i))});
document.querySelectorAll('.sk>button').forEach(b=>b.onclick=()=>{const it=b.parentNode,op=it.classList.contains('op');document.querySelectorAll('.sk').forEach(x=>{x.classList.remove('op');x.firstChild.setAttribute('aria-expanded','false')});if(!op){it.classList.add('op');b.setAttribute('aria-expanded','true')}});
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(b.dataset.copy).then(()=>{const s=b.querySelector('small'),t=s.textContent;s.textContent='복사했습니다';setTimeout(()=>s.textContent=t,1500)})});
const vio=new IntersectionObserver(es=>es.forEach(x=>{x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()}),{threshold:.5});document.querySelectorAll('video[data-auto]').forEach(v=>vio.observe(v));
const tp=document.querySelector('.top');const ts=()=>tp.classList.toggle('s',scrollY>innerHeight-90);addEventListener('scroll',ts,{passive:true});ts();
</script>'''
    return page('주형락, 게임 기획자 포트폴리오', '<style>%s</style>' % _cssB, b + js)
write('best', _best_page())
