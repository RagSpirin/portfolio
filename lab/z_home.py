# lab/home: lab/maker의 흐름(왼쪽에서 만드는 사람, 오른쪽에서 만들어지는 게임)은 그대로 두고 홈의 배치와 구조를 새로 짠 판. 글은 그대로.
# 주요 역량은 왼쪽 이름과 오른쪽 근거의 2단, 개인 이력은 세로 타임라인, 표지 구역은 고른 것만 크게, 프로젝트는 큰 영상과 목록.
_hm = _o
_ST2 = ['스케치', '메커니즘', '그래픽', '연출']
for _i, (_id, _nm) in enumerate(_SN):
    _a = '<section class="sec" id="%s"><h2>%s</h2>' % (_id, _nm); assert _a in _hm
    _hm = _hm.replace(_a, '<section class="sec" id="%s"><header class="sh"><h2>%s</h2><p class="pg" data-s="%d"><b>%s</b><i><u></u></i><span></span></p></header>' % (_id, _nm, _i, _ST2[_i]))
def _skf(m):
    return '<article class="sk"><div class="skl">%s%s</div><div class="skr">%s</div></article>' % (m.group(1), m.group(2), m.group(3))
_hm, _n = _re.subn(r'<article class="sk">(<h3>.*?</h3>)(<p class="ln">.*?</p>)(.*?)</article>', _skf, _hm, flags=_re.S); assert _n == 5
def _crf(m):
    ck, body = m.group(1), m.group(2); w = _re.search(r'<p class="cw">(.*?)</p>', body).group(1)
    what, when = w.rsplit(', ', 1) if ', ' in w else ('', w)
    body = body.replace('<p class="cw">%s</p>' % w, ('<p class="cw">%s</p>' % what) if what else '')
    return '<article class="cr"><p class="ck"><b>%s</b><span>%s</span></p>%s</article>' % (ck, when, body)
_hm, _n = _re.subn(r'<article class="cr"><p class="ck">(.*?)</p>(.*?)</article>', _crf, _hm, flags=_re.S); assert _n == 4
_hm = _hm.replace('<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="maker.css">', '<link rel="stylesheet" href="../maker/base.css"><link rel="stylesheet" href="../maker/maker.css"><link rel="stylesheet" href="home.css">')
_hm = _hm.replace('<script type="module" src="maker.js"></script>', '<script type="module" src="scene.js"></script><script src="home.js" defer></script>')
_a = '<canvas id="cl" aria-hidden="true">'; assert _a in _hm
_hm = _hm.replace(_a, '<canvas id="bg" aria-hidden="true"></canvas>' + _a)
_a = '<section class="hero col">'; assert _a in _hm
_hm = _hm.replace(_a, _a + '<div class="pt"><img src="../../assets/joo-portrait.webp" alt="주형락"><i></i></div>')
_a = '<b>한 판 완성</b>'; assert _a in _hm
_hm = _hm.replace(_a, '<em>한 판 완성</em><b>%s</b>' % e(NAME))
_hm = _hm.replace('<script src="home.js" defer></script>', '<script type="module" src="bg.js"></script><script src="home.js" defer></script>')
assert 'home.css' in _hm and 'home.js' in _hm
write('home', _hm)
