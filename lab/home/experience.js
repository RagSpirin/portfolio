// Career summaries and evidence links share one source with the full record.
function mountExperience({src,read,button,el,copyOf,$,all}){
  const entries=[
    {
      title:'디벨로켓 게임기획자과정 38기',
      summary:'세 프로젝트의 팀장으로 의견을 조율하고 진행 상황을 꾸준히 보고해 공로상을 받았습니다.',
      details:'팀 프로젝트', link:'공로상 보기'
    },
    {
      title:'펄어비스 붉은사막 QA',
      summary:'진행 오류와 크래시를 재현했습니다. 일지 53편과 손노트 100쪽 이상을 남겼습니다.',
      details:'업무와 손노트', link:'QA 근무일지'
    },
    {
      title:'한양대학교 ERICA ICT융합학부',
      summary:'소프트웨어융합대학 제8대 학생회장으로 1,800명 규모의 새내기 배움터를 총괄했습니다.',
      details:'학력과 수상', link:'학생회 활동'
    },
    {title:'해병대 만기전역',details:'학력과 병역'}
  ];
  const career=$('#career');
  const careers=all('#career .career-entry',src);
  const resume=copyOf('#career>dl');
  $('.career-tools',resume)?.remove();
  const award=$('.award-zoom',resume);
  if(award)award.classList.add('zm');
  $('.sh',career).append(button('전체 이력',()=>read('개인 이력',[resume],'published-bio')));
  const jobs=all('.cr',career);
  jobs.forEach((row,i)=>{
    const body=$(':scope > div',row), date=$('.ck span',row).textContent;
    const entry=entries[i], next=el('div','bio');
    const original=careers[[2,0,1][i]];
    const name=original?$('.career-heading span',original).textContent.trim():'해병대 만기전역';
    if(i===1){
      $('.cw',body).textContent='붉은사막 QA 아르바이트 · 3개월, 계약 기간 만료';
      const proof=el('div','qa-record');
      proof.append(el('h3','','노션 일지 53편 · 손노트 100쪽 이상'),
        el('p','','진행이 멈춘 장면에서 입력을 바꿔 본 결과를 손노트에 적었습니다. 여러 번 다시 시작한 뒤에야 진행된 경우도 따로 표시했습니다.'),
        el('p','','12월 18일에는 제가 여러 번 재현한 오류를 담당자가 더 짧은 경로로 보여 주셨습니다. 저는 이슈를 Jira에 등록하면서, 동료가 같은 현상을 확인하려면 어떤 단계가 꼭 필요한지 배웠습니다.'));
      const gallery=el('div','qa-gallery');
      for(const [id,caption] of [['02','퀘스트 재현과 재검증'],['04','Jira 이슈 등록과 확인']]){
        const base='../../qa-journal/notes/',file=id+'.webp?v=privacy-7';
        const photo=el('a','zm'),im=el('img','');
        photo.href=base+file;im.src=base+'thumb-'+file;im.alt=caption+' 손노트 공개본';im.loading='lazy';
        photo.append(im,el('span','',caption+'　⤢'));gallery.append(photo);
      }
      const journal=$('.lk',body);
      journal.replaceChildren('QA 근무 기록 보기 ↗',el('small','','공개 자료　일지 목록 19편 · 사례 5건 · 업무 정보를 가린 사진 6장'));
      proof.append(gallery,journal);
      $('.cw',body).after(proof);
    }
    const info=el('div','bio-body'),meta=el('small','');
    const category=i===1?'실무 경력 · 아르바이트':$('.ck b',row).textContent;
    meta.append(el('b','',category),date);
    info.append(meta,el('strong','',entry.title));
    if(entry.summary)info.append(el('span','',entry.summary));
    if(i===1){
      const steps=el('a','qa-trail');
      steps.href='../sub/qa/index.html?from=island#qa-workflow';
      steps.setAttribute('aria-label','검수 과정 보기. 발견, 재현, Jira 등록, 재검증');
      for(const label of ['발견','재현','Jira 등록','재검증'])steps.append(el('b','',label));
      info.append(steps);
    }
    const actions=el('div','role-actions');
    const source=$('.lk,.aw a',body);
    if(source&&entry.link){
      const link=el('a','action-link role-action',entry.link);
      link.setAttribute('href',source.getAttribute('href'));
      if(source.classList.contains('zm')){
        link.classList.add('zm');
        link.setAttribute('aria-haspopup','dialog');
      }
      actions.append(link);
    }
    const details=button(entry.details,()=>i===3?read(name,[copyOf('.profile-facts')],'published-bio'):read(name,[body],'bio-page'),'bio-link');
    details.setAttribute('aria-haspopup','dialog');
    details.setAttribute('aria-label',entry.title+' '+entry.details);
    actions.append(details);
    // The service dates and title fit in full. The model still opens the profile.
    if(!entry.summary)actions.hidden=true;
    next.append(info,actions);row.append(next);
  });
}
