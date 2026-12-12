import {createTurntable} from './turntable.js';

const groups={
  skills:{
    label:'주요 역량',action:'기획 사례 보기',
    nodes:['lantern','pad','bubble','flag','prism'],
    names:['길을 밝히는 등불','협동 게임패드','테스트 피드백','팀 깃발','빛의 프리즘']
  },
  career:{
    label:'경력과 경험',action:'이력 보기',
    nodes:['pack','scroll','cap','tags'],
    names:['탐험가의 배낭','QA 손노트와 연필','학사모와 졸업장','군번줄']
  },
  games:{
    label:'게임',action:'플레이 기록 보기',prefix:'play',
    names:['시커 스톤','붉은 도트 하트','리바이어던 도끼와 오메가','20면체 주사위','볼트 문양','파워스타와 스타구슬']
  },
  films:{
    label:'영화와 시리즈',action:'감상 기록 보기',prefix:'film',
    names:['데스 스타','Br과 Ba','콘티넨탈 금화','거꾸로 선 자유의 여신상','철왕좌','트로이 목마']
  },
  books:{
    label:'책',action:'독서 노트 보기',prefix:'read',
    names:['맞물리는 블록','아케이드 게임기','디지털 생명체','범고래와 달','아이디어 수첩','주의와 기억','판단의 저울','밧줄과 닻']
  }
};
const all=(selector,parent=document)=>Array.from(parent.querySelectorAll(selector));
const published=document.getElementById('published').content;
const dialog=document.createElement('dialog');
dialog.id='objects';
dialog.setAttribute('aria-labelledby','obj-title');
dialog.innerHTML=`
  <div class="obj-panel">
    <div class="obj-head">
      <p><span class="obj-group"></span> <span class="obj-count"></span></p>
      <button type="button" class="obj-close" aria-label="3D 소품 닫기" autofocus>×</button>
    </div>
    <div class="obj-stage">
      <button type="button" class="obj-prev" aria-label="이전 소품">‹</button>
      <canvas tabindex="0" role="img" aria-describedby="obj-help"></canvas>
      <div class="obj-status" role="status"><span></span>
        <button type="button" class="obj-retry" hidden>다시 시도</button>
      </div>
      <button type="button" class="obj-next" aria-label="다음 소품">›</button>
    </div>
    <div class="obj-tools">
      <span id="obj-help">드래그 또는 방향키로 회전</span>
      <button type="button" class="obj-reset" aria-label="소품을 정면으로 돌리기">정면</button>
    </div>
    <div class="obj-caption" aria-live="polite" aria-atomic="true">
      <h2 id="obj-title"></h2><p class="obj-record"></p>
    </div>
    <button type="button" class="obj-visit"></button>
  </div>`;
document.body.append(dialog);
const find=selector=>dialog.querySelector(selector);
const canvas=find('canvas'),turntable=createTurntable(canvas);
const status=find('.obj-status'),retry=find('.obj-retry'),reset=find('.obj-reset');
let key,index=0;

// Resolve live controls when needed. Switching library tabs rebuilds the cover row.
function controls(){
  if(key==='skills')return all('#abilities button');
  if(key!=='career')return all('#library .lib-covers button');
  const rows=all('#career .pr-row');
  const service=all('#about .pr-credentials dt').find(dt=>dt.textContent.trim()==='병역');
  return ['디벨로켓','펄어비스','한양대학교'].map(label=>rows.find(row=>
    row.querySelector('.pr-company')?.textContent.includes(label))).concat(service?.parentElement);
}
function recordTitle(){
  const control=controls()[index];
  if(key==='career'){
    if(index===3)return control?.querySelector('dd')?.firstChild?.textContent.trim()||'병역';
    const heading=control?.querySelector('.pr-company span')||
      all('#career .career-heading span',published)[[2,0,1][index]];
    return heading?.firstChild?.textContent.trim()||groups.career.label;
  }
  const selector=key==='skills'?'#capabilities .skill-cards h4':'.medium-'+key+' .picks .pick h5';
  return control?.getAttribute('aria-label')||control?.textContent.trim()||
    all(selector,published)[index]?.textContent.trim()||groups[key].label;
}
function state(message='',failed=false){
  status.hidden=!message;
  status.querySelector('span').textContent=message;
  retry.hidden=!failed;
  reset.disabled=!!message;
  canvas.style.visibility=failed?'hidden':'visible';
  canvas.setAttribute('aria-busy',String(!!message&&!failed));
}
async function display(next){
  const group=groups[key],count=group.names.length;
  index=(next+count)%count;
  const model=group.nodes?.[index]||group.prefix+index;
  find('.obj-group').textContent=group.label;
  find('.obj-count').textContent=(index+1)+' / '+count;
  find('#obj-title').textContent=group.names[index];
  find('.obj-record').textContent=recordTitle();
  find('.obj-visit').textContent=group.action+' →';
  canvas.setAttribute('aria-label',group.names[index]+' 3D 모형');
  state('소품을 불러오는 중입니다.');
  try{
    // A superseded request resolves false, including on a late load error.
    if(await turntable.show(model))state();
  }catch{
    state('3D 소품을 불러오지 못했습니다.',true);
  }
}
for(const trigger of all('[data-objects]')){
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',dialog.id);
}
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-objects]');
  if(!trigger||dialog.open||!Object.hasOwn(groups,trigger.dataset.objects))return;
  event.preventDefault();
  key=trigger.dataset.objects;
  const current=controls().findIndex(el=>el?.getAttribute('aria-pressed')==='true');
  dialog.showModal();
  dialog.scrollTop=0;
  display(Math.max(0,current));
});
find('.obj-prev').onclick=()=>display(index-1);
find('.obj-next').onclick=()=>display(index+1);
find('.obj-close').onclick=()=>dialog.close();
retry.onclick=()=>display(index);
reset.onclick=turntable.reset;
find('.obj-visit').onclick=()=>{
  const target=controls()[index];
  dialog.close();
  if(!target)return;
  if(key==='career')target.tabIndex=-1;
  else target.click();
  function focusRecord(){
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center',inline:'nearest'});
  }
  if(target.closest('#about[hidden]')){
    window.addEventListener('hashchange',focusRecord,{once:true});
    location.hash='about';
  }else focusRecord();
};
dialog.addEventListener('keydown',event=>{
  if(event.target===canvas||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  event.preventDefault();event.stopPropagation();
  display(index+(event.key==='ArrowLeft'?-1:1));
});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{if(!dialog.open)turntable.hide();});
