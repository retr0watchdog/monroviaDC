// Shared behaviour for every page: mobile menu and Formspree forms.
(function () {
  'use strict';

  function initMenu() {
    const menu = document.getElementById('menu');
    const toggle = document.querySelector('.menu-toggle');
    if (!menu || !toggle) return;

    const desktop = window.matchMedia('(min-width: 1025px)');
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    function setOpen(open) {
      menu.classList.toggle('active', open);
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => setOpen(!isOpen()));

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', (event) => {
      if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    desktop.addEventListener('change', () => setOpen(false));
  }

  // Sends a form to its own action URL. Rejects unless Formspree accepts it.
  async function submitForm(form) {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(`Form submission failed (${response.status})`);
  }

  function showMessage(element, text, type) {
    if (!element) return;
    element.textContent = text;
    element.className = type ? `form-message ${type}` : 'form-message';
  }

  function initAjaxForm(form, { message, pending, success, successButton, failure }) {
    if (!form) return;
    const button = form.querySelector('button[type="submit"]');
    const label = button.textContent;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      button.disabled = true;
      button.textContent = pending;
      showMessage(message, '');
      let nextLabel = label;
      try {
        await submitForm(form);
        form.reset();
        nextLabel = successButton || label;
        showMessage(message, success, 'success');
      } catch (error) {
        console.error(error);
        showMessage(message, failure, 'error');
      }
      button.disabled = false;
      button.textContent = nextLabel;
      if (nextLabel !== label) setTimeout(() => { button.textContent = label; }, 3000);
    });
  }

  // Used by order.js.
  window.PMC = { submitForm, showMessage };

  initMenu();

  initAjaxForm(document.getElementById('newsletter-form'), {
    message: document.getElementById('newsletter-message'),
    pending: 'Subscribing...',
    success: "Thank you for subscribing! We'll keep you updated.",
    failure: 'Error — try again'
  });

  initAjaxForm(document.getElementById('contact-form'), {
    message: document.getElementById('contact-status'),
    pending: 'Sending...',
    success: 'Message Sent!',
    successButton: 'Message Sent!',
    failure: 'Error — try again'
  });
})();
