const demoTasks = [
  ['Current job', ['librarian'],
    'Нужна профессия, которой человек занимается сейчас. Прислушайся к объяснению, почему собеседник вышел из библиотеки.'],
  ['Number of jobs he/she has done', ['twelve'],
    'Нужно общее количество работ, включая нынешнюю. В интервью собеседники называют и порядковый номер нынешней работы, и общее число. Запиши общее число буквами.'],
  ['The foreign language he/she speaks', ['chinese'],
    'Интервьюер упоминает несколько языков. Услышь, какой язык собеседник учил в колледже и продолжает учить.'],
  ['Hobby', ['travelling', 'traveling'],
    'Запиши, чем собеседник любит заниматься. Не перепутай занятие с любимой страной или с хобби, предложенными в вопросе.'],
  ['The musical instrument he/she plays', ['piano'],
    'Услышь, на каком инструменте собеседник действительно играет. Один из инструментов упомянут лишь в вопросе.'],
  ['Regular sports activity', ['jogging'],
    'Запиши занятие, которым собеседник занимается регулярно. Обрати внимание на разницу между тем, что он хотел бы делать, и тем, что делает почти каждый вечер.']
];

const variantTwo = document.body.dataset.listeningVariant === '2';
const tasks = variantTwo ? [
  ['Pet', ['dog'], 'Вспомни, какое домашнее животное есть у собеседника.'],
  ['Dream job', ['pilot'], 'Услышь, о какой профессии мечтает собеседник.'],
  ['Number of hours spent online per week', ['fifteen'], 'Нужно число часов за неделю. Запиши его буквами по-английски.'],
  ['The foreign language he/she speaks', ['russian'], 'Запиши название иностранного языка, на котором говорит собеседник.'],
  ['Favourite food', ['fish'], 'Услышь, какую еду собеседник называет любимой.'],
  ['Regular sports activity', ['skateboarding'], 'Услышь, каким видом спорта собеседник занимается регулярно.']
] : demoTasks;
const numberItem = variantTwo ? 8 : 7;

function isNearSpelling(value, answer) {
  if (!/^[a-z]+$/.test(value) || Math.abs(value.length - answer.length) > 1) return false;
  const [short, long] = value.length <= answer.length ? [value, answer] : [answer, value];
  let at = 0;
  while (at < short.length && short[at] === long[at]) at++;
  if (short.length < long.length) return short.slice(at) === long.slice(at + 1);
  return short.slice(at + 1) === long.slice(at + 1) ||
    (short[at] === long[at + 1] && short[at + 1] === long[at] &&
      short.slice(at + 2) === long.slice(at + 2));
}

function mistakeHint(number, value, answers, explanation) {
  if (number === numberItem && /^\d+$/.test(value)) {
    return 'Число нужно записать буквами по-английски.';
  }
  if (/^(a|an|the)\s+/.test(value)) {
    return 'Впиши одно слово без артикля.';
  }
  if (/\s/.test(value)) return 'В этом пропуске нужно одно слово.';
  if (!['travel', 'jog', 'twelfth'].includes(value) &&
      answers.some(answer => isNearSpelling(value, answer))) {
    return 'Ошибка в написании. Проверь слово.';
  }
  return explanation;
}

function make(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

const exercise = document.querySelector('#exercise');
const progress = document.querySelector('#progress');
let correct = 0;
let finished = 0;
function paint() {
  progress.textContent = 'Верно: ' + correct + ' из ' + tasks.length +
    '. Завершено: ' + finished + ' из ' + tasks.length + '.';
  document.querySelector('#check-all').disabled = finished === tasks.length;
}

const checkers = tasks.map(([labelText, answers, explanation], index) => {
  const number = index + 6;
  const row = make('tr', '', 'exercise');
  const rowNumber = make('th', String(number));
  rowNumber.scope = 'row';
  const prompt = make('td');
  const entry = make('td');
  const form = make('form');
  const label = make('label', labelText);
  prompt.append(label);
  label.lang = 'en';
  const input = make('input');
  input.id = 'answer-' + number;
  input.lang = 'en';
  input.autocomplete = 'off';
  input.autocapitalize = 'none';
  input.spellcheck = false;
  label.htmlFor = input.id;
  const button = make('button', 'Проверить', 'primary');
  button.type = 'submit';
  const feedback = make('p', '', 'feedback');
  feedback.id = 'feedback-' + number;
  feedback.setAttribute('role', 'status');
  input.setAttribute('aria-describedby', feedback.id);

  let triedOnce = false;
  function check() {
    if (button.disabled) return;
    const value = input.value.trim().toLowerCase();
    if (!value) {
      feedback.className = 'feedback error';
      feedback.textContent = 'Впиши ответ.';
      return;
    }
    const right = answers.includes(value);
    const hint = right ? '' : mistakeHint(number, value, answers, explanation);
    feedback.className = 'feedback ' + (right ? 'success' : 'error');
    input.setAttribute('aria-invalid', String(!right));
    button.disabled = true;

    if (right || triedOnce) {
      input.readOnly = true;
      finished++;
      if (right) correct++;
      feedback.textContent = right ? '✓ Верно.' : 'Во второй попытке снова ошибка. ' + hint;
      paint();
    } else {
      triedOnce = true;
      button.textContent = 'Вторая попытка';
      feedback.textContent = hint + ' Исправь ответ и попробуй ещё раз.';
    }
  }

  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    if (!input.readOnly) button.disabled = false;
  });
  form.addEventListener('submit', event => { event.preventDefault(); check(); });
  form.append(input, button, feedback);
  entry.append(form);
  row.append(rowNumber, prompt, entry);
  exercise.append(row);
  return check;
});

document.querySelector('#check-all').addEventListener('click', () => checkers.forEach(check => check()));
paint();
