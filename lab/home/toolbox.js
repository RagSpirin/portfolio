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
  const labels={
    '게임 개발':'게임 구현',
    '기획과 문서':'기획서와 발표 자료',
    '일정, 이슈, 소통':'일정 관리와 이슈 공유',
    '아트와 사운드':'이미지와 음성 제작'
  };
  // Retain the published logos and names. Keep engine/language pairs on the same row.
  const lists=new Map();
  for(const group of inventory.children){
    const row=document.createElement('div'), label=document.createElement('h4');
    const key=group.firstElementChild.textContent.trim();
    label.textContent=labels[key]||key;
    const items=group.querySelector('ul').cloneNode(true);
    items.className='';
    lists.set(key,items);
    row.append(label,items);
    groups.append(row);
  }
  function placeTool(from,to,name,index){
    const list=lists.get(to);
    const tool=[...lists.get(from)?.children||[]].find(item=>item.textContent.trim()===name);
    if(list&&tool)list.insertBefore(tool,list.children[index]||null);
  }
  placeTool('게임 개발','게임 개발','C#',1);
  placeTool('기획과 문서','일정, 이슈, 소통','스프레드시트');
  shelf.append(heading,groups);
  section.querySelector('.th').remove();
  section.querySelector('.tools').replaceWith(shelf);
}
