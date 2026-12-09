# lab/home: lab/maker의 흐름(왼쪽에서 만드는 사람, 오른쪽에서 만들어지는 게임)은 그대로 두고 홈의 배치와 구조를 새로 짠 판. 글은 그대로.
# 주요 역량은 왼쪽 이름과 오른쪽 근거의 2단, 개인 이력은 세로 타임라인, 표지 구역은 고른 것만 크게, 프로젝트는 큰 영상과 목록.
_hm = _o
_ST2 = ['능력치', '장비', '스킬', '지식']
for _i, (_id, _nm) in enumerate(_SN):
    _a = '<section class="sec" id="%s"><h2>%s</h2>' % (_id, _nm); assert _a in _hm
    _hm = _hm.replace(_a, '<section class="sec" id="%s"><header class="sh"><h2>%s</h2><p class="pg" data-s="%d"><b>%s</b><i><u></u></i><span></span></p></header>' % (_id, _nm, _i, _ST2[_i]))
# 주요 역량: 공개판처럼 다섯 장이 한 줄에 한눈에 보이고, 고른 한 장의 근거가 바로 아래에 펼쳐진다
_a = _hm.index('<article class="sk">'); _b = _hm.index('<h3 class="th"')
_sk = _re.findall(r'<article class="sk">(<h3>.*?</h3>)(<p class="ln">.*?</p>)(.*?)</article>', _hm[_a:_b], flags=_re.S); assert len(_sk) == 5
_cards = ''.join('<article class="sk" role="button" tabindex="0" aria-pressed="%s" data-i="%d"><span class="tb"><img src="%s" alt="" loading="lazy"></span>%s%s<i class="pm" aria-hidden="true"></i></article>' % ('true' if i == 0 else 'false', i, _re.search(r'<img src="([^"]+)"', r).group(1), h, l) for i, (h, l, r) in enumerate(_sk))
_pans = ''.join('<div class="skp"%s>%s</div>' % ('' if i == 0 else ' hidden', r) for i, (h, l, r) in enumerate(_sk))
_hm = _hm[:_a] + '<div class="skc">' + _cards + '</div><div class="skd">' + _pans + '</div>' + _hm[_b:]
def _crf(m):
    ck, body = m.group(1), m.group(2); w = _re.search(r'<p class="cw">(.*?)</p>', body).group(1)
    what, when = w.rsplit(', ', 1) if ', ' in w else ('', w)
    body = body.replace('<p class="cw">%s</p>' % w, ('<p class="cw">%s</p>' % what) if what else '')
    return '<article class="cr"><p class="ck"><b>%s</b><span>%s</span></p>%s</article>' % (ck, when, body)
_hm, _n = _re.subn(r'<article class="cr"><p class="ck">(.*?)</p>(.*?)</article>', _crf, _hm, flags=_re.S); assert _n == 4
_hm = _hm.replace('<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="maker.css">', '<link rel="stylesheet" href="../maker/base.css"><link rel="stylesheet" href="../maker/maker.css"><link rel="stylesheet" href="home.css">')
_hm = _hm.replace('<script type="module" src="maker.js"></script>', '<script type="module" src="scene.js"></script><script src="home.js" defer></script>')
_a = '<canvas id="cl" aria-hidden="true">'; assert _a in _hm
_hm = _hm.replace(_a, '<canvas id="bg" aria-hidden="true"></canvas><canvas id="cc" aria-hidden="true"></canvas>' + _a)
_a = '<section class="hero col">'; assert _a in _hm
_hm = _hm.replace(_a, _a + '<div class="pt"><img src="../../assets/joo-portrait.webp" alt="주형락"><i></i></div>')
_a = '<b>한 판 완성</b>'; assert _a in _hm
_hm = _hm.replace(_a, '<em>캐릭터 완성</em><b>%s</b>' % e(NAME))
_a = '읽은 것들이 머릿속에 들어가 게임 한 판이 됐습니다. 아래는 실제로 만든 게임의 플레이 영상입니다.'; assert _a in _hm
_hm = _hm.replace(_a, '읽은 것들이 모여 %s이라는 캐릭터가 됐습니다. 아래는 실제로 만든 게임의 플레이 영상입니다.' % e(NAME))
_a = '왼쪽에서 제가 작업하고 있습니다. 읽는 항목은 그 순간 제 머릿속으로 들어가고, 오른쪽에서 게임 한 판으로 만들어집니다.'; assert _a in _hm
_hm = _hm.replace(_a, '읽는 항목은 왼쪽 캐릭터 시트에 능력치와 장비로 쌓이고, 오른쪽에서 캐릭터 한 명이 완성됩니다.')
for _i in range(4):
    _a = '<b>%s 완성</b>' % _ST[_i][0]; assert _a in _hm
    _hm = _hm.replace(_a, '<b>%s 완성</b>' % _ST2[_i])
_hm = _hm.replace('<script src="home.js" defer></script>', '<script type="module" src="bg.js"></script><script type="module" src="char.js"></script><script src="home.js" defer></script>')
assert 'home.css' in _hm and 'home.js' in _hm
write('home', _hm)
