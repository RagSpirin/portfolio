# lab/build3d: lab/build와 같은 짜임에, 왼쪽 장면을 3D로. 구역 하나하나가 재료(구조물, 장치, 색과 조명)를 보태고 끝에서 완성된 게임이 드러난다.
_s = open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read()
_s = _s.replace("write('build', _build_page())", "write('build3d', _build_page())")
_s = _s.replace("steps = [('그레이박스', '기본 도형으로 규칙부터'), ('첫 빌드', '캡슐 캐릭터로 직접 플레이'), ('다듬기', '톱날과 무대가 들어온 빌드'), ('완성', '지금의 커튼콜')]",
                "steps = [('그레이박스', '기본 도형으로 세운 외줄타기'), ('구조물', '프로젝트가 뼈대를 세움'), ('장치', '주요 역량이 장치를 닮'), ('색과 조명', '플레이 스토리가 분위기를 입힘'), ('완성', '지금의 커튼콜')]")
_s = _s.replace('<img class="ly" src="%sm1-rope.webp" alt="커튼콜 첫 빌드의 외줄타기 화면"><img class="ly" src="%sm2-rope.webp" alt="커튼콜 두 번째 빌드의 외줄타기 화면"><span class="scan" id="scan"></span>', '<canvas id="gl" data-a="%s%s"></canvas>')
_s = _s.replace("% (e(ROLE), e(NAME), e(ONE), svg, A, A, track, K, K)", "% (e(ROLE), e(NAME), e(ONE), svg, '', '', track, K, K)")
_s = _s.replace("'<link rel=\"stylesheet\" href=\"build.css\">'", "'<link rel=\"stylesheet\" href=\"../build/build.css\"><link rel=\"stylesheet\" href=\"b3d.css\"><script type=\"importmap\">{\"imports\":{\"three\":\"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js\"}}</script>'")
_s = _s.replace('<script src="build.js"></script>', '<script type="module" src="b3d.js"></script>')
assert 'b3d.js' in _s and 'id="gl"' in _s and '색과 조명' in _s
exec(_s)
