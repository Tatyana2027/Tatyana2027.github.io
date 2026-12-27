(() => {
  'use strict';

  const data = window.OGE_CHRISTMAS;
  const find = id => document.getElementById(id);
  if (!Array.isArray(data?.blocks) || !data.blocks.length) {
    find('load-error').hidden = false;
    return;
  }

  const blocks = data.blocks;
  const storageKey = 'oxford-game-lab-oge-christmas-practice-v1';
  const screens = ['home', 'practice', 'results'];
  let saved = {};
  let activeBlock;
  let currentIndex = 0;
  let selectedAudio;

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) saved = stored;
  } catch {
    // The lesson also runs in browsers that limit storage for local files.
  }

  function element(tag, text, className) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function button(text, className, action) {
    const item = element('button', text, className);
    item.type = 'button';
    item.addEventListener('click', action);
    return item;
  }

  function stateFor(block) {
    let state = saved[block.id];
    if (!Array.isArray(state) || state.length !== block.questions.length) {
      state = block.questions.map(() => ({ attempts: 0, outcome: null }));
      saved[block.id] = state;
    }
    return state;
  }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); }
    catch { /* Progress remains available for the current page. */ }
  }

  function stopAudio() {
    selectedAudio?.pause();
    selectedAudio = null;
    if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) {
      window.speechSynthesis.cancel();
    }
  }

  function show(screen, focusId) {
    for (const id of screens) find(id).hidden = id !== screen;
    window.scrollTo(0, 0);
    find(focusId).focus({ preventScroll: true });
  }

  function renderHome(moveFocus) {
    stopAudio();
    const list = find('block-list');
    const icons = { listening: '♪', reading: '¶', grammar: 'Aa', 'word-formation': '✦', wordFormation: '✦' };
    let completed = 0;
    list.replaceChildren();
    for (const block of blocks) {
      const state = stateFor(block);
      const count = state.filter(item => item.outcome).length;
      const finished = count === block.questions.length;
      if (finished) completed += 1;
      const card = button(undefined, 'block', () => openBlock(block));
      const icon = element('span', icons[block.id] || '❋', 'block-icon');
      icon.setAttribute('aria-hidden', 'true');
      card.append(icon, element('span', block.title, 'block-title'));
      if (block.subtitle) card.append(element('span', block.subtitle, 'block-subtitle'));
      const status = finished ? 'Completed · Results →' : count ? `${count}/${state.length} resolved · Resume →` : `${state.length} questions · Start →`;
      card.append(element('span', status, 'block-meta'));
      list.append(card);
    }
    find('overall-progress').textContent = `${completed} of ${blocks.length} blocks complete`;
    if (moveFocus) show('home', 'home-title');
  }

  function addAudioResource(container, item) {
    const resource = element('section', undefined, 'resource audio-resource');
    resource.append(element('h2', item.title || 'Listen'));
    const transcript = element('details');
    transcript.append(element('summary', 'Transcript'), element('p', item.text, 'transcript'));
    const audioActions = element('div', undefined, 'audio-actions');
    if (item.src) {
      const audio = element('audio');
      audio.src = item.src;
      audio.controls = true;
      audio.preload = 'none';
      audio.addEventListener('play', () => {
        if (selectedAudio !== audio) stopAudio();
        selectedAudio = audio;
      });
      audio.addEventListener('error', () => {
        audio.hidden = true;
        audioActions.hidden = false;
      });
      audioActions.hidden = true;
      resource.append(audio);
    }
    if (window.speechSynthesis && window.SpeechSynthesisUtterance && item.text) {
      const play = button('Play recording', 'secondary', () => {
        stopAudio();
        const speech = new SpeechSynthesisUtterance(item.text);
        speech.lang = 'en-GB';
        speech.rate = .86;
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(voice => voice.lang === 'en-GB' && voice.localService);
        if (voice) speech.voice = voice;
        speech.onerror = event => {
          if (event.error !== 'interrupted' && event.error !== 'canceled') transcript.open = true;
        };
        window.speechSynthesis.speak(speech);
      });
      const stop = button('Stop', 'secondary', stopAudio);
      audioActions.append(play, stop);
    } else {
      audioActions.append(element('p', 'Playback is unavailable in this browser. Use the transcript to read the recording aloud.'));
    }
    resource.append(audioActions, transcript);
    container.append(resource);
  }

  function renderResources() {
    const container = find('resources');
    container.replaceChildren();
    (activeBlock.audio || []).forEach(item => addAudioResource(container, item));
    for (const [index, passage] of (activeBlock.passages || []).entries()) {
      const details = element('details', undefined, 'resource');
      details.dataset.passage = index;
      details.open = index === 0;
      details.append(element('summary', passage.title || `Text ${index + 1}`), element('p', passage.text, 'passage'));
      container.append(details);
    }
    container.hidden = !container.childElementCount;
  }

  function openBlock(block) {
    stopAudio();
    activeBlock = block;
    currentIndex = stateFor(block).findIndex(item => !item.outcome);
    if (currentIndex < 0) {
      renderResults();
      return;
    }
    find('practice-title').textContent = block.title;
    find('practice-instruction').hidden = !block.instruction;
    find('practice-instruction').textContent = block.instruction || '';
    renderResources();
    renderQuestion();
    show('practice', 'practice-title');
  }

  function renderQuestion() {
    const question = activeBlock.questions[currentIndex];
    const state = stateFor(activeBlock)[currentIndex];
    const options = find('options');
    const hasOptions = Array.isArray(question.options) && question.options.length > 0;
    const progress = find('block-progress');
    progress.max = activeBlock.questions.length;
    progress.value = stateFor(activeBlock).filter(item => item.outcome).length;
    find('question-counter').textContent = `Question ${currentIndex + 1} of ${activeBlock.questions.length}`;
    find('prompt').textContent = question.prompt;
    if (Number.isInteger(question.passage)) {
      const passage = find('resources').querySelector(`[data-passage="${question.passage}"]`);
      if (passage) passage.open = true;
    }
    find('answer-form').hidden = hasOptions;
    find('answer-input').value = '';
    find('answer-input').disabled = false;
    find('check-answer').disabled = false;
    find('feedback').hidden = true;
    find('next-question').hidden = true;
    find('next-question').textContent = currentIndex === activeBlock.questions.length - 1 ? 'View results' : 'Next question';
    find('reveal-answer').hidden = state.attempts === 0;
    options.replaceChildren();
    if (hasOptions) {
      question.options.forEach((value, index) => {
        options.append(button(value, '', () => attemptAnswer(index)));
      });
    }
  }

  function normalize(value) {
    return String(value).trim().toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
  }

  function solution(question) {
    return question.options ? question.options[question.answer] : question.answers[0];
  }

  function feedback(message, status) {
    const label = find('feedback');
    label.className = status ? `feedback ${status}` : 'feedback';
    label.textContent = message;
    label.hidden = false;
  }

  function finishQuestion(outcome, question, state) {
    state.outcome = outcome;
    persist();
    find('block-progress').value = stateFor(activeBlock).filter(item => item.outcome).length;
    find('answer-input').disabled = true;
    find('check-answer').disabled = true;
    find('reveal-answer').hidden = true;
    const options = Array.from(find('options').children);
    options.forEach(option => { option.disabled = true; });
    if (options[question.answer]) options[question.answer].classList.add('correct');
    const headline = outcome === 'correct' ? 'Correct!' : `Answer: ${solution(question)}`;
    feedback([headline, question.explanation].filter(Boolean).join('\n'), outcome === 'correct' ? 'correct' : '');
    find('next-question').hidden = false;
    find('next-question').focus({ preventScroll: true });
  }

  function attemptAnswer(value) {
    const question = activeBlock.questions[currentIndex];
    const state = stateFor(activeBlock)[currentIndex];
    if (state.outcome || !String(value).trim()) return;
    state.attempts += 1;
    const correct = question.options ? value === question.answer : question.answers.some(answer => normalize(answer) === normalize(value));
    if (correct) {
      finishQuestion('correct', question, state);
      return;
    }
    persist();
    const chosen = find('options').children[value];
    if (chosen) chosen.classList.add('incorrect');
    feedback('Try again. You can also show the answer.', 'incorrect');
    find('reveal-answer').hidden = false;
  }

  function renderResults() {
    stopAudio();
    const state = stateFor(activeBlock);
    const correct = state.filter(item => item.outcome === 'correct').length;
    const first = state.filter(item => item.outcome === 'correct' && item.attempts === 1).length;
    const metrics = find('metrics');
    const review = find('review-list');
    find('results-title').textContent = `${activeBlock.title} results`;
    metrics.replaceChildren();
    review.replaceChildren();
    find('review').open = false;
    for (const [score, label] of [[`${correct}/${state.length}`, 'Correct'], [first, 'Correct on first try'], [state.length - correct, 'Answers revealed']]) {
      const metric = element('div', undefined, 'metric');
      metric.append(element('b', score), element('span', label));
      metrics.append(metric);
    }
    find('results-message').textContent = 'Review the answers or move on to another block.';
    for (const question of activeBlock.questions) {
      const item = element('li');
      item.append(element('p', question.prompt), element('strong', solution(question)));
      if (question.explanation) item.append(element('p', question.explanation));
      review.append(item);
    }
    show('results', 'results-title');
  }

  document.querySelectorAll('[data-home]').forEach(control => control.addEventListener('click', event => {
    event.preventDefault();
    renderHome(true);
  }));
  find('answer-form').addEventListener('submit', event => {
    event.preventDefault();
    attemptAnswer(find('answer-input').value);
  });
  find('reveal-answer').addEventListener('click', () => {
    const state = stateFor(activeBlock)[currentIndex];
    finishQuestion('revealed', activeBlock.questions[currentIndex], state);
  });
  find('next-question').addEventListener('click', () => {
    if (!stateFor(activeBlock)[currentIndex].outcome) return;
    currentIndex += 1;
    if (currentIndex === activeBlock.questions.length) renderResults();
    else {
      renderQuestion();
      find('prompt').focus();
    }
  });
  find('restart-block').addEventListener('click', () => {
    delete saved[activeBlock.id];
    persist();
    openBlock(activeBlock);
  });

  renderHome(false);
})();
