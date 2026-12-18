for (const shareLinks of document.querySelectorAll('.share-links')) {
  const shareButton = shareLinks.querySelector('button');
  const linkDetails = shareLinks.querySelector('.share-details');
  const linkInput = shareLinks.querySelector('input');
  const shareStatus = shareLinks.querySelector('[role="status"]');

  shareButton.addEventListener('click', async () => {
    const url = linkInput.value;
    linkDetails.hidden = false;
    shareStatus.textContent = '';

    if (navigator.share) {
      try {
        await navigator.share({ title: shareLinks.dataset.shareTitle || document.title, url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        shareStatus.textContent = 'Ссылка скопирована.';
        return;
      } catch {
        // The visible field also works when clipboard access is blocked.
      }
    }

    linkInput.focus();
    linkInput.select();
    shareStatus.textContent = 'Скопируй выделенную ссылку.';
  });

  linkInput.addEventListener('focus', () => linkInput.select());
}
