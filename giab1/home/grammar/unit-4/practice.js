const practiceRoot = document.querySelector('#practice');
const progress = document.querySelector('#progress');
const total = unit4Practice.reduce((count, part) =>
  count + part.blocks.reduce((sum, block) => sum + (block.questions?.length ?? 0), 0), 0);
let completed = 0;
const firstAttempts = new Map();
const questionGroups = new Map();
const submitForm = document.querySelector('#submit-form');
const submitStatus = document.querySelector('#submit-status');
const studentName = document.querySelector('#student-name');
const submitSummary = document.querySelector('#submit-summary');
let questionNumber = 0;

function node(tag, value = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = value;
  element.className = className;
  return element;
}

function updateProgress() {
  progress.textContent = 'Верно выполнено: ' + completed + ' из ' + total + ' заданий с автопроверкой.';
  submitSummary.textContent = 'Проверено: ' + firstAttempts.size + ' из ' + total +
    '. С первой попытки: ' + [...firstAttempts.values()].filter(Boolean).length + ' из ' + total +
    '. После исправлений: ' + completed + ' из ' + total + '.';
}

function normalized(value) {
  return value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
}

function question([prompt, answer, explanation, mode], group) {
  const form = node('form', '', 'sheet');
  const label = node('label', prompt);
  label.lang = 'en';
  const id = 'answer-' + (++questionNumber);
  questionGroups.set(id, group);
  label.htmlFor = id;
  let field = node('input');
  let answers = Array.isArray(answer) ? answer : [answer];

  if (mode === 'choice') {
    field = node('select');
    field.add(new Option('Выбери ответ', ''));
    const offset = questionNumber % answer.length;
    const options = answer.slice(offset).concat(answer.slice(0, offset));
    options.forEach(option => field.add(new Option(option, option)));
    answers = [answer[0]];
  } else {
    field.autocomplete = 'off';
    field.spellcheck = false;
  }
  field.id = id;
  field.lang = 'en';
  field.required = true;
  const check = node('button', 'Проверить', 'primary');
  check.type = 'submit';
  const feedback = node('p', '', 'feedback');
  feedback.setAttribute('role', 'status');
  feedback.id = id + '-feedback';
  field.setAttribute('aria-describedby', feedback.id);

  form.addEventListener('submit', event => {
    event.preventDefault();
    const correct = answers.some(option => normalized(option) === normalized(field.value));
    if (!firstAttempts.has(id)) firstAttempts.set(id, correct);
    field.setAttribute('aria-invalid', String(!correct));
    feedback.className = 'feedback ' + (correct ? 'success' : 'error');
    feedback.textContent = correct ? '✓ Верно. ' + explanation
      : 'Попробуй ещё раз. Возможный ответ: ' + answers[0] + '. ' + explanation;
    if (correct) {
      check.disabled = true;
      field.disabled = true;
      completed++;
    }
    updateProgress();
  });
  form.append(label, field, check, feedback);
  return form;
}

function audioExercise(root, paragraphs) {
  const controls = node('div', '', 'sheet');
  const audio = node('audio', '', 'feature-audio');
  audio.src = 'solar-ferry.mp3';
  audio.controls = true;
  audio.preload = 'metadata';
  audio.setAttribute('aria-label', 'A solar ferry');
  const message = node('p', '', 'feedback');
  message.setAttribute('role', 'status');
  audio.addEventListener('error', () => {
    message.textContent = 'Запись не загрузилась. Обнови страницу или открой текст ниже.';
  });
  const transcript = node('details');
  transcript.lang = 'en';
  transcript.append(node('summary', 'Transcript'), ...paragraphs.map(text => node('p', text)));
  controls.append(audio, message, transcript);
  root.append(controls);
}

