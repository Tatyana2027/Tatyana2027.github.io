const variantNumber = new URLSearchParams(location.search).get('variant');
if (!Object.hasOwn(variants, variantNumber)) {
  document.querySelector('#variant-title').textContent = 'Вариант не найден. Выбери его в разделе «Грамматика ОГЭ».';
} else {
  startPractice(variants[variantNumber], variantNumber);
}

function startPractice(variant, number) {
  const { title, sourceId, tasks } = variant;
  document.title = 'ОГЭ · Грамматика · Вариант ' + number;
  document.querySelector('#variant-heading').textContent = 'Вариант ' + number;
  document.querySelector('#variant-title').textContent = title + ' · задания 20–28';
  document.querySelector('#variant-source').href = 'https://en-oge.sdamgia.ru/problem?id=' + sourceId;
  document.querySelector('#variant-body').hidden = false;

  function make(tag, text = '', className = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    return element;
  }

  function clean(value) {
    return value.trim().toLowerCase().replace(/[’‘]/g, "'");
  }

  function matches(value, answers) {
    const typed = clean(value).replace(/\s+/g, ' ');
    // Accept ordinary writing and the compact spelling used on the exam answer sheet.
    return answers.some(answer => typed === answer ||
      typed === answer.replace(/[\s']/g, '') || typed === answer.replace(/\s/g, ''));
  }

  const exercise = document.querySelector('#exercise');
  const progress = document.querySelector('#progress');
  const firstScore = document.querySelector('#first-score');
  const attempts = new Map();
  const solved = new Set();
  const finished = new Set();
  const repeatedMistakes = new Map();

  function updateProgress() {
    progress.textContent = 'Верно после проверки: ' + solved.size + ' из ' + tasks.length + '.';
    firstScore.textContent = attempts.size === tasks.length
      ? 'С первой попытки: ' + [...attempts.values()].filter(Boolean).length + ' из ' + tasks.length + '.'
      : 'Ещё не проверено: ' + (tasks.length - attempts.size) + '.';
  }

  const checkers = tasks.map(([stem, before, after, answers, explanation], index) => {
    const number = index + 20;
    const form = make('form', '', 'sheet exercise');
    const prompt = make('p', [before, '___', after].filter(Boolean).join(' ').replace(/ +([.,!?])/g, '$1'));
    prompt.lang = 'en';
    const label = make('label', number + ' · ' + stem);
    label.lang = 'en';
    const input = make('input');
    input.id = 'answer-' + number;
    input.lang = 'en';
    input.autocomplete = 'off';
    input.autocapitalize = 'none';
    input.spellcheck = false;
    label.htmlFor = input.id;
    const check = make('button', 'Проверить № ' + number, 'primary');
    check.type = 'submit';
    const message = make('p', '', 'feedback');
    message.id = 'feedback-' + number;
    message.setAttribute('role', 'status');
    input.setAttribute('aria-describedby', message.id);

    function validate() {
      if (finished.has(index) || check.disabled) return;
      if (!input.value.trim()) {
        message.className = 'feedback error';
        message.textContent = 'Впиши ответ.';
        return;
      }
      const correct = matches(input.value, answers);
      const isRetry = attempts.has(index);
      if (!isRetry) attempts.set(index, correct);
      if (isRetry && !correct) {
        repeatedMistakes.set(index, input.value.trim().replace(/\s+/g, ' ').slice(0, 60));
      }
      input.setAttribute('aria-invalid', String(!correct));
      message.className = 'feedback ' + (correct ? 'success' : 'error');
      if (correct || isRetry) {
        finished.add(index);
        if (correct) solved.add(index);
        input.readOnly = true;
        check.disabled = true;
        message.textContent = correct ? '✓ Верно.' : 'Во второй попытке снова ошибка. ' +
          explanation + ' Результат можно отправить учителю.';
      } else {
        message.textContent = 'Первая попытка: неверно. ' + explanation + ' Исправь ответ и проверь ещё раз.';
        check.textContent = 'Проверить вторую попытку № ' + number;
        check.disabled = true;
      }
      updateProgress();
    }

    form.addEventListener('submit', event => { event.preventDefault(); validate(); });
    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      if (attempts.has(index) && !finished.has(index)) check.disabled = false;
    });
    form.append(prompt, label, input, check, message);
    exercise.append(form);
    return validate;
  });

  document.querySelector('#check-all').addEventListener('click', () => checkers.forEach(check => check()));
  document.querySelector('#copy-link').addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(location.href.split('#')[0]);
      status.textContent = 'Ссылка скопирована.';
    } catch {
      const field = make('input');
      field.value = location.href.split('#')[0];
      field.readOnly = true;
      field.setAttribute('aria-label', 'Ссылка на вариант');
      status.replaceChildren(field);
      field.select();
    }
  });
  updateProgress();

  const reportForm = document.querySelector('#report-form');
  const studentName = document.querySelector('#student-name');
  const reportStatus = document.querySelector('#report-status');
  try {
    const previous = JSON.parse(localStorage.getItem('home:name'));
    if (typeof previous === 'string') studentName.value = previous;
  } catch {}
  reportForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = reportForm.querySelector('button');
    if (button.disabled) return;
    const name = studentName.value.trim();
    if (name.length < 2) {
      reportStatus.textContent = 'Напиши имя и фамилию.';
      studentName.focus();
      return;
    }
    if (finished.size < tasks.length) {
      reportStatus.textContent = 'Заверши проверку всех девяти заданий, включая вторую попытку после ошибки.';
      return;
    }
    const score = solved.size;
    const query = new URLSearchParams({
      a: 'home-done',
      l: 'oge-grammar-variant-' + number,
      n: name,
      s: score,
      m: tasks.length,
      f: finished.size,
      d: tasks.map((_, index) => Number(solved.has(index))).join(''),
      e: [...repeatedMistakes].map(([index, value]) =>
        'ОГЭ №' + (index + 20) + ' · ' + tasks[index][0] + ': ✗ ' + value).join('\n') || '-'
    });
    button.disabled = true;
    reportStatus.className = 'feedback';
    reportStatus.textContent = 'Отправляю…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://functions.yandexcloud.net/d4e6a8hb8dpme19oj6i2?' + query, {
        cache: 'no-store', signal: controller.signal
      });
      if (!response.ok) throw new Error('Report request failed');
      const result = await response.json();
      if (result?.ok === false || result?.error) throw new Error('Report rejected');
      try { localStorage.setItem('home:name', JSON.stringify(name)); } catch {}
      studentName.readOnly = true;
      reportStatus.className = 'feedback success';
      reportStatus.textContent = 'Отправлено: ' + score + ' из ' + tasks.length + '.';
    } catch {
      reportStatus.className = 'feedback error';
      reportStatus.textContent = 'Не удалось подтвердить отправку. Попробуй ещё раз.';
      button.disabled = false;
    } finally {
      clearTimeout(timeout);
    }
  });
}
