// Hover (or tap) a learning-card tile to pop up the real in-app screenshot
// declared in its data-shot attribute.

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

  function show(tile) {
    activeTile = tile;
    img.src = tile.dataset.shot;
    const name = tile.querySelector('figcaption');
    label.textContent = (name ? name.textContent + ' — ' : '') + 'inside the app';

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
  }

  function hide() {
    activeTile = null;
    peek.classList.remove('show');
  }

  tiles.forEach((tile) => {
    tile.addEventListener('mouseenter', () => show(tile));
    tile.addEventListener('mouseleave', hide);
    // Touch screens have no hover — tap toggles the popup instead.
    tile.addEventListener('click', (e) => {
      if (window.matchMedia('(hover: hover)').matches) return;
      e.stopPropagation();
      activeTile === tile ? hide() : show(tile);
    });
  });

  document.addEventListener('click', (e) => {
    if (activeTile && !e.target.closest('.learn-tile')) hide();
  });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
