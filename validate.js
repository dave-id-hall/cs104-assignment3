/**
 * validate.js
 * Contact Form Validation — Contact Page
 *
 * Provides real-time (on-blur) and submit-time validation.
 * All error messages are injected/removed via the DOM so the
 * page never reloads. Focus management ensures screen readers
 * announce errors correctly.
 *
 * DOM Methods used:
 *   document.getElementById, document.querySelector,
 *   document.querySelectorAll,
 *   element.addEventListener, element.setAttribute,
 *   element.classList.add/remove, element.textContent,
 *   document.createElement, element.insertAdjacentElement,
 *   element.parentNode, element.focus
 */

(function () {
  'use strict';

  /* ── 1. VALIDATORS ───────────────────────────────────────── */

  /**
   * Each validator returns null (valid) or an error string.
   * They are pure functions — no side effects.
   */
  var VALIDATORS = {
    'first-name': function (val) {
      if (!val.trim()) return 'Please enter your first name.';
      if (val.trim().length < 2) return 'First name must be at least 2 characters.';
      return null;
    },
    'last-name': function (val) {
      if (!val.trim()) return 'Please enter your last name.';
      if (val.trim().length < 2) return 'Last name must be at least 2 characters.';
      return null;
    },
    'email': function (val) {
      if (!val.trim()) return 'Please enter your email address.';
      // Basic RFC-ish email pattern
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
        return 'Please enter a valid email (e.g. you@example.com).';
      }
      return null;
    },
    'phone': function (val) {
      if (!val.trim()) return null; // optional field
      // Allow digits, spaces, hyphens, parentheses, +
      if (!/^[\d\s\-\+\(\)]{7,15}$/.test(val.trim())) {
        return 'Please enter a valid phone number (digits, spaces, hyphens, parentheses).';
      }
      return null;
    },
    'subject': function (val) {
      if (!val) return 'Please select a reason for contact.';
      return null;
    },
    'message': function (val) {
      if (!val.trim()) return 'Please write a message.';
      if (val.trim().length < 20) return 'Your message should be at least 20 characters.';
      return null;
    },
  };

  /* ── 2. DOM HELPERS ──────────────────────────────────────── */

  /**
   * Shows an error message below a field.
   * Creates a <span> if it doesn't already exist,
   * or updates the existing one (avoids duplicate nodes).
   *
   * @param {HTMLElement} field  - the input/select/textarea
   * @param {string}      msg    - error message text
   */
  function showError(field, msg) {
    field.classList.add('form-input--error');
    field.setAttribute('aria-invalid', 'true');

    var errorId  = field.id + '-error';
    var existing = document.getElementById(errorId);

    if (existing) {
      // Update existing node (DOM manipulation — textContent)
      existing.textContent = msg;
    } else {
      // Create and inject error node (DOM manipulation — createElement / insertAdjacentElement)
      var errEl = document.createElement('span');
      errEl.id        = errorId;
      errEl.className = 'form-error-msg';
      errEl.setAttribute('role', 'alert');
      errEl.setAttribute('aria-live', 'assertive');
      errEl.textContent = msg;
      field.insertAdjacentElement('afterend', errEl);
    }

    // Link the field to its error for screen readers
    field.setAttribute('aria-describedby', errorId);
  }

  /**
   * Clears the error state for a field.
   * Removes the error <span> from the DOM and resets ARIA attributes.
   *
   * @param {HTMLElement} field
   */
  function clearError(field) {
    field.classList.remove('form-input--error');
    field.classList.add('form-input--valid');
    field.setAttribute('aria-invalid', 'false');

    var errorId = field.id + '-error';
    var existing = document.getElementById(errorId);
    if (existing) {
      existing.parentNode.removeChild(existing); // DOM removal
    }

    field.removeAttribute('aria-describedby');
  }

  /**
   * Validates a single field and updates its visual state.
   * @param {HTMLElement} field
   * @returns {boolean} true if valid
   */
  function validateField(field) {
    var validator = VALIDATORS[field.id];
    if (!validator) return true; // no rule = always valid

    var error = validator(field.value);
    if (error) {
      showError(field, error);
      return false;
    }
    clearError(field);
    return true;
  }

  /* ── 3. CHARACTER COUNTER ────────────────────────────────── */

  /**
   * Adds a live character counter beneath the message textarea.
   * Demonstrates DOM content updates without page reload.
   */
  function initCharCounter() {
    var textarea = document.getElementById('message');
    if (!textarea) return;

    var counter = document.createElement('p');
    counter.className   = 'form-char-counter';
    counter.id          = 'message-counter';
    counter.setAttribute('aria-live', 'polite');
    counter.textContent = '0 characters (minimum 20)';
    textarea.insertAdjacentElement('afterend', counter);

    textarea.addEventListener('input', function () {
      var len = textarea.value.length;
      // DOM content update
      counter.textContent = len + ' character' + (len !== 1 ? 's' : '') + (len < 20 ? ' (minimum 20)' : ' ✓');
      counter.className = 'form-char-counter' + (len >= 20 ? ' form-char-counter--ok' : '');
    });
  }

  /* ── 4. REAL-TIME (BLUR) VALIDATION ─────────────────────── */

  function initBlurValidation(fields) {
    fields.forEach(function (field) {
      // Validate when user leaves the field
      field.addEventListener('blur', function () {
        validateField(field);
      });

      // Clear error as user types (after first blur)
      field.addEventListener('input', function () {
        if (field.classList.contains('form-input--error')) {
          validateField(field);
        }
      });
    });
  }

  /* ── 5. SUBMIT HANDLER ───────────────────────────────────── */

  function initFormSubmit(form, fields) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate all fields and collect results
      var allValid = fields.every(function (field) {
        return validateField(field);
      });

      if (!allValid) {
        // Focus the first invalid field (accessibility best practice)
        var firstInvalid = fields.find(function (f) {
          return f.classList.contains('form-input--error');
        });
        if (firstInvalid) firstInvalid.focus();

        // Show summary error at top of form (DOM manipulation)
        showFormSummaryError(form);
        return;
      }

      clearFormSummaryError(form);
      simulateSubmit(form);
    });
  }

  /* ── 6. FORM-LEVEL ERROR SUMMARY ─────────────────────────── */

  function showFormSummaryError(form) {
    var summaryId = 'form-summary-error';
    var existing  = document.getElementById(summaryId);
    if (existing) return; // already shown

    var summary = document.createElement('div');
    summary.id        = summaryId;
    summary.className = 'form-summary-error';
    summary.setAttribute('role', 'alert');
    summary.setAttribute('aria-live', 'assertive');
    summary.textContent = '⚠️ Please fix the errors below before sending your message.';

    // Inject at the very top of the form (DOM manipulation)
    form.insertBefore(summary, form.firstChild);
    summary.focus();
  }

  function clearFormSummaryError(form) {
    var existing = document.getElementById('form-summary-error');
    if (existing) existing.parentNode.removeChild(existing);
  }

  /* ── 7. SIMULATED SUBMISSION ─────────────────────────────── */

  /**
   * Simulates a network request, then swaps the form for a
   * success message using DOM manipulation — no page reload.
   */
  function simulateSubmit(form) {
    var btn = form.querySelector('[type="submit"]');
    if (btn) {
      btn.textContent = 'Sending…';
      btn.disabled    = true;
    }

    // Simulate async delay (e.g. fetch to a backend)
    setTimeout(function () {
      // Remove form from DOM
      var wrap = document.getElementById('contact-form-wrap');
      if (!wrap) return;

      // Build success panel via DOM creation
      var success = document.createElement('div');
      success.className = 'form-success-panel';
      success.setAttribute('role', 'status');
      success.setAttribute('aria-live', 'polite');
      success.setAttribute('tabindex', '-1');

      var icon = document.createElement('span');
      icon.className    = 'form-success-panel__icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent  = '✅';

      var heading = document.createElement('h2');
      heading.className = 'form-success-panel__heading';
      heading.textContent = 'Message Sent!';

      var msg = document.createElement('p');
      msg.className   = 'form-success-panel__msg';
      msg.textContent = 'Thanks for reaching out. We will reply to you within one business day.';

      var back = document.createElement('a');
      back.href      = 'index.html';
      back.className = 'btn btn--primary';
      back.textContent = '← Back to Home';

      success.appendChild(icon);
      success.appendChild(heading);
      success.appendChild(msg);
      success.appendChild(back);

      // Replace form with success panel (DOM replacement)
      wrap.innerHTML = '';
      wrap.appendChild(success);
      success.focus();
    }, 900);
  }

  /* ── 8. INIT ─────────────────────────────────────────────── */

  function init() {
    var form = document.getElementById('contact-form');
    if (!form) return; // not on contact page

    var fieldIds = ['first-name', 'last-name', 'email', 'phone', 'subject', 'message'];
    var fields   = fieldIds.map(function (id) { return document.getElementById(id); })
                           .filter(Boolean);

    initCharCounter();
    initBlurValidation(fields);
    initFormSubmit(form, fields);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
