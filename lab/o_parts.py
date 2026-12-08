# lab/parts: 구역 자체가 재료. 구역을 끝까지 읽으면 그 구역이 조각 하나가 되어 왼쪽 3D 장면으로 들어가 끼워지고, 여섯 조각이 모이면 완성된 게임 화면이 된다.
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "_PG = _build_page()")
_s = _s.replace("steps = [('그레이박스', '기본 도형으로 규칙부터'), ('첫 빌드', '캡슐 캐릭터로 직접 플레이'), ('다듬기', '톱날과 무대가 들어온 빌드'), ('완성', '지금의 커튼콜')]",
                "steps = [('소개', ''), ('프로젝트', ''), ('주요 역량', ''), ('개인 이력', ''), ('플레이 스토리', ''), ('영화와 책', '')]")
_s = _s.replace('<p class="tab"><b>커튼콜</b> 외줄타기 묘기</p>', '<p class="tab"><b>재료</b> <span id="cnt">1</span> / 6 <em id="st">구역을 다 읽으면 조각이 됩니다</em></p>')
_s = _s.replace('<img class="ly" src="%sm1-rope.webp" alt="커튼콜 첫 빌드의 외줄타기 화면"><img class="ly" src="%sm2-rope.webp" alt="커튼콜 두 번째 빌드의 외줄타기 화면"><span class="scan" id="scan"></span>', '<canvas id="gl"></canvas>%s%s')
_s = _s.replace("% (e(ROLE), e(NAME), e(ONE), svg, A, A, track, K, K)", "% (e(ROLE), e(NAME), e(ONE), '', '', '', track, K, K)")
_s = _s.replace("'<link rel=\"stylesheet\" href=\"build.css\">'", "'<link rel=\"stylesheet\" href=\"../build/build.css\"><link rel=\"stylesheet\" href=\"parts.css\"><script type=\"importmap\">{\"imports\":{\"three\":\"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js\"}}</script>'")
_s = _s.replace('<script src="build.js"></script>', '<script type="module" src="parts.js"></script>')
assert 'parts.js' in _s and 'id="cnt"' in _s and 'id="gl"' in _s
exec(_s)
for _i, (_id, _nm) in enumerate([('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '개인 이력'), ('play', '플레이 스토리'), ('media', '영화와 책')]):
    _a = _PG.index('<section class="sec" id="%s">' % _id); _b = _PG.index('</section>', _a)
    _PG = _PG[:_b] + '<p class="pc" data-pc="%d"><i></i><b>%s</b><span>재료 %d / 6</span></p>' % (_i + 1, _nm, _i + 2) + _PG[_b:]
_PG = _PG.replace('<video src="', '<video id="fv" crossorigin="anonymous" src="', 1)
write('parts', _PG)
