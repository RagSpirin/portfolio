# lab/craft: 재료 칸과 조합. 읽은 항목이 왼쪽 칸에 그림으로 쌓이고, 구역이 끝나면 화면 전체가 넘어가며 가운데에서 그 재료로 게임이 한 단계 완성된다.
# 단계 그림은 전부 실제 자료: 기획서 스토리보드, 첫 테스트 빌드, 두 번째 테스트 빌드, 최종 테스트 빌드, 플레이 영상. 끝 전까지는 게임 이름을 드러내지 않는다.
import re as _re
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
exec(_s)
def _sec(i):
    a = _PG.index('<section class="sec" id="%s">' % i); return _PG[a:_PG.index('</section>', a) + 10]
_fin = _PG[_PG.index('<section class="fin"'):_PG.index('</main>')]
_a = _fin.index('<div class="stage">'); _b = _fin.index('<div class="fw">')
_tail = _PG[_PG.index('</main>') + 7:].replace('<script src="build.js"></script>', '<script src="craft.js"></script>')
_SN = [('skills', '주요 역량'), ('career', '개인 이력'), ('play', '플레이 스토리'), ('media', '영화와 책')]
_c = open(os.path.join(ROOT, 'build', 'build.css'), encoding='utf-8').read()
for _x, _y in [('#33353b', 'var(--t2)'), ('#55575e', 'var(--t3)'), ('#6b6d74', 'var(--t3)'), ('#77797f', 'var(--t4)'), ('#dddcd6', 'var(--ph)'), ('#24262b', 'var(--t2)'), ('.bt.pri{background:var(--ink);color:#fff}', '.bt.pri{background:var(--ink);color:var(--bg)}')]: _c = _c.replace(_x, _y)
_c = _re.sub(r'rgba\(21,22,26,(\.\d+)\)', lambda m: 'color-mix(in srgb,var(--ink) %d%%,transparent)' % round(float(m.group(1)) * 100), _c)
os.makedirs(os.path.join(ROOT, 'craft'), exist_ok=True); open(os.path.join(ROOT, 'craft', 'base.css'), 'w', encoding='utf-8').write(_c)
_h = _PG[:_PG.index('<main>')].replace('<link rel="stylesheet" href="build.css">', '<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="craft.css">')
# 단계 이름, 구역 제목 아래 한 줄, 조합이 끝났을 때의 문장
_ST = [('스케치', '하나를 읽을 때마다 양옆 화면이 한 조각씩 <b>스케치</b>로 바뀝니다.', '주요 역량 다섯 가지가 게임의 밑그림이 됐습니다. 다음은 개인 이력으로 메커니즘을 세웁니다.'),
       ('메커니즘', '하나를 읽을 때마다 양옆 스케치가 한 조각씩 <b>메커니즘</b>으로 바뀝니다.', '개인 이력 네 가지가 움직이는 규칙이 됐습니다. 다음은 플레이 스토리로 그래픽을 입힙니다.'),
       ('그래픽', '한 편을 지날 때마다 양옆 화면에 한 조각씩 <b>그래픽</b>이 입혀집니다.', '플레이한 게임 여섯 편이 색과 배경, 캐릭터가 됐습니다. 다음은 영화와 책으로 연출을 넣습니다.'),
       ('연출', '한 편을 지날 때마다 양옆 화면에 한 조각씩 <b>연출</b>이 들어갑니다.', '영화 여섯 편과 책 여덟 권이 조명과 분위기가 됐습니다. 이제 네 단계를 합칩니다.')]
def _zone(i):
    x = _sec(_SN[i][0]); a = x.index('</h2>') + 5
    return '<div class="col main">' + x[:a] + '<p class="makes">%s</p>' % _ST[i][1] + x[a:] + '</div>'
def _gate(i):
    last = i == 3
    vid = _fin[_a:_b].replace('<div class="stage">', '').replace('<video ', '<video id="fv" class="gv" ', 1)
    vid = vid[:vid.rindex('</div>')] if last else ''
    return ('<div class="gate t%d%s" data-s="%d"><div class="bands" aria-hidden="true">%s</div><div class="pin"><div class="gi">'
            '<header class="gh"><div class="gt"><h3>%s</h3><b class="gc"></b></div><p class="gs"><b class="cap"></b><span class="sy">%s</span></p></header>'
            '<div class="gf"><p class="none">아직 아무것도 없습니다</p><img class="old" alt="" hidden>%s<div class="strips"></div>%s</div>'
            '<ol class="ing"></ol>%s</div></div></div>'
            % (i + 1, ' last' if last else '', i, '<i></i>' * 8, _ST[i][0], _ST[i][2], vid, '<div class="strips fz"></div>' if last else '', '<ol class="ing fz"></ol>' if last else ''))
_rest = '<section class="fin" id="fin"><div class="col main pj">' + _sec('projects') + '</div>' + _fin[_b:].replace('<div class="fw">', '<div class="fw" id="goal">', 1)
_o = (_h
      + '<header class="top"><a class="me" href="#top">%s</a><nav class="nv">%s<a href="#goal">목표와 연락</a></nav><p class="dl">PDF <a href="../../pdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="../../pdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></header>' % (e(NAME), ''.join('<a href="#%s">%s</a>' % x for x in _SN + [('projects', '프로젝트')]))
      + '<div id="bgf" aria-hidden="true"></div><aside class="bin" id="bin" aria-hidden="true"><p class="bh"><b></b><span></span></p><ol class="slots"></ol></aside>'
      + '<aside class="lad" id="lad" aria-hidden="true"><p class="lh">만들어지는 게임</p><ol>%s</ol></aside>' % ''.join('<li><i></i><p><b>%s</b><span></span></p></li>' % n for n in ['스케치', '메커니즘', '그래픽', '연출', '완성'])
      + '<main id="top"><section class="hero col"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="how">항목 하나를 읽을 때마다 양옆 화면이 한 조각씩 바뀝니다. 스케치, 메커니즘, 그래픽, 연출 순서로 게임 하나가 만들어집니다.</p></section>' % (e(ROLE), e(NAME), e(ONE))
      + ''.join(_zone(i) + (_gate(i) if i == 3 else '') for i in range(4)) + _rest + '</main>' + _tail)
assert 'craft.js' in _o and 'id="fv"' in _o and _o.count('class="gate') == 1
write('craft', _o)
