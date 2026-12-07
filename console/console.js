(() => {
const R = '../', PR = R + 'assets/play-records/';
const I = {
  profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4m8-5h4v1a4 4 0 0 1-4 4m-4 3v4m-4 3h8"/></svg>',
  library: '<svg viewBox="0 0 24 24"><path d="M6.5 9.5h11a4 4 0 0 1 4 4.6l-.5 3a2 2 0 0 1-3.5 1L15.5 16h-7l-2 2.1a2 2 0 0 1-3.5-1l-.5-3a4 4 0 0 1 4-4.6zM8 11.5v3m-1.5-1.5h3"/><circle cx="16" cy="13" r=".6"/></svg>',
  media: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14"/><path d="M7 5v14m10-14v14M3 9h4m-4 6h4m10-6h4m-4 6h4"/></svg>',
  goal: '<svg viewBox="0 0 24 24"><path d="M5 21V4m0 1c4-3 9 3 14 0v10c-5 3-10-3-14 0"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM4 7l8 6 8-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18"/><path d="M11 18h2"/></svg>'
};
I.library = '<svg viewBox="0 0 24 24"><rect x="2.5" y="8" width="19" height="10" rx="5"/><path d="M8 11v4m-2-2h4"/><circle cx="16" cy="13" r=".7"/></svg>';
const GAMES = [
  {t: '커튼콜', k: '대표 프로젝트, Unity, 4인 팀장', d: '공연으로 자금을 모으고, 대기실에서 단서를 찾고, 무대에서 익힌 묘기로 서커스를 탈출하는 2~4인 협동 게임', m: [['역할', '게임 원안과 기획, 구현'], ['기간', '2026.09 – 진행 중'], ['출시', 'Steam, 스토브 인디 준비 중']], img: R + 'curtaincall/assets/m3-final.webp', vid: R + 'curtaincall/assets/curtaincall-play.mp4', links: [['프로젝트 자세히', R + 'curtaincall/index.html'], ['기획서 원본', 'https://drive.google.com/drive/folders/1nY7pFpd959c3cjdBxQ5fDnqlyLNOH_pG']]},
  {t: 'DOLL EYE PINBALL', k: 'NHN Game x AI 해커톤, Godot, 3인 PM', d: '인형의 유리눈을 공처럼 튕겨 저주받은 장난감을 수리하는 핀볼 로그라이트', m: [['역할', 'PM, 시스템과 레벨 기획'], ['기간', '2026.07 – 08'], ['형식', '웹 게임']], img: R + 'pinball/wave-one.webp', vid: R + 'pinball/gameplay.mp4', links: [['프로젝트 자세히', R + 'pinball/index.html'], ['유튜브 영상', 'https://youtu.be/BcirzU4BLig']]},
  {t: 'G’olem', k: '2025 학생 창업 프로젝트', d: '게임 화면을 읽고 답해 주는 AI 게임 어시스턴트', m: [], img: R + 'golem/village-concept.webp', links: [['프로젝트 자세히', R + 'golem/index.html']]},
  {t: '리바이어던 도끼 분석서', k: '분석서, 갓 오브 워(2018)와 라그나로크', d: '던지고, 박히고, 돌아오는 도끼 하나가 전투의 손맛을 어떻게 만드는지 구조, 규칙, 연출, 설계 의도로 나눠 분석했습니다.', m: [], img: R + 'analysis/leviathan-axe/img/axe-hero.webp', links: [['문서 보기', R + 'analysis/leviathan-axe/index.html']]},
  {t: '학생회장, 1,800명 행사', k: '한양대학교 ERICA 소프트웨어융합대학 제8대 학생회장', d: '1,800명 규모 신입생 행사를 기획하고 총괄했습니다.', m: [], img: R + 'student-council/orientation-stage-solo.webp', links: [['활동 자세히', R + 'student-council/index.html']]}
];
const APPS = [
  {id: 'profile', t: '프로필', k: '개인 이력', d: '교육, 실무 경력, 학력, 병역을 최신순으로 봅니다.'},
  {id: 'trophy', t: '트로피', k: '주요 역량 다섯 가지', d: '역량마다 그것을 얻은 경험을 함께 적었습니다.'},
  {id: 'library', t: '플레이 스토리', k: 'Steam 5,461시간', d: '기획의 밑거름이 된 게임과 플레이 기록입니다.'},
  {id: 'media', t: '영화와 책', k: '영화 814편, 시리즈 93편', d: '이야기와 상상력을 키운 영화, 시리즈, 책입니다.'},
  {id: 'goal', t: '앞으로의 목표', k: '다음 목표', d: '올해의 게임(GOTY) 무대에 서는 것.'},
  {id: 'contact', t: '연락하기', k: '이메일과 전화', d: '이메일과 전화번호를 바로 볼 수 있습니다.'}
];
const ICON = {profile: I.profile, trophy: I.trophy, library: I.library, media: I.media, goal: I.goal, contact: I.mail};
const $ = s => document.querySelector(s), el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };

/* 부팅과 프로필 선택 */
const boot = $('#boot');
const enter = () => { boot.classList.add('gone'); sessionStorage.setItem('booted', '1'); pick(0, 0); };
if (sessionStorage.getItem('booted') || location.hash === '#skip') boot.classList.add('gone');
$('#enter').addEventListener('click', enter);

/* 시계 */
const tick = () => { const d = new Date(); $('#clock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
tick(); setInterval(tick, 10000);

/* 홈 */
const rows = [GAMES, APPS], uls = [$('#games'), $('#apps')], cur = [0, 0]; let row = 0, vt;
GAMES.forEach((g, i) => { const li = el(`<li class="tile${g.vid ? '' : ' novid'}" style="animation-delay:${i * 70}ms" tabindex="0"><img src="${g.img}" alt=""><span>${g.t}</span></li>`); li.onclick = () => (row === 0 && cur[0] === i) ? act() : pick(0, i); uls[0].append(li); });
APPS.forEach((a, i) => { const li = el(`<li class="tile app" style="animation-delay:${i * 60}ms" tabindex="0">${ICON[a.id]}<span>${a.t}</span></li>`); li.onclick = () => (row === 1 && cur[1] === i) ? act() : pick(1, i); uls[1].append(li); });
const bg = $('#bg'), bgimg = $('#bgimg'), bgvid = $('#bgvid');
function pick(r, i) {
  row = r; cur[r] = (i + rows[r].length) % rows[r].length;
  uls.forEach((u, k) => { u.classList.toggle('off', k !== r); [...u.children].forEach((t, j) => t.classList.toggle('sel', k === r && j === cur[k])); });
  document.querySelectorAll('#tabs button').forEach((b, k) => b.classList.toggle('on', k === r));
  const x = rows[r][cur[r]], info = $('#info');
  clearTimeout(vt); bg.classList.remove('playing'); bgvid.pause();
  if (r === 0) {
    bg.classList.remove('dim'); bgimg.src = x.img;
    info.innerHTML = `<small>${x.k}</small><h1>${x.t}</h1><p>${x.d}</p>${x.m.length ? '<dl>' + x.m.map(m => `<div><dt>${m[0]}</dt><dd>${m[1]}</dd></div>`).join('') + '</dl>' : '<dl></dl>'}<div class="acts">${x.vid ? '<button class="act key" data-play type="button">▶ 플레이 영상</button>' : ''}${x.links.map((l, n) => `<a class="act${!x.vid && n === 0 ? ' key' : ''}" href="${l[1]}"${/^http/.test(l[1]) ? ' target="_blank" rel="noopener"' : ''}>${l[0]}</a>`).join('')}</div>`;
    if (x.vid) vt = setTimeout(() => { bgvid.src = x.vid; bgvid.play().then(() => bg.classList.add('playing')).catch(() => {}); }, 1400);
  } else {
    bg.classList.add('dim');
    info.innerHTML = `<small>${x.k}</small><h1>${x.t}</h1><p>${x.d}</p><dl></dl><div class="acts"><button class="act key" data-open type="button">열기</button></div>`;
  }
}
function act() { const x = rows[row][cur[row]]; if (row === 1) return open(x.id); if (x.vid) return play(x.vid); location.href = x.links[0][1]; }
$('#info').addEventListener('click', e => { if (e.target.closest('[data-play]')) play(rows[0][cur[0]].vid); if (e.target.closest('[data-open]')) act(); });
document.querySelectorAll('#tabs button').forEach((b, k) => b.onclick = () => pick(k, cur[k]));
document.querySelectorAll('[data-app]').forEach(b => b.onclick = () => open(b.dataset.app));

/* 영상 */
const player = $('#player'), pv = $('#pv');
function play(src) { bgvid.pause(); pv.src = src; player.hidden = false; pv.play().catch(() => {}); }
function stop() { pv.pause(); player.hidden = true; }
$('#pclose').onclick = stop; player.addEventListener('click', e => { if (e.target === player) stop(); });

/* 앱 화면 */
const cov = (a) => `<div class="grid cov">${a.map(c => `<div class="cv"><img src="${PR + c[0]}.webp" alt=""><b>${c[1]}</b><small>${c[2]}</small></div>`).join('')}</div>`;
const VIEW = {
  profile: () => ['프로필', '개인 이력', `<div class="pf"><aside class="pf-card"><img src="${R}assets/joo-portrait.webp" alt="주형락"><h3>주형락</h3><p>재미가 먼저인 게임 기획자</p><ul><li><span>팀 프로젝트 팀장</span><b>3회</b></li><li><span>Steam 플레이</span><b>5,461시간</b></li><li><span>감상한 영화</span><b>814편</b></li></ul></aside><ol class="log">
<li class="now"><time>2026.03 – 2026.12<em>교육, 진행 중</em></time><div><h3>디벨로켓(구 경일게임아카데미) 게임기획자과정 38기</h3><p>팀 프로젝트 3회 모두 팀장: 방탈출 비주얼 노벨(5인), RPG 로그라이트 기획(5인), Unity 게임 커튼콜(4인)<br>팀장으로서 팀 의견 조율과 진행 보고로 공로상 수상</p></div></li>
<li><time>2025.10 – 2026.01<em>실무 경력</em></time><div><h3>펄어비스 붉은사막 QA</h3><p>버그와 그래픽 재현 조건을 확인하고 Jira에 기록</p></div></li>
<li><time>2026.02 졸업<em>학력</em></time><div><h3>한양대학교 ERICA ICT융합학부</h3><p>소프트웨어융합대학 제8대 학생회장, 1,800명 규모 신입생 행사 운영 총괄</p></div></li>
<li><time>2019.04 – 2020.11<em>병역</em></time><div><h3>해병대 만기전역</h3></div></li></ol></div>`],
  trophy: () => ['트로피', '주요 역량 다섯 가지', `<div class="grid">${[
    ['플레이어 학습 설계', '게임 내 학습의 과정이 몰입과 재미가 되도록 설계하는 기획 역량', '안내 문구 없이 조명과 구조물로 길을 찾게 한 탈출 구간 단독 설계'],
    ['게이머의 시선', '기획자이기 전에 한 명의 게이머. 게이머의 시선에서 재미를 먼저 검증', '그레이박스로 재미부터 확인. 플레이테스트 세 차례 진행'],
    ['피드백 수용', '다른 의견과 조언을 반기고, 스스로 소화해 더 나아지는 수용력', '의견을 받아 리허설 구간 추가. 외줄타기 완주 6회 중 0회 → 12회 중 4회'],
    ['리더십', '주도적으로 사람들을 이끌어 함께 결과를 만들어 내는 리더십', '4인 팀 팀장. 1,800명 규모 신입생 행사 총괄'],
    ['재해석', '다양한 콘텐츠와 경험을 기획으로 재해석하는 응용력', '영화 〈브루탈리스트〉의 건축을 탈출 구간의 공간으로 재해석']
  ].map((s, i) => `<div class="tro" style="animation-delay:${i * 80}ms"><i>${I.trophy}</i><div><h3>${s[0]}</h3><p>${s[1]}</p><small>획득 조건: ${s[2]}</small></div></div>`).join('')}</div>`],
  library: () => ['플레이 스토리', '게임은 꿈이 시작된 곳', `<div class="stat"><div><b>5,461</b><span>Steam 누적 플레이 시간</span></div><div><b>501</b><span>Steam 라이브러리 게임</span></div><div><b>50+</b><span>PlayStation (PS2, PS4, PS5)</span></div><div><b>40+</b><span>닌텐도와 고전 콘솔</span></div></div><p class="h">기획의 밑거름이 된 게임</p>` + cov([['cover-zelda-botw-full', '젤다의 전설 브레스 오브 더 와일드', '레벨 디자인'], ['cover-undertale', '언더테일', '스토리텔링'], ['cover-god-of-war-ragnarok', '갓 오브 워 라그나로크', '연출'], ['cover-baldurs-gate-3', '발더스 게이트 3', '개발 철학'], ['cover-borderlands-2', '보더랜드 2', '수집과 성장'], ['cover-super-mario-galaxy', '슈퍼 마리오 갤럭시', '공간과 장치']])],
  media: () => ['영화와 책', '영화는 이야기 공부, 책은 나와 대화하는 시간', `<div class="stat"><div><b>814</b><span>감상한 영화</span></div><div><b>93</b><span>감상한 시리즈</span></div></div><p class="h">영화와 시리즈</p>` + cov([['star-wars', '스타워즈', '세계관과 상상력'], ['breaking-bad', '브레이킹 배드', '인물과 서사'], ['john-wick', '존 윅 시리즈', '디테일과 몰입감'], ['the-brutalist', '브루탈리스트', '미장센'], ['game-of-thrones', '왕좌의 게임', '세력과 인물'], ['the-odyssey', '오디세이', '여정과 시련']]) + `<p class="h">책</p>` + cov([['book-fun', '라프 코스터의 재미이론', '재미와 학습'], ['book-great', '위대한 게임의 탄생', '회고'], ['book-breath', '숨', '세계관'], ['book-extinction', '찬란한 멸종', '관점'], ['book-imagination', '상상력 사전', '기록'], ['book-psychology', '처음 시작하는 심리학', '플레이어 이해']])],
  goal: () => ['앞으로의 목표', '다음 목표', `<p class="goal">플레이어의 기억에 오래 남는 게임을 만들어,<br><mark>올해의 게임(GOTY)</mark> 무대에 서는 것이 목표입니다.</p><p class="h">그 무대에 먼저 선 게임들, 더 게임 어워드 올해의 게임 수상작</p><div class="grid shots">${[['closing-zelda-botw', '2017', '젤다의 전설 브레스 오브 더 와일드'], ['closing-god-of-war-2018', '2018', '갓 오브 워'], ['closing-sekiro', '2019', '세키로'], ['closing-elden-ring', '2022', '엘든 링'], ['closing-baldurs-gate-3', '2023', '발더스 게이트 3'], ['closing-clair-obscur', '2025', '클레르 옵스퀴르: 33 원정대']].map(s => `<div><img src="${PR + s[0]}.webp" alt=""><b><em>${s[1]}</em>${s[2]}</b></div>`).join('')}</div>`],
  contact: () => ['연락하기', '편하게 연락 주세요', `<div class="ct"><a href="mailto:robot1227@naver.com">${I.mail}<span><small>이메일</small>robot1227@naver.com</span></a><a href="tel:01022964283">${I.phone}<span><small>전화</small>010-2296-4283</span></a></div>`]
};
const app = $('#app');
function open(id) { const [t, s, h] = VIEW[id](); $('#app-title').textContent = t; $('#app-sub').textContent = s; $('#app-body').innerHTML = h; app.hidden = false; app.style.animation = 'none'; app.offsetWidth; app.style.animation = ''; bgvid.pause(); clearTimeout(vt); $('#app-body').scrollTop = 0; history.replaceState(null, '', '#' + id); }
function close() { app.hidden = true; history.replaceState(null, '', '#home'); }
$('#back').onclick = close;

/* 키보드 */
addEventListener('keydown', e => {
  if (!boot.classList.contains('gone')) { if (e.key === 'Enter' || e.key === ' ') enter(); return; }
  if (!player.hidden) { if (e.key === 'Escape') stop(); return; }
  if (!app.hidden) { if (e.key === 'Escape' || e.key === 'Backspace') close(); return; }
  if (e.key === 'ArrowRight') pick(row, cur[row] + 1);
  else if (e.key === 'ArrowLeft') pick(row, cur[row] - 1);
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') pick(1 - row, cur[1 - row]);
  else if (e.key === 'Enter') act();
  else return;
  e.preventDefault();
});
pick(0, 0);
if (VIEW[location.hash.slice(1)]) open(location.hash.slice(1));
})();
