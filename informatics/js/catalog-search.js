/* Поиск только по содержанию материалов, без учёта статусов и процентов. */
const normalize = value => String(value).trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
export function matchingMaterials(task, query) {
  const q = normalize(query);
  if (/^\d+$/.test(q)) return Number(q) === task.number ? task.templates.map(t=>t.id) : [];
  if (!q || normalize(task.title).includes(q)) {
    return task.templates.map(t => t.id);
  }
  return task.templates.filter(t => normalize(t.title).includes(q)).map(t => t.id);
}
