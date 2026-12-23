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
# 공개판(../index.html)에 있고 이 판에 빠져 있던 내용을 글자 그대로 가져온다: 이력의 로고, 플레이 기록, 감상 기록, 커튼콜 정보 표와 담당 업무
_pub = open(os.path.join(ROOT, '..', 'index.html'), encoding='utf-8').read()
_fixp = lambda s: _re.sub(r'(src|href)="(?!https?:|#|\.\./)', r'\1="../../', s)
for _src, _nm in _re.findall(r'<img class="career-icon" src="([^"]+)"[^>]*><span>([^<]+?) <small>', _pub):
    _a = '<h3>%s</h3>' % _nm; assert _a in _hm, _nm
    _hm = _hm.replace(_a, '<h3><img class="lg" src="../../%s" alt="">%s</h3>' % (_src, _nm))
_st = _re.search(r'<span class="approx">약</span>([\d,]+)<small>시간</small>', _pub).group(1)
_lib = _re.search(r'라이브러리 게임 <strong>(.*?)</strong>', _pub).group(1)
_dev = _re.findall(r'<div class="device-summary">\s*<h3>(.*?)</h3>\s*<p class="record-total"><span data-library-count>(\d+)</span><small>(.*?)</small></p>\s*<p class="(?:record-basis|library-generations)">(.*?)</p>', _pub, flags=_re.S); assert len(_dev) == 2
_rec = '<ul class="rec"><li><b>Steam</b><strong>약 %s<small>시간</small></strong><span>라이브러리 게임 %s</span></li>' % (_st, _lib) + ''.join('<li><b>%s</b><strong>%s<small>%s</small></strong><span>%s</span></li>' % (h, n, u, b.replace('<br>', ', ')) for h, n, u, b in _dev) + '</ul>'
_a = _hm.index('<section class="sec" id="play">'); _b = _hm.index('<div class="shelf">', _a)
_hm = _hm[:_b] + _rec + _hm[_b:]
_cs = _re.findall(r'<div><dt>(영화|시리즈)</dt><dd>(\d+)<small>(.*?)</small></dd></div>', _pub); assert len(_cs) == 2
_ct = _re.search(r'<h3 id="cinema-record-title">(.*?)</h3>', _pub).group(1)
_rec2 = '<ul class="rec r2">' + ''.join('<li><b>%s, %s</b><strong>%s<small>%s</small></strong></li>' % (_ct, k, n, u) for k, n, u in _cs) + '</ul>'
_a = _hm.index('<section class="sec" id="media">'); _b = _hm.index('<div class="shelf">', _a)
_hm = _hm[:_b] + _rec2 + _hm[_b:]
_pa = _pub.index('id="project-curtaincall"')
_row = lambda k: _re.search(r'<div><dt>%s</dt><dd>(.*?)</dd></div>' % k, _pub[_pa:]).group(1)
_ta = _pub.index('<ul class="tool-groups">', _pa); _tools = _fixp(_pub[_ta:_pub.index('</dd>', _ta)])
_wa = _pub.index('<section class="project-work"', _pa); _work = _fixp(_pub[_wa:_pub.index('</section>', _wa) + 10])
_m = _re.search(r'<dt>기간</dt><dd>[^<]*</dd>', _hm); assert _m
_hm = _hm[:_m.end()] + '<dt>형식</dt><dd>%s</dd><dt>출시</dt><dd>%s</dd><dt>활용 도구</dt><dd>%s</dd>' % (_row('형식'), _row('출시'), _tools) + _hm[_m.end():]
_a = '<a class="bt pri" href="../../curtaincall/index.html">자세히 보기</a>'; assert _hm.count(_a) == 1
_hm = _hm.replace(_a, _work + _a)
_hm = _hm.replace('<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="maker.css">', '<link rel="stylesheet" href="../maker/base.css"><link rel="stylesheet" href="../maker/maker.css"><link rel="stylesheet" href="home.css">')
_hm = _hm.replace('<script type="module" src="maker.js"></script>', '<script type="module" src="scene.js"></script><script src="home.js" defer></script>')
_a = '<canvas id="cl" aria-hidden="true">'; assert _a in _hm
_hm = _hm.replace(_a, '<canvas id="bg" aria-hidden="true"></canvas><canvas id="cc" aria-hidden="true"></canvas>' + _a)
_a = '<section class="hero col">'; assert _a in _hm
_hm = _hm.replace(_a, _a + '<div class="pt"><img src="joo-cut.webp" alt="주형락"></div>')
_a = '<b>한 판 완성</b>'; assert _a in _hm
_hm = _hm.replace(_a, '<em>완성</em><b>%s</b>' % e(NAME))
_a = '읽은 것들이 머릿속에 들어가 게임 한 판이 됐습니다. 아래는 실제로 만든 게임의 플레이 영상입니다.'; assert _a in _hm
_hm = _hm.replace(_a, '역량과 이력, 플레이한 게임, 본 영화와 읽은 책이 모여 지금의 %s이 됐습니다. 아래는 그렇게 만든 것들입니다.' % e(NAME))
_a = '왼쪽에서 제가 작업하고 있습니다. 읽는 항목은 그 순간 제 머릿속으로 들어가고, 오른쪽에서 게임 한 판으로 만들어집니다.'; assert _a in _hm
_hm = _hm.replace(_a, '항목마다 물건이 떠 있고, 누르면 움직입니다. 읽고 지나가면 물건이 오른쪽 캐릭터에게 날아가 캐릭터가 성장합니다.')
for _i in range(4):
    _a = '<b>%s 완성</b>' % _ST[_i][0]; assert _a in _hm
    _hm = _hm.replace(_a, '<b>%s 완성</b>' % _ST2[_i])
_hm = _hm.replace('<script src="home.js" defer></script>', '<script src="fx.js" defer></script><script src="aura.js" defer></script><script type="module" src="bg.js"></script><script type="module" src="hero.js"></script><script type="module" src="target.js"></script><script type="module" src="item.js"></script><script src="home.js" defer></script>')
assert 'home.css' in _hm and 'home.js' in _hm
_hm = _hm.replace('"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}', '"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}')
exec(open(os.path.join(ROOT, 'z_more.py'), encoding='utf-8').read())
write('home', _hm)
