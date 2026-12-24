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
  reveal:{text:'Сравни фрагмент со своим кодом. В чём разница?',image:'eureka'},
  recovered:{text:'Получилось! Теперь все тесты пройдены.',image:'relieved'},
  retry:{text:'Попробуй ещё раз, у тебя получится.',image:'support'},
  unsure:{text:'Проверь логику и вывод программы.',image:'unsure'},
  proud:{text:'Отличное самостоятельное решение!',image:'proud'}
});
export function mountMascot(host) {
  const img=host.querySelector('img');
  const message=host.querySelector('[data-mascot-message]');
  const controller=window.YesEGEJuza?.mount(img);
  function set(next) {
    const reaction=MASCOT_REACTIONS[next];
    host.dataset.state=next;
    message.textContent=reaction.text;
    controller?.set('idle',{persist:true,force:true});
    const ongoing=['loading','checking','unavailable'].includes(next);
    controller?.set(reaction.image,{hold:ongoing?0:3000,force:true});
  }
  set('idle');
  return {set,get state(){return host.dataset.state;}};
}
