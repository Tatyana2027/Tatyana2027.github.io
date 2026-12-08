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
