window.addEventListener('DOMContentLoaded',()=>{
 const dog=window.YesEGEJuza?.mount(document.querySelector('.juz'));
 const line=document.querySelector('.juz-line'),welcome=line.textContent;
 for(const link of document.querySelectorAll('.subject-btn')){
   const math=link.classList.contains('subject-btn--math');
   function invite(){
     line.textContent=math?'Вспомним формулы вместе?':'Разберём код по шагам?';
     dog?.set(math?'math-write':'curious',{force:true});
   }
   function restore(){line.textContent=welcome;dog?.set('idle',{force:true});}
   link.addEventListener('focus',invite);
   link.addEventListener('blur',restore);
   link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')invite()});
   link.addEventListener('pointerleave',()=>{if(!link.matches(':focus-visible'))restore()});
 }
});
