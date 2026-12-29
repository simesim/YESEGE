(() => {
  'use strict';
  const { formulaMatches, normalizeFormula } = window.YesMath.model;

  // Каждая формула получает один и тот же набор кнопок, чтобы не подсказывать ответ.
  const groups = [
    ['123', 'Числа и действия', [...'789+−·/456()=√123²³π±0abcxyS']],
    ['abc', 'Строчные буквы', [...'abcdefghijklmnopqrstuvwxyz']],
    ['ABC', 'Заглавные буквы', [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']],
    ['x²', 'Степени и индексы', [...'¹²³ⁿᵐᵇᵏˣʸ⁺⁻^₀₁₂₊ₐₖₙᵢ', 'ⁿ⁻¹', 'ⁿ⁺¹']],
    ['π ≤', 'Знаки и функции', [...'παβγθφρΔΠΣΩ√∫′°!|<>=≤≥≈⇒⇔±,;:{}…', 'sin','cos','tg','ln','log','arcsin','arccos','arctg','max','sign']],
    ['Слова', 'Слова и обозначения', ['осн','бок','пр','нов','сбл','отн','ср','и','или','не','хотя бы одно','вещества','раствора','возрастает','убывает','НОД','НОК','делит','сумму','цифр']]
  ];

  function openPad(formula, onCorrect) {
    const previousFocus = document.activeElement;
    const box = document.createElement('dialog');
    box.className = 'ink';
    box.setAttribute('aria-labelledby', 'keypad-title');
    box.innerHTML = `
      <header><strong id="keypad-title"></strong><button aria-label="Закрыть">✕</button></header>
      <input id="keypad-text" aria-label="Твоя формула" readonly inputmode="none" placeholder="Собери формулу кнопками">
      <div class="edit-tools">
        <button data-edit="left" aria-label="Курсор влево">←</button>
        <button data-edit="right" aria-label="Курсор вправо">→</button>
        <button data-edit="space">Пробел</button>
        <button data-edit="erase" aria-label="Стереть слева">⌫</button>
        <button data-edit="clear">Очистить</button>
      </div>
      <div class="key-groups" role="group" aria-label="Наборы символов"></div>
      <div class="keys" role="group"></div>
      <footer class="ink-result">
        <img alt="" width="68" height="68">
        <output aria-live="polite"></output>
        <button class="primary">Проверить</button>
      </footer>`;
    const get = selector => box.querySelector(selector);
    const field = get('input');
    const out = get('output');
    const check = get('.primary');
    const keys = get('.keys');
    const tabs = get('.key-groups');
    const tip = 'Нажимай на символы по порядку. Пробелы можно пропустить.';
    let verified = false;

    get('strong').textContent = formula.name;
    out.textContent = tip;
    get('header button').onclick = () => box.close();
    document.body.append(box);
    box.showModal();
    const helper = window.YesEGEJuza?.mount(get('img'), {defaultMood:'math-write'});

    function selectGroup(index) {
      const [, title, values] = groups[index];
      Array.from(tabs.children).forEach((tab, i) => tab.setAttribute('aria-pressed',String(i === index)));
      keys.setAttribute('aria-label', title);
      keys.classList.toggle('words', index === groups.length - 1);
      keys.replaceChildren(...values.map(value => {
        const key = document.createElement('button');
        key.textContent = value;
        key.dataset.value = value;
        if (value.length > 2) key.classList.add('long-key');
        return key;
      }));
      keys.scrollTop = 0;
    }
    groups.forEach(([label, title], i) => {
      const tab = document.createElement('button');
      tab.textContent = label;
      tab.title = title;
      tab.setAttribute('aria-label', title);
      tab.onclick = () => selectGroup(i);
      tabs.append(tab);
    });
    selectGroup(0);

    // При нажатии мышью сохраняем выделение в строке, в том числе в середине формулы.
    box.addEventListener('mousedown', event => {
      if (event.target.closest('.keys, .edit-tools, .key-groups')) event.preventDefault();
    });
    function edit(command, value = '') {
      let start = field.selectionStart;
      let end = field.selectionEnd;
      if (command === 'right' || command === 'left') {
        const pos = command === 'left' ? Math.max(0, start - (start === end ? 1 : 0)) :
          Math.min(field.value.length, end + (start === end ? 1 : 0));
        field.setSelectionRange(pos, pos);
      } else {
        if (command === 'clear') { start = 0; end = field.value.length; }
        if (command === 'erase' && start === end) start = Math.max(0, start - 1);
        if (command === 'space') value = ' ';
        field.setRangeText(value, start, end, 'end');
        verified = false;
        check.textContent = 'Проверить';
        out.className = '';
        out.textContent = tip;
      }
      field.focus({preventScroll:true});
      if (field.selectionStart === field.value.length) field.scrollLeft = field.scrollWidth;
    }
    keys.onclick = event => {
      const key = event.target.closest('button');
      if (key) edit('insert', key.dataset.value);
    };
    get('.edit-tools').onclick = event => {
      const key = event.target.closest('button');
      if (key) edit(key.dataset.edit);
    };
    check.onclick = () => {
      if (verified && onCorrect) {
        box.close();
        onCorrect();
        return;
      }
      if (!normalizeFormula(field.value)) {
        out.textContent = 'Сначала собери формулу.';
        return;
      }
      verified = formulaMatches(field.value, formula.plain);
      if (verified && onCorrect) check.textContent = 'Засчитать и дальше';
      out.className = verified ? 'good' : 'bad';
      out.textContent = verified ? 'Верно! Формула совпадает.' : 'Сверь знаки и порядок записи.';
      helper?.react(verified ? 'clap' : 'support', {force:true});
    };
    box.onclose = () => {
      helper?.destroy();
      box.remove();
      if (previousFocus?.isConnected && !document.activeElement?.matches('#review-title')) previousFocus.focus({preventScroll:true});
    };
  }

  function createKeypadButton(formula, onCorrect) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ink-open';
    button.textContent = 'Собрать формулу';
    button.onclick = () => openPad(formula, onCorrect);
    return button;
  }
  window.YesMath.keypad = Object.freeze({createKeypadButton});
})();
