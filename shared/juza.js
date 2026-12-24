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
  function path(name, still=false) {
    const base = document.currentScript?.src || global.YesEGEJuzaScriptUrl || new URL('../shared/juza.js',location.href).href;
    return new URL('juza/'+name+(still?'.png':'.gif'),base).href;
  }
  global.YesEGEJuzaScriptUrl = document.currentScript?.src || new URL('../shared/juza.js',location.href).href;
  function mount(img, options={}) {
    if (!img) return null;
    const reduce=global.matchMedia('(prefers-reduced-motion: reduce)');
    const defaultMood=known.has(options.defaultMood)?options.defaultMood:'idle';
    let mood='', timer=null, priority=0, permanent=defaultMood;
    const render=()=>{
      const src=path(mood||permanent,reduce.matches);
      if(img.src!==src)img.src=src;
      img.alt=alt[mood||permanent] || 'Джуза';
      img.dataset.juzaMood=mood||permanent;
    };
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
    const listener=()=>render();
    reduce.addEventListener?.('change',listener);
    render();
    return {set,react,get state(){return mood||permanent;},destroy(){if(timer!==null)clearTimeout(timer);reduce.removeEventListener?.('change',listener);}};
  }
  global.YesEGEJuza=Object.freeze({mount,path,alt,names:[...known]});
})(window);
