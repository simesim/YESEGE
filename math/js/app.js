(() => {
  'use strict';
  /* Управление экранами MathEGE. Учебная логика и кнопочная панель находятся в отдельных модулях. */
  const { statistics, searchText, matchesScope, filterTopics, makeRound } = window.YesMath.model;
  const { createKeypadButton } = window.YesMath.keypad;
  const tasks = window.MATH_EGE_DATA || [];
  if (!tasks.length) {
    document.querySelector('#task-grid').textContent = 'Не удалось загрузить формулы. Проверь, что папка math/data распакована вместе с сайтом.';
    document.querySelector('#task-grid').setAttribute('aria-busy','false');
    return;
  }
  const store = window.MathStore;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const all = tasks.flatMap(t => t.formulas.map(f => ({...f, task: t})));
  const state = { catalogQuery:'', catalogFilter:'all', taskQuery:'', taskFilter:'all', opened:new Set(), reviewScope:'todo', reviewSize:10, reviewList:[], reviewIndex:0, reviewChecked:0, reviewRemembered:0 };
  let toastTimer;
  const mathJuza = window.YesEGEJuza?.mount(document.querySelector('.juz-writing'),{defaultMood:'math-write'});
  const taskDog=window.YesEGEJuza?.mount($('#task-dog'),{defaultMood:'curious'});
  const reviewJuza = window.YesEGEJuza?.mount(document.querySelector('#review-juza'),{defaultMood:'think'});
  const mathWinJuza = window.YesEGEJuza?.mount(document.querySelector('.finish-owl img'),{defaultMood:'with-love'});
  function el(tag, klass, text) { const n=document.createElement(tag); if(klass)n.className=klass; if(text!==undefined)n.textContent=text; return n; }
  function learnedCount(formulas, known=store.read()) { return statistics(formulas,known).count; }
  function showToast(message) { const node=$('#toast'); node.textContent=message; node.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove('show'),2600); }
  function math(host, f) {
    host.replaceChildren();
    host.dataset.renderFormula=f.id;
    if (window.katex && typeof window.katex.render==='function') {
      try { window.katex.render(f.latex,host,{throwOnError:true,displayMode:true,strict:'ignore',trust:false}); return; }
      catch (error) { console.warn('KaTeX:',f.id,error); }
    }
    const fall=el('span','math-fallback',f.plain); host.append(fall);
  }
  function updateGlobal() {
    const known=store.read(),count=learnedCount(all,known),total=all.length;
    $('#global-learned').textContent=count;
    $('#hero-total').textContent=total;
    $('#hero-progress').max=total;
    $('#hero-progress').value=count;
    $('#hero-pct').textContent=Math.round(count/total*100)+'%';
  }
  function statsLine(t,known) {
    return statistics(t.formulas,known);
  }
  function catalogCard(t,known) {
    const st=statsLine(t,known);
    const a=el('a','task-card'); a.href='#/task/'+t.number;
    const top=el('div','card-top'); top.append(el('span','card-number',String(t.number).padStart(2,'0')));
    const meta=el('div','card-content'); meta.append(el('h3','',t.title),el('p','',t.subtitle));
    const foot=el('div','card-footer'),stat=el('span','',`${st.count} из ${t.formulas.length} формул`),p=el('span','',st.pct+'%');
    const bar=el('progress','card-meter');bar.max=100;bar.value=st.pct;bar.setAttribute('aria-label', 'Выучено формул: '+st.pct+'%');
    const numbers=el('div','card-bottom');numbers.append(stat,p);
    foot.append(numbers,bar); a.append(top,meta,foot);
    if(st.count===t.formulas.length)a.classList.add('complete');
    return a;
  }
  function renderCatalog() {
    const known=store.read(); const visible=filterTopics(tasks,state.catalogQuery,state.catalogFilter,known);
    $('#task-grid').replaceChildren(...visible.map(t=>catalogCard(t,known)));
    $('#task-grid').setAttribute('aria-busy','false');
    $('#catalog-empty').hidden=visible.length!==0;
    $('#catalog-total').textContent=visible.length===tasks.length
      ? tasks.length+' разделов'
      : visible.length+' из '+tasks.length+' разделов';
    $$('[data-catalog-filter]').forEach(btn=>{
      const on=btn.dataset.catalogFilter===state.catalogFilter;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on));
    });
    updateGlobal();
  }
  function formulaCard(f,index,known) {
    const remembered=known.has(f.id);
    const card=el('article','formula-card');card.dataset.formula=f.id;
    if(remembered)card.classList.add('known');
    const trigger=el('button','formula-trigger');trigger.type='button';trigger.setAttribute('aria-expanded',String(state.opened.has(f.id)));
    const badge=el('span','formula-index',remembered?'✓':String(index+1).padStart(2,'0'));badge.setAttribute('aria-hidden','true');if(remembered)trigger.setAttribute('aria-label',f.name+', запомнена');
    const description=el('span','formula-name',f.name),status=el('span','formula-indicator',state.opened.has(f.id)?'Скрыть':'Показать');
    trigger.append(badge,description,status);
    const inner=el('div','formula-inner');inner.hidden=!state.opened.has(f.id);
    const mathematical=el('div','math-display');if(!inner.hidden)math(mathematical,f);
    const explanation=el('p','formula-explain',f.explain);
    const format=el('details','formula-format');format.append(el('summary','','Формат для ввода'),el('p','condition',f.plain));
    inner.append(mathematical,explanation,format,createKeypadButton(f));
    if(f.tip)inner.append(el('p','condition',f.tip));
    const actions=el('div','formula-actions');
    const mark=el('button','mark-button'+(remembered?' is-known':''),remembered?'✓ Запомнено · убрать отметку':'✓ Я вспомнил(а)');mark.type='button';
    mark.onclick=()=>{
      const on=!store.has(f.id),saved=store.set(f.id,on);
      if(!saved)showToast('Не удалось сохранить в браузере — отметка временная.');
      else showToast(on?'Формула отмечена как запомненная':'Отметка снята');
      renderTask(Number(currentTask()),false);
      (document.querySelector('[data-formula="'+f.id+'"] .mark-button') || $('#task-search')).focus({preventScroll:true});
      taskDog?.react(on?'proud':'think');
    };
    const hide=el('button','text-link','Скрыть формулу');hide.type='button';hide.onclick=()=>{state.opened.delete(f.id);inner.hidden=true;status.textContent='Показать';trigger.setAttribute('aria-expanded','false');card.classList.remove('is-open');trigger.focus();};
    actions.append(mark,hide);inner.append(actions);
    if(state.opened.has(f.id))card.classList.add('is-open');
    trigger.onclick=()=>{const open=inner.hidden;inner.hidden=!open;status.textContent=open?'Скрыть':'Показать';card.classList.toggle('is-open',open);trigger.setAttribute('aria-expanded',String(open));if(open){state.opened.add(f.id);if(!mathematical.hasChildNodes())math(mathematical,f);taskDog?.react('help');}else state.opened.delete(f.id);};
    card.append(trigger,inner);return card;
  }
  function currentTask(){const m=location.hash.match(/^#\/task\/(\d+)/);return m?.[1] || 1;}
  function renderTask(number,resetSearch=true) {
    const task=tasks.find(t=>t.number===number);
    if(!task){location.hash='#/';return;}
    if(resetSearch){state.taskQuery='';state.taskFilter='all';state.opened.clear();$('#task-search').value='';}
    $('#crumb-title').textContent='№ '+task.number;
    $('#task-heading').textContent=task.title;
    $('#task-subheading').textContent=task.subtitle;
    const known=store.read(),count=learnedCount(task.formulas,known),pct=Math.round(count/task.formulas.length*100);
    $('#task-stat-learned').textContent=count;$('#task-stat-total').textContent=task.formulas.length;$('#task-stat-percent').textContent=pct+'%';$('#task-progress-bar').value=pct;
    const q=searchText(state.taskQuery);
    const filtered=task.formulas.filter(f=>(!q || searchText(f.name).includes(q))&&matchesScope(f,state.taskFilter,known));
    $('#formula-grid').replaceChildren(...filtered.map(f=>formulaCard(f,task.formulas.indexOf(f),known)));
    $('#task-empty').hidden=filtered.length!==0;
    $$('[data-task-filter]').forEach(btn=>{const on=btn.dataset.taskFilter===state.taskFilter;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on));});
    updateGlobal();
  }
  function reviewPrompt(text){
    document.querySelector('.review-caption').textContent=text;
  }
  function resetReview(){reviewPrompt('Вспомни формулу');reviewJuza?.react('lets-go',{force:true});const known=store.read();state.reviewList=makeRound(all,known,state.reviewScope,state.reviewSize);state.reviewIndex=0;state.reviewChecked=0;state.reviewRemembered=0;renderReview();}
  function renderReview(){
    const f=state.reviewList[state.reviewIndex];
    if(!f){$('#review-stage').hidden=true;$('#review-finish').hidden=false;
      const finished=state.reviewChecked>0;
      $('#review-finish h2').textContent=finished?'Раунд завершён!':state.reviewList.length?'Все карточки пропущены':'Пока нет карточек';
      mathWinJuza?.set(!finished?'round-head':state.reviewRemembered===state.reviewList.length?'win':'with-love',{persist:true,force:true});
      $('#finish-description').textContent=state.reviewList.length?`Проверено ${state.reviewChecked} формул. Отмечено как запомненные: ${state.reviewRemembered}. Пропущено: ${state.reviewList.length-state.reviewChecked}.`:'В выбранной категории пока нет формул. Выбери другой режим повторения.';return;}
    $('#review-stage').hidden=false;$('#review-finish').hidden=true;
    $('#review-position').textContent=`${state.reviewIndex+1} / ${state.reviewList.length}`;
    $('#review-topic').textContent=`Задание №${f.task.number} · ${f.task.title}`;
    $('#review-progress-fill').max=state.reviewList.length;$('#review-progress-fill').value=state.reviewIndex;
    $('#review-title').textContent=f.name;
    document.querySelector("#review-ink")?.remove();const write=createKeypadButton(f,()=>finishReviewItem(true));write.id="review-ink";$("#review-reveal").before(write);
    $('#review-answer').hidden=true;$('#review-answer .formula-format').open=false;$('#review-reveal').hidden=false;$('#review-skip-row').hidden=false;
    math($('#review-math'),f);$('#review-plain').textContent='Запись для проверки — '+f.plain;$('#review-explain').textContent=f.explain;$('#review-tip').textContent=f.tip||'';$('#review-tip').hidden=!f.tip;
  }
  function finishReviewItem(remembers){
    const f=state.reviewList[state.reviewIndex];if(!f)return;
    if(remembers!==null){reviewJuza?.react(remembers?'clap':'support',{weight:2});state.reviewChecked++;if(remembers)state.reviewRemembered++;const saved=store.set(f.id,remembers);if(!saved)showToast('Не удалось сохранить отметку в браузере.');}
    reviewPrompt(remembers===true?'Получилось! Идём дальше':remembers===false?'Вернёмся к ней позже':'Вспомни формулу');
    state.reviewIndex++;updateGlobal();renderReview();
    const heading=$('#review-stage').hidden ? $('#review-finish h2') : $('#review-title');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'nearest'});
  }
  function route(event){
    const hash=location.hash||'#/';const m=hash.match(/^#\/task\/(\d+)$/);
    const view=m?'task':hash.startsWith('#/review')?'review':'home';
    $('#home-screen').hidden=view!=='home';$('#task-screen').hidden=view!=='task';$('#review-screen').hidden=view!=='review';
    if(view==='home'){renderCatalog();mathJuza?.set('math-write',{persist:true,force:true});}
    if(view==='task'){renderTask(Number(m[1]),true);taskDog?.set('curious',{force:true});}
    if(view==='review'){resetReview();}
    document.title=view==='home'?'YesEGE — формулы по математике':view==='task'?$('#task-heading').textContent+' — YesEGE':'Повторение формул — YesEGE';
    window.scrollTo({top:0,behavior:'instant'});
    if(event){const heading=document.querySelector('#'+(view==='home'?'home':view==='task'?'task':'review')+'-screen h1');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});}
  }
  $('[data-scroll-catalog]').addEventListener('click',()=>{
    const catalog=$('#catalog');
    catalog.focus({preventScroll:true});
    catalog.scrollIntoView({block:'start'});
  });
  $('#catalog-search').addEventListener('input',e=>{state.catalogQuery=e.target.value;renderCatalog();});
  $$('[data-catalog-filter]').forEach(b=>b.addEventListener('click',()=>{state.catalogFilter=b.dataset.catalogFilter;renderCatalog();}));
  $('#task-search').addEventListener('input',e=>{state.taskQuery=e.target.value;renderTask(Number(currentTask()),false);});
  $$('[data-task-filter]').forEach(b=>b.addEventListener('click',()=>{state.taskFilter=b.dataset.taskFilter;renderTask(Number(currentTask()),false);}));
  $('#review-size').addEventListener('change',e=>{state.reviewSize=e.target.value;resetReview();});
  $('#review-scope').addEventListener('change',e=>{state.reviewScope=e.target.value;resetReview();});
  $('#restart-review').addEventListener('click',resetReview);
  $('#finish-retry').addEventListener('click',resetReview);
  $('#review-reveal').addEventListener('click',()=>{reviewPrompt('Сравни со своим ответом');reviewJuza?.react('eureka',{force:true});$('#review-answer').hidden=false;$('#review-reveal').hidden=true;$('#review-ink').hidden=true;$('#review-skip-row').hidden=true;$('#review-math').setAttribute('tabindex','-1');$('#review-math').focus({preventScroll:true});});
  $('#review-know').addEventListener('click',()=>finishReviewItem(true));
  $('#review-again').addEventListener('click',()=>finishReviewItem(false));
  $('#review-skip').addEventListener('click',()=>finishReviewItem(null));
  $('#reset-progress').addEventListener('click',()=>{
    if(!confirm('Сбросить все отметки математики на этом устройстве? Это нельзя отменить.'))return;
    const ok=store.reset();state.opened.clear();updateGlobal();renderCatalog();if(location.hash.startsWith('#/task/'))renderTask(Number(currentTask()),false);if(location.hash.startsWith('#/review'))resetReview();showToast(ok?'Прогресс сброшен':'Не удалось сбросить сохранённый прогресс.');
  });
  window.addEventListener('mathege:math-ready',()=>{
    // Обновляем только отображение формул, не перестраивая карточки и не нарушая фокус или состояние диалогов.
    const byId=new Map(all.map(f=>[f.id,f]));
    $$('[data-render-formula]').forEach(node=>{const f=byId.get(node.dataset.renderFormula);if(f)math(node,f);});
  });
  // Переход к содержанию без изменения маршрута открытой темы во фрагменте адреса.
  $$('a[href="#main"]').forEach(link=>link.addEventListener('click',event=>{
    event.preventDefault();
    const main=$('#main');
    main.focus({preventScroll:true});
    main.scrollIntoView({block:'start'});
  }));
  window.addEventListener('hashchange',route);
  window.addEventListener('storage',()=>{updateGlobal();if(!$('#home-screen').hidden)renderCatalog();if(!$('#task-screen').hidden)renderTask(Number(currentTask()),false);});
  route();
})();
