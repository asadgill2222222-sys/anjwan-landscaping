const menu=document.querySelector('#menu');
const toggle=document.querySelector('.toggle');
toggle.addEventListener('click',()=>{
  menu.showModal();
  toggle.setAttribute('aria-expanded','true');
  document.body.classList.add('locked');
});
menu.querySelector('button').onclick=()=>menu.close();
menu.addEventListener('close',()=>{
  document.body.classList.remove('locked');
  toggle.setAttribute('aria-expanded','false');
  toggle.focus({preventScroll:true});
});
const controls=[...menu.querySelectorAll('button,a')];
menu.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  if(event.shiftKey && document.activeElement===controls[0]){
    event.preventDefault();controls.at(-1).focus();
  }else if(!event.shiftKey && document.activeElement===controls.at(-1)){
    event.preventDefault();controls[0].focus();
  }
});
const hero=document.querySelector('.hero');
// Keep native lazy loading, but avoid starting several screens of downloads
// at once on phones. Each picture has its own reserved aspect-ratio box.
if ('IntersectionObserver' in window) {
  const photos = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('distant');
      target.parentElement.removeAttribute('role');
      target.parentElement.removeAttribute('aria-label');
      photos.unobserve(target);
    }
  }, {rootMargin: '440px 0px'});
  for (const picture of document.querySelectorAll('.band picture')) {
    // Expose the description to screen readers before the file is requested.
    picture.parentElement.setAttribute('role', 'img');
    picture.parentElement.setAttribute('aria-label', picture.querySelector('img').alt);
    picture.classList.add('distant');
    photos.observe(picture);
  }
}
const primary=document.querySelector('.closing .primary');
const floating=document.querySelector('.float');
const header=document.querySelector('header');
function update(){
  const button=primary.getBoundingClientRect();
  header.classList.toggle('past-hero',hero.getBoundingClientRect().bottom<=0);
  const show=hero.getBoundingClientRect().bottom<=0 && !(button.top<innerHeight && button.bottom>0);
  floating.hidden=!show;floating.inert=!show;
}
new IntersectionObserver(update).observe(hero);
new IntersectionObserver(update).observe(primary);
const responsive=document.querySelector('[data-wide-alt]');
if(responsive){
  const wide=matchMedia('(min-width:800px)');
  function describe(){responsive.alt=wide.matches?responsive.dataset.wideAlt:responsive.dataset.mobileAlt}
  describe();wide.addEventListener('change',describe);
}
const stepObserver=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('reached');
    stepObserver.unobserve(entry.target);
  }
},{threshold:.25});
document.querySelectorAll('.step').forEach(el=>stepObserver.observe(el));
const path = document.querySelector('.path');
if(path && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const draw = () => {
    const bounds = path.getBoundingClientRect();
    const visible = Math.max(0, Math.min(1,(innerHeight-bounds.top)/bounds.height));
    path.style.clipPath = 'inset(0 0 '+(100-visible*100)+'% 0)';
  };
  addEventListener('scroll',draw,{passive:true});
  draw();
}
