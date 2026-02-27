/**
 * nav.js
 * Shared across all pages.
 *
 * Handles:
 *  1. Hamburger / mobile nav toggle
 *  2. FAQ accordion (services page)
 *  3. Scroll-based header shadow
 *
 * All changes are made via the DOM (classList, setAttribute,
 * style) so the page never reloads for any interaction.
 */

(function () {
  'use strict';

  /* ── 1. HAMBURGER NAV ────────────────────────────────────── */

  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.querySelector('.nav-drawer');

  if (toggle && drawer) {

    function openDrawer() {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
      drawer.setAttribute('aria-hidden', 'false');
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      drawer.setAttribute('aria-hidden', 'true');
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeDrawer() : openDrawer();
    });

    // Close when a link in the drawer is clicked
    drawer.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    // Close on Escape key — return focus to toggle
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  /* ── 2. FAQ ACCORDION ────────────────────────────────────── */

  /**
   * The FAQ accordion uses the DOM to show/hide answers
   * without a page reload. It also maintains ARIA state
   * (aria-expanded) for screen reader compatibility.
   *
   * Only one answer is open at a time (exclusive accordion).
   */

  var faqItems = document.querySelectorAll('.faq-item');

  if (faqItems.length > 0) {

    faqItems.forEach(function (item) {
      var btn    = item.querySelector('.faq-question');
      var answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;

      // Initial ARIA state
      btn.setAttribute('aria-expanded', 'false');

      btn.addEventListener('click', function () {
        var currentlyOpen = btn.getAttribute('aria-expanded') === 'true';

        // Close all items (DOM classList manipulation)
        faqItems.forEach(function (other) {
          var otherBtn = other.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          other.classList.remove('open');
        });

        // Toggle the clicked item
        if (!currentlyOpen) {
          btn.setAttribute('aria-expanded', 'true');
          item.classList.add('open');
        }
      });
    });
  }

  /* ── 3. HEADER SCROLL SHADOW ─────────────────────────────── */

  /**
   * Adds a visible bottom shadow to the header once the user
   * has scrolled past 20 px — a small DOM style change
   * to improve visual hierarchy.
   */

  var header = document.querySelector('.site-header');

  if (header) {
    function updateHeaderShadow() {
      if (window.scrollY > 20) {
        // DOM style manipulation
        header.style.boxShadow = '0 4px 24px rgba(0,0,0,0.35)';
      } else {
        header.style.boxShadow = '';
      }
    }

    window.addEventListener('scroll', updateHeaderShadow, { passive: true });
    updateHeaderShadow(); // run once on load
  }

})();
