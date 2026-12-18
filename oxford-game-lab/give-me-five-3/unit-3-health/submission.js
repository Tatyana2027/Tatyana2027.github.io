(() => {
  const form = document.getElementById('submission');
  const studentName = document.getElementById('student-name');
  const send = document.getElementById('send-result');
  const status = document.getElementById('submission-status');
  const again = document.getElementById('again');

  form.addEventListener('reset', () => {
    delete form.dataset.score;
    studentName.disabled = false;
    send.disabled = false;
    status.textContent = '';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = studentName.value.trim();
    const score = form.dataset.score;
    if (!name || !score || send.disabled) return;

    const url = new URL('https://functions.yandexcloud.net/d4e6a8hb8dpme19oj6i2');
    url.search = new URLSearchParams({
      a: 'home-done',
      l: `gmf3-Unit 3 Health · ${form.dataset.lesson} · с 1-й попытки ${score}`,
      n: name
    });

    send.disabled = true;
    studentName.disabled = true;
    again.disabled = true;
    status.textContent = 'Отправляем результат…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok || !(await response.json()).ok) throw new Error('Result submission failed');
      status.textContent = 'Результат принят. Спасибо!';
    } catch {
      status.textContent = 'Не удалось подтвердить отправку. Можно попробовать ещё раз.';
      send.disabled = false;
      studentName.disabled = false;
    } finally {
      clearTimeout(timeout);
      again.disabled = false;
    }
  });
})();
