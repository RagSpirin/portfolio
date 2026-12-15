// M4 lighting studies. Keep the comparison aligned to the same camera.
(() => {
  function animate(node) {
    if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.animate([{opacity:.48, transform:'translateY(4px)'},{opacity:1, transform:'none'}],
      {duration:240, easing:'ease-out'});
  }
  const gallery = document.getElementById('stage-looks');
  const artview = gallery.querySelector('.artview');
  const photo = gallery.querySelector('.still');
  const compare = gallery.querySelector('.original');
  const looks = [...gallery.querySelectorAll('.switch button')];
  function showLook(chosen) {
    looks.forEach(b=>b.setAttribute('aria-pressed',String(chosen===b)));
    const pair = artview.classList.contains('comparing');
    const {img,title,copy} = chosen.dataset;
    const shot = (file,name,alt) => {
      const image = new Image();
      image.src = file;
      image.alt = alt;
      if(!pair) return image;
      const frame = document.createElement('div');
      frame.className='old-new';
      const label = document.createElement('span');
      label.textContent = name;
      frame.append(image,label);
      return frame;
    };
    const current = shot(img,chosen.textContent,title);
    if(pair) photo.replaceChildren(shot('../lab/cc/media/art/show-raw.webp','원본','조명과 화면 효과 적용 전 외줄 공연장'),current);
    else photo.replaceChildren(current);
    gallery.querySelector('.notes h3').textContent=title;
    gallery.querySelector('.notes p').textContent=copy;
    animate(photo);
  }
  looks.forEach(b=>b.onclick=()=>showLook(b));
  compare.onclick=()=>{
    const pair=artview.classList.toggle('comparing');
    compare.setAttribute('aria-pressed',String(pair));
    compare.textContent=pair?'한 장으로 보기':'원본과 비교';
    showLook(looks.find(b=>b.getAttribute('aria-pressed')==='true'));
  };
  looks.forEach((b,i)=>{
    b.onkeydown=e=>{
      const at={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:looks.length-1}[e.key];
      if(at==null)return;
      e.preventDefault();
      const next=looks[(at+looks.length)%looks.length];
      next.focus();
      next.click();
    };
  });
})();
