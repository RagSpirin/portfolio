# lab/stage: lab/build3d 위에서 짝만 형락 님 말대로. 프로젝트=구조물, 주요 역량=스케치와 기획, 개인 이력=장치(스케치가 실제로), 플레이 스토리=연출, 영화와 책=색과 분위기. 구역을 다 읽으면 그 재료가 무대에 들어간다.
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
_s = _s.replace("steps = [('그레이박스', '기본 도형으로 규칙부터'), ('첫 빌드', '캡슐 캐릭터로 직접 플레이'), ('다듬기', '톱날과 무대가 들어온 빌드'), ('완성', '지금의 커튼콜')]",
                "steps = [('구조물', '프로젝트'), ('스케치', '주요 역량'), ('장치', '개인 이력'), ('연출', '플레이 스토리'), ('색과 분위기', '영화와 책'), ('완성', '커튼콜')]")
_s = _s.replace('<p class="tab"><b>커튼콜</b> 외줄타기 묘기</p>', '<p class="tab"><b>커튼콜</b> 외줄타기 묘기<em id="st"></em></p>')
_s = _s.replace('<img class="ly" src="%sm1-rope.webp" alt="커튼콜 첫 빌드의 외줄타기 화면"><img class="ly" src="%sm2-rope.webp" alt="커튼콜 두 번째 빌드의 외줄타기 화면"><span class="scan" id="scan"></span>', '<canvas id="gl" data-a="%s%s"></canvas>')
_s = _s.replace("% (e(ROLE), e(NAME), e(ONE), svg, A, A, track, K, K)", "% (e(ROLE), e(NAME), e(ONE), svg, '', '', track, K, K)")
_s = _s.replace("'<link rel=\"stylesheet\" href=\"build.css\">'", "'<link rel=\"stylesheet\" href=\"../build/build.css\"><link rel=\"stylesheet\" href=\"../build3d/b3d.css\"><link rel=\"stylesheet\" href=\"stage.css\"><script type=\"importmap\">{\"imports\":{\"three\":\"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js\"}}</script>'")
_s = _s.replace('<script src="build.js"></script>', '<script type="module" src="stage.js"></script>')
assert 'stage.js' in _s and 'id="gl"' in _s and 'id="st"' in _s and '색과 분위기' in _s
exec(_s)
for _i, (_id, _sec, _nm, _v) in enumerate([('projects', '프로젝트', '구조물', '무대에 섰습니다'), ('skills', '주요 역량', '스케치', '무대에 그려졌습니다'), ('career', '개인 이력', '장치', '무대에 놓였습니다'), ('play', '플레이 스토리', '연출', '무대를 움직입니다'), ('media', '영화와 책', '색과 분위기', '무대에 입혀졌습니다')]):
    _a = _PG.index('<section class="sec" id="%s">' % _id); _b = _PG.index('</section>', _a)
    _PG = _PG[:_b] + '<p class="pc" data-pc="%d"><i></i><b>%s</b><span class="w0">%s 구역을 다 읽으면 무대에 들어갑니다</span><span class="w1">%s</span><span class="n">재료 %d / 5</span></p>' % (_i, _nm, _sec, _v, _i + 1) + _PG[_b:]
write('stage', _PG)
