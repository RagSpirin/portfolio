# lab/site: 화면을 가리는 고정 장면 없이 사이트 자체가 재료로 완성된다. 항목은 뼈대(회색 틀)에서 제자리에서 실물로 바뀌고, 모은 재료는 오른쪽 가장자리 칸에 쌓이며, 구역마다 사이트 전체가 한 단계씩 바뀐다(뼈대, 설계선, 입체, 연출, 색과 분위기). 끝에서 재료 33개가 모여 한 장의 게임 화면이 된다.
import re as _re
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
exec(_s)
def _sec(i):
    a = _PG.index('<section class="sec" id="%s">' % i); return _PG[a:_PG.index('</section>', a) + 10]
_fin = _PG[_PG.index('<section class="fin"'):_PG.index('</main>')]
assert '<div class="stage"><video ' in _fin and '<p class="lb">완성</p>' in _fin
_fin = _fin.replace('<div class="stage"><video ', '<div class="stage"><canvas id="wall" aria-hidden="true"></canvas><video id="fv" ')
_tail = _PG[_PG.index('</main>') + 7:].replace('<script src="build.js"></script>', '<script type="module" src="site.js"></script>')
_SN = [('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '개인 이력'), ('play', '플레이 스토리'), ('media', '영화와 책')]
_c = open(os.path.join(ROOT, 'build', 'build.css'), encoding='utf-8').read()
for _a, _b in [('#33353b', 'var(--t2)'), ('#55575e', 'var(--t3)'), ('#6b6d74', 'var(--t3)'), ('#77797f', 'var(--t4)'), ('#dddcd6', 'var(--ph)'), ('#24262b', 'var(--t2)'), ('.bt.pri{background:var(--ink);color:#fff}', '.bt.pri{background:var(--ink);color:var(--bg)}')]: _c = _c.replace(_a, _b)
_c = _re.sub(r'rgba\(21,22,26,(\.\d+)\)', lambda m: 'color-mix(in srgb,var(--ink) %d%%,transparent)' % round(float(m.group(1)) * 100), _c)
os.makedirs(os.path.join(ROOT, 'site'), exist_ok=True); open(os.path.join(ROOT, 'site', 'base.css'), 'w', encoding='utf-8').write(_c)
_h = _PG[:_PG.index('<main>')].replace('<link rel="stylesheet" href="build.css">', '<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="site.css"><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>')
_o = (_h + '<div class="lights" id="lights" aria-hidden="true"></div><div class="guides" aria-hidden="true"><i></i><i></i><b></b></div>'
      + '<header class="top"><a class="me" href="#top">%s</a><nav class="nv">%s<a href="#fin">목표와 연락</a></nav><p class="hud"><span id="stg">뼈대</span><b id="cn">0</b><span>/ <span id="ct">33</span></span></p><p class="dl">PDF <a href="../../pdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="../../pdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></header>' % (e(NAME), ''.join('<a href="#%s">%s</a>' % x for x in _SN))
      + '<aside class="rail" id="rail" aria-hidden="true"></aside>'
      + '<main id="top"><section class="hero col"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="go"><button type="button" class="pri" data-v="../../curtaincall/assets/curtaincall-play.mp4">대표작 커튼콜 영상 보기</button></p><p class="how">이 사이트는 뼈대만 있는 상태에서 시작합니다. 읽고 지나가는 항목 하나하나가 재료가 되어 사이트를 완성합니다.</p></section>' % (e(ROLE), e(NAME), e(ONE))
      + '<div class="col main">' + ''.join(_sec(x[0]) for x in _SN) + '</div>' + _fin + '</main>' + _tail)
assert 'site.js' in _o and 'id="wall"' in _o
write('site', _o)
