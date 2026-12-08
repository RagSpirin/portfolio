# lab/forge: 본문 뒤 화면 전체에 흐리게 깔린 3D 무대. 읽고 지나간 카드가 날아가 줄, 발판, 철골, 설계선, 장치, 움직임, 색과 조명으로 변해 한 장면에 쌓이고, 끝에서 선명해지며 하나의 게임으로 드러난다.
import re as _re
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
exec(_s)
def _sec(i):
    a = _PG.index('<section class="sec" id="%s">' % i); return _PG[a:_PG.index('</section>', a) + 10]
_fin = _PG[_PG.index('<section class="fin"'):_PG.index('</main>')]
assert '<div class="stage"><video ' in _fin
_fin = _fin.replace('<div class="stage"><video ', '<div class="reveal" id="reveal"><p class="rv"><b>커튼콜</b><span>읽고 지나온 재료 <i id="rvn">29</i>개가 한 편의 게임이 됐습니다. 아래는 실제 게임 영상입니다.</span></p></div><div class="stage" id="stage"><video id="fv" ')
assert '<div class="fw">' in _fin
_fin = _fin.replace('<div class="fw">', '<div class="col main pj">' + _sec('projects') + '</div><div class="fw">', 1)
_tail = _PG[_PG.index('</main>') + 7:].replace('<script src="build.js"></script>', '<script type="module" src="forge.js"></script>')
_SN = [('skills', '주요 역량'), ('career', '개인 이력'), ('play', '플레이 스토리'), ('media', '영화와 책')]
_c = open(os.path.join(ROOT, 'build', 'build.css'), encoding='utf-8').read()
for _a, _b in [('#33353b', 'var(--t2)'), ('#55575e', 'var(--t3)'), ('#6b6d74', 'var(--t3)'), ('#77797f', 'var(--t4)'), ('#dddcd6', 'var(--ph)'), ('#24262b', 'var(--t2)'), ('.bt.pri{background:var(--ink);color:#fff}', '.bt.pri{background:var(--ink);color:var(--bg)}')]: _c = _c.replace(_a, _b)
_c = _re.sub(r'rgba\(21,22,26,(\.\d+)\)', lambda m: 'color-mix(in srgb,var(--ink) %d%%,transparent)' % round(float(m.group(1)) * 100), _c)
os.makedirs(os.path.join(ROOT, 'forge'), exist_ok=True); open(os.path.join(ROOT, 'forge', 'base.css'), 'w', encoding='utf-8').write(_c)
_h = _PG[:_PG.index('<main>')].replace('<link rel="stylesheet" href="build.css">', '<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="forge.css"><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>')
_o = (_h + '<canvas id="bg" aria-hidden="true"></canvas>'
      + '<header class="top"><a class="me" href="#top">%s</a><nav class="nv">%s<a href="#fin">목표와 연락</a></nav><p class="hud">재료 <b id="cn">0</b><span>/ <span id="ct">29</span></span></p><p class="dl">PDF <a href="../../pdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="../../pdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></header>' % (e(NAME), ''.join('<a href="#%s">%s</a>' % x for x in _SN + [('projects', '프로젝트')]))
      + '<main id="top"><section class="hero col"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="how">지금 양옆에는 캐릭터 하나뿐입니다. 읽고 지나간 것들이 설계선과 무대와 조명이 되어, 끝에서 한 편의 게임이 됩니다.</p></section>' % (e(ROLE), e(NAME), e(ONE))
      + '<div class="col main">' + ''.join(_sec(x[0]) for x in _SN) + '</div>' + _fin + '</main>' + _tail)
assert 'forge.js' in _o and 'id="stage"' in _o
write('forge', _o)
