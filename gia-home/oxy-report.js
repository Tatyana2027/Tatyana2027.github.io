function rememberAnswer(key, index, prompt, answer, right) {
  const log = saved.report ||= {};
  const id = key + ':' + index;
  const entry = log[id] ||= { prompt: prompt.slice(0, 100), mistakes: [], right: false };
  if (!right && entry.mistakes.length < 2) entry.mistakes.push(String(answer).slice(0, 80));
  if (right) entry.right = true;
  persist();
}

function reportForm(reportId, title, keys) {
  const form = el('form','','sheet');
  const label = el('label','Имя и фамилия');
  const input = el('input');
  input.id = 'oxy-student-name';
  label.htmlFor = input.id;
  input.autocomplete = 'name';
  input.required = true;
  input.maxLength = 100;
  try { input.value = JSON.parse(localStorage.getItem('home:name')) || ''; } catch {}
  const send = el('button','Отправить результат в Oxy','primary');
  send.type = 'submit';
  const feedback = status();
  form.append(label,input,send,feedback);
  form.addEventListener('submit',async event => {
    event.preventDefault();
    const name = input.value.trim();
    if (name.length < 2) {
      feedback.textContent = 'Напиши имя и фамилию.';
      input.focus();
      return;
    }
    if (!keys.length || keys.some(key => !done.has(key))) {
      feedback.textContent = 'Сначала закончи задания с проверкой.';
      return;
    }
    send.disabled = true;
    feedback.textContent = 'Отправляю…';
    const entries = Object.values(saved.report || {});
    const first = entries.filter(entry => entry.right && !entry.mistakes.length).length;
    const corrected = entries.filter(entry => entry.right && entry.mistakes.length).length;
    const completed = keys.filter(key => done.has(key)).length;
    const details = [
      title + ' · выполнено ' + completed + ' из ' + keys.length + '.',
      entries.length ? 'По сохранённым ответам: верно сразу — ' + first +
        ', исправлено после ошибки — ' + corrected + '.' : '',
      ...entries.filter(entry => entry.mistakes.length).map(entry =>
        entry.prompt + ' · ✗ ' + entry.mistakes.join(' / ') +
        (entry.right ? ' · исправлено' : ''))
    ].filter(Boolean).join('\n').slice(0, 1450);
    const query = new URLSearchParams({
      a:'home-done', l:reportId, n:name,
      s:completed, m:keys.length, f:completed,
      d:keys.map(key=>Number(done.has(key))).join(''), e:details
    });
    try {
      const response = await fetch('https://functions.yandexcloud.net/d4e6a8hb8dpme19oj6i2?' + query, {
        cache:'no-store', signal:AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!response.ok || !result?.ok) throw new Error('Report rejected');
      try { localStorage.setItem('home:name',JSON.stringify(name)); } catch {}
      feedback.textContent = result.queued ? 'Результат принят и поставлен в очередь Oxy.' : 'Результат отправлен в Oxy.';
    } catch {
      feedback.textContent = 'Не удалось подтвердить отправку. Попробуй ещё раз.';
      send.disabled = false;
    }
  });
  return form;
}

