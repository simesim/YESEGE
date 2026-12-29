/* Загрузка шаблона и интерактивный построчный разбор. */
import { showLoadState } from './dom.js?v=f0d609d935';
import { loadTemplate } from './catalog-data.js?v=856ce37039';
import { prepareTheory, renderTheoryLines } from './theory-lines.js?v=51bbedbed8';
import { renderDifficulty } from './difficulty.js?v=38ecb7e68b';
import { progress, recommend, PROGRESS_PREFIX } from './progress.js?v=fe09ebefec';
import { paintProgress } from './progress-view.js?v=d8ad8c6eed';

let theoryJuza;
const status = document.querySelector('#theory-status');
const content = document.querySelector('#theory-content');
const id = new URLSearchParams(location.search).get('id');
let difficulty;
const reset = document.querySelector('#reset-template-progress');
const notice = document.querySelector('#theory-progress-notice');
function refreshProgress(chooseRecommended = false) {
  let record = null;
  try { record = progress.read(id); notice.hidden = true; reset.disabled = record.passedLevels.length === 0; }
  catch { notice.hidden = false; notice.textContent = 'Прогресс недоступен. Ты всё равно можешь заниматься.'; reset.disabled = false; }
  paintProgress(document.querySelector('#template-progress'), record, { showLevels: false });
  const recommended = record ? recommend(record) : null;
  document.querySelector('#difficulty-recommendation').textContent = !record ? '' : recommended === null ? 'Шаблон освоен. Можно перейти к другому или повторить этот.' : `Рекомендуемая сложность: ${recommended}%`;
  difficulty = renderDifficulty(document.querySelector('#difficulty-grid'), document.querySelector('#difficulty-description'), chooseRecommended ? (recommended ?? (record ? 100 : 15)) : (difficulty?.selectedLevel ?? recommended ?? 15), { recommended, passedLevels:record?.passedLevels ?? [] });
}
reset.onclick = () => {
  if (!confirm('Сбросить прогресс этого шаблона? Остальные результаты сохранятся.')) return;
  try { progress.reset(id); refreshProgress(true); }
  catch { notice.hidden = false; notice.textContent = 'Не удалось сбросить прогресс.'; }
};
window.addEventListener('pageshow', e => { if (e.persisted && difficulty) refreshProgress(true); });
window.addEventListener('storage', e => { if (difficulty && (e.key === null || e.key === PROGRESS_PREFIX + id)) refreshProgress(); });

const showStatus = (message,retry=false) => showLoadState(status,message,retry?initTheory:null);

async function initTheory() {
  content.hidden = true;
  content.setAttribute('aria-busy', 'true');
  showStatus('Загружаем шаблон…');
  try {
    const material = id ? await loadTemplate(id) : null;
    if (!material) {
      showStatus('Шаблон не найден. Выбери другой в каталоге.');
      return;
    }

    const { task, config, code } = material;
    document.title = `${config.title} — YesEGE`;
    document.querySelector('#back-link').href = `index.html?task=${task.number}#catalog`;
    document.querySelector('#task-label').textContent = `Задание № ${task.number} / ${task.title}`;
    document.querySelector('#template-title').textContent = config.title;
    document.querySelector('#template-condition').textContent = config.condition;
    if (config.mode === 'algorithm') {
      document.querySelector('.code-section').hidden = true;
      document.querySelector('.difficulty-section').hidden = true;
      window.YesEGEJuza?.mount(document.querySelector('#algo-juza'),{defaultMood:'help'});
      const panel = document.querySelector('#algorithm-panel');
      panel.hidden = false;
      document.querySelector('#algorithm-steps').replaceChildren(...config.steps.map(text => {
        const li = document.createElement('li');
        const p = document.createElement('p'); p.textContent = text;
        li.append(p);
        return li;
      }));
      document.querySelector('#algorithm-example-text').textContent = config.example;
      const diagram = panel.querySelector('.example-diagram');
      diagram.hidden = true;
      if (config.diagramAlt) {
        const image = diagram.querySelector('img');
        image.alt = config.diagramAlt;
        image.onload = () => { diagram.hidden = false; };
        image.onerror = () => { diagram.hidden = true; };
        diagram.href = new URL('example.svg',material.folder).href;
        image.src = diagram.href;
      }
      const errors = config.mistakes || [];
      const mistakesPanel = document.querySelector('#algorithm-mistakes');
      mistakesPanel.hidden = !errors.length;
      document.querySelector('#algorithm-mistake-list').replaceChildren(...errors.map(text => {
        const li = document.createElement('li'); li.textContent = text; return li;
      }));
      status.hidden = true;
      status.replaceChildren();
      content.hidden = false;
      return;
    }
    document.querySelector('.code-section').hidden = false;
    document.querySelector('.difficulty-section').hidden = false;
    document.querySelector('#algorithm-panel').hidden = true;
    const lines = prepareTheory(code, config.explanations);
    theoryJuza ??= window.YesEGEJuza?.mount(document.querySelector('#theory-juza'),{defaultMood:'help'});
    renderTheoryLines(lines, {
      onLine: last => theoryJuza?.react(last?'eureka':'think'),
      code: document.querySelector('#template-code'),
      position: document.querySelector('#line-position'),
      selectedCode: document.querySelector('#selected-code'),
      explanation: document.querySelector('#line-explanation'),
      prev: document.querySelector('#prev-line'),
      next: document.querySelector('#next-line')
    });
    refreshProgress(true);
    document.querySelector('#start-training').onclick = () => {

      const params = new URLSearchParams({ id, level: String(difficulty.selectedLevel) });
      location.href = `trainer.html?${params}`;
    };
    status.hidden = true;
    status.replaceChildren();
    content.hidden = false;
  } catch (error) {
    console.error('Не удалось загрузить шаблон:', error);

    showStatus('Не удалось открыть шаблон. Попробуй загрузить его ещё раз.', true);
  } finally {
    content.setAttribute('aria-busy', 'false');
  }
}

initTheory();
