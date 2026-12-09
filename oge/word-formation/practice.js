const pilotTasks = [
  ['SLEEP', 'There are lots of products that help us fight bad moods and depression. If you feel down and ___, just get a bar of dark chocolate from the fridge.', 'sleepy',
    'Нужно прилагательное. Здесь feel описывает состояние человека. После него уже есть down («унылый»), а and соединяет два описания одного и того же человека. Образуй от SLEEP слово, которым можно описать состояние, когда хочется спать.'],
  ['CHEER', 'Chocolate will improve your mood and you’ll feel ___ and happy again.', 'cheerful',
    'Нужно прилагательное. После feel пропущенное слово отвечает на вопрос «каким себя почувствуешь?». Союз and ставит его в один ряд с прилагательным happy. По смыслу шоколад поднимает настроение, поэтому ищи форму CHEER со значением «весёлый, бодрый».'],
  ['INFORM', 'This ___ is often used in chocolate adverts.', 'information',
    'Нужно существительное. Указательное this стоит перед словом, которое называет то, что используют в рекламе. Сочетание this и пропущенного слова — подлежащее для is used. Образуй от INFORM название сведений. В английском это неисчисляемое существительное, поэтому окончание множественного числа не требуется.'],
  ['HARM', 'Unfortunately, we can’t use this method too often. The positive effect does not last long. Meanwhile chocolate is not ___ food.', 'harmless',
    'Нужно прилагательное. Пропуск стоит перед существительным food и отвечает на вопрос «какая еда?». Проверь смысл вместе с not: автор говорит, что шоколад не является едой, которая не причиняет вреда. Значит, само прилагательное от HARM должно передавать отсутствие вреда.'],
  ['APPEAR', 'It contains fat and sugar which can make you overweight. Some people may also be allergic to chocolate and it can affect their ___, causing skin problems.', 'appearance',
    'Нужно существительное. После affect («влиять на») стоит дополнение, а their («их») обозначает принадлежность. Пропущенное слово должно назвать то, на что влияют проблемы с кожей. Образуй от APPEAR название того, как человек выглядит.'],
  ['ABSOLUTE', 'The alternative and ___ safe method to fight depression is doing sport. It can be recommended to everyone!', 'absolutely',
    'Нужно наречие. Существительное method уже описывает прилагательное safe. Пропущенное слово уточняет степень безопасности и отвечает на вопрос «насколько безопасный?». Образуй от ABSOLUTE наречие, которое усиливает safe.']
];

const spelling = {
  SLEEP: { otherForms: ['sleeps', 'slept', 'sleeping', 'sleeper'] },
  CHEER: { otherForms: ['cheered', 'cheering', 'cheers', 'cheerfully', 'cheerless', 'cheerfulness'] },
  INFORM: { otherForms: ['informed', 'informing', 'informs', 'informal', 'informative'] },
  HARM: { otherForms: ['harms', 'harmed', 'harming', 'harmful', 'harmlessly', 'harmlessness'] },
  APPEAR: { otherForms: ['appears', 'appeared', 'appearing', 'apparent', 'apparently', 'disappear'] },
  ABSOLUTE: { otherForms: ['absolutes', 'absolutism'] }
};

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

function mistakeHint(stem, value, answer, explanation) {
  const otherForms = spelling[stem]?.otherForms ?? [];
  const knownTypo = stem === 'CHEER' && /^cheerful{2,}$/.test(value);
  const near = [answer].flat().some(key =>
    value !== key + 's' && key !== value + 's' && isNearSpelling(value, key));
  if (knownTypo || (value !== stem.toLowerCase() && !otherForms.includes(value) && near)) {
    return 'Ошибка в написании. Проверь слово.';
  }
  return explanation;
}

const isBankPage = document.body.hasAttribute('data-bank');
const variantNumber = Number(new URLSearchParams(location.search).get('variant'));
const bankVariant = isBankPage && Number.isInteger(variantNumber)
  ? wordFormationVariants[variantNumber - 1] : undefined;

if (isBankPage && !bankVariant) {
  document.querySelector('#bank-title').textContent = 'Выбери вариант в каталоге.';
  document.querySelector('#variant-content').hidden = true;
} else {
  if (bankVariant) {
    document.title = 'ОГЭ · Word Formation · Вариант банка ' + variantNumber;
    document.querySelector('#bank-title').textContent =
      'Вариант банка ' + variantNumber + ' · ' + bankVariant[0] + ' · задания 29–34';
    document.querySelector('#variant-source').href = 'https://en-oge.sdamgia.ru/problem?id=' + bankVariant[1];
  }
  startPractice(bankVariant ? bankVariant[2] : pilotTasks);
}

function startPractice(tasks) {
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

  const checkers = tasks.map(([stem, sentence, answer, explanation], index) => {
    const number = index + 29;
    const form = make('form', '', 'sheet exercise');
    const prompt = make('p', sentence);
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
    const button = make('button', 'Проверить № ' + number, 'primary');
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
      const right = [answer].flat().includes(value);
      const hint = right ? '' : mistakeHint(stem, value, answer, explanation);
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
        button.textContent = 'Проверить вторую попытку № ' + number;
        feedback.textContent = hint + ' Исправь ответ и попробуй ещё раз.';
      }
    }

    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      if (!input.readOnly) button.disabled = false;
    });
    form.addEventListener('submit', event => { event.preventDefault(); check(); });
    form.append(prompt, label, input, button, feedback);
    exercise.append(form);
    return check;
  });

  document.querySelector('#check-all').addEventListener('click', () => checkers.forEach(check => check()));
  paint();
}
