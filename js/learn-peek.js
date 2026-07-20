// Hover (mouse) or tap (touch) a learning-card tile to pop up the real in-app
// screenshot declared in its data-shot attribute.
//
// Pointer events are used so real mouse hover and touch taps stay separate —
// mobile browsers fire *emulated* mouse events on tap, which must not run the
// hover logic or the popup toggles itself shut.

(function () {
  const tiles = document.querySelectorAll('.learn-tile[data-shot]');
  if (!tiles.length) return;

  const peek = document.createElement('div');
  peek.id = 'learn-peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.innerHTML = '<img alt="" /><div class="peek-label"></div>';
  document.body.appendChild(peek);

  const img = peek.querySelector('img');
  const label = peek.querySelector('.peek-label');
  const RATIO = 780 / 1600; // screenshot aspect (width / height)
  const LABEL_H = 34;
  let activeTile = null;
  let lastPointerType = 'mouse';
  let openScrollY = 0;

  // Track what kind of pointer the user is actually using.
  document.addEventListener('pointerdown', (e) => {
    lastPointerType = e.pointerType || 'mouse';
  }, true);

  function show(tile) {
    activeTile = tile;

    // Never show the previously loaded screenshot while the new one loads.
    const url = tile.dataset.shot;
    if (img.getAttribute('src') !== url) {
      img.removeAttribute('src');
      img.src = url;
    }

    const name = tile.querySelector('figcaption');
    const suffix = window.svT ? window.svT('inside the app') : 'inside the app';
    label.textContent = (name ? name.textContent + ' — ' : '') + suffix;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const boxH = Math.min(540, vh - 24);
    const w = Math.round((boxH - LABEL_H) * RATIO);
    img.style.width = w + 'px';

    const r = tile.getBoundingClientRect();
    let left = r.right + 14;                        // prefer right of the tile
    if (left + w > vw - 8) left = r.left - w - 14;  // else left of it
    if (left < 8) {                                 // else centered on it
      left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
    }
    const top = Math.min(Math.max(8, r.top + r.height / 2 - boxH / 2), vh - boxH - 8);

    peek.style.left = left + 'px';
    peek.style.top = top + 'px';
    peek.classList.add('show');
    openScrollY = window.scrollY;
  }

  function hide() {
    activeTile = null;
    peek.classList.remove('show');
  }

  tiles.forEach((tile) => {
    // Real mouse hover only — emulated touch "hover" is filtered out here.
    tile.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') show(tile);
    });
    tile.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') hide();
    });

    // Touch (and pen): tap toggles; tapping a different tile switches to it.
    tile.addEventListener('click', (e) => {
      if (lastPointerType === 'mouse') return;
      e.stopPropagation();
      if (activeTile === tile) hide();
      else show(tile);
    });
  });

  // Tap/click anywhere else closes it.
  document.addEventListener('click', (e) => {
    if (activeTile && !e.target.closest('.learn-tile')) hide();
  });

  // Close on real scrolling — but tolerate the small viewport shifts mobile
  // browsers produce when the address bar collapses or a tap nudges the page.
  window.addEventListener('scroll', () => {
    if (activeTile && Math.abs(window.scrollY - openScrollY) > 48) hide();
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (!activeTile) return;
    if (lastPointerType === 'mouse') hide();
    else show(activeTile); // mobile URL-bar resize: just reposition
  });
})();