function countWords(text) {
  return text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

function writingCheck(card) {
  const draft = node('textarea');
  draft.rows = 9;
  draft.lang = 'en';
  draft.setAttribute('aria-label', 'Черновик письма');
  const count = node('p', 'Слов: 0. Цель: 80–100.');
  const feedback = node('div', '', 'writing-feedback');
  feedback.setAttribute('role', 'status');
  const check = node('button', 'Проверить структуру письма', 'primary');
  check.type = 'button';
  const copy = node('button', 'Скопировать письмо для учителя');
  copy.type = 'button';
  const copyStatus = node('p', '', 'feedback');
  copyStatus.setAttribute('role', 'status');

  draft.addEventListener('input', () => {
    count.textContent = 'Слов: ' + countWords(draft.value) + '. Цель: 80–100.';
    feedback.replaceChildren();
    copyStatus.replaceChildren();
  });
  check.addEventListener('click', () => {
    const text = draft.value.trim();
    if (!text) {
      feedback.textContent = 'Сначала напиши письмо.';
      draft.focus();
      return;
    }
    const words = countWords(text);
    const lines = text.split(/\r?\n/);
    const greeting = /^Dear\s+.+[,!]?$/i.test(lines[0]);
    const closing = /^\s*(?:Yours (?:faithfully|sincerely)|Kind regards|Best regards|Sincerely|Regards)\s*[,!.]?\s*$/im;
    const body = text.replace(/^Dear[^\r\n]+[\r\n]+/i, '').split(closing)[0];
    const paragraphs = body.trim().split(/\n\s*\n/).filter(Boolean).length;
    const formalRequest = /\b(?:i would be grateful|could you|would you|please (?:let me know|consider|reply|contact|send)|i look forward to)\b/i.test(body);
    const list = node('ul');
    [
      [words >= 80 && words <= 100, words + ' слов из требуемых 80–100.'],
      [greeting, greeting ? 'Формальное приветствие найдено.' : 'Добавь приветствие, например Dear Editor, на отдельной строке.'],
      [paragraphs === 3, 'Абзацев основной части: ' + paragraphs + ' из 3. Разделяй их пустой строкой.'],
      [formalRequest, formalRequest ? 'Найдена вежливая фраза в основной части.' : 'Попробуй добавить вежливую просьбу, например Please let me know…'],
      [closing.test(text), closing.test(text) ? 'Формальное завершение найдено.' : 'Добавь Yours faithfully, или Yours sincerely, перед подписью.']
    ].forEach(([passed, message]) => list.append(node('li', (passed ? '✓ ' : '→ ') + message)));
    feedback.replaceChildren(list);
  });
  copy.addEventListener('click', async () => {
    const text = draft.value.trim();
    if (!text) {
      copyStatus.textContent = 'Сначала напиши письмо.';
      draft.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = 'Письмо скопировано. Отправь его учителю обычным способом.';
    } catch {
      draft.focus();
      draft.select();
      copyStatus.textContent = 'Текст выделен. Скопируй его и отправь учителю.';
    }
  });
  card.append(draft, count, check, copy, feedback, copyStatus,
    node('p', 'Автопроверка подсказывает, как оформить письмо. Смысл и грамматику учитель проверяет по тексту письма.'));
}

function selfCheck(root, block) {
  const card = node('div', '', 'sheet checklist');
  const task = node('p', block.task);
  if (block.writing) task.lang = 'en';
  card.append(task);
  if (block.writing) writingCheck(card);
  card.append(node('h4', 'Проверь себя'));
  block.checklist.forEach(item => {
    const label = node('label');
    const check = node('input');
    check.type = 'checkbox';
    label.append(check, item);
    card.append(label);
  });
  const model = node('details');
  const paragraphs = block.model.split('\n\n').map(text => {
    const paragraph = node('p', text);
    paragraph.lang = 'en';
    paragraph.style.whiteSpace = 'pre-line';
    return paragraph;
  });
  model.append(node('summary', 'Открыть пример ответа'), ...paragraphs);
  card.append(model);
  root.append(card);
}

for (const part of unit4Practice) {
  const section = node('details', '', 'practice-part');
  section.id = part.id;
  section.open = part.id === 'vocabulary' || '#' + part.id === location.hash;
  section.append(node('summary', part.title));
  for (const block of part.blocks) {
    const heading = node('h3', block.title);
    heading.lang = 'en';
    section.append(heading);
    if (block.note) section.append(node('p', block.note));
    if (block.link) {
      const link = node('a', block.link[0]);
      link.href = block.link[1];
      section.append(link);
    }
    if (block.text) {
      const article = node('article', '', 'sheet reading-copy');
      article.lang = 'en';
      article.append(...block.text.map(text => node('p', text)));
      section.append(article);
    }
    if (block.audio) audioExercise(section, block.audio);
    for (const item of block.questions ?? []) section.append(question(item, part.id));
    if (block.task) selfCheck(section, block);
  }
  practiceRoot.append(section);
}
document.querySelector('.section-nav').addEventListener('click', event => {
  const link = event.target.closest('a');
  const target = link && document.querySelector(link.hash);
  if (target instanceof HTMLDetailsElement) target.open = true;
});
try {
  studentName.value = JSON.parse(localStorage.getItem('home:name')) ?? '';
} catch {}

submitForm.addEventListener('submit', async event => {
  event.preventDefault();
  const button = submitForm.querySelector('button');
  if (button.disabled) return;
  const name = studentName.value.trim();
  if (name.length < 2) {
    submitStatus.textContent = 'Напиши имя и фамилию.';
    studentName.focus();
    return;
  }
  if (firstAttempts.size !== total) {
    submitStatus.textContent = 'Сначала проверь все задания. Осталось: ' + (total - firstAttempts.size) + '.';
    return;
  }

  const firstScore = [...firstAttempts.values()].filter(Boolean).length;
  const groupResults = new Map();
  for (const [id, group] of questionGroups) {
    groupResults.set(group, (groupResults.get(group) ?? true) && firstAttempts.get(id));
  }
  const query = new URLSearchParams({
    a: 'home-done',
    l: 'giab1-u4-practice',
    n: name,
    s: firstScore,
    m: total,
    f: groupResults.size,
    d: [...groupResults.values()].map(Number).join('')
  });
  button.disabled = true;
  submitStatus.className = 'feedback';
  submitStatus.textContent = 'Отправляю…';
  try {
    const response = await fetch('https://functions.yandexcloud.net/d4e6a8hb8dpme19oj6i2?' + query, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Report request failed');
    const result = await response.json();
    if (result?.ok === false || result?.error) throw new Error('Report rejected');
    try { localStorage.setItem('home:name', JSON.stringify(name)); } catch {}
    studentName.readOnly = true;
    submitStatus.className = 'feedback success';
    submitStatus.textContent = 'Отправлено: ' + firstScore + ' из ' + total + ' с первой попытки.';
  } catch {
    submitStatus.className = 'feedback error';
    submitStatus.textContent = 'Не удалось подтвердить отправку. Проверь интернет и попробуй снова.';
    button.disabled = false;
  }
});
updateProgress();
