// Career summaries and evidence links share one source with the full record.
function mountExperience({src,read,button,el,copyOf,$,all,interest}){
  const entries=[
    {
      title:'디벨로켓 게임기획자과정 38기',
      summary:'방탈출, RPG, 커튼콜 세 프로젝트에서 팀장을 맡아 의견을 조율하고 진행 상황을 공유해 공로상을 받았습니다.',
      details:'팀 프로젝트', link:'공로상 보기'
    },
    {
      title:'펄어비스, 붉은사막 QA',
      summary:'퀘스트가 멈췄을 때와 정상 진행됐을 때의 조작을 비교하고, 오류를 재현하는 순서를 Jira에 기록했습니다.',
      details:'업무와 손노트', link:'QA 기록 보기'
    },
    {
      title:'한양대학교 ERICA 소프트웨어융합대학 학생회장',
      summary:'1,800명 규모의 새내기 배움터를 총괄하며 2박 3일 일정을 65개 항목의 진행표로 정리했습니다.',
      details:'학력과 수상', link:'학생회 활동'
    },
    {title:'해병대 만기전역',details:'병역'}
  ];
  const career=$('#career');
  const careers=all('#career .career-entry',src);
  const resume=copyOf('#career>dl');
  $('.career-tools',resume)?.remove();
  const [school,training]=all('.career-group',resume);
  // 전체 이력도 위 줄과 같은 최신순: 교육과 그 기간의 프로젝트, 실무 경력, 학력, 병역
  const work=resume.firstElementChild;
  resume.prepend(training.parentElement);
  school.parentElement.before(work);
  resume.append(copyOf('.profile-facts dl>div:last-child'));
  const award=$('.award-zoom',resume);
  if(award)award.classList.add('zm');
  const history=el('div','record-host');
  $('.sh',career).after(history);
  const allDetails=button('전체 이력',()=>read('경력과 경험',[resume],'published-bio',allDetails,history));
  read.bind(allDetails);
  // 소개 전문은 첫 화면에서 빼고 여기서 연다(전체 이력과 같은 자리에 펼쳐짐).
  const about=button('소개 전문',()=>read('주형락의 게임 기획 이야기',[interest],'interests',about,history));
  read.bind(about);
  const tools=el('div','sh-actions');
  tools.append(about,allDetails);
  $('.sh',career).append(tools);
  const jobs=all('.cr',career);
  jobs.forEach((row,i)=>{
    const body=$(':scope > div',row), date=$('.ck span',row).textContent;
    const entry=entries[i], next=el('div','bio');
    const original=careers[[2,0,1][i]];
    const name=original?$('.career-heading span',original).textContent.trim():'해병대 만기전역';
    if(i===1){
      row.classList.add('qa-job');
      $('.cw',body).textContent='붉은사막 QA 아르바이트, 3개월, 계약 기간 만료';
      const proof=el('div','qa-record');
      proof.append(el('h3','','노션 일지 53편, 손노트 100쪽 이상'),
        el('p','','진행이 멈춘 장면에서 입력을 바꿔 가며 확인한 결과를 손노트에 기록했습니다. 여러 차례 재시작한 뒤에야 진행된 경우도 따로 표시했습니다.'),
        el('p','','12월 18일에는 제가 여러 번 재현한 오류를 담당자가 더 짧은 경로로 시연해 주셨습니다. 저는 이슈를 Jira에 등록하면서, 동료가 같은 현상을 확인하려면 어떤 단계가 반드시 필요한지 배웠습니다.'));
      const gallery=el('div','qa-gallery');
      for(const [id,caption] of [['02','퀘스트 재현과 재검증'],['04','Jira 이슈 등록과 확인']]){
        const base='../../qa-journal/notes/',file=id+'.webp?v=privacy-7';
        const photo=el('a','zm'),im=el('img','');
        photo.href=base+file;im.src=base+'thumb-'+file;im.alt=caption+' 손노트 공개본';im.loading='lazy';
        photo.append(im,el('span','',caption+'　⤢'));gallery.append(photo);
      }
      const journal=$('.lk',body);
      journal.replaceChildren('QA 근무 기록 보기 ↗',el('small','','공개 자료　일지 목록 19편, 사례 5건, 업무 정보를 가린 사진 6장'));
      proof.append(gallery,journal);
      $('.cw',body).after(proof);
    }
    const info=el('div','bio-body'),meta=el('small','');
    const category=i===1?'실무 경력, 아르바이트':i===2?'학생회 활동, ICT융합학부':$('.ck b',row).textContent;
    meta.append(el('b','',category),date);
    info.append(meta,el('strong','',entry.title));
    if(entry.summary)info.append(el('span','',entry.summary));
    if(i===1){
      const archive=el('div','qa-archive');
      archive.append(el('b','','노션 일지 53편'),el('b','','손노트 100쪽 이상'),el('b','','공개 사례 5건'));
      info.append(archive);
    }
    const actions=el('div','role-actions');
    const source=$('.lk,.aw a',body);
    if(source&&entry.link){
      const link=el('a','action-link role-action',entry.link);
      link.setAttribute('aria-label',entry.title+' '+entry.link);
      link.setAttribute('href',source.getAttribute('href'));
      if(source.classList.contains('zm')){
        link.classList.add('zm');
        read.bind(link);
      }
      actions.append(link);
    }
    const details=button(entry.details,()=>i===3?read(name,[copyOf('.profile-facts dl>div:last-child')],'published-bio',details,next):read(name,[body],'bio-page',details,next),'bio-link');
    read.bind(details);
    details.setAttribute('aria-label',entry.title+' '+entry.details);
    actions.append(details);
    next.append(info,actions);row.append(next);
  });
  // 최신순(팀장님 피드백): 디벨로켓(2026.03~12), 펄어비스(2025.10~2026.01), 학생회(2026.02 졸업), 병역 순서 그대로 둔다.
}
