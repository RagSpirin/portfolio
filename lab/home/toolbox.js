// Keep the full tool list in the skills chapter, regardless of the current project.
if(document.documentElement.classList.contains('folio')){
  const section=document.querySelector('#skills');
  const inventory=document.querySelector('#published').content.querySelector('.career-tool-groups');
  const shelf=document.createElement('aside');
  shelf.className='toolbox';
  shelf.setAttribute('aria-labelledby','tool-heading');
  const heading=document.createElement('h3');
  heading.id='tool-heading';
  heading.textContent='활용 가능한 도구';
  const groups=document.createElement('div');
  groups.className='tool-rows';
  // Descriptions only name uses documented by the published project and employment records.
  const curtain='../cc/index.html?from=island';
  const pinball='../sub/pinball/index.html?from=island';
  const startup='../sub/golem/index.html?from=island';
  const qa='../sub/qa/index.html?from=island';
  const examples={
    'Unity':['커튼콜','공장 탈출로 구현',curtain+'#case-route'],
    'Godot':['핀볼','보드와 수리 부품 설계',pinball+'#boards'],
    'C#':['커튼콜','Unity 게임 개발',curtain+'#lead'],
    'GDScript':['핀볼','Godot 게임 개발',pinball+'#overview'],
    'Confluence':['커튼콜','기획 문서와 팀 위키',curtain+'#team-log'],
    'Notion':['펄어비스 QA','근무일지 53편',qa+'#index-title'],
    'PowerPoint':['G’olem','서비스 분석 보고서',startup+'#problem'],
    '한글':['G’olem','창업 멘토링 결과보고서',startup+'#results'],
    '스프레드시트':['학생회','신입생 행사 큐시트 65개 항목','../sub/council/index.html?from=island#cue-sheet'],
    'Jira':['커튼콜','세 마일스톤과 이슈 관리',curtain+'#team-log'],
    'Discord':['커튼콜','장면별 협업과 팀 공지',curtain+'#team-log'],
    'Git':['커튼콜 · 핀볼','게임 버전 관리',curtain+'#lead'],
    'GitHub':['커튼콜 · 핀볼','공동 작업과 버전 관리',pinball+'#production'],
    'Perforce':['펄어비스 QA','게임 데이터 확인',qa+'#notebook-title'],
    'Blender':['커튼콜','3D 디자인',curtain+'#case-route'],
    'Canva':['핀볼','게임 이미지 제작',pinball+'#boards'],
    'Adobe Firefly':['핀볼','게임 아트 제작',pinball+'#production'],
    'Leonardo.Ai':['핀볼','게임 아트 제작',pinball+'#production'],
    'ElevenLabs':['핀볼','게임 사운드 제작',pinball+'#production'],
    'ChatGPT':['커튼콜 · 핀볼','게임 개발 보조',pinball+'#overview'],
    'Claude':['커튼콜 · 핀볼','게임 개발 보조',curtain+'#lead'],
    'Claude Code':['핀볼','Godot 개발 보조',pinball+'#overview'],
    'Codex':['커튼콜 · 핀볼','게임 개발 보조',curtain+'#lead'],
    'Unity MCP':['커튼콜','Unity 개발 보조',curtain+'#case-route']
  };
  const caseLink=document.createElement('a');
  caseLink.className='tool-example';
  const name=document.createElement('strong'),use=document.createElement('span');
  caseLink.append(name,use);
  const choices=[];
  let current=null;
  function show(choice){
    if(choice===current)return;
    const tool=choice.textContent.trim();
    const [work,example,url]=examples[tool];
    name.textContent=tool+' · '+work;
    use.textContent=example;
    caseLink.href=url;
    caseLink.setAttribute('aria-label',name.textContent+' · '+example+' 관련 기록 열기');
    if(current)caseLink.animate({opacity:[.55,1]},{duration:200});
    for(const b of choices){
      b.setAttribute('aria-pressed',b===choice);
      b.tabIndex=b===choice?0:-1;
    }
    current=choice;
  }
  groups.setAttribute('role','toolbar');
  groups.setAttribute('aria-label','도구별 활용 사례');
  for(const group of inventory.children){
    const row=document.createElement('div'), label=document.createElement('h4');
    label.textContent=group.firstElementChild.textContent;
    const items=group.querySelector('ul').cloneNode(true);
    items.className='';
    for(const item of items.children){
      const tool=item.textContent.trim();
      if(!examples[tool])continue;
      const b=document.createElement('button');
      b.type='button';b.className='tool-choice';
      b.append(...item.childNodes);item.append(b);choices.push(b);
      b.setAttribute('aria-label',[tool,...examples[tool].slice(0,2)].join(' · '));
      b.addEventListener('focus',()=>show(b));
      b.addEventListener('click',()=>show(b));
      b.addEventListener('pointerenter',e=>{
        if(e.pointerType==='mouse'&&!groups.matches(':focus-within'))show(b);
      });
    }
    row.append(label,items);
    groups.append(row);
  }
  groups.addEventListener('keydown',event=>{
    const index=choices.indexOf(event.target),count=choices.length;
    if(index<0||event.altKey||event.ctrlKey||event.metaKey)return;
    const offset={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};
    const next=event.key==='Home'?0:event.key==='End'?count-1:
      (index+offset[event.key]+count)%count;
    if(!choices[next])return;
    event.preventDefault();choices[next].focus();
  });
  if(choices.length)show(choices[0]);
  shelf.append(heading,groups,caseLink);
  caseLink.hidden=!current;
  section.querySelector('.th').remove();
  section.querySelector('.tools').replaceWith(shelf);
}
