/* Карточки ученического каталога. HTML не зависит от числа заданий. */
import { loadCatalog } from './catalog-data.js?v=856ce37039';
import { progress, PROGRESS_PREFIX } from './progress.js?v=fe09ebefec';
import { paintProgress } from './progress-view.js?v=d8ad8c6eed';
import { createElement as element, showLoadState } from './dom.js?v=f0d609d935';
import { matchingMaterials } from './catalog-search.js?v=d66cb6e154';

const grid = document.querySelector('#task-grid');
const status = document.querySelector('#catalog-status');
const count = document.querySelector('#catalog-count');
const progressNotice = document.querySelector('#catalog-progress-notice');
const resetAll = document.querySelector('#reset-all-progress');
window.YesEGEJuza?.mount(document.querySelector('.hero-mascot'), {defaultMood:'curious'});
const search=document.querySelector('#info-search');
const empty=document.querySelector('#info-empty');
let catalogTasks = [];
let previousQuery = '';
let openBeforeSearch = new Set();

// Высоту карточки определяет содержимое. Короткие строки сетки позволяют
// изменять высоту одного столбца независимо от второго и сохранять порядок Tab.
const sizes = new ResizeObserver(entries=>{
  const style=getComputedStyle(grid);
  const step=parseFloat(style.getPropertyValue('--row-step'));
  const gap=parseFloat(style.getPropertyValue('--card-gap'));
  for(const entry of entries){
    const height=entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
    if(height) entry.target.style.setProperty('--rows',Math.ceil((height+gap)/step));
  }
});
const cardByTask = new Map();
function filterCatalog() {
  const query = search.value.trim();
  if (query && !previousQuery) openBeforeSearch = new Set(grid.querySelectorAll('.task-card[open]'));
  let visible=0, materials=0;
  for (const task of catalogTasks) {
    const card = cardByTask.get(task.number);
    const matches = new Set(matchingMaterials(task, query));
    card.hidden = matches.size === 0;
    for (const item of card.querySelectorAll('[data-material]')) item.hidden = !matches.has(item.dataset.material);
    if (!card.hidden) { card.style.setProperty('--column',visible%2+1); visible++; materials += matches.size; }
    if (query) card.open = !card.hidden;
    else if (previousQuery) card.open = openBeforeSearch.has(card);
  }
  previousQuery=query;
  empty.hidden=visible!==0||catalogTasks.length===0;
  count.textContent=`${quantity(visible,['раздел','раздела','разделов'])} · ${quantity(materials,['материал','материала','материалов'])}`;
}
search.addEventListener('input',filterCatalog);
const requestedTask = new URLSearchParams(location.search).get('task');

function quantity(n, forms) {
  const last = n % 10, lastTwo = n % 100;
  return `${n} ${forms[lastTwo >= 11 && lastTwo <= 14 ? 2 : last === 1 ? 0 : last >= 2 && last <= 4 ? 1 : 2]}`;
}

function makeTaskCard(task) {
  const card = element('details', 'task-card');
  card.dataset.task = String(task.number);
  const summary = element('summary');
  const copy = element('div', 'task-copy');
  const codeCount = task.templates.filter(t => t.mode !== 'algorithm').length;
  const algCount = task.templates.length - codeCount;
  const descriptions=[];
  if(codeCount)descriptions.push(quantity(codeCount,['шаблон Python','шаблона Python','шаблонов Python']));
  if(algCount)descriptions.push(quantity(algCount,['алгоритм','алгоритма','алгоритмов']));
  copy.append(element('h3', '', task.title), element('p', '', descriptions.join(' · ') || 'Нет материалов'));
  const expand = element('span', 'expand-icon');
  expand.setAttribute('aria-hidden', 'true');
  summary.append(element('span', 'task-number', String(task.number).padStart(2, '0')), copy, expand);
  const list = element('div', 'template-list');
  for (const template of task.templates) {
    const article = element('article', 'template-item');article.dataset.material=template.id;
    const link = element('a', 'template-link');
    link.href = `theory.html?id=${encodeURIComponent(template.id)}`;

    const alg = template.mode === 'algorithm';
    const badge = element('span', `template-kind ${alg ? 'template-kind-algorithm' : 'template-kind-code'}`, alg ? 'Алгоритм' : 'Python');
    link.append(element('h4', '', template.title), badge);
    const detail = element('div', 'template-progress');
    if (template.mode !== 'algorithm') detail.dataset.progressId = template.id; else detail.textContent = 'Пошаговый разбор без запуска Python';
    article.append(link, detail);
    list.append(article);
  }
  if (!task.templates.length) list.append(element('p', 'empty-section', 'Пока нет шаблонов.'));
  card.append(summary, list);
  sizes.observe(card,{box:'border-box'});
  return card;
}

const showStatus = (message,retry=false) => showLoadState(status,message,retry?initCatalog:null);

async function initCatalog() {
  grid.setAttribute('aria-busy', 'true');
  sizes.disconnect();
  grid.replaceChildren();
  count.textContent = '';
  showStatus('Загружаем задания…');
  try {
    const catalog = await loadCatalog();
    catalogTasks = catalog.tasks;
    cardByTask.clear();
    if (!catalog.tasks.length) {
      showStatus('Задания пока не добавлены.');
      return;
    }
    const fragment = document.createDocumentFragment();
    catalog.tasks.forEach(task => {const card=makeTaskCard(task);cardByTask.set(task.number,card);fragment.append(card);});
    grid.append(fragment);
    refreshProgress();
    filterCatalog();
    status.hidden = true;
    status.replaceChildren();
    const previous = [...grid.children].find(card => card.dataset.task === requestedTask);
    if (previous && !search.value.trim()) previous.open = true;
  } catch (error) {
    console.error('Не удалось загрузить каталог:', error);
    showStatus('Не удалось загрузить задания. Проверь подключение к интернету.', true);
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}

function refreshProgress() {
  let unavailable = false;
  for (const node of grid.querySelectorAll('[data-progress-id]')) {
    try { paintProgress(node, progress.read(node.dataset.progressId)); }
    catch { paintProgress(node, null); unavailable = true; }
  }
  try { resetAll.disabled = !progress.hasAny(); }
  catch { resetAll.disabled = true; unavailable = true; }
  progressNotice.textContent = unavailable ? 'Не удалось прочитать сохранённый прогресс. Проверь настройки браузера.' : '';
  progressNotice.hidden = !unavailable;
}
resetAll.addEventListener('click', () => {
  if (!confirm('Сбросить весь прогресс по информатике в этом браузере? Это действие нельзя отменить.')) return;
  try { progress.resetAll(); refreshProgress(); }
  catch { progressNotice.hidden = false; progressNotice.textContent = 'Не удалось сбросить прогресс. Попробуй ещё раз.'; }
});
window.addEventListener('pageshow', refreshProgress);
window.addEventListener('storage', e => { if (e.key === null || e.key.startsWith(PROGRESS_PREFIX)) refreshProgress(); });
initCatalog();
