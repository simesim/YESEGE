/* Единый реестр реакций тренажёра. Все изображения лежат в shared/juza. */
export const MASCOT_REACTIONS = Object.freeze({
  idle:{text:'Можно начинать.',image:'idle'},
  loading:{text:'Загружаем Python. Пока можно писать код.',image:'think'},
  ready:{text:'Готов проверить твой код.',image:'lets-go'},
  hint:{text:'Подсказка открыта. Попробуй продолжить самостоятельно.',image:'help'},
  checking:{text:'Проверяю решение…',image:'think'},
  error:{text:'Проверь результаты в консоли и попробуй ещё раз.',image:'oops'},
  unavailable:{text:'Python не загрузился. Написанный код остаётся в редакторе.',image:'warning'},
  success:{text:'Отлично! Все тесты пройдены.',image:'happy'},
  mastered:{text:'Шаблон освоен! Отличная работа.',image:'win'},
  retry:{text:'Попробуй ещё раз, у тебя получится.',image:'support'},
  unsure:{text:'Проверь логику и вывод программы.',image:'unsure'},
  proud:{text:'Отличное самостоятельное решение!',image:'proud'}
});
export function mountMascot(host) {
  const img=host.querySelector('img');
  const message=host.querySelector('[data-mascot-message]');
  const controller=window.YesEGEJuza?.mount(img,{defaultMood:'idle'});
  let state='idle';
  const moods={idle:'idle',loading:'think',ready:'lets-go',hint:'help',checking:'think',error:'oops',unavailable:'warning',success:'happy',mastered:'win',retry:'support',unsure:'unsure',proud:'proud'};
  function set(next,opts={}) {
    if(!Object.hasOwn(MASCOT_REACTIONS,next))return;
    state=next;
    const mood=moods[next];
    const hold=next==='success'||next==='mastered'||next==='proud'?0:next==='hint'?3000:next==='error'||next==='retry'||next==='unsure'?2800:0;
    if(hold) controller?.set('lets-go',{persist:true,force:true});
    controller?.set(mood,{hold,weight:hold?2:0,persist:!hold,force:true,...opts});
    host.dataset.state=next;
    message.textContent=MASCOT_REACTIONS[next].text;
  }
  set('idle');
  return {set,react:(mood,opts)=>controller?.react(mood,opts),get state(){return state;}};
}
