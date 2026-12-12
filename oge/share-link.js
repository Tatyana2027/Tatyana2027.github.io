const shareLinkButton = document.querySelector('#share-link');
const shareLinkStatus = document.querySelector('#share-status');

shareLinkButton.addEventListener('click', async () => {
  const page = new URL('./', location.href);
  const variant = new URLSearchParams(location.search).get('variant');
  if (page.pathname.endsWith('/variants/') && variant) {
    page.searchParams.set('variant', variant);
  }
  const url = page.href;
  shareLinkStatus.replaceChildren();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    shareLinkStatus.textContent = 'Ссылка скопирована.';
  } catch {
    const field = document.createElement('input');
    field.value = url;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Ссылка на задание');
    shareLinkStatus.append(field);
    field.focus();
    field.select();
  }
});
