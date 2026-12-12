function getShareUrl(button) {
  if (button.dataset.shareUrl) return new URL(button.dataset.shareUrl, location.href).href;
  const page = new URL('./', location.href);
  const variant = new URLSearchParams(location.search).get('variant');
  if (page.pathname.endsWith('/variants/') && variant) {
    page.searchParams.set('variant', variant);
  }
  return page.href;
}

document.querySelectorAll('#share-link, [data-share-url]').forEach(button => {
  const shareLinkStatus = button.parentElement.querySelector('[data-share-status]') ||
    document.querySelector('#share-status');
  button.addEventListener('click', async () => {
    const url = getShareUrl(button);
    const title = button.closest('article')?.querySelector('strong')?.textContent || document.title;
    shareLinkStatus.replaceChildren();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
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
});
