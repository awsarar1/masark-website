(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ctx,active=0;
try{paused=paused||sessionStorage.motion==='off'}catch{}
const lang=$('.languages a:not([aria-current])');
function sync(){if(!lang)return;const url=new URL(lang.href);url.hash=location.hash;url.search=location.search;if(location.hash==='#discover')url.searchParams.set('show',active);else url.searchParams.delete('show');lang.href=url.href}
window.addEventListener('hashchange',sync);
function tab(n,go=false){
const cards=all('.mx-feature'),tabs=all('[data-tab]');if(!cards[n])return;
active=n;cards.forEach((c,i)=>{c.hidden=n!==i;tabs[i].setAttribute('aria-pressed',i===n)});
if(!paused&&window.gsap)gsap.fromTo(cards[n].children,{opacity:.45,y:13},{opacity:1,y:0,duration:.48,stagger:.07,overwrite:true});
if(go){tabs[n].focus({preventScroll:true});$('#discover').scrollIntoView()}
if(location.hash==='#discover'){let u=new URL(location.href);u.searchParams.set('show',n);history.replaceState(null,'',u)}
sync();window.ScrollTrigger?.refresh()
}
all('[data-tab]').forEach((b,i)=>b.onclick=()=>tab(i));all('[data-select]').forEach(b=>b.onclick=()=>tab(+b.dataset.select,true));
const params=new URLSearchParams(location.search);
if(params.has('show'))tab(+params.get('show'));sync();
all('[data-play]').forEach(b=>b.onclick=()=>{
const dialog=document.createElement('dialog');dialog.className='mx-dialog';dialog.setAttribute('aria-labelledby','mx-game-title');
let names=en?['Dreesha','Hosh','Liwan']:['الدريشة','الحوش','الليوان'];
dialog.innerHTML='<button aria-label="'+t('إغلاق','Close')+'">×</button><h2 id="mx-game-title">'+t('ديرة · جولة تجريبية','Deera · Sample round')+'</h2><p>'+t('أيّ كلمة كويتية تعني الفناء الداخلي للبيت؟','Which Kuwaiti word means the courtyard of a house?')+'</p>'+names.map(n=>'<button class="mx-choice">'+n+'</button>').join('')+'<p role="status" hidden></p>';
document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.querySelector('button').onclick=()=>dialog.close();
all('.mx-choice').forEach((btn,i)=>btn.onclick=()=>{const a=dialog.querySelector('[role=status]');a.hidden=false;a.textContent=(en?['Dreesha means window. Try again.','Correct! Hosh is the courtyard.','Liwan is the covered passage. Try again.']:['الدريشة هي النافذة. حاول مرة أخرى.','صح لسانك! الحوش هو الفناء الداخلي.','الليوان ممر مسقوف. حاول مرة أخرى.'])[i]});dialog.showModal()
});
const form=$('[data-demo-form]');
if(form){
const p=params.get('product'),s=form.elements.sector;
if(p==='university'&&!form.elements.message.value)form.elements.message.value=t('أرغب في عرض المساعد الأكاديمي.','I would like a demo of the academic assistant.');
if(p&&['kuwaitedu','university','deera','baseera'].includes(p))s.value=({kuwaitedu:'school',university:'university',deera:'family',baseera:'coop'})[p];

}
const toggle=$('#mx-motion');
function motion(){
if(ctx)ctx.revert();document.documentElement.classList.toggle('mx-still',paused);toggle.textContent=paused?'▶':'Ⅱ';toggle.title=paused?t('تشغيل الحركة','Enable motion'):t('إيقاف الحركة','Pause motion');toggle.setAttribute('aria-label',toggle.title);
if(paused||!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);ctx=gsap.context(()=>{
if($('.mx-city')){
gsap.timeline({defaults:{ease:'power3.out'}}).from('.mx-city',{scale:1.07,duration:2.5}).from('.mx-lead>*',{y:18,opacity:.25,duration:.68,stagger:.09},.02).from('.mx-paths a',{y:16,opacity:.45,duration:.48,stagger:.06},.25);
gsap.to('.mx-city',{yPercent:9,ease:'none',scrollTrigger:{trigger:'.mx-intro',start:'top top',end:'bottom top',scrub:true}})
}
all('.mx-gallery,.hero-copy,.hero-visual,.section-copy,.governance,.about,.catalog>article,.bs-hero .pair,#local .pair,#trial>h2,#manage>h2,#screens>h2,#secure,.lesson,.evidence>h2,.school-access,.masark-studio>header').forEach(el=>gsap.from(el,{y:22,opacity:.38,duration:.72,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 96%',once:true}}));
})}
toggle.onclick=()=>{paused=!paused;try{sessionStorage.motion=paused?'off':'on'}catch{}motion()};motion();
})();
