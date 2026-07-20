// Story Voyagers site translations (EN base / ES / FR / DE).
//
// How it works: the HTML is authored in English. When another language is
// selected, lang/<code>.json is fetched — a dictionary of exact English
// strings to translations — and every text node on the page is swapped.
// The choice persists in localStorage; changing language reloads the page
// so English (the base) is always the starting point.

(function () {
  const FLAGS = {
    en: '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#012169"/><path d="M0 0 60 30M60 0 0 30" stroke="#fff" stroke-width="6"/><path d="M0 0 60 30M60 0 0 30" stroke="#C8102E" stroke-width="3"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>',
    es: '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#AA151B"/><rect y="7.5" width="60" height="15" fill="#F1BF00"/></svg>',
    fr: '<svg viewBox="0 0 60 30"><rect width="20" height="30" fill="#002395"/><rect x="20" width="20" height="30" fill="#fff"/><rect x="40" width="20" height="30" fill="#ED2939"/></svg>',
    de: '<svg viewBox="0 0 60 30"><rect width="60" height="10" fill="#000"/><rect y="10" width="60" height="10" fill="#DD0000"/><rect y="20" width="60" height="10" fill="#FFCE00"/></svg>',
  };
  const NAMES = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' };

  const lang = localStorage.getItem('sv-lang') || 'en';
  let dict = null;

  const norm = (s) => s.replace(/\s+/g, ' ').trim();

  // Translation lookup for strings other scripts build at runtime.
  window.svLang = lang;
  window.svT = (s) => (dict && dict[norm(s)]) || s;

  function translateDom() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentElement;
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const t = dict[norm(n.nodeValue)];
      if (t) {
        const lead = n.nodeValue.match(/^\s*/)[0];
        const tail = n.nodeValue.match(/\s*$/)[0];
        n.nodeValue = lead + t + tail;
      }
    }
    for (const el of document.querySelectorAll('[placeholder],[aria-label]')) {
      for (const attr of ['placeholder', 'aria-label']) {
        const v = el.getAttribute(attr);
        if (v && dict[norm(v)]) el.setAttribute(attr, dict[norm(v)]);
      }
    }
    if (dict[norm(document.title)]) document.title = dict[norm(document.title)];
    const md = document.querySelector('meta[name="description"]');
    if (md && dict[norm(md.content)]) md.content = dict[norm(md.content)];
  }

  // ── Switcher UI, injected before the waitlist button in the nav ──
  function buildSwitcher() {
    const navList = document.querySelector('.nav-links');
    if (!navList) return;
    const li = document.createElement('li');
    li.className = 'lang-switch';
    li.innerHTML =
      `<button class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Change language">` +
      `<span>${lang.toUpperCase()}</span><span class="lang-flag">${FLAGS[lang]}</span><span class="lang-caret">▾</span></button>` +
      `<div class="lang-menu" role="menu">` +
      Object.keys(FLAGS).map((c) =>
        `<button role="menuitem" data-lang="${c}"${c === lang ? ' class="on"' : ''}>` +
        `<span class="lang-flag">${FLAGS[c]}</span><span>${c.toUpperCase()}</span><span class="lang-name">${NAMES[c]}</span></button>`
      ).join('') +
      `</div>`;
    const waitlistLi = navList.querySelector('a.btn')?.closest('li');
    navList.insertBefore(li, waitlistLi || null);

    const btn = li.querySelector('.lang-btn');
    const menu = li.querySelector('.lang-menu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', () => menu.classList.remove('open'));
    menu.querySelectorAll('button[data-lang]').forEach((b) => {
      b.addEventListener('click', () => {
        const chosen = b.dataset.lang;
        if (chosen === lang) { menu.classList.remove('open'); return; }
        localStorage.setItem('sv-lang', chosen);
        location.reload();
      });
    });
  }

  buildSwitcher();

  if (lang !== 'en') {
    document.documentElement.lang = lang;
    fetch('lang/' + lang + '.json')
      .then((r) => r.json())
      .then((d) => { dict = d; translateDom(); })
      .catch((e) => console.error('[i18n] failed to load dictionary:', e));
  }
})();
