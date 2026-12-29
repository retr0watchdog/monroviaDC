// Document library: filter the PDF lists as the visitor types.
(function () {
  'use strict';

  const input = document.getElementById('document-search');
  const clearButton = document.getElementById('clear-search');
  const results = document.getElementById('search-results');
  const container = document.getElementById('document-sections');
  if (!input || !clearButton || !results || !container) return;

  // Only sections that list documents are filtered, so "Need a Document?" stays visible.
  const sections = Array.from(container.querySelectorAll('section'))
    .filter((section) => section.querySelector('li'))
    .map((section) => {
      const title = section.querySelector('h3').textContent;
      const documents = Array.from(section.querySelectorAll('li')).map((element) => ({
        element,
        text: `${element.textContent} ${title}`.toLowerCase()
      }));
      return { section, documents };
    });

  function search() {
    const term = input.value.toLowerCase().trim();
    let count = 0;

    sections.forEach(({ section, documents }) => {
      let visible = 0;
      documents.forEach(({ element, text }) => {
        const match = text.includes(term);
        element.hidden = !match;
        if (match) visible += 1;
      });
      section.hidden = visible === 0;
      count += visible;
    });

    clearButton.classList.toggle('visible', input.value.length > 0);
    if (!term) {
      results.textContent = '';
      results.className = 'search-results';
    } else if (count === 0) {
      results.textContent = `No documents found for "${term}"`;
      results.className = 'search-results no-results';
    } else {
      results.textContent = `Found ${count} ${count === 1 ? 'document' : 'documents'} matching "${term}"`;
      results.className = 'search-results has-results';
    }
  }

  function clear() {
    input.value = '';
    search();
    input.focus();
  }

  input.addEventListener('input', search);
  input.addEventListener('keydown', (event) => { if (event.key === 'Escape') clear(); });
  clearButton.addEventListener('click', clear);
})();
