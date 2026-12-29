(() => {
  'use strict';
  window.YesMath = {};
  /** Учебная логика, не зависящая от браузера, разметки и хранилища. */
  const searchText = value => String(value).trim().toLocaleLowerCase('ru').replace(/ё/g, 'е');

  function statistics(formulas, known) {
    const count = formulas.reduce((sum, f) => sum + Number(known.has(f.id)), 0);
    return { count, total: formulas.length, pct: formulas.length ? Math.round(count / formulas.length * 100) : 0 };
  }

  function matchesScope(formula, scope, known) {
    return scope === 'all' || (scope === 'done' ? known.has(formula.id) : !known.has(formula.id));
  }

  function filterTopics(topics, query, scope, known) {
    const q = searchText(query);
    return topics.filter(topic => {
      const {count,total} = statistics(topic.formulas, known);
      const matches = !q || (/^\d+$/.test(q)
        ? Number(q)===topic.number
        : searchText(topic.title+' '+topic.subtitle).includes(q) || topic.formulas.some(f=>searchText(f.name).includes(q)));
      return matches && (scope === 'all' || (scope === 'done' ? count === total : count < total));
    });
  }

  function makeRound(all, known, scope, size = 10, random = Math.random) {
    const list = all.filter(f => matchesScope(f, scope, known));
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i+1));
      [list[i],list[j]] = [list[j],list[i]];
    }
    return size === 'all' ? list : list.slice(0, Number(size) || 10);
  }

  /** Строгое сравнение записи, а не математическая эквивалентность. */
  function normalizeFormula(value) {
    return String(value).normalize('NFC').replace(/\s/g, '').replace(/−/g, '-')
      .replace(/(?<!\*)\*(?!\*)/g, '·')
      .replace(/\^(?:\{([23])\}|([23])(?!\d))/g, (_,a,b) => (a||b)==='2' ? '²' : '³');
  }
  const formulaMatches = (entered, expected) => normalizeFormula(entered) === normalizeFormula(expected) && normalizeFormula(entered) !== '';

  window.YesMath.model = Object.freeze({ searchText, statistics, matchesScope, filterTopics, makeRound, normalizeFormula, formulaMatches });
})();
