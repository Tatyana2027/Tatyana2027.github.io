const grammarUnits = document.querySelector('#grammar-units');

course.units.forEach((unit, index) => {
  const section = document.createElement('details');
  const summary = document.createElement('summary');
  const unitNumber = index + 1;
  summary.textContent = 'Unit ' + unitNumber + ' · ' + unit.title;
  section.append(summary);

  unit.grammar.forEach((topic, topicIndex) => {
    const article = document.createElement('article');
    article.className = 'sheet';
    const title = document.createElement('h3');
    title.lang = 'en';
    title.textContent = topic.title;
    const rule = document.createElement('p');
    rule.textContent = topic.rule;
    const practice = document.createElement('a');
    practice.className = 'practice-link';
    practice.href = '../?lesson=u' + unitNumber + '-l' + [3, 5][topicIndex];
    practice.textContent = 'Открыть задания →';
    practice.setAttribute('aria-label', 'Открыть задания: ' + topic.title);
    article.append(title, rule, practice);
    section.append(article);
  });

  grammarUnits.append(section);
});

const shareButton = document.querySelector('#share-unit-4');
const shareStatus = document.querySelector('#share-status');
const practiceLink = document.querySelector('#unit-4-practice');

shareButton.hidden = false;
shareButton.addEventListener('click', async () => {
  const url = practiceLink.href;
  shareStatus.replaceChildren();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Get Involved! B1 · Unit 4 · Invention', url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    shareStatus.textContent = 'Ссылка скопирована.';
  } catch {
    const field = document.createElement('input');
    field.value = url;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Ссылка на подготовку к тесту');
    shareStatus.append(field);
    field.focus();
    field.select();
  }
});
