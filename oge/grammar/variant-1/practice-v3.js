const tasks = [
  ['GO', 'It was a great day yesterday. My friends and I', 'to see a performance at the Bolshoi Theatre.', ['went'],
    'Yesterday указывает на завершённое действие в прошлом. Вспомни вторую форму неправильного глагола GO.'],
  ['FAMOUS', 'You certainly know that the Bolshoi Theatre is the', 'theatre in Russia and probably in the world.', ['most famous'],
    'Театр выделяют среди всех, поэтому нужна превосходная степень. The уже есть перед пропуском. Вспомни, как строится превосходная степень у длинных прилагательных.'],
  ['KNOW', 'But not everyone', 'the history of the Bolshoi Theatre.', ['knows'],
    'Это факт о настоящем. Everyone согласуется с глаголом в единственном числе. Проверь окончание глагола в Present Simple.'],
  ['BEGIN', 'According to historical documents, it', 'in March 1776 when Prince Pyotr Urusov was granted Royal permission to build a public theatre in Moscow.', ['began'],
    'Дата in March 1776 говорит, когда произошло само событие. Здесь описано событие в прошлом без отсылки к более позднему моменту. Используй Past Simple и вспомни форму неправильного глагола.'],
  ['NOT MIND', 'Catherine II, Empress of Russia, was fond of arts. She', 'having a new theatre in her country.', ['did not mind', "didn't mind"],
    'Was задаёт прошедшее время. Для отрицания понадобятся вспомогательный глагол, отрицание и начальная форма MIND.'],
  ['BE', 'The original building of the theatre had a hall with almost 1,000 seats, a stage and an orchestra pit. Directly over the stage there', 'boxes where the most noble fans of the theatre had their seats.', ['were'],
    'В конструкции there + be смотри на существительное после глагола. Boxes стоит во множественном числе, а had задаёт прошедшее время.'],
  ['IT', 'The theatre has changed several times during', 'history.', ['its'],
    'Перед history нужна притяжательная форма со значением «его». Проверь, нужен ли в такой форме апостроф.'],
  ['DESIGN', 'The building we can see today opened in 1825. It', 'by architect Andrei Mikhailov who was also the architect of the Maly Theatre.', ['was designed'],
    'Подлежащее обозначает здание, а действие выполнил архитектор. Вспомни формулу страдательного залога в Past Simple.'],
  ['HAVE', 'Since that time, the building has been rebuilt and renovated several times. Now it looks beautiful from the inside and outside. If I', 'the opportunity to go there more often, I would do it every week.', ['had'],
    'I would do показывает воображаемую ситуацию. Вспомни, какое время нужно после if во втором условном предложении.']
];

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
  const prompt = make('p', before + ' ___ ' + after);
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
    l: 'oge-grammar-variant-1',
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
