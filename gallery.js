/**
 * gallery.js
 * Dynamic Image Gallery — Services Page
 *
 * Builds the gallery entirely via JavaScript / DOM manipulation.
 * No images are hard-coded in HTML; this script generates all
 * gallery elements, injects them into the page, and handles
 * filtering, lightbox, and keyboard navigation.
 *
 * DOM Methods used:
 *   document.getElementById, document.createElement,
 *   element.appendChild, element.setAttribute,
 *   element.classList.add/remove/toggle,
 *   element.addEventListener, element.innerHTML,
 *   element.textContent, element.style
 */

(function () {
  'use strict';

  /* ── 1. DATA ─────────────────────────────────────────────── */

  /**
   * Gallery items. Each object represents one artwork card.
   * In a real project these would come from a CMS / API.
   * The `color` property is used to render a vivid placeholder
   * block since we have no actual image files.
   */
  var GALLERY_ITEMS = [
    { id: 1, title: 'Neon Skyline Mural',    category: 'murals',    color: '#ff2d55', artist: 'Dez Morales',   desc: 'Six-storey building mural, Brooklyn. Montana Cans + Molotow chrome.' },
    { id: 2, title: 'Wild Style Letters',    category: 'lettering', color: '#ffe600', artist: 'Kay Reyes',     desc: 'Classic wild-style composition on wood panel. Ironlak palette.' },
    { id: 3, title: 'Abstract Color Study',  category: 'abstract',  color: '#00e5ff', artist: 'Toni Vega',    desc: 'Experimental layering using low-pressure valves and custom caps.' },
    { id: 4, title: 'Character Piece',       category: 'characters',color: '#39ff14', artist: 'Sam Obi',      desc: 'Original character design, 3-colour fade on concrete.' },
    { id: 5, title: 'Rooftop Tag Session',   category: 'lettering', color: '#ff9f0a', artist: 'Dez Morales',   desc: 'Quick throw-ups with OTR ink and Grog markers.' },
    { id: 6, title: 'Bloom — Stencil Work',  category: 'stencils',  color: '#bf5af2', artist: 'Toni Vega',    desc: 'Twelve-layer stencil portrait, Posca and spray finish.' },
    { id: 7, title: 'City Grid Geometric',   category: 'abstract',  color: '#ff6b35', artist: 'Kay Reyes',    desc: 'Geometric precision piece measuring 4 × 8 m on a retaining wall.' },
    { id: 8, title: 'Bubble Letters 101',    category: 'lettering', color: '#1db954', artist: 'Sam Obi',      desc: 'Beginner workshop showcase — bubble style fundamentals.' },
    { id: 9, title: 'Crew Wall — Eastside',  category: 'murals',    color: '#e91e63', artist: 'Full Crew',    desc: 'Collaborative crew wall, completed over one weekend.' },
  ];

  /* ── 2. HELPERS ──────────────────────────────────────────── */

  /**
   * Creates a DOM element with optional class names and attributes.
   * @param {string} tag   - HTML tag name
   * @param {string} [cls] - Space-separated class names
   * @param {Object} [attrs] - Key/value attribute pairs
   * @returns {HTMLElement}
   */
  function el(tag, cls, attrs) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, attrs[k]);
      });
    }
    return node;
  }

  /** Returns the unique category list derived from GALLERY_ITEMS. */
  function getCategories() {
    var seen = {};
    var cats = ['all'];
    GALLERY_ITEMS.forEach(function (item) {
      if (!seen[item.category]) {
        seen[item.category] = true;
        cats.push(item.category);
      }
    });
    return cats;
  }

  /** Capitalises the first letter of a string. */
  function capitalise(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /* ── 3. BUILD GALLERY ────────────────────────────────────── */

  /**
   * Renders gallery cards into the grid container.
   * @param {string} activeCategory - 'all' or a category key
   */
  function renderCards(activeCategory) {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    // Clear existing cards (DOM manipulation — innerHTML reset)
    grid.innerHTML = '';

    var filtered = activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter(function (item) { return item.category === activeCategory; });

    if (filtered.length === 0) {
      var empty = el('p', 'gallery-empty');
      empty.textContent = 'No items in this category yet. Check back soon!';
      grid.appendChild(empty);
      return;
    }

    filtered.forEach(function (item) {
      // Card wrapper
      var card = el('article', 'gallery-card', {
        'data-id': String(item.id),
        'data-category': item.category,
        'tabindex': '0',
        'role': 'button',
        'aria-label': 'View ' + item.title + ' by ' + item.artist,
      });

      // Colour placeholder (replaces <img> since we have no files)
      var thumb = el('div', 'gallery-thumb', {
        'aria-hidden': 'true',
        'role': 'img',
      });
      thumb.style.background = 'linear-gradient(135deg, ' + item.color + ' 0%, ' + item.color + '88 100%)';

      // Category badge (DOM text node)
      var badge = el('span', 'gallery-badge');
      badge.textContent = capitalise(item.category);
      thumb.appendChild(badge);

      // Icon overlay
      var icon = el('span', 'gallery-thumb__icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '🔍';
      thumb.appendChild(icon);

      // Card body
      var body = el('div', 'gallery-card__body');

      var title = el('h3', 'gallery-card__title');
      title.textContent = item.title;

      var artist = el('p', 'gallery-card__artist');
      artist.textContent = 'By ' + item.artist;

      body.appendChild(title);
      body.appendChild(artist);

      card.appendChild(thumb);
      card.appendChild(body);
      grid.appendChild(card);

      // Click → open lightbox
      card.addEventListener('click', function () { openLightbox(item); });

      // Keyboard: Enter / Space also opens lightbox (accessibility)
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(item);
        }
      });
    });

    // Update live count (DOM manipulation)
    var countEl = document.getElementById('gallery-count');
    if (countEl) {
      countEl.textContent = filtered.length + ' piece' + (filtered.length !== 1 ? 's' : '');
    }
  }

  /* ── 4. FILTER BUTTONS ───────────────────────────────────── */

  function buildFilters() {
    var container = document.getElementById('gallery-filters');
    if (!container) return;

    var categories = getCategories();
    var active = 'all';

    categories.forEach(function (cat) {
      var btn = el('button', 'gallery-filter-btn' + (cat === 'all' ? ' gallery-filter-btn--active' : ''), {
        'data-category': cat,
        'type': 'button',
        'aria-pressed': cat === 'all' ? 'true' : 'false',
      });
      btn.textContent = cat === 'all' ? 'All' : capitalise(cat);

      btn.addEventListener('click', function () {
        if (active === cat) return; // already active

        // Update active state on all buttons (DOM classList)
        container.querySelectorAll('.gallery-filter-btn').forEach(function (b) {
          b.classList.remove('gallery-filter-btn--active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('gallery-filter-btn--active');
        btn.setAttribute('aria-pressed', 'true');

        active = cat;
        renderCards(active);
      });

      container.appendChild(btn);
    });
  }

  /* ── 5. LIGHTBOX ─────────────────────────────────────────── */

  var lightbox      = null;
  var lightboxOpen  = false;
  var triggerEl     = null; // element that opened the lightbox (for focus return)

  function buildLightbox() {
    lightbox = el('div', 'gallery-lightbox', {
      'role':           'dialog',
      'aria-modal':     'true',
      'aria-labelledby':'lightbox-title',
      'aria-hidden':    'true',
      'tabindex':       '-1',
    });

    var overlay = el('div', 'gallery-lightbox__overlay');
    overlay.addEventListener('click', closeLightbox);

    var panel = el('div', 'gallery-lightbox__panel');

    var closeBtn = el('button', 'gallery-lightbox__close', { 'type': 'button', 'aria-label': 'Close image preview' });
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closeLightbox);

    var colour = el('div', 'gallery-lightbox__img');
    colour.id = 'lightbox-colour';

    var body = el('div', 'gallery-lightbox__body');

    var cat = el('span', 'gallery-lightbox__cat');
    cat.id = 'lightbox-cat';

    var titleEl = el('h2', 'gallery-lightbox__title');
    titleEl.id = 'lightbox-title';

    var artistEl = el('p', 'gallery-lightbox__artist');
    artistEl.id = 'lightbox-artist';

    var descEl = el('p', 'gallery-lightbox__desc');
    descEl.id = 'lightbox-desc';

    body.appendChild(cat);
    body.appendChild(titleEl);
    body.appendChild(artistEl);
    body.appendChild(descEl);

    panel.appendChild(closeBtn);
    panel.appendChild(colour);
    panel.appendChild(body);

    lightbox.appendChild(overlay);
    lightbox.appendChild(panel);
    document.body.appendChild(lightbox);

    // Escape key closes lightbox
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightboxOpen) closeLightbox();
    });
  }

  function openLightbox(item) {
    if (!lightbox) buildLightbox();

    triggerEl = document.activeElement;

    // Populate content via DOM manipulation
    document.getElementById('lightbox-colour').style.background =
      'linear-gradient(135deg, ' + item.color + ' 0%, ' + item.color + '55 100%)';
    document.getElementById('lightbox-cat').textContent    = capitalise(item.category);
    document.getElementById('lightbox-title').textContent  = item.title;
    document.getElementById('lightbox-artist').textContent = 'By ' + item.artist;
    document.getElementById('lightbox-desc').textContent   = item.desc;

    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.classList.add('is-open');
    document.body.classList.add('lightbox-active');
    lightboxOpen = true;

    // Move focus into the lightbox for accessibility
    lightbox.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.classList.remove('is-open');
    document.body.classList.remove('lightbox-active');
    lightboxOpen = false;

    // Return focus to the card that opened the lightbox
    if (triggerEl) triggerEl.focus();
  }

  /* ── 6. INIT ─────────────────────────────────────────────── */

  function init() {
    if (!document.getElementById('gallery-grid')) return; // not on services page
    buildFilters();
    renderCards('all');
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
