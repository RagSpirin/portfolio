# lab/cc: 커튼콜 하위 페이지 시안. 공개 curtaincall/index.html 의 글과 구성은 그대로 두고, lab/home 과 같은 어두운 3D 세계를 입힌다.
# <base> 로 원본 자원(그림, 영상, 스크립트)을 그대로 읽고, 겉모습은 lab/cc/cc.css, 양옆은 lab/sub/theme.js(왼쪽 서커스 천막 조립, 오른쪽 캐릭터) 와 lab/home/bg.js.
# 쓰는 법: python3 lab/x_cc.py  (저장소 루트나 lab 어디서든)
import os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import x_glass
H = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(H, '..', 'curtaincall', 'index.html'), encoding='utf-8').read()


def rep(s, a, b, n=1):
    assert a in s, a[:60]
    return s.replace(a, b, n)


s = src
s = re.sub(r'<head>', '<head><base href="../../curtaincall/">', s, count=1)
# 밝은 바탕용 보정 스크립트는 뺀다(글자 색을 인라인으로 바꾸고 body 에 zoom 을 건다)
s = re.sub(r'<script[^>]*claude-polish\.js[^>]*></script>', '', s)
s = re.sub(r'<script[^>]*text-contrast\.js[^>]*></script>', '', s)
s = rep(s, '</head>', x_glass.head('../lab/', ['cc/cc.css', 'cc/light.css']) + '</head>')
s = re.sub(r'<body([^>]*)>', r'<body\1 data-kit="cc" data-ch="[[&quot;lead&quot;, &quot;담당 범위&quot;], [&quot;origin&quot;, &quot;기획의 출발&quot;], [&quot;overview&quot;, &quot;게임 진행 구조&quot;], [&quot;stage-wire&quot;, &quot;공연에서 탈출까지&quot;], [&quot;case-tightrope&quot;, &quot;외줄타기&quot;], [&quot;case-cannon&quot;, &quot;인간 대포&quot;], [&quot;case-route&quot;, &quot;탈출로&quot;], [&quot;team-log&quot;, &quot;팀장으로서 정한 개발 순서&quot;], [&quot;documents&quot;, &quot;기획서 원문&quot;]]" data-pics=".sequence img, .reel-grid video[poster], .doc-thumb img"><canvas id="bg" aria-hidden="true"></canvas><canvas id="fg" aria-hidden="true"></canvas>'
           r'<p class="chp" aria-hidden="true"><em>커튼콜</em><b></b><span></span><i><u></u></i></p>', s, count=1)
# 공개 홈으로 돌아가는 링크(위 막대와 맨 끝 두 곳)는 lab 홈으로
s = rep(s, 'href="../index.html#project-curtaincall"', 'href="../lab/home/index.html#projects"', -1)
s = x_glass.top(s)
s = rep(s, '</body>', '<script type="module" src="../lab/home/bg.js"></script><script type="module" src="../lab/sub/theme.js"></script>' + x_glass.tail('../lab/') + '</body>')
os.makedirs(os.path.join(H, 'cc'), exist_ok=True)
open(os.path.join(H, 'cc', 'index.html'), 'w', encoding='utf-8').write(s)
print('lab/cc/index.html', len(s))
