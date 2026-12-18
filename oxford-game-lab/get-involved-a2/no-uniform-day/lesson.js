(() => {
  const byId = (id) => document.getElementById(id);
  const student = byId('student');
  const prompt = byId('prompt');
  const answer = byId('answer');
  const options = byId('options');
  const feedback = byId('feedback');
  const next = byId('next');
  const reveal = byId('reveal');
  const send = byId('send');
  const again = byId('again');
  const submissionStatus = byId('submission-status');
  const screens = ['home', 'guide', 'challenge', 'results'];
  const instructions = {
    photo: 'Look at the photo and choose.',
    write: 'Complete the sentence.',
    choose: 'Choose the best answer.',
    context: 'Guess the word from the context.',
    fix: 'Find the correction that matches the situation.',
    situation: 'Choose what you would say in this situation.'
  };
  const total = lessonBlocks.reduce((sum, block) => sum + block.questions.length, 0);
  let progress;
  let active;
  let completedAt;
  let submission;

  function reset() {
    progress = lessonBlocks.map(() => ({ done: 0, correct: 0, first: 0, mistakes: new Set(), missed: false, solved: false }));
    completedAt = '';
    submission = '';
  }

  function show(screen, heading) {
    for (const id of screens) byId(id).hidden = id !== screen;
    byId('cover').hidden = screen !== 'home';
    byId(heading).focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function showHome() {
    if (progress[active]?.solved) clearQuestion(progress[active]);
    const buttons = lessonBlocks.map((block, index) => {
      const button = document.createElement('button');
      button.type = 'submit';
      button.value = index;
      button.textContent = block.title;
      const description = document.createElement('small');
      description.textContent = progress[index].done === block.questions.length
        ? `${block.questions.length} / ${block.questions.length} complete · View results`
        : `${progress[index].done} / ${block.questions.length} complete`;
      button.append(description);
      return button;
    });
    byId('block-list').replaceChildren(...buttons);
    student.readOnly = progress.some(({ done, missed }) => done || missed);
    if (byId('home').hidden) show('home', 'home-title');
  }

  byId('start').addEventListener('submit', (event) => {
    event.preventDefault();
    student.setCustomValidity('');
    if (student.value.trim().split(/\s+/).length < 2) {
      student.setCustomValidity('Enter your first name and surname.');
      student.reportValidity();
      return;
    }
    active = Number(event.submitter?.value ?? 0);
    if (progress[active].done === lessonBlocks[active].questions.length) {
      showResults();
    } else if (active === 1 && progress[active].done === 0 && !progress[active].missed) {
      show('guide', 'guide-title');
    } else {
      renderQuestion();
    }
  });
  student.addEventListener('input', () => student.setCustomValidity(''));
  byId('begin-grammar').addEventListener('click', renderQuestion);
  document.querySelectorAll('[data-home]').forEach((button) => button.addEventListener('click', showHome));

  function shuffle(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function updateProgress() {
    const { done, correct, first } = progress[active];
    const count = lessonBlocks[active].questions.length;
    byId('progress').max = count;
    byId('progress').value = done;
    byId('progress-label').textContent = `${done} of ${count} complete · ${correct} correct · ${first} first try`;
  }

  function renderQuestion() {
    const block = lessonBlocks[active];
    const state = progress[active];
    const [type, message, correct, distractors, explanation, photo] = block.questions[state.done];
    byId('block-title').textContent = block.title;
    byId('instruction').textContent = instructions[type];
    const picture = byId('question-photo');
    picture.hidden = !photo;
    if (photo) [picture.src, picture.alt] = [`photos/${photo[0]}`, photo[1]];
    prompt.textContent = message;
    feedback.textContent = state.missed ? `Try again. ${explanation}` : '';
    delete feedback.dataset.correct;
    answer.value = '';
    answer.disabled = false;
    byId('answer-form').hidden = type !== 'write';
    byId('answer-form').querySelector('button').disabled = false;
    next.hidden = true;
    reveal.hidden = !state.missed;
    next.textContent = state.done + 1 === block.questions.length ? 'See results' : 'Next question';
    options.replaceChildren();
    if (type !== 'write') {
      for (const choice of shuffle([correct, ...distractors])) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = choice;
        button.addEventListener('click', () => check(choice, button));
        options.append(button);
      }
    }
    updateProgress();
    show('challenge', 'block-title');
  }

  function normalise(value) {
    return value.trim().toLowerCase().replace(/[‘’]/g, "'").replace(/[‐‑–]/g, '-')
      .replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
  }

  function check(value, button) {
    const state = progress[active];
    if (state.solved || !value.trim()) return;
    const [, , correct, , explanation, , topic, alternatives = []] = lessonBlocks[active].questions[state.done];
    const isCorrect = [correct, ...alternatives].some((option) => normalise(option) === normalise(value));
    feedback.dataset.correct = isCorrect;
    feedback.textContent = `${isCorrect ? 'Correct!' : 'Try again.'} ${explanation}`;
    if (!isCorrect) {
      state.missed = true;
      state.mistakes.add(topic || correct);
      reveal.hidden = false;
      if (button) button.classList.add('incorrect');
      else answer.select();
      return;
    }
    if (!state.missed) state.first++;
    state.correct++;
    finishQuestion(button);
  }

  function finishQuestion(button) {
    const state = progress[active];
    state.done++;
    state.solved = true;
    updateProgress();
    if (progress.reduce((sum, block) => sum + block.done, 0) === total) {
      completedAt = new Date().toISOString();
    }
    if (button) button.classList.add('correct');
    for (const choice of options.children) choice.disabled = true;
    answer.disabled = true;
    byId('answer-form').querySelector('button').disabled = true;
    reveal.hidden = true;
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  reveal.addEventListener('click', () => {
    const state = progress[active];
    if (state.solved || !state.missed) return;
    const [, , correct, , explanation] = lessonBlocks[active].questions[state.done];
    feedback.dataset.correct = 'revealed';
    feedback.textContent = `Answer: ${correct}. ${explanation}`;
    const correctChoice = [...options.children].find((choice) => choice.textContent === correct);
    finishQuestion(correctChoice);
  });

  byId('answer-form').addEventListener('submit', (event) => {
    event.preventDefault();
    check(answer.value);
  });

  function clearQuestion(state) {
    state.missed = false;
    state.solved = false;
  }

  next.addEventListener('click', () => {
    const state = progress[active];
    if (!state.solved) return;
    clearQuestion(state);
    if (state.done === lessonBlocks[active].questions.length) showResults();
    else renderQuestion();
  });

  function scores() {
    const done = progress.reduce((sum, block) => sum + block.done, 0);
    const first = progress.reduce((sum, block) => sum + block.first, 0);
    const mistakes = [...new Set(progress.flatMap((block) => [...block.mistakes]))];
    const correct = progress.reduce((sum, block) => sum + block.correct, 0);
    return { done, correct, first, mistakes, percent: done ? Math.round(1000 * first / done) / 10 : 0 };
  }

  function showResults() {
    const { done, correct, first, mistakes, percent } = scores();
    const rows = lessonBlocks.map(({ name, questions }, index) => [
      name, `${progress[index].correct} / ${questions.length} correct · ${progress[index].first} first try`
    ]);
    rows.push(['Total correct', `${correct} / ${total}`], ['First try', `${first} / ${done} · ${percent}%`]);
    const list = document.createElement('dl');
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const score = document.createElement('dd');
      term.textContent = label;
      score.textContent = value;
      row.append(term, score);
      list.append(row);
    }
    byId('scores').replaceChildren(list);
    byId('mistakes').textContent = mistakes.length ? `Review: ${mistakes.join('; ')}` : 'No mistakes so far.';
    send.disabled = !completedAt || ['pending', 'sent', 'uncertain'].includes(submission);
    byId('more').hidden = Boolean(completedAt);
    submissionStatus.textContent = completedAt ? '' : 'Закончи все три блока, чтобы отправить результат.';
    show('results', 'results-title');
  }

  again.addEventListener('click', () => {
    if (submission === 'pending') return;
    reset();
    showHome();
  });

  send.addEventListener('click', async () => {
    if (send.disabled || !completedAt) return;
    const { correct, first, mistakes, percent } = scores();
    const report = [
      'Get Involved A2 · NO UNIFORM DAY — What’s Your Style?',
      `Выполнено (UTC): ${completedAt}`,
      ...lessonBlocks.map(({ name, questions }, index) =>
        `${name}: ${progress[index].correct}/${questions.length} (с первой попытки: ${progress[index].first})`),
      `Всего: ${correct}/${total} · С первой попытки: ${first}/${total} (${percent}%)`,
      `Темы и слова для повторения: ${mistakes.join('; ') || 'Ошибок нет'}`
    ].join('\n');

    // The existing Give Me Five 3 endpoint forwards the lesson label to Oksi.
    const url = new URL('https://functions.yandexcloud.net/d4e6a8hb8dpme19oj6i2');
    url.search = new URLSearchParams({ a: 'home-done', l: report, n: student.value.trim() });
    submission = 'pending';
    send.disabled = true;
    again.disabled = true;
    submissionStatus.textContent = 'Отправляем результат…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store', referrerPolicy: 'no-referrer' });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Result not confirmed');
      submission = 'sent';
      submissionStatus.textContent = 'Результат принят. Спасибо!';
    } catch {
      submission = 'uncertain';
      submissionStatus.textContent = 'Сервер не подтвердил отправку. Уточни у преподавателя, дошёл ли результат.';
    } finally {
      clearTimeout(timeout);
      again.disabled = false;
    }
  });

  byId('copy').addEventListener('click', async () => {
    const details = byId('share-details');
    const input = details.querySelector('input');
    const status = details.parentElement.querySelector('[role="status"]');
    details.hidden = false;
    try {
      await navigator.clipboard.writeText(input.value);
      status.textContent = 'Link copied.';
    } catch {
      input.focus();
      input.select();
      status.textContent = 'Copy the selected link.';
    }
  });

  reset();
  showHome();
})();
