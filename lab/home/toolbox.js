// 12/22: 도구 목록은 첫 화면 소개 아래 한 곳에만 둔다(folio.js .hero-tools). 여기서는 옛 목록만 걷어 낸다.
if(document.documentElement.classList.contains('folio')){
  const section=document.querySelector('#skills');
  section.querySelector('.th')?.remove();
  section.querySelector('.tools')?.remove();
}
