# lab/build: 사이트 전체가 개발 진행. 왼쪽에 늘 보이는 장면(커튼콜 외줄타기)이 그레이박스에서 시작해 구역을 지날수록 완성되고, 마지막 구역에서 완성된 게임이 크게 드러난다.
def _build_page():
    A = '../../curtaincall/assets/'; K = '../../'
    VP = (790, 190)
    def rope(x, w):
        fx = lambda X: VP[0] + (X - VP[0]) * .015
        return '<polygon points="%d,900 %d,900 %.1f,%d %.1f,%d"/>' % (x - w, x + w, fx(x + w) + 1.5, VP[1], fx(x - w) - 1.5, VP[1])
    ropes = ''.join(rope(x, 26) for x in (-520, 40, 470, 790, 1110, 1540, 2100))
    svg = ('<svg class="gb" viewBox="0 0 1575 881" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1575" height="881" fill="#d9d8d2"/>'
           '<g class="grid"><path d="M0 190H1575M0 300H1575M0 460H1575M0 700H1575"/><path d="M790 190L-900 881M790 190L-200 881M790 190L300 881M790 190L1280 881M790 190L1780 881M790 190L2480 881"/></g>'
           '<g class="bx"><rect x="120" y="60" width="210" height="330"/><rect x="1250" y="40" width="230" height="300"/><rect x="560" y="70" width="460" height="120"/><rect x="60" y="430" width="120" height="150"/><rect x="1400" y="400" width="130" height="170"/></g>'
           '<g class="rp">%s</g><rect class="pl" x="750" y="455" width="80" height="160" rx="40"/>'
           '<g class="ui"><rect x="545" y="770" width="490" height="30"/><rect x="1180" y="40" width="340" height="66"/><circle cx="110" cy="110" r="58"/></g></svg>') % ropes
    steps = [('그레이박스', '기본 도형으로 규칙부터'), ('첫 빌드', '캡슐 캐릭터로 직접 플레이'), ('다듬기', '톱날과 무대가 들어온 빌드'), ('완성', '지금의 커튼콜')]
    track = ''.join('<li><i></i><b>%s</b><span>%s</span></li>' % (e(a), e(b)) for a, b in steps)
    def meta(p):
        team, role = p['meta'][-1 if len(p['meta']) == 3 else 2][1].split(' / ', 1)
        return team, role, p['meta'][0][1]
    cc = PR[0]; t, r, d = meta(cc)
    feat = ('<article class="ft"><button type="button" class="shot bld" data-v="%s%s" aria-label="커튼콜 영상 보기"><img src="%s%s" alt="커튼콜 플레이 화면"><span>영상 보기</span></button>'
            '<div class="fx"><div><p class="kd">%s</p><h3>%s</h3><p class="ds">%s</p></div><dl><dt>맡은 역할</dt><dd>%s</dd><dt>팀</dt><dd>%s</dd><dt>기간</dt><dd>%s</dd></dl></div><a class="bt pri" href="%s%s">자세히 보기</a></article>') % (K, cc['v'], K, cc['img'], e(cc['s']), e(cc['t']), e(cc['d']), e(r), e(t), e(d), K, cc['link'])
    def card(p):
        t, r, d = meta(p)
        return '<a class="cd" href="%s%s"><span class="shot bld"><img src="%s%s" alt=""></span><p class="kd">%s</p><h3>%s</h3><p class="ds">%s</p><p class="mt">%s, %s</p></a>' % (K, p['link'], K, p['img'], e(p['s']), e(p['t']), e(p['d']), e(t), e(r))
    axe = '<a class="cd" href="%s%s"><span class="shot bld"><img src="%s%s" alt=""></span><p class="kd">분석서, %s</p><h3>%s</h3><p class="ds">%s</p><p class="mt">개인</p></a>' % (K, AXE['link'], K, AXE['img'], e(AXE['s']), e(AXE['t']), e(AXE['d']))
    tools = '<div class="tools">%s</div>' % ''.join('<div><h4>%s</h4><ul>%s</ul></div>' % (e(c), ''.join('<li><img src="%sassets/skills/%s" alt="">%s</li>' % (K, f, e(n)) for n, f in it)) for c, it in TOOLS)
    proj = '<section class="sec" id="projects"><h2>프로젝트</h2>%s<div class="cds">%s</div></section>' % (feat, ''.join(card(p) for p in PR[1:]) + axe)
    def sk(x):
        n, l, bl, im, cp = x
        return '<article class="sk"><h3>%s</h3><p class="ln">%s</p>%s<figure class="ev n%d">%s<figcaption>%s</figcaption></figure></article>' % (e(n), e(l), ul(bl, 'pts'), len(im), ''.join('<span class="shot bld"><img src="%s%s" alt=""></span>' % (K, i) for i in im), e(cp))
    skills = '<section class="sec" id="skills"><h2>주요 역량</h2>%s<h3 class="th">다루는 도구</h3>%s</section>' % (''.join(sk(x) for x in SK), tools)
    def career(c):
        kind, org, role, when, pts, lk = c
        return '<article class="cr"><p class="ck">%s</p><div><h3>%s</h3><p class="cw">%s</p>%s%s</div></article>' % (e(kind), e(org), e(', '.join(x for x in (role, when) if x)), ul(pts, 'pts'), ('<a class="lk" href="%s%s">%s 보기</a>' % (K, lk[1], e(lk[0]))) if lk else '')
    car = '<section class="sec" id="career"><h2>개인 이력</h2>%s</section>' % ''.join(career(c) for c in CAREER)
    def shelf(items, book=False):
        o = '<div class="shelf%s"><div class="cv">%s</div>' % (' bk' if book else '', ''.join('<button type="button" data-i="%d" aria-pressed="%s" aria-label="%s"><img src="%s%s" alt="" loading="lazy"></button>' % (i, 'true' if i == 0 else 'false', e(g['name']), K, g['img']) for i, g in enumerate(items)))
        for i, g in enumerate(items):
            o += '<div class="note"%s><p class="kd">%s</p><h3>%s</h3><p class="ab">%s</p><p class="nt">%s</p></div>' % ('' if i == 0 else ' hidden', e(g['aspect']), e(g['name'] + ((', ' + g['by']) if g['by'] else '')), e(g['about']), e(g['note']))
        return o + '</div>'
    play = '<section class="sec" id="play"><h2>플레이 스토리</h2><p class="lead">%s</p>%s</section>' % (e(PLAY_T), shelf(P_GAMES))
    media = '<section class="sec" id="media"><h2>영화와 책</h2><p class="lead">%s</p>%s<p class="lead l2">%s</p>%s</section>' % (e(FILM_T), shelf(P_FILMS), e(BOOK_T), shelf(P_BOOKS, True))
    goty = '<ul class="goty">%s</ul>' % ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><span>%s</span><b>%s</b></li>' % (K, im, e(y), e(n)) for y, n, im in GOTY)
    side = ('<aside class="side"><div class="who"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p></div>'
            '<div class="sc"><p class="tab"><b>커튼콜</b> 외줄타기 묘기</p><div class="fr" id="fr">%s<img class="ly" src="%sm1-rope.webp" alt="커튼콜 첫 빌드의 외줄타기 화면"><img class="ly" src="%sm2-rope.webp" alt="커튼콜 두 번째 빌드의 외줄타기 화면"><span class="scan" id="scan"></span></div>'
            '<ol class="steps" id="steps">%s</ol></div>'
            '<nav class="nv"><a href="#projects">프로젝트</a><a href="#skills">주요 역량</a><a href="#career">개인 이력</a><a href="#play">플레이 스토리</a><a href="#media">영화와 책</a><a href="#fin">목표와 연락</a></nav><p class="dl">PDF로 받기 <a href="%spdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="%spdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></aside>') % (e(ROLE), e(NAME), e(ONE), svg, A, A, track, K, K)
    fin = ('<section class="fin" id="fin"><div class="stage"><video src="%s%s" poster="%sm3-rope.webp" muted loop playsinline preload="metadata"></video><button type="button" class="snd" data-v="%s%s">소리 켜고 보기</button></div>'
           '<div class="fw"><p class="lb">완성</p><p class="goal">%s</p><div class="gw"><p class="gl">그 무대에 먼저 선 올해의 게임 수상작</p>%s</div><div class="ct"><a class="bt inv" href="mailto:%s">%s</a><a class="bt inv" href="tel:%s">%s</a><a class="bt inv" href="%scurtaincall/index.html">커튼콜 자세히 보기</a></div></div></section>') % (K, cc['v'], A, K, cc['v'], e(GOAL), goty, mail, mail, tel.replace('-', ''), tel, K)
    body = '<main><div class="split" id="split">%s<div class="main">%s%s%s%s%s</div></div>%s</main><dialog class="vd" id="vd"><button type="button" data-x>닫기</button><video controls playsinline></video></dialog>' % (side, proj, skills, car, play, media, fin)
    return page('주형락, 게임 기획자 포트폴리오', '<link rel="stylesheet" href="build.css">', body + '<script src="build.js"></script>')
write('build', _build_page())
