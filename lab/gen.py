# -*- coding: utf-8 -*-
# 테마 시안 3종 생성: python3 lab/gen.py  (글은 index.html 확정 문장 그대로)
import re, math, os, html
ROOT = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(ROOT, '..', 'index.html'), encoding='utf-8').read()
mail = re.search(r'mailto:([^"]+)', src).group(1)
tel = re.search(r'href="tel:[^"]+">([^<]+)<', src).group(1)
A = '../../'
NAME, ROLE = '주형락', '재미가 먼저인 게임 기획자'
ONE = '그래픽보다 핵심 메커니즘을 먼저 그레이 박스로 구현해 직접 플레이하고, 다른 사람이 어디서 웃고 어느 순간 손을 멈추는지 관찰하며 규칙을 다듬습니다.'
CAREER = [
 ('실무 경력', '펄어비스', '붉은사막 QA', '2025.10.28 — 2026.01.26', ['챕터와 일일 콘텐츠를 플레이하며 진행 오류 점검', '시퀀스 장면을 녹화하고 더빙 검수', '버그와 크래시 재현 조건을 확인하고 Jira에 기록'], ('QA 근무일지', 'qa-journal/index.html')),
 ('교육', '디벨로켓(구 경일게임아카데미)', '게임기획자과정 38기', '2026.03 — 2026.12', ['팀장으로서 팀 의견 조율과 진행 보고로 공로상 수상', '팀 프로젝트 3회 모두 팀장: 방탈출 비주얼 노벨(5인), RPG 로그라이트 기획(5인), Unity 게임 커튼콜(4인)'], None),
 ('학력', '한양대학교 ERICA', 'ICT융합학부, 2026.02 졸업', '', ['소프트웨어융합대학 제8대 학생회장', '1,800명 규모 새내기 배움터 운영 총괄', '한양대학교 총장 공로상 수상'], ('학생회장 활동', 'student-council/index.html')),
 ('병역', '해병대 만기전역', '', '2019.04 – 2020.11', [], None),
]
SK = [
 ('플레이어 학습 설계', '게임 내 학습의 과정이 몰입과 재미가 되도록 설계하는 기획 역량', ['서커스 탈출 협동 게임의 마지막 탈출 구간을 단독으로 설계하고 구현. 안내 문구 없이 조명과 벽의 틈으로 다음 발판을 찾게 구성', '공연에서 익힌 외줄타기, 공중그네, 인간 대포 조작을 탈출 구간에서 그대로 쓰게 배치', '공모전 핀볼 게임은 판마다 한 가지씩 익히고 뒤에서 함께 쓰도록 순서 설계'], ['curtaincall/assets/live-first.webp', 'curtaincall/assets/live-conveyor.webp'], '탈출로 동선. 공연에서 익힌 대포에서 외줄로 이어지는 첫 구간(왼쪽), 봉 두 갈래와 대포, 세 길이 한곳에서 다시 만나는 구간(오른쪽)'),
 ('게이머의 시선', '기획자이기 전에 한 명의 게이머. 게이머의 시선에서 재미를 먼저 검증', ['외줄타기 묘기를 그레이박스(기본 도형만으로 만든 시험판)로 먼저 구현해 팀원들과 플레이. 재미를 확인한 뒤에야 개발 진행', '한 명이 날아가는 동안 동료가 기다리기만 하던 인간 대포를, 동료가 트램펄린으로 받아 주는 규칙으로 재설계', '플레이테스트 세 차례로 재미 검증. 다시 하고 싶다는 응답 11명 중 3명 → 12명 중 11명', '재미를 판단하는 기준은 독서와 혼자 생각하는 시간으로 유지'], ['curtaincall/assets/m1-rope.webp', 'curtaincall/assets/m3-tightrope-duet.webp'], '외줄타기. 첫 테스트 빌드(왼쪽)와 최종 테스트 빌드(오른쪽)'),
 ('피드백 수용', '다른 의견과 조언을 반기고, 스스로 소화해 더 나아지는 수용력', ['설문 문항 "플레이 중 다음에 무엇을 해야 하는지 알 수 있었나요?"에 ‘알 수 있었다’ 12명 중 1명 → 10명 중 7명', '‘컨셉부터 다시’라는 의견을 듣고 공연 묘기를 게임의 중심으로 재정리. 공연에서 익힌 묘기로 건너는 탈출로 설계', '첫 테스트에서 왜 떨어졌는지 모르겠다는 의견을 받고 연습용 리허설 구간 추가. 외줄타기 완주 6회 중 0회 → 12회 중 4회'], ['assets/first-test-next-step.png', 'assets/last-test-next-step.png'], '구글 폼 응답 화면. 첫 테스트(왼쪽)와 마지막 테스트(오른쪽)'),
 ('리더십', '주도적으로 사람들을 이끌어 함께 결과를 만들어 내는 리더십', ['4인 팀 팀장으로 게임 원안과 개발 순서를 정하고 최종 빌드까지 완성', '기획, 개발, 에셋으로 흩어진 작업을 게임 속 장면별 담당제로 바꾸고, 담당자마다 달랐던 조작을 하나로 통일', '단과대학 학생회장으로 1,800명 규모 2박 3일 신입생 행사를 기획하고 총괄. 65개 항목 진행표(큐시트) 작성'], ['student-council/orientation-stage-solo.webp'], '강당 무대에서 신입생을 맞이하는 모습'),
 ('재해석', '다양한 콘텐츠와 경험을 기획으로 재해석하는 응용력', ['NES부터 PS5까지의 게임, 영화 814편과 시리즈 93편, 인문학과 과학책을 기획의 재료로 활용', '탈출 구간의 공간은 영화 〈브루탈리스트〉와 브루탈리즘 건축 기법에서 착안한 육중한 콘크리트 공장', '튀르키예 아야 소피아 대성당에서 느낀 웅장함과 공간감을 탈출 구간 분위기에 반영', '즐겨 보던 웹툰의 갇힌 서커스단 설정과 협동 게임 장르 ‘프렌드 슬롭’을 결합해 게임 원안 구상'], ['curtaincall/assets/m3-route.webp', 'assets/brutalist-interior.webp'], '게임 속 탈출로(왼쪽)와 건축물 내부(오른쪽)'),
]
PR = [
 dict(t='커튼콜', s='협동 서커스 탈출 게임', d='공연으로 자금을 모으고 대기실에서 단서를 찾아, 무대에서 익힌 묘기로 서커스를 탈출하는 2~4인 협동 게임', img='curtaincall/assets/m3-tightrope-duet.webp', link='curtaincall/index.html', ll='커튼콜 프로젝트 보기', v='curtaincall/assets/curtaincall-play.mp4',
  meta=[('개발 기간', '2026.09.21 – 진행 중'), ('형식', 'PC, 2~4인 협동 서커스 탈출 게임'), ('팀 구성 / 역할', '4인 / 팀장, 게임 원안 및 제작 총괄, 게임 기획 및 구현'), ('출시', 'Steam, 스토브 인디 출시 준비 중, 공동사업 대표')],
  duty=[('게임 원안과 묘기 구상', ['공연에서 배운 묘기로 서커스를 탈출한다는 원안과 모든 묘기의 규칙을 직접 구상', '이야기와 플레이 흐름을 그림으로 정리한 뒤, 그레이박스로 외줄타기 재미 검증']), ('공연장과 협동 규칙', ['인간 대포의 발사와 받기 메커니즘을 직접 구상. 초기 규칙에서 지상의 동료가 기다리기만 하던 문제를 발견', '발사된 동료의 착지를 돕는 규칙으로 재설계하고 구현']), ('탈출로와 거구 추격자', ['탈출로 전체를 단독으로 설계하고 구현', '추격자에게 쫓기면서도 각자 길을 고르고 마지막 작업장에서 다시 만나도록 동선 구성']), ('팀 운영과 테스트', ['장면별 담당자와 테스트 날짜를 정하고, 각 개발 단계에 꼭 필요한 기능을 선별', '설문과 플레이 기록을 검토하고 공연과 탈출 구간의 묘기 조작을 통일'])]),
 dict(t='DOLL EYE PINBALL', s='NHN Game x AI 해커톤 공모전', d='인형의 유리눈을 공처럼 튕겨 저주받은 장난감을 수리하는 핀볼 로그라이트', img='pinball/wave-one.webp', link='pinball/index.html', ll='핀볼 프로젝트 보기', v='pinball/gameplay.mp4',
  meta=[('개발 기간', '2026.07.14 – 08.10'), ('형식', '웹, 핀볼 로그라이트'), ('팀 구성 / 역할', '3인 / PM, 제작 일정 관리, 시스템과 레벨 기획, 아트와 사운드 제작')],
  duty=[('수리부품 시스템', ['팀원이 제안한 부품 콘셉트를 바탕으로 어디에 장착하면 어떤 효과가 발동하는지 설계', '기획한 4종 중 3종을 최종 게임에 적용']), ('핀볼판과 표적 배치', ['공을 튕기는 장치와 부품의 위치를 정하고, 단계마다 집중해서 노릴 표적을 배치', '직접 플레이하며 난이도와 보상 조정']), ('일정과 제출', ['3주간 초기 버전을 시험한 뒤 팀과 콘셉트를 다시 결정', '남은 열흘 동안 완성할 기능과 작업 순서를 정하고 웹 게임과 제출 자료 5종 마감'])]),
 dict(t='G’olem', s='AI 게임 어시스턴트', d='공략을 찾으러 게임을 벗어나지 않도록, 게임 화면 위에 지금 상황에 맞는 다음 행동을 알려 주는 서비스', img='golem/village-concept.webp', link='golem/index.html', ll='창업 프로젝트 보기', v=None,
  meta=[('활동 기간', '2025년'), ('형식', '학생 창업 프로젝트'), ('팀 구성 / 역할', 'KeyMix 4인 / 팀장, 서비스 기획 총괄')],
  duty=[('서비스 기획', ['공략을 찾아 게임을 벗어나는 불편에서 출발', '게임 화면 위에 현재 상황에 맞는 다음 행동을 표시하는 서비스 기획']), ('팀 성과', ['서비스 콘셉트 설계와 시제품의 기본 동작 확인', '교내 창업아이디어 대회 입상', '학생창업유망팀 300 선정'])]),
]
PLAY_H, PLAY_T = '꿈이 시작된 곳', re.search(r'여덟 살 때 아버지가[^<]+', src).group(0).strip()
GAMES = [('젤다의 전설 브레스 오브 더 와일드', '레벨 디자인', 'cover-zelda-botw-full'), ('언더테일', '스토리텔링', 'cover-undertale'), ('갓 오브 워 라그나로크', '연출', 'cover-god-of-war-ragnarok'), ('발더스 게이트 3', '개발 철학', 'cover-baldurs-gate-3'), ('보더랜드 2', '수집과 성장', 'cover-borderlands-2'), ('슈퍼 마리오 갤럭시', '공간과 장치', 'cover-super-mario-galaxy')]
GOAL = '플레이어의 기억에 오래 남는 게임을 만들어, 올해의 게임(GOTY) 무대에 서는 것이 목표입니다.'
SEC = [('career', '개인 이력'), ('skills', '주요 역량'), ('projects', '프로젝트'), ('play', '플레이 스토리'), ('goal', '앞으로의 목표')]

