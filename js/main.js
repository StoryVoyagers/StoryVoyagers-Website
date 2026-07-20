// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', links.classList.contains('open') ? 'true' : 'false');
  });
}

// Scroll-reveal animation. Elements already in view (e.g. after an anchor
// jump) are revealed immediately; the rest reveal as they scroll in.
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0, rootMargin: '0px 0px -8% 0px' }
);
document.querySelectorAll('.reveal').forEach((el) => {
  const r = el.getBoundingClientRect();
  if (r.top < window.innerHeight && r.bottom > 0) {
    el.classList.add('visible');
  } else {
    observer.observe(el);
  }
});

// Dino cursor: swap to the arms-up, big-smile pose while the mouse button is
// held. Preload the pressed pose so the first click swaps without flicker.
const dinoUp = new Image();
dinoUp.src = 'assets/brand/cursor-dino-up.png';
document.addEventListener('mousedown', () => document.body.classList.add('dino-touch'));
document.addEventListener('mouseup', () => document.body.classList.remove('dino-touch'));
window.addEventListener('blur', () => document.body.classList.remove('dino-touch'));

// Highlight active nav link
const here = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach((a) => {
  if (a.getAttribute('href') === here) a.classList.add('active');
});
