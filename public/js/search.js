(function () {
  const input     = document.getElementById('search-input');
  const clearBtn  = document.getElementById('search-clear');
  const grid      = document.getElementById('video-grid');
  const noResults = document.getElementById('no-results');
  const countEl   = document.getElementById('video-count');

  if (!input || !grid) return;

  let debounceTimer = null;

  function cardText(card) {
    return [
      card.dataset.title || '',
      card.dataset.tags  || '',
      card.getAttribute('title') || '',
      card.textContent || ''
    ].join(' ').toLowerCase();
  }

  function applyFilter() {
    const q = input.value.trim().toLowerCase();
    clearBtn.classList.toggle('hidden', q.length === 0);

    const cards = Array.from(grid.children);
    if (cards.length === 0) return;

    let visible = 0;
    cards.forEach((card) => {
      const match = !q || cardText(card).includes(q);
      card.classList.toggle('hidden', !match);
      if (match) visible++;
    });

    const searching = q.length > 0;
    const none = searching && visible === 0;

    noResults.classList.toggle('hidden', !none);
    grid.classList.toggle('hidden', none);
    if (!searching) grid.classList.remove('hidden');

    if (countEl) {
      countEl.textContent = searching
        ? `${visible} of ${cards.length} video${cards.length === 1 ? '' : 's'}`
        : `${cards.length} video${cards.length === 1 ? '' : 's'}`;
    }
  }

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applyFilter, 150);
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    applyFilter();
    input.focus();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      input.value = '';
      applyFilter();
    }
  });

  // Re-apply filter when grid gets new children
  const observer = new MutationObserver(() => {
    if (input.value.trim()) applyFilter();
  });
  observer.observe(grid, { childList: true });

  // "/" focuses search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input &&
        !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      input.focus();
    }
  });
})();