def _picks(cls):
    i = src.find(cls); j = src.find('</section>', i); seg = src[i:j]; out = []
    for m in re.finditer(r'<li class="pick"([^>]*)>([\s\S]*?)</li>', seg):
        at, body = m.group(1), m.group(2)
        g = lambda k: (re.search(k + r'="([^"]*)"', at) or [None, ''])[1]
        t = lambda r: html.unescape(re.sub(r'<[^>]+>', '', (re.search(r, body) or [None, ''])[1])).strip()
        out.append(dict(about=html.unescape(g('data-about')), keys=[k for k in html.unescape(g('data-keys')).split('|') if k], aspect=html.unescape(g('data-aspect')), img=(re.search(r'<img[^>]*src="([^"]+)"', body) or [None, ''])[1], name=t(r'<h5>([\s\S]*?)</h5>'), by=t(r'class="pick-by">([\s\S]*?)</p>'), note=t(r'class="pick-note">([\s\S]*?)</p>'), href=(re.search(r'class="pick-top" href="([^"]+)"', body) or [None, ''])[1]))
    return out
P_GAMES, P_FILMS, P_BOOKS = _picks('medium-games'), _picks('medium-films'), _picks('medium-books')
FILM_T = re.search(r'아버지가 모으시던 DVD[^<]+', src).group(0).strip()
BOOK_T = re.search(r'다른 의견을 듣는 걸 좋아하지만[^<]+', src).group(0).strip()
TOOLS = [('게임 개발', [('Unity', 'unity.svg'), ('Godot', 'godot.svg'), ('C#', 'csharp.svg'), ('GDScript', 'gdscript.svg')]), ('기획과 문서', [('Confluence', 'confluence.svg'), ('Notion', 'notion.svg'), ('PowerPoint', 'powerpoint.svg'), ('한글', 'hwp.png'), ('스프레드시트', 'spreadsheet.svg')]), ('일정, 이슈, 소통', [('Jira', 'jira.svg'), ('Discord', 'discord.svg')]), ('버전 관리', [('Git', 'git.svg'), ('GitHub', 'github.svg'), ('Perforce', 'perforce.svg')]), ('아트와 사운드', [('Blender', 'blender.svg'), ('Canva', 'canva.svg'), ('Adobe Firefly', 'firefly.svg'), ('Leonardo.Ai', 'leonardo.png'), ('ElevenLabs', 'elevenlabs.svg')]), ('AI 개발 보조', [('ChatGPT', 'chatgpt.svg'), ('Claude', 'claude.svg'), ('Claude Code', 'claude-code.svg'), ('Codex', 'codex.svg'), ('Unity MCP', 'mcp.svg')])]
AXE = dict(t='리바이어던 도끼 분석서', s='갓 오브 워(2018), 라그나로크', d='던지고, 박히고, 돌아오는 도끼 하나가 전투의 손맛을 어떻게 만드는지 구조, 규칙, 연출, 설계 의도로 나눠 분석했습니다.', img='analysis/leviathan-axe/img/axe-hero.webp', link='analysis/leviathan-axe/index.html',
  rows=[('대상', ['갓 오브 워(2018)와 갓 오브 워 라그나로크의 무기 리바이어던 도끼']), ('범위', ['조작, 조준 보조, 근접, 투척, 회수, 서리, 룬 공격, 성장, 화면 정보']), ('찾은 것', ['고정 없이 여러 적을 상대하게 만드는 조준 보조', '맞을 것처럼 보이는 적은 실제로 맞게 하는 빨려 들기 보정', '손맛의 절반을 만드는 돌아오는 1초, 회수']), ('정리한 것', ['도끼를 여덟 부품으로 나눈 구조, 데이터 구조, 아홉 단계 구현 순서'])])
