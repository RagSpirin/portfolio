# lab/inter: 옆 장면 없이, 구역이 끝날 때마다 화면 폭 전체의 3D 무대가 나오고 그 구역의 재료 하나하나(역량, 프로젝트, 이력, 게임, 영화, 책)가 무대에 더해진다. 빈 무대(0)에서 시작해 끝에서 완성된 게임.
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
exec(_s)
def _sec(i):
    a = _PG.index('<section class="sec" id="%s">' % i); return _PG[a:_PG.index('</section>', a) + 10]
_fin = _PG[_PG.index('<section class="fin"'):_PG.index('</main>')]
_tail = _PG[_PG.index('</main>') + 7:]
_K = '../../curtaincall/assets/'
_ST = [('skills', '주요 역량', '스케치', [x[0] for x in SK]),
       ('projects', '프로젝트', '뼈대', [x['t'] if isinstance(x, dict) else x[0] for x in PR] + ['리바이어던 도끼 분석서']),
       ('career', '개인 이력', '장치', [(x['org'] if isinstance(x, dict) else x[1]).split('(')[0] for x in CAREER]),
       ('play', '플레이 스토리', '연출', [x['name'] for x in P_GAMES]),
       ('media', '영화와 책', '색과 분위기', [x['name'].split(':')[0] for x in P_FILMS + P_BOOKS])]
_TOT = sum(len(x[3]) for x in _ST)
def _band(i, sec, mat, items, base):
    chips = ''.join('<li>%s</li>' % e(x) for x in items)
    return ('<div class="band" data-b="%d" data-base="%d"><canvas aria-hidden="true"></canvas><p class="cap"><b>%s</b><span>%s의 재료 %d개</span></p><p class="cnt"><b>%d</b> / %d</p><ul class="chips">%s</ul></div>'
            % (i, base, e(mat), e(sec), len(items), base, _TOT, chips))
_body = ['<header class="top"><a class="me" href="#top">%s</a><nav class="nv">%s<a href="#fin">목표와 연락</a></nav><p class="dl">PDF <a href="../../pdf/joo-hyungrak-portfolio-landscape.pdf" download>가로</a><a href="../../pdf/joo-hyungrak-portfolio-portrait.pdf" download>세로</a></p></header>'
         % (e(NAME), ''.join('<a href="#%s">%s</a>' % (x[0], x[1]) for x in _ST)),
         '<main id="top"><section class="hero col"><p class="role">%s</p><h1>%s</h1><p class="one">%s</p><p class="go"><button type="button" class="pri" data-v="%scurtaincall-play.mp4">대표작 커튼콜 영상 보기</button></p></section>' % (e(ROLE), e(NAME), e(ONE), _K),
         '<div class="band b0" data-b="-1" data-base="0"><canvas aria-hidden="true"></canvas><p class="cap"><b>빈 무대</b><span>구역 하나를 읽을 때마다 그 안의 재료가 무대에 들어옵니다</span></p><p class="cnt"><b>0</b> / %d</p></div>' % _TOT]
_base = 0
for _i, (_id, _sn, _mat, _items) in enumerate(_ST):
    _body.append('<div class="col main">%s</div>' % _sec(_id)); _body.append(_band(_i, _sn, _mat, _items, _base)); _base += len(_items)
_body.append(_fin + '</main>' + _tail.replace('<script src="build.js"></script>', '<script type="module" src="inter.js"></script>'))
_h = _PG[:_PG.index('<main>')].replace('<link rel="stylesheet" href="build.css">', '<link rel="stylesheet" href="../build/build.css"><link rel="stylesheet" href="inter.css"><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}</script>')
_o = _h + ''.join(_body)
assert 'inter.js' in _o and 'inter.css' in _o
write('inter', _o)
