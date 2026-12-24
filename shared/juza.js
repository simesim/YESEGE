/* Единый контроллер эмоций Джузы. Не влияет на решение, проверку или сохранение прогресса. */
(function (global) {
  'use strict';
  const known = new Set('clap curious eureka happy help lets-go math-write oops proud relieved round-head sleepy support think unsure warning win with-love bye idle'.split(' '));
  const alt = {
    idle: 'Джуза спокойно ждёт', think: 'Джуза размышляет', 'math-write': 'Джуза решает задачу',
    curious: 'Джуза заинтересовался', 'lets-go': 'Джуза приглашает начать',
    happy: 'Джуза радуется', clap: 'Джуза аплодирует', proud: 'Джуза гордится успехом',
    win: 'Джуза празднует победу', relieved: 'Джуза с облегчением улыбается',
    help: 'Джуза предлагает подсказку', eureka: 'Джуза придумал решение',
    oops: 'Джуза заметил ошибку', support: 'Джуза подбадривает', unsure: 'Джуза сомневается',
    warning: 'Джуза предупреждает', sleepy: 'Джуза сонно моргает', bye: 'Джуза машет на прощание',
    'with-love': 'Джуза показывает сердечко', 'round-head': 'Джуза дружелюбно улыбается'
  };
  const duration = {happy:2600,clap:2800,win:3500,proud:3300,relieved:2400,curious:2000,
    'lets-go':2100,eureka:2700,help:2600,oops:2300,support:2800,unsure:2400,warning:3300,
    bye:2500,'with-love':3200,sleepy:3000,'round-head':2400};
  const root = new URL('juza/',document.currentScript.src);
  const reduce = global.matchMedia('(prefers-reduced-motion: reduce)');
  function path(name, still=false) {
    return new URL(name+(still?'.png':'.gif'),root).href;
  }
  function paint(img,name) {
    if(!known.has(name))return;
    const src=path(name,reduce.matches);
    if(img.src!==src)img.src=src;
    img.alt=alt[name];
    img.dataset.juzaMood=name;
  }
  reduce.addEventListener?.('change',()=>{
    document.querySelectorAll('img[data-juza-mood]').forEach(img=>paint(img,img.dataset.juzaMood));
  });
  function mount(img, options={}) {
    if (!img) return null;
    const defaultMood=known.has(options.defaultMood)?options.defaultMood:'idle';
    let mood='', timer=null, priority=0, permanent=defaultMood;
    const render=()=>paint(img,mood||permanent);
    function set(next,{hold=0,weight=0,persist=false,force=false}={}) {
      if(!known.has(next))return false;
      if(!force && timer!==null && weight<priority)return false;
      if(timer!==null){clearTimeout(timer);timer=null;}
      if(persist)permanent=next;
      mood=next;priority=weight;
      render();
      if(hold>0){timer=setTimeout(()=>{timer=null;priority=0;mood=permanent;render();},hold);}
      return true;
    }
    function react(name,opts={}) {return set(name,{hold:duration[name]||2500,...opts});}


    render();
    return {set,react,get state(){return mood||permanent;},destroy(){if(timer!==null)clearTimeout(timer);}};
  }
  global.YesEGEJuza=Object.freeze({mount,path,paint,alt,names:[...known]});
})(window);
