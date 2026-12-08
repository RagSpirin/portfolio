# lab/con3d: 3D 게임기 조각. 내용은 게임기 화면 안에서 보이고, 구역이 바뀌면 다음 게임기로 넘어간다.
_K = '../../'
def _con_page():
    def card(p):
        team, role = p['meta'][2][1].split(' / ', 1)
        return '<a class="cd" href="%s%s"><img src="%s%s" alt="" loading="lazy"><div><small>%s</small><b>%s</b><p>%s</p><span>%s, %s</span></div></a>' % (_K, p['link'], _K, p['img'], e(p['s']), e(p['t']), e(p['d']), e(team), e(role))
    cc = PR[0]; team, role = cc['meta'][2][1].split(' / ', 1)
    s1 = '<h2>프로젝트</h2><div class="ft"><button type="button" class="vid" data-v="%s%s"><video src="%s%s" poster="%s%s" muted loop playsinline autoplay></video><span>소리 켜고 영상 보기</span></button><div><small>%s</small><h3>%s</h3><p>%s</p><dl><dt>맡은 역할</dt><dd>%s</dd><dt>팀</dt><dd>%s</dd><dt>기간</dt><dd>%s</dd></dl><a class="bt" href="%s%s">자세히 보기</a></div></div><div class="cds">%s%s<a class="cd" href="%s%s"><img src="%s%s" alt="" loading="lazy"><div><small>분석서</small><b>%s</b><p>%s</p><span>개인</span></div></a></div>' % (_K, cc['v'], _K, cc['v'], _K, cc['img'], e(cc['s']), e(cc['t']), e(cc['d']), e(role), e(team), e(cc['meta'][0][1]), _K, cc['link'], card(PR[1]), card(PR[2]), _K, AXE['link'], _K, AXE['img'], e(AXE['t']), e(AXE['d']))
    s2 = '<h2>주요 역량</h2><div class="sks">%s</div>' % ''.join('<div class="skr"><b>%s</b><p>%s</p>%s</div>' % (e(n), e(l), ul(bl[:2], 'pts')) for n, l, bl, im, cp in SK)
    body = '<canvas id="gl"></canvas><header class="top"><b>%s</b><span>게임 기획자 포트폴리오</span></header>' % e(NAME)
    body += '<div id="win"><div class="layer" data-con="sw"><div class="inner">%s</div></div><div class="layer" data-con="psp"><div class="inner">%s</div></div></div>' % (s1, s2)
    body += '<main><section class="hero"><div><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="hint">아래로 내리면 게임기 화면 안으로 들어갑니다</p></div></section><div class="track" data-con="sw"></div><div class="track" data-con="psp"></div><section class="end"><div><p>여기까지가 첫 조각입니다. 나머지 구역은 방향이 정해지면 이어 붙입니다.</p><p class="cr">3D 모델: Nintendo Switch by 3dvachevsky, Sony PSP by Ilya Ostrovsky (Sketchfab, CC BY 4.0). 재질은 바꿔서 썼습니다.</p></div></section></main>' % (e(ROLE), e(NAME), e(ONE))
    head = '<link rel="stylesheet" href="con3d.css"><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>'
    return page('주형락, 게임 기획자 포트폴리오', head, body + '<script type="module" src="con3d.js"></script>')
write('con3d', _con_page())
