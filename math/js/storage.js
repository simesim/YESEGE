/* Отметки хранятся локально. /math/ и /math/index.html — один раздел. */
(function () {
  'use strict';
  const prefix = 'mathege:v1:learned:';
  const pathname = location.pathname.replace(/[^a-z\d/_.-]/gi, '_');
  const canonical = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  const KEY = prefix + canonical;
  const legacy = canonical.endsWith('/index.html') ? prefix + canonical.slice(0, -'index.html'.length) : null;
  let fallback = new Set();
  let memoryOnly = false;
  function parse(raw) {
    try {
      const values = JSON.parse(raw || '[]');
      return Array.isArray(values) ? values.filter(v => typeof v === 'string' && /^\d\d-\d\d$/.test(v)) : [];
    } catch { return []; }
  }
  function read() {
    if (memoryOnly) return new Set(fallback);
    try {
      const values = new Set(parse(localStorage.getItem(KEY)));
      if (legacy) for (const id of parse(localStorage.getItem(legacy))) values.add(id);
      fallback = values;
      return new Set(values);
    } catch { return new Set(fallback); }
  }
  function write(values) {
    fallback = new Set(values);
    try {
      localStorage.setItem(KEY, JSON.stringify([...values]));
      if (legacy) localStorage.removeItem(legacy);
      memoryOnly = false;
      return true;
    } catch { memoryOnly = true; return false; }
  }
  window.MathStore = {
    read,
    has(id) { return read().has(id); },
    set(id, value) { const ids = read(); value ? ids.add(id) : ids.delete(id); return write(ids); },
    reset() {
      fallback = new Set();
      try {
        localStorage.removeItem(KEY);
        if (legacy) localStorage.removeItem(legacy);
        memoryOnly = false;
        return true;
      } catch { memoryOnly = true; return false; }
    }
  };
})();