GOTY = [('2017', '젤다의 전설 브레스 오브 더 와일드', 'closing-zelda-botw'), ('2018', '갓 오브 워', 'closing-god-of-war-2018'), ('2019', '세키로: 섀도우 다이 트와이스', 'closing-sekiro'), ('2022', '엘든 링', 'closing-elden-ring'), ('2023', '발더스 게이트 3', 'closing-baldurs-gate-3'), ('2025', '클레르 옵스퀴르: 33 원정대', 'closing-clair-obscur')]
SEC7 = [('career', '개인 이력'), ('skills', '주요 역량'), ('projects', '프로젝트'), ('play', '플레이 스토리'), ('films', '영화와 시리즈'), ('books', '책'), ('goal', '앞으로의 목표')]
e = html.escape
def ul(items, cls=''): return '<ul class="%s">%s</ul>' % (cls, ''.join('<li>%s</li>' % e(i) for i in items)) if items else ''
FONT = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">'
JS = '''<dialog class="vd"><button type="button" data-x>닫기</button><video controls playsinline></video></dialog>
<script>
(()=>{const d=document.querySelector('.vd'),v=d.querySelector('video');
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{v.src=b.dataset.v;d.showModal();v.play().catch(()=>{})});
d.querySelector('[data-x]').onclick=()=>d.close();d.addEventListener('close',()=>v.pause());d.onclick=e=>{if(e.target===d)d.close()};
const nav=[...document.querySelectorAll('[data-go]')];nav.forEach(b=>b.onclick=()=>document.getElementById(b.dataset.go).scrollIntoView({behavior:'smooth',block:'start'}));
const ids=[...new Set(nav.map(b=>b.dataset.go))].map(i=>document.getElementById(i));let r=0;
const mark=()=>{r=0;let cur='';ids.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=s.id});nav.forEach(b=>b.classList.toggle('on',b.dataset.go===cur));document.body.dataset.cur=cur;window.onCur&&window.onCur(cur)};
addEventListener('scroll',()=>{if(!r)r=requestAnimationFrame(mark)},{passive:true});mark();
document.querySelectorAll('.shelf').forEach(sh=>{const bs=[...sh.querySelectorAll('[data-i]')],ns=[...sh.querySelectorAll('.note')];const set=i=>{bs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));ns.forEach((n,k)=>n.hidden=k!==i)};bs.forEach((b,i)=>b.onclick=()=>set(i));set(0)});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -12% 0px'});document.querySelectorAll('[data-in]').forEach(x=>io.observe(x));
})();
</script>'''
def page(title, head, body):
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>%s</title>%s%s</head><body>%s%s</body></html>' % (title, FONT, head, body, JS)
def write(d, s):
    os.makedirs(os.path.join(ROOT, d), exist_ok=True); open(os.path.join(ROOT, d, 'index.html'), 'w', encoding='utf-8').write(s)
BASE = '''*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:"Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
img{max-width:100%;display:block}h1,h2,h3,h4,p,ul,dl,dd{margin:0}ul{padding:0;list-style:none}a{color:inherit}button{font:inherit;cursor:pointer}
.vd{border:0;padding:0;background:#000;width:min(1100px,92vw)}.vd::backdrop{background:rgba(0,0,0,.8)}.vd video{width:100%;display:block}.vd button{position:absolute;right:10px;top:10px;z-index:2;border:0;border-radius:4px;padding:8px 14px;font-weight:700;background:#fff;color:#111}
'''
exec(open(os.path.join(ROOT, 'a_greybox.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'b_notebook.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'c_quest.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'd_home.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'e_stage.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'g_play.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'h_shelf.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'i_best.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'j_grey.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'k_con.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'l_make.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'm_build.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'n_b3d.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'o_parts.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'p_stage.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'q_inter.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'r_level.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 's_site.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 't_gather.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'u_forge.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'v_duel.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'w_show.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'x_craft.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'y_maker.py'), encoding='utf-8').read())
exec(open(os.path.join(ROOT, 'z_home.py'), encoding='utf-8').read())
