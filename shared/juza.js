/* Единый контроллер эмоций Джуза. Не влияет на решение, проверку или сохранение прогресса. */
(function (global) {
  'use strict';
  const known = new Set('clap curious eureka happy help lets-go math-write oops proud relieved round-head sleepy support think unsure warning win with-love bye idle'.split(' '));
  const alt = {
    idle: 'Джуз спокойно ждёт', think: 'Джуз размышляет', 'math-write': 'Джуз решает задачу',
    curious: 'Джуз заинтересовался', 'lets-go': 'Джуз приглашает начать',
    happy: 'Джуз радуется', clap: 'Джуз аплодирует', proud: 'Джуз гордится успехом',
    win: 'Джуз празднует победу', relieved: 'Джуз с облегчением улыбается',
    help: 'Джуз предлагает подсказку', eureka: 'Джуз придумал решение',
    oops: 'Джуз заметил ошибку', support: 'Джуз подбадривает', unsure: 'Джуз сомневается',
    warning: 'Джуз предупреждает', sleepy: 'Джуз сонно моргает', bye: 'Джуз машет на прощание',
    'with-love': 'Джуз показывает сердечко', 'round-head': 'Джуз дружелюбно улыбается'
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
    if(img.src!==src){
      const preview=new Image();
      preview.onload=()=>{if(img.dataset.juzaMood===name && reduce.matches===src.endsWith('.png'))img.src=src;};
      preview.src=src;
    }
    img.alt='';
    img.setAttribute('aria-hidden','true');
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
