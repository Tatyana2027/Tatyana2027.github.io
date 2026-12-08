const practiceRoot = document.querySelector('#practice');
const progress = document.querySelector('#progress');
const total = unit4Practice.reduce((count, part) =>
  count + part.blocks.reduce((sum, block) => sum + (block.questions?.length ?? 0), 0), 0);
let completed = 0;
let questionNumber = 0;

function node(tag, value = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = value;
  element.className = className;
  return element;
}

function updateProgress() {
  progress.textContent = 'Верно выполнено: ' + completed + ' из ' + total + ' заданий с автопроверкой.';
}

function normalized(value) {
  return value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
}

function question([prompt, answer, explanation, mode]) {
  const form = node('form', '', 'sheet');
  const label = node('label', prompt);
  label.lang = 'en';
  const id = 'answer-' + (++questionNumber);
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
    field.setAttribute('aria-invalid', String(!correct));
    feedback.className = 'feedback ' + (correct ? 'success' : 'error');
    feedback.textContent = correct ? '✓ Верно. ' + explanation
      : 'Попробуй ещё раз. Возможный ответ: ' + answers[0] + '. ' + explanation;
    if (correct) {
      check.disabled = true;
      field.disabled = true;
      completed++;
      updateProgress();
    }
  });
  form.append(label, field, check, feedback);
  return form;
}

function audioExercise(root, paragraphs) {
  const controls = node('div', '', 'sheet');
  const play = node('button', '▶ Послушать', 'primary');
  const stop = node('button', 'Стоп');
  const message = node('p', '', 'feedback');
  message.setAttribute('role', 'status');
  play.addEventListener('click', () => {
    if (!window.speechSynthesis) {
      message.textContent = 'На этом устройстве озвучка недоступна. Открой текст записи ниже.';
      return;
    }
    const audio = new SpeechSynthesisUtterance(paragraphs.join(' '));
    audio.lang = 'en-GB';
    audio.rate = 0.9;
    audio.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error))
        message.textContent = 'Озвучка недоступна. Открой текст записи ниже.';
    };
    message.textContent = '';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(audio);
  });
  stop.addEventListener('click', () => window.speechSynthesis?.cancel());
  const transcript = node('details');
  transcript.lang = 'en';
  transcript.append(node('summary', 'Transcript'), ...paragraphs.map(text => node('p', text)));
  controls.append(play, stop, message, transcript);
  root.append(controls);
}

function selfCheck(root, block) {
  const card = node('div', '', 'sheet checklist');
  const task = node('p', block.task);
  if (block.writing) task.lang = 'en';
  card.append(task);
  if (block.writing) {
    const draft = node('textarea');
    draft.rows = 7;
    draft.lang = 'en';
    draft.setAttribute('aria-label', 'Черновик письма');
    const count = node('p', 'Слов: 0. Цель: 80–100.');
    count.setAttribute('role', 'status');
    draft.addEventListener('input', () => {
      const words = draft.value.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
      count.textContent = 'Слов: ' + words + '. Цель: 80–100.';
    });
    card.append(draft, count);
  }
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
    for (const item of block.questions ?? []) section.append(question(item));
    if (block.task) selfCheck(section, block);
  }
  practiceRoot.append(section);
}
document.querySelector('.section-nav').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) document.querySelector(link.hash).open = true;
});
window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
updateProgress();
