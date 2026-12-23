# lab/make: "게임 하나가 완성되어 가는" 첫 화면 조각. 같은 장면(커튼콜 외줄타기)이 설계 → 첫 빌드 → 다듬기 → 최종 빌드로 바뀐다.
def _make_page():
    A = '../../curtaincall/assets/'
    VP = (790, 170)
    ropes = ''.join('<path d="M%d 881 L%d %d"/>' % (x, VP[0] + (x - VP[0]) * .02, VP[1]) for x in (-520, 40, 470, 790, 1110, 1540, 2100))
    svg = ('<svg class="bp" viewBox="0 0 1575 881" aria-hidden="true"><g class="rp">%s</g>'
           '<rect class="pl" x="752" y="470" width="76" height="150" rx="38"/>'
           '<g class="ui"><rect x="560" y="770" width="455" height="26"/><path d="M787 760v46"/><rect x="530" y="770" width="22" height="26"/><rect x="1023" y="770" width="22" height="26"/>'
           '<rect x="1190" y="42" width="330" height="64"/><path d="M1215 74h280"/><circle cx="1290" cy="74" r="8"/>'
           '<circle cx="110" cy="110" r="58"/></g>'
           '<g class="nt"><path d="M828 520h150"/><text x="990" y="527">플레이어</text><path d="M1180 640l110-60"/><text x="1300" y="580">외줄</text>'
           '<path d="M560 783h-120"/><text x="430" y="790" text-anchor="end">균형 게이지</text><path d="M1355 106v60"/><text x="1355" y="194" text-anchor="middle">남은 거리</text>'
           '<path d="M168 110h70"/><text x="250" y="117">호응</text></g></svg>') % ropes
    steps = [('설계', '외줄 위에서 균형을 잡고 건너는 묘기'), ('첫 빌드', '캡슐 캐릭터로 규칙부터 플레이'), ('다듬기', '톱날과 무대가 들어온 두 번째 빌드'), ('최종 빌드', '지금 플레이할 수 있는 커튼콜')]
    track = ''.join('<li><i></i><b>%s</b></li>' % e(a) for a, b in steps)
    caps = ''.join('<p>%s</p>' % e(b) for a, b in steps)
    K = '../../'
    def meta(p):
        team, role = p['meta'][-1 if len(p['meta']) == 3 else 2][1].split(' / ', 1)
        return team, role, p['meta'][0][1]
    cc = PR[0]; t, r, d = meta(cc)
    feat = ('<article class="ft"><button type="button" class="shot bld" data-v="%s%s" aria-label="커튼콜 영상 보기"><img src="%s%s" alt="커튼콜 플레이 화면"><span>영상 보기</span></button>'
            '<div><p class="kd">%s</p><h3>%s</h3><p class="ds">%s</p><dl><dt>맡은 역할</dt><dd>%s</dd><dt>팀</dt><dd>%s</dd><dt>기간</dt><dd>%s</dd></dl><a class="bt pri" href="%s%s">자세히 보기</a></div></article>') % (K, cc['v'], K, cc['img'], e(cc['s']), e(cc['t']), e(cc['d']), e(r), e(t), e(d), K, cc['link'])
    def card(p):
        t, r, d = meta(p)
        return '<a class="cd" href="%s%s"><span class="shot bld"><img src="%s%s" alt=""></span><p class="kd">%s</p><h3>%s</h3><p class="ds">%s</p><p class="mt">%s, %s</p></a>' % (K, p['link'], K, p['img'], e(p['s']), e(p['t']), e(p['d']), e(t), e(r))
    proj = '<section class="sec" id="projects"><h2>프로젝트</h2>%s<div class="cds">%s</div></section>' % (feat, ''.join(card(p) for p in PR[1:]))
    def sk(x):
        n, l, bl, im, cp = x
        return '<article class="sk"><div><h3>%s</h3><p class="ln">%s</p>%s</div><figure class="ev n%d">%s<figcaption>%s</figcaption></figure></article>' % (e(n), e(l), ul(bl, 'pts'), len(im), ''.join('<span class="shot bld"><img src="%s%s" alt=""></span>' % (K, i) for i in im), e(cp))
    skills = '<section class="sec" id="skills"><h2>주요 역량</h2>%s</section>' % ''.join(sk(x) for x in SK)
    body = ('<main><div class="trk" id="trk"><section class="st">'
            '<div class="who"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p>'
            '<div class="acts"><button type="button" class="bt pri" data-v="%sm3-tightrope.mp4">커튼콜 영상 보기</button><a class="bt" href="../../index.html#projects">프로젝트 보기</a></div></div>'
            '<div class="sc"><p class="tab"><b>커튼콜</b> 외줄타기 묘기</p><div class="fr" id="fr">%s'
            '<img class="ly" src="%sm1-rope.webp" alt="커튼콜 첫 빌드의 외줄타기 화면"><img class="ly" src="%sm2-rope.webp" alt="커튼콜 두 번째 빌드의 외줄타기 화면">'
            '<video class="ly" src="%sm3-tightrope.mp4" poster="%sm3-rope.webp" muted loop playsinline preload="metadata"></video><span class="scan" id="scan"></span></div>'
            '<ol class="steps" id="steps">%s</ol><div class="caps" id="caps">%s</div></div>'
            '</section></div>%s%s<section class="end"><p>여기까지가 조각입니다. 아래 구역은 방향이 정해지면 같은 방식으로 잇습니다.</p></section></main>'
            '<dialog class="vd" id="vd"><button type="button" data-x>닫기</button><video controls playsinline></video></dialog>') % (e(ROLE), e(NAME), e(ONE), A, svg, A, A, A, A, track, caps, proj, skills)
    return page('주형락, 게임 기획자 포트폴리오', '<link rel="stylesheet" href="make.css">', body + '<script src="make.js"></script>')
write('make', _make_page())
