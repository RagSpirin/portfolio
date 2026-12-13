// Source the general inventory and each project's tool list from the public résumé.
if(document.documentElement.classList.contains('folio')){
  const $=(q,base=document)=>base.querySelector(q);
  const source=$('#published').content;
  const wide=matchMedia('(min-width:1101px) and (min-height:640px)');
  const skills=$('#skills'), shelf=document.createElement('aside');
  shelf.className='toolbox';
  shelf.setAttribute('aria-labelledby','tool-heading');
  const heading=document.createElement('h3');
  heading.id='tool-heading';
  heading.textContent='사용 도구';
  const scope=document.createElement('p');
  const inventory=$('.career-tool-groups',source);
  const works=[...source.querySelectorAll('.resume-project')];
  const groups=document.createElement('div');
  groups.className='tool-rows';
  shelf.append(heading,scope,groups);
  // The non-interactive fallback already contains an inline list.
  const original=$('.tools',skills);
  $('.th',skills).remove();
  original.replaceWith(shelf);
  const toc=$('.toc'), picks=$('.work-select');
  let last;
  function populate(){
    const selected=wide.matches && $('.toc .on a')?.getAttribute('href')==='#projects'
      ? $('.work-pick[aria-pressed="true"]',picks) : null;
    const work=works[selected?.dataset.work];
    const key=work ? selected.dataset.work : 'all';
    if(last===key)return;
    last=key;
    const sourceGroups=work ? work.querySelectorAll('.project-tools .tool-groups>li') : inventory.children;
    scope.textContent=work ? selected.textContent : '';
    shelf.dataset.list=key;
    const rows=Array.from(sourceGroups,group=>{
      const row=document.createElement('div'),label=document.createElement('h4');
      label.textContent=group.firstElementChild.textContent;
      const items=$('ul',group).cloneNode(true);
      items.className='';
      row.append(label,items);
      return row;
    });
    groups.replaceChildren(...rows);
  }
  function mount(){
    // A viewport-fixed rail must live outside the transformed chapter container.
    if(wide.matches)document.body.append(shelf);
    else $('.sh',skills).after(shelf);
    populate();
  }
  const current=new MutationObserver(populate);
  current.observe(toc,{subtree:true,attributeFilter:['aria-current']});
  current.observe(picks,{subtree:true,attributeFilter:['aria-pressed']});
  wide.addEventListener('change',mount);
  mount();
}
