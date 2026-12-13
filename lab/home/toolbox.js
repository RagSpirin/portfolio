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
  for(const group of inventory.children){
    const row=document.createElement('div'), label=document.createElement('h4');
    label.textContent=group.firstElementChild.textContent;
    const items=group.querySelector('ul').cloneNode(true);
    items.className='';
    row.append(label,items);
    groups.append(row);
  }
  shelf.append(heading,groups);
  section.querySelector('.th').remove();
  section.querySelector('.tools').replaceWith(shelf);
}
