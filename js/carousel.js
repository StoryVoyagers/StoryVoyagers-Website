// App-screenshot carousel: shows 3 slides (2 on tablet, 1 on mobile) and
// rotates one image at a time, wrapping around at the ends.
//
// Adding screenshots later: drop assets/screens/screen-06.png, screen-07.png,
// ... into the folder — they are picked up automatically (up to screen-12).
// To give a new screenshot a proper caption, add a <figure class="shot-slide">
// to the track in index.html instead.

(function () {
  const wrap = document.querySelector('.shots-wrap');
  if (!wrap) return;

  const carousel = wrap.querySelector('.shots-carousel');
  const track = wrap.querySelector('.shots-track');
  const dotsEl = wrap.querySelector('.shots-dots');
  const emptyEl = wrap.querySelector('.shots-empty');
  let index = 0;

  const slides = () => Array.from(track.children);

  function perView() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 960) return 2;
    return 3;
  }

  const maxIndex = () => Math.max(0, slides().length - perView());

  function update() {
    const n = slides().length;
    if (n === 0) {
      carousel.style.display = 'none';
      dotsEl.style.display = 'none';
      emptyEl.hidden = false;
      return;
    }
    carousel.style.display = '';
    dotsEl.style.display = '';
    emptyEl.hidden = true;

    if (index > maxIndex()) index = maxIndex();
    if (index < 0) index = 0;
    track.style.transform = `translateX(-${index * (100 / perView())}%)`;

    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to screenshot ${i + 1}`);
      if (i === index) dot.classList.add('on');
      dot.addEventListener('click', () => { index = i; update(); });
      dotsEl.appendChild(dot);
    }
  }

  function step(dir) {
    index += dir;
    if (index > maxIndex()) index = 0;          // wrap forward
    if (index < 0) index = maxIndex();          // wrap backward
    update();
  }

  wrap.querySelector('.shot-nav.prev').addEventListener('click', () => step(-1));
  wrap.querySelector('.shot-nav.next').addEventListener('click', () => step(1));
  window.addEventListener('resize', update);

  // Remove slides whose image is missing (e.g. screenshots not added yet).
  track.querySelectorAll('img').forEach((img) => {
    const drop = () => { img.closest('.shot-slide').remove(); update(); };
    if (img.complete && img.naturalWidth === 0) drop();
    else img.addEventListener('error', drop);
  });

  update();
})();
