(function () {
  const forms = Array.from(document.querySelectorAll('[data-contact-form="true"]'));

  if (!forms.length) {
    return;
  }

  function showStatus(form, message, isError) {
    const statusId = form.getAttribute('data-status-id');
    const status = document.getElementById(statusId);
    if (!status) {
      return;
    }

    status.classList.remove('hidden');
    status.textContent = message;
    status.className = `rounded-sm border px-4 py-3 text-sm ${isError ? 'border-red-300 bg-red-50 text-red-700' : 'border-green-300 bg-green-50 text-green-700'}`;
  }

  function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    for (const field of requiredFields) {
      const value = (field.value || '').trim();
      if (!value) {
        field.focus();
        showStatus(form, 'Please complete all required fields before submitting.', true);
        return false;
      }
    }

    const emailField = form.querySelector('input[type="email"]');
    if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
      emailField.focus();
      showStatus(form, 'Please enter a valid email address.', true);
      return false;
    }

    return true;
  }

  forms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!validateForm(form)) {
        return;
      }

      const submitButton = form.querySelector('button[type="submit"]');
      const originalButtonText = submitButton ? submitButton.textContent : '';
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting...';
      }

      const formData = new FormData(form);
      const body = new URLSearchParams(formData).toString();
      const submitPath = window.location.pathname || '/';

      fetch(submitPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      })
        .then((response) => {
          if (response.ok) {
            form.reset();
            showStatus(form, 'Thank you. Adam Huddleston and his team will contact you soon.', false);
            window.setTimeout(() => {
              window.location.href = '/thank-you.html';
            }, 500);
            return;
          }
          throw new Error('Submission failed');
        })
        .catch(() => {
          showStatus(form, 'Temporary network issue detected. Retrying with secure fallback...', true);

          if (!form.dataset.nativeFallbackAttempted) {
            form.dataset.nativeFallbackAttempted = '1';
            window.setTimeout(() => {
              // Bypass JS handlers and submit directly so Netlify still receives the form.
              HTMLFormElement.prototype.submit.call(form);
            }, 250);
            return;
          }

          showStatus(form, 'We could not send your request right now. Please email adam@huddlestonlaw.net directly or call 318 787 0910.', true);
        })
        .finally(() => {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText || 'Request Free Consultation';
          }
        });
    });
  });
})();
