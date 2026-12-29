/* Единый реестр реакций тренажёра. Все изображения лежат в shared/juza. */
export const MASCOT_REACTIONS = Object.freeze({
  idle:{text:'Можно начинать.',image:'idle'},
  loading:{text:'Загружаем Python. Пока можно писать код.',image:'think'},
  ready:{text:'Напиши код, а я проверю.',image:'lets-go'},
  hint:{text:'Попробуй применить подсказку к своему коду.',image:'help'},
  checking:{text:'Проверяю решение…',image:'think'},
  error:{text:'Посмотри на первую ошибку в консоли.',image:'oops'},
  unavailable:{text:'Код в безопасности — можно продолжать писать, пока Python недоступен.',image:'warning'},
  success:{text:'Отлично! Все тесты пройдены.',image:'happy'},
  mastered:{text:'Шаблон освоен! Отличная работа.',image:'win'},
  reveal:{text:'Сравни фрагмент со своим кодом. В чём разница?',image:'eureka'},
  recovered:{text:'Получилось! Теперь все тесты пройдены.',image:'relieved'},
  retry:{text:'Давай разберём один тест. Где расходятся ответы?',image:'support'},
  unsure:{text:'Сравни ожидаемый ответ с тем, что вывела программа.',image:'unsure'},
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

    const ongoing=['loading','checking'].includes(next);
    controller?.set(reaction.image,{hold:ongoing?0:3000,persist:true,force:true});
  }
  set('idle');
  return {set,get state(){return host.dataset.state;}};
}
