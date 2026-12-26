/* Общие шапка, футер и обратный отсчёт до экзаменов. */
(function() {
    'use strict';
    const header = document.querySelector('[data-site-header]');
    const footer = document.querySelector('[data-site-footer]');
    if (!header || !footer) return;

    const page = header.dataset.page || 'home';
    const prefix = page === 'home' ? '' : '../';
    const paths = {
        home: prefix + 'index.html',
        math: prefix + 'math/index.html',
        informatics: prefix + 'informatics/index.html'
    };
    const menus = [
        ['home', 'Главная'],
        ['math', 'Математика'],
        ['informatics', 'Информатика']
    ];
    const active = page === 'home' ? 'home' : page;
    const links = menus.map(([key, label]) =>
        `<a href="${paths[key]}"${active === key ? ' class="yc-nav-current" aria-current="page"' : ''}>${label}</a>`
    ).join('');
    const subject = page === 'informatics' ? 'informatics' : 'math';
    const subjectLabel = subject === 'math' ? 'математике' : 'информатике';

    header.innerHTML = `
    <div class="yc-shell-container yc-shell-header-inner">
      <a class="yc-shell-brand" href="${paths.home}" aria-label="YesEGE — главная">
        <img src="${prefix}assets/juz-head.png" width="40" height="40" alt="">
        <span>YesEGE<span class="yc-brand-period">.</span></span>
      </a>
      <nav class="yc-shell-nav" aria-label="Предметы и главная">${links}</nav>
      <div class="yc-shell-countdown" data-exam-subject="${subject}" aria-live="polite"
           title="Дата по проекту расписания ЕГЭ-2027; окончательное расписание может измениться">
        <span class="yc-shell-countdown-caption">До ЕГЭ по ${subjectLabel} ≈</span>
        <strong id="days-counter">—</strong><span>дн.</span>
      </div>
    </div>`;

    const sectionName = page === 'math' ? 'Математика' : page === 'informatics' ? 'Информатика' : 'Выбор предмета';
    const reset = page === 'math' ? '<button type="button" class="yc-shell-reset" id="reset-progress">Сбросить прогресс</button>' : '';
    footer.innerHTML = `
    <div class="yc-shell-container yc-shell-footer-inner">
      <span class="yc-shell-footer-brand">YesCoding <span class="yc-shell-footer-muted">подготовка к ЕГЭ</span></span>
      <div class="yc-shell-footer-links">
        <a href="${paths.home}">Все предметы</a>
        <a href="#main">К началу страницы</a>
        ${reset}
      </div>
    </div>`;

    // Пока отсчёт чисто до 1 июня
    // ПОМЕНЯТЬ СО ВРЕМЕНЕМ 
    const examDates = { math: [2027, 6, 7], informatics: [2027, 6, 18] };

    function updateCountdown() {
        const [year, month, day] = examDates[subject];
        const now = new Date();
        const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        const examUTC = Date.UTC(year, month - 1, day);
        const daysLeft = Math.ceil((examUTC - todayUTC) / 86400000);
        const output = header.querySelector('#days-counter');
        if (!output) return;
        if (daysLeft >= 0) {
            output.textContent = String(daysLeft);
        } else {
            output.textContent = '0';
            const caption = header.querySelector('.yc-shell-countdown-caption');
            caption.textContent = 'Основной экзамен прошёл';
            const suffix = output.nextElementSibling;
            if (suffix) suffix.hidden = true;
        }
    }
    updateCountdown();
    window.addEventListener('focus', updateCountdown);
    document.addEventListener('visibilitychange', updateCountdown);
    window.setInterval(updateCountdown, 60000);
})();