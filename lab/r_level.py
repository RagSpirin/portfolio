# lab/level: 읽고 지나가는 항목 하나하나가 그 그림과 이름 그대로 블록이 되어, 위에 붙어 있는 3D 레벨에 실시간으로 놓인다. 33개가 다 놓이면 캐릭터가 완성된 레벨을 달린다.
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
exec(_s)
def _sec(i):
    a = _PG.index('<section class="sec" id="%s">' % i); return _PG[a:_PG.index('</section>', a) + 10]
_fin = _PG[_PG.index('<section class="fin"'):_PG.index('</main>')]
_tail = _PG[_PG.index('</main>') + 7:].replace('<script src="build.js"></script>', '<script type="module" src="level.js"></script>')
_SN = [('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '개인 이력'), ('play', '플레이 스토리'), ('media', '영화와 책')]
_h = _PG[:_PG.index('<main>')].replace('<link rel="stylesheet" href="build.css">', '<script>document.documentElement.dataset.look=(new URLSearchParams(location.search).get("look")||"day")</script><link rel="stylesheet" href="site.css"><link rel="stylesheet" href="level.css"><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>')
_o = (_h + '<header class="top"><a class="me" href="#top">%s</a><nav class="nv">%s<a href="#fin">목표와 연락</a></nav><p class="dl">PDF <a href="../../pdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="../../pdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></header>' % (e(NAME), ''.join('<a href="#%s">%s</a>' % x for x in _SN))
      + '<main id="top"><div class="wrap"><div class="lv" id="lv"><canvas id="gl" aria-hidden="true"></canvas><p class="cap"><b id="cn">0</b> / <span id="ct">33</span><em id="cl">읽고 지나가는 항목이 하나씩 블록이 되어 이 레벨에 놓입니다</em></p></div>'
      + '<section class="hero col"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="go"><button type="button" class="pri" data-v="../../curtaincall/assets/curtaincall-play.mp4">대표작 커튼콜 영상 보기</button></p></section>' % (e(ROLE), e(NAME), e(ONE))
      + '<div class="col main">' + ''.join(_sec(x[0]) for x in _SN) + '</div></div>' + _fin + '</main>' + _tail)
import re as _re
_c = open(os.path.join(ROOT, 'build', 'build.css'), encoding='utf-8').read()
for _a, _b in [('#33353b', 'var(--t2)'), ('#55575e', 'var(--t3)'), ('#6b6d74', 'var(--t3)'), ('#77797f', 'var(--t4)'), ('#dddcd6', 'var(--ph)'), ('.bt.pri{background:var(--ink);color:#fff}', '.bt.pri{background:var(--ink);color:var(--bg)}')]: _c = _c.replace(_a, _b)
_c = _re.sub(r'rgba\(21,22,26,(\.\d+)\)', lambda m: 'color-mix(in srgb,var(--ink) %d%%,transparent)' % round(float(m.group(1)) * 100), _c)
open(os.path.join(ROOT, 'level', 'site.css'), 'w', encoding='utf-8').write(_c)
assert 'level.js' in _o and 'level.css' in _o
write('level', _o)
