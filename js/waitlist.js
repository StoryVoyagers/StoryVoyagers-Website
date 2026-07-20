// ============================================================
// Story Voyagers waitlist — Supabase-backed signup
//
// SETUP (one time):
//   1. Run supabase-waitlist.sql in the Supabase SQL editor
//      (project: ysvgoqcowehbietiuxyw — same project as the app).
//   2. Paste the project's anon/public key below (the same
//      EXPO_PUBLIC_SUPABASE_ANON_KEY value the app uses in .env).
//      The anon key is safe to ship in client code; the table's
//      row-level security only allows inserts.
// ============================================================

const SUPABASE_URL = 'https://ysvgoqcowehbietiuxyw.supabase.co';
const SUPABASE_ANON_KEY = ''; // ← paste anon key here

const form = document.getElementById('waitlist-form');
const statusBox = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

// Route user-facing strings through the site translator when active.
const T = (s) => (window.svT ? window.svT(s) : s);

function showStatus(kind, message) {
  statusBox.className = 'form-status ' + kind;
  statusBox.textContent = message;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = form.email.value.trim();
  const consent = form.consent.checked;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showStatus('err', T('Please enter a valid email address.'));
    return;
  }
  if (!consent) {
    showStatus('err', T('Please confirm you’d like to receive updates so we can email you when the app is ready.'));
    return;
  }

  if (!SUPABASE_ANON_KEY) {
    showStatus('err', T('Signups aren’t open quite yet — please check back soon!'));
    console.warn('[waitlist] SUPABASE_ANON_KEY is not set in js/waitlist.js');
    return;
  }

  const payload = {
    email: email.toLowerCase(),
    child_age_band: form.age_band.value || null,
    role: form.role.value || null,
    beta_interest: form.beta.checked,
    marketing_consent: consent,
    source: 'website',
  };

  submitBtn.disabled = true;
  submitBtn.textContent = T('Joining…');

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/waitlist_signups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      form.reset();
      showStatus('ok', '\u{1F680} ' + T('You’re on the map! We’ll email you the moment Story Voyagers is ready.'));
    } else if (res.status === 409) {
      showStatus('ok', '✨ ' + T('Good news — you’re already on the list! We’ll be in touch soon.'));
    } else {
      const body = await res.text();
      console.error('[waitlist] signup failed:', res.status, body);
      showStatus('err', T('Something went wrong on our side. Please try again in a minute.'));
    }
  } catch (err) {
    console.error('[waitlist] network error:', err);
    showStatus('err', T('Couldn’t reach the server. Please check your connection and try again.'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = T('Join the first voyage') + ' \u{1F680}';
  }
});
