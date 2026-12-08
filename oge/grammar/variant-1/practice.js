const tasks = [
  ['GO', 'It was a great day yesterday. My friends and I', 'to see a performance at the Bolshoi Theatre.', ['went'],
    'Yesterday указывает на завершённое действие в прошлом. GO — неправильный глагол: в Past Simple его форма went.'],
  ['FAMOUS', 'You certainly know that the Bolshoi Theatre is the', 'theatre in Russia and probably in the world.', ['most famous'],
    'Театр выделяют среди всех, поэтому нужна превосходная степень. The уже есть перед пропуском. Впиши most famous.'],
  ['KNOW', 'But not everyone', 'the history of the Bolshoi Theatre.', ['knows'],
    'Это факт о настоящем. Everyone согласуется с глаголом в единственном числе, поэтому в Present Simple к know добавляется -s. Not относится к everyone.'],
  ['BEGIN', 'According to historical documents, it', 'in March 1776 when Prince Pyotr Urusov was granted Royal permission to build a public theatre in Moscow.', ['began'],
    'In March 1776 — указание на конкретное время в прошлом. Нужен Past Simple. Формы глагола: begin → began → begun.'],
  ['NOT MIND', 'Catherine II, Empress of Russia, was fond of arts. She', 'having a new theatre in her country.', ['did not mind', "didn't mind"],
    'Was задаёт прошедшее время. Отрицание в Past Simple строится с did not или didn’t, после которых mind остаётся в начальной форме.'],
  ['BE', 'The original building of the theatre had a hall with almost 1,000 seats, a stage and an orchestra pit. Directly over the stage there', 'boxes where the most noble fans of the theatre had their seats.', ['were'],
    'В конструкции there + be смотри на существительное после глагола. Boxes — множественное число, а had задаёт прошедшее время. Поэтому were.'],
  ['IT', 'The theatre has changed several times during', 'history.', ['its'],
    'Перед history нужна притяжательная форма со значением «его»: its. It’s с апострофом означает it is или it has.'],
  ['DESIGN', 'The building we can see today opened in 1825. It', 'by architect Andrei Mikhailov who was also the architect of the Maly Theatre.', ['was designed'],
    'Здание спроектировал архитектор, а подлежащее — само здание. Нужен Past Simple Passive: was + designed.'],
  ['HAVE', 'Since that time, the building has been rebuilt and renovated several times. Now it looks beautiful from the inside and outside. If I', 'the opportunity to go there more often, I would do it every week.', ['had'],
    'I would do показывает воображаемую ситуацию. Во втором условном предложении после if употребляется Past Simple: if I had.']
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
    if (solved.has(index)) return;
    if (!input.value.trim()) {
      message.className = 'feedback error';
      message.textContent = 'Впиши ответ.';
      return;
    }
    const correct = matches(input.value, answers);
    if (!attempts.has(index)) attempts.set(index, correct);
    input.setAttribute('aria-invalid', String(!correct));
    message.className = 'feedback ' + (correct ? 'success' : 'error');
    message.textContent = (correct ? '✓ Верно. ' : 'Попробуй ещё раз. ') + explanation;
    if (correct) {
      solved.add(index);
      input.readOnly = true;
      check.disabled = true;
    }
    updateProgress();
  }

  form.addEventListener('submit', event => { event.preventDefault(); validate(); });
  input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); message.textContent = ''; });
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
