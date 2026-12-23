// 홈(lab/home)과 하위 페이지(lab/cc, lab/sub/*) 위 막대 공용.
// Contact and compact navigation expand the real header in document flow.
(() => {
  const k=document.querySelector('.tbk'),p=document.getElementById('ctp');
  if(!k||!p)return;
  const bar=k.closest('#scene-header,.top,.resume-navigation');
  let current;
  function close() {
    if(!current)return;
    const {button,row}=current;
    current=null;
    if(row.contains(document.activeElement))button.focus({preventScroll:true});
    button.setAttribute('aria-expanded','false');
    row.inert=true;
    row.classList.remove('shown');
    const finish=()=>{ if(!row.classList.contains('shown'))row.hidden=true; };
    const transition=row.getAnimations().find(a=>a.transitionProperty==='grid-template-rows');
    if(transition)transition.finished.then(finish,finish);else finish();
  }
  window.headerFold=(button,content)=>{
    const row=document.createElement('div');
    row.className='bar-extra';
    const clip=document.createElement('div');
    row.hidden=true;
    row.append(clip);clip.append(content);bar.append(row);
    content.hidden=false;
    button.setAttribute('aria-controls',content.id);
    button.setAttribute('aria-expanded','false');
    button.removeAttribute('aria-haspopup');
    button.addEventListener('click',()=>{
      if(current?.button===button)return close();
      close();
      current={button,row};
      button.setAttribute('aria-expanded','true');
      row.hidden=row.inert=false;
      row.getBoundingClientRect();
      row.classList.add('shown');
    });
  };
  window.headerFold(k,p);
  document.addEventListener('click',e=>{
    if(current && !current.button.contains(e.target) && !current.row.contains(e.target)) close();
  });
  document.addEventListener('keydown',e=>{
    if(current && e.key==='Escape'){e.preventDefault();close()}
    if(current && e.key==='Tab' && !e.shiftKey && e.target===current.button) {
      const first=current.row.querySelector('a,button');
      if(first){e.preventDefault();first.focus()}
    }
  });
  window.addEventListener('resize',()=>{if(current&&!current.button.offsetWidth)close()});
  p.querySelectorAll('.cpy').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.copy;
    const done = () => { b.textContent = '복사됨'; b.classList.add('ok'); clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = '복사'; b.classList.remove('ok'); }, 1600); };
    const old = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;opacity:0'; document.body.append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove();
      if (ok) return done(); const s = b.parentNode.querySelector('a span'), r = document.createRange(); r.selectNodeContents(s); const g = getSelection(); g.removeAllRanges(); g.addRange(r); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, old); else old();
  }));
})();
