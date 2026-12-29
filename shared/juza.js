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
  // Вне экрана, в фоновой вкладке и при ограничении движения оставляем один кадр.
  const visible = new WeakSet();
  function refresh(img) {
    const name=img.dataset.juzaMood;
    if (!known.has(name)) return;
    const still=reduce.matches || document.hidden || !visible.has(img);
    const url=path(name,still);
    if(img.src!==url) img.src=url;
  }
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries){
      const img=entry.target;
      if(entry.isIntersecting) visible.add(img);
      else visible.delete(img);
      refresh(img);
    }
  });
  function paint(img,name) {
    if(!img||!known.has(name))return;
    if(!img.dataset.juzaMood) {
      // Для маленьких портретов рамка остаётся неподвижной при смене эмоции.
      if (!img.parentElement.matches('.portrait, .juz-frame')) {
        const frame = document.createElement('span');
        frame.className = 'juz-frame';
        img.replaceWith(frame);
        frame.append(img);
      }
      observer.observe(img);
    }
    img.dataset.juzaMood=name;
    refresh(img);
  }
  function refreshAll(){
    document.querySelectorAll('img[data-juza-mood]').forEach(refresh);
  }
  reduce.addEventListener?.('change',refreshAll);
  document.addEventListener('visibilitychange',refreshAll);
  window.addEventListener('pageshow',refreshAll);
  function mount(img,options={}){
    if(!img)return null;
    let permanent=known.has(options.defaultMood)?options.defaultMood:'idle';
    let mood=permanent,timer=null,priority=0;
    paint(img,mood);
    function set(next,{hold=0,weight=0,persist=false,force=false}={}){
      if(!known.has(next)||(!force&&timer!==null&&weight<priority))return false;
      clearTimeout(timer);timer=null;
      if(persist)permanent=next;
      mood=next;priority=weight;
      paint(img,next);
      if(hold>0)timer=setTimeout(()=>{timer=null;priority=0;mood=permanent;paint(img,permanent);},hold);
      return true;
    }
    function react(name,opts={}){return set(name,{hold:duration[name]||2500,...opts});}
    return {set,react,get state(){return mood;},destroy(){clearTimeout(timer);observer.unobserve(img);visible.delete(img);delete img.dataset.juzaMood;}};
  }
  global.YesEGEJuza=Object.freeze({mount,path,paint,alt,names:[...known]});
})(window);
