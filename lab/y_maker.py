# lab/maker: 주인공은 게임을 만드는 사람. 왼쪽에 컴퓨터 앞에서 작업하는 사람, 읽는 항목이 머릿속으로 들어가고 오른쪽에서 게임 한 판이 된다. (w_show.py에서 파생) 본문은 가운데, 양옆 여백에서 외줄타기 무대(커튼콜)가 스케치, 메커니즘, 그래픽, 연출 순서로 만들어지고 끝에서 합쳐져 완성된다. 끝 전까지는 게임 이름을 드러내지 않는다.
import re as _re
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
exec(_s)
def _sec(i):
    a = _PG.index('<section class="sec" id="%s">' % i); return _PG[a:_PG.index('</section>', a) + 10]
_fin = _PG[_PG.index('<section class="fin"'):_PG.index('</main>')]
assert '<div class="stage"><video ' in _fin
_fin = _fin.replace('<div class="stage"><video ', '<div class="reveal" id="reveal"><p class="rv"><b>한 판 완성</b><span>읽은 것들이 머릿속에 들어가 게임 한 판이 됐습니다. 아래는 실제로 만든 게임의 플레이 영상입니다.</span></p></div><div class="stage" id="stage"><video id="fv" ')
assert '<div class="fw">' in _fin
_fin = _fin.replace('<div class="fw">', '<div class="col main pj">' + _sec('projects') + '</div><div class="fw">', 1)
_tail = _PG[_PG.index('</main>') + 7:].replace('<script src="build.js"></script>', '<script type="module" src="maker.js"></script>')
_SN = [('skills', '주요 역량'), ('career', '개인 이력'), ('play', '플레이 스토리'), ('media', '영화와 책')]
_c = open(os.path.join(ROOT, 'build', 'build.css'), encoding='utf-8').read()
for _a, _b in [('#33353b', 'var(--t2)'), ('#55575e', 'var(--t3)'), ('#6b6d74', 'var(--t3)'), ('#77797f', 'var(--t4)'), ('#dddcd6', 'var(--ph)'), ('#24262b', 'var(--t2)'), ('.bt.pri{background:var(--ink);color:#fff}', '.bt.pri{background:var(--ink);color:var(--bg)}')]: _c = _c.replace(_a, _b)
_c = _re.sub(r'rgba\(21,22,26,(\.\d+)\)', lambda m: 'color-mix(in srgb,var(--ink) %d%%,transparent)' % round(float(m.group(1)) * 100), _c)
os.makedirs(os.path.join(ROOT, 'maker'), exist_ok=True); open(os.path.join(ROOT, 'maker', 'base.css'), 'w', encoding='utf-8').write(_c)
_h = _PG[:_PG.index('<main>')].replace('<link rel="stylesheet" href="build.css">', '<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="maker.css"><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>')
_ST = [('스케치', '읽는 항목이 머릿속으로 들어가 오른쪽에 <b>스케치</b>로 그려집니다.', '주요 역량 다섯 가지가 게임의 밑그림이 됐습니다.', '다음은 개인 이력으로 메커니즘을 세웁니다.'),
       ('메커니즘', '읽는 항목이 머릿속으로 들어가 스케치가 <b>메커니즘</b>으로 섭니다.', '개인 이력 네 가지가 움직이는 규칙이 됐습니다.', '다음은 플레이 스토리로 그래픽을 입힙니다.'),
       ('그래픽', '읽는 게임이 머릿속으로 들어가 <b>그래픽</b>이 입혀집니다.', '플레이한 게임 여섯 편이 색과 배경, 캐릭터가 됐습니다.', '다음은 영화와 책으로 연출을 넣습니다.'),
       ('연출', '읽는 영화와 책이 머릿속으로 들어가 <b>연출</b>이 들어갑니다.', '영화 여섯 편과 책 여덟 권이 조명과 분위기가 됐습니다.', '이제 게임 한 판이 완성됩니다.')]
def _mk(i):
    x = _sec(_SN[i][0]); a = x.index('</h2>') + 5
    return (x[:a] + '<p class="makes">%s</p>' % _ST[i][1] + x[a:]
            + '<div class="gate" data-s="%d"><b>%s 완성</b><span>%s</span><em>%s</em></div>' % (i, _ST[i][0], _ST[i][2], _ST[i][3]))
_o = (_h + '<canvas id="cl" aria-hidden="true"></canvas><canvas id="cr" aria-hidden="true"></canvas>'
      + '<header class="top"><a class="me" href="#top">%s</a><nav class="nv">%s<a href="#fin">목표와 연락</a></nav><ol class="hud" id="hud"><li>스케치</li><li>메커니즘</li><li>그래픽</li><li>연출</li><li>완성</li></ol><p class="dl">PDF <a href="../../pdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="../../pdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></header>' % (e(NAME), ''.join('<a href="#%s">%s</a>' % x for x in _SN + [('projects', '프로젝트')]))
      + '<main id="top"><section class="hero col"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="how">왼쪽에서 제가 작업하고 있습니다. 읽는 항목은 그 순간 제 머릿속으로 들어가고, 오른쪽에서 게임 한 판으로 만들어집니다.</p></section>' % (e(ROLE), e(NAME), e(ONE))
      + '<div class="col main">' + ''.join(_mk(i) for i in range(4)) + '</div>' + _fin + '</main>' + _tail)
assert 'maker.js' in _o and 'id="stage"' in _o
write('maker', _o)
